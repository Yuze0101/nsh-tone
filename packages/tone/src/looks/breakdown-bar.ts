/**
 * Breakdown bar look: normalized segments, milestone totals, share
 * formatting, keyboard stepping and styles for `ToneBreakdownBar` (Tone's
 * segmented proportion bar + dot legend on native NSH Views).
 *
 * Geometry follows Tone: a track of `height` (default 10pt) with 2pt gaps,
 * pill corners, `surface-muted` base and one proportional segment per
 * positive value (min 4pt wide, 32% opacity when dimmed); a header line with
 * caption title on the left and a polite live status on the right (active
 * segment dot + label + value + share, or the formatted total — `sum / total
 * (share%)` in milestone mode when `total > sum`); and a 13pt dot legend
 * below (8pt dots, selected `selected` fill, hover `hover` fill, 55% dimming
 * of non-highlighted items).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { resolveChartColor } from "./chart";
import { focusRing, read, toneColor, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";
import { formatToneNumber } from "./rolling-number";

/** One breakdown segment: id, label, raw value and optional colour/detail. */
export interface ToneBreakdownSegment {
  id: string;
  label: string;
  value: number;
  colorVar?: string;
  /** Optional concise secondary annotation shown in place of the percentage. */
  detail?: string;
}

/** Resolved segment: raw `value` kept, plus clamped `safeValue` and colour. */
export interface ResolvedBreakdownSegment extends ToneBreakdownSegment {
  safeValue: number;
  color: string;
}

/** Breakdown bar defaults and visual constants. */
export const BREAKDOWN_BAR_DEFAULT_HEIGHT = 10;
export const BREAKDOWN_BAR_MIN_EMPTY_HEIGHT = 68;
export const BREAKDOWN_BAR_MIN_SEGMENT_WIDTH = 4;
export const BREAKDOWN_BAR_SEGMENT_GAP = 2;
export const BREAKDOWN_BAR_DIM_OPACITY = 0.32;
export const BREAKDOWN_BAR_LEGEND_DIM_OPACITY = 0.55;
export const BREAKDOWN_BAR_DOT_SIZE = 8;
export const BREAKDOWN_BAR_LEGEND_GAP_X = 8;
export const BREAKDOWN_BAR_LEGEND_GAP_Y = 6;
export const BREAKDOWN_BAR_LEGEND_PAD_X = 8;
export const BREAKDOWN_BAR_LEGEND_PAD_Y = 4;
export const BREAKDOWN_BAR_EMPTY_PAD_X = 16;
export const BREAKDOWN_BAR_EMPTY_PAD_Y = 12;
export const BREAKDOWN_BAR_SMALL_SHARE_THRESHOLD = 0.1;

/** Resolves the track height: finite positive value, else 10. */
export function resolveBreakdownHeight(height?: number | null): number {
  return typeof height === "number" && Number.isFinite(height) && height > 0
    ? height
    : BREAKDOWN_BAR_DEFAULT_HEIGHT;
}

/** Normalizes segments: `safeValue = max(0, value)` for finite values, colour cycle/override. */
export function resolveBreakdownSegments(
  segments: ReadonlyArray<ToneBreakdownSegment>,
  resolveColor: (index: number, override?: string) => string = resolveChartColor
): ResolvedBreakdownSegment[] {
  return segments.map((seg, idx) => ({
    ...seg,
    safeValue: Number.isFinite(seg.value) ? Math.max(0, seg.value) : 0,
    color: resolveColor(idx, seg.colorVar),
  }));
}

/** Segment totals: sum of safe values, milestone flag (`total > sum`) and denominator. */
export interface BreakdownBarStats {
  sum: number;
  hasMilestoneTarget: boolean;
  denominator: number;
}

export function computeBreakdownStats(
  segments: ReadonlyArray<ResolvedBreakdownSegment>,
  total?: number
): BreakdownBarStats {
  let sum = 0;
  for (const s of segments) sum += s.safeValue;
  const hasMilestoneTarget =
    total !== undefined && Number.isFinite(total) && total > sum;
  return { sum, hasMilestoneTarget, denominator: hasMilestoneTarget ? total! : sum };
}

/** Segments that render on the track: those with a positive safe value. */
export function interactiveBreakdownSegments(
  segments: ReadonlyArray<ResolvedBreakdownSegment>
): ResolvedBreakdownSegment[] {
  return segments.filter((s) => s.safeValue > 0);
}

/** Segment width as a percentage of the denominator (`0` when the denominator is not positive). */
export function breakdownSegmentWidthPct(safeValue: number, denominator: number): number {
  if (!(denominator > 0)) return 0;
  return (safeValue / denominator) * 100;
}

/** Share ratio `safeValue / denominator` (`0` when the denominator is not positive). */
export function breakdownShareRatio(safeValue: number, denominator: number): number {
  if (!(denominator > 0)) return 0;
  return safeValue / denominator;
}

/** Share fraction digits: 1 for shares in `(0, 0.1)`, else 0. */
export function breakdownShareDecimals(ratio: number): number {
  return ratio > 0 && ratio < BREAKDOWN_BAR_SMALL_SHARE_THRESHOLD ? 1 : 0;
}

/** Format a share as a localized percentage (`formatToneNumber` percent, 0 or 1 decimals). */
export function formatBreakdownShare(
  safeValue: number,
  denominator: number,
  locale = "en"
): string {
  const ratio = breakdownShareRatio(safeValue, denominator);
  return formatToneNumber(ratio, {
    locale,
    percent: true,
    decimals: breakdownShareDecimals(ratio),
  });
}

/** Format a value: custom formatter or localized `formatToneNumber`. */
export function formatBreakdownValue(
  value: number,
  formatter?: (value: number) => string,
  locale = "en"
): string {
  return formatter ? formatter(value) : formatToneNumber(value, { locale });
}

/**
 * Keyboard target on the interactive segments: ArrowRight/ArrowDown next
 * (wrapping), ArrowLeft/ArrowUp previous (wrapping), Home first, End last,
 * Escape `null` (clear), undefined for other keys.
 */
export function nextBreakdownIndex(
  current: number,
  count: number,
  key: string
): number | null | undefined {
  if (count <= 0) return undefined;
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return (current + 1) % count;
    case "ArrowLeft":
    case "ArrowUp":
      return (current - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "Escape":
      return null;
    default:
      return undefined;
  }
}

/** Copy resolved for the locale (`en` default, `zh*` Chinese). */
export interface BreakdownBarCopy {
  emptyAriaLabel: string;
  trackAriaLabel: string;
  noData: string;
}

export function resolveBreakdownBarCopy(locale?: string | null): BreakdownBarCopy {
  return isChineseLocale(locale ?? undefined)
    ? { emptyAriaLabel: "占比条形图", trackAriaLabel: "分段占比条", noData: "暂无数据" }
    : { emptyAriaLabel: "Breakdown bar", trackAriaLabel: "Segmented breakdown bar", noData: "No data" };
}

/** One legend row model (segment + formatted texts, state flags and style). */
export interface BreakdownLegendItem {
  id: string;
  label: string;
  color: string;
  valueText: string;
  /** `detail` when given, else the formatted share. */
  text: string;
  showText: boolean;
  selected: boolean;
  dimmed: boolean;
  ariaLabel: string;
  style: ViewStyle;
}

/** Reactive options for `breakdownBarLook`. */
export interface BreakdownBarLookOptions {
  segments?: Live<ReadonlyArray<ToneBreakdownSegment>>;
  total?: Live<number | undefined>;
  title?: Live<string | undefined>;
  showTotal?: Live<boolean | undefined>;
  height?: Live<number | undefined>;
  showLegend?: Live<boolean | undefined>;
  showPercent?: Live<boolean | undefined>;
  valueFormatter?: Live<((value: number) => string) | undefined>;
  /** Controlled or uncontrolled selected id (`null` when none). */
  selectedId?: Live<string | null>;
  /** Currently hovered/focused segment id (`null` when none). */
  hoverId?: Live<string | null>;
  ariaLabel?: Live<string | undefined>;
  emptyLabel?: Live<string | undefined>;
  locale?: Live<string | undefined>;
  rtl?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/**
 * Breakdown bar look: reactive option getters for normalized segments,
 * stats, shares, status texts, legend rows and all styles (root, header
 * title/status, track and segments, legend rows, focus ring, empty box).
 */
export function breakdownBarLook(options: BreakdownBarLookOptions = {}) {
  const axis = useLookAxis();

  const rawSegments = (): ReadonlyArray<ToneBreakdownSegment> => read(options.segments, []);
  const normalized = (): ResolvedBreakdownSegment[] => resolveBreakdownSegments(rawSegments());
  const stats = (): BreakdownBarStats => computeBreakdownStats(normalized(), read(options.total));
  const denominator = (): number => stats().denominator;
  const sum = (): number => stats().sum;
  const hasMilestoneTarget = (): boolean => stats().hasMilestoneTarget;
  const isEmpty = (): boolean => normalized().length === 0 || denominator() <= 0;
  const interactive = (): ResolvedBreakdownSegment[] => interactiveBreakdownSegments(normalized());

  const locale = (): string => read(options.locale, "en");
  const copy = (): BreakdownBarCopy => resolveBreakdownBarCopy(read(options.locale));
  const valueFormatter = (): ((value: number) => string) | undefined =>
    read(options.valueFormatter);
  const formatValue = (value: number): string =>
    formatBreakdownValue(value, valueFormatter(), locale());
  const formatShare = (value: number): string => formatBreakdownShare(value, denominator(), locale());

  const selectedId = (): string | null => read(options.selectedId, null);
  const hoverId = (): string | null => read(options.hoverId, null);
  const highlightedId = (): string | null => hoverId() ?? selectedId();
  const activeSegment = (): ResolvedBreakdownSegment | null => {
    const id = highlightedId();
    if (id === null) return null;
    return normalized().find((s) => s.id === id) ?? null;
  };

  const height = (): number => resolveBreakdownHeight(read(options.height));
  const showTotal = (): boolean => read(options.showTotal, true) !== false;
  const showLegend = (): boolean => read(options.showLegend, true) !== false;
  const showPercent = (): boolean => read(options.showPercent, true) !== false;
  const rtl = (): boolean => !!read(options.rtl);

  const titleText = (): string => {
    const t = read(options.title);
    return t === undefined ? "" : String(t);
  };
  const showHeader = (): boolean =>
    titleText() !== "" || showTotal() || activeSegment() !== null;

  const totalText = (): string => {
    if (hasMilestoneTarget()) {
      return `${formatValue(sum())} / ${formatValue(denominator())} (${formatShare(sum())})`;
    }
    return formatValue(sum());
  };
  const activeValueText = (): string => {
    const a = activeSegment();
    return a ? formatValue(a.safeValue) : "";
  };
  const activeShareText = (): string => {
    const a = activeSegment();
    return a ? formatShare(a.safeValue) : "";
  };

  const emptyText = (): string => read(options.emptyLabel) ?? copy().noData;
  const emptyAriaLabel = (): string => read(options.ariaLabel) ?? copy().emptyAriaLabel;
  const trackAriaLabel = (): string => read(options.ariaLabel) ?? copy().trackAriaLabel;

  const segmentWidthPct = (seg: ResolvedBreakdownSegment): number =>
    breakdownSegmentWidthPct(seg.safeValue, denominator());
  const segmentShareText = (seg: ResolvedBreakdownSegment): string =>
    formatShare(seg.safeValue);
  const segmentValueText = (seg: ResolvedBreakdownSegment): string =>
    formatValue(seg.safeValue);
  const segmentAriaLabel = (seg: ResolvedBreakdownSegment): string =>
    `${seg.label}: ${formatValue(seg.safeValue)} (${formatShare(seg.safeValue)})`;
  const segmentSelected = (seg: ResolvedBreakdownSegment): boolean => selectedId() === seg.id;
  const segmentDimmed = (seg: ResolvedBreakdownSegment): boolean => {
    const h = highlightedId();
    return h !== null && h !== seg.id;
  };

  const radii = () => axis.metrics().radii;
  const textSm = () => axis.metrics().text.sm ?? 13;
  const textCaption = () => axis.metrics().text.caption ?? 12;
  const weights = () => axis.metrics().weights;
  const bodyLine = () => Math.round(textSm() * 1.5);
  const captionLine = () => Math.round(textCaption() * 1.4);
  const pillRadius = () => height() / 2;

  const cornerStyle = (first: boolean, last: boolean): ViewStyle => {
    const r = pillRadius();
    const leftRound = rtl() ? last : first;
    const rightRound = rtl() ? first : last;
    return {
      borderTopLeftRadius: leftRound ? r : 0,
      borderBottomLeftRadius: leftRound ? r : 0,
      borderTopRightRadius: rightRound ? r : 0,
      borderBottomRightRadius: rightRound ? r : 0,
    };
  };

  const legendItemStyle = (selected: boolean, dimmed: boolean): ViewStyle => ({
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radii().md,
    paddingHorizontal: BREAKDOWN_BAR_LEGEND_PAD_X,
    paddingVertical: BREAKDOWN_BAR_LEGEND_PAD_Y,
    backgroundColor: selected ? toneColor("tone-bg-selected") : "transparent",
    opacity: dimmed ? BREAKDOWN_BAR_LEGEND_DIM_OPACITY : 1,
    cursor: "pointer",
    userSelect: "none",
  });

  const legendItems = (): BreakdownLegendItem[] => {
    const selected = selectedId();
    const highlight = highlightedId();
    const pct = showPercent();
    return normalized().map((seg) => {
      const isSelected = selected === seg.id;
      const dimmed = highlight !== null && highlight !== seg.id;
      const shareText = formatShare(seg.safeValue);
      const valueText = formatValue(seg.safeValue);
      const text = seg.detail ?? shareText;
      return {
        id: seg.id,
        label: seg.label,
        color: seg.color,
        valueText,
        text,
        showText: pct,
        selected: isSelected,
        dimmed,
        ariaLabel: pct
          ? `${seg.label}: ${valueText} ${text}`
          : `${seg.label}: ${valueText}`,
        style: legendItemStyle(isSelected, dimmed),
      };
    });
  };

  return {
    axis,
    normalized,
    stats,
    sum,
    denominator,
    hasMilestoneTarget,
    isEmpty,
    interactive,
    copy,
    locale,
    valueFormatter,
    formatValue,
    formatShare,
    selectedId,
    hoverId,
    highlightedId,
    activeSegment,
    height,
    showTotal,
    showLegend,
    showPercent,
    rtl,
    titleText,
    showHeader,
    totalText,
    activeValueText,
    activeShareText,
    emptyText,
    emptyAriaLabel,
    trackAriaLabel,
    segmentWidthPct,
    segmentShareText,
    segmentValueText,
    segmentAriaLabel,
    segmentSelected,
    segmentDimmed,
    legendItems,

    rootStyle: (): ViewStyle => ({
      width: "100%",
      flexDirection: "column",
      gap: 12,
      direction: rtl() ? "rtl" : undefined,
      ...(read(options.style) ?? {}),
    }),
    headerStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "baseline",
      justifyContent: "space-between",
      gap: 8,
    }),
    titleStyle: (): TextStyle => ({
      fontSize: textCaption(),
      fontWeight: weights().medium ?? 500,
      lineHeight: captionLine(),
      color: toneColor("tone-ink"),
      flexShrink: 1,
    }),
    statusRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    }),
    activeDotStyle: (color: string): ViewStyle => ({
      width: BREAKDOWN_BAR_DOT_SIZE,
      height: BREAKDOWN_BAR_DOT_SIZE,
      borderRadius: BREAKDOWN_BAR_DOT_SIZE / 2,
      backgroundColor: color,
      flexShrink: 0,
    }),
    activeLabelStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().medium ?? 500,
      lineHeight: bodyLine(),
      color: toneColor("tone-ink"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    activeValueStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().regular ?? 400,
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-muted"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    activePercentStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-faint"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    totalStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().medium ?? 500,
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-secondary"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    trackStyle: (): ViewStyle => ({
      width: "100%",
      height: height(),
      flexDirection: "row",
      alignItems: "stretch",
      gap: BREAKDOWN_BAR_SEGMENT_GAP,
      overflow: "hidden",
      borderRadius: pillRadius(),
      backgroundColor: toneColor("tone-bg-muted"),
    }),
    segmentStyle: (seg: ResolvedBreakdownSegment, index: number, count: number): ViewStyle => ({
      width: `${segmentWidthPct(seg)}%`,
      height: "100%",
      minWidth: BREAKDOWN_BAR_MIN_SEGMENT_WIDTH,
      flexShrink: 0,
      backgroundColor: seg.color,
      opacity: segmentDimmed(seg) ? BREAKDOWN_BAR_DIM_OPACITY : 1,
      cursor: "pointer",
      ...cornerStyle(index === 0, index === count - 1),
    }),
    segmentFocusStyle: (): ViewStyle => ({
      boxShadow: focusRing(),
      borderRadius: pillRadius(),
    }),
    legendStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      columnGap: BREAKDOWN_BAR_LEGEND_GAP_X,
      rowGap: BREAKDOWN_BAR_LEGEND_GAP_Y,
    }),
    legendItemStyle,
    legendHoverStyle: (): ViewStyle => ({
      backgroundColor: toneColor("tone-bg-hover"),
    }),
    legendDotStyle: (color: string): ViewStyle => ({
      width: BREAKDOWN_BAR_DOT_SIZE,
      height: BREAKDOWN_BAR_DOT_SIZE,
      borderRadius: BREAKDOWN_BAR_DOT_SIZE / 2,
      backgroundColor: color,
      flexShrink: 0,
    }),
    legendLabelStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().medium ?? 500,
      lineHeight: bodyLine(),
      color: toneColor("tone-ink"),
      numberOfLines: 1,
    }),
    legendValueStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().regular ?? 400,
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-muted"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    legendPercentStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-faint"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    focusVisibleStyle: (): ViewStyle => ({
      boxShadow: focusRing(),
      borderRadius: radii().md,
    }),
    emptyStyle: (): ViewStyle => ({
      width: "100%",
      minHeight: BREAKDOWN_BAR_MIN_EMPTY_HEIGHT,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radii().lg,
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-subtle"),
      paddingHorizontal: BREAKDOWN_BAR_EMPTY_PAD_X,
      paddingVertical: BREAKDOWN_BAR_EMPTY_PAD_Y,
      direction: rtl() ? "rtl" : undefined,
    }),
    emptyTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: bodyLine(),
      color: toneColor("tone-ink-muted"),
    }),
  };
}
