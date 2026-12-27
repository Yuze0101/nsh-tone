/**
 * ToneImageCompare — Tone UI's hairline before/after image comparator on
 * NSH (catalog "Image Compare" 图像对比滑块, registry item `lightbox`): an
 * `aspectRatio` frame (`16 / 10` default) holding the after image under the
 * before image clipped along the active split axis (`clipPath` `inset()`),
 * corner labels, a 1pt paper hairline divider with a 32pt opaque grab handle
 * (1.1 scale while dragged), an `image-off` fallback for a failing source,
 * pointer press / drag (`PanResponder`) scrub, double press reset,
 * `ArrowLeft` / `ArrowRight` (`ArrowUp` / `ArrowDown` when vertical) plus
 * `Home` / `End` keyboard stepping (Shift = 1%), a `role="adjustable"` slider
 * with `accessibilityActions`, controlled / uncontrolled percentage and zh /
 * en copy. NSH deviations: no `role="slider"` (NSH uses `adjustable`), no
 * drag pointer capture (PanResponder handles the gesture), labels stay
 * pinned to the physical left / right corners, no haptic feedback.
 */
import {
  effect,
  Image,
  PanResponder,
  signal,
  Text,
  View,
  locale as nshLocale,
  type ImageAsset,
  type JSX,
  type KeyEvent,
  type PressEvent,
  type ViewStyle,
} from "nsh";
import {
  clampImageComparePct,
  formatImageCompareValue,
  imageCompareLook,
  imageComparePctFromPoint,
  imageCompareStepForKey,
  IMAGE_COMPARE_DEFAULT_RATIO,
  IMAGE_COMPARE_DEFAULT_STEP,
  IMAGE_COMPARE_DEFAULT_VALUE,
  IMAGE_COMPARE_ERROR_ICON_SIZE,
  resolveImageCompareLabels,
  type ToneImageCompareOrientation,
} from "../looks/image-compare";
import { read, type Live } from "../looks";
import { ToneIcon } from "../icons";

export interface ToneImageCompareProps {
  /** Before image (left / top side) URL or NSH image asset. */
  beforeSrc: string | ImageAsset;
  /** After image (right / bottom side) URL or NSH image asset. */
  afterSrc: string | ImageAsset;
  /** Reader name of the before image. */
  beforeAlt?: string;
  /** Reader name of the after image. */
  afterAlt?: string;
  /** Corner chip on the left (`top-left`). */
  beforeLabel?: string;
  /** Corner chip on the right (`top-right`). */
  afterLabel?: string;
  /** Controlled split percentage (`0` to `100`). */
  value?: number;
  /** Uncontrolled initial split percentage (default `50`). */
  defaultValue?: number;
  /** Called with the clamped percentage whenever dragging or keyboard input changes the split. */
  onValueChange?: (percentage: number) => void;
  /** Split axis: horizontal (left/right) or vertical (top/bottom); default `"horizontal"`. */
  orientation?: ToneImageCompareOrientation;
  /** Keyboard arrow increment in percent (default `5`; hold Shift for `1`). */
  step?: number;
  /** CSS aspect-ratio value (default `"16 / 10"`, also accepts `"1.6"` or a number). */
  aspectRatio?: string | number;
  /** Copy locale (`zh*` → Chinese); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Reader name of the divider (default "Comparison split position" / `对比分割位置`). */
  accessibilityLabel?: string;
  /** Disable interaction (presses and keys ignored; 0.45 opacity). */
  disabled?: boolean;
  testID?: string;
  class?: string;
  className?: string;
  /** Extra style merged over the root frame. */
  style?: Live<ViewStyle | undefined>;
}

export function ToneImageCompare(props: ToneImageCompareProps) {
  const isControlled = (): boolean => props.value !== undefined;
  const internal = signal<number>(clampImageComparePct(props.defaultValue ?? IMAGE_COMPARE_DEFAULT_VALUE));
  const position = (): number =>
    clampImageComparePct(isControlled() ? (props.value as number) : internal());
  const orientation = (): ToneImageCompareOrientation =>
    props.orientation === "vertical" ? "vertical" : "horizontal";
  const dragging = signal(false);
  const beforeStatus = signal<"loading" | "loaded" | "error">("loading");
  const afterStatus = signal<"loading" | "loaded" | "error">("loading");
  // Reset the media status whenever a source changes (the images are keyed by src).
  const keyOf = (src: string | ImageAsset): string => (typeof src === "string" ? src : src.url ?? "");
  let lastSrcKey = `${keyOf(props.beforeSrc)}|${keyOf(props.afterSrc)}`;
  effect(() => {
    const next = `${keyOf(props.beforeSrc)}|${keyOf(props.afterSrc)}`;
    if (next === lastSrcKey) return;
    lastSrcKey = next;
    beforeStatus.set("loading");
    afterStatus.set("loading");
  });

  const look = imageCompareLook({
    aspectRatio: () => props.aspectRatio ?? IMAGE_COMPARE_DEFAULT_RATIO,
    orientation,
    dragging,
    style: read(props.style),
  });
  const axis = orientation();
  const locale = (): string | undefined => read(props.locale) ?? nshLocale() ?? undefined;
  const labels = () => resolveImageCompareLabels(locale());
  const base = (suffix: string): string | undefined => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const commitPosition = (next: number): void => {
    const clamped = clampImageComparePct(next);
    if (!isControlled()) internal.set(clamped);
    props.onValueChange?.(clamped);
  };

  // Frame size comes from the latest layout event (kept in a closure, not reactive).
  let frame = { width: 300, height: 187.5 };

  const updateFromLocal = (lx: number, ly: number): void => {
    if (props.disabled) return;
    if (frame.width <= 0 || frame.height <= 0) return;
    commitPosition(imageComparePctFromPoint(lx, ly, frame.width, frame.height, orientation()));
  };

  let pressHandled = false;
  const handlePressDown = (e: PressEvent): void => {
    if (props.disabled) return;
    if (e.clickCount === 0) return;
    pressHandled = true;
    if (e.clickCount >= 2) {
      // Double press resets to the initial split (Tone's separator double-click parity).
      dragging.set(false);
      commitPosition(clampImageComparePct(props.defaultValue ?? IMAGE_COMPARE_DEFAULT_VALUE));
      return;
    }
    dragging.set(true);
    updateFromLocal(e.position.x, e.position.y);
  };
  const handlePress = (e: PressEvent): void => {
    if (props.disabled) return;
    if (pressHandled) {
      pressHandled = false;
      return;
    }
    if (e.clickCount === 0) return;
    updateFromLocal(e.position.x, e.position.y);
  };
  const handlePressUp = (): void => {
    pressHandled = false;
    if (dragging()) dragging.set(false);
  };
  const handleMove = (e: { position: { x: number; y: number } }): void => {
    if (props.disabled || !dragging()) return;
    updateFromLocal(e.position.x, e.position.y);
  };

  const panHandlers = PanResponder.create({
    onPanResponderGrant: (e) => {
      if (props.disabled) return;
      dragging.set(true);
      updateFromLocal(e.locationX, e.locationY);
    },
    onPanResponderMove: (e) => {
      if (props.disabled) return;
      if (!dragging()) dragging.set(true);
      updateFromLocal(e.locationX, e.locationY);
    },
    onPanResponderRelease: () => {
      if (dragging()) dragging.set(false);
    },
    onPanResponderTerminate: () => {
      if (dragging()) dragging.set(false);
    },
    onPanResponderTerminationRequest: () => false,
  }).panHandlers;

  const handleKeyDown = (e: KeyEvent): void => {
    if (props.disabled || e.isComposing) return;
    const next = imageCompareStepForKey(
      e.key,
      orientation(),
      position(),
      props.step ?? IMAGE_COMPARE_DEFAULT_STEP,
      !!e.modifiers.shift
    );
    if (next !== null) commitPosition(next);
  };

  const handleAccessibilityAction = (e: { actionName: string }): void => {
    if (props.disabled) return;
    const step = props.step ?? IMAGE_COMPARE_DEFAULT_STEP;
    if (e.actionName === "increment") commitPosition(position() + step);
    else if (e.actionName === "decrement") commitPosition(position() - step);
  };

  const renderLabel = (text: string, align: "start" | "end", suffix: string): JSX.Element => (
    <View testID={base(suffix)} style={look.labelStyle(align)} accessible={false} focusable={false}>
      <Text testID={base(`${suffix}-text`)} style={look.labelTextStyle}>
        {text}
      </Text>
    </View>
  );

  const beforeFailed = (): boolean => beforeStatus() === "error";
  const afterFailed = (): boolean => afterStatus() === "error";

  const renderAfter = (): JSX.Element => (
    <Image
      testID={base("after-image")}
      src={props.afterSrc}
      accessibilityLabel={props.afterAlt ?? props.afterLabel ?? labels().after}
      onLoad={() => afterStatus.set("loaded")}
      onError={() => afterStatus.set("error")}
      style={look.imageStyle}
    />
  );

  const renderBefore = (): JSX.Element => (
    <View testID={base("before-layer")} style={look.beforeLayerStyle(position())} accessible={false} focusable={false}>
      <Image
        testID={base("before-image")}
        src={props.beforeSrc}
        accessibilityLabel={props.beforeAlt ?? props.beforeLabel ?? labels().before}
        onLoad={() => beforeStatus.set("loaded")}
        onError={() => beforeStatus.set("error")}
        style={look.beforeImageStyle}
      />
    </View>
  );

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      onLayout={(e) => {
        const w = e.bounds.size.width;
        const h = e.bounds.size.height;
        if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) frame = { width: w, height: h };
      }}
      onPressDown={handlePressDown}
      onPress={handlePress}
      onPressUp={handlePressUp}
      onMouseMove={handleMove}
      style={props.disabled ? ({ ...look.rootStyle, opacity: 0.45 } as ViewStyle) : look.rootStyle}
      {...panHandlers}
      panActivation={{ activeOffsetX: 2, activeOffsetY: 2 }}
    >
      {afterFailed() ? (
        <View testID={base("after-error")} style={look.errorStyle(false)} accessible={false} focusable={false}>
          <ToneIcon name="image-off" size={IMAGE_COMPARE_ERROR_ICON_SIZE} tint={look.errorGlyphTint} />
        </View>
      ) : (
        renderAfter()
      )}

      {beforeFailed() ? (
        <View testID={base("before-error")} style={look.beforeLayerStyle(position())} accessible={false} focusable={false}>
          <View style={look.errorStyle(true)} accessible={false} focusable={false}>
            <ToneIcon name="image-off" size={IMAGE_COMPARE_ERROR_ICON_SIZE} tint={look.errorGlyphTint} />
          </View>
        </View>
      ) : (
        renderBefore()
      )}

      {props.beforeLabel ? renderLabel(props.beforeLabel, "start", "before-label") : null}
      {props.afterLabel ? renderLabel(props.afterLabel, "end", "after-label") : null}

      {/* Divider hairline + focusable handle: role="adjustable" slider semantics. */}
      <View
        testID={base("divider")}
        role="adjustable"
        focusable={!props.disabled}
        accessibilityLabel={props.accessibilityLabel ?? labels().slider}
        accessibilityValue={{
          min: 0,
          max: 100,
          now: Math.round(position()),
          text: formatImageCompareValue(position()),
        }}
        accessibilityState={{ disabled: !!props.disabled }}
        accessibilityActions={
          props.disabled ? undefined : [{ name: "increment" }, { name: "decrement" }]
        }
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        style={look.dividerAtStyle(position())}
        focusVisibleStyle={look.focusVisibleStyle}
      >
        <View testID={base("hairline")} style={look.hairlineStyle(position())} accessible={false} focusable={false} />
        <View testID={base("handle")} style={look.handleStyle()} accessible={false} focusable={false}>
          <View
            testID={base("handle-glyph")}
            style={{ transform: [{ rotate: axis === "vertical" ? "90deg" : "0deg" }] } as ViewStyle}
            accessible={false}
            focusable={false}
          >
            <ToneIcon name="move-horizontal" size={14} tint={look.handleTint} />
          </View>
        </View>
      </View>
    </View>
  );
}

export const ImageCompare = ToneImageCompare;
export type ImageCompareProps = ToneImageCompareProps;
export default ToneImageCompare;

export {
  clampImageComparePct,
  formatImageCompareValue,
  imageCompareBeforeClip,
  imageCompareDividerPosition,
  imageCompareLook,
  imageComparePctFromPoint,
  imageCompareStepForKey,
  parseImageCompareAspectRatio,
  resolveImageCompareLabels,
  IMAGE_COMPARE_DEFAULT_RATIO,
  IMAGE_COMPARE_DEFAULT_STEP,
  IMAGE_COMPARE_DEFAULT_VALUE,
  IMAGE_COMPARE_ERROR_ICON_SIZE,
  IMAGE_COMPARE_HANDLE_DRAG_SCALE,
  IMAGE_COMPARE_HANDLE_ICON_SIZE,
  IMAGE_COMPARE_HANDLE_SIZE,
  IMAGE_COMPARE_HAIRLINE_WIDTH,
  IMAGE_COMPARE_LABEL_OFFSET,
  IMAGE_COMPARE_LABEL_PAD_X,
  IMAGE_COMPARE_LABEL_PAD_Y,
  IMAGE_COMPARE_MAX,
  IMAGE_COMPARE_MIN,
  IMAGE_COMPARE_TOUCH_TARGET,
} from "../looks/image-compare";
export type {
  ImageCompareLookOptions,
  ToneImageCompareLabels,
  ToneImageCompareOrientation,
} from "../looks/image-compare";
