/**
 * Pull refresh look: `TonePullRefresh` (catalog "Pull Refresh" 下拉刷新,
 * registry item `mobile`, source module `mobile.tsx`).
 *
 * A scrollable list wrapped in a single relative, clipped frame. Pulling the
 * list down past its top (a finger or pen; desktop mouse drags only with
 * `allowMouse`) resists exponentially — `pull = maxPull × (1 − exp(−(dy − 6) /
 * (maxPull × 1.35)))`, default threshold 64pt, maxPull 104pt — and translates
 * the content and the indicator together. The indicator is a 48pt-tall row
 * pinned to the top of the frame (`-indicator`: absolute, inset-x 0,
 * `top: 0`, `z 10`, centred, `pointerEvents: none`, `accessibilityLiveRegion:
 * "polite"`), shifted by `pull − 48` so it slides out from above. Its inner
 * row fades in by `min(1, pull / max(1, min(threshold, 48)) × 1.25)` (row
 * opacity 0 until the pull passes the threshold's scaled floor), sits in a
 * 8pt gap of 13pt/500 `tone-ink-muted` copy, and shows a 14pt
 * `refresh-cw` icon tinted `tone-ink-secondary` rotating 0→180°
 * with the pull (0° under reduced motion) — swapping to a `sm` (14pt)
 * `ToneSpinner` tinted `tone-ink` while refreshing.
 *
 * The refresh button (`-refresh`, a `nsh/base` `Button`) is the keyboard /
 * screen-reader alternative to the gesture: a 13pt/500 ink label with a
 * 13pt `refresh-cw` icon in a row, 6pt gap, 10pt/4pt padding, `radii.md`
 * (10pt) corners, 1pt `tone-border`, `surface` fill, `shadowSm`, 0.45 dim
 * disabled (TONE-022 floor; Tone uses 50%) and the Tone focus halo. With
 * `showRefreshButton` it sits visibly above the indicator (`margin: 8pt auto`,
 * in flow); otherwise it is collapsed to a 1×1, opacity-0 corner (`sr-only`)
 * until keyboard focus reveals it as an overlay centred under the top edge
 * (`top: 8pt`, `start/end: 0`, `z 20`).
 *
 * Copy defaults: zh `下拉刷新` / `松手刷新` / `刷新中` / `刷新内容`; en
 * `Pull to refresh` / `Release to refresh` / `Refreshing` / `Refresh content`.
 * Springs: gentle (320/34/1) on full motion to 48 while refreshing and back to
 * 0; 120ms `out` tween under reduced motion; an immediate set under instant.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS, TONE_SPRINGS, type ToneSpringSpec } from "../motion";
import { focusRing, read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export type PullRefreshPhase = "idle" | "pulling" | "ready" | "refreshing";

export interface PullRefreshLabels {
  pullingLabel?: string;
  releaseLabel?: string;
  refreshingLabel?: string;
  refreshButtonLabel?: string;
}

export interface ResolvedPullRefreshLabels {
  pulling: string;
  release: string;
  refreshing: string;
  refreshButton: string;
}

export interface PullRefreshReleaseInput extends PullRefreshLabels {
  refreshing: boolean;
  ready: boolean;
}

export interface PullRefreshThresholdInput {
  threshold?: number | null;
  maxPull?: number | null;
}

export interface PullRefreshMotionSpec {
  /** `spring` on full motion, `timing` (120ms out tween) under reduced motion, `instant` for a 0ms cut. */
  mode: "spring" | "timing" | "instant";
  reduced: boolean;
  instant: boolean;
  /** Gentle spring (only in `spring` mode). */
  spring?: ToneSpringSpec;
  /** Tween duration (120 reduced, 0 instant, 370 spring fallback). */
  durationMs: number;
  easingPoints: [number, number, number, number];
}

export interface PullRefreshLookOptions {
  locale?: Live<string | undefined>;
  threshold?: Live<number | undefined>;
  maxPull?: Live<number | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Dead zone before the pull starts (`PULL_REFRESH_DEADZONE = 6`). */
export const PULL_REFRESH_DEADZONE = 6;
/** Default distance the pull must reach to refresh (`threshold = 64`). */
export const PULL_REFRESH_DEFAULT_THRESHOLD = 64;
/** Default asymptote of the damped pull (`maxPull = 104`). */
export const PULL_REFRESH_DEFAULT_MAX_PULL = 104;
/** Height of the pull indicator row (`h-12 = 48pt`). */
export const PULL_REFRESH_INDICATOR_HEIGHT = 48;
/** Pull distance kept while refreshing (`48pt`; the indicator's resting offset). */
export const PULL_REFRESH_REFRESH_PULL = 48;
/** Gap between the indicator icon/spinner and its label (`gap-2`). */
export const PULL_REFRESH_INDICATOR_GAP = 8;
/** Indicator `refresh-cw` icon size (`14pt`). */
export const PULL_REFRESH_ICON_SIZE = 14;
/** Indicator spinner diameter (`ToneSpinner size="sm"`). */
export const PULL_REFRESH_SPINNER_SIZE = 14;
/** Indicator label size (`--tone-text-sm`). */
export const PULL_REFRESH_LABEL_FONT_SIZE = 13;
/** Indicator label weight (`font-medium`). */
export const PULL_REFRESH_LABEL_FONT_WEIGHT = 500;
/** Pull icon rotation at the threshold (`180deg`). */
export const PULL_REFRESH_ICON_ROTATION_DEG = 180;
/** Opacity input clamp ceiling for the indicator fade (`min(threshold, 48)`). */
export const PULL_REFRESH_OPACITY_CLAMP = 48;
/** Opacity multiplier on the fade (`× 1.25`). */
export const PULL_REFRESH_OPACITY_GAIN = 1.25;
/** Damping denominator factor (`maxPull × 1.35`). */
export const PULL_REFRESH_DAMPING_FACTOR = 1.35;
/** Refresh button `refresh-cw` icon size (`13pt`). */
export const PULL_REFRESH_BUTTON_ICON_SIZE = 13;
/** Refresh button label size (`--tone-text-sm`). */
export const PULL_REFRESH_BUTTON_FONT_SIZE = 13;
/** Refresh button label weight (`font-medium`). */
export const PULL_REFRESH_BUTTON_FONT_WEIGHT = 500;
/** Refresh button horizontal padding (`px-2.5`). */
export const PULL_REFRESH_BUTTON_PAD_X = 10;
/** Refresh button vertical padding (`py-1`). */
export const PULL_REFRESH_BUTTON_PAD_Y = 4;
/** Refresh button icon/label gap (`gap-1.5`). */
export const PULL_REFRESH_BUTTON_GAP = 6;
/** Refresh button corner radius (`radii.md`, 10pt). */
export const PULL_REFRESH_BUTTON_RADIUS = 10;
/** Refresh button corner curve (`border-radius: var(--tone-radius-md)`). */
export const PULL_REFRESH_BUTTON_CURVE = "continuous";
/** Refresh button vertical margin when shown (`my-2 = 8pt`). */
export const PULL_REFRESH_BUTTON_MARGIN_Y = 8;
/** Disabled refresh button opacity (`disabled:opacity-50`, TONE-022 floor 0.45). */
export const PULL_REFRESH_DISABLED_OPACITY = 0.45;
/** Focused overlay offset of the fallback refresh button (`top-2 = 8pt`). */
export const PULL_REFRESH_FOCUS_TOP = 8;
/** Reduced-motion tween (`TONE_REDUCED_TRANSITION`: 120ms easeOut). */
export const PULL_REFRESH_REDUCED_MS = 120;
/** Legible `sr-only` size of the collapsed refresh button. */
export const PULL_REFRESH_SR_SIZE = 1;
/** Out easing points (`cubic-bezier(0.23, 1, 0.32, 1)`). */
export const PULL_REFRESH_OUT_EASING: [number, number, number, number] = [
  TONE_EASINGS.out!.points[0],
  TONE_EASINGS.out!.points[1],
  TONE_EASINGS.out!.points[2],
  TONE_EASINGS.out!.points[3],
];
/** Gentle spring (320/34/1) driving the refresh settle. */
export const PULL_REFRESH_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.gentle;
  return { stiffness: s?.stiffness ?? 320, damping: s?.damping ?? 34, mass: s?.mass ?? 1 };
})();

/** Threshold: a finite positive number, else 64. */
export function resolvePullRefreshThreshold(value?: number | null): number {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return value;
  return PULL_REFRESH_DEFAULT_THRESHOLD;
}

/** Max pull asymptote: a finite number greater than 0, else 104. */
export function resolvePullRefreshMaxPull(value?: number | null): number {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return value;
  return PULL_REFRESH_DEFAULT_MAX_PULL;
}

/** Resolved threshold and max pull pair. */
export function resolvePullRefreshMetrics(input: PullRefreshThresholdInput = {}): {
  threshold: number;
  maxPull: number;
} {
  const threshold = resolvePullRefreshThreshold(input.threshold);
  const maxPull = resolvePullRefreshMaxPull(input.maxPull);
  return { threshold, maxPull };
}

/** Localized default copy with per-label overrides (`??` keeps empty overrides). */
export function resolvePullRefreshLabels(
  locale?: string | null,
  labels: PullRefreshLabels = {},
): ResolvedPullRefreshLabels {
  const zh = isChineseLocale(locale ?? undefined);
  return {
    pulling: labels.pullingLabel ?? (zh ? "下拉刷新" : "Pull to refresh"),
    release: labels.releaseLabel ?? (zh ? "松手刷新" : "Release to refresh"),
    refreshing: labels.refreshingLabel ?? (zh ? "刷新中" : "Refreshing"),
    refreshButton: labels.refreshButtonLabel ?? (zh ? "刷新内容" : "Refresh content"),
  };
}

/** Damped pull for a raw downward delta: dead zone 6pt, then `maxPull × (1 − exp(−(delta − 6) / (maxPull × 1.35)))`; never negative. */
export function applyPullRefreshDamping(
  rawDelta: number,
  options: PullRefreshThresholdInput & { deadzone?: number } = {},
): number {
  const delta = Number.isFinite(rawDelta) ? rawDelta : 0;
  const deadzone =
    typeof options.deadzone === "number" && Number.isFinite(options.deadzone) && options.deadzone >= 0
      ? options.deadzone
      : PULL_REFRESH_DEADZONE;
  const effective = delta - deadzone;
  if (effective <= 0) return 0;
  const maxPull = resolvePullRefreshMaxPull(options.maxPull);
  return maxPull * (1 - Math.exp(-effective / (maxPull * PULL_REFRESH_DAMPING_FACTOR)));
}

/** Whether a damped pull has reached the release threshold (`pull >= threshold`). */
export function pullRefreshReleaseReached(pull: number, threshold?: number | null): boolean {
  const v = Number.isFinite(pull) ? pull : 0;
  return v >= resolvePullRefreshThreshold(threshold);
}

/** Indicator row opacity for a pull value: `min(1, pull / max(1, min(threshold, 48)) × 1.25)`, clamped 0..1. */
export function pullRefreshIndicatorOpacity(pull: number, threshold?: number | null): number {
  const v = Number.isFinite(pull) ? Math.max(0, pull) : 0;
  const t = resolvePullRefreshThreshold(threshold);
  const denominator = Math.max(1, Math.min(t, PULL_REFRESH_OPACITY_CLAMP));
  return Math.max(0, Math.min(1, (v / denominator) * PULL_REFRESH_OPACITY_GAIN));
}

/** Pull icon rotation in degrees: `round(min(1, pull / max(1, threshold)) × 180)`, or 0 under reduced motion. */
export function pullRefreshIconRotation(
  pull: number,
  threshold?: number | null,
  reduced = false,
): number {
  if (reduced) return 0;
  const v = Number.isFinite(pull) ? Math.max(0, pull) : 0;
  const t = Math.max(1, resolvePullRefreshThreshold(threshold));
  return Math.round(Math.min(1, v / t) * PULL_REFRESH_ICON_ROTATION_DEG);
}

/** Vertical offset of the indicator container: `pull − 48` (slides from above the top). */
export function pullRefreshIndicatorOffset(pull: number): number {
  const v = Number.isFinite(pull) ? pull : 0;
  return v - PULL_REFRESH_INDICATOR_HEIGHT;
}

/** Status copy for the current state: refreshing wins, then ready-to-release, else pulling. */
export function resolvePullRefreshStatus(
  input: PullRefreshReleaseInput,
  locale?: string | null,
): string {
  const labels = resolvePullRefreshLabels(locale, input);
  if (input.refreshing) return labels.refreshing;
  return input.ready ? labels.release : labels.pulling;
}

/** Phase of the component from its booleans. */
export function resolvePullRefreshPhase(input: {
  refreshing: boolean;
  dragging: boolean;
  ready: boolean;
}): PullRefreshPhase {
  if (input.refreshing) return "refreshing";
  if (input.dragging) return input.ready ? "ready" : "pulling";
  return "idle";
}

/** Whether a drag is allowed to start pulling: dy past the 6pt deadzone, mostly vertical, at the top of the list. */
export function shouldStartPullRefresh(input: {
  dy: number;
  dx: number;
  scrollY: number;
  disabled: boolean;
  refreshing: boolean;
  pointerType?: string | null;
  allowMouse: boolean;
}): boolean {
  if (input.disabled || input.refreshing) return false;
  if (!input.allowMouse && input.pointerType === "mouse") return false;
  if (Number.isFinite(input.scrollY) && input.scrollY > 0.5) return false;
  const dy = Number.isFinite(input.dy) ? input.dy : 0;
  const dx = Number.isFinite(input.dx) ? input.dx : 0;
  return dy > PULL_REFRESH_DEADZONE && dy > Math.abs(dx);
}

/** Settle motion: gentle spring, 120ms out tween (reduced), or instant cut. */
export function resolvePullRefreshMotion(
  state: { reduced?: boolean; instant?: boolean } = {},
): PullRefreshMotionSpec {
  if (state.instant) {
    return {
      mode: "instant",
      reduced: true,
      instant: true,
      durationMs: 0,
      easingPoints: [0, 0, 1, 1],
    };
  }
  if (state.reduced) {
    return {
      mode: "timing",
      reduced: true,
      instant: false,
      durationMs: PULL_REFRESH_REDUCED_MS,
      easingPoints: [...PULL_REFRESH_OUT_EASING] as [number, number, number, number],
    };
  }
  return {
    mode: "spring",
    reduced: false,
    instant: false,
    spring: { ...PULL_REFRESH_SPRING },
    durationMs: TONE_DURATIONS.springGentle ?? 370,
    easingPoints: [...PULL_REFRESH_OUT_EASING] as [number, number, number, number],
  };
}

/** Reactive pull refresh look. */
export function pullRefreshLook(options: PullRefreshLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const state = () => axis.motion.state();
  const locale = () => read(options.locale);
  const threshold = () => resolvePullRefreshThreshold(read(options.threshold));
  const maxPull = () => resolvePullRefreshMaxPull(read(options.maxPull));
  const fontSize = () => m().text.sm ?? PULL_REFRESH_LABEL_FONT_SIZE;
  const buttonFace = (disabled: boolean): ViewStyle => {
    const radius = m().radii.md ?? PULL_REFRESH_BUTTON_RADIUS;
    const face: ViewStyle = {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: PULL_REFRESH_BUTTON_GAP,
      paddingHorizontal: PULL_REFRESH_BUTTON_PAD_X,
      paddingVertical: PULL_REFRESH_BUTTON_PAD_Y,
      borderRadius: radius,
      borderCurve: "continuous",
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-surface"),
      boxShadow: toneFinishes().elevation.shadowSm,
      opacity: disabled ? PULL_REFRESH_DISABLED_OPACITY : 1,
    };
    return face;
  };
  const buttonRestStyle = (): ViewStyle => ({
    width: PULL_REFRESH_SR_SIZE,
    height: PULL_REFRESH_SR_SIZE,
    overflow: "hidden",
    opacity: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderWidth: 0,
  });

  return {
    axis,
    /** Resolved threshold (default 64). */
    get threshold(): number {
      return threshold();
    },
    /** Resolved max pull (default 104). */
    get maxPull(): number {
      return maxPull();
    },
    /** Resolved settle motion. */
    get motion(): PullRefreshMotionSpec {
      return resolvePullRefreshMotion(state());
    },
    /** Localized copy (without overrides). */
    get labels(): ResolvedPullRefreshLabels {
      return resolvePullRefreshLabels(locale());
    },
    /** Outer frame: relative, clipped (the indicator slides over), stretches inside a bounded parent, extra style merges last. */
    get frameStyle(): ViewStyle {
      return {
        position: "relative",
        overflow: "hidden",
        flexGrow: 1,
        flexShrink: 1,
        minHeight: 0,
        ...(read(options.style) ?? {}),
      };
    },
    /** Scroll viewport: fills the height the frame gives it (intrinsic when unconstrained). */
    get scrollStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
      };
    },
    /** In-flow slot of the permanently shown refresh button (`mx-auto my-2 flex`): centred above the scroll. */
    get visibleSlotStyle(): ViewStyle {
      return {
        alignItems: "center",
      };
    },
    /** Visible refresh button: centred with 8pt vertical margins (in flow above the scroll viewport). */
    visibleButtonStyle(disabled: boolean): ViewStyle {
      return {
        ...buttonFace(disabled),
        marginTop: PULL_REFRESH_BUTTON_MARGIN_Y,
        marginBottom: PULL_REFRESH_BUTTON_MARGIN_Y,
        alignSelf: "center",
      };
    },
    /** Fallback slot: while unfocused a 1×1 clipped corner at the frame's top start; focused, a centred overlay 8pt under the top (`top-2 inset-x-0 z-20`). */
    fallbackSlotStyle(focused: boolean): ViewStyle {
      if (focused) {
        return {
          position: "absolute",
          top: PULL_REFRESH_FOCUS_TOP,
          start: 0,
          end: 0,
          zIndex: 20,
          alignItems: "center",
        };
      }
      return {
        position: "absolute",
        top: 0,
        start: 0,
        zIndex: 20,
        width: PULL_REFRESH_SR_SIZE,
        height: PULL_REFRESH_SR_SIZE,
        overflow: "hidden",
      };
    },
    /** Revealed fallback refresh button (overlay under the top edge): the same face as the visible one, centred without margins. */
    buttonStyle(disabled: boolean): ViewStyle {
      return { ...buttonFace(disabled), alignSelf: "center" };
    },
    /** Refresh button content row: 6pt gap, centred. */
    get buttonContentStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: PULL_REFRESH_BUTTON_GAP,
      };
    },
    /** Collapsed fallback button while unfocused (`sr-only`): 1×1, opacity 0, borderless, no padding. */
    get hiddenButtonStyle(): ViewStyle {
      return buttonRestStyle();
    },
    /** Refresh button hover: subtle `tone-bg-hover` wash over the surface. */
    get buttonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Refresh button focus halo. */
    get buttonFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Refresh button label: 13pt/500 ink. */
    get buttonLabelStyle(): TextStyle {
      return {
        fontSize: fontSize(),
        fontWeight: PULL_REFRESH_BUTTON_FONT_WEIGHT,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Refresh button icon tint (`tone-ink`). */
    get buttonIconTint(): string {
      return toneColor("tone-ink");
    },
    /** Pull indicator container: absolute top inset-x 0, 48pt tall, z 10, centred, non-interactive. */
    get indicatorStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        start: 0,
        end: 0,
        height: PULL_REFRESH_INDICATOR_HEIGHT,
        zIndex: 10,
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      };
    },
    /** Indicator inner row (icon/spinner + status): 8pt gap, centred; opacity is bound from the pull. */
    get indicatorContentStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: PULL_REFRESH_INDICATOR_GAP,
      };
    },
    /** Indicator icon box: 14×14 centred (rotation bound from the pull). */
    get indicatorIconStyle(): ViewStyle {
      return {
        width: PULL_REFRESH_ICON_SIZE,
        height: PULL_REFRESH_ICON_SIZE,
        alignItems: "center",
        justifyContent: "center",
      };
    },
    /** Indicator icon tint (`tone-ink-secondary`). */
    get indicatorIconTint(): string {
      return toneColor("tone-ink-secondary");
    },
    /** Status label: 13pt/500 `tone-ink-muted`, single line. */
    get indicatorLabelStyle(): TextStyle {
      return {
        fontSize: fontSize(),
        fontWeight: PULL_REFRESH_LABEL_FONT_WEIGHT,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      } as TextStyle;
    },
  };
}

export type PullRefreshLook = ReturnType<typeof pullRefreshLook>;
