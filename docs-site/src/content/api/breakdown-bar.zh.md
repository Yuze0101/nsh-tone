---
title: 占比分段条
description: ToneBreakdownBar —— Tone UI 的分段占比条适配到 NSH：原生 View 绘制胶囊圆角轨道（默认高 10pt、2pt 间距、`surface-muted` 底轨）与按比例宽度展开的分段（最小 4pt，变暗时 32% 透明度）；头部含 caption 标题与礼貌实时状态（活动段色点 + 标签 + 数值 + 占比，或格式化总值 / 里程碑模式 `sum / total (share%)`）；下方点图例显示数值与百分比（或每段 `detail`），非高亮行 55% 变暗；支持受控/非受控选择、点击/悬停/聚焦以及带环绕的 Arrow/Home/End/Escape 键盘步进。
order: 124
group: core
---

# 占比分段条

`ToneBreakdownBar` 是 Tone 的**分段占比条**：一条水平轨道，各段按钳制后的数值成比例（或当可选的里程碑 `total > sum` 时按 `total` 为分母）展开，下方是紧凑的点图例。点击或按下分段/图例行切换其选中状态（受控 `activeId` 或非受控）；悬停或聚焦高亮该段；头部把总值切换为活动段的色点、标签、数值与占比；其余全部变暗。方向键在正值分段间环绕步进，Home/End 跳至两端，Escape 清除，`onSelect` 收到解析后的分段对象。

全部由原生 NSH `View`/`Text` 在水平 flex 轨道中实现——不使用 Canvas 或 SVG——因此 `looks/breakdown-bar.ts` 承载归一化、统计、占比格式化、键盘目标、文案与样式，`ui/breakdown-bar.tsx` 渲染头部、轨道与图例（桶位 data/A）。从 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel 导出。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根容器 | `width: 100%`，纵向，`gap: 12`；可选 `style` 最后合并；可选 `rtl` 设置 `direction: rtl` |
| 头部（存在 `title`、`showTotal` 或活动段时） | 横向、可换行、基线对齐、两端对齐、`gap: 8`：左侧 caption 标题（`text.caption`、medium 500、`tone-ink`）；右侧状态行（`gap: 8`、`accessibilityLiveRegion="polite"`） |
| 状态 —— 空闲 | 总值文本（`text.sm`、medium 500、`secondary`、等宽数字）：`valueFormatter(sum)`，里程碑模式（`total > sum`，占比 = `sum / total`）为 `sum / total (share%)` |
| 状态 —— 活动 | 8pt 色点 + 标签（`text.sm` medium 500 `tone-ink`）+ 数值（`text.sm` regular `muted`、等宽数字）+ 占比（`text.sm` `faint`、等宽数字）；替换总值 |
| 轨道 | `role="group"`、`width: 100%`、高 `height`（默认 10）、横向、拉伸、`gap: 2`、`overflow: hidden`、胶囊圆角 `height / 2`、`surface-muted` 填充 |
| 分段（实际绘制） | 仅 `safeValue > 0` 的段；宽 `safeValue / denominator × 100%`、`height: 100%`、`minWidth: 4`、`flexShrink: 0`、`backgroundColor` 循环 `tone-chart-1..8`（或 `colorVar`）；首段圆起始侧角、末段圆结束侧角至胶囊半径（`rtl` 交换两侧）；非高亮段 32% 透明度 |
| 分段交互 | 可聚焦 `role="button"`，`accessibilityLabel` `"<label>: <value> (<share>)"`，`accessibilityState.pressed` = 选中，`cursor: pointer`，聚焦环为胶囊圆角 |
| 图例（`showLegend`） | 横向、可换行、`columnGap: 8`、`rowGap: 6`；每段（含零值）一个可聚焦 `role="button"` 行：`gap: 6`、`radii.md`、内边距 8×4pt，选中 → `surface-selected` 填充，悬停 → `surface-hover` 填充，其它段高亮时 `opacity: 0.55` |
| 图例行内容 | 8pt 色点（4pt 半径）+ 标签（`text.sm` medium 500 `tone-ink`）+ 数值（`text.sm` `muted` 等宽）+ `showPercent` 时显示 `detail` 注记（若提供）否则取整占比（`text.sm` `faint` 等宽） |
| 空状态 | `minHeight: 68`、全宽居中 `radii.lg` 盒、1pt `tone-border`、`subtle` 填充、内边距 16×12pt、`role="image"` 且 `ariaLabel ?? "Breakdown bar"` / `"占比条形图"`、13pt `muted` 文本 `emptyLabel ?? "No data"` / `"暂无数据"`；无分段或分母非正时显示 |

## 数值、占比与里程碑模式

- **归一化**：`safeValue = Number.isFinite(value) ? Math.max(0, value) : 0`；颜色解析 `colorVar`（token、`var(--token)`、`#hex`/`rgb()`）或循环 `tone-chart-1..8`；传给 `onSelect` 的解析段保留原始 `value`。
- **分母**：`sum = Σ safeValue`；`hasMilestoneTarget = total !== undefined && Number.isFinite(total) && total > sum`；`denominator = hasMilestoneTarget ? total : sum`。里程碑模式下未填充部分保留轨道的 `surface-muted` 底色，宽度与占比均以 `total` 为分母。
- **格式化**：数值优先用 `valueFormatter`，否则 `formatToneNumber(value, { locale })`（千分位、U+2212 负号）。占比为 `formatToneNumber(safeValue / denominator, { locale, percent: true, decimals })`，占比在 `(0, 0.1)` 时保留 1 位小数（如 `8.0%`、`4.0%`、`6.3%`），其余 0 位小数（`48%`、`100%`）。
- **图例百分比与 detail**：`detail` 在图例行（及其 aria 标签）中替代占比，而轨道分段标签与活动读数始终使用占比。

## 交互、键盘与无障碍

- **选择**：定义 `activeId`（含 `null`）时为受控选择，否则组件自管状态。点击/按下分段或图例行时切换（`selectedId === id → null`，否则 `id`），依次调用 `onActiveChange(id | null)` 与 `onSelect(解析段)`。受控模式下由 prop 决定最终选中项。
- **高亮**：`highlightedId = hoveredId ?? selectedId`；活动头部段在全部解析段中查找（因此悬停零值图例行时显示其读数并使所有轨道分段变暗）。悬停/聚焦分段或图例行设置悬停；失焦或离开图例行时仅在仍为当前项时清除；离开根容器清除悬停。
- **键盘**（轨道分段上）：ArrowRight / ArrowDown → 下一正值段（环绕），ArrowLeft / ArrowUp → 上一正值段（环绕），Home → 首段，End → 末段；目标段同时被选中并获取焦点（含 0ms 聚焦重试）。Escape 同时清除悬停与选择（`onActiveChange(null)`）；忽略输入法组合态按键。Enter/Space 经普通按下路径激活聚焦分段（切换 + `onSelect`）。
- **无障碍**：轨道为 `role="group"`，`accessibilityLabel` = `ariaLabel ?? "Segmented breakdown bar"` / `"分段占比条"`；分段与图例行为 `role="button"` 且带 `accessibilityState.pressed`；状态行为礼貌实时区域；空状态盒为 `role="image"`。装饰色点为普通 View。

## API —— `ToneBreakdownBar`

| Prop | 类型 | 说明 |
|---|---|---|
| `segments` | `ToneBreakdownSegment[]` | `{ id, label, value, colorVar?, detail? }`；非正值仅出现在图例、不上轨道 |
| `total` | `number` | 里程碑目标（`total > sum` 时总值切换为 `sum / total (share%)` 并以 `total` 为分母） |
| `title` | `string` | 轨道上方 caption 标题 |
| `showTotal` | `boolean = true` | 无活动段时显示格式化总值 / 里程碑总值 |
| `height` | `number = 10` | 轨道高度（pt；胶囊半径 = height / 2） |
| `showLegend` | `boolean = true` | 是否显示点图例 |
| `showPercent` | `boolean = true` | 图例行显示百分比（或 `detail`） |
| `valueFormatter` | `(v:number)=>string` | 总值、图例与活动数值；默认 `formatToneNumber(v, { locale })` |
| `activeId` | `string \| null` | 受控选中 id（`undefined` 为非受控） |
| `onActiveChange` | `(id: string \| null) => void` | 选择变化回调 |
| `onSelect` | `(segment: ToneBreakdownSegment) => void` | 按下/Enter/Space 激活回调（传入含 `safeValue` 与 `color` 的解析段） |
| `ariaLabel` | `string` | 轨道与空状态盒的无障碍名称 |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案与数字 locale（`en` / `zh*`）；默认 NSH `locale()` |
| `rtl` | `boolean` | NSH 新增：从右到左方向并镜像胶囊圆角 |
| `testID` | `string` | 前缀；子元素使用 `-header`、`-title`、`-status-row`、`-active-dot`、`-active-label`、`-active-value`、`-active-share`、`-total`、`-track`、`-segment-<id>`、`-legend`、`-legend-<id>`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

NSH 差异：静态最终几何（无弹簧缩放入场与透明度颜色过渡）；分段与图例行为可聚焦 View（`role="button"`）而非 HTML button；`title` 仅接受文本；`rtl` 为显式 prop，因为 NSH 没有可继承的文档级方向。`data-tone-*` / 任意 HTML 透传不适用。

## Look 导出与纯函数

`packages/tone/src/looks/breakdown-bar.ts`（同时从 `nsh-tone/charts` 导出）：

- 类型：`ToneBreakdownSegment`、`ResolvedBreakdownSegment`、`BreakdownBarStats`、`BreakdownBarCopy`、`BreakdownLegendItem`、`BreakdownBarLookOptions`。
- 常量：`BREAKDOWN_BAR_DEFAULT_HEIGHT = 10`、`BREAKDOWN_BAR_MIN_EMPTY_HEIGHT = 68`、`BREAKDOWN_BAR_MIN_SEGMENT_WIDTH = 4`、`BREAKDOWN_BAR_SEGMENT_GAP = 2`、`BREAKDOWN_BAR_DIM_OPACITY = 0.32`、`BREAKDOWN_BAR_LEGEND_DIM_OPACITY = 0.55`、`BREAKDOWN_BAR_DOT_SIZE = 8`、`BREAKDOWN_BAR_LEGEND_GAP_X = 8`、`BREAKDOWN_BAR_LEGEND_GAP_Y = 6`、`BREAKDOWN_BAR_LEGEND_PAD_X = 8`、`BREAKDOWN_BAR_LEGEND_PAD_Y = 4`、`BREAKDOWN_BAR_EMPTY_PAD_X = 16`、`BREAKDOWN_BAR_EMPTY_PAD_Y = 12`、`BREAKDOWN_BAR_SMALL_SHARE_THRESHOLD = 0.1`。
- 纯函数：`resolveBreakdownHeight`、`resolveBreakdownSegments`、`computeBreakdownStats`、`interactiveBreakdownSegments`、`breakdownSegmentWidthPct`、`breakdownShareRatio`、`breakdownShareDecimals`、`formatBreakdownShare`、`formatBreakdownValue`、`nextBreakdownIndex`、`resolveBreakdownBarCopy`、`breakdownBarLook(options)`。
