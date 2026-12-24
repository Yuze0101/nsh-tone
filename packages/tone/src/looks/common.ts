/**
 * Shared building blocks for the NSH Tone look layer.
 *
 * Looks return props spreadable on `nsh/base` components (`style`, `hoverStyle`,
 * `activeStyle`, `focusVisibleStyle`, `disabledStyle`, `selectedStyle`, `class`,
 * `hitSlop`) or style objects for `nsh/base` parts. Every colour comes from the
 * theme (`toneColor`/`token`), finishes or motion — never a colour literal
 * (enforced by `tests/look-guard.test.ts`).
 */
import { platform, type TextStyle, type ViewStyle } from "nsh";
import type { InputStyle } from "nsh";
import {
  toneFocusShadow,
  toneInputFocusShadow,
  toneDangerFocusShadow,
  toneAlpha,
  toneFinishes,
} from "../finishes";
import { TONE_DURATIONS, type ToneTransitionSpec } from "../motion";
import { toneColor, toneToken, type ToneMetrics } from "../theme";
import { useToneMetrics, useToneMotion, useToneScope, type ToneMotionApi, type ToneScopeValue } from "../runtime";

/** A value, or a function reading it where the look's getter runs (reactive). */
export type Live<T> = T | (() => T);

export function read<T>(value: Live<T | undefined> | undefined): T | undefined;
export function read<T>(value: Live<T | undefined> | undefined, fallback: T): T;
export function read<T>(value: Live<T | undefined> | undefined, fallback?: T): T | undefined {
  const v =
    value === undefined
      ? undefined
      : typeof value === "function"
        ? (value as () => T | undefined)()
        : value;
  return v === undefined ? fallback : v;
}

export function toneNum(name: string): number {
  const v = toneToken(name);
  if (typeof v === "number") return v;
  const n = parseFloat(String(v));
  return Number.isNaN(n) ? 0 : n;
}

export interface LookAxis {
  pointer: boolean;
  touch: boolean;
  terminal: boolean;
  scope: ToneScopeValue;
  metrics: () => ToneMetrics;
  motion: ToneMotionApi;
}

/**
 * Reads the look's axis for the current component: pointer/touch/terminal
 * platform traits, the nearest `ToneThemeScope` (or global config) metrics,
 * and the motion resolver.
 */
export function useLookAxis(): LookAxis {
  const scope = useToneScope();
  const metrics = useToneMetrics();
  const motion = useToneMotion();
  const pointer = platform.desktop;
  return { pointer, touch: !pointer, terminal: platform.idiom === "terminal", scope, metrics, motion };
}

/** The smallest target a finger gets (Tone accessibility floor). */
export const TOUCH_TARGET = 44;

/** Hit slop that widens a control `height` tall to a 44pt touch target (none with a pointer). */
export function hitSlopFor(height: number, axis?: { pointer: boolean }): number | undefined {
  const pointer = axis ? axis.pointer : platform.desktop;
  if (pointer) return undefined;
  const slop = Math.max(0, (TOUCH_TARGET - height) / 2);
  return slop > 0 ? slop : undefined;
}

/** Translucent variant of a theme colour (parses `#rrggbbaa` and `rgba()`). */
export function alphaOf(color: string, alpha: number): string {
  return toneAlpha(color, alpha);
}

/** Tone's double-ring keyboard focus halo as a box-shadow. */
export function focusRing(): string {
  return toneFocusShadow();
}

/** The filled field focus ring (`0 0 0 3px accent@16–22%`) composed with the trough. */
export function inputFocusRing(): string {
  return `${toneFinishes().elevation.inputTrough}, ${toneInputFocusShadow()}`;
}

export function dangerFocusRing(): string {
  return `${toneFinishes().elevation.inputTrough}, ${toneDangerFocusShadow()}`;
}

/** Transition props for a state change (honours reduced/instant motion modes). */
export function transitionStyle(axis: LookAxis, property: string, spec?: ToneTransitionSpec) {
  return axis.motion.style(property, {
    durationMs: spec?.durationMs ?? TONE_DURATIONS.micro ?? 110,
    easing: spec?.easing ?? "out",
    spring: spec?.spring,
  });
}

/** Standard pressable transition (colour + transform properties, micro duration). */
export function pressTransition(axis: LookAxis) {
  return transitionStyle(axis, "transform, background-color, border-color, color, box-shadow", {
    durationMs: TONE_DURATIONS.micro ?? 110,
    easing: "out",
  });
}

export { toneFinishes, toneFocusShadow, toneColor, toneToken };
export type { TextStyle, ViewStyle, InputStyle };
