/**
 * Shared chart foundation for the NSH Tone chart suite (charts arrive with
 * P2): curve data types, chart colour tokens, number/tick formatting, nice
 * linear scales, monotone/linear/step SVG path builders (ported from
 * d3-shape's curveMonotoneX), stacked bounds, pointer/keyboard hover index
 * resolution, legend toggling and the shared readout builder.
 *
 * Every colour comes from theme tokens (`tone-chart-1..8`). Override colours
 * accept a token name (`"tone-danger"`), a CSS variable (`"var(--tone-chart-4)"`)
 * or a raw `#hex` / `rgb()` value (never a colour literal in this file).
 */
import { toneColor } from "./common";
import { formatKpiNumber } from "./kpi-card";
import { isChineseLocale } from "./mobile-search-bar";

export type ToneChartCurve = "smooth" | "linear" | "step";

export interface ToneChartReferenceLine {
  value: number;
  label?: string;
  colorVar?: string;
  dashed?: boolean;
}

export interface ToneChartThresholdBand {
  from: number;
  to: number;
  label?: string;
  colorVar?: string;
}

export interface ToneChartPointClickPayload {
  index: number;
  label: string;
  values: Record<string, number>;
}

export interface ToneChartSeries {
  id: string;
  label: string;
  data: ReadonlyArray<number>;
  colorVar?: string;
  area?: boolean;
  dashed?: boolean;
}

/**
 * Multi-chart crosshair sync handle. NSH renders once, so every field is a
 * reactive accessor or setter rather than a snapshotted value.
 */
export interface ToneChartSyncState {
  /** Active synced index (`null` when none or out of range). */
  activeIndex: () => number | null;
  activeLabel: () => string | undefined;
  setActiveIndex: (index: number | null, label?: string) => void;
  /** `true` when reading from an enclosing `ToneChartSyncProvider`. */
  isSynced: boolean;
}

/** Default 8-step chart palette (Tone `--tone-chart-1..8`). */
export const CHART_COLOR_VARS = [
  "tone-chart-1",
  "tone-chart-2",
  "tone-chart-3",
  "tone-chart-4",
  "tone-chart-5",
  "tone-chart-6",
  "tone-chart-7",
  "tone-chart-8",
] as const;

/** Sequential chart palette (Tone `--tone-chart-seq-1..5`). */
export const CHART_SEQ_VARS = [
  "tone-chart-seq-1",
  "tone-chart-seq-2",
  "tone-chart-seq-3",
  "tone-chart-seq-4",
  "tone-chart-seq-5",
] as const;

/** Default chart height in points. */
export const CHART_DEFAULT_HEIGHT = 224;
/** Plot padding inside the chart wrapper: top 14, right 16, bottom 28, left 48. */
export const CHART_PAD_TOP = 14;
export const CHART_PAD_RIGHT = 16;
export const CHART_PAD_BOTTOM = 28;
export const CHART_PAD_LEFT = 48;
/** Minimum plot area (even when the container is narrower than the padding). */
export const CHART_MIN_PLOT = 80;
/** Floating tooltip width (clamped to the chart width) and top inset. */
export const CHART_TIP_WIDTH = 164;
export const CHART_TIP_MIN_WIDTH = 120;
export const CHART_TIP_TOP = 10;
export const CHART_TIP_MARGIN = 8;
/** Minimum horizontal space between X-axis labels before thinning. */
export const CHART_LABEL_MIN_GAP = 72;
/** Area fill opacity: baseline 0.14 → 0; stacked 0.24 → 0.04. */
export const CHART_AREA_ALPHA = 0.14;
export const CHART_STACKED_AREA_ALPHA = 0.24;
export const CHART_STACKED_AREA_BOTTOM_ALPHA = 0.04;
/** Threshold band fill opacity. */
export const CHART_BAND_ALPHA = 0.09;
/** Halo radius/opacity and dot radius for the hovered points. */
export const CHART_HOVER_HALO_RADIUS = 8.5;
export const CHART_HOVER_HALO_ALPHA = 0.14;
export const CHART_HOVER_DOT_RADIUS = 4.25;
/** Single-point marker radius. */
export const CHART_SINGLE_POINT_RADIUS = 4;
/** Tooltip anchor offset and side-switch threshold (62% across the plot). */
export const CHART_TIP_OFFSET = 12;
export const CHART_TIP_SIDE_RATIO = 0.62;
/** Default legend spacing (gap 12, item gap 6, dot 8). */
export const CHART_LEGEND_GAP = 12;
export const CHART_LEGEND_ITEM_GAP = 6;
export const CHART_LEGEND_DOT_SIZE = 8;

/** Built-in chart copy (`en` / `zh*`). */
export interface ToneChartCopy {
  noData: string;
  total: string;
}

/** Resolves built-in empty/total copy for the locale. */
export function resolveChartCopy(locale?: string | null): ToneChartCopy {
  return isChineseLocale(locale ?? undefined)
    ? { noData: "暂无数据", total: "合计" }
    : { noData: "No data", total: "Total" };
}

/** Default value formatter: grouped number, up to 3 decimals, U+2212 minus. */
export function defaultChartValueFormatter(value: number): string {
  return formatKpiNumber(value);
}

function formatChartCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "\u2212" : "";
  if (abs >= 1e12) return `${sign}${trimChartNumber(abs / 1e12, 2)}T`;
  if (abs >= 1e9) return `${sign}${trimChartNumber(abs / 1e9, 2)}B`;
  if (abs >= 1e6) return `${sign}${trimChartNumber(abs / 1e6, 2)}M`;
  return `${sign}${trimChartNumber(abs / 1e3, 2)}K`;
}

function trimChartNumber(value: number, maxDecimals: number): string {
  const decimals = value >= 100 ? 0 : value >= 10 ? Math.min(1, maxDecimals) : maxDecimals;
  const rounded = Number(value.toFixed(decimals));
  return formatKpiNumber(rounded);
}

/**
 * Default Y-axis tick label: `0`, compact (`1.2K`, `3M`) at ≥ 1000, else up to
 * 3/2/1/0 fraction digits depending on the axis span (`<0.05`, `<2`, `<5`).
 */
export function formatDefaultChartYTick(
  tick: number,
  span: number,
  asciiMinus = false
): string {
  if (!Number.isFinite(tick)) return "";
  if (Math.abs(tick) < 1e-9) return "0";
  const minus = asciiMinus ? "-" : "\u2212";
  if (Math.abs(tick) >= 1000) {
    const compact = formatChartCompact(Math.abs(tick));
    return tick < 0 ? `${minus}${compact}` : compact;
  }
  const s = Math.abs(span) || 1;
  const d = s < 0.05 ? 3 : s < 2 ? 2 : s < 5 ? 1 : 0;
  const val = d === 0 ? Math.round(tick) : Number(tick.toFixed(d));
  if (val === 0) return "0";
  return val < 0 ? `${minus}${formatKpiNumber(-val)}` : formatKpiNumber(val);
}

/** Resolves the curve mode: explicit `curve` wins, else `smooth` → smooth / linear. */
export function resolveChartCurve(curve?: ToneChartCurve | null, smooth = true): ToneChartCurve {
  if (curve === "smooth" || curve === "linear" || curve === "step") return curve;
  return smooth ? "smooth" : "linear";
}

/**
 * Resolves a series colour override: a token name, a `var(--token)` wrapper
 * or a raw `#hex` / `rgb()` / `hsl()` colour. Missing override cycles the
 * 8-step chart palette by index.
 */
export function resolveChartColor(index: number, override?: string | null): string {
  const raw = (override ?? "").trim();
  let token: string;
  if (raw.startsWith("var(--") && raw.endsWith(")")) token = raw.slice(6, -1);
  else if (raw) token = raw;
  else {
    const n = CHART_COLOR_VARS.length;
    token = CHART_COLOR_VARS[((index % n) + n) % n]!;
  }
  if (/^#[0-9a-fA-F]{3,8}$/.test(token)) return token;
  if (/^(?:rgb|hsl)a?\(/i.test(token)) return token;
  return toneColor(token);
}

/** Resolves a reference-line colour (override or `tone-border-strong`). */
export function resolveChartLineColor(override?: string | null): string {
  const raw = (override ?? "").trim();
  if (!raw) return toneColor("tone-border-strong");
  return resolveChartColor(0, raw);
}

/** Resolves a threshold-band colour (override or `tone-warning`). */
export function resolveChartBandColor(override?: string | null): string {
  const raw = (override ?? "").trim();
  if (!raw) return toneColor("tone-warning");
  return resolveChartColor(0, raw);
}

/** Extent of finite values (`undefined` when none). */
export function chartExtent(values: ReadonlyArray<number>): [number | undefined, number | undefined] {
  let min: number | undefined;
  let max: number | undefined;
  for (const v of values) {
    if (!Number.isFinite(v)) continue;
    if (min === undefined || v < min) min = v;
    if (max === undefined || v > max) max = v;
  }
  return [min, max];
}

export interface ChartNiceScale {
  min: number;
  max: number;
  ticks: number[];
}

function cleanChartNumber(value: number): number {
  const rounded = Number(value.toPrecision(12));
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Nice tick step for a linear domain (`d3.scaleLinear().nice(count)`):
 * step = 10^⌊log10(span/count)⌋ × {1, 2, 5, 10} by the √2 / √10 / √50
 * thresholds.
 */
export function chartTickStep(min: number, max: number, count: number): number {
  const span = max - min;
  if (!(span > 0) || !(count > 0) || !Number.isFinite(span)) return 0;
  const raw = span / count;
  const power = Math.floor(Math.log10(raw));
  const err = raw / Math.pow(10, power);
  const factor = err >= Math.sqrt(50) ? 10 : err >= Math.sqrt(10) ? 5 : err >= Math.sqrt(2) ? 2 : 1;
  return factor * Math.pow(10, power);
}

/** Rounds a domain outward to nice steps and lists its ticks. */
export function niceChartScale(min: number, max: number, count = 4): ChartNiceScale {
  let lo = Number.isFinite(min) ? min : 0;
  let hi = Number.isFinite(max) ? max : 100;
  if (hi <= lo) hi = lo + 1;
  const step = chartTickStep(lo, hi, count);
  if (!(step > 0) || !Number.isFinite(step)) {
    return { min: lo, max: hi, ticks: [cleanChartNumber(lo), cleanChartNumber(hi)] };
  }
  const niceMin = cleanChartNumber(Math.floor(lo / step + 1e-9) * step);
  const niceMax = cleanChartNumber(Math.ceil(hi / step - 1e-9) * step);
  const steps = Math.max(1, Math.round((niceMax - niceMin) / step));
  const ticks: number[] = [];
  for (let i = 0; i <= steps; i++) {
    ticks.push(cleanChartNumber(niceMin + i * step));
  }
  if (ticks.length < 3) {
    const out: number[] = [];
    for (let i = 0; i <= 4; i++) out.push(cleanChartNumber(niceMin + ((niceMax - niceMin) * i) / 4));
    return { min: niceMin, max: niceMax, ticks: out };
  }
  return { min: niceMin, max: niceMax, ticks };
}

export interface ChartDomainInput {
  labelCount: number;
  visible: ReadonlyArray<ToneChartSeries>;
  stacked?: boolean;
  /** Bar chart domain rules: positive-only max, 8% negative padding. */
  bar?: boolean;
  referenceLines?: ReadonlyArray<ToneChartReferenceLine>;
  thresholdBands?: ReadonlyArray<ToneChartThresholdBand>;
}

export interface ChartDomain {
  min: number;
  max: number;
  span: number;
  ticks: number[];
}

/**
 * Line/area chart value domain: non-stacked series values, or per-label
 * positive/negative stacked sums; reference lines and threshold bounds are
 * included so they stay in view. Positive domains pad 10% on top, negative
 * domains pad 5% below, then nice-round to 4 steps. Without any finite
 * value the domain is `[0, 100]`.
 */
export function computeChartDomain(input: ChartDomainInput): ChartDomain {
  const values: number[] = [];
  const count = Math.max(0, input.labelCount);
  if (input.stacked) {
    for (let i = 0; i < count; i++) {
      let pos = 0;
      let neg = 0;
      for (const s of input.visible) {
        const v = s.data[i];
        if (v === undefined || !Number.isFinite(v)) continue;
        if (v >= 0) pos += v;
        else neg += v;
      }
      values.push(pos, neg);
    }
  } else {
    for (const s of input.visible) {
      for (const v of s.data) {
        if (Number.isFinite(v)) values.push(v);
      }
    }
  }
  if (input.referenceLines) {
    for (const rl of input.referenceLines) {
      if (Number.isFinite(rl.value)) values.push(rl.value);
    }
  }
  if (input.thresholdBands) {
    for (const b of input.thresholdBands) {
      if (Number.isFinite(b.from)) values.push(b.from);
      if (Number.isFinite(b.to)) values.push(b.to);
    }
  }
  const [extMin, extMax] = chartExtent(values);
  const bar = input.bar === true;
  const rawMax = extMax !== undefined ? (bar ? Math.max(0, extMax) : extMax) : 100;
  const rawMin = extMin !== undefined ? Math.min(0, extMin) : 0;
  const sp = rawMax - rawMin || Math.abs(rawMax) || 1;
  const paddedMin = values.length && rawMin < 0 ? rawMin - sp * (bar ? 0.08 : 0.05) : rawMin;
  const paddedMax = values.length
    ? rawMax > 0
      ? rawMax + sp * 0.1
      : Math.max(0, rawMax)
    : 100;
  const nice = niceChartScale(paddedMin, paddedMax === paddedMin ? paddedMin + 1 : paddedMax, 4);
  return {
    min: nice.min,
    max: nice.max,
    span: Math.abs(nice.max - nice.min) || 1,
    ticks: nice.ticks,
  };
}

export interface ChartStackBounds {
  bases: number[];
  tops: number[];
}

/**
 * Cumulative stacked bounds per visible series: positive values stack above
 * 0, negative values stack below 0. Series shorter than the labels keep
 * their own length.
 */
export function computeChartStackBounds(
  visible: ReadonlyArray<ToneChartSeries>,
  labelCount: number
): ChartStackBounds[] {
  const pos = new Array<number>(Math.max(0, labelCount)).fill(0);
  const neg = new Array<number>(Math.max(0, labelCount)).fill(0);
  return visible.map((s) => {
    const bases: number[] = [];
    const tops: number[] = [];
    const len = Math.min(s.data.length, Math.max(0, labelCount));
    for (let i = 0; i < len; i++) {
      const v = s.data[i] ?? 0;
      if (v >= 0) {
        const b = pos[i] ?? 0;
        const t = b + v;
        pos[i] = t;
        bases.push(b);
        tops.push(t);
      } else {
        const b = neg[i] ?? 0;
        const t = b + v;
        neg[i] = t;
        bases.push(b);
        tops.push(t);
      }
    }
    return { bases, tops };
  });
}

export interface ChartPoint {
  x: number;
  y: number;
}

function fmtPath(n: number): string {
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? "0" : String(r);
}

function isFinitePoint(p: ChartPoint | undefined | null): p is ChartPoint {
  return !!p && Number.isFinite(p.x) && Number.isFinite(p.y);
}

/** Splits a point list into runs of consecutive finite points. */
export function chartFiniteRuns(points: ReadonlyArray<ChartPoint>): ChartPoint[][] {
  const runs: ChartPoint[][] = [];
  let run: ChartPoint[] = [];
  for (const p of points) {
    if (isFinitePoint(p)) run.push(p);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);
  return runs;
}

function linearSegments(points: ReadonlyArray<ChartPoint>): string[] {
  const out: string[] = [];
  for (let i = 1; i < points.length; i++) {
    const p = points[i]!;
    out.push(`L ${fmtPath(p.x)} ${fmtPath(p.y)}`);
  }
  return out;
}

function stepSegments(points: ReadonlyArray<ChartPoint>): string[] {
  const out: string[] = [];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]!;
    const p = points[i]!;
    out.push(`L ${fmtPath(p.x)} ${fmtPath(prev.y)}`);
    out.push(`L ${fmtPath(p.x)} ${fmtPath(p.y)}`);
  }
  return out;
}

function signOf(n: number): number {
  return n < 0 ? -1 : 1;
}

/**
 * Monotone cubic (Fritsch–Carlson) segments, ported from d3-shape's
 * `curveMonotoneX`: two points collapse to a straight line, three or more
 * emit cubic Béziers with one-sided end tangents.
 */
function monotoneSegments(points: ReadonlyArray<ChartPoint>): string[] {
  const n = points.length;
  if (n <= 1) return [];
  if (n === 2) {
    const p = points[1]!;
    return [`L ${fmtPath(p.x)} ${fmtPath(p.y)}`];
  }
  const out: string[] = [];
  let x0 = NaN;
  let y0 = NaN;
  let x1 = NaN;
  let y1 = NaN;
  let t0 = NaN;
  let stage = 0;
  const slope3 = (x2: number, y2: number): number => {
    const h0 = x1 - x0;
    const h1 = x2 - x1;
    const s0 = (y1 - y0) / (h0 || (h1 < 0 ? -0 : 0));
    const s1 = (y2 - y1) / (h1 || (h0 < 0 ? -0 : 0));
    const p = (s0 * h1 + s1 * h0) / (h0 + h1);
    return (signOf(s0) + signOf(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
  };
  const slope2 = (t: number): number => {
    const h = x1 - x0;
    return h ? (3 * (y1 - y0)) / h - t : t;
  };
  const emit = (startTangent: number, endTangent: number) => {
    const dx = (x1 - x0) / 3;
    const c1x = x0 + dx;
    const c1y = y0 + dx * startTangent;
    const c2x = x1 - dx;
    const c2y = y1 - dx * endTangent;
    out.push(`C ${fmtPath(c1x)} ${fmtPath(c1y)} ${fmtPath(c2x)} ${fmtPath(c2y)} ${fmtPath(x1)} ${fmtPath(y1)}`);
  };
  for (const p of points) {
    const x = p.x;
    const y = p.y;
    let t1 = NaN;
    if (x === x1 && y === y1) continue;
    if (stage === 0) {
      stage = 1;
    } else if (stage === 1) {
      stage = 2;
    } else if (stage === 2) {
      stage = 3;
      t1 = slope3(x, y);
      emit(slope2(t1), t1);
    } else {
      t1 = slope3(x, y);
      emit(t0, t1);
    }
    x0 = x1;
    x1 = x;
    y0 = y1;
    y1 = y;
    t0 = t1;
  }
  if (stage === 2) {
    out.push(`L ${fmtPath(x1)} ${fmtPath(y1)}`);
  } else if (stage === 3) {
    emit(t0, slope2(t0));
  }
  return out;
}

function curveSegments(points: ReadonlyArray<ChartPoint>, curve: ToneChartCurve): string[] {
  if (curve === "linear") return linearSegments(points);
  if (curve === "step") return stepSegments(points);
  return monotoneSegments(points);
}

/**
 * SVG path data (also accepted by NSH `Path2D`) for a line through finite
 * points. Non-finite points break the path into separate `M` subpaths.
 */
export function buildChartCurvePath(points: ReadonlyArray<ChartPoint>, curve: ToneChartCurve): string {
  if (points.length === 0) return "";
  const runs = chartFiniteRuns(points);
  if (runs.length === 0) return "";
  return runs
    .map((run) => `M ${fmtPath(run[0]!.x)} ${fmtPath(run[0]!.y)} ${curveSegments(run, curve).join(" ")}`.trim())
    .join(" ");
}

/**
 * Closed path between a top line and a baseline (`baseY`): the top curve,
 * down to the baseline at the last point, back to the first point, closed.
 */
export function buildChartBaselineAreaPath(
  points: ReadonlyArray<ChartPoint>,
  baseY: number,
  curve: ToneChartCurve
): string {
  if (!Number.isFinite(baseY)) return "";
  const runs = chartFiniteRuns(points);
  if (runs.length === 0) return "";
  return runs
    .map((run) => {
      const first = run[0]!;
      const last = run[run.length - 1]!;
      const top = `M ${fmtPath(first.x)} ${fmtPath(first.y)} ${curveSegments(run, curve).join(" ")}`.trim();
      return `${top} L ${fmtPath(last.x)} ${fmtPath(baseY)} L ${fmtPath(first.x)} ${fmtPath(baseY)} Z`;
    })
    .join(" ");
}

/**
 * Closed stacked area path between top points and base points: top curve
 * forward, base curve reversed (same interpolation), closed.
 */
export function buildChartStackAreaPath(
  topPoints: ReadonlyArray<ChartPoint>,
  basePoints: ReadonlyArray<ChartPoint>,
  curve: ToneChartCurve
): string {
  if (topPoints.length === 0 || basePoints.length === 0) return "";
  const pairs: Array<{ top: ChartPoint; base: ChartPoint | undefined }> = topPoints.map((top, i) => ({
    top,
    base: basePoints[i],
  }));
  const parts: string[] = [];
  let i = 0;
  while (i < pairs.length) {
    while (i < pairs.length && !(isFinitePoint(pairs[i]!.top) && isFinitePoint(pairs[i]!.base))) i++;
    const start = i;
    while (i < pairs.length && isFinitePoint(pairs[i]!.top) && isFinitePoint(pairs[i]!.base)) i++;
    if (i <= start) continue;
    const chunk = pairs.slice(start, i);
    const tops = chunk.map((c) => c.top);
    const bases = chunk.map((c) => c.base as ChartPoint);
    const first = tops[0]!;
    const topPath = `M ${fmtPath(first.x)} ${fmtPath(first.y)} ${curveSegments(tops, curve).join(" ")}`.trim();
    const reversedBases = bases.slice().reverse();
    const baseStart = reversedBases[0]!;
    const baseSegs = curveSegments(reversedBases, curve);
    const tail = `L ${fmtPath(baseStart.x)} ${fmtPath(baseStart.y)} ${baseSegs.join(" ")}`.trim();
    parts.push(`${topPath} ${tail} Z`);
  }
  return parts.join(" ");
}

/**
 * Nearest label index for a pointer x inside the plot (local x from the
 * overlay's left edge; a 12pt tolerance past either edge). `null` when out
 * of range or with no labels.
 */
export function resolveChartHoverIndex(plotX: number, plotW: number, count: number): number | null {
  if (!(count > 0) || !(plotW > 0) || !Number.isFinite(plotX)) return null;
  if (plotX < -12 || plotX > plotW + 12) return null;
  if (count === 1) return 0;
  const ratio = Math.max(0, Math.min(1, plotX / plotW));
  return Math.round(ratio * (count - 1));
}

/**
 * Keyboard hover navigation. Returns the next index, `null` for Escape, or
 * `undefined` when the key is not a chart key.
 */
export function nextChartHoverIndex(
  current: number | null,
  count: number,
  key: string,
  verticalKeys = false
): number | null | undefined {
  if (count <= 0) return undefined;
  if (key === "Escape") return null;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const inc = key === "ArrowRight" || (verticalKeys && key === "ArrowDown");
  const dec = key === "ArrowLeft" || (verticalKeys && key === "ArrowUp");
  if (inc) return current === null ? 0 : Math.min(count - 1, current + 1);
  if (dec) return current === null ? count - 1 : Math.max(0, current - 1);
  return undefined;
}

/**
 * Legend toggle: flipping a hidden id back on always works; hiding keeps at
 * least one series visible.
 */
export function toggleChartSeriesVisibility(
  hidden: ReadonlySet<string>,
  series: ReadonlyArray<{ id: string }>,
  id: string
): Set<string> {
  const next = new Set(hidden);
  if (next.has(id)) next.delete(id);
  else if (series.length - next.size > 1) next.add(id);
  return next;
}

/** Visible series in original order. */
export function visibleChartSeries<T extends { id: string; data: ReadonlyArray<number> }>(
  series: ReadonlyArray<T>,
  hidden: ReadonlySet<string>
): T[] {
  return series.filter((s) => !hidden.has(s.id));
}

/** Payload delivered by `onPointClick`: label, index and visible raw values. */
export function buildChartPointClickPayload(
  index: number,
  labels: ReadonlyArray<string>,
  series: ReadonlyArray<ToneChartSeries>
): ToneChartPointClickPayload {
  const values: Record<string, number> = {};
  for (const s of series) {
    const v = s.data[index];
    if (v !== undefined) values[s.id] = v;
  }
  return { index, label: labels[index] ?? String(index), values };
}

/**
 * Live-region readout for the hovered index: `"<label>: <series> <value>"`
 * joined with `", "`, or `""` when nothing is hovered.
 */
export function buildChartReadout(
  hoverIdx: number | null,
  labels: ReadonlyArray<string>,
  visible: ReadonlyArray<ToneChartSeries>,
  valueFormatter: (value: number) => string = defaultChartValueFormatter
): string {
  if (hoverIdx === null) return "";
  const label = labels[hoverIdx];
  if (label === undefined) return "";
  const parts = visible
    .filter((s) => s.data[hoverIdx] !== undefined)
    .map((s) => `${s.label} ${valueFormatter(s.data[hoverIdx]!)}`);
  return `${label}: ${parts.join(", ")}`;
}

/** Tooltip left offset: right of the crosshair up to 62% of the plot, else left of it; clamped to the chart. */
export function clampChartTipLeft(
  anchorX: number,
  padLeft: number,
  plotW: number,
  width: number,
  tipW: number
): number {
  const raw = anchorX < padLeft + plotW * CHART_TIP_SIDE_RATIO ? anchorX + CHART_TIP_OFFSET : anchorX - tipW - CHART_TIP_OFFSET;
  const maxLeft = Math.max(CHART_TIP_MARGIN, width - tipW - CHART_TIP_MARGIN);
  return Math.max(CHART_TIP_MARGIN, Math.min(maxLeft, raw));
}

/** Effective tooltip box metrics for a chart size and hover x. */
export interface ChartTooltipMetrics {
  width: number;
  left: number;
  top: number;
  maxHeight: number;
}

export function chartTooltipMetrics(
  width: number,
  height: number,
  anchorX: number | null,
  padLeft: number,
  plotW: number,
  tipWidthRequest: number = CHART_TIP_WIDTH
): ChartTooltipMetrics {
  const tipWidth = Math.min(
    tipWidthRequest,
    Math.max(CHART_TIP_MIN_WIDTH, width - CHART_TIP_MARGIN * 2)
  );
  const left = anchorX === null ? CHART_TIP_MARGIN : clampChartTipLeft(anchorX, padLeft, plotW, width, tipWidth);
  const top = Math.max(6, Math.min(CHART_TIP_TOP, Math.max(6, height - 72)));
  const maxHeight = Math.max(72, height - 16);
  return { width: tipWidth, left, top, maxHeight };
}

/** X-axis label thinning step: one label per 72pt of plot, at least 3 labels (plus the last). */
export function chartLabelStep(labelCount: number, plotW: number): number {
  if (!(labelCount > 0)) return 1;
  const slots = Math.max(3, Math.floor(plotW / CHART_LABEL_MIN_GAP));
  return Math.max(1, Math.ceil(labelCount / slots));
}

/** Index visibility under the thinning rule (every step-th plus always the first and last). */
export function chartXLabelVisible(index: number, labelCount: number, step: number): boolean {
  if (labelCount <= 0 || index < 0 || index >= labelCount) return false;
  return index % step === 0 || index === labelCount - 1;
}

/** X-axis label alignment: first start, last end, others centre (single point stays start). */
export function chartXLabelAlign(index: number, labelCount: number): "left" | "center" | "right" {
  if (index === 0) return "left";
  if (index === labelCount - 1) return "right";
  return "center";
}
