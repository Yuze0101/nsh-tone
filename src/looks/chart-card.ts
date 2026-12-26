/**
 * Chart card look: surface paper, header/metric/delta/controls, loading
 * skeleton, empty well, chart ↔ data-table toggle, CSV export button and
 * footer styles for `ToneChartCard` (Tone's standardized analytical chart
 * container ported to native NSH Views).
 *
 * Geometry follows Tone: the root is a `.tone-card` paper (`surface-card`,
 * 1pt `tone-border`, `radii.lg`, `cardP` padding, `shadowCard`); the header
 * wraps title block (title 15pt/600 ink with −0.015em tracking, subtitle
 * 14pt muted, metric row 4pt above with a 25pt/600 tabular ink metric and a
 * tone badge) against controls (`gap: 6`). The body sits 16pt below and
 * renders, in order of precedence: a 200pt `subtle` loading skeleton
 * (`radii.md`, 16pt padding, two 12pt header bars 64/80 wide and eight
 * bottom-aligned bars at 42/68/54/84/62/92/74/58% with top `radii.sm`
 * corners), a bordered-less 180pt `subtle` empty well (`radii.lg`, 16×24
 * padding, 40pt icon tile, 15pt/600 title and 14pt muted description), the
 * striped data table (header `subtle` row above a `tone-border` rule, body
 * rows above `tone-border-subtle` rules, 12×8 cells, first column start /
 * rest end aligned), or the chart children. An optional footer sits 16pt
 * below above a `tone-border-subtle` rule with 12pt padding.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";
import { toneFinishes } from "../finishes";
import { isChineseLocale } from "./mobile-search-bar";

/** Chart/table view toggle values. */
export type ToneChartCardView = "chart" | "table";

/** Delta tone accepted by `ToneChartCard` (Tone vocabulary). */
export type ToneChartCardDeltaTone = "success" | "danger" | "destructive" | "neutral";

/** Tone badge tone resolved from `deltaTone` (`destructive` → `danger`). */
export type ToneChartCardResolvedDeltaTone = "success" | "danger" | "neutral";

/** Tabular dataset for the chart ↔ table toggle. */
export interface ToneChartCardTableData {
  headers: ReadonlyArray<string>;
  rows: ReadonlyArray<ReadonlyArray<string | number>>;
}

/** Localized copy for the card's toggle, export button and empty state. */
export interface ToneChartCardCopy {
  toggleAriaLabel: string;
  chartLabel: string;
  tableLabel: string;
  exportAriaLabel: string;
  emptyTitle: string;
}

/** Defaults and chart-card-specific constants (Tone classes). */
export const CHART_CARD_DEFAULT_WIDTH = 480;
export const CHART_CARD_HEADER_GAP = 12;
export const CHART_CARD_TITLE_BLOCK_GAP = 4;
export const CHART_CARD_TITLE_BASIS = 176;
export const CHART_CARD_CONTROLS_GAP = 6;
export const CHART_CARD_METRIC_ROW_PADDING_TOP = 4;
export const CHART_CARD_METRIC_GAP = 8;
export const CHART_CARD_METRIC_TRACKING = 0.025;
export const CHART_CARD_TITLE_TRACKING = 0.015;
export const CHART_CARD_BODY_MARGIN_TOP = 16;
export const CHART_CARD_LOADING_HEIGHT = 200;
export const CHART_CARD_LOADING_PAD = 16;
export const CHART_CARD_LOADING_HEADER_GAP = 12;
export const CHART_CARD_LOADING_HEADER_HEIGHT = 12;
export const CHART_CARD_LOADING_HEADER_WIDTHS = [64, 80] as const;
export const CHART_CARD_LOADING_BARS = [42, 68, 54, 84, 62, 92, 74, 58] as const;
export const CHART_CARD_LOADING_BAR_GAP = 10;
export const CHART_CARD_LOADING_BARS_PAD_TOP = 16;
export const CHART_CARD_EMPTY_MIN_HEIGHT = 180;
export const CHART_CARD_EMPTY_PAD_X = 16;
export const CHART_CARD_EMPTY_PAD_Y = 24;
export const CHART_CARD_EMPTY_ICON_TILE = 40;
export const CHART_CARD_EMPTY_ICON_SIZE = 20;
export const CHART_CARD_EMPTY_ICON_MARGIN_BOTTOM = 12;
export const CHART_CARD_EMPTY_DESC_MARGIN_TOP = 6;
export const CHART_CARD_EMPTY_DESC_MAX_WIDTH = 384;
export const CHART_CARD_TABLE_CELL_PAD_X = 12;
export const CHART_CARD_TABLE_CELL_PAD_Y = 8;
export const CHART_CARD_FOOTER_MARGIN_TOP = 16;
export const CHART_CARD_FOOTER_PAD_TOP = 12;
export const CHART_CARD_EXPORT_LABEL = "CSV";

/** Localized copy: `zh*` → Chinese, everything else English. */
export function resolveChartCardCopy(locale?: string | null): ToneChartCardCopy {
  return isChineseLocale(locale ?? undefined)
    ? {
        toggleAriaLabel: "切换图表或数据表视图",
        chartLabel: "图表",
        tableLabel: "数据表",
        exportAriaLabel: "导出 CSV",
        emptyTitle: "暂无可视化数据",
      }
    : {
        toggleAriaLabel: "Switch chart or table view",
        chartLabel: "Chart",
        tableLabel: "Table",
        exportAriaLabel: "Export CSV",
        emptyTitle: "No chart data",
      };
}

/** Maps Tone delta tones to ToneBadge tones (`danger`/`destructive` → `danger`, omitted → `success`). */
export function resolveChartCardDeltaTone(
  tone?: ToneChartCardDeltaTone | string | null
): ToneChartCardResolvedDeltaTone {
  if (tone === "danger" || tone === "destructive") return "danger";
  if (tone === undefined || tone === null || tone === "success") return "success";
  return "neutral";
}

/** Whether the table toggle shows: `tableData` with at least one header. */
export function chartCardCanToggleTable(
  tableData?: ToneChartCardTableData | null
): boolean {
  return !!tableData && tableData.headers.length > 0;
}

/** Resolves the visible view: `table` only when a table exists and is selected. */
export function resolveChartCardActiveView(
  view: ToneChartCardView | undefined | null,
  tableData?: ToneChartCardTableData | null
): ToneChartCardView {
  if (!chartCardCanToggleTable(tableData)) return "chart";
  return view === "table" ? "table" : "chart";
}

/** Empty-state title: explicit override, else the localized default. */
export function resolveChartCardEmptyTitle(
  emptyTitle?: string | null,
  locale?: string | null
): string {
  return emptyTitle ?? resolveChartCardCopy(locale).emptyTitle;
}

/** Whether the header trailing group (controls/toggle/export) shows. */
export function chartCardHasControls(
  controls: unknown,
  canToggleTable: boolean,
  onExportCsv?: (() => void) | null
): boolean {
  return (controls !== undefined && controls !== null) || canToggleTable || !!onExportCsv;
}

/** Whether a metric or delta row shows. */
export function chartCardHasMetricRow(metric: unknown, delta?: string | null): boolean {
  return (metric !== undefined && metric !== null) || !!delta;
}

/** Whether the footer area shows (Tone hides undefined/null/falsy nodes). */
export function chartCardHasFooter(footer: unknown): boolean {
  return footer !== undefined && footer !== null && footer !== "";
}

/** Reactive options for `chartCardLook`. */
export interface ChartCardLookOptions {
  view?: Live<ToneChartCardView | undefined>;
  tableData?: Live<ToneChartCardTableData | undefined>;
  metric?: Live<string | number | undefined>;
  delta?: Live<string | undefined>;
  deltaTone?: Live<ToneChartCardDeltaTone | undefined>;
  loading?: Live<boolean | undefined>;
  empty?: Live<boolean | undefined>;
  emptyTitle?: Live<string | undefined>;
  locale?: Live<string | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/**
 * Chart-card look: reactive copy/locale/view/visibility getters plus the
 * paper root, header, title block, metric row, controls, body, loading
 * skeleton, empty well, data table and footer styles.
 */
export function chartCardLook(options: ChartCardLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();

  const locale = (): string => String(read(options.locale, "en") ?? "en");
  const zh = (): boolean => isChineseLocale(locale());
  const copy = (): ToneChartCardCopy => resolveChartCardCopy(locale());
  const tableData = (): ToneChartCardTableData | undefined => read(options.tableData);
  const canToggleTable = (): boolean => chartCardCanToggleTable(tableData());
  const activeView = (): ToneChartCardView =>
    resolveChartCardActiveView(read(options.view, "chart"), tableData());
  const loading = (): boolean => !!read(options.loading);
  const empty = (): boolean => !!read(options.empty);
  const emptyTitle = (): string =>
    resolveChartCardEmptyTitle(read(options.emptyTitle), locale());
  const deltaTone = (): ToneChartCardResolvedDeltaTone =>
    resolveChartCardDeltaTone(read(options.deltaTone));

  const textBase = () => m().text.base ?? 15;
  const textCaption = () => m().text.caption ?? 14;
  const textSm = () => m().text.sm ?? 13;
  const text2xl = () => m().text["2xl"] ?? 25;
  const radii = () => m().radii;
  const weights = () => (m().weights ?? {}) as unknown as Record<string, TextStyle["fontWeight"] | undefined>;
  const weight = (key: string, fallback: number): TextStyle["fontWeight"] =>
    (weights()[key] ?? fallback) as TextStyle["fontWeight"];
  const round3 = (n: number): number => Math.round(n * 1000) / 1000;
  const titleLineHeight = (): number => Math.round(textBase() * 1.5);
  const smLineHeight = (): number => Math.round(textSm() * 1.5);
  const captionLineHeight = (): number => Math.round(textCaption() * 1.5);
  const headingTracking = (size: number): number =>
    zh() ? 0 : round3(-CHART_CARD_TITLE_TRACKING * size);

  return {
    axis,
    locale,
    zh,
    copy,
    tableData,
    canToggleTable,
    activeView,
    loading,
    empty,
    emptyTitle,
    deltaTone,

    rootStyle: (): ViewStyle => ({
      minWidth: 0,
      flexDirection: "column",
      padding: m().cardP,
      borderRadius: radii().lg,
      borderCurve: "continuous",
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-card"),
      boxShadow: toneFinishes().elevation.shadowCard,
      ...(read(options.style) ?? {}),
    }),
    headerStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: CHART_CARD_HEADER_GAP,
    }),
    titleBlockStyle: (): ViewStyle => ({
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: CHART_CARD_TITLE_BASIS,
      minWidth: 0,
      gap: CHART_CARD_TITLE_BLOCK_GAP,
    }),
    titleStyle: (): TextStyle => ({
      fontSize: textBase(),
      lineHeight: titleLineHeight(),
      fontWeight: weight("semibold", 600),
      letterSpacing: headingTracking(textBase()),
      color: toneColor("tone-ink"),
      numberOfLines: 1,
    }),
    subtitleStyle: (): TextStyle => ({
      fontSize: textCaption(),
      lineHeight: captionLineHeight(),
      color: toneColor("tone-ink-muted"),
    }),
    metricRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "baseline",
      gap: CHART_CARD_METRIC_GAP,
      paddingTop: CHART_CARD_METRIC_ROW_PADDING_TOP,
    }),
    metricStyle: (): TextStyle => {
      const font = text2xl();
      return {
        fontSize: font,
        lineHeight: font,
        fontWeight: weight("semibold", 600),
        letterSpacing: round3(-CHART_CARD_METRIC_TRACKING * font),
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
      };
    },
    controlsStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: CHART_CARD_CONTROLS_GAP,
      maxWidth: "100%",
      minWidth: 0,
      flexShrink: 1,
    }),
    bodyStyle: (): ViewStyle => ({
      marginTop: CHART_CARD_BODY_MARGIN_TOP,
    }),

    // Loading skeleton (200pt subtle box, 2 header bars + 8 metric bars).
    loadingStyle: (): ViewStyle => ({
      height: CHART_CARD_LOADING_HEIGHT,
      flexDirection: "column",
      justifyContent: "space-between",
      borderRadius: radii().md,
      backgroundColor: toneColor("tone-bg-subtle"),
      padding: CHART_CARD_LOADING_PAD,
    }),
    loadingHeaderStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: CHART_CARD_LOADING_HEADER_GAP,
    }),
    loadingHeaderBarStyle: (width: number): ViewStyle => ({
      width,
      height: CHART_CARD_LOADING_HEADER_HEIGHT,
      borderRadius: radii().sm,
      backgroundColor: toneColor("tone-bg-muted"),
    }),
    loadingBarsStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "flex-end",
      gap: CHART_CARD_LOADING_BAR_GAP,
      flexGrow: 1,
      paddingTop: CHART_CARD_LOADING_BARS_PAD_TOP,
    }),
    loadingBarStyle: (pct: number): ViewStyle => ({
      flexGrow: 1,
      flexBasis: 0,
      height: `${pct}%`,
      borderTopLeftRadius: radii().sm,
      borderTopRightRadius: radii().sm,
      backgroundColor: toneColor("tone-bg-muted"),
    }),

    // Empty well (borderless subtle, 180pt min height, 40pt icon tile).
    emptyStyle: (): ViewStyle => ({
      minHeight: CHART_CARD_EMPTY_MIN_HEIGHT,
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radii().lg,
      backgroundColor: toneColor("tone-bg-subtle"),
      paddingHorizontal: CHART_CARD_EMPTY_PAD_X,
      paddingVertical: CHART_CARD_EMPTY_PAD_Y,
    }),
    emptyIconTileStyle: (): ViewStyle => ({
      width: CHART_CARD_EMPTY_ICON_TILE,
      height: CHART_CARD_EMPTY_ICON_TILE,
      marginBottom: CHART_CARD_EMPTY_ICON_MARGIN_BOTTOM,
      borderRadius: radii().md,
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-surface"),
      alignItems: "center",
      justifyContent: "center",
      boxShadow: toneFinishes().elevation.shadowXs,
    }),
    emptyTitleStyle: (): TextStyle => ({
      fontSize: textBase(),
      lineHeight: titleLineHeight(),
      fontWeight: weight("semibold", 600),
      letterSpacing: headingTracking(textBase()),
      color: toneColor("tone-ink"),
      textAlign: "center",
    }),
    emptyDescStyle: (): TextStyle => ({
      marginTop: CHART_CARD_EMPTY_DESC_MARGIN_TOP,
      maxWidth: CHART_CARD_EMPTY_DESC_MAX_WIDTH,
      fontSize: textCaption(),
      lineHeight: Math.round(textCaption() * 1.625),
      color: toneColor("tone-ink-muted"),
      textAlign: "center",
    }),

    // Data table (subtle header row, hairline rules, 12×8 cells).
    tableWrapStyle: (): ViewStyle => ({
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: toneColor("tone-border-subtle"),
      overflow: "hidden",
    }),
    tableStyle: (): ViewStyle => ({
      width: "100%",
      flexDirection: "column",
    }),
    headerRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      borderBottomWidth: 1,
      borderBottomColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-subtle"),
    }),
    headerCellStyle: (index: number): ViewStyle => ({
      flexGrow: 1,
      flexBasis: 0,
      paddingHorizontal: CHART_CARD_TABLE_CELL_PAD_X,
      paddingVertical: CHART_CARD_TABLE_CELL_PAD_Y,
      alignItems: index > 0 ? "flex-end" : "flex-start",
    }),
    headerTextStyle: (index: number): TextStyle => ({
      fontSize: textSm(),
      lineHeight: smLineHeight(),
      fontWeight: weight("medium", 500),
      color: toneColor("tone-ink-secondary"),
      textAlign: index > 0 ? "right" : "left",
    }),
    bodyRowStyle: (index: number, count: number): ViewStyle => ({
      flexDirection: "row",
      borderBottomWidth: index < count - 1 ? 1 : 0,
      borderBottomColor: toneColor("tone-border-subtle"),
    }),
    bodyRowHoverStyle: (): ViewStyle => ({
      backgroundColor: toneColor("tone-bg-hover"),
    }),
    bodyCellStyle: (index: number): ViewStyle => ({
      flexGrow: 1,
      flexBasis: 0,
      paddingHorizontal: CHART_CARD_TABLE_CELL_PAD_X,
      paddingVertical: CHART_CARD_TABLE_CELL_PAD_Y,
      alignItems: index > 0 ? "flex-end" : "flex-start",
    }),
    bodyTextStyle: (index: number): TextStyle => ({
      fontSize: textSm(),
      lineHeight: smLineHeight(),
      fontWeight: index === 0 ? weight("medium", 500) : weight("regular", 400),
      color: toneColor("tone-ink"),
      fontVariant: ["tabular-nums"],
      textAlign: index > 0 ? "right" : "left",
    }),

    // Footer above a subtle hairline.
    footerStyle: (): ViewStyle => ({
      marginTop: CHART_CARD_FOOTER_MARGIN_TOP,
      borderTopWidth: 1,
      borderTopColor: toneColor("tone-border-subtle"),
      paddingTop: CHART_CARD_FOOTER_PAD_TOP,
    }),
    footerTextStyle: (): TextStyle => ({
      fontSize: textSm(),
      lineHeight: smLineHeight(),
      color: toneColor("tone-ink-muted"),
    }),
  };
}
