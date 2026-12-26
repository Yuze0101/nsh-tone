---
title: 图表卡片
description: ToneChartCard —— Tone UI 的标准化分析图表容器适配到 NSH：`.tone-card` 纸面（surface-card、1pt tone-border、radii.lg、20pt 内边距、shadowCard），可换行头部左侧为标题块（15pt/600 墨色标题、−0.015em 字距，可选 14pt muted 副标题，可选 25pt/600 等宽墨色指标及上方 tone 徽章增量），右侧为尾部控件——调用方 controls、由 tableData.headers 驱动的 sm ToneSegmentedControl 图表 ↔ 数据表切换、以及调用 onExportCsv 的 secondary CSV ToneButton；下方主体按优先级依次为静态 200pt subtle 加载骨架（两个 12pt 胶囊宽 64/80 与八根底对齐柱 42/68/54/84/62/92/74/58%，顶部 radii.sm 圆角）、180pt 无边框 subtle 空态井（radii.lg、40pt 图标块、15pt/600 标题、14pt muted 描述、role="status"）、条纹数据表（subtle 表头行 + tone-border 分隔线、细线行分隔、12×8 单元格、首列起对齐其余止对齐、row/cell 角色）或调用方图表 children，最后为 tone-border-subtle 细线上方的可选页脚。
order: 129
group: core
---

# 图表卡片

`ToneChartCard` 是 Tone 的**分析图表容器**：原生卡片，把指标头部、尾部控件、图表 ↔ 数据表切换、CSV 导出动作、加载与空态、数据表回退与页脚包裹在任意图表主体之外。典型用法即 Tone 演示：头部放一个 `ToneSegmentedControl` 时间窗口，`children` 放 `ToneLineAreaChart`，`tableData` 由同一组序列生成让用户能在表格中核对精确数值，`onExportCsv` 在页脚写入导出确认。

`looks/chart-card.ts` 承载文案、视图/切换逻辑、增量色调映射、可见性谓词、几何常量与全部样式；`ui/chart-card.tsx` 用原生 `View`/`Text` 加上共享的 `ToneBadge`、`ToneSegmentedControl` 与 `ToneButton`（内置 `download` 字形）原语渲染。导出自 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel。

## 布局几何与令牌

| 元素 | 值 |
|---|---|
| 根 | 纵向，`minWidth: 0`，内边距 `cardP`（20pt），圆角 `radii.lg`（16），`borderCurve: "continuous"`，1pt `tone-border`，`surface-card` 填充，`shadowCard`；`style` 最后合并 |
| 头部 | 横向，`flexWrap: "wrap"`，`alignItems: "flex-start"`，`justifyContent: "space-between"`，`gap: 12` |
| 标题块 | `flexGrow: 1`，`flexShrink: 1`，`flexBasis: 176`，`minWidth: 0`，`gap: 4` |
| 标题文字 | `text.base`（15pt），`lineHeight: round(15 × 1.5)` = 23，600，`tone-ink`，字距 `−0.015em`（−0.225pt；`zh*` 为 `0`），单行 |
| 副标题文字 | `text.caption`（14pt），`lineHeight: round(14 × 1.5)` = 21，400，`muted` |
| 指标行 | 横向，`flexWrap: "wrap"`，`alignItems: "baseline"`，`gap: 8`，`paddingTop: 4`；存在 `metric` 或 `delta` 时显示 |
| 指标文字 | `text["2xl"]`（25pt），`lineHeight: 1`（25），600，等宽数字，`tone-ink`，字距 `−0.025em`（−0.625pt），单行 |
| 增量徽章 | `ToneBadge`，解析后色调（`success` → success；`danger`/`destructive` → danger；省略 `deltaTone` 默认 `success`；其余未知值 → neutral），文案为 `delta` |
| 控件组 | 横向，`flexWrap: "wrap"`，`alignItems: "center"`，`gap: 6`，`maxWidth: "100%"`，`minWidth: 0`，`flexShrink: 1`；存在 `controls`、切换或 `onExportCsv` 时显示 |
| 视图切换 | `ToneSegmentedControl` `size="sm"`，`ariaLabel` 为本地化 `toggleAriaLabel`，选项 `chart`（"Chart"/"图表"）与 `table`（"Table"/"数据表"），配 13×13 原生 View 字形（柱状 / 网格框），激活为 `tone-ink` 否则 `secondary`；仅当 `tableData.headers.length > 0` 时渲染 |
| CSV 按钮 | `ToneButton` `type="button"`，`variant="secondary"`，`size="sm"`，内置 `download` 图标，标签 `CSV`，`accessibilityLabel` 为本地化 `exportAriaLabel`；仅当提供 `onExportCsv` 时渲染 |
| 主体 | `marginTop: 16`；`loading` 时设置 `accessibilityState = { busy: true }` |
| 加载骨架 | 高 200，纵向 `justifyContent: "space-between"`，圆角 `radii.md`（10），`subtle` 填充，内边距 16；头部行两枚 12pt 高 `muted` 胶囊宽 64 与 80（圆角 `radii.sm`），`gap: 12`；柱行（`flexGrow: 1`，`alignItems: "flex-end"`，`gap: 10`，`paddingTop: 16`）八根等宽（`flexGrow: 1`，`flexBasis: 0`）`muted` 柱，高 42 / 68 / 54 / 84 / 62 / 92 / 74 / 58%，顶部 `radii.sm` 圆角 |
| 空态井 | `minHeight: 180`，纵向居中，圆角 `radii.lg`，`subtle` 填充，内边距 16×24；40×40 图标块（圆角 `radii.md`、1pt `tone-border`、`surface` 填充、`shadowXs`、`marginBottom: 12`）内放 20×20 `secondary` 基线 + 三柱字形；标题 `text.base`/600 `tone-ink` 居中带标题字距；可选描述 `text.caption`（14pt），`lineHeight: round(14 × 1.625)` = 23，`muted`，居中，`marginTop: 6`，`maxWidth: 384`；根为 `role="status"` |
| 数据表 | 外层带 1pt `tone-border-subtle` 上下边线，`overflow: "hidden"`；横向 `Scroll`（`scrollbar={false}`）包全宽纵向容器；表头行 `subtle` 填充 + 1pt `tone-border` 底边；行间 1pt `tone-border-subtle` 分隔（末行除外）；主体行 `hoverStyle` 为 `hover` 填充；每个单元格 `flexGrow: 1`、`flexBasis: 0`、内边距 12×8；表头文字 `text.sm`（13pt），`lineHeight: round(13 × 1.5)` = 20，500，`secondary`；主体文字 `text.sm`/20，首列 500 其余 400，`tone-ink`，等宽数字；首列起对齐，其余数值列止对齐（表头与主体一致） |
| 页脚 | `marginTop: 16`，1pt `tone-border-subtle` 顶线，`paddingTop: 12`；字符串渲染为 `text.sm`/20 `muted` 文本，JSX 节点原样渲染；`footer` 为 `undefined`、`null` 或 `""` 时隐藏 |

## 逻辑与内容优先级

- **文案**（`resolveChartCardCopy`）：`locale` 以 `zh` 开头 → `{ toggleAriaLabel: "切换图表或数据表视图", chartLabel: "图表", tableLabel: "数据表", exportAriaLabel: "导出 CSV", emptyTitle: "暂无可视化数据" }`；否则英文 `{ Switch chart or table view, Chart, Table, Export CSV, No chart data }`。省略 `locale` 时默认取 NSH `locale()`。
- **切换**（`chartCardCanToggleTable`）：仅当 `tableData` 至少有一个表头时显示。内部视图信号初值 `defaultView ?? "chart"`；`resolveChartCardActiveView` 在无表格时强制回到 `"chart"`，避免过期或误配的 `"table"` 隐藏图表。
- **主体优先级**：`loading` → 加载骨架；否则 `empty` → 空态井；否则激活视图为 `"table"` 且存在 `tableData` → 数据表；否则 `children`。
- **空态**：标题取 `emptyTitle ?? resolveChartCardEmptyTitle(locale)`（本地化默认）；`emptyDescription` 非空时才渲染。
- **表格**：表头在 `row` 内以 `columnheader` 渲染；每个主体行是 `row` 含 `cell` 子节点；单元格经 `String(cell)` 转换（支持字符串与数字）。
- **导出**：按下 CSV 按钮调用 `onExportCsv()`；卡片本身不写文件。
- **可见性谓词**：`chartCardHasControls(controls, canToggleTable, onExportCsv)`、`chartCardHasMetricRow(metric, delta)` 与 `chartCardHasFooter(footer)` 分别驱动头部尾部控件组、指标行与页脚。
- **指标**：`metric` 接受字符串或数字，按 `String(metric)` 渲染。

## 无障碍

- 空态井为 `role="status"`，图标块为装饰性 View 对读屏隐藏，标题文字与可选描述文字可读。
- 数据表把 `table-head` 暴露为 `role="row"`，其内为 `role="columnheader"`；每个主体行为 `role="row"`、子节点 `role="cell"`。
- 图表 ↔ 数据表切换是带本地化 `toggleAriaLabel` 的 `ToneSegmentedControl`；CSV 按钮携带 `accessibilityLabel` = 本地化 `exportAriaLabel`（如 "Export CSV" / "导出 CSV"）。
- `loading` 时主体设置 `accessibilityState = { busy: true }`；骨架全部为无文字的装饰 View。

## API —— `ToneChartCard`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `string` | 头部标题（15pt/600 墨色，单行） |
| `subtitle` | `string` | 可选副标题，位于标题下 |
| `metric` | `string \| number` | 可选 25pt/600 等宽指标读数 |
| `delta` | `string` | 可选增量徽章文案，位于指标旁 |
| `deltaTone` | `"success" \| "danger" \| "destructive" \| "neutral"` | 徽章色调（`danger`/`destructive` → danger，`success` 或省略 → success，其余 → neutral） |
| `controls` | `JSX.Element` | 调用方控件，置于尾部控件组开头 |
| `loading` | `boolean` | 用 200pt 加载骨架替代主体 |
| `empty` | `boolean` | 用 180pt 空态井替代主体（优先于表格与 children） |
| `emptyTitle` | `string` | 空态标题覆盖；默认本地化 "No chart data" / "暂无可视化数据" |
| `emptyDescription` | `string` | 可选空态描述 |
| `tableData` | `{ headers: string[]; rows: (string \| number)[][] }` | 启用图表 ↔ 数据表切换与数据表视图的数据集 |
| `defaultView` | `"chart" \| "table" = "chart"` | 存在 `tableData` 时的初始视图 |
| `onExportCsv` | `() => void` | 渲染 CSV 按钮并处理点击 |
| `footer` | `JSX.Element \| string` | 细线上方的页脚内容；`undefined`/`null`/`""` 隐藏 |
| `locale` | `string` | 文案语言（`en` / `zh*`）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根的附加 class |
| `testID` | `string` | 前缀；子节点使用 `-header`、`-title-block`、`-title`、`-subtitle`、`-metric-row`、`-metric`、`-delta`、`-controls`、`-view`（项 `-item-chart` / `-item-table`）、`-export`、`-body`、`-loading`（`-loading-header-0/1`、`-loading-bar-0..7`）、`-empty`（`-empty-icon`、`-empty-title`、`-empty-description`）、`-table-wrap`、`-table`、`-table-head`、`-th-<i>`、`-tr-<r>`、`-td-<r>-<c>`、`-footer`、`-footer-text` |
| `style` | `ViewStyle` | 最后合并的根附加样式 |
| `children` | `JSX.Element` | 非加载、空态、表格视图时显示的图表主体 |

NSH 偏差：加载骨架柱为静态（无流光扫过），指标与增量为静态文本（无滚动数字动画），图表/数据切换字形由原生 View 组合而非内置 Lucide 图标，CSV 按钮使用内置 `download` 字形，表格单元格接受字符串/数字而非任意 JSX，横向滚动使用 NSH `Scroll`（`scrollbar={false}`），不适用 `data-tone-*` / 任意 HTML 透传。

## Look 导出与纯函数

`packages/tone/src/looks/chart-card.ts`（同时导出自 `nsh-tone/charts`）：

- 类型：`ToneChartCardView`、`ToneChartCardDeltaTone`、`ToneChartCardResolvedDeltaTone`、`ToneChartCardTableData`、`ToneChartCardCopy`、`ChartCardLookOptions`。
- 常量：`CHART_CARD_DEFAULT_WIDTH = 480`、`CHART_CARD_HEADER_GAP = 12`、`CHART_CARD_TITLE_BLOCK_GAP = 4`、`CHART_CARD_TITLE_BASIS = 176`、`CHART_CARD_CONTROLS_GAP = 6`、`CHART_CARD_METRIC_ROW_PADDING_TOP = 4`、`CHART_CARD_METRIC_GAP = 8`、`CHART_CARD_METRIC_TRACKING = 0.025`、`CHART_CARD_TITLE_TRACKING = 0.015`、`CHART_CARD_BODY_MARGIN_TOP = 16`、`CHART_CARD_LOADING_HEIGHT = 200`、`CHART_CARD_LOADING_PAD = 16`、`CHART_CARD_LOADING_HEADER_GAP = 12`、`CHART_CARD_LOADING_HEADER_HEIGHT = 12`、`CHART_CARD_LOADING_HEADER_WIDTHS = [64, 80]`、`CHART_CARD_LOADING_BARS = [42, 68, 54, 84, 62, 92, 74, 58]`、`CHART_CARD_LOADING_BAR_GAP = 10`、`CHART_CARD_LOADING_BARS_PAD_TOP = 16`、`CHART_CARD_EMPTY_MIN_HEIGHT = 180`、`CHART_CARD_EMPTY_PAD_X = 16`、`CHART_CARD_EMPTY_PAD_Y = 24`、`CHART_CARD_EMPTY_ICON_TILE = 40`、`CHART_CARD_EMPTY_ICON_SIZE = 20`、`CHART_CARD_EMPTY_ICON_MARGIN_BOTTOM = 12`、`CHART_CARD_EMPTY_DESC_MARGIN_TOP = 6`、`CHART_CARD_EMPTY_DESC_MAX_WIDTH = 384`、`CHART_CARD_TABLE_CELL_PAD_X = 12`、`CHART_CARD_TABLE_CELL_PAD_Y = 8`、`CHART_CARD_FOOTER_MARGIN_TOP = 16`、`CHART_CARD_FOOTER_PAD_TOP = 12`、`CHART_CARD_EXPORT_LABEL = "CSV"`。
- 纯函数：`resolveChartCardCopy`、`resolveChartCardDeltaTone`、`chartCardCanToggleTable`、`resolveChartCardActiveView`、`resolveChartCardEmptyTitle`、`chartCardHasControls`、`chartCardHasMetricRow`、`chartCardHasFooter`、`chartCardLook(options)`（响应式返回 `axis`、`locale`、`zh`、`copy`、`tableData`、`canToggleTable`、`activeView`、`loading`、`empty`、`emptyTitle`、`deltaTone` 及全部样式：`rootStyle`、`headerStyle`、`titleBlockStyle`、`titleStyle`、`subtitleStyle`、`metricRowStyle`、`metricStyle`、`controlsStyle`、`bodyStyle`、`loadingStyle`、`loadingHeaderStyle`、`loadingHeaderBarStyle`、`loadingBarsStyle`、`loadingBarStyle`、`emptyStyle`、`emptyIconTileStyle`、`emptyTitleStyle`、`emptyDescStyle`、`tableWrapStyle`、`tableStyle`、`headerRowStyle`、`headerCellStyle`、`headerTextStyle`、`bodyRowStyle`、`bodyRowHoverStyle`、`bodyCellStyle`、`bodyTextStyle`、`footerStyle`、`footerTextStyle`）。
