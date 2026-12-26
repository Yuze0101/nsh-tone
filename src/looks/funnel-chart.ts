/**
 * Funnel chart look: stage resolution, step/overall rates, proportional bar
 * widths, comparison tracks, copy and styles for `ToneFunnelChart` (Tone's
 * conversion funnel ported to native NSH Views).
 *
 * Geometry follows Tone: stages stack with an 8pt gap; each stage body is a
 * full-width rounded (`radii.lg`) pressable/static row with 8pt padding and
 * 6pt internal spacing; the primary track is 24pt tall (`radii.md`,
 * `surface-muted` base) with width `max(3% if > 0, value / max × 100%)` and
 * colour `chart-1..8` (or `colorVar`); optional comparison tracks are 8pt
 * pills (`radii.pill`, `chart-2` fill) at the same 3% floor. The max used for
 * width is `max(1, finite values, finite compare values)` and the first
 * stage's clamped value is the overall-rate denominator. Step retention
 * (`idx > 0`) and overall rate badges use Tone's percentage rule: 1 decimal
 * below 10% and for non-100% ratios, 0 decimals at exactly 1. Hovering or
 * focusing a stage highlights it and dims the others to 0.52.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { resolveChartColor } from "./chart";
import { focusRing, read, toneColor, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";
import { formatToneNumber } from "./rolling-number";

/** One conversion funnel stage. */
export interface ToneFunnelStage {
  id: string;
  label: string;
  value: number;
  compareValue?: number;
  colorVar?: string;
  detail?: string;
}

/** Resolved stage: clamped values, rates, bar widths and colours. */
export interface ResolvedFunnelStage {
  index: number;
  id: string;
  label: string;
  detail: string;
  value: number;
  compare: number | null;
  stepRate: number;
  overallRate: number;
  widthPct: number;
  comparePct: number | null;
  color: string;
  compareColor: string;
  stage: ToneFunnelStage;
}

/** Localized funnel copy. */
export interface FunnelChartCopy {
  ariaLabel: string;
  emptyText: string;
  current: string;
  comparison: string;
  vs: string;
  stepRetention: string;
}

/** Tone defaults and constants. */
export const FUNNEL_CHART_MIN_BAR_PCT = 3;
export const FUNNEL_CHART_DIM_OPACITY = 0.52;
export const FUNNEL_CHART_PRIMARY_TRACK_HEIGHT = 24;
export const FUNNEL_CHART_COMPARE_TRACK_HEIGHT = 8;
export const FUNNEL_CHART_BODY_PAD = 8;
export const FUNNEL_CHART_BODY_GAP = 6;
export const FUNNEL_CHART_LIST_GAP = 8;
export const FUNNEL_CHART_ROOT_GAP = 10;
export const FUNNEL_CHART_LEGEND_GAP = 16;
export const FUNNEL_CHART_LEGEND_ITEM_GAP = 6;
export const FUNNEL_CHART_LEGEND_DOT_SIZE = 8;
export const FUNNEL_CHART_LEGEND_DOT_RADIUS_FACTOR = 0.35;
export const FUNNEL_CHART_TRACK_GAP = 4;
export const FUNNEL_CHART_STEP_PAD_LEFT = 24;
export const FUNNEL_CHART_STEP_GAP = 6;
export const FUNNEL_CHART_STEP_ICON_SIZE = 12;
export const FUNNEL_CHART_BADGE_PAD_X = 6;
export const FUNNEL_CHART_BADGE_PAD_Y = 2;
export const FUNNEL_CHART_EMPTY_MIN_HEIGHT = 140;
export const FUNNEL_CHART_MONO_FONT =
  "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Clamps a stage value to a finite non-negative number (Tone `safeVal`). */
export function funnelStageSafeValue(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/** Clamps an optional compare value to a finite non-negative number or `null`. */
export function funnelStageCompare(stage: ToneFunnelStage): number | null {
  return stage.compareValue !== undefined && Number.isFinite(stage.compareValue)
    ? Math.max(0, stage.compareValue)
    : null;
}

/** Whether any stage carries a `compareValue` (Tone shows the legend then). */
export function funnelHasCompare(stages: ReadonlyArray<ToneFunnelStage>): boolean {
  return stages.some((s) => s.compareValue !== undefined);
}

/** Width denominator: max of 1, finite values and finite compare values. */
export function funnelMaxValue(stages: ReadonlyArray<ToneFunnelStage>): number {
  let maxVal = 1;
  for (const s of stages) {
    if (Number.isFinite(s.value) && s.value > maxVal) maxVal = s.value;
    if (
      s.compareValue !== undefined &&
      Number.isFinite(s.compareValue) &&
      s.compareValue > maxVal
    ) {
      maxVal = s.compareValue;
    }
  }
  return maxVal;
}

/** Overall-rate denominator: the first stage's clamped value (or 0). */
export function funnelFirstValue(stages: ReadonlyArray<ToneFunnelStage>): number {
  const raw = stages[0]?.value;
  return raw !== undefined && Number.isFinite(raw) ? Math.max(0, raw) : 0;
}

/** Bar width percent with Tone's 3% floor for positive values and 0% for zero. */
export function funnelBarWidthPct(value: number, maxVal: number): number {
  return Math.max(value > 0 ? FUNNEL_CHART_MIN_BAR_PCT : 0, (value / maxVal) * 100);
}

/**
 * Resolves every stage: clamped value/compare, step retention (first stage
 * 100%), overall rate against the first stage, primary/compare widths with
 * the 3% floor and chart colours (`chart-1..` or `colorVar`; compare tracks
 * always `chart-2`).
 */
export function resolveFunnelStages(stages: ReadonlyArray<ToneFunnelStage>): ResolvedFunnelStage[] {
  const maxVal = funnelMaxValue(stages);
  const firstVal = funnelFirstValue(stages);
  const compareColor = resolveChartColor(1);
  return stages.map((stage, index) => {
    const value = funnelStageSafeValue(stage.value);
    const compare = funnelStageCompare(stage);
    const prevRaw = index > 0 ? stages[index - 1]?.value : undefined;
    const prevVal =
      index > 0
        ? prevRaw !== undefined && Number.isFinite(prevRaw)
          ? Math.max(0, prevRaw)
          : 0
        : value;
    const stepRate = index === 0 ? 1 : prevVal > 0 ? value / prevVal : 0;
    const overallRate = firstVal > 0 ? value / firstVal : 0;
    const widthPct = funnelBarWidthPct(value, maxVal);
    const comparePct =
      compare !== null ? funnelBarWidthPct(compare, maxVal) : null;
    return {
      index,
      id: stage.id,
      label: stage.label,
      detail: stage.detail ?? "",
      value,
      compare,
      stepRate,
      overallRate,
      widthPct,
      comparePct,
      color: resolveChartColor(index, stage.colorVar),
      compareColor,
      stage,
    };
  });
}

/** Decimals for funnel percentages: 1 below 10% and for non-100 ratios, 0 at 1. */
export function funnelPercentDecimals(ratio: number): number {
  return ratio > 0 && ratio < 0.1 ? 1 : ratio === 1 ? 0 : 1;
}

/** Format a funnel rate as a localized percentage (Tone's `fmtPct`). */
export function formatFunnelPercent(ratio: number, locale = "en"): string {
  return formatToneNumber(ratio, {
    locale,
    percent: true,
    decimals: funnelPercentDecimals(ratio),
  });
}

/** Format a stage value: custom formatter or localized grouped number. */
export function formatFunnelValue(
  value: number,
  formatter?: (value: number) => string,
  locale = "en"
): string {
  return formatter ? formatter(value) : formatToneNumber(value, { locale });
}

/** Localized copy (zh for `zh*`, English otherwise). */
export function resolveFunnelChartCopy(locale?: string | null): FunnelChartCopy {
  const zh = isChineseLocale(locale ?? undefined);
  return zh
    ? {
        ariaLabel: "转化漏斗图",
        emptyText: "暂无数据",
        current: "当前周期",
        comparison: "对比基线",
        vs: "对比",
        stepRetention: "步间留存",
      }
    : {
        ariaLabel: "Conversion funnel chart",
        emptyText: "No data",
        current: "Current",
        comparison: "Comparison",
        vs: "vs",
        stepRetention: "Step retention",
      };
}

/** Reactive options for `funnelChartLook`. */
export interface FunnelChartLookOptions {
  stages?: Live<ReadonlyArray<ToneFunnelStage>>;
  valueFormatter?: Live<((value: number) => string) | undefined>;
  primaryLabel?: Live<string | undefined>;
  compareLabel?: Live<string | undefined>;
  showStepRates?: Live<boolean | undefined>;
  showOverallRates?: Live<boolean | undefined>;
  ariaLabel?: Live<string | undefined>;
  emptyLabel?: Live<string | undefined>;
  locale?: Live<string | undefined>;
  hoveredId?: Live<string | null>;
  clickable?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Comparison legend descriptor. */
export interface FunnelChartLegend {
  primaryLabel: string;
  compareLabel: string;
  primaryColor: string;
  compareColor: string;
}

/**
 * Funnel chart look: reactive getters for resolved stages, formatted
 * values/rates, compare legend, dimming, copy and all styles (root, legend,
 * stage rows, header, step rows, tracks/bars, badges, empty box).
 */
export function funnelChartLook(options: FunnelChartLookOptions = {}) {
  const axis = useLookAxis();

  const stages = (): ReadonlyArray<ToneFunnelStage> => read(options.stages, []);
  const locale = (): string => read(options.locale, "en");
  const copy = (): FunnelChartCopy => resolveFunnelChartCopy(locale());
  const isEmpty = (): boolean => stages().length === 0;
  const emptyText = (): string => read(options.emptyLabel) ?? copy().emptyText;
  const ariaLabel = (): string => read(options.ariaLabel) ?? copy().ariaLabel;
  const hasCompare = (): boolean => funnelHasCompare(stages());
  const stageList = (): ResolvedFunnelStage[] => resolveFunnelStages(stages());
  const stageAt = (index: number): ResolvedFunnelStage | undefined => stageList()[index];
  const showStepRates = (): boolean => read(options.showStepRates, true) !== false;
  const showOverallRates = (): boolean => read(options.showOverallRates, true) !== false;
  const clickable = (): boolean => !!read(options.clickable);
  const hoveredId = (): string | null => read(options.hoveredId, null);

  const legend = (): FunnelChartLegend => ({
    primaryLabel: read(options.primaryLabel) ?? copy().current,
    compareLabel: read(options.compareLabel) ?? copy().comparison,
    primaryColor: resolveChartColor(0),
    compareColor: resolveChartColor(1),
  });

  const formatValue = (value: number): string => {
    const f = read(options.valueFormatter);
    return formatFunnelValue(value, f, locale());
  };
  const formatPercent = (ratio: number): string =>
    formatFunnelPercent(ratio, locale());

  const isDimmed = (index: number): boolean => {
    const h = hoveredId();
    const s = stageAt(index);
    return h !== null && s !== undefined && h !== s.id;
  };

  const radii = () => axis.metrics().radii;
  const textSm = () => axis.metrics().text.sm ?? 13;
  const textXs = () => axis.metrics().text.xs ?? 11;
  const weights = () => axis.metrics().weights;
  const lineHeight = (): number => Math.round(textSm() * 1.5);
  const pillRadius = (): number => {
    const r = radii() as unknown as Record<string, number | undefined>;
    return typeof r.pill === "number" ? r.pill : 9999;
  };
  const legendDotRadius = (): number =>
    Math.max(1, Math.round(radii().sm * FUNNEL_CHART_LEGEND_DOT_RADIUS_FACTOR));

  return {
    axis,
    stages,
    locale,
    copy,
    isEmpty,
    emptyText,
    ariaLabel,
    hasCompare,
    stageList,
    stageAt,
    showStepRates,
    showOverallRates,
    clickable,
    hoveredId,
    legend,
    formatValue,
    formatPercent,
    isDimmed,

    rootStyle: (): ViewStyle => ({
      width: "100%",
      flexDirection: "column",
      gap: FUNNEL_CHART_ROOT_GAP,
      ...(read(options.style) ?? {}),
    }),
    compareLegendStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: FUNNEL_CHART_LEGEND_GAP,
    }),
    legendItemStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: FUNNEL_CHART_LEGEND_ITEM_GAP,
    }),
    legendDotStyle: (color: string): ViewStyle => ({
      width: FUNNEL_CHART_LEGEND_DOT_SIZE,
      height: FUNNEL_CHART_LEGEND_DOT_SIZE,
      borderRadius: legendDotRadius(),
      backgroundColor: color,
      flexShrink: 0,
    }),
    legendLabelStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      fontWeight: weights().medium ?? 500,
      color: toneColor("tone-ink-secondary"),
      numberOfLines: 1,
    }),
    stagesStyle: (): ViewStyle => ({
      flexDirection: "column",
      gap: FUNNEL_CHART_LIST_GAP,
    }),
    stageWrapStyle: (): ViewStyle => ({
      flexDirection: "column",
      gap: FUNNEL_CHART_BODY_GAP,
      width: "100%",
    }),
    stepRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: FUNNEL_CHART_STEP_GAP,
      paddingLeft: FUNNEL_CHART_STEP_PAD_LEFT,
    }),
    stepIconStyle: (): TextStyle => ({
      width: 10,
      fontSize: FUNNEL_CHART_STEP_ICON_SIZE,
      lineHeight: lineHeight(),
      textAlign: "center",
      color: toneColor("tone-ink-faint"),
      flexShrink: 0,
    }),
    stepLabelStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      color: toneColor("tone-ink-faint"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    stepRateStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      fontWeight: weights().medium ?? 500,
      color: toneColor("tone-ink-secondary"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    bodyStyle: (index: number): ViewStyle => ({
      width: "100%",
      flexDirection: "column",
      gap: FUNNEL_CHART_BODY_GAP,
      padding: FUNNEL_CHART_BODY_PAD,
      borderRadius: radii().lg,
      opacity: isDimmed(index) ? FUNNEL_CHART_DIM_OPACITY : 1,
      cursor: clickable() ? "pointer" : undefined,
    }),
    bodyHoverStyle: (): ViewStyle => ({
      backgroundColor: toneColor("tone-bg-hover"),
    }),
    bodyFocusStyle: (): ViewStyle => ({
      boxShadow: focusRing(),
      borderRadius: radii().lg,
    }),
    headRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    }),
    headLeftStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      flexShrink: 1,
      minWidth: 0,
    }),
    headRightStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      flexShrink: 0,
    }),
    indexStyle: (): TextStyle => ({
      fontFamily: FUNNEL_CHART_MONO_FONT,
      fontVariant: ["tabular-nums"],
      fontSize: textSm(),
      lineHeight: lineHeight(),
      fontWeight: weights().medium ?? 500,
      color: toneColor("tone-ink-faint"),
      numberOfLines: 1,
      flexShrink: 0,
    }),
    labelStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      fontWeight: weights().medium ?? 500,
      color: toneColor("tone-ink"),
      numberOfLines: 1,
      flexShrink: 1,
    }),
    detailStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      color: toneColor("tone-ink-faint"),
      numberOfLines: 1,
      flexShrink: 1,
    }),
    valueStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      fontWeight: weights().semibold ?? 600,
      color: toneColor("tone-ink"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    compareTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: lineHeight(),
      color: toneColor("tone-ink-faint"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    overallBadgeStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-subtle"),
      borderRadius: radii().sm,
      paddingHorizontal: FUNNEL_CHART_BADGE_PAD_X,
      paddingVertical: FUNNEL_CHART_BADGE_PAD_Y,
    }),
    overallTextStyle: (): TextStyle => ({
      fontSize: textXs(),
      lineHeight: Math.round(textXs() * 1.5),
      fontWeight: weights().medium ?? 500,
      color: toneColor("tone-ink-secondary"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
    }),
    tracksStyle: (): ViewStyle => ({
      flexDirection: "column",
      gap: FUNNEL_CHART_TRACK_GAP,
    }),
    trackStyle: (): ViewStyle => ({
      width: "100%",
      height: FUNNEL_CHART_PRIMARY_TRACK_HEIGHT,
      overflow: "hidden",
      borderRadius: radii().md,
      backgroundColor: toneColor("tone-bg-muted"),
    }),
    barStyle: (index: number): ViewStyle => {
      const s = stageAt(index);
      return {
        width: `${s?.widthPct ?? 0}%`,
        height: "100%",
        borderRadius: radii().md,
        backgroundColor: s?.color ?? resolveChartColor(index),
        flexShrink: 0,
      };
    },
    compareTrackStyle: (): ViewStyle => ({
      width: "100%",
      height: FUNNEL_CHART_COMPARE_TRACK_HEIGHT,
      overflow: "hidden",
      borderRadius: pillRadius(),
      backgroundColor: toneColor("tone-bg-muted"),
    }),
    compareBarStyle: (index: number): ViewStyle => {
      const s = stageAt(index);
      return {
        width: `${s?.comparePct ?? 0}%`,
        height: "100%",
        borderRadius: pillRadius(),
        backgroundColor: s?.compareColor ?? resolveChartColor(1),
        flexShrink: 0,
      };
    },
    emptyStyle: (): ViewStyle => ({
      width: "100%",
      minHeight: FUNNEL_CHART_EMPTY_MIN_HEIGHT,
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
