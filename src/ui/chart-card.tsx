/**
 * ToneChartCard — Tone UI's standardized analytical chart container on NSH.
 *
 * Built from native `View`/`Text` on the `.tone-card` paper (surface-card,
 * 1pt `tone-border`, `radii.lg`, 20pt card padding, `shadowCard`): a wrapped
 * header pairs the title block (15pt/600 ink title, optional 14pt muted
 * subtitle, optional 25pt/600 tabular metric with a tone badge delta) with
 * trailing controls — caller `controls`, a sm `ToneSegmentedControl`
 * Chart ↔ Table toggle when `tableData` has headers, and a secondary CSV
 * `ToneButton` calling `onExportCsv`. The body (16pt below) shows, in
 * precedence order: the 200pt `subtle` loading skeleton (two header pills +
 * eight bottom-aligned bars), the 180pt borderless `subtle` empty well with
 * icon tile and title/description, the data table (subtle header row,
 * hairline rules, 12×8 cells), or `children`. An optional footer sits above
 * a subtle hairline with muted 13pt text.
 *
 * NSH deviations: loading skeleton bars are static (no shimmer sheen),
 * metric/delta text is static (no rolling-number animation), the header
 * Chart/Table glyphs are native View compositions, the CSV button uses the
 * bundled `download` Lucide glyph, table cells accept strings/numbers (not
 * arbitrary JSX), and `data-tone-*` / HTML pass-through do not apply.
 */
import {
  Scroll,
  signal,
  Text,
  View,
  locale as nshLocale,
  type JSX,
  type ViewStyle,
} from "nsh";
import {
  CHART_CARD_EXPORT_LABEL,
  CHART_CARD_LOADING_BARS,
  CHART_CARD_LOADING_HEADER_WIDTHS,
  chartCardCanToggleTable,
  chartCardHasControls,
  chartCardHasFooter,
  chartCardHasMetricRow,
  chartCardLook,
  resolveChartCardActiveView,
  type ToneChartCardDeltaTone,
  type ToneChartCardTableData,
  type ToneChartCardView,
} from "../looks/chart-card";
import { toneColor } from "../looks/common";
import { ToneBadge } from "./badge";
import { ToneButton } from "./button";
import { ToneSegmentedControl, type ToneSegmentedOption } from "./segmented-control";

export type {
  ToneChartCardDeltaTone,
  ToneChartCardTableData,
  ToneChartCardView,
};

export interface ToneChartCardProps {
  /** Header title (15pt/600 ink, single line). */
  title: string;
  /** Optional header subtitle under the title. */
  subtitle?: string;
  /** Optional metric readout (25pt/600 tabular ink) in the header. */
  metric?: string | number;
  /** Optional delta badge text beside the metric. */
  delta?: string;
  /** Delta badge tone: `success` (default), `danger`/`destructive`, `neutral`. */
  deltaTone?: ToneChartCardDeltaTone;
  /** Caller controls at the start of the header trailing group. */
  controls?: JSX.Element;
  /** Shows the 200pt loading skeleton instead of the body content. */
  loading?: boolean;
  /** Shows the 180pt empty well instead of the body content (wins over table/children). */
  empty?: boolean;
  /** Empty well title (default `"No chart data"` / `"暂无可视化数据"`). */
  emptyTitle?: string;
  /** Empty well description under the title. */
  emptyDescription?: string;
  /** Dataset enabling the Chart ↔ Table toggle. */
  tableData?: ToneChartCardTableData;
  /** Initial view when `tableData` is present (default `"chart"`). */
  defaultView?: ToneChartCardView;
  /** CSV export handler; renders the header CSV button when provided. */
  onExportCsv?: () => void;
  /** Footer content below a subtle hairline. */
  footer?: JSX.Element | string;
  /** Copy locale (`en` / `zh*`); default NSH `locale()`. */
  locale?: string;
  /** Extra classes. */
  className?: string;
  /** Extra classes (alias). */
  class?: string;
  /** Test ID prefix; see the docs for child suffixes. */
  testID?: string;
  /** Extra root styles merged last. */
  style?: ViewStyle;
  /** Chart content shown when neither loading, empty nor table view is active. */
  children?: JSX.Element;
}

/** 13×13 chart glyph (three rounded bars) tinted reactively. */
function ChartGlyph(props: { tint: () => string }): JSX.Element {
  return (
    <View
      style={{
        width: 13,
        height: 13,
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: 3.5,
      }}
    >
      <View style={{ width: 1.5, height: 4.5, borderRadius: 0.75, backgroundColor: props.tint() }} />
      <View style={{ width: 1.5, height: 9, borderRadius: 0.75, backgroundColor: props.tint() }} />
      <View style={{ width: 1.5, height: 6.5, borderRadius: 0.75, backgroundColor: props.tint() }} />
    </View>
  );
}

/** 13×11 table glyph (rounded box with header rule and column rule). */
function TableGlyph(props: { tint: () => string }): JSX.Element {
  return (
    <View
      style={{
        width: 13,
        height: 11,
        borderRadius: 2,
        borderWidth: 1.5,
        borderColor: props.tint(),
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 2.5,
          height: 1.5,
          backgroundColor: props.tint(),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 4.25,
          top: 4,
          bottom: 0,
          width: 1.5,
          backgroundColor: props.tint(),
        }}
      />
    </View>
  );
}

/** 20×20 empty-state bar-chart glyph (baseline + three bars). */
function EmptyChartGlyph(): JSX.Element {
  const tint = (): string => toneColor("tone-ink-secondary");
  return (
    <View style={{ width: 20, height: 20 }}>
      <View
        style={{
          position: "absolute",
          left: 3.3,
          right: 3.3,
          bottom: 3.8,
          height: 1.25,
          borderRadius: 0.6,
          backgroundColor: tint(),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 4.7,
          bottom: 5,
          width: 1.6,
          height: 5,
          borderRadius: 0.8,
          backgroundColor: tint(),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 9.2,
          bottom: 5,
          width: 1.6,
          height: 8.2,
          borderRadius: 0.8,
          backgroundColor: tint(),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 13.7,
          bottom: 5,
          width: 1.6,
          height: 4.4,
          borderRadius: 0.8,
          backgroundColor: tint(),
        }}
      />
    </View>
  );
}

/**
 * ToneChartCard: analytical chart container with metric header, controls,
 * Chart ↔ Table toggle, CSV export, loading skeleton, empty well and footer.
 */
export function ToneChartCard(props: ToneChartCardProps): JSX.Element {
  const content = props.children;
  const view = signal<ToneChartCardView>(props.defaultView ?? "chart");
  const look = chartCardLook({
    view: () => view(),
    tableData: () => props.tableData,
    metric: () => props.metric,
    delta: () => props.delta,
    deltaTone: () => props.deltaTone,
    loading: () => props.loading,
    empty: () => props.empty,
    emptyTitle: () => props.emptyTitle,
    locale: () => props.locale ?? nshLocale(),
    style: () => props.style,
  });

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  const activeView = (): ToneChartCardView =>
    resolveChartCardActiveView(view(), props.tableData);
  const canToggle = (): boolean => chartCardCanToggleTable(props.tableData);
  const hasControls = (): boolean =>
    chartCardHasControls(props.controls, canToggle(), props.onExportCsv);
  const hasMetricRow = (): boolean => chartCardHasMetricRow(props.metric, props.delta);
  const hasSubtitle = (): boolean => !!props.subtitle;
  const hasDescription = (): boolean =>
    props.emptyDescription !== undefined &&
    props.emptyDescription !== null &&
    props.emptyDescription !== "";
  const hasFooter = (): boolean => chartCardHasFooter(props.footer);
  const showTable = (): boolean =>
    !look.loading() &&
    !look.empty() &&
    activeView() === "table" &&
    !!props.tableData;

  const toggleOptions = (): ToneSegmentedOption<ToneChartCardView>[] => [
    {
      value: "chart",
      label: look.copy().chartLabel,
      icon: (
        <ChartGlyph
          tint={() =>
            toneColor(
              activeView() === "chart" ? "tone-ink" : "tone-ink-secondary"
            )
          }
        />
      ),
    },
    {
      value: "table",
      label: look.copy().tableLabel,
      icon: (
        <TableGlyph
          tint={() =>
            toneColor(
              activeView() === "table" ? "tone-ink" : "tone-ink-secondary"
            )
          }
        />
      ),
    },
  ];

  const loadingView = (): JSX.Element => (
    <View testID={base("loading")} style={look.loadingStyle()}>
      <View style={look.loadingHeaderStyle()}>
        <View
          testID={base("loading-header-0")}
          style={look.loadingHeaderBarStyle(CHART_CARD_LOADING_HEADER_WIDTHS[0])}
        />
        <View
          testID={base("loading-header-1")}
          style={look.loadingHeaderBarStyle(CHART_CARD_LOADING_HEADER_WIDTHS[1])}
        />
      </View>
      <View style={look.loadingBarsStyle()}>
        <Each of={CHART_CARD_LOADING_BARS} key={(pct, index) => index}>
          {(pct, index) => (
            <View
              testID={base(`loading-bar-${index()}`)}
              style={look.loadingBarStyle(pct())}
            />
          )}
        </Each>
      </View>
    </View>
  );

  const emptyView = (): JSX.Element => (
    <View testID={base("empty")} role="status" style={look.emptyStyle()}>
      <View testID={base("empty-icon")} style={look.emptyIconTileStyle()}>
        <EmptyChartGlyph />
      </View>
      <Text testID={base("empty-title")} style={look.emptyTitleStyle()}>
        {look.emptyTitle()}
      </Text>
      <If when={hasDescription()}>
        {() => (
          <Text testID={base("empty-description")} style={look.emptyDescStyle()}>
            {props.emptyDescription ?? ""}
          </Text>
        )}
      </If>
    </View>
  );

  const tableView = (): JSX.Element => {
    const data = (): ToneChartCardTableData => props.tableData ?? { headers: [], rows: [] };
    return (
      <View testID={base("table-wrap")} style={look.tableWrapStyle()}>
        <Scroll horizontal scrollbar={false}>
          <View testID={base("table")} style={look.tableStyle()}>
            <View testID={base("table-head")} role="row" style={look.headerRowStyle()}>
              <Each of={data().headers} key={(header, index) => index}>
                {(header, index) => (
                  <View
                    testID={base(`th-${index()}`)}
                    role="columnheader"
                    style={look.headerCellStyle(index())}
                  >
                    <Text style={look.headerTextStyle(index())}>{header()}</Text>
                  </View>
                )}
              </Each>
            </View>
            <Each of={data().rows} key={(row, index) => index}>
              {(row, rowIndex) => (
                <View
                  testID={base(`tr-${rowIndex()}`)}
                  role="row"
                  style={look.bodyRowStyle(rowIndex(), data().rows.length)}
                  hoverStyle={look.bodyRowHoverStyle()}
                >
                  <Each of={row()} key={(cell, cellIndex) => cellIndex}>
                    {(cell, cellIndex) => (
                      <View
                        testID={base(`td-${rowIndex()}-${cellIndex()}`)}
                        role="cell"
                        style={look.bodyCellStyle(cellIndex())}
                      >
                        <Text style={look.bodyTextStyle(cellIndex())}>
                          {String(cell())}
                        </Text>
                      </View>
                    )}
                  </Each>
                </View>
              )}
            </Each>
          </View>
        </Scroll>
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle()}
    >
      <View testID={base("header")} style={look.headerStyle()}>
        <View testID={base("title-block")} style={look.titleBlockStyle()}>
          <Text testID={base("title")} style={look.titleStyle()}>
            {props.title}
          </Text>
          <If when={hasSubtitle()}>
            {() => (
              <Text testID={base("subtitle")} style={look.subtitleStyle()}>
                {props.subtitle ?? ""}
              </Text>
            )}
          </If>
          <If when={hasMetricRow()}>
            {() => (
              <View testID={base("metric-row")} style={look.metricRowStyle()}>
                <If when={props.metric !== undefined && props.metric !== null}>
                  {() => (
                    <Text testID={base("metric")} style={look.metricStyle()}>
                      {String(props.metric)}
                    </Text>
                  )}
                </If>
                <If when={!!props.delta}>
                  {() => (
                    <ToneBadge
                      testID={base("delta")}
                      tone={look.deltaTone()}
                      label={props.delta ?? ""}
                    />
                  )}
                </If>
              </View>
            )}
          </If>
        </View>
        <If when={hasControls()}>
          {() => (
            <View testID={base("controls")} style={look.controlsStyle()}>
              {props.controls}
              <If when={canToggle()}>
                {() => (
                  <ToneSegmentedControl
                    testID={base("view")}
                    ariaLabel={look.copy().toggleAriaLabel}
                    size="sm"
                    locale={look.locale()}
                    value={activeView()}
                    onChange={(next: ToneChartCardView) => view.set(next)}
                    options={toggleOptions()}
                  />
                )}
              </If>
              <If when={!!props.onExportCsv}>
                {() => (
                  <ToneButton
                    testID={base("export")}
                    type="button"
                    variant="secondary"
                    size="sm"
                    icon="download"
                    label={CHART_CARD_EXPORT_LABEL}
                    accessibilityLabel={look.copy().exportAriaLabel}
                    onPress={() => props.onExportCsv?.()}
                  />
                )}
              </If>
            </View>
          )}
        </If>
      </View>

      <View
        testID={base("body")}
        style={look.bodyStyle()}
        accessibilityState={look.loading() ? { busy: true } : undefined}
      >
        {look.loading()
          ? loadingView()
          : look.empty()
            ? emptyView()
            : showTable()
              ? tableView()
              : content}
      </View>

      <If when={hasFooter()}>
        {() => (
          <View testID={base("footer")} style={look.footerStyle()}>
            {typeof props.footer === "string" ? (
              <Text testID={base("footer-text")} style={look.footerTextStyle()}>
                {props.footer}
              </Text>
            ) : (
              props.footer
            )}
          </View>
        )}
      </If>
    </View>
  );
}

export default ToneChartCard;
