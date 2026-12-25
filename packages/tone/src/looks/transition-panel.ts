/**
 * Transition-panel look: Tone's keyed view transition container with an
 * RTL-aware directional slide + opacity cross-fade.
 *
 * The active scene enters from `offset` (14pt `--tone-page-travel`, sign from
 * `direction` and the locale's direction — RTL locales mirror it) and opacity
 * 0 on the gentle spring (k 320 / c 34 / m 1); the outgoing scene leaves to
 * `-offset × 0.65` and opacity 0 over 110ms on Tone's exit curve while
 * popped out of layout (absolute overlay). Reduced motion drops travel for a
 * 120ms opacity fade both ways; instant cuts (enter at once, exit unmounts
 * immediately); the first render appears settled without an entrance.
 */
import type { ViewStyle } from "nsh";
import {
  TONE_DURATIONS,
  TONE_EASINGS,
  TONE_PAGE_TRAVEL_PX,
  TONE_SPRINGS,
  type ToneSpringSpec,
} from "../motion";
import { read, useLookAxis, type Live } from "./common";

/** RTL locale base prefixes (Tone `TONE_RTL_PREFIXES`). */
export const TRANSITION_PANEL_RTL_PREFIXES: readonly string[] = [
  "ar",
  "he",
  "iw",
  "fa",
  "ur",
  "ps",
  "sd",
  "ug",
  "yi",
];

/** Directional travel in points (`--tone-page-travel`). */
export const TRANSITION_PANEL_TRAVEL = TONE_PAGE_TRAVEL_PX ?? 14;
/** Outgoing travel ratio: `-offset × 0.65` (Tone exit x). */
export const TRANSITION_PANEL_EXIT_RATIO = 0.65;
/** Exit tween duration in milliseconds (`--tone-dur-micro`, 110ms). */
export const TRANSITION_PANEL_EXIT_MS = TONE_DURATIONS.micro ?? 110;
/** Reduced-motion opacity fade in milliseconds (Tone reduced transition, 120ms). */
export const TRANSITION_PANEL_REDUCED_MS = 120;
/** Gentle settling spring (k 320 / c 34 / m 1) driving the entrance. */
export const TRANSITION_PANEL_GENTLE_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.gentle;
  return {
    stiffness: s?.stiffness ?? 320,
    damping: s?.damping ?? 34,
    mass: s?.mass ?? 1,
  };
})();
const OUT_POINTS = TONE_EASINGS.out?.points ?? [0.23, 1, 0.32, 1];
const EXIT_POINTS = TONE_EASINGS.exit?.points ?? [0.4, 0, 1, 1];
/** Out curve points (`cubic-bezier(0.23, 1, 0.32, 1)`), used for reduced fades. */
export const TRANSITION_PANEL_OUT_EASING: [number, number, number, number] = [
  OUT_POINTS[0],
  OUT_POINTS[1],
  OUT_POINTS[2],
  OUT_POINTS[3],
];
/** Exit curve points (`cubic-bezier(0.4, 0, 1, 1)`), used for the outgoing tween. */
export const TRANSITION_PANEL_EXIT_EASING: [number, number, number, number] = [
  EXIT_POINTS[0],
  EXIT_POINTS[1],
  EXIT_POINTS[2],
  EXIT_POINTS[3],
];

export type TransitionPanelDirection = "ltr" | "rtl";

/** Resolves a locale tag's writing direction: RTL prefixes → `"rtl"`, else `"ltr"`. */
export function resolveTransitionPanelDirection(locale?: string | null): TransitionPanelDirection {
  if (!locale) return "ltr";
  const base = locale.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return TRANSITION_PANEL_RTL_PREFIXES.includes(base) ? "rtl" : "ltr";
}

/**
 * Entrance/exit translation in points: `direction >= 0` travels +14pt,
 * negative −14pt, mirrored for RTL locales.
 */
export function resolveTransitionPanelOffset(direction?: number | null, locale?: string | null): number {
  const d = direction ?? 1;
  const sign = d >= 0 ? 1 : -1;
  const rtlSign = resolveTransitionPanelDirection(locale) === "rtl" ? -1 : 1;
  return sign * TRANSITION_PANEL_TRAVEL * rtlSign;
}

/** Outgoing target translation: `-offset × 0.65`. */
export function resolveTransitionPanelExitOffset(direction?: number | null, locale?: string | null): number {
  return -resolveTransitionPanelOffset(direction, locale) * TRANSITION_PANEL_EXIT_RATIO;
}

export interface TransitionPanelMotionState {
  reduced?: boolean;
  instant?: boolean;
}

export interface TransitionPanelMotionSpec {
  reduced: boolean;
  instant: boolean;
  enterFromOpacity: number;
  enterFromX: number;
  enterToOpacity: number;
  enterToX: number;
  exitToOpacity: number;
  exitToX: number;
  /** Entrance tween duration; 0 when a spring drives it or instant. */
  enterMs: number;
  /** Exit tween duration; 0 when instant. */
  exitMs: number;
  /** Gentle spring for the full-motion entrance (`undefined` under reduced/instant). */
  spring?: ToneSpringSpec;
  enterEasing: [number, number, number, number];
  exitEasing: [number, number, number, number];
}

/**
 * Resolves the motion spec for the current motion state:
 * - full: enter opacity 0→1 from `offset`→0 on the gentle spring; exit to
 *   opacity 0 and `-offset × 0.65` in 110ms on the exit curve;
 * - reduced: opacity-only 0→1 / →0 fades over 120ms on the out curve;
 * - instant: no travel or fade (0ms); the caller cuts at once.
 */
export function resolveTransitionPanelMotion(
  state: TransitionPanelMotionState = {},
  direction?: number | null,
  locale?: string | null
): TransitionPanelMotionSpec {
  const offset = resolveTransitionPanelOffset(direction, locale);
  const exitX = resolveTransitionPanelExitOffset(direction, locale);
  if (state.instant) {
    return {
      reduced: true,
      instant: true,
      enterFromOpacity: 1,
      enterFromX: 0,
      enterToOpacity: 1,
      enterToX: 0,
      exitToOpacity: 0,
      exitToX: 0,
      enterMs: 0,
      exitMs: 0,
      enterEasing: [...TRANSITION_PANEL_OUT_EASING] as [number, number, number, number],
      exitEasing: [...TRANSITION_PANEL_EXIT_EASING] as [number, number, number, number],
    };
  }
  if (state.reduced) {
    return {
      reduced: true,
      instant: false,
      enterFromOpacity: 0,
      enterFromX: 0,
      enterToOpacity: 1,
      enterToX: 0,
      exitToOpacity: 0,
      exitToX: 0,
      enterMs: TRANSITION_PANEL_REDUCED_MS,
      exitMs: TRANSITION_PANEL_REDUCED_MS,
      enterEasing: [...TRANSITION_PANEL_OUT_EASING] as [number, number, number, number],
      exitEasing: [...TRANSITION_PANEL_OUT_EASING] as [number, number, number, number],
    };
  }
  return {
    reduced: false,
    instant: false,
    enterFromOpacity: 0,
    enterFromX: offset,
    enterToOpacity: 1,
    enterToX: 0,
    exitToOpacity: 0,
    exitToX: exitX,
    enterMs: 0,
    exitMs: TRANSITION_PANEL_EXIT_MS,
    spring: { ...TRANSITION_PANEL_GENTLE_SPRING },
    enterEasing: [...TRANSITION_PANEL_OUT_EASING] as [number, number, number, number],
    exitEasing: [...TRANSITION_PANEL_EXIT_EASING] as [number, number, number, number],
  };
}

export interface TransitionPanelLookOptions {
  direction?: Live<number | undefined>;
  locale?: Live<string | undefined>;
  /** Extra style merged over the root. */
  style?: Live<ViewStyle | undefined>;
}

/**
 * Transition-panel look: root (relative, clipped to its bounds for
 * horizontal travel; extra style merged), track (full width) and scene
 * wrappers (in-flow full-width while current/entering; absolutely overlaid
 * at the top with pointer events off while exiting).
 */
export function transitionPanelLook(options: TransitionPanelLookOptions = {}) {
  const axis = useLookAxis();
  const state = () => axis.motion.state();
  const direction = (): number => read(options.direction) ?? 1;
  const locale = (): string | undefined => read(options.locale);
  const dir = (): TransitionPanelDirection => resolveTransitionPanelDirection(locale());
  const offset = (): number => resolveTransitionPanelOffset(direction(), locale());
  const exitOffset = (): number => resolveTransitionPanelExitOffset(direction(), locale());
  const motion = (): TransitionPanelMotionSpec => resolveTransitionPanelMotion(state(), direction(), locale());

  return {
    axis,
    state,
    direction,
    locale,
    dir,
    offset,
    exitOffset,
    motion,
    /** Whether the locale resolves to RTL. */
    rtl: (): boolean => dir() === "rtl",
    isReduced: (): boolean => motion().reduced,
    isInstant: (): boolean => motion().instant,

    /** Root: relative positioning with clipped travel; user style merged last. */
    get rootStyle(): ViewStyle {
      return {
        position: "relative",
        overflow: "hidden",
        ...(read(options.style) ?? {}),
      };
    },

    /** Track holding the scenes at full width. */
    get trackStyle(): ViewStyle {
      return { width: "100%" };
    },

    /** Scene wrapper: exiting scenes pop out of layout as a top-anchored overlay that ignores pointers. */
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
