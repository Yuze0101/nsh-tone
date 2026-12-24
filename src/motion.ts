/**
 * Motion tokens and platform motion-mode resolution for NSH Tone.
 *
 * Durations, easings, spring physics and settle windows come from the Tone
 * motion schema (`theme/schema/motion.ts`, emitted into `motion-data.ts`).
 * NSH springs take `{ stiffness, damping, mass }` exactly as Tone's presets.
 */
import { reduceMotion } from "nsh";
import { TONE_MOTION_DATA } from "./generated/motion-data";
import type { ToneMotionMode } from "./theme";

export interface ToneSpringSpec {
  stiffness: number;
  damping: number;
  mass: number;
}

export type ToneTimingFunction =
  | "ease"
  | "ease-in"
  | "ease-out"
  | "ease-in-out"
  | "linear"
  | `cubic-bezier(${string})`
  | `spring(${string})`;

export interface ToneEasingSpec {
  points: readonly [number, number, number, number];
  css: ToneTimingFunction;
}

export interface ToneSpringMetrics {
  stiffness: number;
  damping: number;
  mass: number;
  omega0: number;
  dampingRatio: number;
  response: number;
  bounce: number;
  overshootPct: number;
  settleMs: number;
  roundedSettleMs: number;
  swiftui: { response: number; dampingFraction: number };
  compose: { dampingRatio: number; stiffness: number };
}

const SCHEMA = TONE_MOTION_DATA.schema as unknown as {
  durationsMs: Record<string, number>;
  marqueeDurationSec: number;
  pageTravelPx: number;
  pressScale: Record<string, number>;
  easings: Record<string, readonly [number, number, number, number]>;
  springs: Record<string, ToneSpringSpec>;
};
const RESOLVED = TONE_MOTION_DATA.resolved as unknown as {
  metrics: Record<string, ToneSpringMetrics>;
  cssLinear: Record<string, string>;
};

function easing(points: readonly [number, number, number, number]): ToneEasingSpec {
  return { points, css: `cubic-bezier(${points[0]}, ${points[1]}, ${points[2]}, ${points[3]})` };
}

export const TONE_DURATIONS = SCHEMA.durationsMs;
export const TONE_SPRINGS: Record<string, ToneSpringSpec> = SCHEMA.springs;
export const TONE_SPRING_METRICS = RESOLVED.metrics;
export const TONE_SPRING_LINEAR = RESOLVED.cssLinear;
export const TONE_PRESS_SCALE = SCHEMA.pressScale;
export const TONE_PAGE_TRAVEL_PX = SCHEMA.pageTravelPx;
export const TONE_MARQUEE_DURATION_SEC = SCHEMA.marqueeDurationSec;

export const TONE_EASINGS: Record<string, ToneEasingSpec> = {
  out: easing(SCHEMA.easings.out!),
  exit: easing(SCHEMA.easings.exit!),
  exitSpatial: easing(SCHEMA.easings.exitSpatial!),
  inOut: easing(SCHEMA.easings.inOut!),
  drawer: easing(SCHEMA.easings.drawer!),
  dialogSpring: easing(SCHEMA.easings.dialogSpring!),
  pressReleaseFallback: easing(SCHEMA.easings.pressReleaseFallback!),
  springFallback: easing(SCHEMA.easings.springFallback!),
  springSnappyFallback: easing(SCHEMA.easings.springSnappyFallback!),
  springTactileFallback: easing(SCHEMA.easings.springTactileFallback!),
  springSoftFallback: easing(SCHEMA.easings.springSoftFallback!),
  skeleton: easing(SCHEMA.easings.skeleton!),
};

export interface ToneMotionState {
  /** Effective mode: the requested mode, with `full` narrowing to `reduced` when the system asks. */
  mode: ToneMotionMode;
  requested: ToneMotionMode;
  reduced: boolean;
  instant: boolean;
  systemReduce: boolean;
}

/** Resolves the effective motion mode (reactive: reads NSH's `reduceMotion()`). */
export function resolveMotion(mode: ToneMotionMode = "full"): ToneMotionState {
  const systemReduce = reduceMotion();
  const effective: ToneMotionMode = mode === "full" && systemReduce ? "reduced" : mode;
  return {
    mode: effective,
    requested: mode,
    reduced: effective !== "full",
    instant: effective === "instant",
    systemReduce,
  };
}

export type ToneEasingName = keyof typeof TONE_EASINGS;
export type ToneSpringName = keyof typeof TONE_SPRINGS;

export interface ToneTransitionSpec {
  durationMs?: number;
  easing?: ToneEasingName;
  spring?: ToneSpringName;
}

export interface ToneTransition {
  mode: ToneMotionMode;
  reduced: boolean;
  /** Milliseconds; 0 when instant or reduced. */
  durationMs: number;
  easingCss: ToneTimingFunction;
  easingPoints: readonly [number, number, number, number];
  spring?: ToneSpringSpec;
}

/**
 * Resolves a transition for a motion mode: instant lands immediately; reduced
 * keeps a 120ms opacity fade with no spring movement; full uses the requested
 * duration/easing (default 160ms, Tone's `out` curve) or a spring preset.
 */
export function resolveTransition(
  mode: ToneMotionMode = "full",
  spec: ToneTransitionSpec = {}
): ToneTransition {
  const state = resolveMotion(mode);
  if (state.instant) {
    return {
      mode: state.mode,
      reduced: true,
      durationMs: 0,
      easingCss: "linear",
      easingPoints: [0, 0, 1, 1],
    };
  }
  if (state.reduced) {
    const e = TONE_EASINGS.out!;
    return {
      mode: state.mode,
      reduced: true,
      durationMs: 120,
      easingCss: e.css,
      easingPoints: e.points,
    };
  }
  const name = spec.easing ?? "out";
  const e = TONE_EASINGS[name] ?? TONE_EASINGS.out!;
  const spring = spec.spring ? TONE_SPRINGS[spec.spring] : undefined;
  return {
    mode: state.mode,
    reduced: false,
    durationMs: spec.durationMs ?? TONE_DURATIONS.control ?? 160,
    easingCss: e.css,
    easingPoints: e.points,
    spring,
  };
}

/** Inline style props for a CSS transition on `property` under a motion mode (for the look layer). */
export function toneTransitionStyle(
  property: string,
  mode: ToneMotionMode = "full",
  spec: ToneTransitionSpec = {}
): {
  transitionProperty: string;
  transitionDuration: number;
  transitionTimingFunction: ToneTimingFunction;
} {
  const t = resolveTransition(mode, spec);
  return {
    transitionProperty: property,
    transitionDuration: t.durationMs,
    transitionTimingFunction: t.easingCss,
  };
}

/** NSH spring easing string for `transitionTimingFunction` / `style` (`spring(k, c, m)`). */
export function toneSpringTimingFunction(name: ToneSpringName): ToneTimingFunction {
  const s = TONE_SPRINGS[name] ?? TONE_SPRINGS.fluid!;
  return `spring(${s.stiffness}, ${s.damping}, ${s.mass})`;
}
