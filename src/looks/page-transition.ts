/**
 * Page-transition look and router helpers for `TonePageTransition`.
 *
 * Router-agnostic spatial page transitions following Tone's motion rules:
 * - `sibling` (default) / `fade`: calm 180ms enter cross-fade (120ms exit),
 *   zero travel; RTL-aware.
 * - `forward` / `back`: restrained 14pt directional travel (`--tone-page-travel`)
 *   with a 180ms out-curve settle; exiting scenes travel -6pt (forward) or
 *   +10pt (back) on the 120ms exit curve; RTL mirrors the signs.
 * - `none`: plain container, 0ms cut.
 * - Reduced motion: 120ms opacity-only fades both ways (no travel); instant
 *   motion cuts with no animation.
 *
 * `resolveToneNavDirection` derives the spatial relationship from two
 * pathnames (locale prefix stripped, query/hash ignored): same top section
 * and deeper → forward, shallower → back, otherwise sibling.
 */
import type { ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS, TONE_PAGE_TRAVEL_PX } from "../motion";
import { read, useLookAxis, type Live } from "./common";
import { resolveTransitionPanelDirection, type TransitionPanelDirection } from "./transition-panel";

export type TonePageTransitionKind = "sibling" | "forward" | "back" | "fade" | "none";
export type TonePageTransitionMode = "enter" | "presence";
export type TonePageTransitionNavDirection = Exclude<TonePageTransitionKind, "fade" | "none">;

/** All transition kinds in declaration order. */
export const PAGE_TRANSITION_KINDS: readonly TonePageTransitionKind[] = [
  "sibling",
  "forward",
  "back",
  "fade",
  "none",
];

/** Directional page travel in points (`--tone-page-travel`, 14pt). */
export const PAGE_TRANSITION_TRAVEL = TONE_PAGE_TRAVEL_PX ?? 14;
/** Forward exit travel: `-round(14 × 0.45)` = −6pt (before RTL mirroring). */
export const PAGE_TRANSITION_FORWARD_EXIT = -Math.round(PAGE_TRANSITION_TRAVEL * 0.45);
/** Back exit travel: `round(14 × 0.7)` = +10pt (before RTL mirroring). */
export const PAGE_TRANSITION_BACK_EXIT = Math.round(PAGE_TRANSITION_TRAVEL * 0.7);
/** Page enter tween (`--tone-dur-page-enter`, 180ms). */
export const PAGE_TRANSITION_ENTER_MS = TONE_DURATIONS.pageEnter ?? 180;
/** Page exit tween (`--tone-dur-page-exit`, 120ms). */
export const PAGE_TRANSITION_EXIT_MS = TONE_DURATIONS.pageExit ?? 120;
/** Reduced-motion fade duration (120ms). */
export const PAGE_TRANSITION_REDUCED_MS = 120;

const OUT_POINTS = TONE_EASINGS.out?.points ?? [0.23, 1, 0.32, 1];
const EXIT_POINTS = TONE_EASINGS.exit?.points ?? [0.4, 0, 1, 1];
/** Enter curve (Tone out, `cubic-bezier(0.23, 1, 0.32, 1)`); also used for reduced fades. */
export const PAGE_TRANSITION_ENTER_EASING: [number, number, number, number] = [
  OUT_POINTS[0],
  OUT_POINTS[1],
  OUT_POINTS[2],
  OUT_POINTS[3],
];
/** Exit curve (`cubic-bezier(0.4, 0, 1, 1)`). */
export const PAGE_TRANSITION_EXIT_EASING: [number, number, number, number] = [
  EXIT_POINTS[0],
  EXIT_POINTS[1],
  EXIT_POINTS[2],
  EXIT_POINTS[3],
];
/** Reduced-motion curve (Tone reduced transition `easeOut`). */
export const PAGE_TRANSITION_REDUCED_EASING: [number, number, number, number] = [
  OUT_POINTS[0],
  OUT_POINTS[1],
  OUT_POINTS[2],
  OUT_POINTS[3],
];

const LOCALE_PREFIX_RE = /^\/(zh-tw|zh|en|ja|ko|fr|de|es|pt|ar)(?=\/|$)/i;

/**
 * Splits a pathname into navigation segments: query/hash removed, leading
 * locale prefix (`zh-tw|zh|en|ja|ko|fr|de|es|pt|ar`) stripped, slashes filtered.
 */
export function splitToneNavSegments(pathname: string): string[] {
  const pathnameOnly = String(pathname ?? "").split(/[?#]/, 1)[0] ?? "";
  return pathnameOnly
    .replace(LOCALE_PREFIX_RE, "")
    .split("/")
    .filter(Boolean);
}

/**
 * Spatial relationship between two pathnames:
 * - missing segments on either side → `"sibling"`;
 * - different first segment (top-level section) → `"sibling"`;
 * - longer destination within the same section → `"forward"`;
 * - shorter destination → `"back"`;
 * - equal depth → `"sibling"`.
 */
export function resolveToneNavDirection(
  fromPath: string,
  toPath: string
): TonePageTransitionNavDirection {
  const fromSegs = splitToneNavSegments(fromPath);
  const toSegs = splitToneNavSegments(toPath);
  if (fromSegs.length === 0 || toSegs.length === 0) return "sibling";
  if (fromSegs[0] !== toSegs[0]) return "sibling";
  if (toSegs.length > fromSegs.length) return "forward";
  if (toSegs.length < fromSegs.length) return "back";
  return "sibling";
}

/** Sanitizes a kind (unknown values fall back to `"sibling"`). */
export function resolvePageTransitionKind(kind?: TonePageTransitionKind | string | null): TonePageTransitionKind {
  return kind && (PAGE_TRANSITION_KINDS as readonly string[]).includes(kind)
    ? (kind as TonePageTransitionKind)
    : "sibling";
}

/** Sanitizes a mode (unknown values fall back to `"enter"`). */
export function resolvePageTransitionMode(
  mode?: TonePageTransitionMode | string | null
): TonePageTransitionMode {
  return mode === "presence" ? "presence" : "enter";
}

/** Locale direction: `"rtl"` for RTL base prefixes, else `"ltr"` (shared with transition-panel). */
export function resolvePageTransitionDirection(locale?: string | null): TransitionPanelDirection {
  return resolveTransitionPanelDirection(locale);
}

export interface PageTransitionMotionState {
  reduced?: boolean;
  instant?: boolean;
}

/**
 * Entrance translation (points): 0 for reduced/instant/sibling/fade/none;
 * `+14 × rtlSign` for forward and `−14 × rtlSign` for back.
 */
export function resolvePageTransitionTravel(
  kind?: TonePageTransitionKind | string | null,
  state: PageTransitionMotionState = {},
  locale?: string | null
): number {
  const k = resolvePageTransitionKind(kind);
  if (state.instant || state.reduced || k === "none" || k === "sibling" || k === "fade") return 0;
  const rtlSign = resolvePageTransitionDirection(locale) === "rtl" ? -1 : 1;
  return (k === "forward" ? PAGE_TRANSITION_TRAVEL : -PAGE_TRANSITION_TRAVEL) * rtlSign;
}

/**
 * Exit translation (points): 0 for reduced/instant/sibling/fade/none;
 * forward leaves to `−6 × rtlSign`, back to `+10 × rtlSign`.
 */
export function resolvePageTransitionExit(
  kind?: TonePageTransitionKind | string | null,
  state: PageTransitionMotionState = {},
  locale?: string | null
): number {
  const k = resolvePageTransitionKind(kind);
  if (state.instant || state.reduced || k === "none" || k === "sibling" || k === "fade") return 0;
  const rtlSign = resolvePageTransitionDirection(locale) === "rtl" ? -1 : 1;
  return (k === "forward" ? PAGE_TRANSITION_FORWARD_EXIT : PAGE_TRANSITION_BACK_EXIT) * rtlSign;
}

export interface PageTransitionMotionSpec {
  kind: TonePageTransitionKind;
  /** Plain container (kind `"none"` or instant motion): no animation, 0ms. */
  cut: boolean;
  reduced: boolean;
  instant: boolean;
  enterFromOpacity: number;
  enterFromX: number;
  enterToOpacity: number;
  enterToX: number;
  exitToOpacity: number;
  exitToX: number;
  enterMs: number;
  exitMs: number;
  enterEasing: [number, number, number, number];
  exitEasing: [number, number, number, number];
}

/**
 * Resolves the transition spec for a kind and motion state:
 * - cut (`kind === "none"` or instant): 0ms, no travel, `enterFromOpacity` 1;
 * - reduced: opacity-only 120ms fades on the out curve both ways, no travel;
 * - full: enter from `travel` / opacity 0 over 180ms on the out curve; exit
 *   to `exit` / opacity 0 over 120ms on the exit curve.
 */
export function resolvePageTransitionMotion(
  kind?: TonePageTransitionKind | string | null,
  state: PageTransitionMotionState = {},
  locale?: string | null
): PageTransitionMotionSpec {
  const k = resolvePageTransitionKind(kind);
  const instant = !!state.instant;
  const reduced = instant ? true : !!state.reduced;
  if (k === "none" || instant) {
    return {
      kind: k,
      cut: true,
      reduced,
      instant,
      enterFromOpacity: 1,
      enterFromX: 0,
      enterToOpacity: 1,
      enterToX: 0,
      exitToOpacity: 0,
      exitToX: 0,
      enterMs: 0,
      exitMs: 0,
      enterEasing: [...PAGE_TRANSITION_ENTER_EASING] as [number, number, number, number],
      exitEasing: [...PAGE_TRANSITION_EXIT_EASING] as [number, number, number, number],
    };
  }
  if (state.reduced) {
    return {
      kind: k,
      cut: false,
      reduced: true,
      instant: false,
      enterFromOpacity: 0,
      enterFromX: 0,
      enterToOpacity: 1,
      enterToX: 0,
      exitToOpacity: 0,
      exitToX: 0,
      enterMs: PAGE_TRANSITION_REDUCED_MS,
      exitMs: PAGE_TRANSITION_REDUCED_MS,
      enterEasing: [...PAGE_TRANSITION_REDUCED_EASING] as [number, number, number, number],
      exitEasing: [...PAGE_TRANSITION_REDUCED_EASING] as [number, number, number, number],
    };
  }
  return {
    kind: k,
    cut: false,
    reduced: false,
    instant: false,
    enterFromOpacity: 0,
    enterFromX: resolvePageTransitionTravel(k, state, locale),
    enterToOpacity: 1,
    enterToX: 0,
    exitToOpacity: 0,
    exitToX: resolvePageTransitionExit(k, state, locale),
    enterMs: PAGE_TRANSITION_ENTER_MS,
    exitMs: PAGE_TRANSITION_EXIT_MS,
    enterEasing: [...PAGE_TRANSITION_ENTER_EASING] as [number, number, number, number],
    exitEasing: [...PAGE_TRANSITION_EXIT_EASING] as [number, number, number, number],
  };
}

export interface PageTransitionLookOptions {
  kind?: Live<TonePageTransitionKind | undefined>;
  locale?: Live<string | undefined>;
  /** Extra style merged over the root (min-width 0). */
  style?: Live<ViewStyle | undefined>;
}

/**
 * Page-transition look: resolves kind/motion and exposes the root style
 * (`minWidth: 0` plus caller style, matching Tone's `min-w-0` container).
 */
export function pageTransitionLook(options: PageTransitionLookOptions = {}) {
  const axis = useLookAxis();
  const state = () => axis.motion.state();
  const kind = (): TonePageTransitionKind => resolvePageTransitionKind(read(options.kind));
  const locale = (): string | undefined => read(options.locale);
  const dir = (): TransitionPanelDirection => resolvePageTransitionDirection(locale());
  const motion = (): PageTransitionMotionSpec => resolvePageTransitionMotion(kind(), state(), locale());

  return {
    axis,
    state,
    kind,
    locale,
    dir,
    rtl: (): boolean => dir() === "rtl",
    motion,
    travel: (): number => resolvePageTransitionTravel(kind(), state(), locale()),
    exit: (): number => resolvePageTransitionExit(kind(), state(), locale()),
    cut: (): boolean => motion().cut,
    /** Outer wrapper style: `minWidth: 0`, no caller style (the scene carries it). */
    get wrapperStyle(): ViewStyle {
      return { minWidth: 0 };
    },
    /** Scene/root style: `minWidth: 0` plus caller style. */
    get rootStyle(): ViewStyle {
      return { minWidth: 0, ...(read(options.style) ?? {}) };
    },
  };
}
