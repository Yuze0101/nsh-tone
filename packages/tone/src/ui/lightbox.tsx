/**
 * ToneLightbox — Tone UI's fullscreen image viewer on NSH (bucket B: base
 * `Dialog` modal + `Image`): an always-dark scrim over the window, a header
 * with slide counter/title/caption and a 36pt glass close button, a centered
 * stage with circular prev/next controls (transparent backdrop presses close),
 * an image fitted to at most 90% width / 72% height with 16pt corners and
 * large shadow, loading ring and error card fallbacks, a floating glass
 * control capsule (prev/next, zoom out, reset 1:1 / percentage, zoom in,
 * rotate 90°, download), and a horizontal thumbnail tab rail. Zoom is bounded
 * to 0.5–4× in 0.25 steps; wheel and touchpad pinch zoom, a double click
 * toggles 2×, a drag pans a zoomed image or swipes to next/previous/closes on
 * a vertical drag, and keyboard shortcuts mirror Tone: Left/Right/Home/End,
 * +/-/0, R. All colours use dark-scheme Tone tokens regardless of the app's
 * light/dark setting.
 */
import {
  cleanup,
  createAnimatedValue,
  effect,
  keymap,
  Image,
  openUrl,
  platform,
  reduceMotion,
  Scroll,
  signal,
  Text,
  View,
  windowSize,
  type ImageAsset,
  type PressEvent,
  type ViewStyle,
} from "nsh";
import { Dialog } from "nsh/base";
import { toneDarkColor } from "../theme";
import { read, lightboxLook, type Live } from "../looks";
import { ToneIcon } from "../icons";

export interface ToneLightboxItem {
  /** Image URL, bundled asset, or NSH imported image asset. */
  src: string | ImageAsset;
  /** Alternative text for readers; also the fallback dialog label. */
  alt?: string;
  /** Header title and default thumbnail label. */
  title?: string;
  /** Muted header caption under the title. */
  caption?: string;
  /** Thumbnail source when different from `src`. */
  thumbnail?: string | ImageAsset;
  /** URL opened by the download action when no `onDownload` is given (http/https only). */
  downloadUrl?: string;
  /** Accepted for Tone parity; NSH's `openUrl` opens the URL without a filename. */
  downloadName?: string;
}

export interface ToneLightboxProps {
  /** Visibility (controlled). */
  open: boolean;
  /** Close request from the close button, backdrop/stage press, swipe down or Escape/back. */
  onClose: () => void;
  /** Slides in order. */
  items: ReadonlyArray<ToneLightboxItem>;
  /** Controlled active slide index. */
  index?: number;
  /** Initial slide index when uncontrolled (default 0). */
  defaultIndex?: number;
  /** Called with the next active index whenever navigation changes it. */
  onIndexChange?: (index: number) => void;
  /** Wrap from last to first and back (default true). */
  loop?: boolean;
  /** Show the bottom thumbnail strip when there is more than one item (default true). */
  showThumbnails?: boolean;
  /** Show the download button in the control capsule (default true). */
  allowDownload?: boolean;
  /** Custom download action; falls back to opening `downloadUrl ?? src` with `openUrl`. */
  onDownload?: (item: ToneLightboxItem, index: number) => void;
  /** A press on the empty stage/backdrop closes (default true). */
  closeOnBackdropClick?: boolean;
  /** Locale for default copy and reader labels (`zh*` → Chinese); default `en`. */
  locale?: Live<string | undefined>;
  /** NSH extension: reader label override for the dialog. */
  accessibilityLabel?: string | null;
  /** NSH extension: extra style merged over the fullscreen root. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Dialog test ID; root panel `${testID}-root`, header `${testID}-header`, close `${testID}-close`, counter `${testID}-counter`, title `${testID}-title`, caption `${testID}-caption`, stage `${testID}-stage`, prev/next `${testID}-prev`/`-next`, frame `${testID}-frame`, image `${testID}-image`, loading `${testID}-loading`, error `${testID}-error`, footer `${testID}-footer`, toolbar `${testID}-toolbar`, toolbar buttons `${testID}-toolbar-prev`/`-toolbar-next`/`-zoom-out`/`-zoom-reset`/`-zoom-in`/`-rotate`/`-download`, thumbnail rail `${testID}-thumbs`, thumbnail `${testID}-thumb-${index}`. */
  testID?: string;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.25;

function clampZoom(value: number): number {
  return Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value)) * 100) / 100;
}

function safeHref(raw: string | undefined): string | null {
  if (!raw) return null;
  const s = raw.trim();
  if (/^https?:\/\//i.test(s)) return s;
  return null;
}

/**
 * ToneLightbox: fullscreen always-dark image viewer with navigation,
 * bounded zoom/rotation/pan, loading and error fallbacks, a floating control
 * capsule, thumbnail rail and keyboard shortcuts.
 */
export function ToneLightbox(props: ToneLightboxProps) {
  const internalIndex = signal(props.defaultIndex ?? 0);
  const zoom = signal(1);
  const rotation = signal(0);
  const mediaStatus = signal<"loading" | "loaded" | "error">("loading");
  const natural = signal<{ width: number; height: number } | null>(null);
  const stageSize = signal({ width: 0, height: 0 });
  const thumbFocused = signal(false);
  const pinchA = createAnimatedValue(1);
  const panAX = createAnimatedValue(0);
  const panAY = createAnimatedValue(0);
  let panAt = { x: 0, y: 0 };
  let lastResetKey = "";
  let lastSrcKey = "";
  let mediaStarted = false;
  let wasOpen = false;
  let closeRef: { focus(): void } | null = null;
  const thumbRefs = new Map<number, { focus(): void }>();

  const look = lightboxLook({ style: () => read(props.style) });
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const isZh = () => (read(props.locale) ?? "en").toLowerCase().startsWith("zh");
  const items = () => props.items;
  const hasMultiple = () => items().length > 1;
  const rawIndex = () => (props.index !== undefined ? props.index : internalIndex());
  const safeIndex = () => {
    const len = items().length;
    if (len === 0) return 0;
    const raw = rawIndex();
    return Math.max(0, Math.min(len - 1, Number.isFinite(raw) ? Math.round(raw) : 0));
  };
  const currentItem = (): ToneLightboxItem | undefined => items()[safeIndex()];
  const loopEnabled = () => props.loop !== false;
  const canPrev = () =>
    hasMultiple() && (loopEnabled() || safeIndex() > 0);
  const canNext = () =>
    hasMultiple() && (loopEnabled() || safeIndex() < items().length - 1);

  // Copy, localized from the `locale` prop.
  const dialogLabel = () =>
    props.accessibilityLabel ?? currentItem()?.title ?? currentItem()?.alt ??
      (isZh() ? "图片预览" : "Image lightbox");
  const closeLabel = () => (isZh() ? "关闭预览" : "Close lightbox");
  const prevStageLabel = () => (isZh() ? "上一张" : "Previous image");
  const nextStageLabel = () => (isZh() ? "下一张" : "Next image");
  const prevActionLabel = () => (isZh() ? "上一张" : "Previous");
  const nextActionLabel = () => (isZh() ? "下一张" : "Next");
  const zoomOutLabel = () => (isZh() ? "缩小" : "Zoom out");
  const resetLabel = () => (isZh() ? "重置 1:1 比例" : "Reset zoom to 1:1");
  const zoomInLabel = () => (isZh() ? "放大" : "Zoom in");
  const rotateLabel = () => (isZh() ? "顺时针旋转 90°" : "Rotate 90 degrees");
  const downloadLabel = () => (isZh() ? "下载原图" : "Download image");
  const controlsLabel = () => (isZh() ? "图片控制栏" : "Image controls");
  const thumbsLabel = () => (isZh() ? "缩略图列表" : "Thumbnails");
  const errorText = () => (isZh() ? "图片加载失败" : "Failed to load image");
  const thumbLabel = (idx: number) =>
    items()[idx]?.title ?? (isZh() ? `第 ${idx + 1} 张图片` : `Image ${idx + 1}`);

  const clampPan = (x: number, y: number, z: number): { x: number; y: number } => {
    if (z <= 1) return { x: 0, y: 0 };
    const win = windowSize();
    const maxX = Math.max(80, (z - 1) * win.width * 0.45);
    const maxY = Math.max(80, (z - 1) * win.height * 0.36);
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  };

  const syncPan = (next: { x: number; y: number }) => {
    panAt = next;
    panAX.set(next.x);
    panAY.set(next.y);
  };

  const resetTransform = () => {
    zoom.set(1);
    rotation.set(0);
    syncPan({ x: 0, y: 0 });
    pinchA.set(1);
  };

  const setZoom = (nextZoom: number) => {
    const next = clampZoom(nextZoom);
    zoom.set(next);
    if (next <= 1) syncPan({ x: 0, y: 0 });
    else syncPan(clampPan(panAt.x, panAt.y, next));
  };

  const stepZoom = (delta: number) => setZoom(zoom() + delta);
  const rotateRight = () => rotation.update((r) => r + 90);

  const goTo = (next: number, _dir?: 1 | -1, focusThumb = false) => {
    const len = items().length;
    if (len === 0) return;
    const target = loopEnabled()
      ? ((next % len) + len) % len
      : Math.max(0, Math.min(len - 1, next));
    if (target === safeIndex()) return;
    if (props.index === undefined) internalIndex.set(target);
    props.onIndexChange?.(target);
    if (focusThumb) {
      setTimeout(() => thumbRefs.get(target)?.focus(), 0);
    }
  };

  const handleDownload = () => {
    const item = currentItem();
    if (!item) return;
    if (props.onDownload) {
      props.onDownload(item, safeIndex());
      return;
    }
    const raw =
      item.downloadUrl ?? (typeof item.src === "string" ? item.src : item.src.url);
    const href = safeHref(raw);
    if (href) openUrl(href).catch(() => {});
  };

  const handleFramePress = (e: PressEvent) => {
    // NSH keeps counting consecutive pointer clicks (2, 4, ... are pairs).
    if (e.clickCount > 0 && e.clickCount % 2 === 0) {
      if (zoom() > 1) resetTransform();
      else setZoom(2);
    }
  };

  const handleWheel = (e: {
    delta: { x: number; y: number };
    modifiers: { control: boolean; platform: boolean };
  }) => {
    const dy = e.delta.y;
    if (Math.abs(dy) < 4) return;
    const step =
      e.modifiers.control || e.modifiers.platform
        ? ZOOM_STEP
        : Math.min(ZOOM_STEP, Math.abs(dy) / 240);
    stepZoom(dy < 0 ? step : -step);
  };

  const handlePinch = (e: { delta: number; phase: "start" | "move" | "end" }) => {
    if (e.phase === "end") return;
    setZoom(zoom() * (1 + e.delta));
  };

  const handlePinchEnd = async () => {
    const raw = await pinchA.getValue();
    pinchA.set(1);
    if (typeof raw === "number" && Number.isFinite(raw) && Math.abs(raw - 1) > 0.001) {
      setZoom(zoom() * raw);
    }
  };

  const handlePanEnd = (e: {
    cancelled: boolean;
    translation: { x: number; y: number };
    velocity: { x: number; y: number };
    value?: { x?: number; y?: number };
  }) => {
    if (e.cancelled) {
      if (zoom() > 1) syncPan(clampPan(panAt.x, panAt.y, zoom()));
      else syncPan({ x: 0, y: 0 });
      return;
    }
    const t = e.translation;
    const v = e.velocity;
    if (zoom() > 1) {
      const x = e.value?.x ?? panAt.x + t.x;
      const y = e.value?.y ?? panAt.y + t.y;
      syncPan(clampPan(x, y, zoom()));
      return;
    }
    // At 1× the drag is a swipe: horizontal moves slides, downward closes.
    syncPan({ x: 0, y: 0 });
    const horizontal = Math.abs(t.x) >= Math.abs(t.y);
    if (horizontal && hasMultiple()) {
      if ((t.x < -64 || (v.x < -450 && t.x < -16)) && canNext()) {
        goTo(safeIndex() + 1, 1);
        return;
      }
      if ((t.x > 64 || (v.x > 450 && t.x > 16)) && canPrev()) {
        goTo(safeIndex() - 1, -1);
        return;
      }
    }
    if (
      props.closeOnBackdropClick !== false &&
      (t.y > 96 || (v.y > 550 && t.y > 24))
    ) {
      props.onClose();
    }
  };

  // Fit the image into the stage: at most 90% of the window width and 72%
  // of its height, never upscaled past its natural size (Tone's max-w/max-h
  // behaviour), with a 200×160 floor while loading/errored.
  const fitBox = (): { width: number; height: number } => {
    const stage = stageSize();
    const win = windowSize();
    const padH = platform.desktop ? 112 : 32;
    const maxW = Math.max(
      60,
      Math.min(stage.width > 0 ? stage.width - padH : Number.MAX_SAFE_INTEGER, win.width * 0.9)
    );
    const maxH = Math.max(
      60,
      Math.min(stage.height > 0 ? stage.height - 16 : Number.MAX_SAFE_INTEGER, win.height * 0.72)
    );
    const n = natural();
    if (!n || n.width <= 0 || n.height <= 0) {
      return { width: Math.min(320, maxW), height: Math.min(200, maxH) };
    }
    const k = Math.min(maxW / n.width, maxH / n.height, 1);
    return {
      width: Math.max(1, Math.round(n.width * k)),
      height: Math.max(1, Math.round(n.height * k)),
    };
  };

  // Reset per-slide transform and media state on open / index / src change.
  effect(() => {
    const open = props.open;
    const item = currentItem();
    const srcKey =
      typeof item?.src === "string" ? item.src : item?.src?.url ?? "";
    const key = `${open ? "1" : "0"}|${safeIndex()}|${srcKey}`;
    if (key === lastResetKey) return;
    lastResetKey = key;
    resetTransform();
    if (!mediaStarted) {
      mediaStarted = true;
      lastSrcKey = srcKey;
    } else if (!open || srcKey !== lastSrcKey) {
      mediaStatus.set("loading");
      natural.set(null);
      lastSrcKey = srcKey;
    }
  });

  // Global shortcuts while the lightbox is open (Tone parity: Left/Right,
  // Home/End, +/-, 0, R); they keep working even if focus sits on a control
  // or was dropped by a reactive re-render.
  effect(() => {
    if (!props.open || currentItem() === undefined) return;
    const unbind = keymap.bind(
      {
        left: () => goTo(safeIndex() - 1, -1, thumbFocused()),
        right: () => goTo(safeIndex() + 1, 1, thumbFocused()),
        home: () => {
          if (hasMultiple()) goTo(0, -1, thumbFocused());
        },
        end: () => {
          if (hasMultiple()) goTo(items().length - 1, 1, thumbFocused());
        },
        plus: () => stepZoom(ZOOM_STEP),
        minus: () => stepZoom(-ZOOM_STEP),
        "0": () => resetTransform(),
        r: () => rotateRight(),
      },
      { when: "always", overFocused: true }
    );
    cleanup(unbind);
  });

  // Put focus inside the dialog on open so shortcuts work immediately.
  effect(() => {
    const isOpen = props.open && currentItem() !== undefined;
    if (isOpen && !wasOpen) {
      wasOpen = true;
      setTimeout(() => closeRef?.focus(), 0);
    } else if (!isOpen) {
      wasOpen = false;
    }
  });

  const zoomResetText = () =>
    zoom() === 1 && rotation() % 360 === 0 ? "1:1" : `${Math.round(zoom() * 100)}%`;

  const iconTint = look.ink;

  return (
    <Dialog
      testID={props.testID}
      open={props.open && currentItem() !== undefined}
      animation="fade"
      role="dialog"
      accessibilityLabel={dialogLabel()}
      closeOnEscape
      closeOnBackdropPress={false}
      closeOnSwipe={false}
      autoFocus
      style={{ flex: 1 }}
      onOpenChange={(e) => {
        if (!e.open) props.onClose();
      }}
    >
      <View
        testID={id("root")}
        class={props.className ?? props.class}
        style={look.rootStyle}
      >
        <View testID={id("header")} style={look.headerStyle}>
          <View style={look.headerInfoStyle}>
            {hasMultiple() ? (
              <View testID={id("counter")} style={look.counterStyle}>
                <Text style={look.counterTextStyle}>
                  {`${safeIndex() + 1} / ${items().length}`}
                </Text>
              </View>
            ) : null}
            {currentItem()?.title !== undefined || currentItem()?.caption !== undefined ? (
              <View style={look.titleGroupStyle}>
                {currentItem()?.title !== undefined ? (
                  <Text testID={id("title")} style={look.titleStyle}>
                    {currentItem()?.title}
                  </Text>
                ) : null}
                {currentItem()?.caption !== undefined ? (
                  <Text testID={id("caption")} style={look.captionStyle}>
                    {currentItem()?.caption}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
          <View
            testID={id("close")}
            ref={(nodeRef: unknown) => {
              closeRef = nodeRef ? (nodeRef as { focus(): void }) : null;
            }}
            role="button"
            accessibilityLabel={closeLabel()}
            onPress={props.onClose}
            style={look.iconButtonStyle(36)}
            activeStyle={look.iconButtonActiveStyle}
            focusVisibleStyle={look.iconButtonFocusVisibleStyle}
          >
            <ToneIcon
              name="x"
              size={16}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={iconTint}
            />
          </View>
        </View>

        <View
          testID={id("stage")}
          focusable={false}
          style={look.stageStyle}
          onPress={props.closeOnBackdropClick !== false ? props.onClose : undefined}
          onWheel={handleWheel}
          onLayout={(e) => {
            const w = e.bounds.size.width;
            const h = e.bounds.size.height;
            if (w > 0 && h > 0 && (Math.abs(w - stageSize().width) > 0.5 || Math.abs(h - stageSize().height) > 0.5)) {
              stageSize.set({ width: w, height: h });
            }
          }}
        >
          {canPrev() ? (
            <View style={look.navWrapStyle("start")}>
              <View
                testID={id("prev")}
                role="button"
                accessibilityLabel={prevStageLabel()}
                onPress={() => goTo(safeIndex() - 1, -1)}
                style={look.iconButtonStyle(40)}
                activeStyle={look.iconButtonActiveStyle}
                focusVisibleStyle={look.iconButtonFocusVisibleStyle}
              >
                <View style={{ transform: "rotate(180deg)" }}>
                  <ToneIcon
                    name="chevron-right"
                    size={18}
                    strokeWidth={1.5}
                    absoluteStrokeWidth
                    tint={iconTint}
                  />
                </View>
              </View>
            </View>
          ) : null}

          <View
            testID={id("frame")}
            focusable={false}
            style={{
              ...look.frameStyle(fitBox().width, fitBox().height),
              translate: [panAX, panAY],
              rotate: rotation(),
              scale: zoom(),
            }}
            onPress={handleFramePress}
            pan={{ x: panAX, y: panAY }}
            pinch={{ scale: pinchA }}
            onPanEnd={handlePanEnd}
            onPinch={handlePinch}
            onPinchEnd={handlePinchEnd}
          >
            {mediaStatus() === "error" ? (
              <View testID={id("error")} role="alert" style={look.errorStyle}>
                <ToneIcon
                  name="circle-x"
                  size={24}
                  strokeWidth={1.5}
                  absoluteStrokeWidth
                  tint={look.inkMuted}
                />
                <Text style={look.errorTextStyle}>{errorText()}</Text>
              </View>
            ) : (
              <>
                {mediaStatus() === "loading" ? (
                  <View testID={id("loading")} style={look.loadingStyle}>
                    <View
                      testID={id("loading-ring")}
                      class={reduceMotion() ? "" : "animate-spin"}
                      style={look.loadingRingStyle}
                    />
                  </View>
                ) : null}
                <Image
                  testID={id("image")}
                  src={currentItem()?.src ?? ""}
                  accessibilityLabel={currentItem()?.alt ?? currentItem()?.title ?? ""}
                  onLoad={(e) => {
                    natural.set({ width: e.size.width, height: e.size.height });
                    mediaStatus.set("loaded");
                  }}
                  onError={() => mediaStatus.set("error")}
                  style={{
                    ...look.imageStyle,
                    opacity: mediaStatus() === "loaded" ? 1 : 0,
                  }}
                />
              </>
            )}
          </View>

          {canNext() ? (
            <View style={look.navWrapStyle("end")}>
              <View
                testID={id("next")}
                role="button"
                accessibilityLabel={nextStageLabel()}
                onPress={() => goTo(safeIndex() + 1, 1)}
                style={look.iconButtonStyle(40)}
                activeStyle={look.iconButtonActiveStyle}
                focusVisibleStyle={look.iconButtonFocusVisibleStyle}
              >
                <ToneIcon
                  name="chevron-right"
                  size={18}
                  strokeWidth={1.5}
                  absoluteStrokeWidth
                  tint={iconTint}
                />
              </View>
            </View>
          ) : null}
        </View>

        <View testID={id("footer")} style={look.footerStyle}>
          <View
            testID={id("toolbar")}
            role="toolbar"
            accessibilityLabel={controlsLabel()}
            style={look.toolbarStyle}
          >
            {hasMultiple() ? (
              <>
                <View
                  testID={id("toolbar-prev")}
                  role="button"
                  accessibilityLabel={prevActionLabel()}
                  disabled={!canPrev()}
                  onPress={() => goTo(safeIndex() - 1, -1)}
                  style={look.toolbarButtonStyle}
                  hoverStyle={look.toolbarButtonHoverStyle}
                  activeStyle={look.toolbarButtonActiveStyle}
                  focusVisibleStyle={look.toolbarButtonFocusVisibleStyle}
                  disabledStyle={look.toolbarButtonDisabledStyle}
                >
                  <View style={{ transform: "rotate(180deg)" }}>
                    <ToneIcon
                      name="chevron-right"
                      size={15}
                      strokeWidth={1.5}
                      absoluteStrokeWidth
                      tint={iconTint}
                    />
                  </View>
                </View>
                <View
                  testID={id("toolbar-next")}
                  role="button"
                  accessibilityLabel={nextActionLabel()}
                  disabled={!canNext()}
                  onPress={() => goTo(safeIndex() + 1, 1)}
                  style={look.toolbarButtonStyle}
                  hoverStyle={look.toolbarButtonHoverStyle}
                  activeStyle={look.toolbarButtonActiveStyle}
                  focusVisibleStyle={look.toolbarButtonFocusVisibleStyle}
                  disabledStyle={look.toolbarButtonDisabledStyle}
                >
                  <ToneIcon
                    name="chevron-right"
                    size={15}
                    strokeWidth={1.5}
                    absoluteStrokeWidth
                    tint={iconTint}
                  />
                </View>
                <View style={look.dividerStyle} accessible={false} accessibilityElementsHidden />
              </>
            ) : null}

            <View
              testID={id("zoom-out")}
              role="button"
              accessibilityLabel={zoomOutLabel()}
              disabled={zoom() <= MIN_ZOOM}
              onPress={() => stepZoom(-ZOOM_STEP)}
              style={look.toolbarButtonStyle}
              hoverStyle={look.toolbarButtonHoverStyle}
              activeStyle={look.toolbarButtonActiveStyle}
              focusVisibleStyle={look.toolbarButtonFocusVisibleStyle}
              disabledStyle={look.toolbarButtonDisabledStyle}
            >
              <View style={look.dashStyle} accessible={false} accessibilityElementsHidden />
            </View>

            <View
              testID={id("zoom-reset")}
              role="button"
              accessibilityLabel={resetLabel()}
              onPress={resetTransform}
              style={look.toolbarResetButtonStyle}
              hoverStyle={look.toolbarButtonHoverStyle}
              activeStyle={look.toolbarButtonActiveStyle}
              focusVisibleStyle={look.toolbarButtonFocusVisibleStyle}
            >
              <Text style={look.toolbarResetTextStyle}>{zoomResetText()}</Text>
            </View>

            <View
              testID={id("zoom-in")}
              role="button"
              accessibilityLabel={zoomInLabel()}
              disabled={zoom() >= MAX_ZOOM}
              onPress={() => stepZoom(ZOOM_STEP)}
              style={look.toolbarButtonStyle}
              hoverStyle={look.toolbarButtonHoverStyle}
              activeStyle={look.toolbarButtonActiveStyle}
              focusVisibleStyle={look.toolbarButtonFocusVisibleStyle}
              disabledStyle={look.toolbarButtonDisabledStyle}
            >
              <ToneIcon
                name="plus"
                size={15}
                strokeWidth={1.5}
                absoluteStrokeWidth
                tint={iconTint}
              />
            </View>

            <View style={look.dividerStyle} accessible={false} accessibilityElementsHidden />

            <View
              testID={id("rotate")}
              role="button"
              accessibilityLabel={rotateLabel()}
              onPress={rotateRight}
              style={look.toolbarButtonStyle}
              hoverStyle={look.toolbarButtonHoverStyle}
              activeStyle={look.toolbarButtonActiveStyle}
              focusVisibleStyle={look.toolbarButtonFocusVisibleStyle}
            >
              <ToneIcon
                name="refresh-cw"
                size={15}
                strokeWidth={1.5}
                absoluteStrokeWidth
                tint={iconTint}
              />
            </View>

            {props.allowDownload !== false ? (
              <View
                testID={id("download")}
                role="button"
                accessibilityLabel={downloadLabel()}
                onPress={handleDownload}
                style={look.toolbarButtonStyle}
                hoverStyle={look.toolbarButtonHoverStyle}
                activeStyle={look.toolbarButtonActiveStyle}
                focusVisibleStyle={look.toolbarButtonFocusVisibleStyle}
              >
                <ToneIcon
                  name="download"
                  size={15}
                  strokeWidth={1.5}
                  absoluteStrokeWidth
                  tint={iconTint}
                />
              </View>
            ) : null}
          </View>

          {props.showThumbnails !== false && hasMultiple() ? (
            <View
              testID={id("thumbs")}
              role="tablist"
              accessibilityLabel={thumbsLabel()}
              style={{ maxWidth: "100%" }}
            >
              <Scroll
                horizontal
                scrollbar={false}
                style={look.thumbScrollStyle}
                contentStyle={look.thumbRailStyle}
              >
                {items().map((item, idx) => (
                  <View
                    testID={id(`thumb-${idx}`)}
                    role="tab"
                    accessibilityLabel={thumbLabel(idx)}
                    accessibilityState={{ selected: idx === safeIndex() }}
                    focusable={idx === safeIndex()}
                    ref={(nodeRef: unknown) => {
                      if (nodeRef) thumbRefs.set(idx, nodeRef as { focus(): void });
                      else thumbRefs.delete(idx);
                    }}
                    onFocus={() => thumbFocused.set(true)}
                    onBlur={() => thumbFocused.set(false)}
                    onPress={() => goTo(idx, idx > safeIndex() ? 1 : -1)}
                    style={look.thumbStyle(idx === safeIndex())}
                    hoverStyle={look.thumbHoverStyle(idx === safeIndex())}
                    focusVisibleStyle={look.thumbFocusVisibleStyle}
                  >
                    <Image
                      src={item.thumbnail ?? item.src}
                      accessible={false}
                      importantForAccessibility="no-hide-descendants"
                      style={look.thumbImageStyle}
                    />
                  </View>
                ))}
              </Scroll>
            </View>
          ) : null}
        </View>
      </View>
    </Dialog>
  );
}

export type LightboxItem = ToneLightboxItem;
export type LightboxProps = ToneLightboxProps;
export const Lightbox = ToneLightbox;
export default ToneLightbox;
