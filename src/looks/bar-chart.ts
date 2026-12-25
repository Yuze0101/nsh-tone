/**
 * Bar chart look: layout geometry, Canvas drawing and styles for
 * `ToneBarChart` (Tone's SVG + d3 bar chart ported to an NSH Canvas with
 * native Text/View overlays for value ticks, category labels, band/reference
 * labels, direct value labels, normalized pills, legend, tooltip and live
 * region).
 *
 * Geometry follows Tone: 16/26pt top/bottom padding, 48pt left gutter (76pt
 * for horizontal rows), 80pt minimum plot; vertical slots divide the plot
 * width, horizontal slots divide the plot height; grouped bars are 4–34pt
 * wide with a 3pt gap, stacked bars are 8–44pt (62% of the slot); value
 * ranges use bar rules (positive-only max, 8% negative padding) and
 * normalized stacks fix the domain to 0–100 (ticks 0/25/50/75/100%).
 */
import type { CanvasRenderingContext2D, TextStyle, ViewStyle } from "nsh";
import {
  CHART_BAND_ALPHA,
  CHART_DEFAULT_HEIGHT,
  CHART_MIN_PLOT,
  buildChartReadout,
  chartTooltipMetrics,
  computeChartDomain,
  defaultChartValueFormatter,
  formatDefaultChartYTick,
  resolveChartColor,
  resolveChartCopy,
  toggleChartSeriesVisibility,
  type ToneChartCopy,
  type ToneChartPointClickPayload,
  type ToneChartReferenceLine,
  type ToneChartSeries,
  type ToneChartThresholdBand,
} from "./chart";
import { alphaOf, focusRing, read, toneColor, useLookAxis, type Live } from "./common";
import { glassSurfaceLook } from "./surface";

/** Bar series shape (same fields as `ToneChartSeries` minus line-only flags). */
export interface ToneBarSeries {
  id: string;
  label: string;
  data: ReadonlyArray<number>;
  colorVar?: string;
}

export type ToneBarOrientation = "vertical" | "horizontal";

/** Bar chart defaults (vertical height, horizontal min height / row height, padding). */
export const BAR_CHART_DEFAULT_HEIGHT = CHART_DEFAULT_HEIGHT;
export const BAR_CHART_HORIZONTAL_MIN_HEIGHT = 180;
export const BAR_CHART_HORIZONTAL_ROW_HEIGHT = 40;
export const BAR_CHART_PAD_TOP = 16;
export const BAR_CHART_PAD_BOTTOM = 26;
export const BAR_CHART_PAD_LEFT = 48;
export const BAR_CHART_HORIZONTAL_PAD_LEFT = 76;
export const BAR_CHART_PAD_RIGHT = 16;
export const BAR_CHART_LABEL_MIN_GAP = 64;
export const BAR_CHART_DEFAULT_RADIUS = 4;
export const BAR_CHART_BAR_GAP = 3;
export const BAR_CHART_MIN_BAR = 4;
export const BAR_CHART_MAX_BAR = 34;
export const BAR_CHART_STACK_MIN_BAR = 8;
export const BAR_CHART_STACK_MAX_BAR = 44;
export const BAR_CHART_STACK_SLOT_RATIO = 0.62;
export const BAR_CHART_DIM_OPACITY = 0.42;
export const BAR_CHART_TIP_WIDTH = 168;
export const BAR_CHART_NORMALIZED_TICKS = [0, 25, 50, 75, 100] as const;
export const BAR_CHART_PILL_WIDTH = 36;
export const BAR_CHART_PILL_HEIGHT = 18;
export const BAR_CHART_PILL_ALPHA = 0.86;
export const BAR_CHART_TICK_FONT_SIZE = 12;
export const BAR_CHART_MAX_HORIZONTAL_LABEL = 10;
export const BAR_CHART_HIGHLIGHT_RADIUS = 6;

/** Resolved bar colour entry (visible series list). */
export interface BarChartColoredSeries extends ToneBarSeries {
  color: string;
  rawIndex: number;
}

/** Height resolution: explicit height, else 224 vertical / max(180, rows×40+40) horizontal. */
export function resolveBarChartHeight(
  height: number | undefined | null,
  orientation: ToneBarOrientation = "vertical",
  labelCount = 0
): number {
  if (typeof height === "number" && Number.isFinite(height) && height > 0) return height;
  if (orientation === "horizontal") {
    return Math.max(
      BAR_CHART_HORIZONTAL_MIN_HEIGHT,
      Math.max(0, labelCount) * BAR_CHART_HORIZONTAL_ROW_HEIGHT + BAR_CHART_HORIZONTAL_ROW_HEIGHT
    );
  }
  return BAR_CHART_DEFAULT_HEIGHT;
}

/** One stacked bar segment: raw value, plotted value (0–100 when normalized) and bounds. */
export interface BarChartStackSegment {
  id: string;
  raw: number;
  plotVal: number;
  from: number;
  to: number;
  /** Last positive segment gets the bar radius; negative and inner segments use 1.5pt. */
  isLastPositive: boolean;
}

/** Per-label stacked accumulation. */
export interface BarChartStackLabel {
  index: number;
  /** One entry per visible series (`null` when absent / skipped zero in normalized mode). */
  segments: Array<BarChartStackSegment | null>;
  /** Positive accumulated plot total (used for the stacked value label). */
  posAcc: number;
  negAcc: number;
  /** Sum of positive raw values at this label (normalized denominator). */
  catPosTotal: number;
}

/**
 * Computes stacked segments per label. Positive values stack above zero and
 * negatives below; normalized mode divides positive values by the label's
 * positive raw total and skips zero segments.
 */
export function computeBarStackLabels(
  visible: ReadonlyArray<ToneBarSeries>,
  labelCount: number,
  normalized: boolean
): BarChartStackLabel[] {
  const out: BarChartStackLabel[] = [];
  for (let cIdx = 0; cIdx < Math.max(0, labelCount); cIdx++) {
    const catPosTotal = visible.reduce((sum, s) => sum + Math.max(0, s.data[cIdx] ?? 0), 0);
    const plotVals: Array<number | null> = visible.map((s) => {
      const raw = s.data[cIdx];
      if (raw === undefined) return null;
      const plotVal = normalized
        ? catPosTotal > 0
          ? (Math.max(0, raw) / catPosTotal) * 100
          : 0
        : raw;
      if (plotVal === 0 && normalized) return null;
      return plotVal;
    });
    let posAcc = 0;
    let negAcc = 0;
    const segments: Array<BarChartStackSegment | null> = visible.map((s, vIdx) => {
      const raw = s.data[cIdx];
      const plotVal = plotVals[vIdx];
      if (raw === undefined || plotVal === null || plotVal === undefined) return null;
      const from = plotVal >= 0 ? posAcc : negAcc;
      const to = from + plotVal;
      if (plotVal >= 0) posAcc = to;
      else negAcc = to;
      const isLastPositive =
        plotVal >= 0 &&
        !plotVals.slice(vIdx + 1).some((v) => v !== null && v !== undefined && v > 0);
      return { id: s.id, raw, plotVal, from, to, isLastPositive };
    });
    out.push({ index: cIdx, segments, posAcc, negAcc, catPosTotal });
  }
  return out;
}

/** Total shown in the stacked tooltip row: raw sum (positive-only when normalized). */
export function computeBarTotal(
  visible: ReadonlyArray<ToneBarSeries>,
  index: number,
  normalized: boolean
): number {
  return visible.reduce((sum, s) => {
    const v = s.data[index] ?? 0;
    return sum + (normalized ? Math.max(0, v) : v);
  }, 0);
}

export interface BarChartLayout {
  width: number;
  height: number;
  orientation: ToneBarOrientation;
  horizontal: boolean;
  padLeft: number;
  padTop: number;
  padRight: number;
  padBottom: number;
  plotW: number;
  plotH: number;
  count: number;
  minVal: number;
  maxVal: number;
  span: number;
  ticks: number[];
  /** Value-axis pixel positions of the ticks (y when vertical, x when horizontal). */
  tickPositions: number[];
  slotSize: number;
  barSize: number;
  barGap: number;
  groupSpan: number;
  labelStep: number;
  stacked: boolean;
  normalized: boolean;
  barRadius: number;
  zeroPos: number;
  stackedLabels: BarChartStackLabel[] | null;
}

export interface BarChartLayoutInput {
  width: number;
  height?: number;
  labels: ReadonlyArray<string>;
  /** Visible series in draw order. */
  visible: ReadonlyArray<ToneBarSeries>;
  orientation?: ToneBarOrientation;
  stacked?: boolean;
  normalized?: boolean;
  barRadius?: number;
  referenceLines?: ReadonlyArray<ToneChartReferenceLine>;
  thresholdBands?: ReadonlyArray<ToneChartThresholdBand>;
}

/** Pure value → pixel mapping on the value axis (NaN for non-finite values). */
export function barChartValueToPos(
  layout: Pick<
    BarChartLayout,
    "minVal" | "span" | "plotW" | "plotH" | "padLeft" | "padTop" | "horizontal"
  >,
  value: number
): number {
  if (!Number.isFinite(value)) return Number.NaN;
  if (layout.horizontal) {
    return layout.padLeft + ((value - layout.minVal) / layout.span) * layout.plotW;
  }
  return layout.padTop + (1 - (value - layout.minVal) / layout.span) * layout.plotH;
}

/** Start of the c-th category slot on the category axis. */
export function barChartSlotStart(layout: BarChartLayout, index: number): number {
  return (layout.horizontal ? layout.padTop : layout.padLeft) + index * layout.slotSize;
}

/** Start of the c-th bar group (centred within its slot). */
export function barChartGroupStart(layout: BarChartLayout, index: number): number {
  return barChartSlotStart(layout, index) + (layout.slotSize - layout.groupSpan) / 2;
}

/** Pure layout: padding, plot box, value domain/ticks, slot and bar sizes, stacked labels. */
export function computeBarChartLayout(input: BarChartLayoutInput): BarChartLayout {
  const orientation: ToneBarOrientation = input.orientation === "horizontal" ? "horizontal" : "vertical";
  const horizontal = orientation === "horizontal";
  const width = Number.isFinite(input.width) && input.width > 0 ? input.width : 440;
  const count = input.labels.length;
  const height = resolveBarChartHeight(input.height, orientation, count);
  const padLeft = horizontal ? BAR_CHART_HORIZONTAL_PAD_LEFT : BAR_CHART_PAD_LEFT;
  const padTop = BAR_CHART_PAD_TOP;
  const padRight = BAR_CHART_PAD_RIGHT;
  const padBottom = BAR_CHART_PAD_BOTTOM;
  const plotW = Math.max(CHART_MIN_PLOT, width - padLeft - padRight);
  const plotH = Math.max(CHART_MIN_PLOT, height - padTop - padBottom);
  const normalized = input.normalized === true;
  const stacked = input.stacked === true || normalized;
  const domain = normalized
    ? { min: 0, max: 100, span: 100, ticks: [...BAR_CHART_NORMALIZED_TICKS] }
    : computeChartDomain({
        labelCount: count,
        visible: input.visible,
        stacked,
        bar: true,
        referenceLines: input.referenceLines,
        thresholdBands: input.thresholdBands,
      });
  const base = {
    minVal: domain.min,
    span: domain.span,
    plotW,
    plotH,
    padLeft,
    padTop,
    horizontal,
  };
  const slotSize = (horizontal ? plotH : plotW) / Math.max(1, count);
  const sCount = Math.max(1, input.visible.length);
  const barGap = !stacked && sCount > 1 ? BAR_CHART_BAR_GAP : 0;
  const barSize = stacked
    ? Math.max(BAR_CHART_STACK_MIN_BAR, Math.min(BAR_CHART_STACK_MAX_BAR, slotSize * BAR_CHART_STACK_SLOT_RATIO))
    : Math.max(
        BAR_CHART_MIN_BAR,
        Math.min(
          BAR_CHART_MAX_BAR,
          (slotSize - Math.min(12, slotSize * 0.18) * 2 - barGap * (sCount - 1)) / sCount
        )
      );
  const groupSpan = stacked ? barSize : barSize * sCount + barGap * (sCount - 1);
  const labelStep = horizontal
    ? 1
    : Math.max(1, Math.ceil(count / Math.max(3, Math.floor(plotW / BAR_CHART_LABEL_MIN_GAP))));
  const barRadius =
    typeof input.barRadius === "number" && Number.isFinite(input.barRadius) && input.barRadius >= 0
      ? input.barRadius
      : BAR_CHART_DEFAULT_RADIUS;
  const ticks = domain.ticks;
  const tickPositions = ticks.map((t) => barChartValueToPos(base, t));
  return {
    width,
    height,
    orientation,
    horizontal,
    padLeft,
    padTop,
    padRight,
    padBottom,
    plotW,
    plotH,
    count,
    minVal: domain.min,
    maxVal: domain.max,
    span: domain.span,
    ticks,
    tickPositions,
    slotSize,
    barSize,
    barGap,
    groupSpan,
    labelStep,
    stacked,
    normalized,
    barRadius,
    zeroPos: barChartValueToPos(base, 0),
    stackedLabels: stacked ? computeBarStackLabels(input.visible, count, normalized) : null,
  };
}

/**
 * Pointer slot resolution on the category axis: coordinates within ±12pt
 * past either edge count and clamp to the nearest category; further out is
 * `null`.
 */
export function resolveBarHoverSlot(pos: number, slotSize: number, count: number): number | null {
  if (!(count > 0) || !(slotSize > 0) || !Number.isFinite(pos)) return null;
  const limit = slotSize * count;
  if (pos < -12 || pos > limit + 12) return null;
  return Math.min(count - 1, Math.max(0, Math.floor(Math.max(0, pos) / slotSize)));
}

/** Canvas palette resolved from theme tokens for the current appearance. */
export interface BarChartPalette {
  gridLine: string;
  zeroLine: string;
  surface: string;
  hover: string;
  band: string;
  referenceLine: string;
}

export function barChartPalette(): BarChartPalette {
  return {
    gridLine: toneColor("tone-border-subtle"),
    zeroLine: toneColor("tone-border-strong"),
    surface: toneColor("tone-bg-surface"),
    hover: toneColor("tone-bg-hover"),
    band: toneColor("tone-warning"),
    referenceLine: toneColor("tone-border-strong"),
  };
}

/** Everything `drawBarChart` needs, pre-resolved and reactive-free. */
export interface BarChartDrawState {
  layout: BarChartLayout;
  /** Visible series in order, with resolved colours. */
  series: ReadonlyArray<ToneBarSeries & { color: string }>;
  hoverIdx: number | null;
  showGrid: boolean;
  showValues: boolean;
  referenceLines?: ReadonlyArray<ToneChartReferenceLine>;
  thresholdBands?: ReadonlyArray<ToneChartThresholdBand>;
  palette: BarChartPalette;
  resolveOverride?: (override: string) => string;
}

function fillRoundedRect(
  cx: CanvasRenderingContext2D | any,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string
): void {
  cx.fillStyle = color;
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  if (radius > 0 && w > 0 && h > 0) {
    cx.beginPath();
    cx.roundRect(x, y, w, h, radius);
    cx.fill();
  } else {
    cx.fillRect(x, y, Math.max(0, w), Math.max(0, h));
  }
}

/**
 * Draws the bar chart in layout coordinates:
 * 1) threshold bands behind everything, 2) value-axis grid lines (vertical
 * lines + bottom ticks when horizontal), zero line in strong ink across zero,
 * 3) the hovered slot highlight (6pt rounded `hover` fill), 4) bars — stacked
 * segments (radius on the last positive segment, 1.5pt elsewhere) or grouped
 * bars centred in each slot, non-hovered slots dimmed to 42%, 5) normalized
 * % pills (36×18, 4pt radius, `surface` at 86%) when `showValues`, 6) dashed
 * reference lines over the bars.
 */
export function drawBarChart(cx: CanvasRenderingContext2D | any, state: BarChartDrawState): void {
  const l = state.layout;
  if (!(l.width > 0) || !(l.height > 0)) return;
  const { padLeft, padTop, plotW, plotH, horizontal, barSize, barGap } = l;
  const pos = (v: number) => barChartValueToPos(l, v);

  cx.save();

  // 1. Threshold bands.
  for (const band of state.thresholdBands ?? []) {
    if (!Number.isFinite(band.from) || !Number.isFinite(band.to)) continue;
    const p1 = pos(band.from);
    const p2 = pos(band.to);
    const start = Math.min(p1, p2);
    const len = Math.max(1, Math.abs(p2 - p1));
    const color =
      band.colorVar && state.resolveOverride
        ? state.resolveOverride(band.colorVar)
        : state.palette.band;
    cx.fillStyle = alphaOf(color, CHART_BAND_ALPHA);
    if (horizontal) cx.fillRect(start, padTop, len, plotH);
    else cx.fillRect(padLeft, start, plotW, len);
  }

  // 2. Grid and zero lines.
  for (let i = 0; i < l.ticks.length; i++) {
    const tick = l.ticks[i]!;
    const zero = Math.abs(tick) < 1e-9 && l.minVal < 0 && l.maxVal > 0;
    if (!state.showGrid && !zero) continue;
    const p = l.tickPositions[i] ?? 0;
    cx.strokeStyle = zero ? state.palette.zeroLine : state.palette.gridLine;
    cx.lineWidth = 1;
    cx.beginPath();
    if (horizontal) {
      cx.moveTo(p, padTop);
      cx.lineTo(p, padTop + plotH);
    } else {
      cx.moveTo(padLeft, p);
      cx.lineTo(padLeft + plotW, p);
    }
    cx.stroke();
  }

  // 3. Hover highlight box behind the hovered category.
  const hoverIdx = state.hoverIdx;
  if (hoverIdx !== null && hoverIdx >= 0 && hoverIdx < l.count) {
    const rx = BAR_CHART_HIGHLIGHT_RADIUS;
    if (horizontal) {
      fillRoundedRect(
        cx,
        padLeft,
        padTop + hoverIdx * l.slotSize + 2,
        plotW,
        Math.max(0, l.slotSize - 4),
        rx,
        state.palette.hover
      );
    } else {
      fillRoundedRect(
        cx,
        padLeft + hoverIdx * l.slotSize + 2,
        padTop,
        Math.max(0, l.slotSize - 4),
        plotH,
        rx,
        state.palette.hover
      );
    }
  }

  // 4. Bars.
  if (l.stacked && l.stackedLabels) {
    l.stackedLabels.forEach((label, cIdx) => {
      const groupStart = barChartGroupStart(l, cIdx);
      const dim = hoverIdx !== null && hoverIdx !== cIdx;
      label.segments.forEach((seg, vIdx) => {
        if (!seg) return;
        const color = state.series[vIdx]?.color ?? state.palette.referenceLine;
        const pFrom = pos(seg.from);
        const pTo = pos(seg.to);
        const start = Math.min(pFrom, pTo);
        const len = Math.max(1.5, Math.abs(pTo - pFrom));
        const radius = seg.isLastPositive ? Math.min(l.barRadius, barSize / 2) : 1.5;
        cx.globalAlpha = dim ? BAR_CHART_DIM_OPACITY : 1;
        if (horizontal) fillRoundedRect(cx, start, groupStart, len, barSize, radius, color);
        else fillRoundedRect(cx, groupStart, start, barSize, len, radius, color);
      });
    });
    cx.globalAlpha = 1;
  } else {
    for (let cIdx = 0; cIdx < l.count; cIdx++) {
      const groupStart = barChartGroupStart(l, cIdx);
      const dim = hoverIdx !== null && hoverIdx !== cIdx;
      state.series.forEach((s, vIdx) => {
        const val = s.data[cIdx];
        if (val === undefined || !Number.isFinite(val)) return;
        const offset = groupStart + vIdx * (barSize + barGap);
        const endPos = pos(val);
        const len = Math.max(2, Math.abs(endPos - l.zeroPos));
        const start = Math.min(l.zeroPos, endPos);
        const radius = Math.min(l.barRadius, barSize / 2);
        cx.globalAlpha = dim ? BAR_CHART_DIM_OPACITY : 1;
        if (horizontal) fillRoundedRect(cx, start, offset, len, barSize, radius, s.color);
        else fillRoundedRect(cx, offset, start, barSize, len, radius, s.color);
      });
    }
    cx.globalAlpha = 1;
  }

  // 5. Normalized % pills (text drawn natively on top).
  if (l.stacked && l.normalized && state.showValues && l.stackedLabels) {
    l.stackedLabels.forEach((label, cIdx) => {
      const groupStart = barChartGroupStart(l, cIdx);
      label.segments.forEach((seg) => {
        if (!seg) return;
        const pFrom = pos(seg.from);
        const pTo = pos(seg.to);
        const start = Math.min(pFrom, pTo);
        const len = Math.max(1.5, Math.abs(pTo - pFrom));
        if (len < (horizontal ? 40 : 24) || barSize < 20) return;
        const cxMid = horizontal ? start + len / 2 : groupStart + barSize / 2;
        const cyMid = horizontal ? groupStart + barSize / 2 : start + len / 2;
        fillRoundedRect(
          cx,
          cxMid - BAR_CHART_PILL_WIDTH / 2,
          cyMid - BAR_CHART_PILL_HEIGHT / 2,
          BAR_CHART_PILL_WIDTH,
          BAR_CHART_PILL_HEIGHT,
          4,
          alphaOf(state.palette.surface, BAR_CHART_PILL_ALPHA)
        );
      });
    });
  }

  // 6. Reference lines over the bars.
  for (const rl of state.referenceLines ?? []) {
    if (!Number.isFinite(rl.value)) continue;
    const p = pos(rl.value);
    const color =
      rl.colorVar && state.resolveOverride
        ? state.resolveOverride(rl.colorVar)
        : state.palette.referenceLine;
    cx.strokeStyle = color;
    cx.lineWidth = 1.25;
    cx.setLineDash(rl.dashed === false ? [] : [4, 3]);
    cx.beginPath();
    if (horizontal) {
      cx.moveTo(p, padTop);
      cx.lineTo(p, padTop + plotH);
    } else {
      cx.moveTo(padLeft, p);
      cx.lineTo(padLeft + plotW, p);
    }
    cx.stroke();
    cx.setLineDash([]);
  }

  cx.restore();
}

/** Direct value label item (native Text over the Canvas). */
export interface BarChartValueItem {
  key: string;
  /** Suffix for the test ID: `value-<c>-<series>` / `pill-<c>-<series>` / `total-<c>`. */
  testKey: string;
  text: string;
  style: TextStyle;
}

export interface BarChartLookOptions {
  width?: Live<number>;
  height?: Live<number>;
  labels?: Live<ReadonlyArray<string>>;
  series?: Live<ReadonlyArray<ToneBarSeries>>;
  orientation?: Live<ToneBarOrientation | undefined>;
  showGrid?: Live<boolean | undefined>;
  showLegend?: Live<boolean | undefined>;
  stacked?: Live<boolean | undefined>;
  normalized?: Live<boolean | undefined>;
  showValues?: Live<boolean | undefined>;
  barRadius?: Live<number | undefined>;
  hiddenIds?: Live<ReadonlySet<string>>;
  hoverIdx?: Live<number | null>;
  referenceLines?: Live<ReadonlyArray<ToneChartReferenceLine> | undefined>;
  thresholdBands?: Live<ReadonlyArray<ToneChartThresholdBand> | undefined>;
  valueFormatter?: Live<((value: number) => string) | undefined>;
  tickFormatter?: Live<((value: number) => string) | undefined>;
  locale?: Live<string | undefined>;
  emptyLabel?: Live<string | undefined>;
  clickable?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/**
 * Bar chart look: reactive option getters for layout, draw, value/tick/
 * category/band/reference items, readout and all styles (root, legend,
 * plot wrap/canvas/hit layer, ticks, category labels, value labels, pills,
 * tooltip parts, empty box, live region).
 */
export function barChartLook(options: BarChartLookOptions = {}) {
  const axis = useLookAxis();

  const labels = (): ReadonlyArray<string> => read(options.labels, []);
  const series = (): ReadonlyArray<ToneBarSeries> => read(options.series, []);
  const orientation = (): ToneBarOrientation =>
    read(options.orientation) === "horizontal" ? "horizontal" : "vertical";
  const horizontal = (): boolean => orientation() === "horizontal";
  const width = (): number => {
    const w = read(options.width, 440);
    return Number.isFinite(w) && w > 0 ? w : 440;
  };
  const height = (): number =>
    resolveBarChartHeight(read(options.height), orientation(), labels().length);
  const hiddenIds = (): ReadonlySet<string> => read(options.hiddenIds, new Set<string>());
  const stackedProp = (): boolean => !!read(options.stacked, false);
  const normalized = (): boolean => !!read(options.normalized, false);
  const isStacked = (): boolean => stackedProp() || normalized();
  const showGrid = (): boolean => read(options.showGrid, true) !== false;
  const showLegend = (): boolean => read(options.showLegend, true) !== false;
  const showValues = (): boolean => !!read(options.showValues, false);
  const clickable = (): boolean => !!read(options.clickable, false);
  const referenceLines = (): ReadonlyArray<ToneChartReferenceLine> | undefined =>
    read(options.referenceLines);
  const thresholdBands = (): ReadonlyArray<ToneChartThresholdBand> | undefined =>
    read(options.thresholdBands);
  const valueFormatter = (): ((value: number) => string) =>
    read(options.valueFormatter) ?? defaultChartValueFormatter;
  const copy = (): ToneChartCopy => resolveChartCopy(read(options.locale));

  const colored = (): BarChartColoredSeries[] =>
    series().map((s, i) => ({ ...s, color: resolveChartColor(i, s.colorVar), rawIndex: i }));
  const visibleColored = (): BarChartColoredSeries[] => {
    const hidden = hiddenIds();
    return colored().filter((s) => !hidden.has(s.id));
  };
  const isEmpty = (): boolean =>
    labels().length === 0 || !series().some((s) => s.data.length > 0);
  const emptyText = (): string => read(options.emptyLabel) ?? copy().noData;

  const layout = (): BarChartLayout => {
    const hidden = hiddenIds();
    const visible = series().filter((s) => !hidden.has(s.id));
    return computeBarChartLayout({
      width: width(),
      height: read(options.height),
      labels: labels(),
      visible,
      orientation: orientation(),
      stacked: stackedProp(),
      normalized: normalized(),
      barRadius: read(options.barRadius),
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
    const fmt = read(options.tickFormatter);
    if (fmt) return fmt(tick);
    if (layout().normalized) return `${Math.round(tick)}%`;
    return formatDefaultChartYTick(tick, layout().span, true);
  };

  const categoryText = (label: string): string => {
    if (horizontal() && label.length > BAR_CHART_MAX_HORIZONTAL_LABEL) {
      return `${label.slice(0, BAR_CHART_MAX_HORIZONTAL_LABEL - 1)}…`;
    }
    return label;
  };

  const radii = () => axis.metrics().radii;
  const textSm = () => axis.metrics().text.sm ?? 13;

  const labelBox = (
    left: number,
    top: number,
    widthPx: number,
    align: TextStyle["textAlign"],
    fontWeight: number,
    color: string
  ): TextStyle => ({
    position: "absolute",
    left: Math.round(left),
    top: Math.round(top),
    width: Math.max(0, Math.round(widthPx)),
    textAlign: align,
    fontSize: BAR_CHART_TICK_FONT_SIZE,
    lineHeight: 16,
    fontWeight,
    color,
    fontVariant: ["tabular-nums"],
    numberOfLines: 1,
    pointerEvents: "none",
  });

  const bandLabelColor = (band: ToneChartThresholdBand): string =>
    band.colorVar ? resolveChartColor(0, band.colorVar) : toneColor("tone-warning");
  const refLabelColor = (rl: ToneChartReferenceLine): string =>
    rl.colorVar ? resolveChartColor(0, rl.colorVar) : toneColor("tone-ink-muted");

  return {
    axis,
    labels,
    series,
    colored,
    visibleColored,
    orientation,
    horizontal,
    hiddenIds,
    showLegend,
    stacked: isStacked,
    normalized,
    showValues,
    copy,
    isEmpty,
    emptyText,
    layout,
    hoverIndex,
    readout,
    tickText,
    categoryText,
    bandLabelColor,
    refLabelColor,
    valueText: (value: number): string => valueFormatter()(value),

    palette: barChartPalette,

    draw: (cx: CanvasRenderingContext2D | any, canvasWidth: number, canvasHeight: number): void => {
      if (!(canvasWidth > 0) || !(canvasHeight > 0)) return;
      const l = layout();
      const visible = visibleColored();
      cx.save();
      cx.scale(canvasWidth / l.width, canvasHeight / l.height);
      drawBarChart(cx, {
        layout: l,
        series: visible,
        hoverIdx: hoverIndex(),
        showGrid: showGrid(),
        showValues: showValues(),
        referenceLines: referenceLines(),
        thresholdBands: thresholdBands(),
        palette: barChartPalette(),
        resolveOverride: (override: string) => resolveChartColor(0, override),
      });
      cx.restore();
    },

    toggle: (id: string): Set<string> => toggleChartSeriesVisibility(hiddenIds(), series(), id),

    /** Value-axis tick items (position + text + style). */
    tickItems: (): Array<{ index: number; text: string; style: TextStyle }> => {
      const l = layout();
      return l.ticks.map((tick, index) => ({
        index,
        text: tickText(tick),
        style:
          l.horizontal
            ? labelBox(
                Math.max(0, Math.min(Math.max(0, l.width - 64), (l.tickPositions[index] ?? 0) - 32)),
                l.height - 22,
                64,
                "center",
                400,
                toneColor("tone-ink-faint")
              )
            : labelBox(
                0,
                (l.tickPositions[index] ?? 0) - 8,
                l.padLeft - 8,
                "right",
                400,
                toneColor("tone-ink-faint")
              ),
      }));
    },

    /** Category labels: every row when horizontal, thinned (64pt gap, last kept) when vertical. */
    categoryItems: (): Array<{ index: number; text: string; style: TextStyle }> => {
      const l = layout();
      const h = hoverIndex();
      const out: Array<{ index: number; text: string; style: TextStyle }> = [];
      labels().forEach((label, index) => {
        if (!l.horizontal && index % l.labelStep !== 0 && index !== l.count - 1) return;
        const slotStart = barChartSlotStart(l, index);
        const active = h === index;
        const color = active ? toneColor("tone-ink") : toneColor("tone-ink-faint");
        const weight = active ? 600 : 400;
        const style = l.horizontal
          ? labelBox(0, slotStart + l.slotSize / 2 - 8, l.padLeft - 8, "right", weight, color)
          : labelBox(slotStart + l.slotSize / 2 - 32, l.height - 22, 64, "center", weight, color);
        out.push({ index, text: categoryText(label), style });
      });
      return out;
    },

    bandLabelStyle: (band: ToneChartThresholdBand): TextStyle | null => {
      if (!band.label || !Number.isFinite(band.from) || !Number.isFinite(band.to)) return null;
      const l = layout();
      const p1 = barChartValueToPos(l, band.from);
      const p2 = barChartValueToPos(l, band.to);
      const start = Math.min(p1, p2);
      const len = Math.max(1, Math.abs(p2 - p1));
      const color = bandLabelColor(band);
      const style = l.horizontal
        ? labelBox(start, l.padTop - 2, len - 4, "right", 500, color)
        : labelBox(l.padLeft, start - 2, l.plotW - 4, "right", 500, color);
      return { ...style, opacity: 0.85 };
    },

    refLabelStyle: (rl: ToneChartReferenceLine): TextStyle | null => {
      if (!rl.label || !Number.isFinite(rl.value)) return null;
      const l = layout();
      const p = barChartValueToPos(l, rl.value);
      const color = refLabelColor(rl);
      return l.horizontal
        ? labelBox(p + 4, l.padTop - 2, l.width - (p + 4) - 4, "left", 500, color)
        : labelBox(l.padLeft, p - 17, l.plotW - 2, "right", 500, color);
    },

    /** Direct value labels, stacked totals and normalized % labels. */
    valueItems: (): BarChartValueItem[] => {
      if (!showValues()) return [];
      const l = layout();
      const visible = visibleColored();
      const fmt = valueFormatter();
      const items: BarChartValueItem[] = [];
      const secondary = () => toneColor("tone-ink-secondary");
      if (l.stacked && l.stackedLabels) {
        if (l.normalized) {
          l.stackedLabels.forEach((label, cIdx) => {
            const groupStart = barChartGroupStart(l, cIdx);
            label.segments.forEach((seg) => {
              if (!seg) return;
              const pFrom = barChartValueToPos(l, seg.from);
              const pTo = barChartValueToPos(l, seg.to);
              const start = Math.min(pFrom, pTo);
              const len = Math.max(1.5, Math.abs(pTo - pFrom));
              if (len < (l.horizontal ? 40 : 24) || l.barSize < 20) return;
              const cxMid = l.horizontal ? start + len / 2 : groupStart + l.barSize / 2;
              const cyMid = l.horizontal ? groupStart + l.barSize / 2 : start + len / 2;
              items.push({
                key: `pill-${cIdx}-${seg.id}`,
                testKey: `pill-${cIdx}-${seg.id}`,
                text: `${Math.round(seg.plotVal)}%`,
                style: labelBox(
                  cxMid - BAR_CHART_PILL_WIDTH / 2,
                  cyMid - 8,
                  BAR_CHART_PILL_WIDTH,
                  "center",
                  600,
                  toneColor("tone-ink")
                ),
              });
            });
          });
        } else {
          l.stackedLabels.forEach((label, cIdx) => {
            if (!(label.posAcc > 0)) return;
            const totalTop = barChartValueToPos(l, label.posAcc);
            const groupStart = barChartGroupStart(l, cIdx);
            const style = l.horizontal
              ? labelBox(totalTop + 6, groupStart + l.barSize / 2 - 8, 56, "left", 500, secondary())
              : labelBox(groupStart + l.barSize / 2 - 28, totalTop - 17, 56, "center", 500, secondary());
            items.push({
              key: `total-${cIdx}`,
              testKey: `total-${cIdx}`,
              text: fmt(label.posAcc),
              style,
            });
          });
        }
        return items;
      }
      for (let cIdx = 0; cIdx < l.count; cIdx++) {
        const groupStart = barChartGroupStart(l, cIdx);
        visible.forEach((s, vIdx) => {
          const val = s.data[cIdx];
          if (val === undefined || !Number.isFinite(val)) return;
          const offset = groupStart + vIdx * (l.barSize + l.barGap);
          const endPos = barChartValueToPos(l, val);
          const len = Math.max(2, Math.abs(endPos - l.zeroPos));
          const start = Math.min(l.zeroPos, endPos);
          let style: TextStyle;
          if (l.horizontal) {
            const top = offset + l.barSize / 2 - 8;
            style =
              val >= 0
                ? labelBox(start + len + 5, top, 56, "left", 500, secondary())
                : labelBox(start - 5 - 56, top, 56, "right", 500, secondary());
          } else {
            const baseline = val >= 0 ? start - 4 : start + len + 11;
            style = labelBox(groupStart + vIdx * (l.barSize + l.barGap) + l.barSize / 2 - 28, baseline - 12, 56, "center", 500, secondary());
          }
          items.push({
            key: `value-${cIdx}-${s.id}`,
            testKey: `value-${cIdx}-${s.id}`,
            text: fmt(val),
            style,
          });
        });
      }
      return items;
    },

    rootStyle: (): ViewStyle => ({
      width: "100%",
      flexDirection: "column",
      gap: 12,
      ...(read(options.style) ?? {}),
    }),
    legendStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 12,
    }),
    legendItemStyle: (hidden: boolean): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: radii().sm,
      opacity: hidden ? 0.42 : 1,
      cursor: "pointer",
      userSelect: "none",
    }),
    legendItemHoverStyle: (): ViewStyle => ({
      backgroundColor: toneColor("tone-bg-hover"),
    }),
    legendDotStyle: (color: string): ViewStyle => ({
      width: 8,
      height: 8,
      borderRadius: 4,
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
    focusVisibleStyle: (): ViewStyle => ({
      boxShadow: focusRing(),
      borderRadius: radii().sm,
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
      paddingHorizontal: 10,
      paddingVertical: 10,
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
      width: 6,
      height: 6,
      borderRadius: 3,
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
    /** Tooltip geometry: 168pt max width, 10pt top (tracks the slot when horizontal), 8pt margins. */
    tooltipMetrics: () => {
      const l = layout();
      const h = hoverIndex();
      const anchorX =
        h !== null ? (l.horizontal ? l.padLeft + l.plotW * 0.55 : l.padLeft + (h + 0.5) * l.slotSize) : null;
      const metrics = chartTooltipMetrics(l.width, l.height, anchorX, l.padLeft, l.plotW, BAR_CHART_TIP_WIDTH);
      if (h !== null && l.horizontal) {
        metrics.top = Math.max(8, Math.min(l.height - 88, l.padTop + h * l.slotSize));
      }
      return metrics;
    },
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

/** Re-export shared types convenience for consumers importing only the bar look. */
export type { ToneChartCopy, ToneChartPointClickPayload, ToneChartReferenceLine, ToneChartThresholdBand };
