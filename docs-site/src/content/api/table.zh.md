---
title: Table 数据表格
description: ToneTable — Tone UI 复合表格，基于 NSH 基座 Table 部件与 looks/table.ts tableLook：边框纸卡或表面、通过 context 下发的 compact/default/spacious 密度内边距、带 ↑/⇅ 字符与旋转箭头盒的可排序表头、可选中行及悬停/按压态、subtle 表头/表尾带与行分隔线、maxHeight 下的吸顶表头、横向边缘渐隐与 13pt 等宽数字。
order: 53
group: core
---

# Table 数据表格

`ToneTable` 是 Tone 的语义化表格原语：由 `ToneTable`、`ToneTableHeader`、
`ToneTableBody`、`ToneTableFooter`、`ToneTableRow`、`ToneTableHead`、
`ToneTableCell` 与 `ToneTableCaption` 组成的复合家族（同时以短别名 `Table`、
`TableHeader`、`TableBody`、`TableFooter`、`TableRow`、`TableHead`、
`TableCell`、`TableCaption` 导出，`ToneTable` 为默认导出），构建在 NSH
无样式基座 `nsh/base` 的 `Table*` 部件之上，外观来自 `looks/table.ts` 的
`tableLook`。带边框表格是一张纸卡（1px `tone-border`、16pt continuous
圆角、`tone-bg-card`、`shadowCard`），内部是横向 NSH `Scroll` 视口；
行内容横向溢出时显示 24pt 渐变边缘渐隐；`maxHeight` 会把表格包进纵向
`Scroll`，使 `stickyHeader` 在表体滚动时把表头带吸顶。表头与单元格文字为
13pt 等宽数字 `tone-ink-secondary`（表头 500、表尾 500 `tone-ink`），
说明文字为居中 13pt `tone-ink-muted`，密度通过
`context<TableContextValue>` 下发给各部件。

- **根包装层**：`position: relative`、`width: "100%"`、`minWidth: 0`、
  `overflow: hidden`。`bordered`（默认 `true`）添加 `tone-bg-card`、1px
  `tone-border`、`borderRadius: radii.lg` **16pt**、`borderCurve:
  "continuous"` 与 `toneFinishes().elevation.shadowCard`；`bordered={false}`
  使用 `tone-bg-surface` 且无边框。`wrapperStyle` 最后合并。
- **滚动与布局**：外层 NSH `Scroll` 为 `horizontal`、`width: "100%"`
  （并叠加 `scrollStyle`）；其 `onScroll` 记录 `offset.x`，`onLayout`
  记录视口宽度。给出 `maxHeight`（数字，或 `"160px"` 这样的数字字符串，
  用 `parseFloat` 解析）时，内层纵向 `Scroll` 以该 `maxHeight` 包住基座
  表格，使表头可以吸顶；其宽度在表格测量后跟随
  `max(tableWidth, viewportWidth)`，从而较窄表格保持视口宽、较宽的
  `style={{ minWidth: … }}` 表格能撑开横向滚动器（NSH 百分比无法在无界
  横向内容上解析）。没有 `maxHeight` 时基座表格直接位于横向滚动器内。
- **表格部件**：`ToneTableHeader` / `ToneTableBody` / `ToneTableFooter`
  渲染 `BaseTableHeader` / `BaseTableBody` / `BaseTableFooter`
  （`rowgroup` 角色），并通过 context 提供所在 section。表头：
  `tone-bg-subtle` 带、1pt `tone-border` 底边；同时具备 `stickyHeader`
  与 `maxHeight` 时在纵向滚动器内添加 `position: "sticky"`、`top: 0`、
  `zIndex: 2`（没有纵向滚动器时该标记无效）。表体：透明、宽 100%。
  表尾：`tone-bg-subtle` 带、1pt `tone-border` 顶边。
- **密度（`density`）**：`compact` / `default`（默认）/ `spacious`，由每个
  表头与单元格从 context 响应式读取。表头单元格内边距（水平/垂直）：
  compact **12/8**、default **14/10**、spacious **16/12**。表体/表尾单元格
  内边距：compact **12/6**、default **14/10**、spacious **16/14**。实测
  340pt 两列表格：compact 表头 **31pt**、单元格 **28pt**、包装层 61pt；
  spacious 表头 **39pt**、单元格 **44pt**、包装层 87pt；default 表头
  **36pt**、单元格 **38pt**（单行行高 **39pt**，含 1pt subtle 底分隔线）。
- **列与单元格**：每个表头/单元格都是等宽弹性列（`flexGrow: 1`、
  `flexBasis: 0`、`minWidth: 0`）；单个列可通过 `style` 的 `width`/
  `minWidth`/`flexGrow` 覆盖（NSH 没有 HTML 自动表格布局）。`align`
  （默认 `"start"`，可选 `"center"`、`"end"`）设置包裹文字的
  `textAlign`（右对齐排序按钮同时 `row-reverse`）。字符串或数字子节点
  会被包进对应部件样式的 `Text`；JSX 子节点原样渲染在单元格中。表头文字：
  `text.sm` 13pt、字重 **500**、`tone-ink-secondary`、等宽数字、单行截断。
  表体单元格：13pt、字重 **400**、`tone-ink-secondary`、等宽数字。表尾
  单元格：13pt、字重 **500**、`tone-ink`。说明文字：居中 13pt
  `tone-ink-muted`、`paddingVertical: 10`；作为第一个子节点放置时位于表头
  上方（与 Tone 一致）。
- **行**：`ToneTableRow` 是自定义 NSH `View`，`role="row"`
  （`flexDirection: "row"`、`alignItems: "stretch"`、宽 100%、
  `transitionStyle(axis, "background-color")`）。选中行使用
  `tone-bg-selected` 并暴露 `accessibilityState.selected`；表体行带 1pt
  `tone-border-subtle` 底分隔线（最后一行也有；Tone 的 divide-y 仅在行间）。
  未选中的表体行获得 `hoverStyle: tone-bg-hover`；可按压行（`onPress`）
  可聚焦，添加 `activeStyle: tone-bg-active`，点击/轻触/Space/Enter
  触发 `onPress`。表头与表尾行不会悬停高亮。
- **可排序表头（`sortable`、`sortDirection`、`onSort`）**：可排序的
  `ToneTableHead` 在 `columnheader` 内渲染 NSH `Button`，内边距/边框为 0、
  透明背景、`gap: 4`、横向排列（右对齐时 `row-reverse`）、触控端
  `minHeight: 44`（compact 除外）、`activeStyle: { opacity: 0.8 }`、
  `hoverStyle: undefined`、双环 `focusVisibleStyle`（通常为 `focusRing`
  双环焦点）。标签沿用同一套 13pt/500 表头文字。12×12 箭头盒
  （`accessibilityElementsHidden`）承载字符：`sortDirection` 为 `null` 时
  显示 `⇅`（U+21C5），`"asc"` 或 `"desc"` 时显示 `↑`，`"desc"` 时箭头盒
  旋转 `180deg`（110ms transform 过渡；启用字符色
  `tone-ink-secondary`，未启用 `tone-ink-muted`）。按钮的
  `accessibilityHint` 为 `"Sorted ascending"`、`"Sorted descending"` 或
  `"Not sorted"`；组件自身不排序数据，由父层在 `onSort` 中重排行。按钮 id
  为 `${testID}-sort`，箭头 id 为 `${testID}-arrow`。
- **横向边缘渐隐**：当 `tableWidth − viewportWidth > 2` 时，显示 24pt
  绝对定位覆盖层（`top: 0`、`bottom: 0`、`pointerEvents: "none"`、
  `backgroundImage: linear-gradient(to right|left, edge 0%, transparent
  100%)`，edge 为带边框时的 `tone-bg-card`，否则 `tone-bg-surface`）：
  `offset.x > 2` 时显示起点渐隐（`${testID}-fade-start`，`left: 0`），
  `offset.x < overflow − 2` 时显示终点渐隐（`${testID}-fade-end`，
  `right: 0`）。两层均 `accessibilityElementsHidden`。
- **测试 id**：`${testID}-wrapper`（纸卡包装层）、`${testID}`（基座表格）、
  `${testID}-scroll`（外层横向滚动器）、`${testID}-vscroll`（有
  `maxHeight` 时的内层纵向滚动器）、`${testID}-fade-start` /
  `-fade-end`。可排序表头另加 `-sort` 与 `-arrow`。
- **与 Tone 的差异**：NSH 无法做 HTML 自动表格布局，因此列是等宽弹性轨道
  而非按内容定宽；行是自定义 `View role="row"`，以 `onPress`/`selected`
  为一等属性，而非 HTML `<tr>` 加 class 合并；排序字符使用 `↑`/`⇅`
  文本而非 Tone 的 `ArrowUp`/`ArrowUpDown` Lucide 画布图标（内置子集缺少
  这两个图标，且 `↕` 会被 emoji 图标审计拒绝，因此使用 `⇅`）；没有
  `aria-sort`、`scope` 或 DOM `data-state`（NSH 暴露角色、选中态和排序按钮
  hint）；`stickyHeader` 需要 `maxHeight` 创建它所吸附的纵向滚动器；横向
  滚动、纵向滚动与渐隐由两层嵌套 NSH `Scroll` 加覆盖渐变实现，而非单一
  CSS `overflow: auto` 盒加 `mask-image`；表体每一行（含最后一行）都绘制
  subtle 底分隔线；字符串子节点会包进 `Text`（基座部件不渲染裸字符串）；
  HTML `className` 属性映射为 `class`、`wrapperClass`/`wrapperClassName`
  与 `scrollClass`/`scrollContainerClassName`；`maxHeight` 接受数字或数字
  px 字符串（不支持百分比或 `calc`）；`bordered={false}` 的外观使用
  `tone-bg-surface`；额外属性：`accessibilityLabel`、`testID`、`style`、
  `wrapperStyle`、`scrollStyle`。

## 用法

```tsx
import { signal, Text } from "nsh";
import {
  ToneBadge,
  ToneTable, ToneTableBody, ToneTableCell, ToneTableCaption,
  ToneTableFooter, ToneTableHead, ToneTableHeader, ToneTableRow,
} from "nsh-tone";

const sortDir = signal<"asc" | "desc" | null>(null);
const selected = signal("search");

<ToneTable testID="latency" accessibilityLabel="Endpoint latency" density="default" maxHeight={240} stickyHeader>
  <ToneTableCaption>Endpoint latency · 接口延迟</ToneTableCaption>
  <ToneTableHeader>
    <ToneTableRow>
      <ToneTableHead testID="latency-endpoint" sortable sortDirection={sortDir()} onSort={() => sortDir.set(sortDir() === null ? "asc" : sortDir() === "asc" ? "desc" : null)}>
        Endpoint
      </ToneTableHead>
      <ToneTableHead>Method</ToneTableHead>
      <ToneTableHead>Status</ToneTableHead>
      <ToneTableHead align="end">P95</ToneTableHead>
    </ToneTableRow>
  </ToneTableHeader>
  <ToneTableBody>
    <ToneTableRow testID="row-search" selected={selected() === "search"} onPress={() => selected.set("search")}>
      <ToneTableCell><Text>{"/v1/search"}</Text></ToneTableCell>
      <ToneTableCell>{"POST"}</ToneTableCell>
      <ToneTableCell><ToneBadge tone="success" size="sm" label="200" /></ToneTableCell>
      <ToneTableCell align="end">{"84 ms"}</ToneTableCell>
    </ToneTableRow>
  </ToneTableBody>
  <ToneTableFooter>
    <ToneTableRow>
      <ToneTableCell>{"1 endpoint"}</ToneTableCell>
      <ToneTableCell />
      <ToneTableCell>{"1 OK"}</ToneTableCell>
      <ToneTableCell align="end">{"84 ms avg"}</ToneTableCell>
    </ToneTableRow>
  </ToneTableFooter>
</ToneTable>;
```

## 属性

### ToneTable

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `JSX.Element` | — | `ToneTableHeader`、`ToneTableBody`、`ToneTableFooter`、`ToneTableCaption`（惯例说明文字放最前）。 |
| `bordered` | `Live<boolean>` | `true` | 纸卡外观（`tone-bg-card`、1px `tone-border`、16pt 圆角、`shadowCard`）；`false` 使用 `tone-bg-surface`。 |
| `density` | `Live<"compact" \| "default" \| "spacious">` | `"default"` | 通过 context 下发给所有部件的单元格内边距密度。 |
| `stickyHeader` | `Live<boolean>` | `false` | 在纵向滚动器内吸附表头；仅在同时给出 `maxHeight` 时生效。 |
| `maxHeight` | `number \| string` | — | 内层纵向 `Scroll` 的最大高度；数字字符串用 `parseFloat` 解析。 |
| `accessibilityLabel` | `string \| null` | — | 表格无障碍名称（`role="table"`）。 |
| `style` | `Live<ViewStyle>` | — | 基座表格额外样式（基础 `width: "100%"`）。 |
| `wrapperStyle` | `Live<ViewStyle>` | — | 纸卡包装层额外样式（最后合并）。 |
| `scrollStyle` | `Live<ViewStyle>` | — | 外层横向滚动器额外样式。 |
| `wrapperClass` / `wrapperClassName` | `string` | — | 纸卡包装层 class（互为别名）。 |
| `scrollClass` / `scrollContainerClassName` | `string` | — | 外层横向滚动器 class（互为别名）。 |
| `class` | `string` | — | 基座表格 class。 |
| `testID` | `string` | — | 根 id；派生 id 见上文。 |

### 部件组件

| 组件 | 属性 | 说明 |
| --- | --- | --- |
| `ToneTableHeader` / `ToneTableBody` / `ToneTableFooter` | `children`、`testID`、`class`、`style` | 分区组（`rowgroup`），表头/表尾使用 subtle 带并由 context 提供 section。 |
| `ToneTableRow` | `children`、`selected`、`onPress`、`accessibilityLabel`、`testID`、`class`、`style` | 自定义 `View role="row"`；`selected` 填充 `tone-bg-selected` 并暴露选中态；`onPress` 增加可聚焦、可按压与 `tone-bg-active`。 |
| `ToneTableHead` | `children`、`sortable`、`sortDirection`、`onSort`、`align`、`accessibilityLabel`、`testID`、`class`、`style` | 列表头单元格；`align`：`"start"`（默认）/`"center"`/`"end"`；`sortable` 用带 `↑`/`⇅` 箭头的 `Button` 包裹内容并调用 `onSort`。 |
| `ToneTableCell` | `children`、`align`、`testID`、`class`、`style` | 数据/表尾单元格；字符串/数字子节点获得 13pt 等宽单元格样式（表尾 500 `tone-ink`，表体 400 `tone-ink-secondary`）。 |
| `ToneTableCaption` | `children`、`testID`、`class`、`style` | 说明视图；字符串/数字子节点获得居中 13pt `tone-ink-muted`、上下内边距 10。 |

导出：`ToneTable`（同时为默认导出）、`ToneTableProps`、`ToneTablePartProps`、
`ToneTableRowProps`、`ToneTableHeadProps`、`ToneTableCellProps`、
`ToneTableCaptionProps`、`ToneTableDensity`、`ToneTableSortDirection`，以及
别名 `Table`、`TableHeader`、`TableBody`、`TableFooter`、`TableRow`、
`TableHead`、`TableCell`、`TableCaption`。Look：
`looks/table.ts` 的 `tableLook({ bordered?, density?, stickyHeader?, style?,
wrapperStyle?, scrollStyle? })` 返回 `wrapperStyle`、
`scrollStyle(maxHeight?)`、`tableStyle`、`headerStyle`、`bodyStyle`、
`footerStyle`、`rowStyle(section, selected)`、
`rowHoverStyle(section, selected)`、`rowActiveStyle`、`headCellStyle(align)`、
`cellStyle(section, align)`、`headTextStyle(align)`、
`cellTextStyle(section, align)`、`sortButtonStyle(align, density)`、
`sortButtonHoverStyle`、`sortButtonActiveStyle`、
`sortButtonFocusVisibleStyle`、`sortGlyphStyle(active)`、
`sortGlyphBoxStyle(desc)`、`captionStyle`、`fadeStyle(side)`；
`TableLookOptions`、`ToneTableSection` 与 `ToneTableDensity` 均从
`nsh-tone` 导出。

## 状态与 token（实测）

| 部件 | 浅色 | 深色 |
| --- | --- | --- |
| 纸卡包装层 | `tone-bg-card` `#ffffffff`，边框 `tone-border` `#e8e8ebff` | `#171719ff`，边框 `#262629ff` |
| 表头/表尾带 | `tone-bg-subtle` `#fafafaff` | `#121213ff` |
| 表体行分隔线 | `tone-border-subtle` `#09090b0e` | `#ffffff0f`（token，深色 alpha） |
| 选中行 | `tone-bg-selected` `#09090b0f` | `#ffffff1a` |
| 表头/单元格文字 | `tone-ink-secondary` `#323236ff` | `#d4d4d8ff` |
| 表尾文字 | `tone-ink` `#09090bff` | `#fafafaff` |
| 说明文字 | `tone-ink-muted` `#505056ff` | `#b4b4baff` |

实测（900×1100 Linux 桌面，720pt 表格）：包装层 `(20, 51)` **720×241**，
圆角 `[16,16,16,16]`，边框宽度 `[1,1,1,1]` `#e8e8ebff`，背景
`#ffffffff`；内层表格 `(21, 52)` 718×239；说明文字 718×**35**；表头组
718×**37**（行 36、表头单元格 180×**36**、背景 `#fafafaff`、底边框
`[0,0,1,0]` `#e8e8ebff`）；排序按钮 `h-endpoint-sort` 74×**16**，箭头盒
**12×12**（Linux 桌面）；换行的 Endpoint 行高 **52pt**，单行行高
**39pt**（单元格 38 + 1pt 底分隔线 `#09090b0e`）；选中行背景
`#09090b0f`；表尾组 718×**37**、背景 `#fafafaff`、顶边框 `[1,0,0,0]`
`#e8e8ebff`；表头文字 13pt/500 `#323236ff`，表体 13pt/400 `#323236ff`，
表尾 13pt/500 `#09090bff`，说明 13pt/400
`#505056ff`。compact 表格（无边框、宽 340）：包装层 340×61，表头
170×**31**，单元格 170×**28**；spacious 表格（宽 340）：包装层 340×87
带 1px 边框，表头 169×**39**，单元格 169×**44**。吸顶滚动表格（宽 340，
`maxHeight={120}`）：包装层 340×122，外层滚动器与内层 vscroll 均
338×**120**；滚轮 90pt 后吸顶表头仍在 y=**408**，第 0 行由 y 445 移到
**355**（被裁剪）。宽表格（包装层 340，表格 `minWidth: 720`）：表格
**720×73** 在 338×73 视口内被裁剪；静止时显示 `fade-end`、无
`fade-start`；横向滚轮 220pt 后 `wide-cell-a` 左移并出现 `fade-start`。
切换到深色后包装层 `#171719ff`、边框 `#262629ff`、表头/表尾
`#121213ff`、选中行 `#ffffff1a`、表体与表头文字 `#d4d4d8ff`；切回浅色
恢复。

## 无障碍与键盘

- `ToneTable` 以基座 `Table` 渲染为 `role="table"`，无障碍名称来自
  `accessibilityLabel`（实测 `table`、label `Endpoint latency`）；表头/
  表体/表尾为 `rowgroup`；行为 `row`；表头单元格为 `columnheader`；
  数据与表尾单元格为 `cell`。实测表头行子角色：
  `["columnheader","columnheader","columnheader","columnheader"]`；可排序
  表头内含名为 `Endpoint` 的 `button`（箭头已隐藏），hint 反映
  asc/desc/未排序；行的无障碍名称拼接其单元格（`"/v1/search POST 200
  84 ms"`），选中行为 `selected: true`，其余为 `false`。
- 键盘：可排序表头使用 NSH `Button`（Tab 焦点、Enter/Space 触发）及双环
  `focusVisible` 焦点环；带 `onPress` 的行是可聚焦、可按压目标（点击/
  轻触/Space/Enter 触发 `onPress`）；无 `onPress` 的普通行不是 Tab 停靠点。
  没有内置网格方向键导航、行选择键盘模型或 `aria-sort`/`scope`（NSH 角色集
  暴露角色、选中态与 hint）。
- 指针/触控：可排序按钮在触控端且非 compact 时最小高度 44pt；按压行触发
  选中/日志；横向与纵向滚轮由嵌套的 NSH 滚动视图处理；边缘渐隐不接收指针
  且对辅助技术隐藏。
- 说明文字是可见文本，不是表格的无障碍名称（需要名称时请传
  `accessibilityLabel`，与 NSH 基座 `Table` 一致：caption 是内容而非标签）。

## 审计与验证

- 组件测试：`tests/components/table.test.tsx` **4/4**（fixture
  `tests/components/entries/table.tsx`，浅/深色 900×1100 Linux 桌面）：
  1. 语义纸卡：table 角色/label、rowgroup/row/columnheader、包装层宽 720、
     16pt 圆角、1px `#e8e8ebff` 边框、`#ffffffff` 背景；选中行
     `#09090b0f`、未选中透明；表头 13pt/500 `#323236ff`，表体 13pt/400
     `#323236ff`，表尾 13pt/500 `#09090bff`，说明 13pt/400 `#505056ff`；
     表尾 `#fafafaff` 仅顶边框；徽章单元格内容；按行后选中并清除旧选中，
     日志 `pick:docs`。
  2. 排序与密度：`⇅` → 按压循环 asc（`↑`，行序 docs/embed/search）→ desc
     （`↑`，行序 search/embed/docs）→ none；日志/状态更新；compact 表头
     31 < default 36 < spacious 39，单元格 28 < 38 < 44；compact 无边框
     `#ffffffff`，spacious 有边框。
  3. 滚动：行上纵向滚轮滚动 `maxHeight: 120` 视口，同时吸顶表头保持
     y=408；宽表格静止时显示 `fade-end`，向左滚动后隐藏并显示
     `fade-start`。
  4. 深色切换：纸卡 `#171719ff`/`#262629ff`、表头/表尾 `#121213ff`、选中
     `#ffffff1a`、文字 `#d4d4d8ff`，切回恢复。
- 画廊：`gallery/src/demos/table.tsx` 位于 Meter 卡片之后的新增 **Table
  卡片**：API 延迟表格，含可排序 Endpoint 表头、可选行、状态徽章、右对齐
  P95、汇总表尾、说明文字与 Compact/Default/Spacious 密度按钮；状态行
  `demo-table-status`。`gallery/App.test.tsx` **3/3** 通过（触控：排序 →
  `sort asc · search · default` 且显示 `↑`；选中 `/v1/models` →
  `sort asc · models · default` 且选中态；Compact →
  `sort asc · models · compact` 且行高小于 38pt）。新卡片改变了 flex-wrap
  排布，因此画廊无头高度 7160→**8020**，Web 截图
  1100×6840→**1100×7530**（已检查页脚可见）。
- 截图：`docs/screenshots/table/{light,dark}.png`（760×500）：完整表格卡片
  含说明文字、带 `⇅` 的表头、选中行、徽章、表尾与密度控件；两套配色均经
  人工目检；`docs/screenshots/gallery/{light,dark}.png` 已重新捕获并检查
  页脚。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **210 个文件，
  0 违规**（0 MUST · 0 SHOULD）；look/UI/demo/shot 中无颜色字面量。
  完整 harness `node scripts/run-tests.ts` 报告 **ALL PASS 17/17**。
