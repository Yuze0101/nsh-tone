/**
 * Slide to confirm look: `ToneSlideToConfirm` (catalog "Slide to Confirm"
 * 滑动确认, registry item `glass`, source module `glass.tsx`).
 *
 * A pill track (`radii.pill` 9999 corners, 1pt `tone-border`, `subtle` fill,
 * clipped, `position: relative`, 100% width up to 340pt, centred, select-none)
 * holding a centred 13pt/500 muted prompt label, an accent-soft fill that grows
 * behind the thumb from the start edge as the thumb travels, and a circular
 * thumb (surface fill, 1pt `tone-border-strong`, `tone-ink` glyph, `shadowSm`,
 * 1.04 scale while dragging, `shadowMd` while dragging, accent edge + accent
 * glyph when armed near the end). Sizes: `md` 44/36/4, `lg` 52/44/4,
 * `xl` 64/54/5, `hero` 64/54/5 (trackH / thumb / pad). The thumb slides with
 * rubber-band resistance 4pt past either end, a flick past 650pt/s starting
 * from ≥ 55% or a release past 82% travel triggers confirmation; otherwise it
 * springs home on the fluid spring (420/34/0.85). Keyboard: Enter / Space / End
 * confirms, forward arrow advances `max(12, 25% of travel)` and confirms past
 * 82%, backward arrow / Home resets; RTL mirrors the forward direction and
 * travel sign.
 *
 * Confirmation runs `onConfirm` (sync or promise): while pending the thumb
 * springs to the end on the snappy spring (520/38/0.9), the label swaps to
 * `pendingLabel` (确认中… / Confirming…) and the value reads 100; on success
 * the thumb shows `check` in `tone-accent`, the label swaps to `successLabel`
 * (已确认 / Confirmed), and after 1.5s the track resets to idle and the thumb
 * springs home on the gentle spring (320/34/1). A rejected promise resets to
 * idle and springs home on the fluid spring. Reduced/instant motion jumps
 * without spring; the armed state while dragging is disabled under reduced
 * motion only for the thumb spring (armed border still applies while dragging
 * past 82%). The track's border transitions over the control duration (160ms
 * out) and the thumb's border and shadow over the same duration.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { toneFinishes } from "../finishes";
import { TONE_DURATIONS, TONE_SPRINGS, type ToneSpringSpec, type ToneTransitionSpec } from "../motion";
import { focusRing, read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";
import { resolveTransitionPanelDirection } from "./transition-panel";

export type ToneSlideToConfirmSize = "md" | "lg" | "xl" | "hero";
export type ToneSlideToConfirmStatus = "idle" | "pending" | "success";
export type ToneSlideToConfirmDirection = "ltr" | "rtl";

export interface SlideToConfirmDimensions {
  /** Track height in points. */
  trackH: number;
  /** Thumb diameter in points. */
  thumb: number;
  /** Inset from the track edges in points. */
  pad: number;
  /** Prompt label size in points. */
  text: number;
}

export interface SlideToConfirmSpring {
  stiffness: number;
  damping: number;
  mass: number;
}

export interface SlideToConfirmLookOptions {
  size?: Live<ToneSlideToConfirmSize | undefined>;
  fill?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  armed?: Live<boolean | undefined>;
  dragging?: Live<boolean | undefined>;
  status?: Live<ToneSlideToConfirmStatus | undefined>;
  locale?: Live<string | undefined>;
  progress?: Live<number | undefined>;
  style?: Live<ViewStyle | undefined>;
  thumbStyle?: Live<ViewStyle | undefined>;
}

export const SLIDE_TO_CONFIRM_SIZES: Record<ToneSlideToConfirmSize, SlideToConfirmDimensions> = {
  md: { trackH: 44, thumb: 36, pad: 4, text: 13 },
  lg: { trackH: 52, thumb: 44, pad: 4, text: 14 },
  xl: { trackH: 64, thumb: 54, pad: 5, text: 15 },
  hero: { trackH: 64, thumb: 54, pad: 5, text: 15 },
};
export const SLIDE_TO_CONFIRM_DEFAULT_SIZE: ToneSlideToConfirmSize = "md";
/** Maximum track width (Tone `max-w-[340px]`). */
export const SLIDE_TO_CONFIRM_MAX_WIDTH = 340;
/** Rubber-band resistance past either end: max 4pt and 0.14 of overshoot. */
export const SLIDE_TO_CONFIRM_OVERSHOOT_MAX = 4;
export const SLIDE_TO_CONFIRM_OVERSHOOT_FACTOR = 0.14;
/** Armed once dragging progress reaches 82%. */
export const SLIDE_TO_CONFIRM_ARM_PROGRESS = 0.82;
/** Flick: progress ≥ 55% with velocity above 650pt/s. */
export const SLIDE_TO_CONFIRM_FLICK_PROGRESS = 0.55;
export const SLIDE_TO_CONFIRM_FLICK_VELOCITY = 650;
/** Keyboard forward step: at least 12pt or 25% of travel. */
export const SLIDE_TO_CONFIRM_KEY_STEP_MIN = 12;
export const SLIDE_TO_CONFIRM_KEY_STEP_RATIO = 0.25;
/** Success dwell before the track resets to idle (Tone 1500ms). */
export const SLIDE_TO_CONFIRM_RESET_MS = 1500;
/** Thumb drag scale (Tone 1.04 while dragging). */
export const SLIDE_TO_CONFIRM_DRAG_SCALE = 1.04;
/** Label drift while dragging: up to 6pt, opacity floor 18%. */
export const SLIDE_TO_CONFIRM_LABEL_DRIFT = 6;
export const SLIDE_TO_CONFIRM_LABEL_OPACITY_FLOOR = 0.18;
export const SLIDE_TO_CONFIRM_LABEL_FADE = 1.05;
export const SLIDE_TO_CONFIRM_TRANSITION_MS = TONE_DURATIONS.control ?? 160;
export const SLIDE_TO_CONFIRM_SNAPPY_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.snappy;
  return { stiffness: s?.stiffness ?? 520, damping: s?.damping ?? 38, mass: s?.mass ?? 0.9 };
})();
export const SLIDE_TO_CONFIRM_GENTLE_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.gentle;
  return { stiffness: s?.stiffness ?? 320, damping: s?.damping ?? 34, mass: s?.mass ?? 1 };
})();
export const SLIDE_TO_CONFIRM_FLUID_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.fluid;
  return { stiffness: s?.stiffness ?? 420, damping: s?.damping ?? 34, mass: s?.mass ?? 0.85 };
})();
export const SLIDE_TO_CONFIRM_THUMB_ICON = 16;
export const SLIDE_TO_CONFIRM_CHECK_ICON = 18;

/** Resolves the size key (unknown → md). */
export function resolveSlideSize(size?: string): ToneSlideToConfirmSize {
  return size === "lg" || size === "xl" || size === "hero" || size === "md" ? size : SLIDE_TO_CONFIRM_DEFAULT_SIZE;
}

/** Dimension preset for a size. */
export function resolveSlideDimensions(size?: string): SlideToConfirmDimensions {
  return SLIDE_TO_CONFIRM_SIZES[resolveSlideSize(size)];
}

/** Maximum thumb travel: track width minus the thumb and its padding on both sides (at least 1). */
export function resolveSlideMaxTravel(trackWidth: number, dims: SlideToConfirmDimensions): number {
  return Math.max(1, trackWidth - dims.thumb - dims.pad * 2);
}

/** Progress (0–1) clamped from a thumb offset. */
export function resolveSlideProgress(x: number, maxTravel: number): number {
  if (!(maxTravel > 0)) return 0;
  return Math.max(0, Math.min(1, x / maxTravel));
}

/** Rubber-banded offset for a raw thumb position: 4pt max overshoot at 0.14 of the excess. */
export function applySlideRubberBand(rawX: number, maxTravel: number): number {
  if (rawX < 0) return Math.max(-SLIDE_TO_CONFIRM_OVERSHOOT_MAX, rawX * SLIDE_TO_CONFIRM_OVERSHOOT_FACTOR);
  if (rawX > maxTravel) {
    return maxTravel + Math.min(SLIDE_TO_CONFIRM_OVERSHOOT_MAX, (rawX - maxTravel) * SLIDE_TO_CONFIRM_OVERSHOOT_FACTOR);
  }
  return rawX;
}

/** Whether a release confirms: not cancelled and (progress ≥ 82% or a flick ≥ 55% at > 650pt/s). */
export function shouldSlideConfirm(cancelled: boolean, progress: number, velocity: number): boolean {
  if (cancelled) return false;
  const flicked = progress >= SLIDE_TO_CONFIRM_FLICK_PROGRESS && velocity > SLIDE_TO_CONFIRM_FLICK_VELOCITY;
  return progress >= SLIDE_TO_CONFIRM_ARM_PROGRESS || flicked;
}

/** Whether the track is armed: dragging and progress ≥ 82%. */
export function isSlideArmed(dragging: boolean, progress: number): boolean {
  return dragging && progress >= SLIDE_TO_CONFIRM_ARM_PROGRESS;
}

/** Keyboard forward step: `max(12, 25% of travel)`. */
export function slideKeyStep(maxTravel: number): number {
  return Math.max(SLIDE_TO_CONFIRM_KEY_STEP_MIN, maxTravel * SLIDE_TO_CONFIRM_KEY_STEP_RATIO);
}

/** Offset after a forward key press, clamped to the travel. */
export function nextSlideKeyOffset(x: number, maxTravel: number): number {
  return Math.min(maxTravel, x + slideKeyStep(maxTravel));
}

/** Label opacity while dragging: `max(0.18, 1 - progress × 1.05)` (idle only). */
export function slideLabelOpacity(progress: number): number {
  return Math.max(SLIDE_TO_CONFIRM_LABEL_OPACITY_FLOOR, 1 - progress * SLIDE_TO_CONFIRM_LABEL_FADE);
}

/** Label drift while dragging: `progress × 6` toward the drag direction (idle only). */
export function slideLabelDrift(progress: number, rtl = false): number {
  return progress * SLIDE_TO_CONFIRM_LABEL_DRIFT * (rtl ? -1 : 1);
}

/** Text direction from the locale. */
export function resolveSlideDirection(locale?: string | null): ToneSlideToConfirmDirection {
  return resolveTransitionPanelDirection(locale) === "rtl" ? "rtl" : "ltr";
}

/** Localized default copy. */
export function resolveSlideCopy(locale?: string): {
  isZh: boolean;
  pending: string;
  success: string;
  ariaLabel: string;
} {
  const isZh = (locale ?? "en").toLowerCase().startsWith("zh");
  return {
    isZh,
    pending: isZh ? "确认中…" : "Confirming…",
    success: isZh ? "已确认" : "Confirmed",
    ariaLabel: isZh ? "滑动确认" : "Slide to confirm",
  };
}

/** Accessible name: explicit `ariaLabel`, else a string label / children, else the localized default. */
export function resolveSlideAriaLabel(
  ariaLabel: string | undefined,
  label: string | undefined,
  children: string | undefined,
  locale?: string,
): string {
  if (ariaLabel !== undefined && ariaLabel.length > 0) return ariaLabel;
  if (typeof label === "string" && label.length > 0) return label;
  if (typeof children === "string" && children.length > 0) return children;
  return resolveSlideCopy(locale).ariaLabel;
}

/** Spring to use when snapping home / advancing under a motion state. */
export function resolveSlideHomeSpring(kind: "fluid" | "snappy" | "gentle"): SlideToConfirmSpring {
  const base =
    kind === "snappy" ? SLIDE_TO_CONFIRM_SNAPPY_SPRING : kind === "gentle" ? SLIDE_TO_CONFIRM_GENTLE_SPRING : SLIDE_TO_CONFIRM_FLUID_SPRING;
  return { stiffness: base.stiffness, damping: base.damping, mass: base.mass };
}

/** Reactive look. */
export function slideToConfirmLook(options: SlideToConfirmLookOptions = {}) {
  const axis = useLookAxis();
  const state = () => axis.motion.state();
  const sizeKey = (): ToneSlideToConfirmSize => resolveSlideSize(read(options.size));
  const dims = (): SlideToConfirmDimensions => SLIDE_TO_CONFIRM_SIZES[sizeKey()];
  const fill = () => !!read(options.fill, true);
  const disabled = () => !!read(options.disabled, false);
  const armed = () => !!read(options.armed, false);
  const dragging = () => !!read(options.dragging, false);
  const status = (): ToneSlideToConfirmStatus => {
    const s = read(options.status) ?? "idle";
    return s === "pending" || s === "success" ? s : "idle";
  };
  const rtl = (): boolean => resolveSlideDirection(read(options.locale)) === "rtl";
  const progress = (): number => Math.max(0, Math.min(1, read(options.progress, 0) ?? 0));
  const transition = (): ToneTransitionSpec => ({ durationMs: SLIDE_TO_CONFIRM_TRANSITION_MS, easing: "out" });
  const reduced = (): boolean => state().reduced;

  return {
    axis,
    get size(): ToneSlideToConfirmSize {
      return sizeKey();
    },
    get dimensions(): SlideToConfirmDimensions {
      return dims();
    },
    get fill(): boolean {
      return fill();
    },
    get disabled(): boolean {
      return disabled();
    },
    get armed(): boolean {
      return armed();
    },
    get dragging(): boolean {
      return dragging();
    },
    get status(): ToneSlideToConfirmStatus {
      return status();
    },
    get rtl(): boolean {
      return rtl();
    },
    get progress(): number {
      return progress();
    },
    /** Track: pill corners, 1pt tone-border, subtle fill, clipped, relative, row centred, full width up to 340pt, centred, select-none, border transitions 160ms; armed -> border-strong; disabled -> opacity 0.45 + not-allowed. */
    get trackStyle(): ViewStyle {
      const d = dims();
      return {
        position: "relative",
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        maxWidth: SLIDE_TO_CONFIRM_MAX_WIDTH,
        alignSelf: "center",
        height: d.trackH,
        borderRadius: 9999,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(armed() ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        overflow: "hidden",
        userSelect: "none",
        ...(disabled() ? { opacity: 0.45 } : {}),
        ...transitionStyle(axis, "border-color", transition()),
        ...(read(options.style) ?? {}),
      };
    },
    /** Fill: absolute vertical inset, start edge, full width, pill corners, accent-soft; translated so its trailing edge follows the thumb. */
    get fillBaseStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        width: "100%",
        borderRadius: 9999,
        backgroundColor: toneColor("tone-accent-soft"),
        pointerEvents: "none",
      };
    },
    /** Fill offset (points): `x + thumb + pad×2 − width` so the fill's trailing edge follows the thumb; mirrored for RTL. */
    fillOffset(progressNow: number, trackWidth: number): number {
      const d = dims();
      const maxTravel = resolveSlideMaxTravel(trackWidth, d);
      const x = Math.max(0, Math.min(maxTravel, progressNow * maxTravel));
      const offset = d.thumb + d.pad * 2 + x - trackWidth;
      return rtl() ? -offset : offset;
    },
    /** Prompt label: full-width centred, 13/14/15pt by size, 500 medium, muted; non-interactive above fill; drift 6pt on drag (idle), opacity floor 0.18. */
    labelStyle(progressNow = 0, draggingNow = false): TextStyle {
      const d = dims();
      const idle = status() === "idle";
      return {
        position: "relative",
        width: "100%",
        textAlign: "center",
        fontSize: d.text,
        fontWeight: 500,
        lineHeight: Math.round(d.text * 1.35),
        color: toneColor("tone-ink-muted"),
        pointerEvents: "none",
        ...(idle && draggingNow ? { opacity: slideLabelOpacity(progressNow) } : {}),
        ...(idle && draggingNow && progressNow > 0 ? { transform: `translateX(${slideLabelDrift(progressNow, rtl())}px)` } : {}),
      } as TextStyle;
    },
    /** Thumb size: diameter from the size preset. */
    get thumbSize(): number {
      return dims().thumb;
    },
    /** Thumb inset from the track start edge. */
    get thumbPad(): number {
      return dims().pad;
    },
    /** Thumb: absolute at the start pad, centred vertically, surface fill, 1pt border-strong, shadowSm (shadowMd dragging), ink glyph; armed -> accent border + accent glyph; disabled -> no shadow scaling. */
    thumbStyle(): ViewStyle {
      const d = dims();
      const isArmed = armed();
      return {
        position: "absolute",
        top: (d.trackH - d.thumb) / 2,
        left: d.pad,
        width: d.thumb,
        height: d.thumb,
        borderRadius: d.thumb / 2,
        borderWidth: 1,
        borderCurve: "continuous",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: toneColor("tone-bg-surface"),
        borderColor: toneColor(isArmed ? "tone-accent" : "tone-border-strong"),
        boxShadow: dragging()
          ? toneFinishes().elevation.shadowMd
          : toneFinishes().elevation.shadowSm,
        ...transitionStyle(axis, "border-color, box-shadow", transition()),
        ...(read(options.thumbStyle) ?? {}),
      };
    },
    /** Thumb glyph tint: accent when armed or success, ink otherwise. */
    thumbGlyphTint(): string {
      return toneColor(armed() || status() === "success" ? "tone-accent" : "tone-ink");
    },
    /** Thumb drag scale: 1.04 while dragging (1 under reduced motion). */
    get thumbScale(): number {
      return dragging() && !reduced() ? SLIDE_TO_CONFIRM_DRAG_SCALE : 1;
    },
    /** Keyboard focus halo. */
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Header padding-guide for the prompt so the label clears the thumb (`ps-8` equivalent in points: thumb + 2 × pad + 8pt). */
    get labelInset(): number {
      const d = dims();
      return d.thumb + d.pad * 2 + 8;
    },
  };
}
