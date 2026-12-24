---
title: Data Table 数据表格
description: ToneDataTable — Tone UI 完整数据表格，基于 NSH nsh/base DataTable 与 looks/data-table.ts dataTableLook：纸卡表面、搜索与多选 facet 组合框工具栏、13pt/500 可排序表头、14pt 等宽单元格、复选多选（含全选本页与批量操作条）、列显隐浮层、本地/manual 排序筛选分页、骨架/错误/空态、响应式卡片布局与 32/40/48pt 密度行高。
order: 54
group: core
---

# Data Table 数据表格

`ToneDataTable` 是 Tone 的完整数据表格：围绕 NSH 虚拟化 `nsh/base`
`DataTable` 实现。桌面视图使用 NSH 网格（`role="grid"`）并套用 Tone 纸卡、
subtle 表头带、13pt/500 `tone-ink-secondary` 标题、14pt 等宽
`tone-ink-secondary` 单元格、subtle 行分隔线、悬停与选中行底色、可排序
表头按钮与边缘渐隐；Tone 提供工具栏（搜索、多选 facet 组合框、重置筛选）、
可选列显隐浮层、带全选本页复选框与内联批量操作条的复选多选、加载骨架、
错误 + 重试、空态、分页、窄容器卡片布局，以及 Tone 的本地/manual 排序、
筛选与分页模型。外观来自 `looks/data-table.ts` 的 `dataTableLook` 与
`look.tableClasses` 中的主题 token Tailwind 类；可变状态存放在 NSH
signal 中，所有受控/非受控属性均可用。

- **根与工具栏**：根为 `width: "100%"`、`minWidth: 0`、纵向 gap **12**，
  内含可换行工具栏行（`space-between`、gap **8**）。主组换行排列搜索与
  facet（`gap: 8`、`flexGrow: 1`）；动作组换行排列列显隐与选择条。桌面
  搜索宽 **200pt**、卡片模式全宽；每个 facet 组合框桌面宽 **176pt**、卡片
  模式全宽。搜索框为 `ToneInput size="sm"`，`search` 前置图标、`clearable`，
  占位符 `searchPlaceholder`（默认英文 `"Filter..."`，`zh`
  为 `"筛选..."`），testID `${testID}-search`（清除按钮
  `${testID}-search-clear`）。facet 为 `ToneCombobox multiple size="sm"`，
  带 facet 的 `label`、`value` 来自 `facetValues`、选项来自
  `facet.options`；testID `${testID}-facet-${facet.id}`。当 `hasFilters`
  （查询非空或任一 facet 有选中）时显示 ghost 重置按钮（`trailingIcon:
  "x"`，标签 `"Reset"` / `"重置"`）。
- **纸卡表面**：桌面表格以及错误/空态/骨架块位于 raised 纸卡中：
  `tone-bg-card`、1px `tone-border`、16pt `borderRadius` +
  `borderCurve: "continuous"`、`shadowCard`、相对定位与
  `overflow: hidden`（`wrapperStyle` 最后合并）。实测浅色：`#ffffffff`
  填充、`#e8e8ebff` 边框、圆角 `[16,16,16,16]`、两层阴影；深色：
  `#171719ff` 填充、`#262629ff` 边框。横向边缘渐隐与 `ToneTable` 相同，
  为 24pt 渐变覆盖层（`${testID}-fade-start` / `-fade-end`），由 NSH
  DataTable 的 `onScroll` `{ offset.x, contentSize.width, size.width }`
  驱动。
- **NSH DataTable 样式（`tableClasses`）**：表头 `tone-bg-subtle` + 1pt
  `tone-border` 底边；表头单元格水平内边距 12pt（`px-3`），标签与排序
  控件间 `gap: 4`；标题通过 `renderHeaderCell` 渲染为 13pt/500
  `tone-ink-secondary` 等宽数字、单行（`${testID}-header-${col.id}`）。
  表体行带 1pt `tone-border-subtle` 底分隔线；悬停 `tone-bg-hover`；选中
  行通过 `rowClasses` 添加 `bg-tone-bg-selected`。单元格水平内边距 12pt；
  `renderCell` 将每个值包进全宽行并按列左/右对齐，字符串/数字单元格为
  14pt/400 等宽 `tone-ink-secondary`（`${testID}-cell-${rowId}-${col.id}`）。
  NSH 排序控件为 20×20 按钮（`testID` `sort:<列 key>`），箭头默认
  `text-tone-ink-muted opacity-50`，选中方向变为不透明
  `text-tone-ink-secondary`。列拖拽/缩放与 NSH 原生行/列/单元格选择均关闭
  （`resizableColumns: false`、`movableColumns: false`、
  `rowSelectable: false`、`columnSelectable: false`、
  `cellSelectable: false`、`selection: null`），以保留 Tone 的复选框
  选择模型。
- **密度（`density`）**：NSH DataTable 行高固定，因此 Tone 的内边距阶梯
  映射为固定的表头/行高常量 `DATA_TABLE_HEADER_HEIGHTS` 与
  `DATA_TABLE_ROW_HEIGHTS`：compact **32/32**、default **36/40**、
  spacious **44/48**（行内边距 `DATA_TABLE_ROW_PAD`：6 / 10 / 14）。
  `DataTable` 盒高为 `headerHeight + 当前页行数 × rowHeight`，因此表格随
  当前页增长，仅在列溢出时横向滚动。实测 2 行表格：compact **96**、
  default **116**、spacious **140**；`density` 变化时高度响应式更新。
- **列**：`ToneDataTableColumn<T>` 含 `id`、`header`、可选
  `align: "left" | "right"`（默认左）、`sortable`、`hideBelowMd`、
  `sortValue(row)` 与返回 JSX/字符串/数字的 `cell(row)`。NSH 列使用
  `autoFit: true`（每个 key 拟合一次、`grow: 1`、基础宽 120、
  `fitPadding: 24`，可排序列再加 24），按最宽标题/文本拟合后共享剩余宽度；
  动作/无表头列（`!header.trim()` 或 id 为 `actions`/`action`）宽 88pt、
  不增长且不自动拟合。`selectable` 时首列插入 **44pt** 选择列
  （`key: "__tone_select"`、`selectable: false`）。`hideBelowMd` 在窗口
  宽度低于 **768pt** 时隐藏桌面表格中的该列（实测 700pt 隐藏、900pt
  显示）；卡片模式忽略 `hideBelowMd`。NSH 列 `key` 宜与行字段同名，以便
  原生自动拟合文本、`copy` 与 `dump`；自定义 `cell` JSX 无论是否有同名字段
  都通过 `renderCell` 渲染。
- **排序**：NSH 通过排序按钮报告下一个排序
  （`onSortChange({ sort: { key, direction: "ascending" | "descending" } |
  null })`）；Tone 映射为 `{ id: columnId, dir: "asc" | "desc" } | null`
  并调用 `onSortChange`。`sort !== undefined` 时受控，否则内部 signal。
  本地模式（非 `manual`）按该列 `sortValue` 排序（数字按数值、字符串按
  字典序；降序反转升序结果）；列仅在 `sortable` **且**（`manual` 或提供
  `sortValue`）时可排序。组件不修改 `data`；`sort` 驱动 NSH 表头指示。
- **选择**：`selectable` 添加首列复选框与表头全选复选框
  （`${testID}-select-all`），每行复选框 `${testID}-check-${rowId}`，
  无障碍标签 `"Select <rowId>"` / `"选择 <rowId>"`，`focusable={false}`。
  `selectedIds` 传入时受控，否则内部维护；非 manual 模式会过滤掉 `data`
  中不存在的 id；每次变化调用 `onSelectionChange(ids)`。表头复选框在当前页
  全选时为 `true`、部分选中为 `"indeterminate"`，切换时加入/移除当前页
  id。`validSelectedIds.length > 0` 时工具栏出现内联选择条
  （`${testID}-selection-bar`）：计数 `${n} selected` / `${n} 项已选`
  （`${testID}-selection-count`）、可选 `bulkActions(selectedIds, clear)`
  内容，以及 ghost 图标清除按钮（`${testID}-clear-selection`）。选中行
  使用 `bg-tone-bg-selected`（浅 `#09090b0f`、深 `#ffffff1a`）。按压行
  通过 NSH `onRowPress` 调用 `onRowClick(row)`；按压复选框、按钮或其他
  可交互单元格控件不会触发（实测：复选框 → `selected:search`、行单元格
  → `row:models`、单元格内按钮 → 仅 `open:chat`）。
- **搜索、facet 与重置**：非 `manual` 时，查询按不区分大小写的子串匹配
  `searchKeys`（`String(row[key] ?? "").toLowerCase().includes(q)`）；
  facet 保留每个 facet 的 `facet.getValue(row)` 落在选中选项列表内的行。
  二者都会把页码重置为 1。`hasFilters` 驱动重置按钮与默认空态动作。
  `searchValue !== undefined` 时搜索受控（`onSearchChange`）；
  `facetValues !== undefined` 时 facet 受控（`onFacetValuesChange`）。
  `resetAllFilters` 清空查询、清空所有 facet 并回到第 1 页。Tone 的 facet
  计数因 `ToneCombobox` 没有 count 槽位而未显示。
- **分页**：本地模式按页与 `pageSize`（默认 10；`safePageSize =
  max(1, activePageSize)`）切片过滤+排序后的行；`manual` 模式原样渲染
  `data`，总数取 `totalCount ?? data.length`。`page !== undefined` 时受控；
  传入 `onPageSizeChange` 时页大小受控（否则内部维护，并通过 effect 跟随
  `pageSize` 变化）。页码夹取到 `1..max(1, ceil(totalItems / pageSize))`；
  切换页大小回到第 1 页。页大小选项为
  `[initialPageSize, safePageSize, 5, 10, 20, 50]` 去重升序。分页显示条件
  与 Tone 一致：manual 在 `totalItems > pageSize || pageCount > 1 ||
  currentPage > 1 || onPageSizeChange` 时显示；本地在
  `totalItems > min(initialPageSize, safePageSize) || pageCount > 1` 时
  显示。渲染使用 `TonePagination`（`${testID}-pagination`），因此标签为
  其英文默认值。
- **列显隐**：`enableColumnVisibility` 且至少一个带标题列时，次级
  `ToneButton`（`icon: "sliders-horizontal"`，标签 `Columns` / `列`，有
  隐藏列时追加 `shown/total`，testID `${testID}-columns`）打开
  `TonePopover`（宽 **208pt**、bottom/end、testID
  `${testID}-columns-popover`）。浮层为每个带标题列列出一个
  `ToneCheckbox`（`${testID}-col-${id}`），禁用最后一个可见列，通过
  `hiddenColIds` 隐藏/恢复列；有隐藏列时提供 link Reset
  （`${testID}-col-reset`）；若全部列都隐藏仍会渲染第一列。
- **加载、错误与空态**：`loading`（无 `error` 时）在纸卡内渲染骨架表头
  标题（13pt/500 `tone-ink-secondary`，
  `${testID}-skeleton-head-${id}`）与最多 `min(pageSize, 5)` 条骨架行
  （高度随密度，默认 40；`${testID}-skeleton-row-${i}`）；卡片模式渲染
  骨架卡片（`${testID}-skeleton-card-${i}`）。`error`（真值）优先显示
  `role="alert"` 块（`${testID}-error`），含 20pt danger 警示图标、
  14pt/500 `tone-danger-ink` 文案（自定义字符串，否则
  `"Failed to load data. Please retry."` / 中文
  `"数据加载失败，请稍后重试"`），以及 `onRetry` 存在时的次级重试按钮
  （`${testID}-retry`、`refresh-cw`）。空行渲染 `${testID}-empty`，含
  标题（`emptyTitle` 或 `"No results"` / `"暂无匹配记录"`）、
  `emptyDescription` 与 `emptyAction`（默认：有筛选时为次级
  `"Reset filters"` / `"重置筛选"`）。
- **响应式卡片（`mobileView`、`forceMobileView`）**：当
  `mobileView === "cards"`（默认）且满足 `forceMobileView`、非桌面平台
  或实测容器宽度低于 **540pt**（`width > 0 && width < 540`）时渲染卡片。
  `mobileView="scroll"` 始终渲染 NSH 表格。卡片列表（`${testID}-cards`）
  在 `selectable` 时含全选本页行（`${testID}-select-page`、总数
  `${testID}-total-cards` 为 `N items`/`N 项`）；每张卡片（testID
  `${testID}-card-${rowId}`，内边距 14、16pt 圆角、raised 纸卡，选中时
  `tone-primary` 边框 + `tone-bg-selected`）显示第一个可见列作为 15pt/500
  标题，空表头/`actions` 列作为尾部动作，其余带标题列作为带分隔线的
  键/值列表（13pt `tone-ink-muted` 标签、13pt/500 `tone-ink` 值）。给出
  `onRowClick` 时卡片为可聚焦 `role="button"`，带悬停、按压缩放与
  focus-visible 焦点环；卡片内动作与复选框不冒泡到卡片。
- **无障碍与键盘**：桌面 `DataTable` 暴露 `role="grid"`，名称来自
  `accessibilityLabel`，并含行/单元格与复选框单元格（实测标签
  `Endpoints`，首行名称 `"/v1/search POST 200 84 ms us Open"`）。排序按钮
  为 NSH `role="button"`（`focusable(false)`）；NSH 键盘排序需先选中列、
  Enter 激活选中行，因此关闭原生选择（保留 Tone 复选框模型）后，桌面
  排序与行点击由指针/触控驱动，卡片是可 Tab 目标。复选框标签为
  `Select <rowId>` / `Select all` / `Select page` 及中文变体，列按钮带
  `Toggle columns` / `列显示设置`，错误块为 `role="alert"`，边缘渐隐
  `accessibilityElementsHidden`。
- **与 Tone 的差异**：桌面表格采用 NSH 虚拟化 `DataTable` 语法
  （`role="grid"`、固定行/表头高度、自动拟合列、不支持列缩放/移动），
  而非 TanStack HTML `<table>`；选择为复选框驱动，桌面行不是
  `tabIndex=0`（Tone 会加 `tabIndex` 并支持 Enter/Space 激活行）；缺少
  `sortValue` 的可排序列直接显示普通标题（Tone 显示禁用排序按钮）；不显示
  facet 选项计数；批量条内联在工具栏中（`ToneFloatingBar` 是待做独立原子）；
  空态/错误块内联实现（`EmptyState` 属于 P3 模式）；加载显示静态骨架表头
  而非带排序按钮的实时 `<thead>`；分页标签保持英文；搜索每次变更即更新，
  没有单独的 IME 草稿防护；悬停使用 NSH 的 `rowHover` part（选中行悬停时
  仍可能叠加悬停层）；`getRowId` 可选，回退 `row.id`；`className` 映射为
  `class`；额外属性为 `class`、`style`、`wrapperStyle`、`testID`、
  `accessibilityLabel` 与 `locale`。

## 用法

```tsx
import { signal } from "nsh";
import { ToneBadge, ToneButton, ToneDataTable, type ToneDataTableColumn, type ToneDataTableSort } from "nsh-tone";

type Member = { id: string; name: string; team: string; status: string; commits: number };

const rows: Member[] = [
  { id: "ada", name: "Ada Lovelace", team: "Core", status: "Active", commits: 284 },
  { id: "ben", name: "Ben Carter", team: "Design", status: "Away", commits: 142 },
];

const columns: ToneDataTableColumn<Member>[] = [
  { id: "name", header: "Name", sortable: true, sortValue: (row) => row.name, cell: (row) => row.name },
  { id: "team", header: "Team", cell: (row) => row.team },
  {
    id: "status",
    header: "Status",
    cell: (row) => <ToneBadge tone={row.status === "Active" ? "success" : "warning"} size="sm" label={row.status} />,
  },
  { id: "commits", header: "Commits", align: "right", sortable: true, sortValue: (row) => row.commits, cell: (row) => String(row.commits) },
];

const selected = signal<string[]>(["ada"]);
const sort = signal<ToneDataTableSort | null>(null);
const page = signal(1);

<ToneDataTable
  testID="team"
  accessibilityLabel="Team members"
  data={rows}
  columns={columns}
  getRowId={(row) => row.id}
  searchKeys={["name", "team"]}
  searchPlaceholder="Search people"
  facets={[{ id: "team", label: "Team", getValue: (row) => row.team, options: [
    { value: "Core", label: "Core" },
    { value: "Design", label: "Design" },
  ] }]}
  selectable
  pageSize={4}
  enableColumnVisibility
  sort={sort()}
  onSortChange={sort.set}
  selectedIds={selected()}
  onSelectionChange={selected.set}
  page={page()}
  onPageChange={page.set}
  onRowClick={(row) => console.log("open", row.id)}
  bulkActions={(ids, clear) => (
    <ToneButton variant="secondary" size="xs" label={`Export ${ids.length}`} onPress={clear} />
  )}
/>;
```

## 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data` | `ReadonlyArray<T>` | — | 表格行数据 / manual 模式的当前页。 |
| `columns` | `ReadonlyArray<ToneDataTableColumn<T>>` | — | 列定义（`id`、`header`、`align`、`sortable`、`hideBelowMd`、`sortValue`、`cell`）。 |
| `getRowId` | `(row: T) => string` | `row.id` | 选择与行 key 使用的稳定行 id。 |
| `searchKeys` | `ReadonlyArray<keyof T>` | — | 搜索匹配的字段；同时启用搜索框。 |
| `searchPlaceholder` | `string` | `"Filter..."` / `"筛选..."` | 搜索框占位符与无障碍标签。 |
| `facets` | `ReadonlyArray<ToneDataTableFacet<T>>` | — | facet 过滤器（`id`、`label`、`getValue`、`options`）；渲染多选组合框。 |
| `selectable` | `boolean` | `false` | 启用复选框列、全选本页与选择条。 |
| `density` | `Live<"compact" \| "default" \| "spacious">` | `"default"` | 表头/行高 32/32、36/40、44/48。 |
| `pageSize` | `number` | `10` | 本地每页行数，或 manual 模式的初始/当前页大小。 |
| `onRowClick` | `(row: T) => void` | — | 行按压/点击（及卡片按压）；可交互单元格控件不冒泡。 |
| `bulkActions` | `(selectedIds: string[], clear: () => void) => JSX.Element` | — | 有选中行时显示在选择条中的内容。 |
| `emptyTitle` / `emptyDescription` / `emptyAction` | `string` / `string` / `JSX.Element` | 本地化默认值 | 空态内容。 |
| `error` | `boolean \| string \| null` | — | 真值时显示告警块；字符串覆盖本地化文案。 |
| `onRetry` | `() => void` | — | 在错误块中加入重试按钮。 |
| `locale` | `string` | `"en"` | 默认文案（`zh*` → 中文）与默认错误文案。 |
| `mobileView` | `"cards" \| "scroll"` | `"cards"` | 窄容器展示方式。 |
| `forceMobileView` | `boolean` | `false` | `mobileView="cards"` 时强制使用卡片。 |
| `manual` | `boolean` | `false` | 跳过本地排序/筛选/分页；`data` 原样作为一页。 |
| `totalCount` | `number` | — | manual 模式总行数（用于分页）。 |
| `page` / `onPageChange` | `number` / `(page: number) => void` | 内部 | 受控页码（从 1 起）。 |
| `onPageSizeChange` | `(size: number) => void` | — | 给出时页大小由 `pageSize` 受控并从此回调报告。 |
| `sort` / `onSortChange` | `ToneDataTableSort \| null` / `(next: ToneDataTableSort \| null) => void` | 内部 | 受控排序（`{ id, dir: "asc" \| "desc" }`）；表头按 asc → desc → null 循环。 |
| `searchValue` / `onSearchChange` | `string` / `(q: string) => void` | 内部 | 受控搜索查询。 |
| `facetValues` / `onFacetValuesChange` | `Record<string, string[]>` / `(next) => void` | 内部 | 受控 facet 选择。 |
| `selectedIds` / `onSelectionChange` | `string[]` / `(ids: string[]) => void` | 内部 | 受控复选框选择。 |
| `loading` | `boolean` | `false` | 显示骨架表头/行或骨架卡片。 |
| `enableColumnVisibility` | `boolean` | `false` | 显示 Columns 浮层。 |
| `className` / `class` | `string` | — | 根视图 class（别名）。 |
| `style` / `wrapperStyle` | `Live<ViewStyle>` | — | 根 / 纸卡表面额外样式。 |
| `accessibilityLabel` | `string \| null` | — | NSH 网格的无障碍名称。 |
| `testID` | `string` | — | 根 id；派生 id 见英文文档列表（`-toolbar`、`-search`、`-facet-${id}`、`-reset-filters`、`-columns`、`-columns-popover`、`-col-${id}`、`-selection-bar`、`-selection-count`、`-clear-selection`、`-surface`、`-table`、`-check-${rowId}`、`-select-all`、`-header-${id}`、`-cell-${rowId}-${id}`、`-fade-start/-end`、`-error`、`-retry`、`-empty`、`-empty-reset`、`-skeleton*`、`-cards`、`-card-${rowId}`、`-select-page`、`-total-cards`、`-pagination`）。 |

导出：`ToneDataTable`（具名与默认）、`ToneDataTableProps`、
`ToneDataTableColumn`、`ToneDataTableFacet`、`ToneDataTableSort`、
`ToneDataTableDensity`。Look：`looks/data-table.ts` 的
`dataTableLook({ density?, style?, wrapperStyle? })` 返回 `rootStyle`、
`surfaceStyle`、工具栏与主/动作组样式、`searchWidthStyle`、
`facetWidthStyle`、`selectionBarStyle`、`selectionTextStyle`、`cardsStyle`、
`cardsHeadStyle`、`cardsTotalStyle`、`cardStyle`、`cardHoverStyle`、
`cardActiveStyle`、`cardFocusVisibleStyle`、`cardHeaderStyle`、
`cardTitleWrapStyle`、`cardTitleTextStyle`、`cardActionsStyle`、
`cardDetailsStyle`、`cardDetailRowStyle`、`cardDetailLabelStyle`、
`cardDetailValueStyle`、`cardCheckboxWrapStyle`、`errorWrapStyle`、
`errorTextStyle`、`emptyWrapStyle`、`emptyTitleStyle`、
`emptyDescriptionStyle`、`emptyActionStyle`、`skeletonWrapStyle`、
`skeletonHeaderStyle`、`skeletonHeaderTextStyle`、`skeletonRowStyle`、
`skeletonCellStyle`、`cellTextStyle`、`headTextStyle`、`headLabelStyle`、
`cellWrapStyle`、`checkboxCellStyle`、`tableClasses`、`fadeStyle`；常量
`DATA_TABLE_ROW_HEIGHTS`、`DATA_TABLE_HEADER_HEIGHTS`、
`DATA_TABLE_ROW_PAD`。

## 状态与 token（实测）

| 部件 | 浅色 | 深色 |
| --- | --- | --- |
| 纸卡表面 | `tone-bg-card` `#ffffffff`，边框 `tone-border` `#e8e8ebff` | `#171719ff`，边框 `#262629ff` |
| 表头带 | `tone-bg-subtle` `#fafafaff`，分隔线 `tone-border` | `#121213ff` |
| 表体行分隔线 | `tone-border-subtle` `#09090b0e` | 深色 token |
| 行悬停 | `tone-bg-hover` token | 深色 token |
| 选中行 | `tone-bg-selected` `#09090b0f` | `#ffffff1a` |
| 标题文字 | `tone-ink-secondary` `#323236ff`，13pt/500 等宽 | `#d4d4d8ff` |
| 单元格文字 | `tone-ink-secondary` `#323236ff`，14pt/400 等宽 | `#d4d4d8ff` |
| 错误文字 | `tone-danger-ink` `#bf2328ff` | `#ff9592ff` |
| 卡片标题 | `tone-ink` `#09090bff`，15pt/500 | `#fafafaff` |
| 卡片键/值 | `tone-ink-muted` 13pt / `tone-ink` 13pt/500 | 深色 token |

实测（900×3200 Linux 桌面，主表宽 720）：根宽 720；纸卡表面圆角
`[16,16,16,16]`、1px `#e8e8ebff`、`#ffffffff`、两层阴影；NSH 网格 x
**21**、宽 **718**、高 **236** = 表头 **36** + 5 行 × **40**；选择列
**44**；首个数据文本 x **77**（`20 + 1 + 44 + 12`）；排序按钮
`sort:name` 与 `sort:p95` 为 **20×20**；表头 13pt/500 `#323236ff`，
单元格 14pt/400 `#323236ff`；右对齐 P95 位于 x **496**。2 行密度表格
高度：compact **96**（32+2×32）、default **116**（36+2×40）、spacious
**140**（44+2×48）。`pageSize=2` 加载态渲染骨架表头与 2 行 **40pt**
骨架行（根高 130 = 工具栏 gap 12 + 卡片边框 2 + 116）。列显隐浮层宽
**208pt**，含 4 个复选框。360pt 卡片宽 **360**；首张卡片高 **162pt**，
含 14pt 内边距、标题/动作行与 4 行键/值详情。深色切换后表面
`#171719ff`、边框 `#262629ff`、表头/单元格文字 `#d4d4d8ff`；切回浅色
恢复。

## 审计与验证

- 组件测试：`tests/components/data-table.test.tsx` **6/6**（fixture
  `tests/components/entries/data-table.tsx`，浅/深 900×3200 或 700×3200
  Linux 桌面）：
  1. 纸卡/网格/工具栏样式：表面 token、圆角、边框与阴影；网格标签/行；
     718×236 表格（36 + 5×40）、44pt 选择列、x=77 内边距、20×20 排序
     按钮、13pt/500 表头与 14pt/400 单元格 token、P95 右对齐、深色切换
     与恢复。
  2. 700pt 下 `hideBelowMd` 隐藏 Region 且保留其余列；列显隐浮层隐藏列、
     显示 `Columns 3/4`、禁用最后可见列并重置。
  3. 分页下一页/第 1 页；排序 asc/desc/none 循环重排；facet GET 过滤到
     7 行并出现重置按钮；facet 内搜索、清除、重置筛选后恢复 12 行。
  4. 复选框选择（search、embeddings）、计数/批量操作、清除选择条、
     全选本页（5 个 id）再清除、行点击 `row:models`、单元格内动作
     `open:chat` 不冒泡。
  5. 加载骨架表头/行（2 行，40pt）；错误告警 + `Network timeout` + 重试 +
     中文默认文案；空态标题/描述/动作；移动卡片全选本页、卡片复选框、
     动作隔离、卡片点击与日志。
  6. 受控 page/selection/search/sort 回调与外部更新（第 2 页、添加 id
     `d`、查询 `be`、清除、asc/desc 排序）；manual 模式 12 行第 2 页、
     本地排序忽略但报告；密度 compact/default/spacious 表高
     96/116/140。
- 画廊：`gallery/src/demos/data-table.tsx` 位于 Table 卡片之后的新增
  **Data Table 卡片**：团队成员目录，含搜索、Team facet、可排序
  Name/Commits、受控选择（初始 Ada）与 Export 批量操作、列显隐、分页与
  状态行 `demo-dtable-status`。`gallery/App.test.tsx` **3/3** 通过（触控：
  排序 → `sort name:asc`；选择 Ben → `2 selected`；下一页 → `page 2`；
  点击 Eva → `open:eva`；搜索 `design` 过滤到 Ben/Eva 并回到 `page 1`；
  清除后恢复 Ada）。新卡片改变 flex-wrap 排布，因此画廊无头高度
  8020→**7680**，Web 截图 1100×7530→**1100×7330**（已检查页脚可见）。
- 截图：`docs/screenshots/data-table/{light,dark}.png`（760×590）：完整
  工具栏（搜索、Team facet、Columns、含 Export 的选择条）、带排序箭头的
  表头、选中行（Ada）、状态徽章、分页与密度；两套配色均经人工目检；
  `docs/screenshots/gallery/{light,dark}.png` 已重新捕获并检查页脚。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **214 个文件，
  0 违规**（0 MUST · 0 SHOULD）；look/UI/demo/shot 中无颜色字面量
  （`tableClasses` 只使用主题 token Tailwind 类）。完整 harness
  `node scripts/run-tests.ts` 报告 **ALL PASS 17/17**。
