import { expect, open, test } from "nsh/test";
import {
  CHART_CARD_BODY_MARGIN_TOP,
  CHART_CARD_CONTROLS_GAP,
  CHART_CARD_EMPTY_DESC_MAX_WIDTH,
  CHART_CARD_EMPTY_DESC_MARGIN_TOP,
  CHART_CARD_EMPTY_ICON_MARGIN_BOTTOM,
  CHART_CARD_EMPTY_ICON_SIZE,
  CHART_CARD_EMPTY_ICON_TILE,
  CHART_CARD_EMPTY_MIN_HEIGHT,
  CHART_CARD_EMPTY_PAD_X,
  CHART_CARD_EMPTY_PAD_Y,
  CHART_CARD_EXPORT_LABEL,
  CHART_CARD_FOOTER_MARGIN_TOP,
  CHART_CARD_FOOTER_PAD_TOP,
  CHART_CARD_HEADER_GAP,
  CHART_CARD_LOADING_BARS,
  CHART_CARD_LOADING_BAR_GAP,
  CHART_CARD_LOADING_BARS_PAD_TOP,
  CHART_CARD_LOADING_HEADER_GAP,
  CHART_CARD_LOADING_HEADER_HEIGHT,
  CHART_CARD_LOADING_HEADER_WIDTHS,
  CHART_CARD_LOADING_HEIGHT,
  CHART_CARD_LOADING_PAD,
  CHART_CARD_METRIC_GAP,
  CHART_CARD_METRIC_ROW_PADDING_TOP,
  CHART_CARD_METRIC_TRACKING,
  CHART_CARD_TABLE_CELL_PAD_X,
  CHART_CARD_TABLE_CELL_PAD_Y,
  CHART_CARD_TITLE_BASIS,
  CHART_CARD_TITLE_BLOCK_GAP,
  CHART_CARD_TITLE_TRACKING,
  chartCardCanToggleTable,
  chartCardHasControls,
  chartCardHasFooter,
  chartCardHasMetricRow,
  chartCardLook,
  resolveChartCardActiveView,
  resolveChartCardCopy,
  resolveChartCardDeltaTone,
  resolveChartCardEmptyTitle,
  type ToneChartCardTableData,
} from "nsh-tone";

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;
const closeTo = (a: number, b: number, tol = 1) => Math.abs(a - b) <= tol;

const TABLE: ToneChartCardTableData = {
  headers: ["Bucket", "Views", "Cache hits", "Hit rate"],
  rows: [
    ["Mon", 48, 38, "79%"],
    ["Tue", 62, 51, "82%"],
    ["Wed", 59, 49, "83%"],
  ],
};

test("chart card foundation: constants, copy, delta tones, view logic and look", () => {
  // Constants mirror Tone classes.
  expect(CHART_CARD_HEADER_GAP).toBe(12);
  expect(CHART_CARD_TITLE_BLOCK_GAP).toBe(4);
  expect(CHART_CARD_TITLE_BASIS).toBe(176);
  expect(CHART_CARD_CONTROLS_GAP).toBe(6);
  expect(CHART_CARD_METRIC_ROW_PADDING_TOP).toBe(4);
  expect(CHART_CARD_METRIC_GAP).toBe(8);
  expect(CHART_CARD_METRIC_TRACKING).toBe(0.025);
  expect(CHART_CARD_TITLE_TRACKING).toBe(0.015);
  expect(CHART_CARD_BODY_MARGIN_TOP).toBe(16);
  expect(CHART_CARD_LOADING_HEIGHT).toBe(200);
  expect(CHART_CARD_LOADING_PAD).toBe(16);
  expect(CHART_CARD_LOADING_HEADER_GAP).toBe(12);
  expect(CHART_CARD_LOADING_HEADER_HEIGHT).toBe(12);
  expect(CHART_CARD_LOADING_HEADER_WIDTHS).toEqual([64, 80]);
  expect(CHART_CARD_LOADING_BARS).toEqual([42, 68, 54, 84, 62, 92, 74, 58]);
  expect(CHART_CARD_LOADING_BAR_GAP).toBe(10);
  expect(CHART_CARD_LOADING_BARS_PAD_TOP).toBe(16);
  expect(CHART_CARD_EMPTY_MIN_HEIGHT).toBe(180);
  expect(CHART_CARD_EMPTY_PAD_X).toBe(16);
  expect(CHART_CARD_EMPTY_PAD_Y).toBe(24);
  expect(CHART_CARD_EMPTY_ICON_TILE).toBe(40);
  expect(CHART_CARD_EMPTY_ICON_SIZE).toBe(20);
  expect(CHART_CARD_EMPTY_ICON_MARGIN_BOTTOM).toBe(12);
  expect(CHART_CARD_EMPTY_DESC_MARGIN_TOP).toBe(6);
  expect(CHART_CARD_EMPTY_DESC_MAX_WIDTH).toBe(384);
  expect(CHART_CARD_TABLE_CELL_PAD_X).toBe(12);
  expect(CHART_CARD_TABLE_CELL_PAD_Y).toBe(8);
  expect(CHART_CARD_FOOTER_MARGIN_TOP).toBe(16);
  expect(CHART_CARD_FOOTER_PAD_TOP).toBe(12);
  expect(CHART_CARD_EXPORT_LABEL).toBe("CSV");

  // Copy (en / zh / other).
  expect(resolveChartCardCopy("en")).toEqual({
    toggleAriaLabel: "Switch chart or table view",
    chartLabel: "Chart",
    tableLabel: "Table",
    exportAriaLabel: "Export CSV",
    emptyTitle: "No chart data",
  });
  expect(resolveChartCardCopy("fr")).toEqual(resolveChartCardCopy("en"));
  expect(resolveChartCardCopy("zh")).toEqual({
    toggleAriaLabel: "切换图表或数据表视图",
    chartLabel: "图表",
    tableLabel: "数据表",
    exportAriaLabel: "导出 CSV",
    emptyTitle: "暂无可视化数据",
  });
  expect(resolveChartCardCopy("zh-TW")).toEqual(resolveChartCardCopy("zh"));

  // Delta tone mapping.
  expect(resolveChartCardDeltaTone("success")).toBe("success");
  expect(resolveChartCardDeltaTone("danger")).toBe("danger");
  expect(resolveChartCardDeltaTone("destructive")).toBe("danger");
  expect(resolveChartCardDeltaTone("neutral")).toBe("neutral");
  expect(resolveChartCardDeltaTone(undefined)).toBe("success");
  expect(resolveChartCardDeltaTone("unknown")).toBe("neutral");

  // Table toggle availability and active view resolution.
  expect(chartCardCanToggleTable(undefined)).toBe(false);
  expect(chartCardCanToggleTable({ headers: [], rows: [] })).toBe(false);
  expect(chartCardCanToggleTable({ headers: ["A"], rows: [] })).toBe(true);
  expect(resolveChartCardActiveView("table", undefined)).toBe("chart");
  expect(resolveChartCardActiveView("table", { headers: [], rows: [] })).toBe("chart");
  expect(resolveChartCardActiveView("table", TABLE)).toBe("table");
  expect(resolveChartCardActiveView("chart", TABLE)).toBe("chart");
  expect(resolveChartCardActiveView(undefined, TABLE)).toBe("chart");

  // Empty title override.
  expect(resolveChartCardEmptyTitle(undefined, "en")).toBe("No chart data");
  expect(resolveChartCardEmptyTitle(undefined, "zh")).toBe("暂无可视化数据");
  expect(resolveChartCardEmptyTitle("Nothing yet", "zh")).toBe("Nothing yet");
  expect(resolveChartCardEmptyTitle("", "en")).toBe("");

  // Visibility predicates.
  expect(chartCardHasControls(undefined, false, undefined)).toBe(false);
  expect(chartCardHasControls({}, false, undefined)).toBe(true);
  expect(chartCardHasControls(undefined, true, undefined)).toBe(true);
  expect(chartCardHasControls(undefined, false, () => {})).toBe(true);
  expect(chartCardHasMetricRow(undefined, undefined)).toBe(false);
  expect(chartCardHasMetricRow(0, undefined)).toBe(true);
  expect(chartCardHasMetricRow(undefined, "+1%")).toBe(true);
  expect(chartCardHasMetricRow(undefined, "")).toBe(false);
  expect(chartCardHasFooter(undefined)).toBe(false);
  expect(chartCardHasFooter(null)).toBe(false);
  expect(chartCardHasFooter("")).toBe(false);
  expect(chartCardHasFooter("Source")).toBe(true);
  expect(chartCardHasFooter({})).toBe(true);

  // Look: root paper, header, metric, loading, empty, table and footer styles.
  const look = chartCardLook({
    tableData: () => TABLE,
    metric: () => "14,820",
    delta: () => "+6.42%",
    deltaTone: () => "success",
    loading: () => true,
    empty: () => false,
    locale: () => "en",
  });
  expect(look.canToggleTable()).toBe(true);
  expect(look.activeView()).toBe("chart");
  expect(look.loading()).toBe(true);
  expect(look.empty()).toBe(false);
  expect(look.deltaTone()).toBe("success");
  expect(look.copy()).toEqual(resolveChartCardCopy("en"));

  const root = look.rootStyle();
  expect(root.padding).toBe(20);
  expect(root.borderRadius).toBe(16);
  expect(root.borderWidth).toBe(1);
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(typeof root.boxShadow).toBe("string");
  expect(root.flexDirection).toBe("column");
  expect(root.minWidth).toBe(0);

  const header = look.headerStyle();
  expect(header.flexWrap).toBe("wrap");
  expect(header.gap).toBe(12);
  expect(look.titleBlockStyle()).toMatchObject({
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 176,
    gap: 4,
  });
  const title = look.titleStyle();
  expect(title.fontSize).toBe(15);
  expect(title.fontWeight).toBe(600);
  expect(near(title.letterSpacing as number, -0.225)).toBe(true);
  expect(title.color).toBe("#09090bff");
  const subtitle = look.subtitleStyle();
  expect(subtitle.fontSize).toBe(14);
  expect(subtitle.color).toBe("#4c4c52ff");
  expect(look.metricRowStyle()).toMatchObject({
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    gap: 8,
    paddingTop: 4,
  });
  const metric = look.metricStyle();
  expect(metric.fontSize).toBe(25);
  expect(metric.lineHeight).toBe(25);
  expect(metric.fontWeight).toBe(600);
  expect(near(metric.letterSpacing as number, -0.625)).toBe(true);
  expect(metric.color).toBe("#09090bff");
  expect(metric.fontVariant).toEqual(["tabular-nums"]);
  expect(look.controlsStyle()).toMatchObject({
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    maxWidth: "100%",
    minWidth: 0,
  });
  expect(look.bodyStyle().marginTop).toBe(16);

  // Loading skeleton geometry.
  const loading = look.loadingStyle();
  expect(loading.height).toBe(200);
  expect(loading.padding).toBe(16);
  expect(loading.borderRadius).toBe(10);
  expect(loading.backgroundColor).toBe("#fafafaff");
  expect(loading.justifyContent).toBe("space-between");
  expect(look.loadingHeaderStyle()).toMatchObject({ gap: 12, alignItems: "center" });
  expect(look.loadingHeaderBarStyle(64)).toMatchObject({
    width: 64,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#09090b0b",
  });
  expect(look.loadingHeaderBarStyle(80).width).toBe(80);
  expect(look.loadingBarsStyle()).toMatchObject({
    alignItems: "flex-end",
    gap: 10,
    flexGrow: 1,
    paddingTop: 16,
  });
  const bar = look.loadingBarStyle(42);
  expect(bar.height).toBe("42%");
  expect(bar.flexGrow).toBe(1);
  expect(bar.flexBasis).toBe(0);
  expect(bar.borderTopLeftRadius).toBe(6);
  expect(bar.borderTopRightRadius).toBe(6);
  expect(bar.backgroundColor).toBe("#09090b0b");

  // Empty well styles.
  const empty = look.emptyStyle();
  expect(empty.minHeight).toBe(180);
  expect(empty.borderRadius).toBe(16);
  expect(empty.paddingHorizontal).toBe(16);
  expect(empty.paddingVertical).toBe(24);
  expect(empty.backgroundColor).toBe("#fafafaff");
  expect(empty.alignItems).toBe("center");
  expect(empty.justifyContent).toBe("center");
  const tile = look.emptyIconTileStyle();
  expect(tile.width).toBe(40);
  expect(tile.height).toBe(40);
  expect(tile.marginBottom).toBe(12);
  expect(tile.borderRadius).toBe(10);
  expect(tile.borderWidth).toBe(1);
  expect(tile.borderColor).toBe("#e8e8ebff");
  expect(typeof tile.boxShadow).toBe("string");
  expect(look.emptyTitleStyle()).toMatchObject({ fontSize: 15, fontWeight: 600, textAlign: "center" });
  const desc = look.emptyDescStyle();
  expect(desc.marginTop).toBe(6);
  expect(desc.maxWidth).toBe(384);
  expect(desc.fontSize).toBe(14);
  expect(desc.lineHeight).toBe(23);
  expect(desc.color).toBe("#4c4c52ff");
  expect(desc.textAlign).toBe("center");

  // Table styles.
  expect(look.tableWrapStyle()).toMatchObject({
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#09090b0e",
  });
  expect(look.headerRowStyle()).toMatchObject({
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e8e8ebff",
    backgroundColor: "#fafafaff",
  });
  expect(look.headerCellStyle(0)).toMatchObject({
    flexGrow: 1,
    flexBasis: 0,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "flex-start",
  });
  expect(look.headerCellStyle(1).alignItems).toBe("flex-end");
  expect(look.headerTextStyle(0)).toMatchObject({
    fontSize: 13,
    fontWeight: 500,
    color: "#323236ff",
    textAlign: "left",
  });
  expect(look.headerTextStyle(2).textAlign).toBe("right");
  expect(look.bodyRowStyle(0, 3)).toMatchObject({ borderBottomWidth: 1, borderBottomColor: "#09090b0e" });
  expect(look.bodyRowStyle(2, 3).borderBottomWidth).toBe(0);
  expect(look.bodyCellStyle(0).alignItems).toBe("flex-start");
  expect(look.bodyCellStyle(1).alignItems).toBe("flex-end");
  expect(look.bodyTextStyle(0)).toMatchObject({
    fontSize: 13,
    fontWeight: 500,
    color: "#09090bff",
    fontVariant: ["tabular-nums"],
    textAlign: "left",
  });
  expect(look.bodyTextStyle(1)).toMatchObject({ fontWeight: 400, textAlign: "right" });

  // Footer styles.
  expect(look.footerStyle()).toMatchObject({
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#09090b0e",
    paddingTop: 12,
  });
  expect(look.footerTextStyle()).toMatchObject({ fontSize: 13, color: "#4c4c52ff" });

  // Chinese look: copy, no heading tracking, empty title.
  const zh = chartCardLook({ locale: () => "zh", empty: () => true });
  expect(zh.zh()).toBe(true);
  expect(zh.copy()).toEqual(resolveChartCardCopy("zh"));
  expect(zh.emptyTitle()).toBe("暂无可视化数据");
  expect(zh.titleStyle().letterSpacing).toBe(0);
  expect(zh.titleStyle().fontSize).toBe(15);
  const zhOverride = chartCardLook({ locale: () => "zh", emptyTitle: () => "自定义" });
  expect(zhOverride.emptyTitle()).toBe("自定义");
});

test("ToneChartCard renders header, metric, badge, controls, footer, empty, loading and table views", async () => {
  const app = await open("./entries/chart-card.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 1500,
    platform: "linux",
  });
  await app.waitFor("id:cc-main-title", { timeout: 10000 });

  // Root paper: 500pt column width, 20pt padding, radii.lg.
  expect(app.layout("id:cc-main")!.width).toBe(500);
  const rootStyle = app.viewStyle("id:cc-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.borderWidths).toBeDefined();
  expect(rootStyle.cornerRadii![0]).toBe(16);

  // Header block: title 15/600 ink, subtitle 14 muted, metric 25/600, delta badge.
  expect(app.texts("id:cc-main-title")).toEqual(["Docs Views & Cache Hits"]);
  expect(app.texts("id:cc-main-subtitle")).toEqual(["Last 7 days"]);
  expect(app.texts("id:cc-main-metric")).toEqual(["14,820"]);
  expect(app.texts("id:cc-main-delta")).toEqual(["+6.42%"]);
  const titleSpan = app.spanStyle("id:cc-main-title >> text:Docs Views & Cache Hits")!;
  expect(titleSpan.fontSize).toBe(15);
  expect(titleSpan.fontWeight).toBe(600);
  expect(titleSpan.color).toBe("#09090bff");
  const subtitleSpan = app.spanStyle("id:cc-main-subtitle >> text:Last 7 days")!;
  expect(subtitleSpan.fontSize).toBe(14);
  expect(subtitleSpan.color).toBe("#4c4c52ff");
  const metricSpan = app.spanStyle("id:cc-main-metric >> text:14,820")!;
  expect(metricSpan.fontSize).toBe(25);
  expect(metricSpan.fontWeight).toBe(600);
  expect(metricSpan.color).toBe("#09090bff");
  // Layout: header 460 wide, title-block and controls group on one row.
  const mainHeader = app.layout("id:cc-main-header")!;
  expect(mainHeader.width).toBe(458);
  expect(app.layout("id:cc-chart-body")!.width).toBe(458);
  // Body starts 16pt below the header bottom.
  const mainBody = app.layout("id:cc-main-body")!;
  expect(closeTo(mainBody.y, mainHeader.y + mainHeader.height + 16, 1.5)).toBe(true);

  // Controls: view toggle group + export button.
  expect(app.texts("id:cc-main-view-item-chart-label")).toEqual(["Chart"]);
  expect(app.texts("id:cc-main-view-item-table-label")).toEqual(["Table"]);
  expect(app.accessibility("id:cc-main-view")!.label).toBe("Switch chart or table view");
  expect(app.texts("id:cc-main-export")[0]).toBe("CSV");
  expect(app.accessibility("id:cc-main-export")!.label).toBe("Export CSV");
  const controlsLayout = app.layout("id:cc-main-controls")!;
  expect(controlsLayout.width).toBeLessThanOrEqual(458);

  // Chart body is visible; empty/loading/table aren't.
  expect(app.shows("id:cc-chart-body")).toBe(true);
  expect(app.shows("id:cc-main-table-wrap")).toBe(false);
  expect(app.shows("id:cc-main-loading")).toBe(false);
  expect(app.shows("id:cc-main-empty")).toBe(false);

  // Footer node below a hairline.
  expect(app.texts("id:cc-footer-note")).toEqual(["Updated just now"]);
  const mainFooter = app.layout("id:cc-main-footer")!;
  const mainBodyLayout = app.layout("id:cc-main-body")!;
  expect(mainFooter.y).toBeGreaterThanOrEqual(mainBodyLayout.y + mainBodyLayout.height + 15);

  // Danger tone card: no subtitle, no table toggle, no export; metric + delta.
  expect(app.shows("id:cc-danger-subtitle")).toBe(false);
  expect(app.shows("id:cc-danger-view")).toBe(false);
  expect(app.shows("id:cc-danger-export")).toBe(false);
  expect(app.shows("id:cc-danger-controls")).toBe(false);
  expect(app.texts("id:cc-danger-metric")).toEqual(["3.2%"]);
  expect(app.texts("id:cc-danger-delta")).toEqual(["-2.1%"]);
  expect(app.texts("id:cc-danger-text")).toEqual(["danger-body"]);
  expect(app.shows("id:cc-danger-footer")).toBe(false);

  // Export click logs; caller controls + zh export log too.
  await app.press("id:cc-main-export");
  await app.waitUntil(() => app.texts("id:cc-log")[0] === "export", { timeout: 3000 });
  await app.press("id:cc-zh-export");
  await app.waitUntil(() => app.texts("id:cc-log")[0] === "export | zh-export", { timeout: 3000 });
  await app.press("id:cc-action");
  await app.waitUntil(() => app.texts("id:cc-log")[0] === "export | zh-export | action", {
    timeout: 3000,
  });
  await app.press("id:cc-controls-export");
  await app.waitUntil(
    () => app.texts("id:cc-log")[0] === "export | zh-export | action | export",
    { timeout: 3000 }
  );
  expect(app.shows("id:cc-controls-controls")).toBe(true);

  // Chart ↔ Table toggle (uncontrolled view state).
  await app.press("id:cc-main-view-item-table");
  await app.waitUntil(() => app.shows("id:cc-main-table-wrap"), { timeout: 3000 });
  expect(app.shows("id:cc-chart-body")).toBe(false);
  const wrap = app.layout("id:cc-main-table-wrap")!;
  expect(wrap.width).toBe(458);
  expect(app.texts("id:cc-main-th-0")).toEqual(["Bucket"]);
  expect(app.texts("id:cc-main-th-1")).toEqual(["Views"]);
  expect(app.texts("id:cc-main-th-2")).toEqual(["Cache hits"]);
  expect(app.texts("id:cc-main-th-3")).toEqual(["Hit rate"]);
  expect(app.texts("id:cc-main-td-0-0")).toEqual(["Mon"]);
  expect(app.texts("id:cc-main-td-0-1")).toEqual(["48"]);
  expect(app.texts("id:cc-main-td-0-3")).toEqual(["79%"]);
  expect(app.texts("id:cc-main-td-2-2")).toEqual(["49"]);
  expect(app.accessibility("id:cc-main-th-1")!.role).toBe("columnheader");
  expect(app.accessibility("id:cc-main-td-0-1")!.role).toBe("cell");
  // Header row is 36pt tall (8+20+8) and first/last cells align opposite ends.
  const th0 = app.layout("id:cc-main-th-0")!;
  const th3 = app.layout("id:cc-main-th-3")!;
  expect(closeTo(th0.height, 36, 1)).toBe(true);
  expect(closeTo(th0.width, 115, 2)).toBe(true);
  expect(th3.x).toBeGreaterThan(th0.x);
  // Table rows: first row 36pt, last row has no bottom rule.
  expect(closeTo(app.layout("id:cc-main-tr-0")!.height, 36, 1)).toBe(true);
  // Toggle back to chart restores children.
  await app.press("id:cc-main-view-item-chart");
  await app.waitUntil(() => app.shows("id:cc-chart-body"), { timeout: 3000 });
  expect(app.shows("id:cc-main-table-wrap")).toBe(false);

  // defaultView="table" starts on the table; toggling to chart shows children.
  expect(app.shows("id:cc-default-table-table-wrap")).toBe(true);
  expect(app.shows("id:cc-default-chart")).toBe(false);
  await app.press("id:cc-default-table-view-item-chart");
  await app.waitUntil(() => app.shows("id:cc-default-chart"), { timeout: 3000 });
  expect(app.shows("id:cc-default-table-table-wrap")).toBe(false);
  expect(app.texts("id:cc-default-chart")).toEqual(["default-chart-body"]);

  // Empty well: 180pt tall, icon tile 40×40, title/description, child hidden.
  expect(app.shows("id:cc-empty-chart")).toBe(false);
  expect(app.shows("id:cc-empty-empty")).toBe(true);
  const emptyBox = app.layout("id:cc-empty-empty")!;
  expect(emptyBox.width).toBe(458);
  expect(emptyBox.height).toBe(180);
  const emptyStyle = app.viewStyle("id:cc-empty-empty")!;
  expect(emptyStyle.backgroundColor).toBe("#fafafaff");
  expect(emptyStyle.cornerRadii![0]).toBe(16);
  const tile = app.layout("id:cc-empty-empty-icon")!;
  expect(tile.width).toBe(40);
  expect(tile.height).toBe(40);
  expect(app.texts("id:cc-empty-empty-title")).toEqual(["Nothing yet"]);
  expect(app.texts("id:cc-empty-empty-description")).toEqual(["Try another range"]);
  expect(app.accessibility("id:cc-empty-empty")!.role).toBe("status");
  const emptyTitleSpan = app.spanStyle("id:cc-empty-empty-title >> text:Nothing yet")!;
  expect(emptyTitleSpan.fontSize).toBe(15);
  expect(emptyTitleSpan.fontWeight).toBe(600);
  expect(emptyTitleSpan.color).toBe("#09090bff");
  const emptyDescSpan = app.spanStyle("id:cc-empty-empty-description >> text:Try another range")!;
  expect(emptyDescSpan.fontSize).toBe(14);
  expect(emptyDescSpan.color).toBe("#4c4c52ff");
  // Default empty card: localized title, no description node.
  expect(app.texts("id:cc-empty-default-empty-title")).toEqual(["No chart data"]);
  expect(app.shows("id:cc-empty-default-empty-description")).toBe(false);
  expect(app.shows("id:cc-empty-default-chart")).toBe(false);

  // Loading card: 200pt subtle box, two header pills, eight bars; body hidden.
  expect(app.shows("id:cc-loading-chart")).toBe(false);
  expect(app.shows("id:cc-loading-table-wrap")).toBe(false);
  expect(app.shows("id:cc-loading-empty")).toBe(false);
  const loadingBox = app.layout("id:cc-loading-loading")!;
  expect(loadingBox.width).toBe(458);
  expect(loadingBox.height).toBe(200);
  const loadingStyle = app.viewStyle("id:cc-loading-loading")!;
  expect(loadingStyle.backgroundColor).toBe("#fafafaff");
  expect(loadingStyle.cornerRadii![0]).toBe(10);
  const pill0 = app.layout("id:cc-loading-loading-header-0")!;
  const pill1 = app.layout("id:cc-loading-loading-header-1")!;
  expect(pill0.width).toBe(64);
  expect(pill0.height).toBe(12);
  expect(pill1.width).toBe(80);
  expect(pill1.height).toBe(12);
  const bar0 = app.layout("id:cc-loading-loading-bar-0")!;
  const bar5 = app.layout("id:cc-loading-loading-bar-5")!;
  const bar7 = app.layout("id:cc-loading-loading-bar-7")!;
  expect(app.shows("id:cc-loading-loading-bar-7")).toBe(true);
  expect(bar5.height).toBeGreaterThan(bar0.height);
  expect(bar5.height).toBeGreaterThan(bar7.height);
  expect(closeTo(bar0.width, bar5.width, 2)).toBe(true);
  expect(app.shows("id:cc-loading-loading-bar-8")).toBe(false);
  // Header still shows metric/delta/toggle/export while loading.
  expect(app.texts("id:cc-loading-metric")).toEqual(["9,999"]);
  expect(app.shows("id:cc-loading-view")).toBe(true);

  // Chinese card: copy, labels, aria and table still work.
  expect(app.texts("id:cc-zh-subtitle")).toEqual(["最近 7 天"]);
  expect(app.texts("id:cc-zh-view-item-chart-label")).toEqual(["图表"]);
  expect(app.texts("id:cc-zh-view-item-table-label")).toEqual(["数据表"]);
  expect(app.accessibility("id:cc-zh-view")!.label).toBe("切换图表或数据表视图");
  expect(app.accessibility("id:cc-zh-export")!.label).toBe("导出 CSV");
  expect(app.texts("id:cc-zh-chart")).toEqual(["zh-chart"]);
  await app.press("id:cc-zh-view-item-table");
  await app.waitUntil(() => app.shows("id:cc-zh-table-wrap"), { timeout: 3000 });
  expect(app.texts("id:cc-zh-td-0-0")).toEqual(["Mon"]);
  expect(app.shows("id:cc-zh-chart")).toBe(false);
  expect(app.texts("id:cc-zh-empty-empty-title")).toEqual(["暂无可视化数据"]);
  expect(app.texts("id:cc-zh-empty-empty-description")).toEqual(["换个时间范围试试"]);

  // Neutral delta + numeric metric; footer string and empty-string footer.
  expect(app.texts("id:cc-neutral-metric")).toEqual(["42"]);
  expect(app.texts("id:cc-neutral-delta")).toEqual(["flat"]);
  expect(app.shows("id:cc-footer-string-footer")).toBe(true);
  expect(app.texts("id:cc-footer-string-footer-text")).toEqual(["Source: analytics"]);
  expect(app.shows("id:cc-falsy-footer-footer")).toBe(false);
});

test("ToneChartCard dark scheme tokens", async () => {
  const app = await open("./entries/chart-card.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 1500,
    platform: "linux",
  });
  await app.waitFor("id:cc-main-title", { timeout: 10000 });
  expect(app.spanStyle("id:cc-main-title >> text:Docs Views & Cache Hits")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:cc-main-subtitle >> text:Last 7 days")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:cc-main-metric >> text:14,820")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:cc-footer-note >> text:Updated just now")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:cc-empty-empty-title >> text:Nothing yet")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:cc-empty-empty-description >> text:Try another range")!.color).toBe(
    "#b4b4baff"
  );
  // Table view in dark.
  await app.press("id:cc-main-view-item-table");
  await app.waitUntil(() => app.shows("id:cc-main-table-wrap"), { timeout: 3000 });
  expect(app.spanStyle("id:cc-main-th-1 >> text:Views")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:cc-main-td-0-1 >> text:48")!.color).toBe("#fafafaff");
  expect(app.accessibility("id:cc-main-view")!.label).toBe("Switch chart or table view");
});
