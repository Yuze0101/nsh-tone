/**
 * Fluid tray look: `ToneFluidTray`, Tone UI's family-style single-surface
 * height-morphing tray (catalog "Fluid Tray" 流体多级托盘, registry item `fluid`).
 *
 * One surface morphs between views (`viewKey`): the content cross-slides from
 * `direction >= 0` (`+14pt`, mirrored in RTL) and fades in over the 180ms
 * `pageEnter` tween on the `out` curve; the outgoing view slides the other way
 * (`-12pt`, mirrored) and fades out over the 120ms `pageExit` tween on the
 * `exit` curve while popped out of layout. Going back (`onBack` pressed before
 * the key changes) reverses the direction. Reduced motion drops the travel for
 * a 120ms opacity fade both ways; instant cuts.
 *
 * Placements:
 *  - `inline` (default when placed in flow? no — Tone's default is `bottom`;
 *    inline is the in-flow opaque card): the surface is always the solid card
 *    paper (`card` fill, 1pt `tone-border`, `radii.xl` continuous corners,
 *    `shadowLg`), entering and exiting with `opacity 0 / scale 0.98 /
 *    translateY 6pt` on the fluid spring (420/34/0.85) and the 110ms exit
 *    curve. First render is settled.
 *  - `bottom` (default): a floating dialog over the `tone-scrim` backdrop,
 *    bottom-anchored with a 16pt inset above the safe area, `maxWidth` 420pt,
 *    entering from `opacity 0 / translateY 24pt / scale 0.97` on the fluid
 *    spring and exiting to `opacity 0 / translateY 20pt / scale 0.98` over the
 *    110ms exit curve.
 *  - `center`: the floating dialog centred in the window, entering from
 *    `opacity 0 / translateY 8pt / scale 0.96` and exiting to `opacity 0 /
 *    translateY 6pt / scale 0.96`.
 * Floating trays use `surface="glass"` (default) — the floating glass paper
 * (`ToneGlass` tier floating, `radii.xl` corners, popover fill, border,
 * popover shadow; dark border is `tone-border-strong`) — or `surface="solid"`
 * (the card paper with `shadowLg`). Inside a glass surface, or inline, the
 * surface is always solid (Tone's `effectiveSurface`). Reduced motion fades
 * opacity over 120ms without travel or scale; instant cuts.
 *
 * Bottom floating trays that can be dismissed (`dismissible` and
 * `onOpenChange` supplied) show a 36×4pt `tone-border-strong` drag handle with
 * 4pt vertical padding and a 12pt bottom margin, and swipe down to close past
 * 90pt of travel or 400pt/s of velocity (ignored under reduced motion). The
 * header (16pt below the handle) holds an optional 28pt bordered back button
 * (chevron-left), the 15pt/600 ink title with the −0.015em heading tracking
 * and a 14pt muted subtitle, and an optional 28pt ghost close button. The
 * content is inset 20pt (10pt top padding when the handle shows). Copy is
 * localized (`关闭` / `Close`, `返回` / `Back`, fallback dialog name
 * `流体操作托盘` / `Fluid action tray`).
 */
import { colorScheme, safeArea, type JSX, type TextStyle, type ViewStyle } from "nsh";
import { toneFinishes } from "../finishes";
import { TONE_DURATIONS, TONE_EASINGS, TONE_SPRINGS, toneSpringTimingFunction, type ToneSpringSpec } from "../motion";
import { focusRing, hitSlopFor, read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";
import { resolveTransitionPanelDirection } from "./transition-panel";

export type ToneFluidTraySurface = "glass" | "solid";
export type ToneFluidTrayPlacement = "bottom" | "center" | "inline";
export type FluidTrayPhase = "hidden" | "entering" | "shown" | "exiting";

export interface FluidTrayCopy {
  /** Back button accessible label (zh 返回 / en Back). */
  back: string;
  /** Close button accessible label (zh 关闭 / en Close). */
  close: string;
  /** Dialog accessible name when no string title is given. */
  ariaLabel: string;
}

export interface FluidTrayPanelTransform {
  /** Vertical travel in points. */
  y: number;
  /** Scale factor. */
  scale: number;
}

export interface FluidTrayMotionSpec {
  reduced: boolean;
  instant: boolean;
  /** Panel enter transition duration in milliseconds (0 under instant motion). */
  enterMs: number;
  /** Panel exit transition duration in milliseconds (0 under instant motion). */
  exitMs: number;
  /** View enter tween duration in milliseconds. */
  viewEnterMs: number;
  /** View exit tween duration in milliseconds. */
  viewExitMs: number;
  /** Scrim fade duration in milliseconds. */
  scrimMs: number;
  /** Fluid spring for the full-motion panel entrance. */
  spring?: ToneSpringSpec;
}

export interface FluidTrayViewMotion {
  reduced: boolean;
  instant: boolean;
  enterFromOpacity: number;
  enterFromX: number;
  exitToOpacity: number;
  exitToX: number;
  enterMs: number;
  exitMs: number;
  enterEasing: [number, number, number, number];
  exitEasing: [number, number, number, number];
}

export interface FluidTrayLookOptions {
  placement?: Live<ToneFluidTrayPlacement | undefined>;
  surface?: Live<ToneFluidTraySurface | undefined>;
  maxWidth?: Live<number | undefined>;
  locale?: Live<string | undefined>;
  backLabel?: Live<string | undefined>;
  title?: Live<string | JSX.Element | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Default floating tray max width (`max-w-sm` 384? Tone `maxWidth = 420`). */
export const FLUID_TRAY_DEFAULT_MAX_WIDTH = 420;
/** Content inset (Tone `p-5`). */
export const FLUID_TRAY_PAD = 20;
/** Top padding when the drag handle shows (Tone `pt-2.5`). */
export const FLUID_TRAY_PAD_TOP_HANDLE = 10;
export const FLUID_TRAY_HANDLE_W = 36;
export const FLUID_TRAY_HANDLE_H = 4;
export const FLUID_TRAY_HANDLE_PAD_Y = 4;
export const FLUID_TRAY_HANDLE_MB = 12;
export const FLUID_TRAY_HEADER_MB = 16;
export const FLUID_TRAY_HEADER_GAP = 12;
export const FLUID_TRAY_HEADER_LEFT_GAP = 8;
export const FLUID_TRAY_SUBTITLE_MT = 2;
export const FLUID_TRAY_ICON_BTN = 28;
export const FLUID_TRAY_ICON_SIZE = 15;
export const FLUID_TRAY_HEADING_TRACKING = -0.015;
/** Floating bottom inset above the safe area (`pb-[max(16px,env(safe-area-inset-bottom))]`). */
export const FLUID_TRAY_BOTTOM_INSET = 16;
/** Floating backdrop horizontal gutter (`px-4`). */
export const FLUID_TRAY_BACKDROP_GUTTER = 16;
/** Swipe-down dismissal thresholds (Tone `offset.y > 90 || velocity.y > 400`). */
export const FLUID_TRAY_SWIPE_DISTANCE = 90;
export const FLUID_TRAY_SWIPE_VELOCITY = 400;
/** View cross-slide travel: entering from `+14pt` in `direction`, exiting `-12pt`. */
export const FLUID_TRAY_VIEW_ENTER_TRAVEL = 14;
export const FLUID_TRAY_VIEW_EXIT_TRAVEL = 12;
/** Tween durations in milliseconds. */
export const FLUID_TRAY_VIEW_ENTER_MS = TONE_DURATIONS.pageEnter ?? 180;
export const FLUID_TRAY_VIEW_EXIT_MS = TONE_DURATIONS.pageExit ?? 120;
export const FLUID_TRAY_EXIT_MS = TONE_DURATIONS.micro ?? 110;
export const FLUID_TRAY_REDUCED_MS = 120;
/** Fluid spring (k 420 / c 34 / m 0.85) driving the panel entrance and height morph. */
export const FLUID_TRAY_FLUID_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.fluid;
  return {
    stiffness: s?.stiffness ?? 420,
    damping: s?.damping ?? 34,
    mass: s?.mass ?? 0.85,
  };
})();
export const FLUID_TRAY_OUT_EASING: [number, number, number, number] = [
  TONE_EASINGS.out?.points[0] ?? 0.23,
  TONE_EASINGS.out?.points[1] ?? 1,
  TONE_EASINGS.out?.points[2] ?? 0.32,
  TONE_EASINGS.out?.points[3] ?? 1,
];
export const FLUID_TRAY_EXIT_EASING: [number, number, number, number] = [
  TONE_EASINGS.exit?.points[0] ?? 0.4,
  TONE_EASINGS.exit?.points[1] ?? 0,
  TONE_EASINGS.exit?.points[2] ?? 1,
  TONE_EASINGS.exit?.points[3] ?? 1,
];

/** Whether the placement is floating (bottom or center). */
export function resolveFluidTrayFloating(placement?: ToneFluidTrayPlacement): boolean {
  return placement !== "inline";
}

/** Effective surface: inline is always solid; floating honours `surface` (default glass). */
export function resolveFluidTraySurface(
  surface: ToneFluidTraySurface | undefined,
  floating: boolean,
): ToneFluidTraySurface {
  if (!floating) return "solid";
  return surface === "solid" ? "solid" : "glass";
}

/** Floating trays can be dismissed only when both `dismissible` and `onOpenChange` are supplied. */
export function resolveFluidTrayCanDismiss(dismissible = true, hasOnOpenChange = false): boolean {
  return dismissible && hasOnOpenChange;
}

/** Close button default: floating trays that can be dismissed. */
export function resolveFluidTrayShowClose(
  showClose: boolean | undefined,
  floating: boolean,
  canDismiss: boolean,
): boolean {
  if (showClose !== undefined) return showClose;
  return floating && canDismiss;
}

/** Drag handle: bottom-placement trays that can be dismissed. */
export function resolveFluidTrayShowDragHandle(placement: ToneFluidTrayPlacement, canDismiss: boolean): boolean {
  return placement === "bottom" && canDismiss;
}

/** Swipe dismissal: with the drag handle and under non-reduced motion. */
export function resolveFluidTrayCanSwipeDismiss(showDragHandle: boolean, reduced: boolean): boolean {
  return showDragHandle && !reduced;
}

/** Swipe release rule: more than 90pt of downward travel or faster than 400pt/s. */
export function shouldFluidTrayDismissBySwipe(translationY: number, velocityY: number): boolean {
  return translationY > FLUID_TRAY_SWIPE_DISTANCE || velocityY > FLUID_TRAY_SWIPE_VELOCITY;
}

/** Direction for a view change: backward when a back press happened since the last change. */
export function resolveFluidTrayViewDirection(backSeq: number, consumedBackSeq: number): number {
  return backSeq > consumedBackSeq ? -1 : 1;
}

/** View enter offset in points (`direction >= 0` forward; mirrored in RTL locales). */
export function resolveFluidTrayViewOffset(direction: number | null | undefined, locale?: string | null): number {
  const sign = (direction ?? 1) >= 0 ? 1 : -1;
  const rtl = resolveTransitionPanelDirection(locale) === "rtl" ? -1 : 1;
  return sign * FLUID_TRAY_VIEW_ENTER_TRAVEL * rtl;
}

/** View exit target offset in points (`-12pt` mirrored in direction and RTL). */
export function resolveFluidTrayViewExitOffset(direction: number | null | undefined, locale?: string | null): number {
  const sign = (direction ?? 1) >= 0 ? 1 : -1;
  const rtl = resolveTransitionPanelDirection(locale) === "rtl" ? -1 : 1;
  return -sign * FLUID_TRAY_VIEW_EXIT_TRAVEL * rtl;
}

/** Localized copy for the tray's chrome. */
export function resolveFluidTrayCopy(
  locale?: string,
  backLabel?: string,
  title?: string | JSX.Element,
): FluidTrayCopy {
  const isZh = (locale ?? "en").toLowerCase().startsWith("zh");
  return {
    back: backLabel && backLabel.length > 0 ? backLabel : isZh ? "返回" : "Back",
    close: isZh ? "关闭" : "Close",
    ariaLabel: typeof title === "string" && title.length > 0 ? title : isZh ? "流体操作托盘" : "Fluid action tray",
  };
}

/** Motion spec for the panel, views and scrim under the current motion state. */
export function resolveFluidTrayMotion(state: { reduced?: boolean; instant?: boolean } = {}): FluidTrayMotionSpec {
  if (state.instant) {
    return { reduced: true, instant: true, enterMs: 0, exitMs: 0, viewEnterMs: 0, viewExitMs: 0, scrimMs: 0 };
  }
  if (state.reduced) {
    return {
      reduced: true,
      instant: false,
      enterMs: FLUID_TRAY_REDUCED_MS,
      exitMs: FLUID_TRAY_REDUCED_MS,
      viewEnterMs: FLUID_TRAY_REDUCED_MS,
      viewExitMs: FLUID_TRAY_REDUCED_MS,
      scrimMs: FLUID_TRAY_REDUCED_MS,
    };
  }
  return {
    reduced: false,
    instant: false,
    enterMs: TONE_DURATIONS.springFluid ?? 260,
    exitMs: FLUID_TRAY_EXIT_MS,
    viewEnterMs: FLUID_TRAY_VIEW_ENTER_MS,
    viewExitMs: FLUID_TRAY_VIEW_EXIT_MS,
    scrimMs: FLUID_TRAY_VIEW_ENTER_MS,
    spring: { ...FLUID_TRAY_FLUID_SPRING },
  };
}

/** Panel transform at the start (enter) or end (exit) of the placement's motion. */
export function resolveFluidTrayPanelTransform(
  placement: ToneFluidTrayPlacement,
  kind: "enter" | "exit",
): FluidTrayPanelTransform {
  if (placement === "inline") return { y: 6, scale: 0.98 };
  if (placement === "center") return kind === "enter" ? { y: 8, scale: 0.96 } : { y: 6, scale: 0.96 };
  return kind === "enter" ? { y: 24, scale: 0.97 } : { y: 20, scale: 0.98 };
}

/** View cross-slide motion spec for a change in `direction`. */
export function resolveFluidTrayViewMotion(
  state: { reduced?: boolean; instant?: boolean } = {},
  direction?: number | null,
  locale?: string | null,
): FluidTrayViewMotion {
  if (state.instant) {
    return {
      reduced: true,
      instant: true,
      enterFromOpacity: 1,
      enterFromX: 0,
      exitToOpacity: 0,
      exitToX: 0,
      enterMs: 0,
      exitMs: 0,
      enterEasing: [...FLUID_TRAY_OUT_EASING] as [number, number, number, number],
      exitEasing: [...FLUID_TRAY_EXIT_EASING] as [number, number, number, number],
    };
  }
  if (state.reduced) {
    return {
      reduced: true,
      instant: false,
      enterFromOpacity: 0,
      enterFromX: 0,
      exitToOpacity: 0,
      exitToX: 0,
      enterMs: FLUID_TRAY_REDUCED_MS,
      exitMs: FLUID_TRAY_REDUCED_MS,
      enterEasing: [...FLUID_TRAY_OUT_EASING] as [number, number, number, number],
      exitEasing: [...FLUID_TRAY_OUT_EASING] as [number, number, number, number],
    };
  }
  return {
    reduced: false,
    instant: false,
    enterFromOpacity: 0,
    enterFromX: resolveFluidTrayViewOffset(direction, locale),
    exitToOpacity: 0,
    exitToX: resolveFluidTrayViewExitOffset(direction, locale),
    enterMs: FLUID_TRAY_VIEW_ENTER_MS,
    exitMs: FLUID_TRAY_VIEW_EXIT_MS,
    enterEasing: [...FLUID_TRAY_OUT_EASING] as [number, number, number, number],
    exitEasing: [...FLUID_TRAY_EXIT_EASING] as [number, number, number, number],
  };
}

/** Reactive fluid-tray look. */
export function fluidTrayLook(options: FluidTrayLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const state = () => axis.motion.state();
  const placement = (): ToneFluidTrayPlacement => {
    const p = read(options.placement);
    return p === "center" || p === "inline" || p === "bottom" ? p : "bottom";
  };
  const isFloating = (): boolean => resolveFluidTrayFloating(placement());
  const surface = (): ToneFluidTraySurface => resolveFluidTraySurface(read(options.surface), isFloating());
  const maxWidth = (): number => {
    const v = read(options.maxWidth);
    return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : FLUID_TRAY_DEFAULT_MAX_WIDTH;
  };
  const locale = (): string | undefined => read(options.locale);
  const copy = (): FluidTrayCopy => resolveFluidTrayCopy(locale(), read(options.backLabel), read(options.title));
  const motion = (): FluidTrayMotionSpec => resolveFluidTrayMotion(state());
  const dark = (): boolean => colorScheme() === "dark";

  return {
    axis,
    get placement(): ToneFluidTrayPlacement {
      return placement();
    },
    get isFloating(): boolean {
      return isFloating();
    },
    get surface(): ToneFluidTraySurface {
      return surface();
    },
    get maxWidth(): number {
      return maxWidth();
    },
    get locale(): string | undefined {
      return locale();
    },
    get copy(): FluidTrayCopy {
      return copy();
    },
    get motionState(): { reduced: boolean; instant: boolean } {
      const s = state();
      return { reduced: s.reduced, instant: s.instant };
    },
    get motion(): FluidTrayMotionSpec {
      return motion();
    },
    /** Milliseconds the panel enter takes before settling (0 under instant motion). */
    get enterDurationMs(): number {
      return motion().enterMs;
    },
    /** Milliseconds the panel exit takes before unmounting (0 under instant motion). */
    get exitDurationMs(): number {
      return motion().exitMs;
    },
    /** Dialog popup host style: fills the root so the layer can anchor. */
    get dialogStyle(): ViewStyle {
      return { flex: 1 };
    },
    /** Extra style merged last on the panel wrapper. */
    get extraStyle(): ViewStyle {
      return read(options.style) ?? {};
    },
    /** Floating layer: full window, bottom- or centre-aligned, 16pt gutters, safe-area bottom inset. */
    get layerStyle(): ViewStyle {
      const bottom = placement() === "bottom";
      const insets = safeArea() as { bottom?: number } | null | undefined;
      const safeBottom = typeof insets?.bottom === "number" ? insets.bottom : 0;
      return {
        flex: 1,
        position: "relative",
        alignItems: "center",
        justifyContent: bottom ? "flex-end" : "center",
        paddingHorizontal: FLUID_TRAY_BACKDROP_GUTTER,
        paddingBottom: bottom ? Math.max(FLUID_TRAY_BOTTOM_INSET, safeBottom) : 0,
      };
    },
    /** Backdrop: full-bleed `tone-scrim`. */
    get scrimStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        backgroundColor: toneColor("tone-scrim"),
      };
    },
    /** Backdrop opacity transition by phase (180ms out in, 120ms exit out; reduced 120ms). */
    scrimMotionStyle(phase: FluidTrayPhase): ViewStyle {
      if (phase === "hidden") return { opacity: 0 };
      const st = motion();
      const exiting = phase === "exiting";
      if (st.instant) return { opacity: exiting ? 0 : 1, transitionProperty: "opacity", transitionDuration: 0, transitionTimingFunction: "linear" };
      const duration = exiting ? (st.reduced ? FLUID_TRAY_REDUCED_MS : FLUID_TRAY_EXIT_MS) : st.scrimMs;
      return {
        opacity: exiting || phase === "entering" ? 0 : 1,
        transitionProperty: "opacity",
        transitionDuration: duration,
        transitionTimingFunction: exiting && !st.reduced ? TONE_EASINGS.exit!.css : TONE_EASINGS.out!.css,
      };
    },
    /** Panel wrapper: full width of the layer, capped to `maxWidth` while floating; extra style merged last. */
    get panelStyle(): ViewStyle {
      return {
        width: "100%",
        ...(isFloating() ? { maxWidth: maxWidth() } : {}),
        ...(read(options.style) ?? {}),
      };
    },
    /** Surface paper: glass → floating glass paper (dark border strong); solid → card paper with `shadowLg`. */
    get panelSurfaceStyle(): ViewStyle {
      const metrics = m();
      if (surface() === "glass") {
        return {
          width: "100%",
          overflow: "hidden",
          backgroundColor: toneColor("tone-bg-popover"),
          borderWidth: 1,
          borderColor: toneColor(dark() ? "tone-border-strong" : "tone-border"),
          borderRadius: metrics.radii.xl,
          borderCurve: "continuous",
          boxShadow: toneFinishes().elevation.shadowPopover,
        };
      }
      return {
        width: "100%",
        overflow: "hidden",
        backgroundColor: toneColor("tone-bg-card"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        borderRadius: metrics.radii.xl,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowLg,
      };
    },
    /** Inline wrapper: full width, clipped for the scale/translate entrance. */
    get inlineRootStyle(): ViewStyle {
      return { width: "100%", overflow: "hidden" };
    },
    /** Panel enter/exit motion by phase and placement. */
    panelMotionStyle(phase: FluidTrayPhase): ViewStyle {
      if (phase === "hidden") return { opacity: 0 };
      const st = motion();
      const placementNow = placement();
      const enterMs = st.enterMs;
      const exitMs = st.exitMs;
      const enterTiming = st.reduced ? TONE_EASINGS.out!.css : toneSpringTimingFunction("fluid");
      const exitTiming = st.reduced ? TONE_EASINGS.out!.css : TONE_EASINGS.exit!.css;
      const tf = (t: FluidTrayPanelTransform): string => `translateY(${t.y}px) scale(${t.scale})`;
      if (st.instant) {
        return { opacity: phase === "exiting" ? 0 : 1, transitionProperty: "opacity", transitionDuration: 0, transitionTimingFunction: "linear" };
      }
      if (phase === "exiting") {
        const exit = resolveFluidTrayPanelTransform(placementNow, "exit");
        return {
          opacity: 0,
          ...(st.reduced ? {} : { transform: tf(exit) }),
          transitionProperty: st.reduced ? "opacity" : "opacity, transform",
          transitionDuration: exitMs,
          transitionTimingFunction: exitTiming,
        };
      }
      if (phase === "entering") {
        const enter = resolveFluidTrayPanelTransform(placementNow, "enter");
        return {
          opacity: 0,
          ...(st.reduced ? {} : { transform: tf(enter) }),
          transitionProperty: st.reduced ? "opacity" : "opacity, transform",
          transitionDuration: enterMs,
          transitionTimingFunction: enterTiming,
        };
      }
      return {
        opacity: 1,
        ...(st.reduced ? {} : { transform: tf({ y: 0, scale: 1 }) }),
        transitionProperty: st.reduced ? "opacity" : "opacity, transform",
        transitionDuration: enterMs,
        transitionTimingFunction: enterTiming,
      };
    },
    /** Body inset: 20pt, 10pt on top when the drag handle shows. */
    innerStyle(showHandle: boolean): ViewStyle {
      return {
        padding: FLUID_TRAY_PAD,
        ...(showHandle ? { paddingTop: FLUID_TRAY_PAD_TOP_HANDLE } : {}),
      };
    },
    /** Drag handle row: centred 4pt-padded strip, 12pt bottom margin. */
    get handleRowStyle(): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: FLUID_TRAY_HANDLE_PAD_Y,
        marginBottom: FLUID_TRAY_HANDLE_MB,
      };
    },
    /** Drag handle pill: 36×4pt, pill corners, `tone-border-strong`. */
    get handlePillStyle(): ViewStyle {
      return {
        width: FLUID_TRAY_HANDLE_W,
        height: FLUID_TRAY_HANDLE_H,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-border-strong"),
      };
    },
    /** Header row: space-between, top aligned, 12pt gap, 16pt bottom margin. */
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: FLUID_TRAY_HEADER_GAP,
        marginBottom: FLUID_TRAY_HEADER_MB,
      };
    },
    /** Header left group: back button + title stack, 8pt gap. */
    get headerLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: FLUID_TRAY_HEADER_LEFT_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Title + subtitle stack. */
    get titleStackStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    /** Title: 15pt semibold ink, heading tracking, single line. */
    get titleStyle(): TextStyle {
      const size = m().text.base ?? 15;
      return {
        fontSize: size,
        fontWeight: 600,
        lineHeight: size * 1.3,
        letterSpacing: FLUID_TRAY_HEADING_TRACKING * size,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Subtitle: 14pt muted, 2pt above, single line. */
    get subtitleStyle(): TextStyle {
      const size = m().text.caption ?? 14;
      return {
        fontSize: size,
        lineHeight: size * 1.35,
        color: toneColor("tone-ink-muted"),
        marginTop: FLUID_TRAY_SUBTITLE_MT,
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Back button: 28pt bordered square, surface fill, secondary glyph, hover fill + ink. */
    backButtonStyle(hovered: boolean): ViewStyle {
      return {
        width: FLUID_TRAY_ICON_BTN,
        height: FLUID_TRAY_ICON_BTN,
        borderRadius: m().radii.sm,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor(hovered ? "tone-bg-hover" : "tone-bg-surface"),
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        ...transitionStyle(axis, "background-color, color", { durationMs: TONE_DURATIONS.micro ?? 110, easing: "out" }),
      };
    },
    /** Close button: 28pt ghost square, muted glyph, hover fill + ink. */
    closeButtonStyle(hovered: boolean): ViewStyle {
      return {
        width: FLUID_TRAY_ICON_BTN,
        height: FLUID_TRAY_ICON_BTN,
        borderRadius: m().radii.sm,
        backgroundColor: toneColor(hovered ? "tone-bg-hover" : "transparent"),
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        ...transitionStyle(axis, "background-color, color", { durationMs: TONE_DURATIONS.micro ?? 110, easing: "out" }),
      };
    },
    /** Keyboard focus halo (Tone double-ring). */
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Touch hit slop widening the 28pt icon buttons to the 44pt floor. */
    get hitSlop(): number | undefined {
      return hitSlopFor(FLUID_TRAY_ICON_BTN, { pointer: axis.pointer });
    },
    /** Glyph tint: back secondary → ink on hover; close muted → ink on hover. */
    backIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-secondary");
    },
    closeIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    /** Content wrapper holding the cross-sliding view scenes. */
    get contentStyle(): ViewStyle {
      return { position: "relative", width: "100%" };
    },
    /** View scene wrapper: current in flow; exiting overlaid on top, ignoring pointers. */
    sceneStyle(exiting: boolean): ViewStyle {
      if (exiting) {
        return {
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          pointerEvents: "none",
        };
      }
      return { width: "100%" };
    },
  };
}
