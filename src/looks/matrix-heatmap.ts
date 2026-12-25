/**
 * Matrix heatmap look: 2D X × Y matrix layout, value domain, quantised cell
 * fills/ink, keyboard stepping, readout/copy and styles for `ToneMatrixHeatmap`
 * (Tone's 2D matrix heatmap ported to native NSH Views inside a horizontal
 * `Scroll`).
 *
 * Geometry follows Tone: a row-label column with `minmax(56px, 84px)` width
 * and `minmax(36px, 1fr)` data columns (36pt minimum), 4pt gaps, a 24pt
 * header row (13pt label line + 4pt bottom padding), 32pt data rows, cells
 * rounded to `radii.sm` and bordered `tone-border-subtle` (active: `tone-ink`
 * border + selected state; same-row/column crosshair: `tone-border-strong`),
 * `surface-muted` base fill, and `minHeight 140` empty box. Cell values are
 * normalised to the finite min..max range (`minValue`/`maxValue` override)
 * and quantised into 5 sequential levels (`tone-chart-seq-1..5`, level
 * `floor(ratio × 4.999)`); custom `colorVar` renders overlay fills at
 * `0.05` (ratio 0) or `0.1 + ratio × 0.84` opacity. Dark/light ink picks
 * `tone-ink`, `on-warning` (level 3, bright amber tokens) or `on-primary` /
 * `on-accent` (level 4, saturated tokens) for AA contrast.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { CHART_SEQ_VARS, resolveChartColor } from "./chart";
import { focusRing, read, toneColor, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";
import { formatToneNumber } from "./rolling-number";

/** One matrix heatmap cell (`x` column index, `y` row index). */
export interface ToneMatrixHeatmapCell {
  x: number;
  y: number;
  value: number;
  label?: string;
}

/** Range used by the matrix: `lo`, `hi` and `span = hi − lo || 1`. */
export interface MatrixHeatmapRange {
  lo: number;
  hi: number;
  span: number;
}

/** Resolved cell with quantised level, fill opacity and ink token. */
export interface ResolvedMatrixHeatmapCell extends ToneMatrixHeatmapCell {
  key: string;
  hasValue: boolean;
  ratio: number;
  level: number;
  fillOpacity: number;
  inkToken: string;
}

/** Layout metrics for the X × Y grid at a given container width. */
export interface MatrixHeatmapLayout {
  width: number;
  contentWidth: number;
  labelWidth: number;
  cellWidth: number;
  gap: number;
  headerHeight: number;
  rowHeight: number;
  columns: number;
  rows: number;
  height: number;
}

/** Localized strings for the matrix heatmap. */
export interface MatrixHeatmapCopy {
  gridAriaLabel: string;
  emptyAriaLabel: string;
  emptyText: string;
  rowHeader: string;
  rangePrefix: string;
}

export interface MatrixHeatmapCoord {
  x: number;
  y: number;
}

/** Tone defaults and constants. */
export const MATRIX_HEATMAP_DEFAULT_WIDTH = 480;
export const MATRIX_HEATMAP_LABEL_MIN_WIDTH = 56;
export const MATRIX_HEATMAP_LABEL_MAX_WIDTH = 84;
export const MATRIX_HEATMAP_CELL_MIN_WIDTH = 36;
export const MATRIX_HEATMAP_CELL_HEIGHT = 32;
export const MATRIX_HEATMAP_GAP = 4;
export const MATRIX_HEATMAP_HEADER_LINE_HEIGHT = 20;
export const MATRIX_HEATMAP_HEADER_PAD_BOTTOM = 4;
export const MATRIX_HEATMAP_SCROLL_PAD_BOTTOM = 4;
export const MATRIX_HEATMAP_SWATCH_WIDTH = 14;
export const MATRIX_HEATMAP_SWATCH_HEIGHT = 10;
export const MATRIX_HEATMAP_SWATCH_RADIUS_FACTOR = 0.35;
export const MATRIX_HEATMAP_EMPTY_MIN_HEIGHT = 140;
export const MATRIX_HEATMAP_OPACITIES = [0, 0.16, 0.36, 0.64, 0.94] as const;
export const MATRIX_HEATMAP_LEVEL_COUNT = MATRIX_HEATMAP_OPACITIES.length;
export const MATRIX_HEATMAP_LEVEL_STEPS = 4.999;
export const MATRIX_HEATMAP_FILL_MIN_OPACITY = 0.05;
export const MATRIX_HEATMAP_FILL_BASE_OPACITY = 0.1;
export const MATRIX_HEATMAP_FILL_SCALE = 0.84;
export const MATRIX_HEATMAP_INK_CONTRAST = 0.56;

/** Cell lookup key (`"<x>:<y>"`). */
export function matrixHeatmapKey(x: number, y: number): string {
  return `${x}:${y}`;
}

/**
 * Finite extent of the cells (min..max), with `minValue`/`maxValue` overrides;
 * an empty or all-non-finite input falls back to `0..1` and a flat range to
 * span 1 (Tone rules).
 */
export function computeMatrixHeatmapRange(
  cells: ReadonlyArray<ToneMatrixHeatmapCell>,
  minValue?: number,
  maxValue?: number
): MatrixHeatmapRange {
  let computedLo = Number.POSITIVE_INFINITY;
  let computedHi = Number.NEGATIVE_INFINITY;
  for (const c of cells) {
    if (!Number.isFinite(c.value)) continue;
    if (c.value < computedLo) computedLo = c.value;
    if (c.value > computedHi) computedHi = c.value;
  }
  const lo =
    typeof minValue === "number" && Number.isFinite(minValue)
      ? minValue
      : computedLo !== Number.POSITIVE_INFINITY
        ? computedLo
        : 0;
  const hi =
    typeof maxValue === "number" && Number.isFinite(maxValue)
      ? maxValue
      : computedHi !== Number.NEGATIVE_INFINITY
        ? computedHi
        : 1;
  const span = hi - lo || 1;
  return { lo, hi, span };
}

/** Normalised cell ratio clamped to 0..1 (non-finite values → 0). */
export function matrixHeatmapRatio(value: number, lo: number, span: number): number {
  if (!Number.isFinite(value)) return 0;
  const r = (value - lo) / (span || 1);
  return Math.max(0, Math.min(1, r));
}

/** Quantised level 0..4 (`floor(ratio × 4.999)`, clamped). */
export function matrixHeatmapLevel(ratio: number): number {
  if (!(ratio > 0)) return 0;
  const lvl = Math.floor(ratio * MATRIX_HEATMAP_LEVEL_STEPS);
  return Math.max(0, Math.min(MATRIX_HEATMAP_LEVEL_COUNT - 1, lvl));
}

/** Fill opacity for custom-coloured cells: 0 when missing, 0.05 at ratio 0, else 0.1 + ratio × 0.84. */
export function matrixHeatmapFillOpacity(hasValue: boolean, ratio: number): number {
  if (!hasValue) return 0;
  if (ratio === 0) return MATRIX_HEATMAP_FILL_MIN_OPACITY;
  return MATRIX_HEATMAP_FILL_BASE_OPACITY + ratio * MATRIX_HEATMAP_FILL_SCALE;
}

/** Sequential chart token for a level (0..4 → `tone-chart-seq-1..5`). */
export function matrixHeatmapSeqToken(level: number): string {
  const idx = Math.max(0, Math.min(CHART_SEQ_VARS.length - 1, Math.floor(level)));
  return CHART_SEQ_VARS[idx] ?? CHART_SEQ_VARS[0]!;
}

function normalizeColorVar(colorVar: string): string {
  return colorVar
    .trim()
    .replace(/^var\(/, "")
    .replace(/\)$/, "")
    .replace(/^--/, "");
}

/**
 * Ink token ensuring readable cell values: default sequential palette uses
 * `tone-ink` for levels 0–2, `on-warning` for level 3 and `on-primary` for
 * level 4; custom `colorVar` uses `tone-ink` below 0.56 fill opacity, then
 * `on-warning` for amber (chart-6 / warning), `on-accent` for saturated
 * mid/dark tokens (chart-4/5/7/8, accent, danger, info, success) and
 * `on-primary` otherwise (Tone's `resolveHeatmapCellInk`).
 */
export function matrixHeatmapInkToken(
  colorVar: string | undefined,
  level: number,
  fillOpacity: number
): string {
  const raw = (colorVar ?? "").trim();
  if (!raw) {
    if (level >= 4) return "tone-ink-on-primary";
    if (level === 3) return "tone-ink-on-warning";
    return "tone-ink";
  }
  if (fillOpacity < MATRIX_HEATMAP_INK_CONTRAST) return "tone-ink";
  const token = normalizeColorVar(raw);
  if (token.includes("tone-chart-6") || token.includes("tone-warning")) {
    return "tone-ink-on-warning";
  }
  if (
    token.includes("tone-chart-4") ||
    token.includes("tone-chart-5") ||
    token.includes("tone-chart-7") ||
    token.includes("tone-chart-8") ||
    token.includes("tone-accent") ||
    token.includes("tone-danger") ||
    token.includes("tone-info") ||
    token.includes("tone-success")
  ) {
    return "tone-ink-on-accent";
  }
  return "tone-ink-on-primary";
}

/**
 * Resolves raw cells into a last-wins map keyed `"x:y"` with normalised
 * ratio, sequential level, fill opacity and ink token. Cells with missing or
 * non-finite values are kept (`hasValue: false`, no fill) so their aria
 * labels still read `—`.
 */
export function resolveMatrixHeatmapCells(
  cells: ReadonlyArray<ToneMatrixHeatmapCell>,
  lo: number,
  span: number,
  colorVar?: string
): Map<string, ResolvedMatrixHeatmapCell> {
  const out = new Map<string, ResolvedMatrixHeatmapCell>();
  for (const c of cells) {
    const hasValue = Number.isFinite(c.value);
    const ratio = hasValue ? matrixHeatmapRatio(c.value, lo, span) : 0;
    const level = hasValue ? matrixHeatmapLevel(ratio) : 0;
    const fillOpacity = matrixHeatmapFillOpacity(hasValue, ratio);
    out.set(matrixHeatmapKey(c.x, c.y), {
      ...c,
      key: matrixHeatmapKey(c.x, c.y),
      hasValue,
      ratio,
      level,
      fillOpacity,
      inkToken: matrixHeatmapInkToken(colorVar, level, fillOpacity),
    });
  }
  return out;
}

/** Last-wins raw cell lookup keyed `"x:y"` (for click payloads). */
export function matrixHeatmapCellLookup(
  cells: ReadonlyArray<ToneMatrixHeatmapCell>
): Map<string, ToneMatrixHeatmapCell> {
  const out = new Map<string, ToneMatrixHeatmapCell>();
  for (const c of cells) out.set(matrixHeatmapKey(c.x, c.y), c);
  return out;
}

/**
 * Grid layout at a container width: label column grows 56→84pt first, then
 * the cells share the remainder (≥36pt each); narrower containers keep
 * 56 + 36pt columns and overflow horizontally (content width 56 + 40 × cols).
 */
export function computeMatrixHeatmapLayout(
  width: number,
  columns: number,
  rows: number
): MatrixHeatmapLayout {
  const w = Number.isFinite(width) && width > 0 ? width : MATRIX_HEATMAP_DEFAULT_WIDTH;
  const cols = Math.max(0, Math.floor(Number.isFinite(columns) ? columns : 0));
  const rws = Math.max(0, Math.floor(Number.isFinite(rows) ? rows : 0));
  const gap = MATRIX_HEATMAP_GAP;
  const cellMin = MATRIX_HEATMAP_CELL_MIN_WIDTH;
  const labelMin = MATRIX_HEATMAP_LABEL_MIN_WIDTH;
  const labelMax = MATRIX_HEATMAP_LABEL_MAX_WIDTH;
  const minContent = labelMin + cols * (gap + cellMin);
  const fullContent = labelMax + cols * (gap + cellMin);
  let labelWidth = labelMin;
  let cellWidth = cellMin;
  let contentWidth = w;
  if (cols > 0) {
    if (w >= fullContent) {
      labelWidth = labelMax;
      cellWidth = (w - labelMax - gap * cols) / cols;
      contentWidth = w;
    } else if (w >= minContent) {
      labelWidth = w - cols * (gap + cellMin);
      cellWidth = cellMin;
      contentWidth = w;
    } else {
      labelWidth = labelMin;
      cellWidth = cellMin;
      contentWidth = minContent;
    }
  }
  const headerHeight = MATRIX_HEATMAP_HEADER_LINE_HEIGHT + MATRIX_HEATMAP_HEADER_PAD_BOTTOM;
  const rowHeight = MATRIX_HEATMAP_CELL_HEIGHT;
  const height =
    headerHeight +
    MATRIX_HEATMAP_SCROLL_PAD_BOTTOM +
    (rws > 0 ? gap + rws * rowHeight + (rws - 1) * gap : 0);
  return {
    width: w,
    contentWidth,
    labelWidth,
    cellWidth,
    gap,
    headerHeight,
    rowHeight,
    columns: cols,
    rows: rws,
    height,
  };
}

/**
 * Roving keyboard target: ArrowRight/Left change x, ArrowDown/Up change y
 * (clamped to the grid), Home → x 0, End → last x; other keys → undefined.
 */
export function nextMatrixHeatmapCoord(
  x: number,
  y: number,
  columns: number,
  rows: number,
  key: string
): MatrixHeatmapCoord | undefined {
  if (!(columns > 0) || !(rows > 0)) return undefined;
  let nx = Math.max(0, Math.min(columns - 1, x));
  let ny = Math.max(0, Math.min(rows - 1, y));
  switch (key) {
    case "ArrowRight":
      nx = Math.min(columns - 1, nx + 1);
      break;
    case "ArrowLeft":
      nx = Math.max(0, nx - 1);
      break;
    case "ArrowDown":
      ny = Math.min(rows - 1, ny + 1);
      break;
    case "ArrowUp":
      ny = Math.max(0, ny - 1);
      break;
    case "Home":
      nx = 0;
      break;
    case "End":
      nx = columns - 1;
      break;
    default:
      return undefined;
  }
  return { x: nx, y: ny };
}

/** Cell aria label: `"<y> × <x>: <value|—>[ unit]"`. */
export function matrixHeatmapCellLabel(
  yLabel: string,
  xLabel: string,
  valueText: string,
  unitLabel?: string
): string {
  return `${yLabel} × ${xLabel}: ${valueText}${unitLabel ? ` ${unitLabel}` : ""}`;
}

/** Localized copy (zh for `zh*`, English otherwise). */
export function resolveMatrixHeatmapCopy(locale?: string | null): MatrixHeatmapCopy {
  const zh = isChineseLocale(locale ?? undefined);
  return zh
    ? {
        gridAriaLabel: "二维矩阵热力图",
        emptyAriaLabel: "矩阵热力图",
        emptyText: "暂无数据",
        rowHeader: "行",
        rangePrefix: "区间",
      }
    : {
        gridAriaLabel: "2D matrix heatmap",
        emptyAriaLabel: "Matrix heatmap",
        emptyText: "No data",
        rowHeader: "Row",
        rangePrefix: "Range",
      };
}

/** Reactive options for `matrixHeatmapLook`. */
export interface MatrixHeatmapLookOptions {
  width?: Live<number>;
  xLabels?: Live<ReadonlyArray<string>>;
  yLabels?: Live<ReadonlyArray<string>>;
  cells?: Live<ReadonlyArray<ToneMatrixHeatmapCell>>;
  colorVar?: Live<string | undefined>;
  showValues?: Live<boolean | undefined>;
  valueFormatter?: Live<((value: number) => string) | undefined>;
  unitLabel?: Live<string | undefined>;
  minValue?: Live<number | undefined>;
  maxValue?: Live<number | undefined>;
  ariaLabel?: Live<string | undefined>;
  emptyLabel?: Live<string | undefined>;
  locale?: Live<string | undefined>;
  hovered?: Live<MatrixHeatmapCoord | null>;
  focus?: Live<MatrixHeatmapCoord>;
  clickable?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** One column / row descriptor for the matrix renderer. */
export interface MatrixHeatmapColumn {
  index: number;
  label: string;
}

/**
 * Matrix heatmap look: reactive option getters for layout, range, cells,
 * tooltip-like readout pieces, aria labels, legend swatches and all styles
 * (root, top bar, readout, legend, grid/scroll, header/row labels, cells,
 * fills, ink, swatches, empty box).
 */
export function matrixHeatmapLook(options: MatrixHeatmapLookOptions = {}) {
  const axis = useLookAxis();

  const xLabels = (): ReadonlyArray<string> => read(options.xLabels, []);
  const yLabels = (): ReadonlyArray<string> => read(options.yLabels, []);
  const cells = (): ReadonlyArray<ToneMatrixHeatmapCell> => read(options.cells, []);
  const colorVar = (): string | undefined => {
    const raw = read(options.colorVar);
    return raw && raw.trim() ? raw.trim() : undefined;
  };
  const showValues = (): boolean => read(options.showValues, true) !== false;
  const unitLabel = (): string => read(options.unitLabel, "");
  const locale = (): string | undefined => read(options.locale);
  const copy = (): MatrixHeatmapCopy => resolveMatrixHeatmapCopy(locale());
  const hovered = (): MatrixHeatmapCoord | null => read(options.hovered, null);
  const focus = (): MatrixHeatmapCoord => read(options.focus, { x: 0, y: 0 });
  const width = (): number => {
    const w = read(options.width, MATRIX_HEATMAP_DEFAULT_WIDTH);
    return Number.isFinite(w) && w > 0 ? w : MATRIX_HEATMAP_DEFAULT_WIDTH;
  };

  const gridAriaLabel = (): string => read(options.ariaLabel) ?? copy().gridAriaLabel;
  const emptyAriaLabel = (): string => read(options.ariaLabel) ?? copy().emptyAriaLabel;
  const emptyText = (): string => read(options.emptyLabel) ?? copy().emptyText;
  const isEmpty = (): boolean => xLabels().length === 0 || yLabels().length === 0;

  const range = (): MatrixHeatmapRange =>
    computeMatrixHeatmapRange(cells(), read(options.minValue), read(options.maxValue));
  const resolved = (): Map<string, ResolvedMatrixHeatmapCell> => {
    const rg = range();
    return resolveMatrixHeatmapCells(cells(), rg.lo, rg.span, colorVar());
  };
  const rawLookup = (): Map<string, ToneMatrixHeatmapCell> => matrixHeatmapCellLookup(cells());
  const cellAt = (x: number, y: number): ResolvedMatrixHeatmapCell | undefined =>
    resolved().get(matrixHeatmapKey(x, y));
  const rawCellAt = (x: number, y: number): ToneMatrixHeatmapCell | undefined =>
    rawLookup().get(matrixHeatmapKey(x, y));

  const layout = (): MatrixHeatmapLayout =>
    computeMatrixHeatmapLayout(width(), xLabels().length, yLabels().length);
  const focusCoord = (): MatrixHeatmapCoord => {
    const f = focus();
    const cols = xLabels().length;
    const rows = yLabels().length;
    return {
      x: cols > 0 ? Math.max(0, Math.min(cols - 1, Math.floor(f.x))) : 0,
      y: rows > 0 ? Math.max(0, Math.min(rows - 1, Math.floor(f.y))) : 0,
    };
  };

  const format = (value: number): string => {
    const f = read(options.valueFormatter);
    return f ? f(value) : formatToneNumber(value, { locale: locale() });
  };
  const rangeText = (): string => {
    const rg = range();
    const unit = unitLabel();
    return `${copy().rangePrefix} ${format(rg.lo)} – ${format(rg.hi)}${unit ? ` ${unit}` : ""}`;
  };

  const active = (): {
    x: number;
    y: number;
    xLabel: string;
    yLabel: string;
    cell: ResolvedMatrixHeatmapCell | undefined;
  } | null => {
    const h = hovered();
    if (!h) return null;
    const xl = xLabels()[h.x];
    const yl = yLabels()[h.y];
    if (xl === undefined || yl === undefined) return null;
    return { x: h.x, y: h.y, xLabel: xl, yLabel: yl, cell: cellAt(h.x, h.y) };
  };
  const activeLabel = (): string => {
    const a = active();
    return a ? `${a.yLabel} × ${a.xLabel}` : "";
  };
  const activeValue = (): string => {
    const a = active();
    if (!a) return "";
    const v = a.cell && a.cell.hasValue ? format(a.cell.value) : "—";
    const unit = unitLabel();
    return `${v}${a.cell && unit ? ` ${unit}` : ""}`;
  };
  const activeNote = (): string => {
    const a = active();
    return a?.cell?.label ?? "";
  };
  const readoutText = (): string => {
    const a = active();
    if (!a) return rangeText();
    const note = activeNote();
    return `${activeLabel()} · ${activeValue()}${note ? ` · ${note}` : ""}`;
  };

  const isHovered = (x: number, y: number): boolean => {
    const h = hovered();
    return h !== null && h.x === x && h.y === y;
  };
  const isCrosshair = (x: number, y: number): boolean => {
    const h = hovered();
    return h !== null && !(h.x === x && h.y === y) && (h.x === x || h.y === y);
  };

  const cellAriaLabel = (x: number, y: number): string => {
    const c = cellAt(x, y);
    const valueText = c && c.hasValue ? format(c.value) : "—";
    return matrixHeatmapCellLabel(yLabels()[y] ?? "", xLabels()[x] ?? "", valueText, unitLabel());
  };
  const cellValueText = (x: number, y: number): string => {
    const c = cellAt(x, y);
    return c && c.hasValue ? format(c.value) : "";
  };
  const cellHasValue = (x: number, y: number): boolean => {
    const c = cellAt(x, y);
    return !!c && c.hasValue;
  };
  const cellShowValue = (x: number, y: number): boolean => showValues() && cellHasValue(x, y);
  const cellFillVisible = (x: number, y: number): boolean => cellHasValue(x, y);
  const cellFill = (x: number, y: number): { color: string; opacity: number | undefined } | null => {
    const c = cellAt(x, y);
    if (!c || !c.hasValue) return null;
    const raw = colorVar();
    if (raw) return { color: resolveChartColor(0, raw), opacity: c.fillOpacity };
    return { color: toneColor(matrixHeatmapSeqToken(c.level)), opacity: undefined };
  };
  const cellFillStyle = (x: number, y: number): ViewStyle => {
    const fill = cellFill(x, y);
    return {
      position: "absolute",
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
      backgroundColor: fill?.color,
      opacity: fill?.opacity,
    };
  };
  const cellInk = (x: number, y: number): string => {
    const c = cellAt(x, y);
    return toneColor(c ? c.inkToken : "tone-ink");
  };
  const isCellFocusable = (x: number, y: number): boolean => {
    const f = focusCoord();
    return f.x === x && f.y === y;
  };
  const cellClickable = (x: number, y: number): boolean =>
    !!read(options.clickable) && rawCellAt(x, y) !== undefined;

  const radii = () => axis.metrics().radii;
  const textSm = () => axis.metrics().text.sm ?? 13;
  const weights = () => axis.metrics().weights;
  const lineHeight = (): number => Math.round(textSm() * 1.5);
  const swatchRadius = (): number =>
    Math.max(1, Math.round(radii().sm * MATRIX_HEATMAP_SWATCH_RADIUS_FACTOR));
  const cellRadius = (): number => radii().sm;

  const legendSwatches = (): Array<{
    level: number;
    opacity: number;
    visible: boolean;
    style: ViewStyle;
    fillStyle: ViewStyle;
  }> => {
    const raw = colorVar();
    return MATRIX_HEATMAP_OPACITIES.map((opacity, level) => ({
      level,
      opacity,
      visible: raw ? opacity > 0 : true,
      style: swatchStyle(),
      fillStyle: swatchFillStyle(level),
    }));
  };

  const swatchStyle = (): ViewStyle => ({
    position: "relative",
    width: MATRIX_HEATMAP_SWATCH_WIDTH,
    height: MATRIX_HEATMAP_SWATCH_HEIGHT,
    borderRadius: swatchRadius(),
    borderWidth: 1,
    borderColor: toneColor("tone-border-subtle"),
    backgroundColor: toneColor("tone-bg-muted"),
    overflow: "hidden",
  });
  const swatchFillStyle = (level: number): ViewStyle => {
    const lvl = Math.max(0, Math.min(MATRIX_HEATMAP_OPACITIES.length - 1, Math.floor(level)));
    const raw = colorVar();
    return {
      position: "absolute",
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
      backgroundColor: raw
        ? resolveChartColor(0, raw)
        : toneColor(matrixHeatmapSeqToken(lvl)),
      opacity: raw ? MATRIX_HEATMAP_OPACITIES[lvl] : undefined,
    };
  };

  return {
    axis,
    xLabels,
    yLabels,
    cells,
    colorVar,
    showValues,
    unitLabel,
    locale,
    copy,
    gridAriaLabel,
    emptyAriaLabel,
    emptyText,
    isEmpty,
    range,
    rangeText,
    resolved,
    cellAt,
    rawCellAt,
    layout,
    focusCoord,
    format,
    active,
    activeLabel,
    activeValue,
    activeNote,
    readoutText,
    isHovered,
    isCrosshair,
    cellAriaLabel,
    cellValueText,
    cellHasValue,
    cellShowValue,
    cellFillVisible,
    cellFill,
    cellFillStyle,
    cellInk,
    isCellFocusable,
    cellClickable,
    columns: (): MatrixHeatmapColumn[] =>
      xLabels().map((label, index) => ({ index, label })),
    rows: (): MatrixHeatmapColumn[] => yLabels().map((label, index) => ({ index, label })),
    legendSwatches,

    rootStyle: (): ViewStyle => ({
      width: "100%",
      flexDirection: "column",
      gap: 12,
      ...(read(options.style) ?? {}),
    }),
    topStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    }),
    readoutStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 6,
      minHeight: MATRIX_HEATMAP_HEADER_LINE_HEIGHT,
      flexShrink: 1,
    }),
    rangeTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      color: toneColor("tone-ink-muted"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    activeLabelStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      fontWeight: weights().medium ?? 500,
      color: toneColor("tone-ink"),
      numberOfLines: 1,
    }),
    activeValueStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      fontWeight: weights().semibold ?? 600,
      color: toneColor("tone-ink"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    activeNoteStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      color: toneColor("tone-ink-muted"),
      numberOfLines: 1,
    }),
    sepStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      color: toneColor("tone-ink-faint"),
    }),
    legendStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    }),
    legendTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      color: toneColor("tone-ink-faint"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    swatchStyle,
    swatchFillStyle,
    scrollStyle: (): ViewStyle => ({
      width: "100%",
      paddingBottom: MATRIX_HEATMAP_SCROLL_PAD_BOTTOM,
    }),
    gridStyle: (): ViewStyle => {
      const l = layout();
      return {
        flexDirection: "column",
        gap: l.gap,
        width: l.contentWidth,
        alignSelf: "flex-start",
      };
    },
    rowStyle: (kind: "header" | "body"): ViewStyle => {
      const l = layout();
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: l.gap,
        width: l.contentWidth,
        height: kind === "header" ? l.headerHeight : l.rowHeight,
      };
    },
    cornerStyle: (): ViewStyle => {
      const l = layout();
      return {
        width: l.labelWidth,
        height: l.headerHeight,
        flexShrink: 0,
      };
    },
    xHeaderStyle: (index: number): TextStyle => {
      const l = layout();
      const h = hovered();
      const activeCol = h !== null && h.x === index;
      return {
        width: l.cellWidth,
        height: l.headerHeight,
        paddingHorizontal: 4,
        paddingBottom: MATRIX_HEATMAP_HEADER_PAD_BOTTOM,
        textAlign: "center",
        fontSize: textSm(),
        lineHeight: MATRIX_HEATMAP_HEADER_LINE_HEIGHT,
        fontWeight: activeCol ? weights().semibold ?? 600 : weights().medium ?? 500,
        color: activeCol ? toneColor("tone-ink") : toneColor("tone-ink-faint"),
        numberOfLines: 1,
        flexShrink: 0,
      };
    },
    yHeaderStyle: (index: number): TextStyle => {
      const l = layout();
      const h = hovered();
      const activeRow = h !== null && h.y === index;
      return {
        width: l.labelWidth,
        paddingRight: 8,
        textAlign: "right",
        fontSize: textSm(),
        lineHeight: lineHeight(),
        fontWeight: activeRow ? weights().semibold ?? 600 : weights().medium ?? 500,
        color: activeRow ? toneColor("tone-ink") : toneColor("tone-ink-muted"),
        numberOfLines: 1,
        flexShrink: 0,
      };
    },
    cellStyle: (x: number, y: number): ViewStyle => {
      const l = layout();
      const activeCell = isHovered(x, y);
      const crosshair = isCrosshair(x, y);
      return {
        position: "relative",
        width: l.cellWidth,
        height: l.rowHeight,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        borderRadius: cellRadius(),
        borderWidth: 1,
        borderColor: activeCell
          ? toneColor("tone-ink")
          : crosshair
            ? toneColor("tone-border-strong")
            : toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-muted"),
        cursor: cellClickable(x, y) ? "pointer" : "default",
      };
    },
    cellFocusStyle: (): ViewStyle => ({
      boxShadow: focusRing(),
      borderRadius: cellRadius(),
    }),
    cellValueStyle: (x: number, y: number): TextStyle => ({
      position: "relative",
      zIndex: 10,
      fontSize: textSm(),
      lineHeight: lineHeight(),
      fontWeight: weights().medium ?? 500,
      color: cellInk(x, y),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    emptyStyle: (): ViewStyle => ({
      width: "100%",
      minHeight: MATRIX_HEATMAP_EMPTY_MIN_HEIGHT,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radii().lg,
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-subtle"),
    }),
    emptyTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      color: toneColor("tone-ink-muted"),
    }),
  };
}
