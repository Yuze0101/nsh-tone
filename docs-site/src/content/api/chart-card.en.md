---
title: Chart Card
description: "ToneChartCard — Tone UI's standardized analytical chart container adapted to NSH: a `.tone-card` paper (surface-card, 1pt tone-border, radii.lg, 20pt padding, shadowCard) with a wrapping header pairing the title block (15pt/600 ink title with −0.015em tracking, optional 14pt muted subtitle, optional 25pt/600 tabular ink metric above a tone badge delta) with trailing controls — caller controls, a sm ToneSegmentedControl Chart ↔ Table toggle driven by tableData.headers and a secondary CSV ToneButton calling onExportCsv — above a body that shows, in precedence order, a static 200pt subtle loading skeleton (two 12pt pills 64/80 wide and eight bottom-aligned bars at 42/68/54/84/62/92/74/58% with top radii.sm corners), a 180pt borderless subtle empty well (radii.lg, 40pt icon tile, 15pt/600 title, 14pt muted description, role=\"status\"), a striped data table (subtle header row over a tone-border rule, hairline body rules, 12×8 cells, first column start / rest end aligned, row/cell roles) or the caller's chart children, followed by an optional footer above a tone-border-subtle hairline."
order: 129
group: core
---

# Chart Card

`ToneChartCard` is Tone's **analytical chart container**: a native card that frames a metric header, trailing controls, a Chart ↔ Table view toggle, a CSV export action, loading and empty states, a data-table fallback and a footer around any chart body. Typical usage is the Tone demo: a `ToneSegmentedControl` time range plus a `ToneLineAreaChart` as `children`, with `tableData` derived from the same series so users can inspect exact values in a table and `onExportCsv` writing a footer confirmation.

`looks/chart-card.ts` holds the copy, view/toggle logic, delta-tone mapping, visibility predicates, geometry constants and every style; `ui/chart-card.tsx` renders the card from native `View`/`Text` plus the shared `ToneBadge`, `ToneSegmentedControl` and `ToneButton` (bundled `download` glyph) primitives. Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | Column, `minWidth: 0`, padding `cardP` (20pt), radius `radii.lg` (16), `borderCurve: "continuous"`, 1pt `tone-border`, `surface-card` fill, `shadowCard`; `style` merged last |
| Header | Row, `flexWrap: "wrap"`, `alignItems: "flex-start"`, `justifyContent: "space-between"`, `gap: 12` |
| Title block | `flexGrow: 1`, `flexShrink: 1`, `flexBasis: 176`, `minWidth: 0`, `gap: 4` |
| Title text | `text.base` (15pt), `lineHeight: round(15 × 1.5)` = 23, 600, `tone-ink`, tracking `−0.015em` (−0.225pt; `0` for `zh*`), single line |
| Subtitle text | `text.caption` (14pt), `lineHeight: round(14 × 1.5)` = 21, 400, `muted` |
| Metric row | Row, `flexWrap: "wrap"`, `alignItems: "baseline"`, `gap: 8`, `paddingTop: 4`; shown when `metric` or `delta` exists |
| Metric text | `text["2xl"]` (25pt), `lineHeight: 1` (25), 600, tabular-nums, `tone-ink`, tracking `−0.025em` (−0.625pt), single line |
| Delta badge | `ToneBadge` with resolved tone (`success` → success; `danger` / `destructive` → danger; an omitted `deltaTone` defaults to `success`; any other unknown value → neutral) and the text of `delta` |
| Controls group | Row, `flexWrap: "wrap"`, `alignItems: "center"`, `gap: 6`, `maxWidth: "100%"`, `minWidth: 0`, `flexShrink: 1`; shown when `controls`, the toggle or `onExportCsv` exists |
| View toggle | `ToneSegmentedControl` `size="sm"`, `ariaLabel` = localized `toggleAriaLabel`, options `chart` ("Chart"/"图表") and `table` ("Table"/"数据表") with 13×13 native-View glyphs (bars / grid box) tinted `tone-ink` when active and `secondary` otherwise; rendered only when `tableData.headers.length > 0` |
| CSV button | `ToneButton` `type="button"`, `variant="secondary"`, `size="sm"`, bundled `download` icon, label `CSV`, `accessibilityLabel` = localized `exportAriaLabel`; rendered only when `onExportCsv` is provided |
| Body | `marginTop: 16`; sets `accessibilityState = { busy: true }` while `loading` |
| Loading skeleton | Height 200, column `justifyContent: "space-between"`, radius `radii.md` (10), `subtle` fill, padding 16; header row of two 12pt-tall `muted` pills 64 and 80 wide (radius `radii.sm`) with `gap: 12`; bar row (`flexGrow: 1`, `alignItems: "flex-end"`, `gap: 10`, `paddingTop: 16`) of eight equal-width (`flexGrow: 1`, `flexBasis: 0`) `muted` bars at 42 / 68 / 54 / 84 / 62 / 92 / 74 / 58% height with top `radii.sm` corners |
| Empty well | `minHeight: 180`, column centred, radius `radii.lg`, `subtle` fill, padding 16×24; 40×40 icon tile (radius `radii.md`, 1pt `tone-border`, `surface` fill, `shadowXs`, `marginBottom: 12`) holding a 20×20 `secondary` baseline + three-bar glyph; title `text.base`/600 `tone-ink` centred with heading tracking; optional description `text.caption` (14pt), `lineHeight: round(14 × 1.625)` = 23, `muted`, centred, `marginTop: 6`, `maxWidth: 384`; root is `role="status"` |
| Data table | Wrap with 1pt `tone-border-subtle` top and bottom rules, `overflow: "hidden"`; horizontal `Scroll` (`scrollbar={false}`) around a full-width column; header row `subtle` fill with a 1pt `tone-border` bottom rule; rows separated by 1pt `tone-border-subtle` except the last; `hoverStyle` = `hover` fill on body rows; every cell `flexGrow: 1`, `flexBasis: 0`, padding 12×8; header text `text.sm` (13pt), `lineHeight: round(13 × 1.5)` = 20, 500, `secondary`; body text `text.sm`/20, 500 for the first column and 400 for the rest, `tone-ink`, tabular-nums; first column aligned start, all numeric columns aligned end (both header and body) |
| Footer | `marginTop: 16`, 1pt `tone-border-subtle` top rule, `paddingTop: 12`; a string renders as `text.sm`/20 `muted` text, a JSX node renders as-is; hidden when `footer` is `undefined`, `null` or `""` |

## Logic and content precedence

- **Copy** (`resolveChartCardCopy`): `locale` starting with `zh` → `{ toggleAriaLabel: "切换图表或数据表视图", chartLabel: "图表", tableLabel: "数据表", exportAriaLabel: "导出 CSV", emptyTitle: "暂无可视化数据" }`; otherwise English `{ Switch chart or table view, Chart, Table, Export CSV, No chart data }`. `locale` defaults to the NSH `locale()` when the prop is omitted.
- **Toggle** (`chartCardCanToggleTable`): visible only for `tableData` with at least one header. The internal view signal starts at `defaultView ?? "chart"`; `resolveChartCardActiveView` coerces to `"chart"` whenever no table exists, so a stale or misconfigured `"table"` never hides the chart.
- **Body precedence**: `loading` → loading skeleton; else `empty` → empty well; else active view `"table"` with `tableData` → data table; else `children`.
- **Empty state**: title is `emptyTitle ?? resolveChartCardEmptyTitle(locale)` (localized default); `emptyDescription` renders only when non-empty.
- **Table**: headers render as `columnheader` inside a `row`; each body row is a `row` with `cell` children; cells are converted with `String(cell)` (strings and numbers supported).
- **Export**: pressing the CSV button calls `onExportCsv()`; the card itself does not write files.
- **Visibility predicates**: `chartCardHasControls(controls, canToggleTable, onExportCsv)`, `chartCardHasMetricRow(metric, delta)` and `chartCardHasFooter(footer)` drive the conditional header trailing group, metric row and footer.
- **Metric**: `metric` accepts a string or number and is rendered via `String(metric)`.

## Accessibility

- The empty well is `role="status"` with an icon tile hidden from readers (decorative Views), a title text and optional description text.
- The data table exposes `header` as `role="row"` with `role="columnheader"` cells and each body row as `role="row"` with `role="cell"` children.
- The Chart ↔ Table toggle is a `ToneSegmentedControl` with the localized `toggleAriaLabel`; the CSV button carries `accessibilityLabel` = localized `exportAriaLabel` (e.g. "Export CSV" / "导出 CSV").
- While `loading`, the body sets `accessibilityState = { busy: true }`; the skeleton Views are decorative (no text).

## API — `ToneChartCard`

| Prop | Type | Notes |
|---|---|---|
| `title` | `string` | Header title (15pt/600 ink, single line) |
| `subtitle` | `string` | Optional header subtitle under the title |
| `metric` | `string \| number` | Optional 25pt/600 tabular metric readout |
| `delta` | `string` | Optional delta badge label beside the metric |
| `deltaTone` | `"success" \| "danger" \| "destructive" \| "neutral"` | Badge tone (`danger`/`destructive` → danger, `success` → success, otherwise neutral) |
| `controls` | `JSX.Element` | Caller controls at the start of the trailing group |
| `loading` | `boolean` | Shows the 200pt loading skeleton instead of the body |
| `empty` | `boolean` | Shows the 180pt empty well instead of the body (wins over table and children) |
| `emptyTitle` | `string` | Empty title override; default localized "No chart data" / "暂无可视化数据" |
| `emptyDescription` | `string` | Optional empty description |
| `tableData` | `{ headers: string[]; rows: (string \| number)[][] }` | Dataset enabling the Chart ↔ Table toggle and table view |
| `defaultView` | `"chart" \| "table" = "chart"` | Initial view when `tableData` exists |
| `onExportCsv` | `() => void` | Renders the CSV button and handles presses |
| `footer` | `JSX.Element \| string` | Footer content above the subtle hairline; hidden for `undefined`/`null`/`""` |
| `locale` | `string` | Copy locale (`en` / `zh*`); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes on the root |
| `testID` | `string` | Prefix; children use `-header`, `-title-block`, `-title`, `-subtitle`, `-metric-row`, `-metric`, `-delta`, `-controls`, `-view` (items `-item-chart` / `-item-table`), `-export`, `-body`, `-loading` (`-loading-header-0/1`, `-loading-bar-0..7`), `-empty` (`-empty-icon`, `-empty-title`, `-empty-description`), `-table-wrap`, `-table`, `-table-head`, `-th-<i>`, `-tr-<r>`, `-td-<r>-<c>`, `-footer`, `-footer-text` |
| `style` | `ViewStyle` | Extra root styles merged last |
| `children` | `JSX.Element` | Chart body shown when neither loading, empty nor table view is active |

NSH deviations: the loading skeleton bars are static (no shimmer sheen), metric and delta text are static (no rolling-number animation), the Chart/Table toggle glyphs are native View compositions instead of bundled Lucide icons, the CSV button uses the bundled `download` glyph, table cells accept strings/numbers rather than arbitrary JSX, the horizontal scroll uses NSH `Scroll` (`scrollbar={false}`), and `data-tone-*` / arbitrary HTML pass-through do not apply.

## Look exports and pure helpers

`packages/tone/src/looks/chart-card.ts` (also exported from `nsh-tone/charts`):

- Types: `ToneChartCardView`, `ToneChartCardDeltaTone`, `ToneChartCardResolvedDeltaTone`, `ToneChartCardTableData`, `ToneChartCardCopy`, `ChartCardLookOptions`.
- Constants: `CHART_CARD_DEFAULT_WIDTH = 480`, `CHART_CARD_HEADER_GAP = 12`, `CHART_CARD_TITLE_BLOCK_GAP = 4`, `CHART_CARD_TITLE_BASIS = 176`, `CHART_CARD_CONTROLS_GAP = 6`, `CHART_CARD_METRIC_ROW_PADDING_TOP = 4`, `CHART_CARD_METRIC_GAP = 8`, `CHART_CARD_METRIC_TRACKING = 0.025`, `CHART_CARD_TITLE_TRACKING = 0.015`, `CHART_CARD_BODY_MARGIN_TOP = 16`, `CHART_CARD_LOADING_HEIGHT = 200`, `CHART_CARD_LOADING_PAD = 16`, `CHART_CARD_LOADING_HEADER_GAP = 12`, `CHART_CARD_LOADING_HEADER_HEIGHT = 12`, `CHART_CARD_LOADING_HEADER_WIDTHS = [64, 80]`, `CHART_CARD_LOADING_BARS = [42, 68, 54, 84, 62, 92, 74, 58]`, `CHART_CARD_LOADING_BAR_GAP = 10`, `CHART_CARD_LOADING_BARS_PAD_TOP = 16`, `CHART_CARD_EMPTY_MIN_HEIGHT = 180`, `CHART_CARD_EMPTY_PAD_X = 16`, `CHART_CARD_EMPTY_PAD_Y = 24`, `CHART_CARD_EMPTY_ICON_TILE = 40`, `CHART_CARD_EMPTY_ICON_SIZE = 20`, `CHART_CARD_EMPTY_ICON_MARGIN_BOTTOM = 12`, `CHART_CARD_EMPTY_DESC_MARGIN_TOP = 6`, `CHART_CARD_EMPTY_DESC_MAX_WIDTH = 384`, `CHART_CARD_TABLE_CELL_PAD_X = 12`, `CHART_CARD_TABLE_CELL_PAD_Y = 8`, `CHART_CARD_FOOTER_MARGIN_TOP = 16`, `CHART_CARD_FOOTER_PAD_TOP = 12`, `CHART_CARD_EXPORT_LABEL = "CSV"`.
- Pure functions: `resolveChartCardCopy`, `resolveChartCardDeltaTone`, `chartCardCanToggleTable`, `resolveChartCardActiveView`, `resolveChartCardEmptyTitle`, `chartCardHasControls`, `chartCardHasMetricRow`, `chartCardHasFooter`, `chartCardLook(options)` (reactively returns `axis`, `locale`, `zh`, `copy`, `tableData`, `canToggleTable`, `activeView`, `loading`, `empty`, `emptyTitle`, `deltaTone` and all styles: `rootStyle`, `headerStyle`, `titleBlockStyle`, `titleStyle`, `subtitleStyle`, `metricRowStyle`, `metricStyle`, `controlsStyle`, `bodyStyle`, `loadingStyle`, `loadingHeaderStyle`, `loadingHeaderBarStyle`, `loadingBarsStyle`, `loadingBarStyle`, `emptyStyle`, `emptyIconTileStyle`, `emptyTitleStyle`, `emptyDescStyle`, `tableWrapStyle`, `tableStyle`, `headerRowStyle`, `headerCellStyle`, `headerTextStyle`, `bodyRowStyle`, `bodyRowHoverStyle`, `bodyCellStyle`, `bodyTextStyle`, `footerStyle`, `footerTextStyle`).
