/**
 * Progress-ring look: Tone's circular progress indicator — optical
 * 16 / 24 / 42 / 64pt presets (stroke 1.5 / 1.5 / 2 / 2.5pt), nine tones with
 * `completion` and `usage` threshold maps, determinate sweep (`roll` 440ms on
 * the drawer curve), indeterminate 25% orbit spinning 0.65s linear, and a
 * readout centered on `md`/`lg` or inline after `xs`/`sm`.
 *
 * The ring is drawn on an NSH `Canvas` (no SVG): track circle
 * (`tone-bg-muted`, or the stroke tone at 20% in indeterminate mode) plus the
 * tone-coloured active arc with a round cap, rotated -90° so progress starts
 * at twelve o'clock. Every colour comes from theme tokens.
 */
import type { CanvasNumber, CanvasRenderingContext2D, TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS } from "../motion";
import { alphaOf, read, toneColor, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export type ToneProgressRingSize = "xs" | "sm" | "md" | "lg";

export type ToneProgressRingTone =
  | "neutral"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "ai"
  | "completion"
  | "usage";

/** Tones that map directly to a stroke token (no threshold resolution). */
export type ResolvedProgressRingTone =
  | "neutral"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "ai";

export type ProgressRingLabelToken = "xs" | "sm" | "caption";

export interface ProgressRingMetric {
  /** Ring box side in points. */
  px: number;
  /** Default stroke width in points. */
  stroke: number;
  /** Readout font token (`xs` 12pt, `sm` 13pt, `caption` 14pt). */
  labelKey: ProgressRingLabelToken;
}

/** Optical presets: 16/24/42/64pt boxes with 1.5/1.5/2/2.5pt strokes and xs/xs/sm/caption readouts. */
export const PROGRESS_RING_METRICS: Record<ToneProgressRingSize, ProgressRingMetric> = {
  xs: { px: 16, stroke: 1.5, labelKey: "xs" },
  sm: { px: 24, stroke: 1.5, labelKey: "xs" },
  md: { px: 42, stroke: 2, labelKey: "sm" },
  lg: { px: 64, stroke: 2.5, labelKey: "caption" },
};

/** Stroke token per resolved tone (neutral and ai both use the primary ink). */
export const PROGRESS_RING_STROKE_MAP: Record<ResolvedProgressRingTone, string> = {
  neutral: "tone-primary",
  accent: "tone-accent",
  info: "tone-info",
  success: "tone-success",
  warning: "tone-warning",
  destructive: "tone-danger",
  ai: "tone-primary",
};

/** Determinate track token (`tone-bg-muted`). */
export const PROGRESS_RING_TRACK_TOKEN = "tone-bg-muted";

/** Indeterminate track: the stroke tone at 20% alpha. */
export const PROGRESS_RING_INDETERMINATE_TRACK_ALPHA = 0.2;
/** Indeterminate active arc: 25% of the circumference (dashoffset 75%). */
export const PROGRESS_RING_INDETERMINATE_OFFSET_RATIO = 0.75;
export const PROGRESS_RING_INDETERMINATE_ARC_RATIO = 0.25;

/** Sweep roll duration (Tone `roll` 440ms) and orbit period (`.tone-spinner` 0.65s). */
export const PROGRESS_RING_ROLL_MS = TONE_DURATIONS.roll ?? 440;
export const PROGRESS_RING_SPIN_MS = 650;
/** Inline readout gap after `xs`/`sm` rings (gap-1.5 = 6pt). */
export const PROGRESS_RING_INLINE_GAP = 6;

/** Active-arc start angle: twelve o'clock (SVG `rotate(-90)`). */
export const PROGRESS_RING_START_ANGLE = -Math.PI / 2;
/** Full-sweep end angle (start + 2π). */
export const PROGRESS_RING_END_ANGLE = PROGRESS_RING_START_ANGLE + Math.PI * 2;
/** Active indeterminate arc span: a quarter turn clockwise from the start angle. */
export const PROGRESS_RING_ORBIT_ANGLE = Math.PI / 2;

/** Drawer easing points (cubic-bezier(0.32, 0.72, 0, 1)) from the motion schema. */
const DRAWER_POINTS = TONE_EASINGS.drawer?.points ?? [0.32, 0.72, 0, 1];
export const PROGRESS_RING_DRAWER_EASING: [number, number, number, number] = [
  DRAWER_POINTS[0],
  DRAWER_POINTS[1],
  DRAWER_POINTS[2],
  DRAWER_POINTS[3],
];

/** Resolves a size prop to a known preset (default `"md"`). */
export function resolveProgressRingSize(size?: ToneProgressRingSize | string | null): ToneProgressRingSize {
  if (size === "xs" || size === "sm" || size === "md" || size === "lg") return size;
  return "md";
}

/** Optical metric for a size preset (never throws; unknown sizes fall back to `md`). */
export function progressRingMetric(size?: ToneProgressRingSize | string | null): ProgressRingMetric {
  return PROGRESS_RING_METRICS[resolveProgressRingSize(size)];
}

/** Stroke width in points: explicit prop when set, else the preset's optical stroke. */
export function resolveProgressRingStroke(
  size?: ToneProgressRingSize | string | null,
  strokeWidth?: number | null
): number {
  return strokeWidth === undefined || strokeWidth === null ? progressRingMetric(size).stroke : strokeWidth;
}

/** Ring radius: `max(1, (px - stroke) / 2)` — the stroke stays centered in the box. */
export function progressRingRadius(px: number, stroke: number): number {
  return Math.max(1, (px - stroke) / 2);
}

/** Circle length at `radius` (SVG `stroke-dasharray` and canvas arc circumference). */
export function progressRingCircumference(radius: number): number {
  return 2 * Math.PI * radius;
}

export interface ProgressRingProgress {
  /** Sanitized upper bound: finite and > 0, else 100. */
  max: number;
  /** Clamped reading in `[0, max]`; non-finite values read as 0. */
  value: number;
  /** Percentage `(value / max) * 100`. */
  pct: number;
  /** Rounded whole percentage shown in the readout and `aria-valuetext`. */
  roundedPct: number;
}

/** Clamps a reading to `[0, max]` and derives the raw and rounded percentage. */
export function resolveProgressRingProgress(value: number = 0, max: number = 100): ProgressRingProgress {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const clampedValue = Number.isFinite(value) ? Math.min(safeMax, Math.max(0, value)) : 0;
  const pct = (clampedValue / safeMax) * 100;
  return { max: safeMax, value: clampedValue, pct, roundedPct: Math.round(pct) };
}

/**
 * Resolves the stroke tone. `"completion"` (higher is healthier): `>= 75%`
 * success, `40–74%` warning, `< 40%` destructive. `"usage"` (higher is more
 * critical): `>= 90%` destructive, `>= 70%` warning, `< 70%` success.
 */
export function resolveProgressRingTone(
  tone: ToneProgressRingTone | undefined,
  pct: number
): ResolvedProgressRingTone {
  const p = Number.isFinite(pct) ? pct : 0;
  if (tone === "completion") {
    if (p >= 75) return "success";
    if (p >= 40) return "warning";
    return "destructive";
  }
  if (tone === "usage") {
    if (p >= 90) return "destructive";
    if (p >= 70) return "warning";
    return "success";
  }
  if (tone === "neutral" || tone === "accent" || tone === "info" || tone === "success" || tone === "warning" || tone === "destructive" || tone === "ai") {
    return tone;
  }
  return "neutral";
}

/** Stroke token for a resolved tone (unknown tones fall back to neutral). */
export function progressRingStrokeToken(tone: ResolvedProgressRingTone): string {
  return PROGRESS_RING_STROKE_MAP[tone] ?? PROGRESS_RING_STROKE_MAP.neutral;
}

/**
 * Target `stroke-dashoffset` / arc offset: 75% of the circumference for the
 * indeterminate quarter arc, else `circumference * (1 - pct / 100)`.
 */
export function progressRingTargetOffset(
  circumference: number,
  pct: number,
  indeterminate: boolean
): number {
  if (indeterminate) return circumference * PROGRESS_RING_INDETERMINATE_OFFSET_RATIO;
  const clamped = Number.isFinite(pct) ? Math.min(100, Math.max(0, pct)) : 0;
  return circumference * (1 - clamped / 100);
}

/** Default accessible name: `label`, else `"进度"` for `zh*` locales and `"Progress"` otherwise. */
export function resolveProgressRingLabel(label: string | undefined | null, locale?: string): string {
  if (label !== undefined && label !== null) return label;
  return isChineseLocale(locale) ? "进度" : "Progress";
}

/** `aria-valuetext`: `"进行中"` / `"In progress"` while indeterminate, else `"<pct>%"`. */
export function resolveProgressRingValueText(
  progress: ProgressRingProgress,
  indeterminate: boolean,
  locale?: string
): string {
  if (indeterminate) return isChineseLocale(locale) ? "进行中" : "In progress";
  return `${progress.roundedPct}%`;
}

/** Default readout text (Tone renders a rolling number here; NSH static tabular text until ToneRollingNumber lands). */
export function progressRingReadoutText(progress: ProgressRingProgress): string {
  return `${progress.roundedPct}%`;
}

export interface ProgressRingPalette {
  /** Active arc stroke colour for the resolved tone. */
  stroke: string;
  /** Determinate track (`tone-bg-muted`). */
  track: string;
  /** Indeterminate track (stroke colour at 20% alpha). */
  indeterminateTrack: string;
  /** Readout ink colour. */
  ink: string;
}

/** Resolved canvas palette for the current theme (reactive when called in a draw). */
export function progressRingPalette(tone: ResolvedProgressRingTone): ProgressRingPalette {
  const stroke = toneColor(progressRingStrokeToken(tone));
  return {
    stroke,
    track: toneColor(PROGRESS_RING_TRACK_TOKEN),
    indeterminateTrack: alphaOf(stroke, PROGRESS_RING_INDETERMINATE_TRACK_ALPHA),
    ink: toneColor("tone-ink"),
  };
}

export interface ProgressRingDrawOptions {
  /** Ring box side in points. */
  px: number;
  /** Stroke width in points. */
  strokeWidth: number;
  /** Indeterminate orbit mode (ignores `pct`). */
  indeterminate: boolean;
  /** Clamped percentage `0..100` for the determinate mode. */
  pct: number;
  /** Palette from `progressRingPalette`. */
  palette: ProgressRingPalette;
  /** Animated end angle for the determinate arc (Canvas animates nodes natively). */
  sweepAngle: CanvasNumber;
  /** Animated rotation in radians for the indeterminate quarter arc. */
  spinRadians: CanvasNumber;
}

/**
 * Draws the ring into a `px × px` canvas box scaled to the actual canvas size:
 * full track circle, then either the animated determinate arc (skipped at 0%)
 * or the quarter arc rotated by `spinRadians`. Starts at twelve o'clock.
 */
export function drawProgressRing(
  cx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: ProgressRingDrawOptions
): void {
  if (!(width > 0) || !(height > 0)) return;
  const { px, strokeWidth, indeterminate, pct, palette } = options;
  if (!(px > 0) || !(strokeWidth > 0)) return;
  const scaleX = width / px;
  const scaleY = height / px;
  const center = px / 2;
  const radius = progressRingRadius(px, strokeWidth);
  const trackColor = indeterminate ? palette.indeterminateTrack : palette.track;

  cx.save();
  cx.scale(scaleX, scaleY);
  // Track: un-capped full circle (SVG stroke-linecap="butt").
  cx.beginPath();
  cx.arc(center, center, radius, 0, Math.PI * 2, false);
  cx.strokeStyle = trackColor;
  cx.lineWidth = strokeWidth;
  cx.lineCap = "butt";
  cx.stroke();
  if (indeterminate) {
    cx.save();
    cx.translate(center, center);
    cx.rotate(options.spinRadians);
    cx.beginPath();
    cx.arc(0, 0, radius, PROGRESS_RING_START_ANGLE, PROGRESS_RING_START_ANGLE + PROGRESS_RING_ORBIT_ANGLE, false);
    cx.strokeStyle = palette.stroke;
    cx.lineWidth = strokeWidth;
    cx.lineCap = "round";
    cx.stroke();
    cx.restore();
  } else if (pct > 0) {
    cx.beginPath();
    cx.arc(center, center, radius, PROGRESS_RING_START_ANGLE, options.sweepAngle, false);
    cx.strokeStyle = palette.stroke;
    cx.lineWidth = strokeWidth;
    cx.lineCap = "round";
    cx.stroke();
  }
  cx.restore();
}

export interface ProgressRingLookOptions {
  size?: Live<ToneProgressRingSize | undefined>;
  tone?: Live<ToneProgressRingTone | undefined>;
  value?: Live<number | undefined>;
  max?: Live<number | undefined>;
  strokeWidth?: Live<number | undefined>;
  indeterminate?: Live<boolean | undefined>;
  /** Whether a readout (children, formatted or default value) is present — drives the inline gap. */
  hasValue?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/**
 * Progress-ring look: geometry/progress/tone resolution, canvas drawing with
 * animated sweep/orbit nodes, layout styles for the ring box, the centered
 * overlay (`md`/`lg`) and the inline readout (`xs`/`sm`) and its type style
 * (xs/xs/sm/caption 12/12/13/14pt, 600 ink tabular, leading-none).
 */
export function progressRingLook(options: ProgressRingLookOptions = {}) {
  const axis = useLookAxis();

  const size = (): ToneProgressRingSize => resolveProgressRingSize(read(options.size));
  const metric = (): ProgressRingMetric => progressRingMetric(size());
  const px = (): number => metric().px;
  const stroke = (): number => resolveProgressRingStroke(size(), read(options.strokeWidth));
  const indeterminate = (): boolean => !!read(options.indeterminate);
  const progress = (): ProgressRingProgress => {
    const value = read(options.value);
    const max = read(options.max);
    return resolveProgressRingProgress(value === undefined ? 0 : value, max === undefined ? 100 : max);
  };
  const tone = (): ResolvedProgressRingTone => resolveProgressRingTone(read(options.tone), progress().pct);
  const palette = (): ProgressRingPalette => progressRingPalette(tone());
  const isSmall = (): boolean => size() === "xs" || size() === "sm";

  return {
    size,
    metric,
    px,
    stroke,
    indeterminate,
    progress,
    tone,
    strokeToken: (): string => progressRingStrokeToken(tone()),
    palette,
    isSmall,
    radius: (): number => progressRingRadius(px(), stroke()),
    circumference: (): number => progressRingCircumference(progressRingRadius(px(), stroke())),

    /** Draws track + active arc; reads animated `sweepAngle` (radians) and `spinRadians` (radians). */
    draw: (
      cx: CanvasRenderingContext2D,
      width: number,
      height: number,
      animated: { sweepAngle: CanvasNumber; spinRadians: CanvasNumber }
    ): void => {
      drawProgressRing(cx, width, height, {
        px: px(),
        strokeWidth: stroke(),
        indeterminate: indeterminate(),
        pct: progress().pct,
        palette: palette(),
        sweepAngle: animated.sweepAngle,
        spinRadians: animated.spinRadians,
      });
    },

    /** Root inline-flex row: shrink 0, centered, start-aligned in column parents; gap 6 with an inline readout. */
    get rootStyle(): ViewStyle {
      const extra = read(options.style) ?? {};
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        alignSelf: "flex-start",
        userSelect: "none",
        ...(isSmall() && read(options.hasValue) ? { gap: PROGRESS_RING_INLINE_GAP } : {}),
        ...extra,
      };
    },

    /** Relative `px × px` box holding the canvas and (md/lg) the centered readout overlay. */
    get ringStyle(): ViewStyle {
      const side = px();
      return {
        position: "relative",
        width: side,
        height: side,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },

    get canvasStyle(): ViewStyle {
      const side = px();
      return { width: side, height: side, pointerEvents: "none" };
    },

    /** Absolutely centered readout layer over the ring for `md`/`lg`. */
    get overlayStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      };
    },

    /** Wrapper centering custom (non-text) readout nodes. */
    get readoutWrapStyle(): ViewStyle {
      return { alignItems: "center", justifyContent: "center" };
    },

    /** Readout type: xs/xs/sm/caption, 600 ink, tabular numerals, leading-none. */
    get readoutStyle(): TextStyle {
      const fontSize = axis.metrics().text[metric().labelKey] ?? 13;
      return {
        fontSize,
        fontWeight: 600,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        lineHeight: fontSize,
      };
    },
  };
}
