---
title: 虚拟滚动网格
description: ToneVirtualDataGrid —— Tone UI 的虚拟化数据网格适配到 NSH：桌面端用单个横向 `Scroll` 包裹 36pt 表头、NSH 原生纵向虚拟化 `List`（40pt 行，可选可测量内联子行）和 36pt 汇总页脚，卡片表面采用 16pt 连续圆角、1pt 边框与 shadowCard；固定列（选择 42pt、展开 38pt 及初始左/右固定数据列）通过相对 `left` 偏移跟随横向滚动位置保持不动，边缘用 border-strong；工具栏提供全局搜索、列筛选弹层（文本/多选选项）、活跃筛选标签+清除、列显示弹层、排序、列宽调整、固定切换；支持受控/非受控多选（选择当前筛选结果、浮动选择栏 + bulkActions）、可展开子行、列 footer 函数（接收筛选并排序后的行）、加载骨架、空状态/无匹配状态、暗色/亮色 token；窄容器（<768pt 窗口或 <560pt 容器，或 `forceMobile`）切换为虚拟化移动卡片列表（主字段标题、两列次要字段、行号、展开详情、`hideOnMobile`、`mobileCardRender` 自定义卡片、全选当前结果）；`en`/`zh*` 内置文案；全部颜色来自 token 与 look helper（零颜色字面量）。
order: 118
group: core
---

# 虚拟滚动网格

`ToneVirtualDataGrid` 是 Tone 的**虚拟化数据网格**：桌面端保留 36pt 表头与可选 36pt 汇总页脚，中间由 NSH 原生 `List` 虚拟化 40pt 数据行（可展开内联子行）；移动端/窄容器切换为虚拟化卡片列表。工具栏集合全局搜索、列筛选、列显示、排序、调整列宽、固定列、多选与批量操作，全部分页状态由组件内部 signals 管理（选择与排序初始值支持受控/默认值）。

Tone 上游基于 `@tanstack/react-table` v9 与 `@tanstack/react-virtual`，依赖 DOM 表格与 CSS `position: sticky`。NSH 没有 DOM 表格与 CSS sticky 容器，因此本实现在 `looks/virtual-data-grid.ts` 中计算几何/配色/纯函数，在 `ui/virtual-data-grid.tsx` 中用 `View`/`Text`/`Scroll`/`List`/`ToneInput`/`ToneCheckbox`/`ToneButton`/`TonePopover`/`ToneFloatingBar`/`ToneBadge`-无关的 `ToneSkeleton` 组合，桶位 data/—。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根 | `position: relative`、`width: 100%`、`flexDirection: column`、`gap: 12`；`onLayout` 写入容器宽度 |
| 桌面卡片表面 | 高度 `height`（默认 440）；`card` 背景、1pt `tone-border`、`radii.lg`（16pt）连续圆角、`shadowCard`、`overflow: hidden` |
| 表头/页脚行 | 高 36pt、`subtle` 背景、1pt 底/顶 `tone-border`；表头容器在 `List` 之外，天然吸顶；页脚在 `List` 之外，天然吸底 |
| 数据行 | 高 `rowHeight`（默认 40pt）、`flexDirection: row`；背景 `selected`（选中）/`hover`（悬停）/`card`；底边 1pt `border-subtle` |
| 选择列 / 展开列 | 宽 42pt / 38pt，居中、无内边距；列宽固定并参与左侧固定 |
| 数据列 | 默认 150pt，`minSize` 默认 84pt、`maxSize` 默认 520pt；圆整到整数并夹取；单元格 `paddingHorizontal: 12`，默认左对齐（`numeric` 或 `align` 可设右/中），溢出隐藏省略 |
| 固定列 | 左固定（含工具列）`position: relative; left: scrollOffset`；右固定 `left: scrollOffset - maxOffset`；`zIndex`: 表头/页脚 12、行 3；固定边界 1pt `tone-border-strong`（左固定末列右边框，右固定首列左边框） |
| 桌面内容宽度 | `max(scroll 视口宽, 工具列宽 + 所有可见列宽)`；横向滚动偏移夹取到 `[0, totalWidth - viewportWidth]` |
| 子行 | 内联在行下方，`subtle` 背景、顶部 1pt `border-subtle`、`padding 16×12`，正文 12pt `secondary`；`List` 动态测量高度 |
| 移动卡片 | `card` 表面、1pt `tone-border`、`radii.lg` 连续圆角、`shadowCard`、`padding 14`、`gap 10`；选中时 `border` 用 `tone-primary` 且背景 `selected`；卡片列表 `contentStyle` gap 10、底部 10 |
| 字体 | 表头 13pt/500 `secondary` 单行；数据单元格 12pt `tone-ink`，数字 `tabular-nums`；页脚 13pt/600 `tone-ink` 数字 `tabular-nums`；卡片标题 13pt/600、字段标签/数值 12pt |
| 筛选标签 | 高 26pt、`subtle` 背景、1pt `tone-border`、`radii.sm`、左右内边距 8、gap 4；移除按钮 18×18 |
| 骨架 | 表面同桌面卡片；表头 36pt，占位行高 `rowHeight`；移动骨架 4 张卡片内部使用 `ToneSkeleton` 脉冲块 |
| 空状态 | 最小高度 `min(height, 260)`，`card` 表面、1pt `tone-border`、16pt 连续圆角、`shadowCard`，居中 44pt 图标盒 + 标题 + 描述 + 可选重置按钮 |

断点：`windowSize().width < 768` 或 `containerWidth < 560` 切换移动卡片；`forceMobile={true/false}` 强制模式（`false` 也关闭容器窄判定）。

## 工具栏、筛选与列控制

- **搜索**：`enableFiltering`（默认 true）显示 `ToneInput size="sm"`（leadingIcon search、clearable），按可见列的值做大小写不敏感包含匹配；placeholder 默认 `Filter N rows...` / `筛选 N 条记录...`（或 `searchPlaceholder`）。
- **计数**：无筛选显示 `N rows` / `N 行`；有筛选显示 `M / N rows`；加载中显示 `Loading...` / `加载中...`。
- **列筛选**：`enableColumnFilters` 或任一列 `filterable`/`filterOptions` 自动开启；每列可筛选性 `col.filterable ?? (enableColumnFilters === true || filterOptions.length > 0)`。选项型列在表头弹出 `TonePopover` 多选 `ToneCheckbox`；文本型列弹出 `ToneInput` 子串筛选；`clear` 清除单列。
- **活跃筛选条**：显示 `Active filters:` / `已筛选：`、每枚芯片（`列名: 值` 或 `Filter: 查询`）带移除按钮、以及 `Reset` 清除全部；多选摘要最多 2 个标签，其余 `+N`。
- **列显示**：`enableColumnVisibility`（默认 false）显示 Columns 弹层；`hideable !== false` 的列可勾选；最后一个可见列禁用；`Reset` 恢复全部。
- **排序**：`enableSorting`（默认 true），`col.sortable !== false`；表头排序按钮按 `asc → desc → none` 单列循环，读屏标签带 `sorted ascending/descending`；未渲染时显示 `⇅`，升序 `↑`，降序 `⇅` 旋转 180°；数值/布尔/字符串比较，null/undefined 排后，同值保持原始顺序。
- **列宽调整**：`enableResizing`（默认 true），`col.resizable !== false`；表头右侧 8pt 可聚焦 `role="adjustable"` 手柄：指针拖拽（`PanResponder`）按 delta 改宽；键盘 `ArrowLeft/ArrowRight` 步进 8pt（`Shift` 32pt），`Home`/`0` 重置；双击（`clickCount === 2`）重置；宽高夹取 `minSize..maxSize`。
- **固定列**：`enablePinning`（默认 true），`col.pinnable !== false`；表头书签按钮按 `未固定 → start → end → 未固定` 循环；`initialPinning` 支持 `{ start/end }` 或 `{ left/right }`，end 与 start 重合时从 end 去除。内容不溢出时右固定列保持在流式位置（不强行贴右边）。
- **搜索清除**：搜索框的清除按钮与全局筛选芯片移除均清空查询；筛选 Popover 支持 Escape 关闭。

## 选择、子行与页脚

- **选择**：`selectable` 为每行增加复选框列，表头复选框对**当前筛选结果**全选/取消/半选；`selectedRowIds` 受控或 `defaultSelectedRowIds` 非受控，只保留仍存在于 `data` 的 id；`onSelectionChange(ids)` 每次变化回调。
- **浮动选择栏**：`ToneFloatingBar` 常驻于卡片根部底部（页脚且非移动且有行时 `bottom: 44`，否则 12）；`open = 选中数 > 0`，显示计数、`selected`/`项已选`、`bulkActions(ids, clear)` 与清除按钮；`clear()` 清空全部选择。
- **移动选择**：卡片列表上方显示 `Select all results` / `全选当前结果` 复选框与 `N selected`/`N 项已选` 计数；卡片内复选框逐行选择。
- **可展开子行**：传入 `renderSubRow` 即启用 38pt 展开列；`defaultExpandedRowIds` 初始展开；行内/移动卡片显示内联详情；表头展开列留空。
- **页脚**：`showFooter` 或任一列定义 `footer` 时启用；`col.footer` 为函数时接收**筛选并排序后的行**（`rows`），返回字符串/数字/自由 JSX；字符串/数字自动套用页脚 13pt/600 字体；页脚单元格与数据列同宽、同固定位置、同右/中对齐。

## 移动卡片模式

- 当 `isMobile`（`forceMobile ?? (windowSize().width < 768 || 容器宽 < 560)`）时，主体变为 `List` 虚拟化卡片；`estimatedItemSize = mobileCardHeight + 10`（默认 118+10），实际高度由 `List` 测量（展开详情时自动撑高）。
- 默认卡片：主字段（第一个未 `hideOnMobile` 的可见列）作为标题；其后最多 4 个未隐藏列作为两列字段（标签 + 值）；表头显示 `#行号`、可选复选框与 44pt 展开按钮；选中卡片边框 `tone-primary`；`onRowClick` 使卡片 `role="button"`。
- `mobileCardRender(row, index)` 完全替换默认卡片内容（返回字符串或 JSX）；卡片仍由 `List` 虚拟化。
- 筛选 Popover 在移动工具栏出现（`Filters` 按钮），列出所有可筛选列的文本/选项控件。

## 加载与空状态

- `loading`：桌面渲染对齐可见列宽度的骨架表头 + `skeletonRows`（默认 8，夹取 1..24）行；移动渲染最多 4 张骨架卡片；根节点 `accessibilityState.busy`；搜索/工具栏仍显示，计数显示加载文案。
- 无数据（`data.length === 0` 或筛选后 0 行）：显示空状态卡片；有筛选时标题 `No matching rows` / `未找到匹配记录`、描述与 `Reset filters`/`重置全部筛选` 按钮；无筛选时使用 `emptyTitle`/`emptyDescription` 或 `No data`/`暂无数据`。重置按钮清空搜索与全部列筛选。

## 键盘与无障碍

- 桌面网格内容根 `role="grid"`、读屏标签 `Filter data grid`/`筛选数据表`；表头单元格 `role="columnheader"`，数据行 `role="row"`，单元格/工具列 `role="cell"`，排序/固定按钮 `role="button"`，调整手柄 `role="adjustable"`（`accessibilityValue {min,max,now}`）。
- 行可聚焦（`focusable` + `focusVisibleStyle` 焦点环）。聚焦行按键：`ArrowDown`/`ArrowUp` 上下移动，`Home`/`End` 首尾（跨虚拟化通过 `ListRef.scrollToIndex` + 延迟焦点注册），`PageUp`/`PageDown` 翻页步长 `max(1, floor(height / max(24, rowHeight)))`，`ArrowRight` 展开子行，`ArrowLeft` 收起，`Enter` 触发 `onRowClick`（否则展开），`Space` 在选择模式下切换当前行选择（否则触发 `onRowClick`）。IME 组合期间忽略按键。
- 表头复选框 `Select all rows`/`全选当前行`，行复选框 `Select row N`/`选择第 N 行`；排序按钮读屏标签含 `, sorted ascending|descending|not sorted`；列筛选/固定/手柄均有本地化名称。
- 点击单元格/移动卡片会聚焦行或触发 `onRowClick`；固定按钮 `accessibilityState.selected` 反映固定状态；展开按钮 `accessibilityState.expanded`。

## API — `ToneVirtualDataGrid<TData>`

| 属性 | 类型 | 说明 |
|---|---|---|
| `data` | `T[]` | 行数据 |
| `columns` | `ToneVirtualGridColumn<T>[]` | 列定义：`id, header, accessorKey?, accessorFn?(row,index), cell?(row,value), footer?: 节点或 (rows)=>节点, size=150, minSize=84, maxSize=520, align?, sortable?, resizable?, pinnable?, hideable?（默认 true）, filterable?, filterOptions?, numeric?, hideOnMobile?` |
| `getRowId` | `(row,index)=>string` | 稳定行 id（默认 `row.id`，否则索引） |
| `height` | `number=440` | 桌面卡片高度（含表头/页脚内部区域） |
| `rowHeight` | `number=40` | 行高与虚拟化估算值 |
| `subRowHeight` | `number=120` | 保留的估算参数（NSH `List` 动态测量子行） |
| `mobileCardHeight` | `number=118` | 移动卡片虚拟化估算高度（实际列表项为 +10 gap） |
| `overscan` | `number=10` | 保留参数（原生 `List` 自带窗口化策略） |
| `enableFiltering` | `boolean=true` | 全局搜索 |
| `enableColumnFilters` | `boolean?` | 列筛选总开关（未传时按列 `filterable`/`filterOptions` 自动判断） |
| `enableSorting` | `boolean=true` | 排序 |
| `enableResizing` | `boolean=true` | 列宽调整 |
| `enablePinning` | `boolean=true` | 固定列控制与切换 |
| `enableColumnVisibility` | `boolean=false` | 列显示弹层 |
| `initialColumnVisibility` | `Record<string, boolean>` | 初始列显隐 |
| `initialSorting` | `{id, desc?}[]` | 初始排序（取首项） |
| `initialPinning` | `{left?,right?,start?,end?}` | 初始固定列 |
| `selectable` | `boolean=false` | 多选 + 浮动栏 |
| `selectedRowIds` / `defaultSelectedRowIds` | `string[]` | 受控/非受控选择 |
| `onSelectionChange` | `(ids:string[])=>void` | 选择变化 |
| `bulkActions` | `(ids, clear)=>节点` | 浮动栏动作 |
| `renderSubRow` | `(row)=>节点` | 展开详情 |
| `defaultExpandedRowIds` | `string[]` | 初始展开 |
| `showFooter` | `boolean=false` | 显示页脚（任一列有 footer 自动开启） |
| `loading` / `skeletonRows` | `boolean` / `number=8` | 骨架状态与行数 |
| `searchPlaceholder` | `string` | 搜索占位 |
| `onRowClick` | `(row)=>void` | 行点击 |
| `mobileCardRender` | `(row,index)=>节点` | 自定义移动卡片 |
| `forceMobile` | `boolean` | 强制移动/桌面模式 |
| `toolbarRight` | `节点` | 工具栏右侧插槽 |
| `emptyTitle` / `emptyDescription` | `string` | 空状态覆盖 |
| `locale` | `string` | `en`/`zh*`；默认 NSH `locale()` |
| `testID` | `string` | 根 id；子部件以 `${testID}-...` 为前缀 |
| `class` / `className` / `style` | — | 根样式扩展 |

## look 导出与纯函数

`packages/tone/src/looks/virtual-data-grid.ts`（经 `looks/index.ts`、`ui/index.ts` 再导出）：

- 类型：`ToneVirtualGridAlign`、`ToneVirtualGridPinningPosition`、`ToneVirtualGridPinning`、`ToneVirtualGridFilterOption`、`ToneVirtualGridSort`、`ToneVirtualGridInitialSort`、`ToneVirtualGridColumn`、`ToneVirtualGridRow`、`ToneVirtualGridFilterState`、`ToneVirtualGridCopy`、`VirtualDataGridLookOptions`；组件 props `ToneVirtualDataGridProps` 及同类型再导出。
- 常量：`VIRTUAL_GRID_DEFAULT_HEIGHT = 440`、`VIRTUAL_GRID_DEFAULT_ROW_HEIGHT = 40`、`VIRTUAL_GRID_DEFAULT_SUB_ROW_HEIGHT = 120`、`VIRTUAL_GRID_DEFAULT_MOBILE_CARD_HEIGHT = 118`、`VIRTUAL_GRID_DEFAULT_OVERSCAN = 10`、`VIRTUAL_GRID_HEADER_HEIGHT = 36`、`VIRTUAL_GRID_FOOTER_HEIGHT = 36`、`VIRTUAL_GRID_SELECT_WIDTH = 42`、`VIRTUAL_GRID_EXPAND_WIDTH = 38`、`VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH = 150`、`VIRTUAL_GRID_MIN_COLUMN_WIDTH = 84`、`VIRTUAL_GRID_MAX_COLUMN_WIDTH = 520`、`VIRTUAL_GRID_DEFAULT_SKELETON_ROWS = 8`、`VIRTUAL_GRID_MOBILE_BREAKPOINT = 768`、`VIRTUAL_GRID_COMPACT_BREAKPOINT = 560`。
- 纯函数：`resolveVirtualGridRowId`、`virtualGridColumnValue`、`stringifyVirtualGridValue`、`virtualGridColumnLabel`、`clampVirtualGridColumnWidth`、`resolveVirtualGridColumnWidth`、`virtualGridColumnsWidth`、`compareVirtualGridValues`、`resolveVirtualGridPinning`、`toggleVirtualGridPin`、`resolveVirtualGridInitialSort`、`nextVirtualGridSort`、`resolveVirtualGridFilteredRows`、`sortVirtualGridRows`、`resolveVirtualGridRows`、`resolveVirtualGridSort`、`resolveVirtualGridFilterSummary`、`formatVirtualGridNumber`、`resolveVirtualGridCopy`。
- `virtualDataGridLook(options)` 返回配色辅助 `rowBackground` 与样式方法/属性：根/工具栏/搜索/计数/筛选条/筛选芯片/卡片表面/横向内容/表头行与单元格/排序按钮与图标/表头动作/调整手柄与指示条/筛选弹层/行/单元格/展开按钮/子行/页脚/空状态/骨架/移动选择条/移动卡片/字段/子行/骨架卡片/浮动栏定位等。

## 测试与验证

- `tests/components/virtual-data-grid.test.tsx` **8/8** 通过：纯函数（id/值/标签/宽度夹取/比较/固定循环/排序循环/筛选与选项/摘要/本地化/千分位）；桌面渲染（2,048 行、4 个固定列/工具列位置在横向滚动中不变、页脚合计与平均、初始展开子行、虚拟滚动行回收）；搜索与列筛选（芯片/移除/全部清除/页脚更新/无匹配空状态重置）；排序循环与虚拟行重排；键盘与拖拽列宽调整、Home 重置、固定列循环（start/end/unpin 布局）、列显示（最后可见保护 + 重置）；选择（行/全选筛选结果/受控外部清除/浮动栏计数/批量动作/键盘导航 Home/End/Space/Enter/展开收起）；骨架、空状态、强制移动卡片（hideOnMobile、子行、选择）、自定义移动卡片；窄视口自动移动模式与暗色 token/亮暗切换。
- 截图：`docs/screenshots/virtual-data-grid/{light,dark}.png`（800×553，web 目标，GPU 渲染禁用包装器）展示 200 节点虚拟网格、固定 Node/Status 列、表头排序/固定/筛选控件、展开子行、选中行 + 浮动 Drain 栏、页脚汇总；画廊新增 Virtual Data Grid 卡片（`gallery/src/demos/virtual-data-grid.tsx`，宽 760）并重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×22494）；`gallery/App.test.tsx` 新增演示交互测试（搜索、排序、状态筛选、清除、展开、行点击、选择与 Drain、加载、空、移动预览、重置）。
- 审计与门禁：`node scripts/tone.mjs audit` 514 文件 0 MUST / 0 SHOULD；`tests/look-guard.test.ts` 3/3；`node scripts/progress.mjs --check --strict` 通过（131/222）；全量 `node scripts/run-tests.ts` 通过（21/21）。

## 与 Tone 的差异

- **虚拟化与滚动**：Tone 用 TanStack Table + `@tanstack/react-virtual` + DOM sticky/fixed 布局；NSH 用单个横向 `Scroll` + 原生虚拟化 `List`，表头/页脚位于 `List` 外天然固定，固定列通过相对 `left` 偏移（左 `offsetX`，右 `offsetX - maxOffset`），无 CSS sticky 依赖。
- **排序**：Tone 使用 TanStack `SortingState`；NSH 采用单列循环 `asc → desc → none`，不提供 shift 多列组合排序。
- **筛选**：不保留 `useDeferredValue` 的延迟通道，筛选即时计算；列筛选文本/多选与全局搜索的匹配语义保持一致（大小写不敏感包含 / 选项值精确匹配）。
- **列宽**：NSH `PanResponder` 处理拖拽调整，键盘 8pt / Shift 32pt、Home/0 重置、双击重置；`subRowHeight` 作为保留估算参数（`List` 动态测量），`overscan` 作为保留参数（原生 `List` 自己决定窗口）。
- **移动模式**：保留 `forceMobile`、`<768pt` 窗口与 `<560pt` 容器断点（不使用 `platform.desktop` 以外的平台猜测）；卡片列表由 `List` 虚拟化并动态测量展开行。
- **文案与无障碍**：`en`/`zh*` 内置文案；NSH 以 `role="grid"` / `row` / `columnheader` / `cell` / `adjustable` 与组合读屏名称暴露结构，无 DOM `aria-*` 属性；未实现 `data-tone-virtual-grid` 等 DOM data 属性，改由 `testID` 前缀与 NSH 无障碍树表达。
- **兼容属性**：仅提供 NSH 的 `class` / `className` / `style` / `testID` 与无障碍别名，不透传任意 HTML 属性。
