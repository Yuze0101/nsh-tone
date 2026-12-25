/**
 * Line/area chart look: layout geometry, Canvas drawing and styles for
 * `ToneLineAreaChart` (Tone's SVG + d3 chart ported to an NSH Canvas with
 * native Text/View overlays for ticks, labels, legend, tooltip and the live
 * region).
 *
 * Geometry (224pt default height; 48/14/16/28 padding; 80pt minimum plot;
 * 14% / 24%→4% area gradients; 2 / 1.75pt strokes; 8.5pt halo + 4.25pt hover
 * dots; single-point 4pt marker) matches Tone's chart module. Every colour
 * comes from theme tokens: series cycle `tone-chart-1..8`, grid
 * `tone-border-subtle`, zero/crosshair `tone-border-strong`, band
 * `tone-warning`, tooltip glass floating over `tone-border`.
 */
import {
  Path2D,
  type CanvasRenderingContext2D,
  type TextStyle,
  type ViewStyle,
} from "nsh";
import {
  CHART_AREA_ALPHA,
  CHART_BAND_ALPHA,
  CHART_DEFAULT_HEIGHT,
  CHART_HOVER_DOT_RADIUS,
  CHART_HOVER_HALO_ALPHA,
  CHART_HOVER_HALO_RADIUS,
  CHART_MIN_PLOT,
  CHART_PAD_BOTTOM,
  CHART_PAD_LEFT,
  CHART_PAD_RIGHT,
  CHART_PAD_TOP,
  CHART_SINGLE_POINT_RADIUS,
  CHART_STACKED_AREA_ALPHA,
  CHART_STACKED_AREA_BOTTOM_ALPHA,
  buildChartBaselineAreaPath,
  buildChartCurvePath,
  buildChartReadout,
  buildChartStackAreaPath,
  chartLabelStep,
  chartTooltipMetrics,
  chartXLabelAlign,
  chartXLabelVisible,
  computeChartDomain,
  computeChartStackBounds,
  defaultChartValueFormatter,
  formatDefaultChartYTick,
  resolveChartColor,
  resolveChartCurve,
  resolveChartCopy,
  toggleChartSeriesVisibility,
  type ChartPoint,
  type ChartStackBounds,
  type ToneChartCopy,
  type ToneChartCurve,
  type ToneChartReferenceLine,
  type ToneChartSeries,
  type ToneChartThresholdBand,
} from "./chart";
import {
  alphaOf,
  focusRing,
  read,
  toneColor,
  useLookAxis,
  type Live,
} from "./common";
import { glassSurfaceLook } from "./surface";

/** Axis tick / label font size (Tone SVG `fontSize="12"`). */
export const LINE_AREA_CHART_TICK_FONT_SIZE = 12;
/** X-axis label box width (for start/center/end anchoring). */
export const LINE_AREA_CHART_LABEL_WIDTH = 64;
/** Floating tooltip horizontal/vertical padding (Tone `p-2.5`). */
export const LINE_AREA_CHART_TIP_PADDING = 10;
/** Legend dot diameter (Tone `h-2 w-2`). */
export const LINE_AREA_CHART_LEGEND_DOT = 8;
/** Hidden legend item opacity. */
export const LINE_AREA_CHART_HIDDEN_OPACITY = 0.42;
/** Tooltip series dot diameter (Tone `h-1.5 w-1.5`). */
export const LINE_AREA_CHART_TOOLTIP_DOT = 6;

export interface LineAreaChartLayout {
  width: number;
  height: number;
  padLeft: number;
  padTop: number;
  padRight: number;
  padBottom: number;
  plotW: number;
  plotH: number;
  /** Number of labels. */
  count: number;
  /** X position per label (single label centres in the plot). */
  xs: number[];
  minVal: number;
  maxVal: number;
  span: number;
  ticks: number[];
  tickYs: number[];
  /** Stacked cumulative bounds per visible series (null when not stacked). */
  stackedBounds: ChartStackBounds[] | null;
  /** X-label thinning step. */
  labelStep: number;
}

export interface LineAreaChartLayoutInput {
  width: number;
  height: number;
  labels: ReadonlyArray<string>;
  /** Visible series in draw order. */
  visible: ReadonlyArray<ToneChartSeries>;
  stacked?: boolean;
  referenceLines?: ReadonlyArray<ToneChartReferenceLine>;
  thresholdBands?: ReadonlyArray<ToneChartThresholdBand>;
}

/** Y in chart coordinates for a value (NaN for non-finite values). */
export function lineAreaChartY(layout: LineAreaChartLayout, value: number): number {
  if (!Number.isFinite(value)) return Number.NaN;
  return layout.padTop + (1 - (value - layout.minVal) / layout.span) * layout.plotH;
}

/** Pure layout geometry: padding, plot box, X positions, nice Y domain/ticks and stacked bounds. */
export function computeLineAreaChartLayout(input: LineAreaChartLayoutInput): LineAreaChartLayout {
  const width = Number.isFinite(input.width) && input.width > 0 ? input.width : 440;
  const height = Number.isFinite(input.height) && input.height > 0 ? input.height : CHART_DEFAULT_HEIGHT;
  const count = input.labels.length;
  const padLeft = CHART_PAD_LEFT;
  const padTop = CHART_PAD_TOP;
  const padRight = CHART_PAD_RIGHT;
  const padBottom = CHART_PAD_BOTTOM;
  const plotW = Math.max(CHART_MIN_PLOT, width - padLeft - padRight);
  const plotH = Math.max(CHART_MIN_PLOT, height - padTop - padBottom);
  const domain = computeChartDomain({
    labelCount: count,
    visible: input.visible,
    stacked: input.stacked,
    referenceLines: input.referenceLines,
    thresholdBands: input.thresholdBands,
  });
  const xs: number[] =
    count <= 0
      ? []
      : count === 1
        ? [padLeft + plotW / 2]
        : Array.from({ length: count }, (_, i) => padLeft + (i / (count - 1)) * plotW);
  const tickYs = domain.ticks.map((v) => padTop + (1 - (v - domain.min) / domain.span) * plotH);
  return {
    width,
    height,
    padLeft,
    padTop,
    padRight,
    padBottom,
    plotW,
    plotH,
    count,
    xs,
    minVal: domain.min,
    maxVal: domain.max,
    span: domain.span,
    ticks: domain.ticks,
    tickYs,
    stackedBounds: input.stacked ? computeChartStackBounds(input.visible, count) : null,
    labelStep: chartLabelStep(count, plotW),
  };
}

/** X for the i-th data point (falls back to the chart scale when data outruns labels). */
export function lineAreaChartX(layout: LineAreaChartLayout, index: number): number {
  const x = layout.xs[index];
  if (x !== undefined) return x;
  if (layout.count <= 1) return layout.padLeft + layout.plotW / 2;
  return layout.padLeft + (index / (layout.count - 1)) * layout.plotW;
}

/** Canvas palette resolved from theme tokens for the current appearance. */
export interface LineAreaChartPalette {
  gridLine: string;
  zeroLine: string;
  crosshair: string;
  surface: string;
  band: string;
  referenceLine: string;
}

/** Resolved palette (reactive when called inside a draw). */
export function lineAreaChartPalette(): LineAreaChartPalette {
  return {
    gridLine: toneColor("tone-border-subtle"),
    zeroLine: toneColor("tone-border-strong"),
    crosshair: toneColor("tone-border-strong"),
    surface: toneColor("tone-bg-surface"),
    band: toneColor("tone-warning"),
    referenceLine: toneColor("tone-border-strong"),
  };
}

/** Everything `drawLineAreaChart` needs, pre-resolved and reactive-free. */
export interface LineAreaChartDrawState {
  layout: LineAreaChartLayout;
  /** All series in original order (raw indices match `colors`). */
  series: ReadonlyArray<ToneChartSeries>;
  /** Resolved colour per raw series index. */
  colors: ReadonlyArray<string>;
  visibleIds: ReadonlySet<string>;
  stacked: boolean;
  curve: ToneChartCurve;
  showGrid: boolean;
  hoverIdx: number | null;
  referenceLines?: ReadonlyArray<ToneChartReferenceLine>;
  thresholdBands?: ReadonlyArray<ToneChartThresholdBand>;
  palette: LineAreaChartPalette;
  /** Resolves an override colour token/var/raw value for bands and reference lines. */
  resolveOverride?: (override: string) => string;
}

/**
 * Draws the chart in layout coordinates onto a Canvas 2D context:
 * 1) threshold bands (9% fill) behind everything, 2) horizontal grid lines
 * (zero line `tone-border-strong` when the domain crosses zero), 3) each
 * visible series: gradient area (baseline or stacked), then the curve
 * (`dashed` → `[4,4]`) or a 4pt marker for a single point, 4) dashed
 * reference lines (unless `dashed: false`), 5) hover crosshair (`[3,3]`),
 * halo (`r 8.5`, 14%) and ringed dots (`r 4.25`) for visible series.
 */
export function drawLineAreaChart(
  cx: CanvasRenderingContext2D | any,
  state: LineAreaChartDrawState
): void {
  const l = state.layout;
  if (!(l.width > 0) || !(l.height > 0)) return;
  const { padLeft, padTop, plotW, plotH } = l;

  cx.save();

  // 1. Threshold bands.
  const bands = state.thresholdBands ?? [];
  for (const band of bands) {
    if (!Number.isFinite(band.from) || !Number.isFinite(band.to)) continue;
    const y1 = lineAreaChartY(l, band.from);
    const y2 = lineAreaChartY(l, band.to);
    const top = Math.min(y1, y2);
    const height = Math.max(1, Math.abs(y2 - y1));
    const color =
      band.colorVar && state.resolveOverride
        ? state.resolveOverride(band.colorVar)
        : state.palette.band;
    cx.fillStyle = alphaOf(color, CHART_BAND_ALPHA);
    cx.fillRect(padLeft, top, plotW, height);
  }

  // 2. Grid lines and the zero line.
  for (let i = 0; i < l.ticks.length; i++) {
    const tick = l.ticks[i]!;
    const zero = Math.abs(tick) < 1e-9 && l.minVal < 0 && l.maxVal > 0;
    if (!state.showGrid && !zero) continue;
    const y = l.tickYs[i] ?? 0;
    cx.strokeStyle = zero ? state.palette.zeroLine : state.palette.gridLine;
    cx.lineWidth = 1;
    cx.beginPath();
    cx.moveTo(padLeft, y);
    cx.lineTo(padLeft + plotW, y);
    cx.stroke();
  }

  // 3. Series areas and lines (visible order drives stacked bounds).
  const stackedBounds = state.stacked ? l.stackedBounds : null;
  let visibleIndex = -1;
  const drawn: Array<{ series: ToneChartSeries; color: string; visibleIndex: number }> = [];
  state.series.forEach((s, rawIdx) => {
    if (!state.visibleIds.has(s.id)) return;
    visibleIndex += 1;
    const color = state.colors[rawIdx] ?? state.colors[0] ?? state.palette.referenceLine;
    const stack = stackedBounds ? stackedBounds[visibleIndex] : undefined;
    let pts: ChartPoint[];
    let basePts: ChartPoint[] | undefined;
    if (stack) {
      pts = stack.tops.map((v, i) => ({
        x: lineAreaChartX(l, i),
        y: lineAreaChartY(l, v),
      }));
      basePts = stack.bases.map((v, i) => ({
        x: lineAreaChartX(l, i),
        y: lineAreaChartY(l, v),
      }));
    } else {
      pts = s.data.map((v, i) => ({
        x: lineAreaChartX(l, i),
        y: lineAreaChartY(l, v),
      }));
    }
    drawn.push({ series: s, color, visibleIndex });

    const showArea = state.stacked ? s.area !== false : Boolean(s.area);
    if (showArea && pts.length > 0) {
      const areaPath =
        stack && basePts
          ? buildChartStackAreaPath(pts, basePts, state.curve)
          : buildChartBaselineAreaPath(pts, padTop + plotH, state.curve);
      if (areaPath) {
        const gradient = cx.createLinearGradient(0, padTop, 0, padTop + plotH);
        gradient.addColorStop(
          0,
          alphaOf(color, state.stacked ? CHART_STACKED_AREA_ALPHA : CHART_AREA_ALPHA)
        );
        gradient.addColorStop(
          1,
          alphaOf(color, state.stacked ? CHART_STACKED_AREA_BOTTOM_ALPHA : 0)
        );
        cx.fillStyle = gradient;
        cx.fill(new Path2D(areaPath));
      }
    }

    const finitePts = pts.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
    if (pts.length === 1 && finitePts.length === 1) {
      const p = finitePts[0]!;
      cx.beginPath();
      cx.arc(p.x, p.y, CHART_SINGLE_POINT_RADIUS, 0, Math.PI * 2);
      cx.fillStyle = color;
      cx.fill();
      cx.strokeStyle = state.palette.surface;
      cx.lineWidth = 2;
      cx.stroke();
    } else if (pts.length > 1) {
      const linePath = buildChartCurvePath(pts, state.curve);
      if (linePath) {
        cx.strokeStyle = color;
        cx.lineWidth = rawIdx === 0 ? 2 : 1.75;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        cx.setLineDash(s.dashed ? [4, 4] : []);
        cx.stroke(new Path2D(linePath));
        cx.setLineDash([]);
      }
    }
  });

  // 4. Reference lines, over the series.
  const refs = state.referenceLines ?? [];
  for (const rl of refs) {
    if (!Number.isFinite(rl.value)) continue;
    const y = lineAreaChartY(l, rl.value);
    const color =
      rl.colorVar && state.resolveOverride
        ? state.resolveOverride(rl.colorVar)
        : state.palette.referenceLine;
    cx.strokeStyle = color;
    cx.lineWidth = 1.25;
    cx.setLineDash(rl.dashed === false ? [] : [4, 3]);
    cx.beginPath();
    cx.moveTo(padLeft, y);
    cx.lineTo(padLeft + plotW, y);
    cx.stroke();
    cx.setLineDash([]);
  }

  // 5. Hover crosshair and points.
  const hoverIdx = state.hoverIdx;
  if (hoverIdx !== null && hoverIdx >= 0 && hoverIdx < l.count) {
    const hoverX = lineAreaChartX(l, hoverIdx);
    cx.strokeStyle = state.palette.crosshair;
    cx.lineWidth = 1;
    cx.setLineDash([3, 3]);
    cx.beginPath();
    cx.moveTo(hoverX, padTop);
    cx.lineTo(hoverX, padTop + plotH);
    cx.stroke();
    cx.setLineDash([]);
    for (const entry of drawn) {
      const { series, color, visibleIndex: vi } = entry;
      const val = state.stacked
        ? stackedBounds?.[vi]?.tops[hoverIdx]
        : series.data[hoverIdx];
      if (val === undefined || !Number.isFinite(val)) continue;
      const cy = lineAreaChartY(l, val);
      cx.fillStyle = alphaOf(color, CHART_HOVER_HALO_ALPHA);
      cx.beginPath();
      cx.arc(hoverX, cy, CHART_HOVER_HALO_RADIUS, 0, Math.PI * 2);
      cx.fill();
      cx.fillStyle = state.palette.surface;
      cx.strokeStyle = color;
      cx.lineWidth = 2;
      cx.beginPath();
      cx.arc(hoverX, cy, CHART_HOVER_DOT_RADIUS, 0, Math.PI * 2);
      cx.fill();
      cx.stroke();
    }
  }

  cx.restore();
}

/** Colored series entry: resolved colour + original index. */
export interface LineAreaChartColoredSeries extends ToneChartSeries {
  color: string;
  rawIndex: number;
}

/** Reactive option getters for `lineAreaChartLook`. */
export interface LineAreaChartLookOptions {
  width?: Live<number>;
  height?: Live<number>;
  labels?: Live<ReadonlyArray<string>>;
  series?: Live<ReadonlyArray<ToneChartSeries>>;
  showGrid?: Live<boolean | undefined>;
  showLegend?: Live<boolean | undefined>;
  smooth?: Live<boolean | undefined>;
  curve?: Live<ToneChartCurve | undefined>;
  stacked?: Live<boolean | undefined>;
  /** Measured plot-wrap width/height come from the component; `width`/`height` already resolved. */
  hiddenIds?: Live<ReadonlySet<string>>;
  hoverIdx?: Live<number | null>;
  referenceLines?: Live<ReadonlyArray<ToneChartReferenceLine> | undefined>;
  thresholdBands?: Live<ReadonlyArray<ToneChartThresholdBand> | undefined>;
  valueFormatter?: Live<((value: number) => string) | undefined>;
  yTickFormatter?: Live<((value: number) => string) | undefined>;
  /** Already resolved locale (prop or NSH environment). */
  locale?: Live<string | undefined>;
  emptyLabel?: Live<string | undefined>;
  /** Whether clicking the plot activates points (`cursor: pointer`). */
  clickable?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/**
 * Line/area chart look: geometry getters, Canvas draw, theme-resolved palette
 * and all layout styles for the wrapper, legend, axes labels, threshold band
 * and reference-line labels, floating tooltip, empty box and visually hidden
 * live region.
 */
export function lineAreaChartLook(options: LineAreaChartLookOptions = {}) {
  const axis = useLookAxis();

  const labels = (): ReadonlyArray<string> => read(options.labels, []);
  const series = (): ReadonlyArray<ToneChartSeries> => read(options.series, []);
  const width = (): number => {
    const w = read(options.width, 440);
    return Number.isFinite(w) && w > 0 ? w : 440;
  };
  const height = (): number => {
    const h = read(options.height, CHART_DEFAULT_HEIGHT);
    return Number.isFinite(h) && h > 0 ? h : CHART_DEFAULT_HEIGHT;
  };
  const hiddenIds = (): ReadonlySet<string> => read(options.hiddenIds, new Set<string>());
  const stacked = (): boolean => !!read(options.stacked, false);
  const showGrid = (): boolean => read(options.showGrid, true) !== false;
  const showLegend = (): boolean => read(options.showLegend, true) !== false;
  const clickable = (): boolean => !!read(options.clickable, false);
  const curveMode = (): ToneChartCurve =>
    resolveChartCurve(read(options.curve), read(options.smooth, true) !== false);
  const referenceLines = (): ReadonlyArray<ToneChartReferenceLine> | undefined =>
    read(options.referenceLines);
  const thresholdBands = (): ReadonlyArray<ToneChartThresholdBand> | undefined =>
    read(options.thresholdBands);
  const valueFormatter = (): ((value: number) => string) =>
    read(options.valueFormatter) ?? defaultChartValueFormatter;
  const copy = (): ToneChartCopy => resolveChartCopy(read(options.locale));

  const colored = (): LineAreaChartColoredSeries[] =>
    series().map((s, i) => ({ ...s, color: resolveChartColor(i, s.colorVar), rawIndex: i }));
  const visibleColored = (): LineAreaChartColoredSeries[] => {
    const hidden = hiddenIds();
    return colored().filter((s) => !hidden.has(s.id));
  };
  const isEmpty = (): boolean =>
    labels().length === 0 || !series().some((s) => s.data.length > 0);
  const emptyText = (): string => read(options.emptyLabel) ?? copy().noData;

  const layout = (): LineAreaChartLayout => {
    const hidden = hiddenIds();
    const visible = series().filter((s) => !hidden.has(s.id));
    return computeLineAreaChartLayout({
      width: width(),
      height: height(),
      labels: labels(),
      visible,
      stacked: stacked(),
      referenceLines: referenceLines(),
      thresholdBands: thresholdBands(),
    });
  };

  const hoverIndex = (): number | null => {
    const h = read(options.hoverIdx, null);
    if (h === null || !Number.isInteger(h) || h < 0 || h >= labels().length) return null;
    return h;
  };

  const readout = (): string =>
    buildChartReadout(hoverIndex(), labels(), visibleColored(), valueFormatter());

  const tickText = (tick: number): string => {
    const fmt = read(options.yTickFormatter);
    return fmt ? fmt(tick) : formatDefaultChartYTick(tick, layout().span);
  };

  const bandLabelColor = (band: ToneChartThresholdBand): string =>
    band.colorVar ? resolveChartColor(0, band.colorVar) : toneColor("tone-warning");

  const refLabelColor = (rl: ToneChartReferenceLine): string =>
    rl.colorVar ? resolveChartColor(0, rl.colorVar) : toneColor("tone-ink-muted");

  const radii = () => axis.metrics().radii;
  const textSm = () => axis.metrics().text.sm ?? 13;

  return {
    axis,
    labels,
    series,
    colored,
    visibleColored,
    hiddenIds,
    stacked,
    showGrid,
    showLegend,
    curveMode,
    copy,
    isEmpty,
    emptyText,
    layout,
    hoverIndex,
    readout,
    tickText,
    bandLabelColor,
    refLabelColor,
    valueText: (value: number): string => valueFormatter()(value),
    palette: lineAreaChartPalette,

    /**
     * Canvas draw: scales to the canvas size, then draws the line/area chart
     * for the current theme, hover and visibility state.
     */
    draw: (cx: CanvasRenderingContext2D | any, canvasWidth: number, canvasHeight: number): void => {
      if (!(canvasWidth > 0) || !(canvasHeight > 0)) return;
      const l = layout();
      const coloredSeries = colored();
      const hidden = hiddenIds();
      const visibleIds = new Set<string>();
      for (const s of coloredSeries) {
        if (!hidden.has(s.id)) visibleIds.add(s.id);
      }
      cx.save();
      cx.scale(canvasWidth / l.width, canvasHeight / l.height);
      drawLineAreaChart(cx, {
        layout: l,
        series: coloredSeries,
        colors: coloredSeries.map((s) => s.color),
        visibleIds,
        stacked: stacked(),
        curve: curveMode(),
        showGrid: showGrid(),
        hoverIdx: hoverIndex(),
        referenceLines: referenceLines(),
        thresholdBands: thresholdBands(),
        palette: lineAreaChartPalette(),
        resolveOverride: (override: string) => resolveChartColor(0, override),
      });
      cx.restore();
    },

    /** Toggle a legend item (keeps the last visible series on). */
    toggle: (id: string): Set<string> => toggleChartSeriesVisibility(hiddenIds(), series(), id),

    /** Root wrapper: column, 12pt gap, full width, optional caller style merged last. */
    rootStyle: (): ViewStyle => ({
      width: "100%",
      flexDirection: "column",
      gap: 12,
      ...(read(options.style) ?? {}),
    }),
    /** Legend row: wrapping, 12pt gaps. */
    legendStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 12,
    }),
    /** Toggle legend item (button): 6pt gap, 6/2pt padding, rounded sm, dimmed when hidden. */
    legendItemStyle: (hidden: boolean): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: radii().sm,
      opacity: hidden ? LINE_AREA_CHART_HIDDEN_OPACITY : 1,
      cursor: "pointer",
      userSelect: "none",
    }),
    legendItemHoverStyle: (): ViewStyle => ({
      backgroundColor: toneColor("tone-bg-hover"),
    }),
    /** 8pt round series dot. */
    legendDotStyle: (color: string): ViewStyle => ({
      width: LINE_AREA_CHART_LEGEND_DOT,
      height: LINE_AREA_CHART_LEGEND_DOT,
      borderRadius: LINE_AREA_CHART_LEGEND_DOT / 2,
      backgroundColor: color,
      flexShrink: 0,
    }),
    legendTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: 500,
      lineHeight: Math.round(textSm() * 1.5),
      color: toneColor("tone-ink-secondary"),
      numberOfLines: 1,
    }),
    /** Keyboard focus halo. */
    focusVisibleStyle: (): ViewStyle => ({
      boxShadow: focusRing(),
      borderRadius: radii().sm,
    }),
    /** Visually hidden polite live region (1×1 clipped). */
    liveStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: 1,
      height: 1,
      overflow: "hidden",
    }),
    liveTextStyle: (): TextStyle => ({ numberOfLines: 1 }),
    /** Relative plot wrapper at the chart height (Canvas + overlays live here). */
    plotWrapStyle: (): ViewStyle => ({
      position: "relative",
      width: "100%",
      height: height(),
    }),
    canvasStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      pointerEvents: "none",
    }),
    /** Focusable pointer/keyboard hit layer exactly over the plot box. */
    plotOverlayStyle: (): ViewStyle => {
      const l = layout();
      return {
        position: "absolute",
        left: l.padLeft,
        top: l.padTop,
        width: l.plotW,
        height: l.plotH,
        borderRadius: radii().sm,
        cursor: clickable() ? "pointer" : undefined,
      };
    },
    /** Y tick label: right-aligned in the 40pt left gutter, vertically centred on the grid line. */
    tickTextStyle: (y: number): TextStyle => ({
      position: "absolute",
      left: 0,
      width: CHART_PAD_LEFT - 8,
      top: Math.round(y - 8),
      fontSize: LINE_AREA_CHART_TICK_FONT_SIZE,
      lineHeight: 16,
      textAlign: "right",
      color: toneColor("tone-ink-faint"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
      pointerEvents: "none",
    }),
    /** X label anchored start (first), end (last) or centre, ink + 600 while hovered. */
    xLabelStyle: (index: number): TextStyle => {
      const l = layout();
      const x = lineAreaChartX(l, index);
      const align = chartXLabelAlign(index, l.count);
      const w = LINE_AREA_CHART_LABEL_WIDTH;
      let left = align === "left" ? x : align === "right" ? x - w : x - w / 2;
      left = Math.max(0, Math.min(Math.max(0, l.width - w), left));
      const active = hoverIndex() === index;
      return {
        position: "absolute",
        top: l.height - 22,
        left: Math.round(left),
        width: w,
        textAlign: align,
        fontSize: LINE_AREA_CHART_TICK_FONT_SIZE,
        lineHeight: 16,
        fontWeight: active ? 600 : 400,
        color: active ? toneColor("tone-ink") : toneColor("tone-ink-faint"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
        pointerEvents: "none",
      };
    },
    /** Whether an X label is shown under the thinning rule. */
    xLabelShown: (index: number): boolean =>
      chartXLabelVisible(index, layout().count, layout().labelStep),
    /** Threshold-band label inside the band's top-right corner. */
    bandLabelStyle: (top: number, color: string): TextStyle => {
      const l = layout();
      return {
        position: "absolute",
        left: l.padLeft,
        top: Math.round(top),
        width: Math.max(0, l.plotW - 4),
        textAlign: "right",
        fontSize: LINE_AREA_CHART_TICK_FONT_SIZE,
        lineHeight: 16,
        fontWeight: 500,
        color,
        opacity: 0.85,
        numberOfLines: 1,
        pointerEvents: "none",
      };
    },
    /** Reference-line label right-aligned just above the dashed line. */
    refLabelStyle: (y: number, color: string): TextStyle => {
      const l = layout();
      return {
        position: "absolute",
        left: l.padLeft,
        top: Math.round(y - 17),
        width: Math.max(0, l.plotW - 2),
        textAlign: "right",
        fontSize: LINE_AREA_CHART_TICK_FONT_SIZE,
        lineHeight: 16,
        fontWeight: 500,
        color,
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
        pointerEvents: "none",
      };
    },
    /** Floating glass tooltip positioned by `chartTooltipMetrics`. */
    tooltipStyle: (metrics: {
      width: number;
      left: number;
      top: number;
      maxHeight: number;
    }): ViewStyle => ({
      ...glassSurfaceLook("floating"),
      position: "absolute",
      left: metrics.left,
      top: metrics.top,
      width: metrics.width,
      maxHeight: metrics.maxHeight,
      zIndex: 20,
      overflow: "hidden",
      flexDirection: "column",
      gap: 4,
      paddingHorizontal: LINE_AREA_CHART_TIP_PADDING,
      paddingVertical: LINE_AREA_CHART_TIP_PADDING,
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      borderRadius: radii().md,
      pointerEvents: "none",
    }),
    tooltipLabelStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: 500,
      lineHeight: Math.round(textSm() * 1.4),
      color: toneColor("tone-ink-muted"),
      marginBottom: 2,
      numberOfLines: 1,
    }),
    tooltipRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    }),
    tooltipNameStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      flexShrink: 1,
    }),
    tooltipDotStyle: (color: string): ViewStyle => ({
      width: LINE_AREA_CHART_TOOLTIP_DOT,
      height: LINE_AREA_CHART_TOOLTIP_DOT,
      borderRadius: LINE_AREA_CHART_TOOLTIP_DOT / 2,
      backgroundColor: color,
      flexShrink: 0,
    }),
    tooltipNameTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: Math.round(textSm() * 1.4),
      color: toneColor("tone-ink-secondary"),
      numberOfLines: 1,
    }),
    tooltipValueStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: 600,
      lineHeight: Math.round(textSm() * 1.4),
      color: toneColor("tone-ink"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
      flexShrink: 0,
    }),
    tooltipTotalRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      marginTop: 2,
      paddingTop: 6,
      borderTopWidth: 1,
      borderTopColor: toneColor("tone-border-subtle"),
    }),
    tooltipTotalLabelStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: 500,
      lineHeight: Math.round(textSm() * 1.4),
      color: toneColor("tone-ink-muted"),
    }),
    tooltipTotalValueStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: 600,
      lineHeight: Math.round(textSm() * 1.4),
      color: toneColor("tone-ink"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    /** Tooltip metrics for the current hover index (left/top clamp to the wrapper). */
    tooltipMetrics: () => {
      const l = layout();
      const h = hoverIndex();
      const anchorX = h !== null ? lineAreaChartX(l, h) : null;
      return chartTooltipMetrics(l.width, l.height, anchorX, l.padLeft, l.plotW);
    },
    /** Empty-state box: centered, subtle fill, 1pt border, 16pt radius. */
    emptyStyle: (): ViewStyle => ({
      width: "100%",
      height: height(),
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radii().lg,
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-subtle"),
    }),
    emptyTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: Math.round(textSm() * 1.5),
      color: toneColor("tone-ink-muted"),
    }),
  };
}
