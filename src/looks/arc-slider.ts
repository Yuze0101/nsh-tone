/**
 * Arc slider look: Tone's `ToneArcSlider` — a tactile curved arc slider with
 * outer radial precision ticks, pointer drag and WAI-ARIA keyboard/AT control,
 * drawn on an NSH `Canvas` in a 240 × 68 viewBox (`ARC_SLIDER_VIEWBOX_WIDTH`
 * / `HEIGHT`).
 *
 * Geometry: both arcs are circles of radius 148pt centred at x 120; the
 * bottom (default) "smile" centre sits at y -102 (from y 46) with a 76°
 * sweep from 128° to 52°, and the top "horizon arch" centre at y 170 (from
 * y 22) with a sweep from -128° to -52°. Ticks sit at radius + 9 → + 15
 * (major) / + 12.5 (minor) along the sweep, every 5th + both ends major;
 * active ticks read `tone-text-faint` at 72% alpha, inactive ticks
 * `tone-border-strong` at 42% alpha. The full track is `tone-switch-track`
 * (or `tone-danger` when invalid); the active track is `tone-primary`,
 * `tone-control-accent`, or a warm linear gradient over `tone-spectrum-warm`
 * (38% → 68% → 96% alpha). The 18pt thumb is `tone-control-thumb` with a
 * 1pt `tone-control-thumb-border` and `shadowXs`; while dragged it turns
 * translucent (`tone-bg-surface` / elevated 78%, `tone-border-control` /
 * `tone-border-hover`, `shadowSm`, 2pt backdrop blur on platforms that draw
 * backdrops; elsewhere the lens stays solid thumb paper with the drag border).
 * The drag tooltip is a
 * floating glass chip (`glassSurfaceLook("floating")`, 6pt corners, 8 / 2pt
 * padding, 13pt / 600 tabular ink) entering on the tactile 500/30/0.8 spring
 * (scale 0.84, 4pt rise) and exiting over 110ms; reduced motion fades 120ms
 * and instant cuts. Pure helpers cover snapping, geometry, point → value
 * mapping and tick generation.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { toneBackdropFilter } from "../finishes";
import { TONE_DURATIONS } from "../motion";
import {
  alphaOf,
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { isChineseLocale } from "./mobile-search-bar";
import { glassBackdropSupported } from "./glass";
import { glassSurfaceLook } from "./surface";

export type ToneArcSliderArc = "bottom" | "top";
export type ToneArcSliderTone = "primary" | "accent" | "warm";

export interface ArcSliderLookOptions {
  arc?: Live<ToneArcSliderArc | undefined>;
  tone?: Live<ToneArcSliderTone | undefined>;
  ticks?: Live<number | undefined>;
  width?: Live<number | undefined>;
  strokeWidth?: Live<number | undefined>;
  disabled?: Live<boolean | undefined>;
  readOnly?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  /** Extra style merged over the outer row wrapper. */
  style?: Live<ViewStyle | undefined>;
}

/** Shared arc geometry, in viewBox units. */
export interface ArcSliderPoint {
  x: number;
  y: number;
  angleDeg: number;
  tangentDeg: number;
}

export interface ArcSliderTick {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  major: boolean;
  active: boolean;
}

/** ViewBox dimensions (Tone's `VB_W` / `VB_H`). */
export const ARC_SLIDER_VIEWBOX_WIDTH = 240;
export const ARC_SLIDER_VIEWBOX_HEIGHT = 68;
/** Centre x of both arcs. */
export const ARC_SLIDER_CENTER_X = 120;
/** Arc radius in viewBox units (the visible radius: a wide shallow arc). */
export const ARC_SLIDER_RADIUS = 148;
/** Half and full sweep of the arc in degrees (38° / 76°). */
export const ARC_SLIDER_HALF_SWEEP_DEG = 38;
export const ARC_SLIDER_FULL_SWEEP_DEG = 76;
/** Bottom (smile) circle centre y: 46 - 148. */
export const ARC_SLIDER_BOTTOM_CENTER_Y = 46 - ARC_SLIDER_RADIUS;
/** Top (horizon arch) circle centre y: 22 + 148. */
export const ARC_SLIDER_TOP_CENTER_Y = 22 + ARC_SLIDER_RADIUS;
/** Defaults matching Tone. */
export const ARC_SLIDER_DEFAULT_WIDTH = 240;
export const ARC_SLIDER_DEFAULT_STROKE_WIDTH = 5.5;
export const ARC_SLIDER_DEFAULT_TICKS = 21;
/** Thumb diameter in points. */
export const ARC_SLIDER_THUMB_SIZE = 18;
/** Tick radii offsets from the arc radius, line widths and active opacity. */
export const ARC_SLIDER_TICK_INNER_OFFSET = 9;
export const ARC_SLIDER_TICK_MAJOR_OUTER_OFFSET = 15;
export const ARC_SLIDER_TICK_MINOR_OUTER_OFFSET = 12.5;
export const ARC_SLIDER_TICK_MAJOR_WIDTH = 1.15;
export const ARC_SLIDER_TICK_MINOR_WIDTH = 0.9;
export const ARC_SLIDER_TICK_MAJOR_ALPHA = 0.72;
export const ARC_SLIDER_TICK_MINOR_ALPHA = 0.42;
/** Every Nth tick (plus both ends) is major. */
export const ARC_SLIDER_MAJOR_TICK_EVERY = 5;
/** A track pointer ratio above this paints the active arc. */
export const ARC_SLIDER_ACTIVE_MIN_RATIO = 0.005;
/** Endpoint icon spacing / alignment. */
export const ARC_SLIDER_ICON_GAP = 8;
export const ARC_SLIDER_ICON_PADDING = 4;
export const ARC_SLIDER_ICON_SIZE = 14;
/** Drag tooltip travel, scale, offset and timing. */
export const ARC_SLIDER_TOOLTIP_OFFSET = 14;
export const ARC_SLIDER_TOOLTIP_ENTER_SCALE = 0.84;
export const ARC_SLIDER_TOOLTIP_ENTER_Y = 4;
export const ARC_SLIDER_TOOLTIP_EXIT_SCALE = 0.88;
export const ARC_SLIDER_TOOLTIP_EXIT_Y = 3;
export const ARC_SLIDER_TOOLTIP_EXIT_MS = TONE_DURATIONS.micro ?? 110;
export const ARC_SLIDER_TOOLTIP_REDUCED_MS = 120;
/** Tactile spring (500/30/0.8) for the tooltip entrance. */
export const ARC_SLIDER_TACTILE_SPRING = { stiffness: 500, damping: 30, mass: 0.8 } as const;
/** Warm gradient stops (offset, alpha) over `tone-spectrum-warm`. */
export const ARC_SLIDER_WARM_STOPS: ReadonlyArray<{ offset: number; alpha: number }> = [
  { offset: 0, alpha: 0.38 },
  { offset: 0.65, alpha: 0.68 },
  { offset: 1, alpha: 0.96 },
];

/** Degrees → radians. */
export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Snaps `raw` to `step` within `min..max`, clamping and rounding to the
 * decimal places of the step (a non-positive step falls back to 1). Mirrors
 * Tone's `snapToStep`.
 */
export function snapArcSliderValue(raw: number, min: number, max: number, step: number): number {
  const safeStep = step > 0 ? step : 1;
  const clamped = Math.min(max, Math.max(min, raw));
  const steps = Math.round((clamped - min) / safeStep);
  const snapped = min + steps * safeStep;
  const decimals = (safeStep.toString().split(".")[1] ?? "").length;
  return Number(Math.min(max, Math.max(min, snapped)).toFixed(decimals));
}

/** Arc orientation: only `"top"` is the horizon arch; anything else is `"bottom"`. */
export function resolveArcSliderArc(arc?: string): ToneArcSliderArc {
  return arc === "top" ? "top" : "bottom";
}

/** Active stroke tone: `"accent"` / `"warm"`, otherwise monochrome `"primary"`. */
export function resolveArcSliderTone(tone?: string): ToneArcSliderTone {
  return tone === "accent" || tone === "warm" ? tone : "primary";
}

/** Default accessible name: Chinese for `zh*` locales, otherwise `"Arc slider"`. */
export function resolveArcSliderDefaultLabel(locale?: string): string {
  return isChineseLocale(locale) ? "弧形滑块" : "Arc slider";
}

/**
 * Point on the arc at ratio `t` (0 = min end, 1 = max end): coordinates,
 * polar angle and tangent angle in degrees, matching Tone's `pointOnArc`.
 */
export function arcSliderPointOnArc(
  t: number,
  arc?: string,
  radius: number = ARC_SLIDER_RADIUS
): ArcSliderPoint {
  const mode = resolveArcSliderArc(arc);
  const cy = mode === "bottom" ? ARC_SLIDER_BOTTOM_CENTER_Y : ARC_SLIDER_TOP_CENTER_Y;
  const angleDeg =
    mode === "bottom"
      ? 90 + ARC_SLIDER_HALF_SWEEP_DEG - t * ARC_SLIDER_FULL_SWEEP_DEG
      : -90 - ARC_SLIDER_HALF_SWEEP_DEG + t * ARC_SLIDER_FULL_SWEEP_DEG;
  const rad = degToRad(angleDeg);
  const x = ARC_SLIDER_CENTER_X + radius * Math.cos(rad);
  const y = cy + radius * Math.sin(rad);
  const tangentDeg = mode === "bottom" ? angleDeg - 90 : angleDeg + 90;
  return { x, y, angleDeg, tangentDeg };
}

/**
 * Maps a point in viewBox units to the clamped arc ratio `0..1`: points on
 * the wrong side of the circle's centre saturate to the nearest end, others
 * project through the centre angle onto the 76° sweep.
 */
export function arcSliderPointToRatio(vx: number, vy: number, arc?: string): number {
  const mode = resolveArcSliderArc(arc);
  const cy = mode === "bottom" ? ARC_SLIDER_BOTTOM_CENTER_Y : ARC_SLIDER_TOP_CENTER_Y;
  const dx = vx - ARC_SLIDER_CENTER_X;
  const dy = vy - cy;
  let t: number;
  if (mode === "bottom") {
    if (dy <= 0) {
      t = dx < 0 ? 0 : 1;
    } else {
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      t = (90 + ARC_SLIDER_HALF_SWEEP_DEG - angleDeg) / ARC_SLIDER_FULL_SWEEP_DEG;
    }
  } else if (dy >= 0) {
    t = dx < 0 ? 0 : 1;
  } else {
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    t = (angleDeg - (-90 - ARC_SLIDER_HALF_SWEEP_DEG)) / ARC_SLIDER_FULL_SWEEP_DEG;
  }
  return Math.min(1, Math.max(0, t));
}

/**
 * Value for a point in viewBox units: clamps the projected ratio, scales it
 * across `min..max` (100 when `max <= min`) and snaps to `step`.
 */
export function arcSliderValueFromPoint(
  vx: number,
  vy: number,
  arc: string | undefined,
  min: number,
  max: number,
  step: number
): number {
  const span = max > min ? max - min : 100;
  const t = arcSliderPointToRatio(vx, vy, arc);
  return snapArcSliderValue(min + t * span, min, max, step);
}

/**
 * Outer radial tick marks for `ticks` count at `ratio`: `{x1,y1,x2,y2,major,
 * active}` in viewBox units; fewer than 2 ticks yields none, every fifth
 * and both endpoints are major, and ticks up to `ratio` + 0.005 are active.
 */
export function arcSliderTicks(arc: string | undefined, ratio: number, ticks: number): ArcSliderTick[] {
  if (ticks <= 1) return [];
  const mode = resolveArcSliderArc(arc);
  const out: ArcSliderTick[] = [];
  for (let i = 0; i < ticks; i++) {
    const t = i / (ticks - 1);
    const major = i === 0 || i === ticks - 1 || i % ARC_SLIDER_MAJOR_TICK_EVERY === 0;
    const inner = arcSliderPointOnArc(t, mode, ARC_SLIDER_RADIUS + ARC_SLIDER_TICK_INNER_OFFSET);
    const outer = arcSliderPointOnArc(
      t,
      mode,
      ARC_SLIDER_RADIUS + (major ? ARC_SLIDER_TICK_MAJOR_OUTER_OFFSET : ARC_SLIDER_TICK_MINOR_OUTER_OFFSET)
    );
    out.push({
      x1: inner.x,
      y1: inner.y,
      x2: outer.x,
      y2: outer.y,
      major,
      active: t <= ratio + ARC_SLIDER_ACTIVE_MIN_RATIO,
    });
  }
  return out;
}

/** Resolved canvas palette for the current theme/tokens (reactive when read in a draw). */
export interface ArcSliderPalette {
  tickActive: string;
  tickInactive: string;
  track: string;
  activePrimary: string;
  activeAccent: string;
  warm: string;
  thumbFill: string;
  thumbBorder: string;
  dragFill: string;
  dragBorder: string;
  /** Drag-lens backdrop filter; omitted where the platform draws no backdrop (solid lens instead). */
  dragBackdrop?: string;
}

/**
 * Arc slider look: geometry resolution, canvas palette, thumb/tooltip/icon
 * styles and focus/root styles.
 */
export function arcSliderLook(options: ArcSliderLookOptions = {}) {
  const axis = useLookAxis();
  const arc = () => resolveArcSliderArc(read(options.arc));
  const tone = () => resolveArcSliderTone(read(options.tone));
  const ticks = () => {
    const v = read(options.ticks, ARC_SLIDER_DEFAULT_TICKS);
    return Number.isFinite(v) ? v : ARC_SLIDER_DEFAULT_TICKS;
  };
  const width = () => {
    const v = read(options.width, ARC_SLIDER_DEFAULT_WIDTH);
    return Number.isFinite(v) && v > 0 ? v : ARC_SLIDER_DEFAULT_WIDTH;
  };
  const strokeWidth = () => {
    const v = read(options.strokeWidth, ARC_SLIDER_DEFAULT_STROKE_WIDTH);
    return Number.isFinite(v) && v > 0 ? v : ARC_SLIDER_DEFAULT_STROKE_WIDTH;
  };
  const disabled = () => !!read(options.disabled);
  const readOnly = () => !!read(options.readOnly);
  const invalid = () => !!read(options.invalid);

  const palette = (): ArcSliderPalette => {
    const finishes = toneFinishes();
    const dark = finishes.polarity === "dark";
    const backdropSupported = glassBackdropSupported();
    return {
      tickActive: alphaOf(toneColor("tone-ink-faint"), ARC_SLIDER_TICK_MAJOR_ALPHA),
      tickInactive: alphaOf(toneColor("tone-border-strong"), ARC_SLIDER_TICK_MINOR_ALPHA),
      track: invalid() ? toneColor("tone-danger") : toneColor("tone-switch-track"),
      activePrimary: toneColor("tone-primary"),
      activeAccent: toneColor("tone-control-accent"),
      warm: toneColor("tone-spectrum-warm"),
      thumbFill: toneColor("tone-control-thumb"),
      thumbBorder: toneColor("tone-control-thumb-border"),
      // Tactile press lens: translucent 78% fill + 2pt backdrop blur where backdrops
      // draw; solid thumb paper with the drag border where they do not (Tone's
      // `[data-tone-surface="solid"]` rule: no bare translucency without a blur).
      dragFill: backdropSupported
        ? alphaOf(toneColor(dark ? "tone-bg-elevated" : "tone-bg-surface"), 0.78)
        : toneColor("tone-control-thumb"),
      dragBorder: toneColor(dark ? "tone-border-hover" : "tone-border-control"),
      ...(backdropSupported ? { dragBackdrop: toneBackdropFilter(2, dark ? 135 : 140) } : {}),
    };
  };

  return {
    axis,
    arc,
    tone,
    ticks,
    width,
    strokeWidth,
    disabled,
    readOnly,
    invalid,
    /** Outer row holding optional endpoint icons and the slider. */
    wrapperStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: ARC_SLIDER_ICON_GAP,
      maxWidth: "100%",
      userSelect: "none",
      ...(read(options.style) ?? {}),
    }),
    /** Interactive slider box: fixed width, 240:68 aspect ratio, rounded focus target. */
    rootStyle: (): ViewStyle => ({
      position: "relative",
      width: width(),
      maxWidth: "100%",
      aspectRatio: `${ARC_SLIDER_VIEWBOX_WIDTH} / ${ARC_SLIDER_VIEWBOX_HEIGHT}`,
      borderRadius: axis.metrics().radii.xl,
      cursor: disabled() ? "not-allowed" : "pointer",
      opacity: disabled() ? 0.45 : 1,
    }),
    focusVisibleStyle: (): ViewStyle => ({ boxShadow: focusRing() }),
    /** Endpoint icon column aligned with the arc's min/max end. */
    iconWrapStyle: (): ViewStyle => ({
      flexShrink: 0,
      alignItems: arc() === "bottom" ? "flex-start" : "flex-end",
      paddingTop: arc() === "bottom" ? ARC_SLIDER_ICON_PADDING : 0,
      paddingBottom: arc() === "top" ? ARC_SLIDER_ICON_PADDING : 0,
    }),
    iconTint: (): string => toneColor("tone-ink-muted"),
    canvasStyle: (): ViewStyle => ({ width: "100%", height: "100%", pointerEvents: "none" }),
    palette,
    /** 18pt thumb positioned on the arc point via percentages. */
    thumbStyle: (point: { x: number; y: number }, dragging: boolean): ViewStyle => ({
      position: "absolute",
      left: `${(point.x / ARC_SLIDER_VIEWBOX_WIDTH) * 100}%`,
      top: `${(point.y / ARC_SLIDER_VIEWBOX_HEIGHT) * 100}%`,
      width: ARC_SLIDER_THUMB_SIZE,
      height: ARC_SLIDER_THUMB_SIZE,
      borderRadius: ARC_SLIDER_THUMB_SIZE / 2,
      borderWidth: 1,
      borderColor: dragging ? palette().dragBorder : palette().thumbBorder,
      backgroundColor: dragging ? palette().dragFill : palette().thumbFill,
      boxShadow: dragging ? toneFinishes().elevation.shadowSm : toneFinishes().elevation.shadowXs,
      ...(dragging && palette().dragBackdrop ? { backdropFilter: palette().dragBackdrop } : {}),
      transform: "translate(-50%, -50%)",
      pointerEvents: "none",
      ...transitionStyle(axis, "background-color, border-color, box-shadow", { durationMs: 160 }),
    }),
    /** Zero-size anchor at the thumb point for the drag tooltip. */
    tooltipAnchorStyle: (point: { x: number; y: number }): ViewStyle => ({
      position: "absolute",
      left: `${(point.x / ARC_SLIDER_VIEWBOX_WIDTH) * 100}%`,
      top: `${(point.y / ARC_SLIDER_VIEWBOX_HEIGHT) * 100}%`,
      width: 0,
      height: 0,
      pointerEvents: "none",
    }),
    /** Frame centring the chip above the anchor (14pt offset). */
    tooltipFrameStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      bottom: ARC_SLIDER_TOOLTIP_OFFSET,
      transform: "translateX(-50%)",
      pointerEvents: "none",
    }),
    /** Floating glass chip surface. */
    tooltipStyle: (): ViewStyle => ({
      ...glassSurfaceLook("floating"),
      borderWidth: 1,
      borderRadius: axis.metrics().radii.sm,
      paddingHorizontal: 8,
      paddingVertical: 2,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    }),
    tooltipTextStyle: (): TextStyle => ({
      fontSize: axis.metrics().text.sm,
      fontWeight: 600,
      color: toneColor("tone-ink"),
      fontVariant: ["tabular-nums"],
      lineHeight: axis.metrics().text.sm * 1.5,
      numberOfLines: 1,
    }),
    /** Draw the ticks, track, active arc and warm gradient on the Canvas. */
    draw: (
      cx: any,
      widthPx: number,
      heightPx: number,
      ratio: number
    ) => {
      if (!(widthPx > 0) || !(heightPx > 0)) return;
      const mode = arc();
      const selectedTone = tone();
      const trackWidth = strokeWidth();
      const paletteNow = palette();
      const tickList = arcSliderTicks(mode, ratio, ticks());
      const scaleX = widthPx / ARC_SLIDER_VIEWBOX_WIDTH;
      const scaleY = heightPx / ARC_SLIDER_VIEWBOX_HEIGHT;
      const cy = mode === "bottom" ? ARC_SLIDER_BOTTOM_CENTER_Y : ARC_SLIDER_TOP_CENTER_Y;
      const startDeg = mode === "bottom" ? 90 + ARC_SLIDER_HALF_SWEEP_DEG : -90 - ARC_SLIDER_HALF_SWEEP_DEG;
      const endDeg =
        mode === "bottom"
          ? 90 + ARC_SLIDER_HALF_SWEEP_DEG - ARC_SLIDER_FULL_SWEEP_DEG
          : -90 - ARC_SLIDER_HALF_SWEEP_DEG + ARC_SLIDER_FULL_SWEEP_DEG;
      const anticlockwise = mode === "bottom";
      cx.save();
      cx.scale(scaleX, scaleY);
      cx.lineCap = "round";
      for (const tk of tickList) {
        cx.beginPath();
        cx.moveTo(tk.x1, tk.y1);
        cx.lineTo(tk.x2, tk.y2);
        cx.strokeStyle = tk.active ? paletteNow.tickActive : paletteNow.tickInactive;
        cx.lineWidth = tk.major ? ARC_SLIDER_TICK_MAJOR_WIDTH : ARC_SLIDER_TICK_MINOR_WIDTH;
        cx.stroke();
      }
      cx.beginPath();
      cx.arc(
        ARC_SLIDER_CENTER_X,
        cy,
        ARC_SLIDER_RADIUS,
        degToRad(startDeg),
        degToRad(endDeg),
        anticlockwise
      );
      cx.strokeStyle = paletteNow.track;
      cx.lineWidth = trackWidth;
      cx.lineCap = "round";
      cx.stroke();
      if (ratio > ARC_SLIDER_ACTIVE_MIN_RATIO) {
        const activeEnd = anticlockwise
          ? startDeg - ratio * ARC_SLIDER_FULL_SWEEP_DEG
          : startDeg + ratio * ARC_SLIDER_FULL_SWEEP_DEG;
        cx.beginPath();
        cx.arc(
          ARC_SLIDER_CENTER_X,
          cy,
          ARC_SLIDER_RADIUS,
          degToRad(startDeg),
          degToRad(activeEnd),
          anticlockwise
        );
        if (selectedTone === "warm") {
          const gradient = cx.createLinearGradient(0, 0, ARC_SLIDER_VIEWBOX_WIDTH, 0);
          for (const stop of ARC_SLIDER_WARM_STOPS) {
            gradient.addColorStop(stop.offset, alphaOf(paletteNow.warm, stop.alpha));
          }
          cx.strokeStyle = gradient;
        } else {
          cx.strokeStyle =
            selectedTone === "accent" ? paletteNow.activeAccent : paletteNow.activePrimary;
        }
        cx.lineWidth = trackWidth;
        cx.lineCap = "round";
        cx.stroke();
      }
      cx.restore();
    },
  };
}
