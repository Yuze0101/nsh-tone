/**
 * Animated-list look: Tone's popLayout spring list (`ToneAnimatedList` /
 * `ToneAnimatedItem`) adapted to NSH.
 *
 * Rows enter from opacity 0, translateY 6pt and scale 0.98 on the gentle
 * spring (k 320 / c 34 / m 1); exiting rows fade to opacity 0, rise 4pt and
 * shrink to 0.98 over 110ms on Tone's exit curve (`cubic-bezier(.4, 0, 1, 1)`)
 * while popped out of layout. Stagger uses Tone's bounded choreography
 * (`TONE_STAGGER`: 40ms base, 25ms tight, wave capped at 160ms; rendered as
 * `toneStaggerDelay` seconds converted to ms). Moving siblings glide on the
 * same gentle spring through NSH layout animation (`animateLayout`).
 * Reduced motion keeps a 120ms opacity-only fade and drops layout movement;
 * instant motion cuts with 0ms and no layout animation. The first render of
 * a list is settled (`initial={false}`).
 */
import type { ViewStyle } from "nsh";
import { TONE_EASINGS, TONE_SPRINGS, type ToneSpringSpec } from "../motion";
import { read, useLookAxis, type Live } from "./common";

/** Tone's stagger choreography: 25ms tight step, 40ms base step, 160ms wave cap. */
export const ANIMATED_LIST_STAGGER_TIGHT_MS = 25;
export const ANIMATED_LIST_STAGGER_BASE_MS = 40;
export const ANIMATED_LIST_STAGGER_MAX_MS = 160;

/** Exiting row fade duration (`TONE_DURATIONS.micro`, 110ms). */
export const ANIMATED_LIST_EXIT_MS = 110;
/** Reduced-motion opacity fade (Tone reduced transition, 120ms). */
export const ANIMATED_LIST_REDUCED_MS = 120;

/** Gentle settling spring (Tone spring gentle: k 320 / c 34 / m 1). */
export const ANIMATED_LIST_GENTLE_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.gentle;
  return {
    stiffness: s?.stiffness ?? 320,
    damping: s?.damping ?? 34,
    mass: s?.mass ?? 1,
  };
})();

const OUT_POINTS = TONE_EASINGS.out?.points ?? [0.23, 1, 0.32, 1];
const EXIT_POINTS = TONE_EASINGS.exit?.points ?? [0.4, 0, 1, 1];

/** Out curve (`cubic-bezier(0.23, 1, 0.32, 1)`), used for reduced fades. */
export const ANIMATED_LIST_OUT_EASING: [number, number, number, number] = [
  OUT_POINTS[0],
  OUT_POINTS[1],
  OUT_POINTS[2],
  OUT_POINTS[3],
];
/** Exit curve (`cubic-bezier(0.4, 0, 1, 1)`), used for the exiting tween. */
export const ANIMATED_LIST_EXIT_EASING: [number, number, number, number] = [
  EXIT_POINTS[0],
  EXIT_POINTS[1],
  EXIT_POINTS[2],
  EXIT_POINTS[3],
];

/** Opacity, vertical travel (points, positive is down) and scale at one end of a row's motion. */
export interface AnimatedListItemChannels {
  opacity: number;
  translateY: number;
  scale: number;
}

export interface AnimatedListMotionState {
  reduced?: boolean;
  instant?: boolean;
}

/** Resolved motion for one row under one motion state (with its stagger delay applied). */
export interface AnimatedListMotionSpec {
  reduced: boolean;
  instant: boolean;
  /** Whether sibling frames should animate through NSH layout animation. */
  layout: boolean;
  enterFrom: AnimatedListItemChannels;
  enterTo: AnimatedListItemChannels;
  exitTo: AnimatedListItemChannels;
  /** Gentle spring driving the full-motion entrance (`undefined` under reduced/instant). */
  spring?: ToneSpringSpec;
  /** Entrance tween duration in milliseconds; 0 when a spring drives it or instant. */
  enterMs: number;
  /** Exit tween duration in milliseconds; 0 when instant. */
  exitMs: number;
  /** Bounded stagger delay before the entrance starts (0 for the first row, reduced or instant). */
  enterDelayMs: number;
  enterEasing: [number, number, number, number];
  exitEasing: [number, number, number, number];
}

/**
 * Bounded stagger delay in milliseconds for an item at `index` (Tone's
 * `toneStaggerDelay`: `min(index × stepMs, maxMs)`), 0 for index <= 0 or
 * non-positive/non-finite inputs.
 */
export function resolveAnimatedListStaggerMs(
  index: number,
  stepMs: number = ANIMATED_LIST_STAGGER_BASE_MS,
  maxMs: number = ANIMATED_LIST_STAGGER_MAX_MS,
): number {
  if (
    !Number.isFinite(index) ||
    !Number.isFinite(stepMs) ||
    !Number.isFinite(maxMs) ||
    index <= 0 ||
    stepMs <= 0 ||
    maxMs <= 0
  ) {
    return 0;
  }
  return Math.round(Math.min(index * stepMs, maxMs) * 10000) / 10000;
}

/**
 * Resolves a row's motion for the current state:
 * - full: enter opacity 0→1, translateY 6→0, scale 0.98→1 on the gentle
 *   spring after `staggerIndex`'s bounded delay; exit opacity→0, translateY
 *   −4, scale 0.98 in 110ms on the exit curve; layout animations on;
 * - reduced: 120ms opacity-only fade on the out curve, no layout, no delay;
 * - instant: 0ms rest values, no layout.
 */
export function resolveAnimatedListMotion(
  state: AnimatedListMotionState = {},
  staggerIndex = 0,
): AnimatedListMotionSpec {
  const rest: AnimatedListItemChannels = { opacity: 1, translateY: 0, scale: 1 };
  if (state.instant) {
    return {
      reduced: true,
      instant: true,
      layout: false,
      enterFrom: { ...rest },
      enterTo: { ...rest },
      exitTo: { ...rest },
      enterMs: 0,
      exitMs: 0,
      enterDelayMs: 0,
      enterEasing: [...ANIMATED_LIST_OUT_EASING] as [number, number, number, number],
      exitEasing: [...ANIMATED_LIST_EXIT_EASING] as [number, number, number, number],
    };
  }
  if (state.reduced) {
    return {
      reduced: true,
      instant: false,
      layout: false,
      enterFrom: { opacity: 0, translateY: 0, scale: 1 },
      enterTo: { ...rest },
      exitTo: { opacity: 0, translateY: 0, scale: 1 },
      enterMs: ANIMATED_LIST_REDUCED_MS,
      exitMs: ANIMATED_LIST_REDUCED_MS,
      enterDelayMs: 0,
      enterEasing: [...ANIMATED_LIST_OUT_EASING] as [number, number, number, number],
      exitEasing: [...ANIMATED_LIST_OUT_EASING] as [number, number, number, number],
    };
  }
  return {
    reduced: false,
    instant: false,
    layout: true,
    enterFrom: { opacity: 0, translateY: 6, scale: 0.98 },
    enterTo: { ...rest },
    exitTo: { opacity: 0, translateY: -4, scale: 0.98 },
    spring: { ...ANIMATED_LIST_GENTLE_SPRING },
    enterMs: 0,
    exitMs: ANIMATED_LIST_EXIT_MS,
    enterDelayMs: resolveAnimatedListStaggerMs(staggerIndex),
    enterEasing: [...ANIMATED_LIST_OUT_EASING] as [number, number, number, number],
    exitEasing: [...ANIMATED_LIST_EXIT_EASING] as [number, number, number, number],
  };
}

/** Stable row key resolver: `keyOf`, primitive value or object identity. */
export type ToneAnimatedListKeyOf<T = unknown> = (item: T, index: number) => string | number;

const objectIds = new WeakMap<object, number>();
let objectSeq = 0;

/**
 * Resolves the matching key for a row: a supplied `keyOf` result (typed by
 * value), a primitive's own value, or a stable per-object identity (NSH
 * `Each` semantics). Two keys of different primitive types never collide.
 */
export function resolveAnimatedListItemKey<T = unknown>(
  item: T,
  index: number,
  keyOf?: ToneAnimatedListKeyOf<T>,
): string {
  if (keyOf) {
    const key = keyOf(item, index);
    return `${typeof key}:${String(key)}`;
  }
  if (item === null) return "null";
  if (typeof item === "object" || typeof item === "function") {
    const obj = item as object;
    let id = objectIds.get(obj);
    if (id === undefined) {
      objectSeq += 1;
      id = objectSeq;
      objectIds.set(obj, id);
    }
    return `object:${id}`;
  }
  return `${typeof item}:${String(item)}`;
}

/**
 * Human-readable key label for a row's test id: `keyOf`'s value, a
 * primitive's string, or the row index for object identity.
 */
export function resolveAnimatedListItemLabel<T = unknown>(
  item: T,
  index: number,
  keyOf?: ToneAnimatedListKeyOf<T>,
): string {
  if (keyOf) {
    const key = keyOf(item, index);
    return key === undefined || key === null ? String(index) : String(key);
  }
  if (typeof item === "string" || typeof item === "number" || typeof item === "boolean" || typeof item === "bigint") {
    return String(item);
  }
  return String(index);
}

export interface AnimatedListLookOptions {
  /** Extra style merged over the list root (apply `gap` here for spacing between rows). */
  style?: Live<ViewStyle | undefined>;
}

/**
 * Animated-list look: root (relative so exiting rows overlay at their last
 * measured offset; extra style merged last), active row (full width) and
 * exiting row (absolute at `top`, full width, pointer events off).
 */
export function animatedListLook(options: AnimatedListLookOptions = {}) {
  const axis = useLookAxis();
  const state = () => axis.motion.state();

  return {
    axis,
    state,
    /** Entrance/exit spec for a row under the current motion state. */
    motion: (staggerIndex = 0): AnimatedListMotionSpec => resolveAnimatedListMotion(state(), staggerIndex),
    /** Whether siblings animate their layout changes (full motion only). */
    layoutEnabled: (): boolean => resolveAnimatedListMotion(state()).layout,

    /** Root: relative positioning (exiting rows overlay), optionally gapped; user style merged last. */
    get rootStyle(): ViewStyle {
      return {
        position: "relative",
        ...(read(options.style) ?? {}),
      };
    },

    /**
     * Row wrapper: active rows fill the width; exiting rows pop out of layout
     * as an absolute overlay pinned to their last measured top offset
     * (`top`), ignoring pointers while they fade out.
     */
    rowStyle(exiting: boolean, top: number): ViewStyle {
      if (exiting) {
        return {
          position: "absolute",
          top: Number.isFinite(top) ? top : 0,
          left: 0,
          right: 0,
          pointerEvents: "none",
        };
      }
      return { width: "100%" };
    },
  };
}
