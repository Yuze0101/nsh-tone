/**
 * Donut chart look: geometry, arc computation, Canvas drawing and styles for
 * `ToneDonutChart` (Tone's SVG donut ported to an NSH Canvas with native
 * Text/View overlays for the center readout and legend).
 *
 * Geometry follows Tone: 164pt default size, 18pt default ring thickness,
 * radius `(size − thickness − 6) / 2` (3pt outer inset), a 3pt gap between
 * arcs when there is more than one segment, arcs starting at twelve o'clock
 * going clockwise. Hovering an arc dims the others to 35% and scales the
 * active arc to 1.02; the centre readout swaps to the active segment's value
 * and `"<label> · <pct>%"`. Legend rows show a 10pt colour dot, the label,
 * the formatted value and the rounded percentage. Colours cycle through the
 * shared chart palette (`tone-chart-1..8`).
 */
import { windowSize, type CanvasRenderingContext2D, type TextStyle, type ViewStyle } from "nsh";
import { isChineseLocale } from "./mobile-search-bar";
import {
  defaultChartValueFormatter,
  resolveChartColor,
} from "./chart";
import { focusRing, read, toneColor, useLookAxis, type Live } from "./common";

/** One ring segment: label, raw value and optional colour token/hex override. */
export interface ToneDonutSegment {
  id: string;
  label: string;
  value: number;
  colorVar?: string;
}

/** Ring defaults and visual constants (Tone SVG donut). */
export const DONUT_CHART_DEFAULT_SIZE = 164;
export const DONUT_CHART_DEFAULT_THICKNESS = 18;
export const DONUT_CHART_RADIUS_INSET = 6;
export const DONUT_CHART_GAP = 3;
export const DONUT_CHART_ACTIVE_SCALE = 1.02;
export const DONUT_CHART_DIM_OPACITY = 0.35;
export const DONUT_CHART_MIN_EMPTY_HEIGHT = 140;
export const DONUT_CHART_LEGEND_GAP = 6;
export const DONUT_CHART_LEGEND_DOT = 10;
export const DONUT_CHART_LEGEND_PERCENT_WIDTH = 40;
export const DONUT_CHART_WIDE_BREAKPOINT = 640;
export const DONUT_CHART_CENTER_PADDING = 12;
export const DONUT_CHART_LEGEND_PAD_X = 10;
export const DONUT_CHART_LEGEND_PAD_Y = 6;

/** Resolves the ring size: finite positive value, else 164. */
export function resolveDonutChartSize(size?: number | null): number {
  return typeof size === "number" && Number.isFinite(size) && size > 0
    ? size
    : DONUT_CHART_DEFAULT_SIZE;
}

/** Resolves the ring thickness: finite positive value, else 18. */
export function resolveDonutChartThickness(thickness?: number | null): number {
  return typeof thickness === "number" && Number.isFinite(thickness) && thickness > 0
    ? thickness
    : DONUT_CHART_DEFAULT_THICKNESS;
}

/** Ring geometry derived from size, thickness and segment count. */
export interface DonutChartGeometry {
  size: number;
  thickness: number;
  /** Stroke-centre radius `(size − thickness − 6) / 2`. */
  radius: number;
  circumference: number;
  center: number;
  /** 3pt arc gap when there is more than one segment, else 0. */
  gap: number;
}

/** Computes the ring geometry. */
export function computeDonutChartGeometry(
  size: number,
  thickness: number,
  segmentCount = 0
): DonutChartGeometry {
  const radius = (size - thickness - DONUT_CHART_RADIUS_INSET) / 2;
  return {
    size,
    thickness,
    radius,
    circumference: 2 * Math.PI * Math.max(0, radius),
    center: size / 2,
    gap: segmentCount > 1 ? DONUT_CHART_GAP : 0,
  };
}

/** Sum of finite, non-negative segment values. */
export function computeDonutTotal(segments: ReadonlyArray<ToneDonutSegment>): number {
  let total = 0;
  for (const seg of segments) {
    if (Number.isFinite(seg.value)) total += Math.max(0, seg.value);
  }
  return total;
}

/** Resolved ring arc with its share, drawn length, dash offset and colour. */
export interface DonutChartArc {
  id: string;
  label: string;
  /** Clamped value (finite, ≥ 0). */
  value: number;
  /** `value / total` in 0..1. */
  share: number;
  /** Drawn arc length in points (`raw − gap`, clamped ≥ 0). */
  drawLen: number;
  /** Negative cumulative raw length (SVG stroke-dashoffset convention). */
  offset: number;
  /** Resolved colour (palette cycle or overridden token/hex). */
  color: string;
  rawIndex: number;
}

/**
 * Computes ring arcs in segment order: raw length `share × circumference`,
 * `offset = −cumulative`, `drawLen = max(0, raw − gap)`. Returns `[]` when
 * there are no segments or the total is not positive.
 */
export function computeDonutArcs(
  segments: ReadonlyArray<ToneDonutSegment>,
  circumference: number,
  gap = DONUT_CHART_GAP,
  resolveColor: (index: number, override?: string) => string = resolveChartColor
): DonutChartArc[] {
  const total = computeDonutTotal(segments);
  if (segments.length === 0 || total <= 0) return [];
  const circ = Math.max(0, circumference);
  const arcs: DonutChartArc[] = [];
  let cum = 0;
  segments.forEach((seg, idx) => {
    const val = Number.isFinite(seg.value) ? Math.max(0, seg.value) : 0;
    const share = val / total;
    const raw = share * circ;
    const offset = cum === 0 ? 0 : -cum;
    cum += raw;
    arcs.push({
      id: seg.id,
      label: seg.label,
      value: val,
      share,
      drawLen: Math.max(0, raw - gap),
      offset,
      color: resolveColor(idx, seg.colorVar),
      rawIndex: idx,
    });
  });
  return arcs;
}

/** Rounded share percentage 0..100 (`Math.round(share × 100)`). */
export function donutSharePercent(share: number): number {
  return Math.round((Number.isFinite(share) ? share : 0) * 100);
}

/** Rounded share percentage text, e.g. `"67%"`. */
export function formatDonutPercent(share: number): string {
  return `${donutSharePercent(share)}%`;
}

/** Canvas start/end angles (radians, clockwise from twelve o'clock) for an arc. */
export function donutArcAngles(
  geometry: DonutChartGeometry,
  arc: DonutChartArc
): { start: number; end: number; sweep: number } {
  const circ = geometry.circumference;
  const start = -Math.PI / 2 + (circ > 0 ? (-arc.offset / circ) * Math.PI * 2 : 0);
  const sweep = circ > 0 ? (arc.drawLen / circ) * Math.PI * 2 : 0;
  return { start, end: start + sweep, sweep };
}

/**
 * Pointer hit test: returns the arc id under `(x, y)` in ring-local points
 * (within the stroke band `|dist − radius| ≤ thickness / 2` and inside a
 * drawn arc), else `null`.
 */
export function resolveDonutHoverArc(
  x: number,
  y: number,
  geometry: DonutChartGeometry,
  arcs: ReadonlyArray<DonutChartArc>
): string | null {
  if (arcs.length === 0 || !(geometry.radius > 0) || !(geometry.thickness > 0)) return null;
  const dx = x - geometry.center;
  const dy = y - geometry.center;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (Math.abs(dist - geometry.radius) > geometry.thickness / 2) return null;
  let angle = Math.atan2(dy, dx) + Math.PI / 2;
  if (angle < 0) angle += Math.PI * 2;
  if (angle >= Math.PI * 2) angle -= Math.PI * 2;
  const pos = (angle / (Math.PI * 2)) * geometry.circumference;
  for (const arc of arcs) {
    const start = -arc.offset;
    if (pos >= start && pos <= start + arc.drawLen) return arc.id;
  }
  return null;
}

/** Palette for the canvas ring. */
export interface DonutChartPalette {
  /** Unfilled track circle (`surface-muted`). */
  track: string;
}

export function donutChartPalette(): DonutChartPalette {
  return {
    track: toneColor("tone-bg-muted"),
  };
}

/** Everything `drawDonutChart` needs, pre-resolved and reactive-free. */
export interface DonutChartDrawState {
  geometry: DonutChartGeometry;
  arcs: ReadonlyArray<DonutChartArc>;
  /** Hovered/active arc id, or null. */
  hoverId: string | null;
  palette: DonutChartPalette;
}

/**
 * Draws the donut: the un-capped track circle, then each arc stroked along
 * the ring at its drawn length (`stroke-linecap: butt`, clockwise from
 * twelve o'clock). When an arc is active it is scaled to 1.02× its radius
 * and the other arcs are drawn at 35% opacity.
 */
export function drawDonutChart(cx: CanvasRenderingContext2D | any, state: DonutChartDrawState): void {
  const g = state.geometry;
  if (!(g.size > 0) || !(g.radius > 0)) return;
  cx.save();
  // Track.
  cx.beginPath();
  cx.arc(g.center, g.center, g.radius, 0, Math.PI * 2, false);
  cx.strokeStyle = state.palette.track;
  cx.lineWidth = g.thickness;
  cx.lineCap = "butt";
  cx.stroke();

  for (const arc of state.arcs) {
    const on = state.hoverId === arc.id;
    const { start, end, sweep } = donutArcAngles(g, arc);
    if (!(sweep > 0)) continue;
    cx.globalAlpha = state.hoverId !== null && !on ? DONUT_CHART_DIM_OPACITY : 1;
    const radius = on ? g.radius * DONUT_CHART_ACTIVE_SCALE : g.radius;
    cx.beginPath();
    cx.arc(g.center, g.center, radius, start, end, false);
    cx.strokeStyle = arc.color;
    cx.lineWidth = g.thickness;
    cx.lineCap = "butt";
    cx.stroke();
  }
  cx.globalAlpha = 1;
  cx.restore();
}

/** Resolved copy for the locale (`en` default, `zh*` Chinese). */
export interface DonutChartCopy {
  ariaLabel: string;
  noData: string;
}

export function resolveDonutChartCopy(locale?: string | null): DonutChartCopy {
  return isChineseLocale(locale ?? undefined)
    ? { ariaLabel: "环形占比图", noData: "暂无数据" }
    : { ariaLabel: "Donut breakdown chart", noData: "No data" };
}

/** One legend row model (arc plus active flag and formatted texts). */
export interface DonutChartLegendItem {
  id: string;
  label: string;
  color: string;
  valueText: string;
  percentText: string;
  active: boolean;
}

/** Reactive options for `donutChartLook`. */
export interface DonutChartLookOptions {
  segments?: Live<ReadonlyArray<ToneDonutSegment>>;
  size?: Live<number | undefined>;
  thickness?: Live<number | undefined>;
  centerLabel?: Live<string | undefined>;
  centerValue?: Live<string | number | undefined>;
  valueFormatter?: Live<((value: number) => string) | undefined>;
  showLegend?: Live<boolean | undefined>;
  emptyLabel?: Live<string | undefined>;
  hoverId?: Live<string | null>;
  locale?: Live<string | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/**
 * Donut chart look: reactive option getters for geometry/arcs/total,
 * center/legend texts, readout and all styles (root, ring box, canvas, hit
 * overlay, center readout, legend rows, empty box, live region).
 */
export function donutChartLook(options: DonutChartLookOptions = {}) {
  const axis = useLookAxis();

  const segments = (): ReadonlyArray<ToneDonutSegment> => read(options.segments, []);
  const size = (): number => resolveDonutChartSize(read(options.size));
  const thickness = (): number => resolveDonutChartThickness(read(options.thickness));
  const geometry = (): DonutChartGeometry =>
    computeDonutChartGeometry(size(), thickness(), segments().length);
  const total = (): number => computeDonutTotal(segments());
  const arcs = (): DonutChartArc[] =>
    computeDonutArcs(segments(), geometry().circumference, geometry().gap);
  const isEmpty = (): boolean => segments().length === 0 || total() <= 0;
  const locale = (): string | undefined => read(options.locale);
  const copy = (): DonutChartCopy => resolveDonutChartCopy(locale());
  const valueFormatter = (): ((value: number) => string) =>
    read(options.valueFormatter) ?? defaultChartValueFormatter;
  const valueText = (value: number): string => valueFormatter()(value);

  const hoverId = (): string | null => {
    const id = read(options.hoverId, null);
    if (id === null) return null;
    return arcs().some((a) => a.id === id) ? id : null;
  };
  const activeArc = (): DonutChartArc | null => {
    const id = hoverId();
    if (id === null) return null;
    return arcs().find((a) => a.id === id) ?? null;
  };

  const showLegend = (): boolean => read(options.showLegend, true) !== false;
  const emptyText = (): string => read(options.emptyLabel) ?? copy().noData;
  const centerValueText = (): string => {
    const active = activeArc();
    if (active) return valueText(active.value);
    const custom = read(options.centerValue);
    if (custom !== undefined && custom !== null) return String(custom);
    return valueText(total());
  };
  const centerLabelText = (): string => {
    const active = activeArc();
    if (active) return `${active.label} · ${formatDonutPercent(active.share)}`;
    return read(options.centerLabel, "");
  };
  const readout = (): string => {
    const active = activeArc();
    if (!active) return "";
    return `${active.label} · ${formatDonutPercent(active.share)} ${valueText(active.value)}`;
  };

  const wide = (): boolean => windowSize().width >= DONUT_CHART_WIDE_BREAKPOINT;

  const legendItems = (): DonutChartLegendItem[] => {
    const activeId = hoverId();
    return arcs().map((a) => ({
      id: a.id,
      label: a.label,
      color: a.color,
      valueText: valueText(a.value),
      percentText: formatDonutPercent(a.share),
      active: activeId === a.id,
    }));
  };

  const radii = () => axis.metrics().radii;
  const textSm = () => axis.metrics().text.sm ?? 13;
  const textXl = () => axis.metrics().text.xl ?? 20;
  const weights = () => axis.metrics().weights;

  return {
    axis,
    segments,
    size,
    thickness,
    geometry,
    total,
    arcs,
    isEmpty,
    copy,
    valueText,
    hoverId,
    activeArc,
    showLegend,
    emptyText,
    centerValueText,
    centerLabelText,
    readout,
    legendItems,
    wide,
    palette: donutChartPalette,

    draw: (cx: CanvasRenderingContext2D | any, canvasWidth: number, canvasHeight: number): void => {
      const g = geometry();
      if (!(canvasWidth > 0) || !(canvasHeight > 0) || !(g.size > 0)) return;
      cx.save();
      cx.scale(canvasWidth / g.size, canvasHeight / g.size);
      drawDonutChart(cx, {
        geometry: g,
        arcs: arcs(),
        hoverId: hoverId(),
        palette: donutChartPalette(),
      });
      cx.restore();
    },

    rootStyle: (): ViewStyle => ({
      width: "100%",
      flexDirection: wide() ? "row" : "column",
      alignItems: "center",
      gap: 20,
      ...(read(options.style) ?? {}),
    }),
    ringStyle: (): ViewStyle => ({
      position: "relative",
      width: size(),
      height: size(),
      flexShrink: 0,
    }),
    canvasStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      pointerEvents: "none",
    }),
    hitStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      cursor: "pointer",
    }),
    centerStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: DONUT_CHART_CENTER_PADDING,
      pointerEvents: "none",
    }),
    centerValueStyle: (): TextStyle => {
      const font = textXl();
      return {
        fontSize: font,
        fontWeight: weights().semibold ?? 600,
        lineHeight: Math.round(font * 1.2),
        letterSpacing: Math.round(-0.02 * font * 1000) / 1000,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        textAlign: "center",
        numberOfLines: 1,
        pointerEvents: "none",
      };
    },
    centerLabelStyle: (): TextStyle => {
      const font = textSm();
      return {
        marginTop: 2,
        fontSize: font,
        fontWeight: weights().regular ?? 400,
        lineHeight: Math.round(font * 1.4),
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
        numberOfLines: 1,
        pointerEvents: "none",
      };
    },
    legendStyle: (): ViewStyle => ({
      width: wide() ? undefined : "100%",
      minWidth: 0,
      flexGrow: wide() ? 1 : 0,
      flexShrink: 1,
      flexDirection: "column",
      gap: DONUT_CHART_LEGEND_GAP,
    }),
    legendItemStyle: (active: boolean): ViewStyle => ({
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      paddingHorizontal: DONUT_CHART_LEGEND_PAD_X,
      paddingVertical: DONUT_CHART_LEGEND_PAD_Y,
      borderRadius: radii().md,
      backgroundColor: active ? toneColor("tone-bg-hover") : "transparent",
      cursor: "pointer",
      userSelect: "none",
    }),
    legendLeftStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      minWidth: 0,
      flexShrink: 1,
    }),
    legendDotStyle: (color: string): ViewStyle => ({
      width: DONUT_CHART_LEGEND_DOT,
      height: DONUT_CHART_LEGEND_DOT,
      borderRadius: DONUT_CHART_LEGEND_DOT / 2,
      backgroundColor: color,
      flexShrink: 0,
    }),
    legendLabelStyle: (): TextStyle => {
      const font = textSm();
      return {
        fontSize: font,
        fontWeight: weights().medium ?? 500,
        lineHeight: Math.round(font * 1.5),
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    legendRightStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      flexShrink: 0,
    }),
    legendValueStyle: (): TextStyle => {
      const font = textSm();
      return {
        fontSize: font,
        fontWeight: weights().semibold ?? 600,
        lineHeight: Math.round(font * 1.5),
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
      };
    },
    legendPercentStyle: (): TextStyle => {
      const font = textSm();
      return {
        width: DONUT_CHART_LEGEND_PERCENT_WIDTH,
        fontSize: font,
        fontWeight: weights().regular ?? 400,
        lineHeight: Math.round(font * 1.5),
        color: toneColor("tone-ink-faint"),
        fontVariant: ["tabular-nums"],
        textAlign: "right",
        numberOfLines: 1,
      };
    },
    focusVisibleStyle: (): ViewStyle => ({
      boxShadow: focusRing(),
      borderRadius: radii().md,
    }),
    liveStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: 1,
      height: 1,
      overflow: "hidden",
    }),
    liveTextStyle: (): TextStyle => ({ numberOfLines: 1 }),
    emptyStyle: (): ViewStyle => ({
      width: "100%",
      minHeight: Math.min(size(), DONUT_CHART_MIN_EMPTY_HEIGHT),
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radii().lg,
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-subtle"),
    }),
    emptyTextStyle: (): TextStyle => {
      const font = textSm();
      return {
        fontSize: font,
        lineHeight: Math.round(font * 1.5),
        color: toneColor("tone-ink-muted"),
      };
    },
  };
}
