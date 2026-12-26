/**
 * Radial gauge look: value clamping, threshold colour resolution, semi/full
 * geometry, Canvas drawing and styles for `ToneRadialGauge` (Tone's SVG
 * radial gauge ported to an NSH Canvas with native `Text`/`View` overlays).
 *
 * Geometry follows Tone: full variant radius `(size − thickness − 6) / 2`
 * centred in a `size × size` box with a clockwise arc from twelve o'clock;
 * semi variant radius `(size − thickness − 8) / 2`, centre at
 * `(size / 2, r + thickness / 2 + 4)` and a top 180° arch, box height
 * `ceil(cy + thickness / 2 + (showBounds ? 18 : 6))`. Tracks are
 * `surface-muted`, value arcs use `chart-1` (or `colorVar`) unless thresholds
 * pick the highest threshold `≤ clamped`; shoulders are round. `showBounds`
 * defaults to `variant === "semi"` and draws min/max 12pt `faint` labels at
 * `(cx ∓ r, height − 2)`. The overlay readout uses `text["2xl"]` (25pt) /
 * 600 / tabular / ink with −0.025em tracking, label `text.sm` medium
 * `secondary` and sublabel `text.sm` `faint` (full) or `muted` (semi).
 */
import type { CanvasRenderingContext2D, TextStyle, ViewStyle } from "nsh";
import { resolveChartColor } from "./chart";
import { read, toneColor, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";
import { formatToneNumber } from "./rolling-number";

/** One threshold step: at `value` and above, the arc switches to `colorVar`. */
export interface ToneRadialGaugeThreshold {
  value: number;
  colorVar: string;
}

/** Visual variant: a 180° top arch (`semi`) or a full ring (`full`). */
export type ToneRadialGaugeVariant = "semi" | "full";

/** Resolved gauge value, clamped bounds and normalised ratio. */
export interface RadialGaugeValue {
  /** Finite raw value, or `min` when missing/non-finite. */
  safe: number;
  /** Value clamped to `[min, max]`. */
  clamped: number;
  /** `(clamped − min) / (max − min || 1)` clamped to `0..1`. */
  ratio: number;
}

/** Full-ring geometry (radius, centre and circumference). */
export interface RadialGaugeFullGeometry {
  variant: "full";
  size: number;
  thickness: number;
  radius: number;
  center: number;
  circumference: number;
  /** Canvas box height (equals `size`). */
  height: number;
  /** Arc start angle in radians (twelve o'clock, clockwise). */
  startAngle: number;
}

/** Semi-arch geometry (radius, centre, box height and 180° arc length). */
export interface RadialGaugeSemiGeometry {
  variant: "semi";
  size: number;
  thickness: number;
  radius: number;
  cx: number;
  cy: number;
  /** Box height `ceil(cy + thickness / 2 + (showBounds ? 18 : 6))`. */
  height: number;
  /** Arc length `π × r`. */
  arcLength: number;
  /** Arc start angle in radians (nine o'clock, clockwise over the top). */
  startAngle: number;
  showBounds: boolean;
}

export type RadialGaugeGeometry = RadialGaugeFullGeometry | RadialGaugeSemiGeometry;

/** Default gauge size, thickness and range. */
export const RADIAL_GAUGE_DEFAULT_SIZE = 180;
export const RADIAL_GAUGE_DEFAULT_THICKNESS = 14;
export const RADIAL_GAUGE_DEFAULT_MIN = 0;
export const RADIAL_GAUGE_DEFAULT_MAX = 100;
/** Outer inset subtracted before halving: `(size − thickness − inset) / 2`. */
export const RADIAL_GAUGE_FULL_INSET = 6;
export const RADIAL_GAUGE_SEMI_INSET = 8;
/** Semi centre offset below the stroke radius: `cy = r + thickness / 2 + 4`. */
export const RADIAL_GAUGE_SEMI_CENTER_PAD = 4;
/** Extra box height under the arch: 18pt with bounds, 6pt without. */
export const RADIAL_GAUGE_SEMI_BOUNDS_RESERVE = 18;
export const RADIAL_GAUGE_SEMI_BASE_RESERVE = 6;
/** Bounds label font size and baseline offset from the box bottom. */
export const RADIAL_GAUGE_BOUNDS_FONT_SIZE = 12;
export const RADIAL_GAUGE_BOUNDS_BASELINE_OFFSET = 2;
/** Canvas font shorthand for the bounds labels. */
export const RADIAL_GAUGE_BOUNDS_FONT = "400 12px system-ui";
/** Overlay horizontal padding (`px-4`) and value tracking (−0.025em). */
export const RADIAL_GAUGE_OVERLAY_PADDING = 16;
export const RADIAL_GAUGE_VALUE_TRACKING = 0.025;
/** Label/sublabel top margins (mt-1.5 / mt-1 / mt-0.5). */
export const RADIAL_GAUGE_FULL_LABEL_MARGIN = 6;
export const RADIAL_GAUGE_LABEL_MARGIN = 4;
export const RADIAL_GAUGE_SUBLABEL_MARGIN = 2;
/** Semi overlay bottom offset: 16pt with bounds, 4pt without. */
export const RADIAL_GAUGE_SEMI_VALUE_BOTTOM = 4;
export const RADIAL_GAUGE_SEMI_VALUE_BOUNDS_BOTTOM = 16;
/** Full-box overlay bottom inset (inset 0). */
export const RADIAL_GAUGE_FULL_OVERLAY_BOTTOM = 0;

/** Gauge copy (aria labels) in English or Chinese. */
export interface RadialGaugeCopy {
  fullAriaLabel: string;
  semiAriaLabel: string;
}

/** Resolves the gauge size: finite positive value, else 180. */
export function resolveRadialGaugeSize(size?: number | null): number {
  return typeof size === "number" && Number.isFinite(size) && size > 0
    ? size
    : RADIAL_GAUGE_DEFAULT_SIZE;
}

/** Resolves the gauge thickness: finite positive value, else 14. */
export function resolveRadialGaugeThickness(thickness?: number | null): number {
  return typeof thickness === "number" && Number.isFinite(thickness) && thickness > 0
    ? thickness
    : RADIAL_GAUGE_DEFAULT_THICKNESS;
}

/** Clamps a gauge value to `[min, max]` and computes its ratio (Tone rules). */
export function resolveRadialGaugeValue(
  value: number,
  min: number = RADIAL_GAUGE_DEFAULT_MIN,
  max: number = RADIAL_GAUGE_DEFAULT_MAX
): RadialGaugeValue {
  const safe = Number.isFinite(value) ? value : min;
  const clamped = Math.max(min, Math.min(max, safe));
  const span = max - min || 1;
  const ratio = Math.max(0, Math.min(1, (clamped - min) / span));
  return { safe, clamped, ratio };
}

/**
 * Resolves the raw colour reference for a clamped value: without thresholds
 * this is `colorVar` (default `chart-1`); otherwise the highest threshold
 * `≤ clamped` (ascending sort, last match wins; values below every threshold
 * take the lowest threshold's colour, matching Tone).
 */
export function resolveRadialGaugeColorVar(
  clamped: number,
  thresholds?: ReadonlyArray<ToneRadialGaugeThreshold> | null,
  colorVar: string = "chart-1"
): string {
  const base = colorVar || "chart-1";
  if (!thresholds || thresholds.length === 0) return base;
  const sorted = [...thresholds].sort((a, b) => a.value - b.value);
  let picked = sorted[0]?.colorVar ?? base;
  for (const t of sorted) {
    if (clamped >= t.value) picked = t.colorVar;
  }
  return picked || base;
}

/** Resolves the painted arc colour (`resolveChartColor`: token / `var()` / hex / rgb / hsl). */
export function resolveRadialGaugeColor(
  clamped: number,
  thresholds?: ReadonlyArray<ToneRadialGaugeThreshold> | null,
  colorVar: string = "chart-1"
): string {
  return resolveChartColor(0, resolveRadialGaugeColorVar(clamped, thresholds, colorVar));
}

/** Whether bounds labels show: explicit `showBounds`, else semi only. */
export function resolveRadialGaugeShowBounds(
  variant: ToneRadialGaugeVariant,
  showBounds?: boolean | null
): boolean {
  return showBounds ?? variant === "semi";
}

/** Full-ring geometry: radius `(size − thickness − 6) / 2`, centre `size / 2`. */
export function radialGaugeFullGeometry(size: number, thickness: number): RadialGaugeFullGeometry {
  const radius = (size - thickness - RADIAL_GAUGE_FULL_INSET) / 2;
  return {
    variant: "full",
    size,
    thickness,
    radius,
    center: size / 2,
    circumference: 2 * Math.PI * radius,
    height: size,
    startAngle: -Math.PI / 2,
  };
}

/** Semi-arch geometry: radius `(size − thickness − 8) / 2`, cy `r + thickness / 2 + 4`. */
export function radialGaugeSemiGeometry(
  size: number,
  thickness: number,
  showBounds: boolean
): RadialGaugeSemiGeometry {
  const radius = (size - thickness - RADIAL_GAUGE_SEMI_INSET) / 2;
  const cy = radius + thickness / 2 + RADIAL_GAUGE_SEMI_CENTER_PAD;
  const height = Math.ceil(
    cy +
      thickness / 2 +
      (showBounds ? RADIAL_GAUGE_SEMI_BOUNDS_RESERVE : RADIAL_GAUGE_SEMI_BASE_RESERVE)
  );
  return {
    variant: "semi",
    size,
    thickness,
    radius,
    cx: size / 2,
    cy,
    height,
    arcLength: Math.PI * radius,
    startAngle: Math.PI,
    showBounds,
  };
}

/** Computes the geometry for the variant at the given size/thickness/bounds. */
export function computeRadialGaugeGeometry(
  variant: ToneRadialGaugeVariant,
  size: number,
  thickness: number,
  showBounds: boolean
): RadialGaugeGeometry {
  return variant === "full"
    ? radialGaugeFullGeometry(size, thickness)
    : radialGaugeSemiGeometry(size, thickness, showBounds);
}

/** Formats the clamped value: custom formatter or localized grouped number. */
export function formatRadialGaugeValue(
  clamped: number,
  formatter?: (value: number) => string,
  locale: string = "en"
): string {
  return formatter ? formatter(clamped) : formatToneNumber(clamped, { locale });
}

/** Formats a min/max bound label (localized grouped number). */
export function formatRadialGaugeBound(value: number, locale: string = "en"): string {
  return formatToneNumber(value, { locale });
}

/** Localized default aria labels (zh for `zh*`, English otherwise). */
export function resolveRadialGaugeCopy(locale?: string | null): RadialGaugeCopy {
  return isChineseLocale(locale ?? undefined)
    ? { fullAriaLabel: "径向仪表盘", semiAriaLabel: "半圆径向仪表盘" }
    : { fullAriaLabel: "Radial gauge", semiAriaLabel: "Semi-circular radial gauge" };
}

/** Accessible name: explicit `ariaLabel`, else `label`, else the variant default. */
export function resolveRadialGaugeAriaLabel(
  variant: ToneRadialGaugeVariant,
  ariaLabel?: string | null,
  label?: string | null,
  locale?: string | null
): string {
  if (ariaLabel) return ariaLabel;
  if (label) return label;
  const copy = resolveRadialGaugeCopy(locale);
  return variant === "full" ? copy.fullAriaLabel : copy.semiAriaLabel;
}

/** Bounds text drawn under the semi arch. */
export interface RadialGaugeBoundsDraw {
  minText: string;
  maxText: string;
  color: string;
}

/** Inputs for `drawRadialGauge` (logical size in points, resolved colours). */
export interface RadialGaugeDrawOptions {
  variant: ToneRadialGaugeVariant;
  size: number;
  thickness: number;
  ratio: number;
  color: string;
  trackColor: string;
  showBounds: boolean;
  bounds?: RadialGaugeBoundsDraw;
  /** Canvas pixel width (logical `size` is scaled to fit). */
  width: number;
  /** Canvas pixel height (logical geometry height is scaled to fit). */
  height: number;
}

/**
 * Draws the gauge into the canvas: `surface-muted` track (butt caps), value
 * arc (round caps, skipped at ratio ≤ 0) and optional bounds labels. The
 * logical geometry is scaled to the actual canvas box.
 */
export function drawRadialGauge(cx: CanvasRenderingContext2D | any, options: RadialGaugeDrawOptions): void {
  const { variant, size, thickness, ratio, color, trackColor, showBounds, width, height } = options;
  if (!(width > 0) || !(height > 0) || !(size > 0) || !(thickness > 0)) return;
  const g = computeRadialGaugeGeometry(variant, size, thickness, showBounds);
  cx.save();
  cx.scale(width / g.size, height / g.height);
  if (g.variant === "full") {
    cx.beginPath();
    cx.arc(g.center, g.center, g.radius, 0, Math.PI * 2, false);
    cx.strokeStyle = trackColor;
    cx.lineWidth = thickness;
    cx.lineCap = "butt";
    cx.stroke();
    if (ratio > 0) {
      cx.beginPath();
      cx.arc(g.center, g.center, g.radius, g.startAngle, g.startAngle + Math.PI * 2 * ratio, false);
      cx.strokeStyle = color;
      cx.lineWidth = thickness;
      cx.lineCap = "round";
      cx.stroke();
    }
  } else {
    cx.beginPath();
    cx.arc(g.cx, g.cy, g.radius, g.startAngle, g.startAngle + Math.PI, false);
    cx.strokeStyle = trackColor;
    cx.lineWidth = thickness;
    cx.lineCap = "butt";
    cx.stroke();
    if (ratio > 0) {
      cx.beginPath();
      cx.arc(g.cx, g.cy, g.radius, g.startAngle, g.startAngle + Math.PI * ratio, false);
      cx.strokeStyle = color;
      cx.lineWidth = thickness;
      cx.lineCap = "round";
      cx.stroke();
    }
    if (showBounds && options.bounds) {
      const y = g.height - RADIAL_GAUGE_BOUNDS_BASELINE_OFFSET;
      cx.font = RADIAL_GAUGE_BOUNDS_FONT;
      cx.fillStyle = options.bounds.color;
      cx.textAlign = "center";
      cx.textBaseline = "alphabetic";
      cx.fillText(options.bounds.minText, g.cx - g.radius, y);
      cx.fillText(options.bounds.maxText, g.cx + g.radius, y);
    }
  }
  cx.restore();
}

/** Reactive options for `radialGaugeLook`. */
export interface RadialGaugeLookOptions {
  value?: Live<number | undefined>;
  min?: Live<number | undefined>;
  max?: Live<number | undefined>;
  variant?: Live<ToneRadialGaugeVariant | undefined>;
  size?: Live<number | undefined>;
  thickness?: Live<number | undefined>;
  label?: Live<string | undefined>;
  sublabel?: Live<string | undefined>;
  valueFormatter?: Live<((value: number) => string) | undefined>;
  colorVar?: Live<string | undefined>;
  thresholds?: Live<ReadonlyArray<ToneRadialGaugeThreshold> | undefined>;
  showBounds?: Live<boolean | undefined>;
  ariaLabel?: Live<string | undefined>;
  locale?: Live<string | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/**
 * Radial-gauge look: reactive getters for resolved value/geometry/colour/
 * text/copy plus styles for the root box, Canvas, overlay, value, label,
 * sublabel and the Canvas draw callback.
 */
export function radialGaugeLook(options: RadialGaugeLookOptions = {}) {
  const axis = useLookAxis();

  const value = (): number => read(options.value, 0);
  const min = (): number => read(options.min, RADIAL_GAUGE_DEFAULT_MIN);
  const max = (): number => read(options.max, RADIAL_GAUGE_DEFAULT_MAX);
  const variant = (): ToneRadialGaugeVariant =>
    read(options.variant, "semi") === "full" ? "full" : "semi";
  const size = (): number => resolveRadialGaugeSize(read(options.size));
  const thickness = (): number => resolveRadialGaugeThickness(read(options.thickness));
  const showBounds = (): boolean => resolveRadialGaugeShowBounds(variant(), read(options.showBounds));
  const locale = (): string => String(read(options.locale, "en") ?? "en");
  const label = (): string | undefined => read(options.label);
  const sublabel = (): string | undefined => read(options.sublabel);
  const colorVar = (): string => read(options.colorVar) ?? "chart-1";
  const thresholds = (): ReadonlyArray<ToneRadialGaugeThreshold> | undefined =>
    read(options.thresholds);

  const resolved = (): RadialGaugeValue => resolveRadialGaugeValue(value(), min(), max());
  const clamped = (): number => resolved().clamped;
  const ratio = (): number => resolved().ratio;
  const geometry = (): RadialGaugeGeometry =>
    computeRadialGaugeGeometry(variant(), size(), thickness(), showBounds());
  const colorRef = (): string => resolveRadialGaugeColorVar(clamped(), thresholds(), colorVar());
  const color = (): string => resolveRadialGaugeColor(clamped(), thresholds(), colorVar());
  const valueText = (): string =>
    formatRadialGaugeValue(clamped(), read(options.valueFormatter), locale());
  const boundsText = (): { min: string; max: string } => ({
    min: formatRadialGaugeBound(min(), locale()),
    max: formatRadialGaugeBound(max(), locale()),
  });
  const ariaLabel = (): string =>
    resolveRadialGaugeAriaLabel(variant(), read(options.ariaLabel), label(), locale());
  const copy = (): RadialGaugeCopy => resolveRadialGaugeCopy(locale());

  const textSm = () => axis.metrics().text.sm ?? 13;
  const text2xl = () => {
    const m = axis.metrics() as unknown as {
      text?: Record<string, number | undefined>;
      text2xl?: number;
    };
    return m.text?.["2xl"] ?? m.text2xl ?? 25;
  };
  const weights = () => axis.metrics().weights ?? {};
  const weight = (key: "regular" | "medium" | "semibold", fallback: number): TextStyle["fontWeight"] =>
    ((weights() as unknown as Record<string, TextStyle["fontWeight"] | undefined>)[key] ??
      fallback) as TextStyle["fontWeight"];
  const lineHeightSm = (): number => Math.round(textSm() * 1.5);
  const round3 = (n: number): number => Math.round(n * 1000) / 1000;

  const trackColor = (): string => toneColor("tone-bg-muted");

  return {
    axis,
    value,
    min,
    max,
    variant,
    size,
    thickness,
    showBounds,
    locale,
    label,
    sublabel,
    colorVar,
    thresholds,
    resolved,
    clamped,
    ratio,
    geometry,
    colorRef,
    color,
    valueText,
    boundsText,
    ariaLabel,
    copy,
    trackColor,

    /** Draws the gauge scaled to the Canvas size using the current reactive state. */
    draw: (cx: CanvasRenderingContext2D | any, width: number, height: number): void => {
      const g = geometry();
      const show = g.variant === "semi" && g.showBounds;
      drawRadialGauge(cx, {
        variant: g.variant,
        size: g.size,
        thickness: g.thickness,
        ratio: ratio(),
        color: color(),
        trackColor: trackColor(),
        showBounds: show,
        bounds: show
          ? {
              minText: boundsText().min,
              maxText: boundsText().max,
              color: toneColor("tone-ink-faint"),
            }
          : undefined,
        width,
        height,
      });
    },

    rootStyle: (): ViewStyle => {
      const g = geometry();
      if (g.variant === "full") {
        return {
          position: "relative",
          width: g.size,
          height: g.size,
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          ...(read(options.style) ?? {}),
        };
      }
      return {
        position: "relative",
        width: g.size,
        height: g.height,
        flexDirection: "column",
        alignItems: "center",
        flexShrink: 0,
        ...(read(options.style) ?? {}),
      };
    },
    canvasStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      pointerEvents: "none",
    }),
    overlayStyle: (): ViewStyle => {
      const g = geometry();
      if (g.variant === "full") {
        return {
          position: "absolute",
          left: 0,
          top: 0,
          right: 0,
          bottom: RADIAL_GAUGE_FULL_OVERLAY_BOTTOM,
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: RADIAL_GAUGE_OVERLAY_PADDING,
          pointerEvents: "none",
        };
      }
      return {
        position: "absolute",
        left: RADIAL_GAUGE_OVERLAY_PADDING,
        right: RADIAL_GAUGE_OVERLAY_PADDING,
        bottom: g.showBounds
          ? RADIAL_GAUGE_SEMI_VALUE_BOUNDS_BOTTOM
          : RADIAL_GAUGE_SEMI_VALUE_BOTTOM,
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
      };
    },
    valueStyle: (): TextStyle => {
      const font = text2xl();
      return {
        fontSize: font,
        lineHeight: font,
        fontWeight: weight("semibold", 600),
        letterSpacing: round3(-RADIAL_GAUGE_VALUE_TRACKING * font),
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        textAlign: "center",
        numberOfLines: 1,
        pointerEvents: "none",
      };
    },
    labelStyle: (): TextStyle => ({
      marginTop:
        variant() === "full" ? RADIAL_GAUGE_FULL_LABEL_MARGIN : RADIAL_GAUGE_LABEL_MARGIN,
      fontSize: textSm(),
      lineHeight: lineHeightSm(),
      fontWeight: weight("medium", 500),
      color: toneColor("tone-ink-secondary"),
      textAlign: "center",
      maxWidth: "100%",
      numberOfLines: 1,
      pointerEvents: "none",
    }),
    sublabelStyle: (): TextStyle => ({
      marginTop: RADIAL_GAUGE_SUBLABEL_MARGIN,
      fontSize: textSm(),
      lineHeight: lineHeightSm(),
      fontWeight: weight("regular", 400),
      color:
        variant() === "full"
          ? toneColor("tone-ink-faint")
          : toneColor("tone-ink-muted"),
      textAlign: "center",
      maxWidth: "100%",
      numberOfLines: 1,
      pointerEvents: "none",
    }),
    overlayPadding: (): number => RADIAL_GAUGE_OVERLAY_PADDING,
  };
}
