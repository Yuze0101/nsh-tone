/**
 * Heatmap grid look: calendar week layout, level quantisation, keyboard
 * stepping and styles for `ToneHeatmapGrid` (Tone's activity heatmap ported
 * to native NSH Views inside a horizontal `Scroll`).
 *
 * Geometry follows Tone: 7 weekday rows (Sunday..Saturday) × week columns of
 * 12×12pt cells with a 4pt gap, cells rounded to half `radii.sm` and bordered
 * `tone-border-subtle` (active: `tone-ink` border and a static 1.18× scale);
 * the leading offset comes from the first ISO `YYYY-MM-DD` date's UTC
 * weekday. Counts are quantised against the largest count into five levels:
 * 0 (no fill) plus four sequential chart colours `tone-chart-seq-2..5`.
 * Legend swatches are 10×10pt at 35% of the small radius.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { CHART_SEQ_VARS } from "./chart";
import { focusRing, read, toneColor, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";
import { formatToneNumber } from "./rolling-number";

/** One heatmap calendar cell. */
export interface ToneHeatmapCell {
  /** Date key (`YYYY-MM-DD` drives the leading weekday alignment). */
  date: string;
  /** Activity count (finite values clamped to ≥ 0; others count as 0). */
  count: number;
  /** Optional label appended to the hover readout. */
  label?: string;
}

/** Level opacities used by Tone (`HEATMAP_OPACITIES`): 0 hides the fill. */
export const HEATMAP_OPACITIES = [0, 0.16, 0.36, 0.64, 0.94] as const;
export const HEATMAP_CELL_SIZE = 12;
export const HEATMAP_CELL_GAP = 4;
export const HEATMAP_CELL_RADIUS_FACTOR = 0.5;
export const HEATMAP_SWATCH_SIZE = 10;
export const HEATMAP_SWATCH_RADIUS_FACTOR = 0.35;
export const HEATMAP_ACTIVE_SCALE = 1.18;
export const HEATMAP_EMPTY_MIN_HEIGHT = 120;
export const HEATMAP_ROWS = 7;
export const HEATMAP_LEVEL_RATIOS = [0.25, 0.5, 0.78] as const;
export const HEATMAP_LEVEL_COUNT = HEATMAP_OPACITIES.length;
export const HEATMAP_WEEK_STEP = 7;
export const HEATMAP_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Resolved stats: max level base (≥1), summed total and per-cell clamped counts. */
export interface HeatmapGridStats {
  maxCount: number;
  totalCount: number;
  counts: number[];
}

/** Clamps a raw count to a finite non-negative number. */
export function heatmapCellCount(count: number): number {
  return Number.isFinite(count) ? Math.max(0, count) : 0;
}

/** Computes stats for the heatmap: max (starting at 1), total and clamped counts. */
export function computeHeatmapStats(data: ReadonlyArray<ToneHeatmapCell>): HeatmapGridStats {
  let maxCount = 1;
  let totalCount = 0;
  const counts: number[] = [];
  for (const d of data) {
    const cnt = heatmapCellCount(d.count);
    if (cnt > maxCount) maxCount = cnt;
    totalCount += cnt;
    counts.push(cnt);
  }
  return { maxCount, totalCount, counts };
}

/**
 * Intensity level 0..4 for a count: 0 when count ≤ 0, else `count / max` ≤
 * 0.25 → 1, ≤ 0.5 → 2, ≤ 0.78 → 3, else 4 (Tone thresholds).
 */
export function heatmapCellLevel(count: number, maxCount: number): number {
  if (!(count > 0)) return 0;
  const r = count / Math.max(1, maxCount);
  if (r <= HEATMAP_LEVEL_RATIOS[0]) return 1;
  if (r <= HEATMAP_LEVEL_RATIOS[1]) return 2;
  if (r <= HEATMAP_LEVEL_RATIOS[2]) return 3;
  return 4;
}

/** Chart token for a level (`null` at level 0; levels 1..4 → seq-2..seq-5). */
export function heatmapLevelColorToken(level: number): string | null {
  if (!(level > 0)) return null;
  const idx = Math.min(CHART_SEQ_VARS.length - 1, Math.max(1, Math.floor(level)));
  return CHART_SEQ_VARS[idx] ?? null;
}

/** UTC weekday (0 = Sunday) of the first ISO `YYYY-MM-DD` date, else 0. */
export function heatmapLeadOffset(data: ReadonlyArray<ToneHeatmapCell>): number {
  const first = data[0];
  if (!first) return 0;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(first.date);
  if (!match) return 0;
  const day = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  ).getUTCDay();
  return Number.isFinite(day) ? day : 0;
}

/** One occupied cell in the 7-row calendar grid. */
export interface HeatmapGridEntry {
  cell: ToneHeatmapCell;
  /** Index in the original data array. */
  idx: number;
}

/** Calendar grid: 7 weekday rows × weekCount columns (`null` for padding). */
export interface HeatmapGridWeekLayout {
  rows: Array<Array<HeatmapGridEntry | null>>;
  weekCount: number;
  leadOffset: number;
}

/** Builds the 7-row calendar grid (column-major day order with leading weekday padding). */
export function computeHeatmapWeekGrid(
  data: ReadonlyArray<ToneHeatmapCell>
): HeatmapGridWeekLayout {
  if (data.length === 0) return { rows: [], weekCount: 0, leadOffset: 0 };
  const leadOffset = heatmapLeadOffset(data);
  const padded: Array<HeatmapGridEntry | null> = [
    ...Array.from<null>({ length: leadOffset }).fill(null),
    ...data.map((cell, idx) => ({ cell, idx })),
  ];
  const weekCount = Math.max(1, Math.ceil(padded.length / HEATMAP_ROWS));
  const rows: Array<Array<HeatmapGridEntry | null>> = Array.from({ length: HEATMAP_ROWS }, (_, rowIdx) =>
    Array.from({ length: weekCount }, (_, colIdx) => padded[colIdx * HEATMAP_ROWS + rowIdx] ?? null)
  );
  return { rows, weekCount, leadOffset };
}

/** Pixel width of the calendar grid (`weekCount × 12 + (weekCount − 1) × 4`). */
export function heatmapGridWidth(weekCount: number): number {
  if (!(weekCount > 0)) return 0;
  return weekCount * HEATMAP_CELL_SIZE + (weekCount - 1) * HEATMAP_CELL_GAP;
}

/** Pixel height of the calendar grid (`7 × 12 + 6 × 4 = 108`). */
export function heatmapGridHeight(): number {
  return HEATMAP_ROWS * HEATMAP_CELL_SIZE + (HEATMAP_ROWS - 1) * HEATMAP_CELL_GAP;
}

/**
 * Keyboard target from a cell index: ArrowDown next day (+1), ArrowUp
 * previous (−1), ArrowRight next week (+7), ArrowLeft previous week (−7),
 * Home first, End last, all clamped to `[0, count − 1]`; undefined otherwise.
 */
export function nextHeatmapIndex(
  current: number,
  count: number,
  key: string
): number | undefined {
  if (count <= 0) return undefined;
  const clamp = (v: number) => Math.max(0, Math.min(count - 1, v));
  switch (key) {
    case "ArrowDown":
      return clamp(current + 1);
    case "ArrowUp":
      return clamp(current - 1);
    case "ArrowRight":
      return clamp(current + HEATMAP_WEEK_STEP);
    case "ArrowLeft":
      return clamp(current - HEATMAP_WEEK_STEP);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return undefined;
  }
}

/** Copy resolved for the locale (`en` default, `zh*` Chinese). */
export interface HeatmapGridCopy {
  ariaLabel: string;
  noData: string;
  unit: string;
  less: string;
  more: string;
}

export function resolveHeatmapGridCopy(locale?: string | null): HeatmapGridCopy {
  return isChineseLocale(locale ?? undefined)
    ? { ariaLabel: "活动热力图", noData: "暂无数据", unit: "次活动", less: "少", more: "多" }
    : { ariaLabel: "Activity heatmap", noData: "No data", unit: "events", less: "Less", more: "More" };
}

/** Reactive options for `heatmapGridLook`. */
export interface HeatmapGridLookOptions {
  data?: Live<ReadonlyArray<ToneHeatmapCell>>;
  unitLabel?: Live<string | undefined>;
  emptyLabel?: Live<string | undefined>;
  locale?: Live<string | undefined>;
  hoverIdx?: Live<number | null>;
  focusIdx?: Live<number>;
  style?: Live<ViewStyle | undefined>;
}

/**
 * Heatmap grid look: reactive option getters for stats, week layout, hover
 * summary texts, cell levels and all styles (root, header, summary texts,
 * legend, swatches, scroll, grid/rows, cells, focus ring, empty box).
 */
export function heatmapGridLook(options: HeatmapGridLookOptions = {}) {
  const axis = useLookAxis();

  const data = (): ReadonlyArray<ToneHeatmapCell> => read(options.data, []);
  const locale = (): string | undefined => read(options.locale);
  const copy = (): HeatmapGridCopy => resolveHeatmapGridCopy(locale());
  const stats = (): HeatmapGridStats => computeHeatmapStats(data());
  const weekGrid = (): HeatmapGridWeekLayout => computeHeatmapWeekGrid(data());
  const isEmpty = (): boolean => data().length === 0;
  const unit = (): string => read(options.unitLabel) ?? copy().unit;
  const emptyText = (): string => read(options.emptyLabel) ?? copy().noData;

  const hoveredIdx = (): number | null => {
    const idx = read(options.hoverIdx, null);
    if (idx === null || !Number.isInteger(idx) || idx < 0 || idx >= data().length) return null;
    return idx;
  };
  const hoveredCell = (): ToneHeatmapCell | null => {
    const idx = hoveredIdx();
    return idx === null ? null : data()[idx] ?? null;
  };
  const focusIndex = (): number => {
    const count = data().length;
    if (count <= 0) return -1;
    const raw = read(options.focusIdx, 0);
    return Math.max(0, Math.min(count - 1, Number.isFinite(raw) ? Math.trunc(raw) : 0));
  };

  const cellCount = (idx: number): number => {
    const cell = data()[idx];
    return cell ? heatmapCellCount(cell.count) : 0;
  };
  const cellLevel = (idx: number): number => {
    const s = stats();
    return heatmapCellLevel(s.counts[idx] ?? 0, s.maxCount);
  };
  const cellColor = (idx: number): string | null => {
    const token = heatmapLevelColorToken(cellLevel(idx));
    return token ? toneColor(token) : null;
  };

  // Summary texts.
  const summaryStrong = (): string => {
    const cell = hoveredCell();
    if (cell) return `${cell.count} ${unit()}`;
    return formatToneNumber(stats().totalCount);
  };
  const summaryIsHovered = (): boolean => hoveredCell() !== null;
  const summaryDate = (): string => hoveredCell()?.date ?? "";
  const summaryLabel = (): string => hoveredCell()?.label ?? "";

  const radii = () => axis.metrics().radii;
  const textSm = () => axis.metrics().text.sm ?? 13;
  const weights = () => axis.metrics().weights;
  const bodyLine = () => Math.round(textSm() * 1.5);
  const cellRadius = () => Math.max(1, Math.round(radii().sm * HEATMAP_CELL_RADIUS_FACTOR));
  const swatchRadius = () => Math.max(1, Math.round(radii().sm * HEATMAP_SWATCH_RADIUS_FACTOR));

  return {
    axis,
    data,
    copy,
    stats,
    weekGrid,
    isEmpty,
    unit,
    emptyText,
    hoveredIdx,
    hoveredCell,
    focusIndex,
    cellCount,
    cellLevel,
    cellColor,
    summaryStrong,
    summaryIsHovered,
    summaryDate,
    summaryLabel,

    rootStyle: (): ViewStyle => ({
      width: "100%",
      flexDirection: "column",
      gap: 12,
      ...(read(options.style) ?? {}),
    }),
    headerStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    }),
    summaryRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 4,
    }),
    summaryStrongStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().semibold ?? 600,
      lineHeight: bodyLine(),
      color: toneColor("tone-ink"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    summaryTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().regular ?? 400,
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-secondary"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    summarySepStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-faint"),
    }),
    summaryDateStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-secondary"),
      fontFamily: HEATMAP_MONO_FONT,
      numberOfLines: 1,
    }),
    summaryLabelStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-secondary"),
      numberOfLines: 1,
    }),
    legendStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    }),
    legendTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-faint"),
    }),
    swatchStyle: (level: number): ViewStyle => {
      const token = heatmapLevelColorToken(level);
      return {
        width: HEATMAP_SWATCH_SIZE,
        height: HEATMAP_SWATCH_SIZE,
        borderRadius: swatchRadius(),
        borderWidth: 1,
        borderColor: toneColor("tone-border-subtle"),
        backgroundColor: token ? toneColor(token) : toneColor("tone-bg-muted"),
        overflow: "hidden",
      };
    },
    scrollStyle: (): ViewStyle => ({
      width: "100%",
      paddingBottom: 4,
    }),
    gridStyle: (): ViewStyle => ({
      flexDirection: "column",
      gap: HEATMAP_CELL_GAP,
      alignSelf: "flex-start",
      width: heatmapGridWidth(weekGrid().weekCount),
    }),
    rowStyle: (): ViewStyle => ({
      flexDirection: "row",
      gap: HEATMAP_CELL_GAP,
    }),
    placeholderStyle: (): ViewStyle => ({
      width: HEATMAP_CELL_SIZE,
      height: HEATMAP_CELL_SIZE,
      flexShrink: 0,
    }),
    cellStyle: (idx: number, active: boolean): ViewStyle => ({
      position: "relative",
      width: HEATMAP_CELL_SIZE,
      height: HEATMAP_CELL_SIZE,
      flexShrink: 0,
      borderRadius: cellRadius(),
      borderWidth: 1,
      borderColor: active ? toneColor("tone-ink") : toneColor("tone-border-subtle"),
      backgroundColor: toneColor("tone-bg-muted"),
      overflow: "hidden",
      cursor: "pointer",
      zIndex: active ? 10 : 0,
      transform: active ? `scale(${HEATMAP_ACTIVE_SCALE})` : undefined,
    }),
    cellFillStyle: (idx: number): ViewStyle => {
      const color = cellColor(idx);
      return {
        position: "absolute",
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        backgroundColor: color ?? undefined,
      };
    },
    focusVisibleStyle: (): ViewStyle => ({
      boxShadow: focusRing(),
      borderRadius: cellRadius(),
    }),
    emptyStyle: (): ViewStyle => ({
      width: "100%",
      minHeight: HEATMAP_EMPTY_MIN_HEIGHT,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radii().lg,
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-subtle"),
    }),
    emptyTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-muted"),
    }),
  };
}
