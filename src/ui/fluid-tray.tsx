/**
 * ToneFluidTray — Tone UI's family-style single-surface height-morphing tray
 * on NSH (catalog "Fluid Tray" 流体多级托盘, registry item `fluid`).
 *
 * One surface morphs between views (`viewKey`): the content cross-slides
 * from the right (+14pt; mirrored going back via `onBack` and in RTL locales)
 * and fades in over the 180ms enter tween while the outgoing view slides out
 * the other way (−12pt) and fades over the 120ms exit tween, popped out of
 * layout; changing `viewKey` also runs NSH `animateLayout` on the fluid
 * spring (420/34/0.85) so the surface height morphs to the new view.
 *
 * `placement="inline"` (solid card paper, always the card surface) animates
 * in flow with `opacity 0 / translateY 6pt / scale 0.98` on the fluid spring
 * and out over the 110ms exit curve. `placement="bottom"` (default) and
 * `placement="center"` present a modal `Dialog` over the `tone-scrim`
 * backdrop with the floating glass paper (`surface="glass"`, default) or the
 * solid card with `shadowLg` (`surface="solid"`), anchored bottom (16pt above
 * the safe area) or centred, capped to `maxWidth` (420pt). Bottom floating
 * trays that can be dismissed show a drag handle and swipe down to close
 * past 90pt or 400pt/s. Escape, the backdrop (with `closeOnBackdrop`), the
 * close button and a swipe all report `onOpenChange(false)`.
 *
 * The first render of an open tray is settled. Reduced motion fades opacity
 * over 120ms without travel or scale; instant motion cuts. `ScrollableLong`
 * content is the caller's responsibility (no inner Scroll; pass a `Scroll`
 * as children).
 */
import {
  cleanup,
  createAnimatedValue,
  effect,
  locale as nshLocale,
  signal,
  Text,
  untracked,
  View,
  type AnimatedValue,
  type JSX,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Button, Dialog } from "nsh/base";
import {
  FLUID_TRAY_EXIT_MS,
  FLUID_TRAY_FLUID_SPRING,
  FLUID_TRAY_REDUCED_MS,
  fluidTrayLook,
  read,
  resolveFluidTrayCanDismiss,
  resolveFluidTrayCanSwipeDismiss,
  resolveFluidTrayShowClose,
  resolveFluidTrayShowDragHandle,
  resolveFluidTrayViewMotion,
  resolveFluidTrayViewDirection,
  shouldFluidTrayDismissBySwipe,
  type FluidTrayPhase,
  type FluidTrayViewMotion,
  type ToneFluidTrayPlacement,
  type ToneFluidTraySurface,
} from "../looks";
import { ToneIcon, TONE_ICON_STROKE } from "../icons";

export {
  FLUID_TRAY_BACKDROP_GUTTER,
  FLUID_TRAY_BOTTOM_INSET,
  FLUID_TRAY_DEFAULT_MAX_WIDTH,
  FLUID_TRAY_EXIT_EASING,
  FLUID_TRAY_EXIT_MS,
  FLUID_TRAY_FLUID_SPRING,
  FLUID_TRAY_HANDLE_H,
  FLUID_TRAY_HANDLE_MB,
  FLUID_TRAY_HANDLE_PAD_Y,
  FLUID_TRAY_HANDLE_W,
  FLUID_TRAY_HEADER_GAP,
  FLUID_TRAY_HEADER_LEFT_GAP,
  FLUID_TRAY_HEADER_MB,
  FLUID_TRAY_HEADING_TRACKING,
  FLUID_TRAY_ICON_BTN,
  FLUID_TRAY_ICON_SIZE,
  FLUID_TRAY_OUT_EASING,
  FLUID_TRAY_PAD,
  FLUID_TRAY_PAD_TOP_HANDLE,
  FLUID_TRAY_REDUCED_MS,
  FLUID_TRAY_SUBTITLE_MT,
  FLUID_TRAY_SWIPE_DISTANCE,
  FLUID_TRAY_SWIPE_VELOCITY,
  FLUID_TRAY_VIEW_ENTER_MS,
  FLUID_TRAY_VIEW_ENTER_TRAVEL,
  FLUID_TRAY_VIEW_EXIT_MS,
  FLUID_TRAY_VIEW_EXIT_TRAVEL,
  fluidTrayLook,
  resolveFluidTrayCanDismiss,
  resolveFluidTrayCanSwipeDismiss,
  resolveFluidTrayCopy,
  resolveFluidTrayFloating,
  resolveFluidTrayMotion,
  resolveFluidTrayPanelTransform,
  resolveFluidTrayShowClose,
  resolveFluidTrayShowDragHandle,
  resolveFluidTraySurface,
  resolveFluidTrayViewDirection,
  resolveFluidTrayViewExitOffset,
  resolveFluidTrayViewMotion,
  resolveFluidTrayViewOffset,
  shouldFluidTrayDismissBySwipe,
} from "../looks";
export type {
  FluidTrayCopy,
  FluidTrayLookOptions,
  FluidTrayMotionSpec,
  FluidTrayPanelTransform,
  FluidTrayPhase,
  FluidTrayViewMotion,
  ToneFluidTrayPlacement,
  ToneFluidTraySurface,
} from "../looks";

export interface ToneFluidTrayProps {
  /** Shown while true (controlled with `onOpenChange`); omit for internal visibility. */
  open?: boolean;
  /** Initial visibility when `open` is not set. */
  defaultOpen?: boolean;
  /** Called with the requested visibility (backdrop, Escape, close button, swipe or inline dismissal paths). */
  onOpenChange?: (open: boolean) => void;
  /** Active view identifier; changing it cross-slides the content and morphs the height. */
  viewKey: string;
  /** Header title rendered beside the back/close controls; also the dialog's accessible name when a string. */
  title?: string | JSX.Element;
  /** Concise subtitle under the title. */
  subtitle?: string | JSX.Element;
  /** When provided, shows the back button in the header; pressing it plays the reverse direction. */
  onBack?: () => void;
  /** Accessible label for the back button (default `返回` / `Back`). */
  backLabel?: string;
  /** Floating glass paper (default for floating placements) or solid card paper; inline is always solid. */
  surface?: ToneFluidTraySurface;
  /** Bottom floating tray (default), centred floating tray or in-flow inline surface. */
  placement?: ToneFluidTrayPlacement;
  /** Maximum tray width in points for floating placements (default 420). */
  maxWidth?: number;
  /** Show the top-right close button when can be dismissed (default true for floating). */
  showClose?: boolean;
  /** Close when pressing the backdrop in floating placements (default true). */
  closeOnBackdrop?: boolean;
  /** Allow dismissing floating trays via swipe-down, Escape, backdrop or close button (default true). */
  dismissible?: boolean;
  /** Locale for built-in copy; defaults to NSH `locale()`. */
  locale?: string;
  /** Extra classes on the surface paper. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Extra classes on the padded content wrapper. */
  contentClass?: string;
  /** Extra classes (alias of `contentClass`). */
  contentClassName?: string;
  /** Root test ID (the panel wrapper); suffixes listed in the docs. */
  testID?: string;
  /** Extra style merged last on the panel wrapper. */
  style?: ViewStyle;
  children?: JSX.Element | JSX.Element[] | string;
}

interface TrayScene {
  id: number;
  key: string;
  node: JSX.Element | JSX.Element[] | string | undefined;
  status: "entering" | "current" | "exiting";
  opacity: AnimatedValue;
  x: AnimatedValue;
}

/**
 * ToneFluidTray: single-surface height-morphing tray with cross-sliding
 * views, inline / bottom / centre placements, glass or solid paper,
 * drag-handle swipe dismissal and localized header controls.
 */
export function ToneFluidTray(props: ToneFluidTrayProps): JSX.Element {
  const locale = () => props.locale ?? nshLocale();
  const look = fluidTrayLook({
    placement: () => props.placement,
    surface: () => props.surface,
    maxWidth: () => props.maxWidth,
    locale,
    backLabel: () => props.backLabel,
    title: () => props.title,
    style: () => props.style,
  });

  const internalOpen = signal(props.defaultOpen ?? false);
  const open = (): boolean => (props.open !== undefined ? props.open : internalOpen());

  let prevOpen = untracked(() => open());
  let mountedValue = prevOpen;
  const mounted = signal(prevOpen);
  let phaseValue: FluidTrayPhase = prevOpen ? "shown" : "hidden";
  const phase = signal<FluidTrayPhase>(phaseValue);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const hoveredBack = signal(false);
  const hoveredClose = signal(false);
  const dragY = createAnimatedValue(0);

  let anchorRef: ViewRef | null = null;
  let alive = true;
  let nextSceneId = 2;
  let backSeq = 0;
  let consumedBackSeq = 0;
  let lastKey = untracked(() => props.viewKey);
  let lastChildren = untracked(() => props.children);

  const firstOpacity = createAnimatedValue(1);
  const firstX = createAnimatedValue(0);
  const scenes = signal<TrayScene[]>([
    { id: 1, key: lastKey, node: lastChildren, status: "current", opacity: firstOpacity, x: firstX },
  ]);

  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const copy = () => look.copy;
  const floating = () => look.isFloating;
  const canDismiss = () => resolveFluidTrayCanDismiss(props.dismissible ?? true, props.onOpenChange !== undefined);
  const showClose = () => resolveFluidTrayShowClose(props.showClose, floating(), canDismiss());
  const showHandle = () => resolveFluidTrayShowDragHandle(look.placement, canDismiss());
  const canSwipe = () => floating() && resolveFluidTrayCanSwipeDismiss(showHandle(), look.motionState.reduced);
  const hasHeader = () => props.title !== undefined || props.subtitle !== undefined || props.onBack !== undefined || showClose();

  const setPhase = (next: FluidTrayPhase) => {
    phaseValue = next;
    phase.set(next);
  };

  const requestClose = () => {
    if (props.open === undefined) internalOpen.set(false);
    props.onOpenChange?.(false);
  };

  const handleBack = () => {
    backSeq += 1;
    props.onBack?.();
  };

  const handleClose = () => {
    if (!canDismiss()) return;
    requestClose();
  };

  const onBackdropPress = () => {
    if ((props.closeOnBackdrop ?? true) && canDismiss() && phaseValue !== "exiting") requestClose();
  };

  const handlePanEnd = (e: { cancelled: boolean; translation: { x: number; y: number }; velocity: { x: number; y: number } }) => {
    dragY.set(0);
    if (e.cancelled) return;
    if (shouldFluidTrayDismissBySwipe(e.translation.y, e.velocity.y)) handleClose();
  };

  // Enter on open, exit before unmounting; the initial open state shows at rest.
  effect(() => {
    const isOpen = open();
    if (isOpen === prevOpen) return;
    prevOpen = isOpen;
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    if (isOpen) {
      dragY.set(0);
      mountedValue = true;
      mounted.set(true);
      setPhase("entering");
      const entering = look.enterDurationMs > 0;
      timer = setTimeout(
        () => {
          timer = undefined;
          if (prevOpen) setPhase("shown");
        },
        entering ? 16 : 0,
      );
      return;
    }
    if (!mountedValue) return;
    setPhase("exiting");
    timer = setTimeout(
      () => {
        timer = undefined;
        if (prevOpen) return;
        mountedValue = false;
        mounted.set(false);
        setPhase("hidden");
      },
      look.exitDurationMs,
    );
  });

  cleanup(() => {
    alive = false;
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    for (const scene of untracked(() => scenes())) {
      scene.opacity.stop();
      scene.x.stop();
    }
  });

  const settleCurrent = (sceneId: number) => {
    if (!alive) return;
    const cur = scenes();
    let changed = false;
    const next = cur.map((scene) => {
      if (scene.id === sceneId && scene.status === "entering") {
        changed = true;
        return { ...scene, status: "current" as const };
      }
      return scene;
    });
    if (changed) scenes.set(next);
  };

  const removeScene = (sceneId: number) => {
    if (!alive) return;
    const cur = scenes();
    if (!cur.some((scene) => scene.id === sceneId)) return;
    scenes.set(cur.filter((scene) => scene.id !== sceneId));
  };

  const animateEnter = (scene: TrayScene, spec: FluidTrayViewMotion) => {
    if (spec.instant) {
      scene.opacity.set(spec.enterFromOpacity);
      scene.x.set(spec.enterFromX);
      settleCurrent(scene.id);
      return;
    }
    const options = { duration: spec.enterMs, easing: spec.enterEasing };
    Promise.all([
      scene.opacity.timing(1, options),
      scene.x.timing(0, options),
    ]).then(() => settleCurrent(scene.id));
  };

  const animateExit = (scene: TrayScene, spec: FluidTrayViewMotion) => {
    if (spec.instant) {
      removeScene(scene.id);
      return;
    }
    const options = { duration: spec.exitMs, easing: spec.exitEasing };
    Promise.all([
      scene.opacity.timing(spec.exitToOpacity, options),
      scene.x.timing(spec.exitToX, options),
    ]).then(() => removeScene(scene.id));
  };

  const transitionTo = (key: string, node: TrayScene["node"], spec: FluidTrayViewMotion) => {
    const prev = scenes();
    if (spec.instant) {
      for (const scene of prev) {
        scene.opacity.stop();
        scene.x.stop();
      }
      scenes.set([
        {
          id: nextSceneId++,
          key,
          node,
          status: "current",
          opacity: createAnimatedValue(1),
          x: createAnimatedValue(0),
        },
      ]);
      return;
    }
    const next: TrayScene[] = [];
    const leaving: TrayScene[] = [];
    for (const scene of prev) {
      if (scene.status === "exiting") {
        next.push(scene);
        continue;
      }
      const marked: TrayScene = { ...scene, status: "exiting" };
      next.push(marked);
      leaving.push(marked);
    }
    const entering: TrayScene = {
      id: nextSceneId++,
      key,
      node,
      status: "entering",
      opacity: createAnimatedValue(spec.enterFromOpacity),
      x: createAnimatedValue(spec.enterFromX),
    };
    next.push(entering);
    scenes.set(next);
    for (const scene of leaving) animateExit(scene, spec);
    animateEnter(entering, spec);
  };

  // React to viewKey changes: reverse when a back press happened, morph the
  // height with NSH's layout animation on the fluid spring, slide the views.
  effect(() => {
    const key = props.viewKey;
    if (key === lastKey) return;
    lastKey = key;
    const node = untracked(() => props.children);
    const dir = resolveFluidTrayViewDirection(backSeq, consumedBackSeq);
    consumedBackSeq = backSeq;
    const lookLocale = untracked(() => look.locale);
    untracked(() => {
      const st = look.motionState;
      const spec = resolveFluidTrayViewMotion(st, dir, lookLocale);
      if (!spec.instant && !spec.reduced && anchorRef) {
        anchorRef.animateLayout({
          type: "spring",
          stiffness: FLUID_TRAY_FLUID_SPRING.stiffness,
          damping: FLUID_TRAY_FLUID_SPRING.damping,
          mass: FLUID_TRAY_FLUID_SPRING.mass,
        });
      }
      transitionTo(key, node, spec);
    });
  });

  const state = () => look.motionState;

  const renderContent = () => (
    <View
      testID={id("surface")}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.panelSurfaceStyle}
    >
      <View
        testID={id("content")}
        class={[props.contentClass, props.contentClassName].filter(Boolean).join(" ") || undefined}
        style={look.innerStyle(showHandle())}
      >
        {showHandle() ? (
          <View
            testID={id("handle-row")}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.handleRowStyle}
          >
            <View testID={id("handle")} style={look.handlePillStyle} />
          </View>
        ) : null}
        {hasHeader() ? (
          <View testID={id("header")} style={look.headerStyle}>
            <View testID={id("header-left")} style={look.headerLeftStyle}>
              {props.onBack !== undefined ? (
                <Button
                  testID={id("back")}
                  accessibilityLabel={copy().back}
                  hitSlop={look.hitSlop}
                  style={look.backButtonStyle(hoveredBack())}
                  focusVisibleStyle={look.focusVisibleStyle}
                  onMouseEnter={() => hoveredBack.set(true)}
                  onMouseLeave={() => hoveredBack.set(false)}
                  onPress={handleBack}
                >
                  <ToneIcon
                    name="chevron-left"
                    size={15}
                    strokeWidth={TONE_ICON_STROKE}
                    absoluteStrokeWidth
                    tint={look.backIconTint(hoveredBack())}
                  />
                </Button>
              ) : null}
              {props.title !== undefined || props.subtitle !== undefined ? (
                <View style={look.titleStackStyle}>
                  {props.title !== undefined ? (
                    <View testID={id("title")} style={{ minWidth: 0 }}>
                      {typeof props.title === "string" ? (
                        <Text style={look.titleStyle}>{props.title}</Text>
                      ) : (
                        props.title
                      )}
                    </View>
                  ) : null}
                  {props.subtitle !== undefined ? (
                    <View testID={id("subtitle")} style={{ minWidth: 0 }}>
                      {typeof props.subtitle === "string" ? (
                        <Text style={look.subtitleStyle}>{props.subtitle}</Text>
                      ) : (
                        props.subtitle
                      )}
                    </View>
                  ) : null}
                </View>
              ) : null}
            </View>
            {showClose() ? (
              <Button
                testID={id("close")}
                accessibilityLabel={copy().close}
                hitSlop={look.hitSlop}
                style={look.closeButtonStyle(hoveredClose())}
                focusVisibleStyle={look.focusVisibleStyle}
                onMouseEnter={() => hoveredClose.set(true)}
                onMouseLeave={() => hoveredClose.set(false)}
                onPress={handleClose}
              >
                <ToneIcon
                  name="x"
                  size={15}
                  strokeWidth={TONE_ICON_STROKE}
                  absoluteStrokeWidth
                  tint={look.closeIconTint(hoveredClose())}
                />
              </Button>
            ) : null}
          </View>
        ) : null}
        <View testID={id("view")} style={look.contentStyle}>
          <Each of={scenes()} key={(scene) => scene.id}>
            {(scene) => {
              const exiting = () => scene().status === "exiting";
              return (
                <View
                  testID={id(`scene-${scene().id}`)}
                  style={{
                    ...look.sceneStyle(exiting()),
                    opacity: scene().opacity,
                    translate: [scene().x, 0],
                  }}
                  accessibilityElementsHidden={exiting()}
                  importantForAccessibility={exiting() ? "no-hide-descendants" : undefined}
                >
                  {scene().node}
                </View>
              );
            }}
          </Each>
        </View>
      </View>
    </View>
  );

  if (!floating()) {
    return mounted() ? (
      <View
        testID={props.testID}
        ref={(node: ViewRef) => {
          anchorRef = node;
        }}
        style={{ ...look.inlineRootStyle, ...look.panelStyle, ...look.panelMotionStyle(phase()) }}
      >
        {renderContent()}
      </View>
    ) : (
      <></>
    );
  }

  const panelStyle = (): ViewStyle => {
    const swipe = canSwipe();
    return {
      ...look.panelStyle,
      ...look.panelMotionStyle(phase()),
      ...(swipe ? { translate: [0, dragY] as [number, AnimatedValue] } : {}),
    };
  };

  return (
    <>
      {mounted() ? (
        <Dialog
          testID={id("dialog")}
          open
          animation="none"
          role="dialog"
          accessibilityLabel={copy().ariaLabel}
          closeOnEscape={canDismiss()}
          closeOnBackdropPress={false}
          closeOnSwipe={false}
          autoFocus
          onCancel={() => {
            if (phaseValue !== "exiting") handleClose();
          }}
          style={look.dialogStyle}
        >
          <View testID={id("layer")} style={look.layerStyle}>
            <View
              testID={id("backdrop")}
              accessible={false}
              focusable={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              onPress={onBackdropPress}
              style={{ ...look.scrimStyle, ...look.scrimMotionStyle(phase()) }}
            />
            <View
              testID={props.testID}
              ref={(node: ViewRef) => {
                anchorRef = node;
              }}
              style={panelStyle()}
              pan={canSwipe() ? { y: dragY } : undefined}
              onPanEnd={canSwipe() ? handlePanEnd : undefined}
            >
              {renderContent()}
            </View>
          </View>
        </Dialog>
      ) : null}
    </>
  );
}

export const FluidTray = ToneFluidTray;
export type FluidTrayProps = ToneFluidTrayProps;
export default ToneFluidTray;
