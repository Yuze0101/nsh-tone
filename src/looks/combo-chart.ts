/**
 * Combo chart look: dual Y-axis layout, domain rules, bar/line geometry,
 * Canvas drawing, hover/readout helpers and styles for `ToneComboChart`
 * (Tone's dual-axis bar + line combination chart ported to an NSH Canvas with
 * native Text/View overlays for both axis tick rows, axis captions, category
 * labels, reference-line labels, legend, tooltip and live region).
 *
 * Geometry follows Tone: 240pt default height; padding 14pt top (22pt with
 * axis captions) / 28 bottom / 48 left / 48 right when lines are visible
 * (else 16); 80pt minimum plot. Bars use the left axis (include-zero domain:
 * positive-only top, negative 8% pad, 10% top pad, nice 4 steps); lines use
 * the right axis (no forced zero: `!includeZero` pads 8% when non-zero or
 * zero; empty → [0, 100]). Grouped bars are 4–28pt wide with 3pt gaps,
 * stacked bars 56% of the slot clamped 8–40pt; line colours shift index 1
 * to index 3 (`tone-chart-4`) so a single bar series and the first line never
 * share chart-2. Bar opacity is 0.88 grouped / 0.9 stacked (0.42 when another
 * slot is hovered); lines are 2pt monotone/linear/step strokes (dashed
 * `[4, 4]` when `dashed`), single finite points 4pt with a 2pt surface ring.
 */
import { Path2D, type CanvasRenderingContext2D, type TextStyle, type ViewStyle } from "nsh";
import {
  buildChartCurvePath,
  chartExtent,
  chartTooltipMetrics,
  defaultChartValueFormatter,
  formatDefaultChartYTick,
  niceChartScale,
  resolveChartColor,
  resolveChartCopy,
  toggleChartSeriesVisibility,
  type ChartPoint,
  type ToneChartCurve,
  type ToneChartPointClickPayload,
  type ToneChartReferenceLine,
  type ToneChartSeries,
} from "./chart";
import type { ToneBarSeries } from "./bar-chart";
import { focusRing, read, toneColor, useLookAxis, type Live } from "./common";
import { glassSurfaceLook } from "./surface";

/** Combo-chart reference line bound to the left (bars) or right (lines) axis. */
export interface ToneComboReferenceLine extends ToneChartReferenceLine {
  axis?: "left" | "right";
}

/** Combo chart defaults and visual constants. */
export const COMBO_CHART_DEFAULT_HEIGHT = 240;
export const COMBO_CHART_DEFAULT_WIDTH = 480;
export const COMBO_CHART_PAD_TOP = 14;
export const COMBO_CHART_PAD_TOP_AXIS_LABEL = 22;
export const COMBO_CHART_PAD_BOTTOM = 28;
export const COMBO_CHART_PAD_LEFT = 48;
export const COMBO_CHART_PAD_RIGHT = 16;
export const COMBO_CHART_PAD_RIGHT_AXIS = 48;
export const COMBO_CHART_MIN_PLOT = 80;
export const COMBO_CHART_AXIS_LABEL_Y = 1;
export const COMBO_CHART_TICK_TOP_OFFSET = 8;
export const COMBO_CHART_CATEGORY_BOTTOM_OFFSET = 22;
export const COMBO_CHART_CATEGORY_WIDTH = 64;
export const COMBO_CHART_LABEL_MIN_GAP = 64;
export const COMBO_CHART_BAR_GAP = 3;
export const COMBO_CHART_STACK_MIN_BAR = 8;
export const COMBO_CHART_STACK_MAX_BAR = 40;
export const COMBO_CHART_STACK_SLOT_RATIO = 0.56;
export const COMBO_CHART_GROUP_MIN_BAR = 4;
export const COMBO_CHART_GROUP_MAX_BAR = 28;
export const COMBO_CHART_GROUP_SLOT_INSET = 12;
export const COMBO_CHART_GROUP_SLOT_RATIO = 0.2;
export const COMBO_CHART_BAR_OPACITY = 0.88;
export const COMBO_CHART_STACK_BAR_OPACITY = 0.9;
export const COMBO_CHART_BAR_DIM_OPACITY = 0.42;
export const COMBO_CHART_LINE_WIDTH = 2;
export const COMBO_CHART_LINE_DASH = [4, 4] as const;
export const COMBO_CHART_POINT_RADIUS = 4;
export const COMBO_CHART_POINT_STROKE = 2;
export const COMBO_CHART_REF_LINE_WIDTH = 1.25;
export const COMBO_CHART_REF_DASH = [4, 3] as const;
export const COMBO_CHART_REF_LABEL_TOP_OFFSET = 17;
export const COMBO_CHART_CROSSHAIR_DASH = [3, 3] as const;
export const COMBO_CHART_HOVER_HIGHLIGHT_RADIUS = 6;
export const COMBO_CHART_TICK_FONT_SIZE = 12;
export const COMBO_CHART_AXIS_LABEL_FONT_SIZE = 12;
export const COMBO_CHART_TIP_WIDTH = 176;
export const COMBO_CHART_TIP_PADDING = 10;
export const COMBO_CHART_TIP_LABEL_MARGIN = 6;
export const COMBO_CHART_HOVER_TOLERANCE = 12;
export const COMBO_CHART_BAR_MIN_HEIGHT = 2;
export const COMBO_CHART_STACK_MIN_HEIGHT = 1.5;
export const COMBO_CHART_LEGEND_GAP = 12;
export const COMBO_CHART_LEGEND_ITEM_GAP = 6;
export const COMBO_CHART_LEGEND_DOT_SIZE = 8;
export const COMBO_CHART_LEGEND_LINE_WIDTH = 2;
export const COMBO_CHART_LEGEND_LINE_END = 12;
export const COMBO_CHART_TOOLTIP_DOT_SIZE = 6;
export const COMBO_CHART_HIDDEN_OPACITY = 0.42;

/** Resolved axis scale: domain min/max, span and nice ticks (or interpolated fallback). */
export interface ComboAxisScale {
  minVal: number;
  maxVal: number;
  span: number;
  ticks: number[];
}

/**
 * Tone's dual-axis scale: `includeZero` forces zero into the domain (left
 * bar axis), otherwise the finite extent is padded. Empty input → [0, 100].
 */
export function computeComboAxisScale(
  values: ReadonlyArray<number>,
  includeZero = true
): ComboAxisScale {
  const finite = values.filter((v) => Number.isFinite(v));
  const [extMin, extMax] = chartExtent(finite);
  const rawMax = extMax !== undefined ? (includeZero ? Math.max(0, extMax) : extMax) : 100;
  const rawMin = extMin !== undefined ? (includeZero ? Math.min(0, extMin) : extMin) : 0;
  const sp = rawMax - rawMin || Math.abs(rawMax) || 1;
  const paddedMin =
    finite.length > 0 && (rawMin < 0 || !includeZero) ? rawMin - sp * 0.08 : rawMin;
  const paddedMax =
    finite.length > 0 ? (rawMax > 0 ? rawMax + sp * 0.1 : Math.max(0, rawMax)) : 100;
  const nice = niceChartScale(
    paddedMin,
    paddedMax === paddedMin ? paddedMin + 1 : paddedMax,
    4
  );
  const minVal = nice.min;
  const maxVal = nice.max;
  const span = Math.abs(maxVal - minVal) || 1;
  const ticks =
    nice.ticks.length >= 3
      ? nice.ticks
      : [0, 0.33, 0.66, 1].map((t) => minVal + (maxVal - minVal) * t);
  return { minVal, maxVal, span, ticks };
}

/** Resolved bar series with its colour and original index. */
export interface ComboColoredBar extends ToneBarSeries {
  kind: "bar";
  color: string;
  rawIndex: number;
}

/** Resolved line series with its colour and original index. */
export interface ComboColoredLine extends ToneChartSeries {
  kind: "line";
  color: string;
  rawIndex: number;
}

/** Colour index for a line: `barCount + idx`, with index 1 shifted to 3 (Tone rule). */
export function comboLineColorIndex(barCount: number, lineIndex: number): number {
  const idx = barCount + lineIndex;
  return idx === 1 ? 3 : idx;
}

/** Resolves bar and line series colours (bar cycle from index 0; lines after bars). */
export function resolveComboSeries(
  barSeries: ReadonlyArray<ToneBarSeries>,
  lineSeries: ReadonlyArray<ToneChartSeries>
): { bars: ComboColoredBar[]; lines: ComboColoredLine[] } {
  const bars: ComboColoredBar[] = barSeries.map((s, idx) => ({
    ...s,
    kind: "bar",
    color: resolveChartColor(idx, s.colorVar),
    rawIndex: idx,
  }));
  const lines: ComboColoredLine[] = lineSeries.map((s, idx) => ({
    ...s,
    kind: "line",
    color: resolveChartColor(comboLineColorIndex(barSeries.length, idx), s.colorVar),
    rawIndex: idx,
  }));
  return { bars, lines };
}

export interface ComboChartLayoutInput {
  width: number;
  height: number;
  labels: ReadonlyArray<string>;
  /** Visible bar series (hidden legend items excluded). */
  visibleBars: ReadonlyArray<ToneBarSeries>;
  /** Visible line series (hidden legend items excluded). */
  visibleLines: ReadonlyArray<ToneChartSeries>;
  stackedBars?: boolean;
  barRadius?: number;
  referenceLines?: ReadonlyArray<ToneComboReferenceLine>;
  leftAxisLabel?: string;
  rightAxisLabel?: string;
}

/** Dual-axis layout: paddings, scales, slot/bar geometry and label thinning. */
export interface ComboChartLayout {
  width: number;
  height: number;
  padTop: number;
  padBottom: number;
  padLeft: number;
  padRight: number;
  plotW: number;
  plotH: number;
  count: number;
  slotW: number;
  labelStep: number;
  leftScale: ComboAxisScale;
  rightScale: ComboAxisScale;
  hasBars: boolean;
  hasLines: boolean;
  barCount: number;
  barGap: number;
  barW: number;
  barGroupSpan: number;
  stacked: boolean;
  barRadius: number;
  leftZeroY: number;
  leftAxisLabel: string;
  rightAxisLabel: string;
  referenceLines: ReadonlyArray<ToneComboReferenceLine>;
}

/** Computes the dual-axis layout and both axis scales. */
export function computeComboChartLayout(input: ComboChartLayoutInput): ComboChartLayout {
  const width =
    Number.isFinite(input.width) && input.width > 0 ? input.width : COMBO_CHART_DEFAULT_WIDTH;
  const height =
    Number.isFinite(input.height) && input.height > 0
      ? input.height
      : COMBO_CHART_DEFAULT_HEIGHT;
  const labels = input.labels;
  const visibleBars = input.visibleBars;
  const visibleLines = input.visibleLines;
  const stacked = !!input.stackedBars;
  const barRadius =
    typeof input.barRadius === "number" && Number.isFinite(input.barRadius) && input.barRadius >= 0
      ? input.barRadius
      : 4;
  const leftAxisLabel = input.leftAxisLabel ?? "";
  const rightAxisLabel = input.rightAxisLabel ?? "";
  const referenceLines = input.referenceLines ?? [];

  const padTop = leftAxisLabel || rightAxisLabel ? COMBO_CHART_PAD_TOP_AXIS_LABEL : COMBO_CHART_PAD_TOP;
  const padBottom = COMBO_CHART_PAD_BOTTOM;
  const padLeft = COMBO_CHART_PAD_LEFT;
  const hasLines = visibleLines.length > 0;
  const padRight = hasLines ? COMBO_CHART_PAD_RIGHT_AXIS : COMBO_CHART_PAD_RIGHT;
  const plotW = Math.max(COMBO_CHART_MIN_PLOT, width - padLeft - padRight);
  const plotH = Math.max(COMBO_CHART_MIN_PLOT, height - padTop - padBottom);
  const count = labels.length;

  const leftDomainVals: number[] = [];
  if (stacked) {
    for (let i = 0; i < count; i++) {
      let pos = 0;
      let neg = 0;
      for (const s of visibleBars) {
        const raw = s.data[i];
        const v = raw !== undefined && Number.isFinite(raw) ? raw : 0;
        if (v >= 0) pos += v;
        else neg += v;
      }
      leftDomainVals.push(pos, neg);
    }
  } else {
    for (const s of visibleBars) {
      for (const v of s.data) {
        if (Number.isFinite(v)) leftDomainVals.push(v);
      }
    }
  }
  const rightDomainVals: number[] = [];
  for (const s of visibleLines) {
    for (const v of s.data) {
      if (Number.isFinite(v)) rightDomainVals.push(v);
    }
  }
  for (const rl of referenceLines) {
    if (rl.axis === "right") rightDomainVals.push(rl.value);
    else leftDomainVals.push(rl.value);
  }

  const leftScale = computeComboAxisScale(leftDomainVals, true);
  const rightScale = computeComboAxisScale(rightDomainVals, false);

  const slotW = count > 0 ? plotW / count : plotW;
  const barCount = Math.max(1, visibleBars.length);
  const barGap = !stacked && barCount > 1 ? COMBO_CHART_BAR_GAP : 0;
  const barW = stacked
    ? Math.max(
        COMBO_CHART_STACK_MIN_BAR,
        Math.min(COMBO_CHART_STACK_MAX_BAR, slotW * COMBO_CHART_STACK_SLOT_RATIO)
      )
    : Math.max(
        COMBO_CHART_GROUP_MIN_BAR,
        Math.min(
          COMBO_CHART_GROUP_MAX_BAR,
          (slotW -
            Math.min(COMBO_CHART_GROUP_SLOT_INSET, slotW * COMBO_CHART_GROUP_SLOT_RATIO) * 2 -
            barGap * (barCount - 1)) /
            barCount
        )
      );
  const barGroupSpan = stacked ? barW : barW * barCount + barGap * (barCount - 1);
  const labelStep = Math.max(
    1,
    Math.ceil(count / Math.max(3, Math.floor(plotW / COMBO_CHART_LABEL_MIN_GAP)))
  );
  const leftZeroY =
    padTop + plotH - ((0 - leftScale.minVal) / leftScale.span) * plotH;

  return {
    width,
    height,
    padTop,
    padBottom,
    padLeft,
    padRight,
    plotW,
    plotH,
    count,
    slotW,
    labelStep,
    leftScale,
    rightScale,
    hasBars: visibleBars.length > 0,
    hasLines,
    barCount,
    barGap,
    barW,
    barGroupSpan,
    stacked,
    barRadius,
    leftZeroY,
    leftAxisLabel,
    rightAxisLabel,
    referenceLines,
  };
}

/** Y on the left (bar) axis for a value. */
export function comboLeftY(layout: ComboChartLayout, value: number): number {
  if (!Number.isFinite(value)) return Number.NaN;
  return (
    layout.padTop +
    layout.plotH -
    ((value - layout.leftScale.minVal) / layout.leftScale.span) * layout.plotH
  );
}

/** Y on the right (line) axis for a value. */
export function comboRightY(layout: ComboChartLayout, value: number): number {
  if (!Number.isFinite(value)) return Number.NaN;
  return (
    layout.padTop +
    layout.plotH -
    ((value - layout.rightScale.minVal) / layout.rightScale.span) * layout.plotH
  );
}

/** Start X of the c-th category slot. */
export function comboSlotStart(layout: ComboChartLayout, index: number): number {
  return layout.padLeft + index * layout.slotW;
}

/** Centre X of the c-th category slot. */
export function comboSlotCenterX(layout: ComboChartLayout, index: number): number {
  return layout.padLeft + (index + 0.5) * layout.slotW;
}

/** Left X of the bar group inside the c-th slot. */
export function comboGroupStart(layout: ComboChartLayout, index: number): number {
  return comboSlotStart(layout, index) + (layout.slotW - layout.barGroupSpan) / 2;
}

/**
 * Pointer slot resolution from a local X coordinate: ±12pt tolerance past
 * the plot edges (clamped to the nearest edge slot); outside → null.
 */
export function resolveComboHoverSlot(x: number, layout: ComboChartLayout): number | null {
  if (layout.count <= 0 || !(layout.slotW > 0) || !Number.isFinite(x)) return null;
  const relX = x - layout.padLeft;
  if (relX < -COMBO_CHART_HOVER_TOLERANCE || relX > layout.plotW + COMBO_CHART_HOVER_TOLERANCE) {
    return null;
  }
  const slot = Math.floor(Math.max(0, relX) / layout.slotW);
  return Math.max(0, Math.min(layout.count - 1, slot));
}

/** One bar rectangle (rounded bar, stacked segment or grouped bar). */
export interface ComboBarRect {
  category: number;
  seriesIndex: number;
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  color: string;
  opacity: number;
  dimmed: boolean;
}

/**
 * Computes bar rectangles: stacked segments accumulate positive values above
 * zero and negatives below (last series index gets `min(barRadius, barW/2)`,
 * others 1.5pt, min height 1.5pt); grouped bars sit at
 * `groupStart + seriesIndex × (barW + barGap)` from the zero line (min 2pt,
 * radius `min(barRadius, barW/2)`). Opacity 0.9 stacked / 0.88 grouped, 0.42
 * when another category is hovered. Non-finite values skip their bar.
 */
export function comboBarRects(
  layout: ComboChartLayout,
  bars: ReadonlyArray<ToneBarSeries & { color: string }>,
  hoverIdx: number | null = null
): ComboBarRect[] {
  const out: ComboBarRect[] = [];
  if (layout.count <= 0 || bars.length === 0) return out;
  if (layout.stacked) {
    for (let c = 0; c < layout.count; c++) {
      let posAcc = 0;
      let negAcc = 0;
      const groupStart = comboGroupStart(layout, c);
      const dimmed = hoverIdx !== null && hoverIdx !== c;
      for (let bIdx = 0; bIdx < bars.length; bIdx++) {
        const s = bars[bIdx]!;
        const val = s.data[c];
        if (val === undefined || !Number.isFinite(val)) continue;
        const from = val >= 0 ? posAcc : negAcc;
        const to = from + val;
        if (val >= 0) posAcc = to;
        else negAcc = to;
        const pFrom = comboLeftY(layout, from);
        const pTo = comboLeftY(layout, to);
        const top = Math.min(pFrom, pTo);
        const h = Math.max(COMBO_CHART_STACK_MIN_HEIGHT, Math.abs(pTo - pFrom));
        out.push({
          category: c,
          seriesIndex: bIdx,
          id: s.id,
          x: groupStart,
          y: top,
          width: layout.barW,
          height: h,
          radius: bIdx === bars.length - 1 ? Math.min(layout.barRadius, layout.barW / 2) : 1.5,
          color: s.color,
          opacity: dimmed ? COMBO_CHART_BAR_DIM_OPACITY : COMBO_CHART_STACK_BAR_OPACITY,
          dimmed,
        });
      }
    }
    return out;
  }
  for (let c = 0; c < layout.count; c++) {
    const groupStart = comboGroupStart(layout, c);
    const dimmed = hoverIdx !== null && hoverIdx !== c;
    for (let bIdx = 0; bIdx < bars.length; bIdx++) {
      const s = bars[bIdx]!;
      const val = s.data[c];
      if (val === undefined || !Number.isFinite(val)) continue;
      const offset = groupStart + bIdx * (layout.barW + layout.barGap);
      const endY = comboLeftY(layout, val);
      const h = Math.max(COMBO_CHART_BAR_MIN_HEIGHT, Math.abs(endY - layout.leftZeroY));
      const top = Math.min(layout.leftZeroY, endY);
      out.push({
        category: c,
        seriesIndex: bIdx,
        id: s.id,
        x: offset,
        y: top,
        width: layout.barW,
        height: h,
        radius: Math.min(layout.barRadius, layout.barW / 2),
        color: s.color,
        opacity: dimmed ? COMBO_CHART_BAR_DIM_OPACITY : COMBO_CHART_BAR_OPACITY,
        dimmed,
      });
    }
  }
  return out;
}

/** Line points on the right axis (Y = NaN for missing or non-finite values). */
export function comboLinePoints(
  layout: ComboChartLayout,
  line: ToneChartSeries
): ChartPoint[] {
  return line.data.map((v, i) => ({
    x: comboSlotCenterX(layout, i),
    y: Number.isFinite(v) ? comboRightY(layout, v) : Number.NaN,
  }));
}

/**
 * Live readout: `"<label>: <bar name> <left value>, …, <line name> <right value>"`
 * for the hovered index (bars then lines), or `""` when nothing is hovered.
 */
export function buildComboReadout(
  hoverIdx: number | null,
  labels: ReadonlyArray<string>,
  visibleBars: ReadonlyArray<ToneBarSeries>,
  visibleLines: ReadonlyArray<ToneChartSeries>,
  leftFormatter: (value: number) => string = defaultChartValueFormatter,
  rightFormatter: (value: number) => string = defaultChartValueFormatter
): string {
  if (hoverIdx === null) return "";
  const label = labels[hoverIdx];
  if (label === undefined) return "";
  const parts = [
    ...visibleBars
      .filter((s) => s.data[hoverIdx] !== undefined)
      .map((s) => `${s.label} ${leftFormatter(s.data[hoverIdx]!)}`),
    ...visibleLines
      .filter((s) => s.data[hoverIdx] !== undefined)
      .map((s) => `${s.label} ${rightFormatter(s.data[hoverIdx]!)}`),
  ];
  return `${label}: ${parts.join(", ")}`;
}

/** Palette for the Canvas drawing. */
export interface ComboChartPalette {
  gridLine: string;
  hover: string;
  surface: string;
  referenceLine: string;
  crosshair: string;
}

export function comboChartPalette(): ComboChartPalette {
  return {
    gridLine: toneColor("tone-border-subtle"),
    hover: toneColor("tone-bg-hover"),
    surface: toneColor("tone-bg-surface"),
    referenceLine: toneColor("tone-border-strong"),
    crosshair: toneColor("tone-border-strong"),
  };
}

/** Everything `drawComboChart` needs, pre-resolved and reactive-free. */
export interface ComboChartDrawState {
  layout: ComboChartLayout;
  bars: ReadonlyArray<ToneBarSeries & { color: string }>;
  lines: ReadonlyArray<ToneChartSeries & { color: string }>;
  curve: ToneChartCurve;
  showGrid: boolean;
  hoverIdx: number | null;
  referenceLines?: ReadonlyArray<ToneComboReferenceLine>;
  palette: ComboChartPalette;
  resolveOverride?: (override: string) => string;
}

/**
 * Draws the combo chart in layout coordinates: horizontal grid lines from the
 * bars' left ticks (or the lines' right ticks when no bars are visible), the
 * 6pt hover slot band, bars (grouped / stacked with alpha), lines (or single
 * 4pt points with a 2pt surface ring), dashed reference lines, and finally the
 * dashed crosshair with 4pt surface-ringed dots on each visible line.
 */
export function drawComboChart(cx: CanvasRenderingContext2D | any, state: ComboChartDrawState): void {
  const l = state.layout;
  if (!(l.width > 0) || !(l.height > 0)) return;
  const hoverIdx =
    state.hoverIdx !== null && state.hoverIdx >= 0 && state.hoverIdx < l.count
      ? state.hoverIdx
      : null;

  cx.save();

  // 1. Grid lines (left ticks when bars exist, else right ticks).
  if (state.showGrid) {
    const gridTicks = l.hasBars ? l.leftScale.ticks : l.rightScale.ticks;
    cx.strokeStyle = state.palette.gridLine;
    cx.lineWidth = 1;
    for (const tick of gridTicks) {
      const y = l.hasBars ? comboLeftY(l, tick) : comboRightY(l, tick);
      if (!Number.isFinite(y)) continue;
      cx.beginPath();
      cx.moveTo(l.padLeft, y);
      cx.lineTo(l.padLeft + l.plotW, y);
      cx.stroke();
    }
  }

  // 2. Hover slot band.
  if (hoverIdx !== null) {
    const x = l.padLeft + hoverIdx * l.slotW + 2;
    const w = Math.max(0, l.slotW - 4);
    const r = COMBO_CHART_HOVER_HIGHLIGHT_RADIUS;
    cx.fillStyle = state.palette.hover;
    cx.beginPath();
    cx.roundRect(x, l.padTop, w, l.plotH, r);
    cx.fill();
  }

  // 3. Bars.
  const rects = comboBarRects(l, state.bars, hoverIdx);
  for (const rect of rects) {
    cx.globalAlpha = rect.opacity;
    cx.fillStyle = rect.color;
    cx.beginPath();
    cx.roundRect(rect.x, rect.y, rect.width, rect.height, rect.radius);
    cx.fill();
  }
  cx.globalAlpha = 1;

  // 4. Lines.
  for (const line of state.lines) {
    if (!line.data.length) continue;
    const pts = comboLinePoints(l, line);
    const finitePts = pts.filter((p) => Number.isFinite(p.y));
    if (finitePts.length === 0) continue;
    if (finitePts.length === 1) {
      const p = finitePts[0]!;
      cx.beginPath();
      cx.arc(p.x, p.y, COMBO_CHART_POINT_RADIUS, 0, Math.PI * 2);
      cx.fillStyle = line.color;
      cx.fill();
      cx.strokeStyle = state.palette.surface;
      cx.lineWidth = COMBO_CHART_POINT_STROKE;
      cx.lineCap = "butt";
      cx.stroke();
      continue;
    }
    const pathD = buildChartCurvePath(pts, state.curve);
    if (!pathD) continue;
    cx.strokeStyle = line.color;
    cx.lineWidth = COMBO_CHART_LINE_WIDTH;
    cx.lineCap = "round";
    cx.lineJoin = "round";
    cx.setLineDash(line.dashed ? [...COMBO_CHART_LINE_DASH] : []);
    cx.stroke(new Path2D(pathD));
    cx.setLineDash([]);
  }

  // 5. Reference lines (above bars/lines).
  for (const rl of state.referenceLines ?? []) {
    const y = rl.axis === "right" ? comboRightY(l, rl.value) : comboLeftY(l, rl.value);
    if (!Number.isFinite(y)) continue;
    const stroke =
      rl.colorVar && state.resolveOverride
        ? state.resolveOverride(rl.colorVar)
        : state.palette.referenceLine;
    cx.beginPath();
    cx.moveTo(l.padLeft, y);
    cx.lineTo(l.padLeft + l.plotW, y);
    cx.strokeStyle = stroke;
    cx.lineWidth = COMBO_CHART_REF_LINE_WIDTH;
    cx.lineCap = "butt";
    cx.setLineDash(rl.dashed === false ? [] : [...COMBO_CHART_REF_DASH]);
    cx.stroke();
    cx.setLineDash([]);
  }

  // 6. Crosshair and active line dots.
  if (hoverIdx !== null) {
    const hoverX = comboSlotCenterX(l, hoverIdx);
    cx.beginPath();
    cx.moveTo(hoverX, l.padTop);
    cx.lineTo(hoverX, l.padTop + l.plotH);
    cx.strokeStyle = state.palette.crosshair;
    cx.lineWidth = 1;
    cx.setLineDash([...COMBO_CHART_CROSSHAIR_DASH]);
    cx.stroke();
    cx.setLineDash([]);
    for (const line of state.lines) {
      const v = line.data[hoverIdx];
      if (v === undefined || !Number.isFinite(v)) continue;
      const y = comboRightY(l, v);
      if (!Number.isFinite(y)) continue;
      cx.beginPath();
      cx.arc(hoverX, y, COMBO_CHART_POINT_RADIUS, 0, Math.PI * 2);
      cx.fillStyle = state.palette.surface;
      cx.fill();
      cx.strokeStyle = line.color;
      cx.lineWidth = COMBO_CHART_POINT_STROKE;
      cx.lineCap = "butt";
      cx.stroke();
    }
  }

  cx.restore();
}

/** One legend row model. */
export interface ComboLegendItem {
  id: string;
  label: string;
  kind: "bar" | "line";
  color: string;
  hidden: boolean;
  itemStyle: ViewStyle;
  ariaLabel: string;
}

/** Reactive options for `comboChartLook`. */
export interface ComboChartLookOptions {
  width?: Live<number>;
  height?: Live<number | undefined>;
  labels?: Live<ReadonlyArray<string>>;
  barSeries?: Live<ReadonlyArray<ToneBarSeries>>;
  lineSeries?: Live<ReadonlyArray<ToneChartSeries>>;
  stackedBars?: Live<boolean | undefined>;
  curve?: Live<ToneChartCurve | undefined>;
  barRadius?: Live<number | undefined>;
  showGrid?: Live<boolean | undefined>;
  showLegend?: Live<boolean | undefined>;
  syncId?: Live<string | undefined>;
  referenceLines?: Live<ReadonlyArray<ToneComboReferenceLine> | undefined>;
  hiddenIds?: Live<ReadonlySet<string>>;
  hoverIdx?: Live<number | null>;
  leftAxisLabel?: Live<string | undefined>;
  rightAxisLabel?: Live<string | undefined>;
  leftTickFormatter?: Live<((value: number) => string) | undefined>;
  rightTickFormatter?: Live<((value: number) => string) | undefined>;
  leftValueFormatter?: Live<((value: number) => string) | undefined>;
  rightValueFormatter?: Live<((value: number) => string) | undefined>;
  ariaLabel?: Live<string | undefined>;
  emptyLabel?: Live<string | undefined>;
  locale?: Live<string | undefined>;
  clickable?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/**
 * Combo chart look: reactive option getters for colors/visibility, layout,
 * legend/tooltip/tick/label items, readout and all styles (root, legend,
 * plot wrap, canvas, axis captions/ticks/categories, reference labels,
 * tooltip parts, empty box, live region).
 */
export function comboChartLook(options: ComboChartLookOptions = {}) {
  const axis = useLookAxis();

  const labels = (): ReadonlyArray<string> => read(options.labels, []);
  const barSeries = (): ReadonlyArray<ToneBarSeries> => read(options.barSeries, []);
  const lineSeries = (): ReadonlyArray<ToneChartSeries> => read(options.lineSeries, []);
  const height = (): number => {
    const h = read(options.height);
    return typeof h === "number" && Number.isFinite(h) && h > 0 ? h : COMBO_CHART_DEFAULT_HEIGHT;
  };
  const width = (): number => {
    const w = read(options.width, COMBO_CHART_DEFAULT_WIDTH);
    return Number.isFinite(w) && w > 0 ? w : COMBO_CHART_DEFAULT_WIDTH;
  };
  const hiddenIds = (): ReadonlySet<string> => read(options.hiddenIds, new Set<string>());
  const stacked = (): boolean => !!read(options.stackedBars);
  const curve = (): ToneChartCurve => {
    const c = read(options.curve);
    return c === "linear" || c === "step" ? c : "smooth";
  };
  const barRadius = (): number | undefined => read(options.barRadius);
  const showGrid = (): boolean => read(options.showGrid, true) !== false;
  const showLegend = (): boolean => read(options.showLegend, true) !== false;
  const referenceLines = (): ReadonlyArray<ToneComboReferenceLine> =>
    read(options.referenceLines, []);
  const leftAxisLabel = (): string => read(options.leftAxisLabel, "");
  const rightAxisLabel = (): string => read(options.rightAxisLabel, "");
  const locale = (): string | undefined => read(options.locale);
  const copy = () => resolveChartCopy(locale());
  const ariaLabel = (): string =>
    read(options.ariaLabel) ?? "Dual-axis combination chart";
  const leftValueFormatter = (): ((value: number) => string) =>
    read(options.leftValueFormatter) ?? defaultChartValueFormatter;
  const rightValueFormatter = (): ((value: number) => string) =>
    read(options.rightValueFormatter) ?? defaultChartValueFormatter;

  const isEmpty = (): boolean =>
    labels().length === 0 ||
    (!barSeries().some((s) => s.data.length > 0) && !lineSeries().some((s) => s.data.length > 0));
  const emptyText = (): string => read(options.emptyLabel) ?? copy().noData;

  const coloredBars = (): ComboColoredBar[] => resolveComboSeries(barSeries(), lineSeries()).bars;
  const coloredLines = (): ComboColoredLine[] => resolveComboSeries(barSeries(), lineSeries()).lines;
  const visibleBars = (): ComboColoredBar[] => {
    const hidden = hiddenIds();
    return coloredBars().filter((s) => !hidden.has(s.id));
  };
  const visibleLines = (): ComboColoredLine[] => {
    const hidden = hiddenIds();
    return coloredLines().filter((s) => !hidden.has(s.id));
  };
  const allSeries = (): Array<ToneBarSeries | ToneChartSeries> => [
    ...coloredBars(),
    ...coloredLines(),
  ];
  const toggle = (id: string): Set<string> =>
    toggleChartSeriesVisibility(hiddenIds(), allSeries(), id) as Set<string>;

  const layout = (): ComboChartLayout =>
    computeComboChartLayout({
      width: width(),
      height: height(),
      labels: labels(),
      visibleBars: visibleBars(),
      visibleLines: visibleLines(),
      stackedBars: stacked(),
      barRadius: barRadius(),
      referenceLines: referenceLines(),
      leftAxisLabel: leftAxisLabel(),
      rightAxisLabel: rightAxisLabel(),
    });

  const hoverIndex = (): number | null => {
    const h = read(options.hoverIdx, null);
    const count = labels().length;
    if (h === null || !Number.isInteger(h) || h < 0 || h >= count) return null;
    return h;
  };

  // Tick / label formatters.
  const leftTickText = (tick: number, span: number): string => {
    const f = read(options.leftTickFormatter);
    return f ? f(tick) : formatDefaultChartYTick(tick, span);
  };
  const rightTickText = (tick: number, span: number): string => {
    const f = read(options.rightTickFormatter);
    return f ? f(tick) : formatDefaultChartYTick(tick, span);
  };

  // Readout.
  const readout = (): string =>
    buildComboReadout(
      hoverIndex(),
      labels(),
      visibleBars(),
      visibleLines(),
      leftValueFormatter(),
      rightValueFormatter()
    );

  // Legend items.
  const legendItems = (): ComboLegendItem[] => {
    const hidden = hiddenIds();
    const items: ComboLegendItem[] = [];
    for (const s of coloredBars()) {
      const isHidden = hidden.has(s.id);
      items.push({
        id: s.id,
        label: s.label,
        kind: "bar",
        color: s.color,
        hidden: isHidden,
        itemStyle: legendItemStyle(isHidden),
        ariaLabel: s.label,
      });
    }
    for (const s of coloredLines()) {
      const isHidden = hidden.has(s.id);
      items.push({
        id: s.id,
        label: s.label,
        kind: "line",
        color: s.color,
        hidden: isHidden,
        itemStyle: legendItemStyle(isHidden),
        ariaLabel: s.label,
      });
    }
    return items;
  };

  // Tooltip rows and metrics.
  const tooltipRows = (): Array<{
    id: string;
    kind: "bar" | "line";
    label: string;
    color: string;
    value: string;
  }> => {
    const idx = hoverIndex();
    if (idx === null) return [];
    const rows: Array<{
      id: string;
      kind: "bar" | "line";
      label: string;
      color: string;
      value: string;
    }> = [];
    for (const s of visibleBars()) {
      if (s.data[idx] === undefined) continue;
      rows.push({
        id: s.id,
        kind: "bar",
        label: s.label,
        color: s.color,
        value: leftValueFormatter()(s.data[idx]!),
      });
    }
    for (const s of visibleLines()) {
      if (s.data[idx] === undefined) continue;
      rows.push({
        id: s.id,
        kind: "line",
        label: s.label,
        color: s.color,
        value: rightValueFormatter()(s.data[idx]!),
      });
    }
    return rows;
  };
  const tooltipLabel = (): string => {
    const idx = hoverIndex();
    return idx === null ? "" : labels()[idx] ?? "";
  };
  const tooltipMetrics = () => {
    const l = layout();
    const idx = hoverIndex();
    const anchorX = idx === null ? null : comboSlotCenterX(l, idx);
    const metrics = chartTooltipMetrics(
      l.width,
      l.height,
      anchorX,
      l.padLeft,
      l.plotW,
      COMBO_CHART_TIP_WIDTH
    );
    return { ...metrics, top: 10 };
  };

  const radii = () => axis.metrics().radii;
  const textSm = () => axis.metrics().text.sm ?? 13;
  const weights = () => axis.metrics().weights;
  const tickLine = () => 16;

  const labelStyle = (
    left: number,
    top: number,
    boxWidth: number,
    align: TextStyle["textAlign"],
    fontWeight: number,
    color: string
  ): TextStyle => ({
    position: "absolute",
    left: Math.round(left),
    top: Math.round(top),
    width: Math.max(0, Math.round(boxWidth)),
    textAlign: align,
    fontSize: COMBO_CHART_TICK_FONT_SIZE,
    lineHeight: tickLine(),
    fontWeight,
    color,
    fontVariant: ["tabular-nums"],
    numberOfLines: 1,
    pointerEvents: "none",
  });

  const leftTicks = (): Array<{ index: number; text: string; style: TextStyle }> => {
    const l = layout();
    if (!l.hasBars) return [];
    return l.leftScale.ticks.map((tick, index) => ({
      index,
      text: leftTickText(tick, l.leftScale.span),
      style: labelStyle(
        0,
        comboLeftY(l, tick) - COMBO_CHART_TICK_TOP_OFFSET,
        l.padLeft - 8,
        "right",
        400,
        toneColor("tone-ink-faint")
      ),
    }));
  };

  const rightTicks = (): Array<{ index: number; text: string; style: TextStyle }> => {
    const l = layout();
    if (!l.hasLines) return [];
    const left = l.padLeft + l.plotW + 8;
    return l.rightScale.ticks.map((tick, index) => ({
      index,
      text: rightTickText(tick, l.rightScale.span),
      style: labelStyle(
        left,
        comboRightY(l, tick) - COMBO_CHART_TICK_TOP_OFFSET,
        Math.max(0, l.width - left),
        "left",
        400,
        toneColor("tone-ink-faint")
      ),
    }));
  };

  const categoryItems = (): Array<{ index: number; text: string; style: TextStyle }> => {
    const l = layout();
    const h = hoverIndex();
    const out: Array<{ index: number; text: string; style: TextStyle }> = [];
    labels().forEach((label, index) => {
      if (index % l.labelStep !== 0 && index !== l.count - 1) return;
      const active = h === index;
      out.push({
        index,
        text: label,
        style: labelStyle(
          comboSlotCenterX(l, index) - COMBO_CHART_CATEGORY_WIDTH / 2,
          l.height - COMBO_CHART_CATEGORY_BOTTOM_OFFSET,
          COMBO_CHART_CATEGORY_WIDTH,
          "center",
          active ? 600 : 400,
          active ? toneColor("tone-ink") : toneColor("tone-ink-faint")
        ),
      });
    });
    return out;
  };

  const refItems = (): Array<{ index: number; text: string; style: TextStyle }> => {
    const l = layout();
    const out: Array<{ index: number; text: string; style: TextStyle }> = [];
    l.referenceLines.forEach((rl, index) => {
      if (!rl.label) return;
      const y = rl.axis === "right" ? comboRightY(l, rl.value) : comboLeftY(l, rl.value);
      if (!Number.isFinite(y)) return;
      const right = rl.axis === "right";
      const color = rl.colorVar
        ? resolveChartColor(0, rl.colorVar)
        : toneColor("tone-ink-muted");
      out.push({
        index,
        text: rl.label,
        style: labelStyle(
          right ? l.padLeft : l.padLeft + 4,
          y - COMBO_CHART_REF_LABEL_TOP_OFFSET,
          Math.max(0, right ? l.plotW - 2 : l.plotW - 8),
          right ? "right" : "left",
          500,
          color
        ),
      });
    });
    return out;
  };

  const legendItemStyle = (hidden: boolean): ViewStyle => ({
    flexDirection: "row",
    alignItems: "center",
    gap: COMBO_CHART_LEGEND_ITEM_GAP,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii().sm,
    opacity: hidden ? COMBO_CHART_HIDDEN_OPACITY : 1,
    cursor: "pointer",
    userSelect: "none",
  });

  return {
    axis,
    labels,
    barSeries,
    lineSeries,
    height,
    width,
    hiddenIds,
    stacked,
    curve,
    showGrid,
    showLegend,
    referenceLines,
    leftAxisLabel,
    rightAxisLabel,
    copy,
    ariaLabel,
    leftValueFormatter,
    rightValueFormatter,
    isEmpty,
    emptyText,
    coloredBars,
    coloredLines,
    visibleBars,
    visibleLines,
    allSeries,
    toggle,
    layout,
    hoverIndex,
    readout,
    leftTickText,
    rightTickText,
    legendItems,
    tooltipRows,
    tooltipLabel,
    tooltipMetrics,
    palette: comboChartPalette,

    draw: (cx: CanvasRenderingContext2D | any, canvasWidth: number, canvasHeight: number): void => {
      const l = layout();
      if (!(canvasWidth > 0) || !(canvasHeight > 0)) return;
      cx.save();
      cx.scale(canvasWidth / l.width, canvasHeight / l.height);
      drawComboChart(cx, {
        layout: l,
        bars: visibleBars(),
        lines: visibleLines(),
        curve: curve(),
        showGrid: showGrid(),
        hoverIdx: hoverIndex(),
        referenceLines: referenceLines(),
        palette: comboChartPalette(),
        resolveOverride: (override: string) => resolveChartColor(0, override),
      });
      cx.restore();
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
      gap: COMBO_CHART_LEGEND_GAP,
    }),
    legendItemStyle,
    legendItemHoverStyle: (): ViewStyle => ({
      backgroundColor: toneColor("tone-bg-hover"),
    }),
    legendBarDotStyle: (color: string): ViewStyle => ({
      width: COMBO_CHART_LEGEND_DOT_SIZE,
      height: COMBO_CHART_LEGEND_DOT_SIZE,
      borderRadius: Math.round(radii().sm * 0.35),
      backgroundColor: color,
      flexShrink: 0,
    }),
    legendLineWrapStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
    }),
    legendLineMarkerStyle: (color: string): ViewStyle => ({
      width: COMBO_CHART_LEGEND_LINE_END,
      height: COMBO_CHART_LEGEND_LINE_WIDTH,
      borderRadius: COMBO_CHART_LEGEND_LINE_WIDTH / 2,
      backgroundColor: color,
    }),
    legendTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().medium ?? 500,
      lineHeight: Math.round(textSm() * 1.5),
      color: toneColor("tone-ink-secondary"),
      numberOfLines: 1,
    }),
    legendFocusStyle: (): ViewStyle => ({
      boxShadow: focusRing(),
      borderRadius: radii().sm,
    }),
    plotWrapStyle: (): ViewStyle => ({
      position: "relative",
      width: "100%",
      height: height(),
      userSelect: "none",
    }),
    canvasStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      pointerEvents: "none",
    }),
    axisLabelStyle: (right: boolean): TextStyle => {
      const l = layout();
      return {
        position: "absolute",
        left: right ? l.padLeft : l.padLeft,
        top: COMBO_CHART_AXIS_LABEL_Y,
        width: right ? l.plotW : Math.max(0, l.plotW * 0.5),
        textAlign: right ? "right" : "left",
        fontSize: COMBO_CHART_AXIS_LABEL_FONT_SIZE,
        lineHeight: 16,
        fontWeight: 500,
        color: toneColor("tone-ink-faint"),
        numberOfLines: 1,
        pointerEvents: "none",
      };
    },
    leftTicks,
    rightTicks,
    categoryItems,
    refItems,
    plotOverlayStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      borderRadius: radii().md,
      cursor: read(options.clickable) ? "pointer" : undefined,
    }),
    plotFocusStyle: (): ViewStyle => ({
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
      paddingHorizontal: COMBO_CHART_TIP_PADDING,
      paddingVertical: COMBO_CHART_TIP_PADDING,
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
      marginBottom: COMBO_CHART_TIP_LABEL_MARGIN,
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
      minWidth: 0,
    }),
    tooltipBarDotStyle: (color: string): ViewStyle => ({
      width: COMBO_CHART_TOOLTIP_DOT_SIZE,
      height: COMBO_CHART_TOOLTIP_DOT_SIZE,
      borderRadius: Math.round(radii().sm * 0.35),
      backgroundColor: color,
      flexShrink: 0,
    }),
    tooltipLineDotStyle: (color: string): ViewStyle => ({
      width: COMBO_CHART_TOOLTIP_DOT_SIZE,
      height: COMBO_CHART_TOOLTIP_DOT_SIZE,
      borderRadius: COMBO_CHART_TOOLTIP_DOT_SIZE / 2,
      backgroundColor: color,
      flexShrink: 0,
    }),
    tooltipNameTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().regular ?? 400,
      lineHeight: Math.round(textSm() * 1.4),
      color: toneColor("tone-ink-secondary"),
      numberOfLines: 1,
      flexShrink: 1,
    }),
    tooltipValueStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().semibold ?? 600,
      lineHeight: Math.round(textSm() * 1.4),
      color: toneColor("tone-ink"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
      flexShrink: 0,
    }),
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

export type { ToneChartPointClickPayload };
