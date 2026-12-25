---
title: 柱线组合图
description: ToneComboChart —— Tone UI 的双轴柱线组合图适配到 NSH：NSH Canvas 绘制水平网格线（有柱时取左轴刻度，无柱时取右轴刻度）、6pt 悬停槽位底色带、左轴（强制含零）分组或堆叠柱（0.88 / 0.9 透明度，其它槽位悬停时 0.42）、独立右轴折线（2pt 单调/线性/阶梯描边，虚线 `[4,4]`，单点 4pt 圆点带 2pt `surface` 描边环）、绑定左右轴的参考线（1.25pt 虚线 `[4,3]`）以及悬停十字线与带描边环的折线活动点；原生 Text/View 叠加层提供左右两列刻度、顶部轴标题、按步长稀疏的类目标签、参考线标签、图上图例（可切换）、玻璃浮层 tooltip、礼貌实时区域、指针悬停/点击、键盘 ArrowLeft/Right/Home/End/Escape/Enter/Space、`syncId` 配合 ToneChartSyncProvider 以及空状态盒。
order: 125
group: core
---

# 柱线组合图

`ToneComboChart` 是 Tone 的**双轴柱线组合图**：柱状系列读取左轴（定义域强制含零、正域仅按最大值加 10% 顶部留白、负域向下加 8% 留白、nice 4 步刻度），折线系列读取独立的右轴（不强制含零：非零时下方 8% / 上方 10% 留白，空数据 → `[0, 100]`）。分组柱宽 4–28pt、间距 3pt；堆叠柱为槽宽的 56% 并钳制在 8–40pt。折线颜色索引把 1 偏移到 3（`tone-chart-4`），因此单柱系列与第一条折线不会共用 `tone-chart-2`。

`looks/combo-chart.ts` 承载双轴刻度、系列颜色解析、布局/柱/折线几何、悬停槽位解析、读数、调色板、Canvas 绘制与全部样式；`ui/combo-chart.tsx` 渲染图例、Canvas、轴标题/刻度/类别/参考线标签、tooltip、实时区域、空状态盒与全部交互（桶位 data/A）。从 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel 导出。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根容器 | `width: 100%`，纵向，`gap: 12`；可选 `style` 最后合并 |
| 绘图包装 | `position: relative`、`width: 100%`、高度 = `height`（默认 240）、`userSelect: none` |
| 内边距 | 上 14pt（存在 `leftAxisLabel` 或 `rightAxisLabel` 时为 22pt）、下 28pt、左 48pt、有折线时右 48pt（否则 16pt）；绘图区 `W = max(80, width − 48 − right)`、`H = max(80, height − top − 28)` |
| Canvas | 绝对定位铺满的 `Canvas`，对无障碍隐藏（`accessible={false}`、`focusable={false}`、`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），按布局盒缩放 |
| 悬停槽位带 | `surface-hover` 填充，圆角半径 6，位置 `padLeft + idx × slotW + 2`，宽 `slotW − 4`，高度铺满绘图区 |
| 分组柱 | `barW = clamp((slotW − 2×min(12, slotW×0.2) − 3×(n−1)) / n, 4, 28)`，间距 3，圆角 `min(barRadius, barW/2)`（默认 4），透明度 0.88（悬停其它槽位时 0.42），最小高度 2pt，自零线起算 |
| 堆叠柱 | `barW = clamp(slotW×0.56, 8, 40)`，间距 0，最后一个系列圆角 `min(barRadius, barW/2)`，内段 1.5pt，最小高度 1.5pt，透明度 0.9，正值自零向上堆叠、负值向下堆叠 |
| 折线系列 | 2pt 描边（`round` 端点/连接），曲线 `smooth`（默认）/ `linear` / `step`，`dashed` 时虚线 `[4, 4]`；仅一个有限点 → 4pt 圆点 + 2pt `surface` 描边环 |
| 参考线 | 1.25pt 描边，虚线 `[4, 3]`（`dashed: false` 为实线），默认绑定左轴除非 `axis: "right"`，颜色 `colorVar`（token/`#hex`/`rgb()`/`hsl()`）或 `tone-border-strong` |
| 十字线 | 悬停时：槽位中心竖直 1pt 虚线 `[3, 3]`（`tone-border-strong`），并在每条可见且值有限的折线上画 4pt `surface` 填充 + 2pt 系列色描边环圆点 |
| 网格线 | 有柱时在左轴刻度处画 1pt `tone-border-subtle` 水平线，否则取右轴刻度（`showGrid={false}` 关闭） |
| 轴标题 | 顶部偏移 1pt、12pt medium 500 `faint`：左标题在绘图区左半左对齐，右标题在绘图区右对齐（无折线时隐藏） |
| 刻度 | 12pt regular `faint`、等宽数字，`formatDefaultChartYTick`（ASCII 负号）或自定义格式化；左列结束于绘图区前 8pt，右列起始于绘图区后 8pt |
| 类目标签 | 12pt 居中 64pt 盒，底部偏移 22pt，按 `max(1, ceil(count / max(3, floor(plotW / 64))))` 稀疏（始终保留最后一个）；活动标签 `tone-ink` 字重 600 |
| 参考线标签 | 12pt medium 500，位于参考线上方 17pt：左对齐 `padLeft + 4`（宽 plotW − 8）或右对齐铺在绘图区上（宽 plotW − 2）；颜色 `colorVar` 或 `muted` |
| 图例（图上，`showLegend`） | 横向、可换行、`gap: 12`，项 `gap: 6`、内距 6×2pt、`radii.sm`；柱色点 8×8 r2，折线标记 12×2 r1，标签 `text.sm` medium `secondary`；隐藏项透明度 0.42；悬停 `surface-hover`、聚焦环 |
| Tooltip | 176pt 宽玻璃浮层（`left` 由 `chartTooltipMetrics` 计算、`top: 10`、`maxHeight: height − 16`），内距 10pt，1pt `tone-border`，`radii.md`，标签下距 6pt（`text.sm` medium `muted`），行 `space-between` 带 6pt 柱色点 / 圆形折线点，名称 `secondary`，数值 `semibold tone-ink` 等宽；`pointerEvents: none` |
| 实时区域 | 绝对 1×1 隐藏 Text，`accessibilityLiveRegion="polite"`，承载读数 |
| 空状态 | 全宽 `height` 盒、`radii.lg`、1pt `tone-border`、`subtle` 填充、`role="image"` 且标签为 `ariaLabel ?? "Dual-axis combination chart"`，`text.sm` `muted` 文本 `emptyLabel ?? "No data"` / `"暂无数据"` |

## 刻度、颜色与读数

- **左轴（柱）**：有限柱值（或按类目的正/负堆叠总和）加上未绑定右轴的参考线；`includeZero` 强制含零，正域仅按最大值、负域下方 8% 留白、正最大值上方 10% 留白，然后 `niceChartScale(..., 4)`。空数据 → `[0, 100]`。
- **右轴（折线）**：有限折线值加上 `axis: "right"` 参考线；`includeZero = false`，非零时下方 8% / 上方 10% 留白，空数据 → `[0, 100]`。
- **系列颜色**：柱从索引 0 循环 `tone-chart-1..8`；第 `n` 条折线使用 `barCount + n`，其中索引 1 偏移为 3（`chart-4`）；`colorVar` 经 `resolveChartColor` 覆盖（token 名、`var(--token)`、`#hex`、`rgb()`/`hsl()`）。
- **读数 / tooltip**：先柱后折线，柱用 `leftValueFormatter`（默认分组数字）、折线用 `rightValueFormatter`；格式 `"<label>: <name> <value>, …"`；tooltip 行带 `-tooltip-row-<id>` / `-tooltip-value-<id>`。

## 交互、键盘与无障碍

- **指针**：在绘图区移动时按本地 X 解析槽位（绘图区边缘外 ±12pt 容差并钳制到首/末槽），更新悬停并在离开时清除；按下（pointer down + press）选中该槽位并以 `{ index, label, values }`（包含该索引处所有可见柱与折线的值）触发 `onPointClick`。
- **键盘**（绘图叠加层）：无悬停时聚焦选中槽位 0；ArrowLeft / ArrowRight 步进并钳制，Home → 首，End → 末，Escape 清除悬停（`null`；从 `null` 按 Left 取最后一个槽位）；Enter / Space 恰好触发一次 `onPointClick`（键盘激活的 `clickCount === 0`，press 处理器会忽略）；忽略 IME 组合态按键。
- **同步**：带 `syncId` 位于 `ToneChartSyncProvider` 内时，悬停读写共享通道（同步激活时 `accessibilityState.selected`）；无 provider 或 id 时使用本地悬停状态。
- **图例**：可聚焦 `role="button"` 项并带 `accessibilityState.pressed`；切换隐藏/显示系列，且始终保留至少一个可见系列；隐藏的柱/折线不再参与刻度、刻度线、绘制与 tooltip 行。
- **无障碍**：绘图叠加层为可聚焦 `role="image"`，`ariaLabel` 与 `accessibilityDescription`（等于实时读数）；实时区域为礼貌模式；Canvas 对无障碍隐藏。

## API —— `ToneComboChart`

| Prop | 类型 | 说明 |
|---|---|---|
| `labels` | `string[]` | 类目标签（每个标签一个槽位） |
| `barSeries` | `ToneBarSeries[]` | `{ id, label, data, colorVar? }`，绑定左轴 |
| `lineSeries` | `ToneChartSeries[]` | `{ id, label, data, colorVar?, dashed? }`，绑定右轴 |
| `height` | `number = 240` | 图表高度（pt） |
| `leftAxisLabel` / `rightAxisLabel` | `string` | 轴标题（顶部内边距升至 22pt；无折线时隐藏右标题） |
| `leftTickFormatter` / `rightTickFormatter` | `(v:number)=>string` | 刻度文本（默认 `formatDefaultChartYTick`） |
| `leftValueFormatter` / `rightValueFormatter` | `(v:number)=>string` | tooltip/读数值（默认分组数字） |
| `stackedBars` | `boolean = false` | 按类目累积堆叠柱 |
| `curve` | `"smooth" \| "linear" \| "step" = "smooth"` | 折线插值 |
| `barRadius` | `number = 4` | 柱圆角（钳制到柱宽一半；堆叠内段固定 1.5pt） |
| `showGrid` | `boolean = true` | 水平网格线 |
| `showLegend` | `boolean = true` | 图上可切换图例 |
| `syncId` | `string` | `ToneChartSyncProvider` 的共享通道 id |
| `referenceLines` | `ToneComboReferenceLine[]` | `{ value, label?, colorVar?, dashed?, axis?: "left" \| "right" }` |
| `onPointClick` | `(payload: ToneChartPointClickPayload) => void` | 指针点击 / Enter / Space 激活（`{ index, label, values }`） |
| `ariaLabel` | `string` | 无障碍名称（默认 `"Dual-axis combination chart"`） |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案 locale（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-plot-wrap`、`-plot`、`-canvas`、`-live`、`-live-text`、`-tooltip`、`-tooltip-label`、`-tooltip-row-<id>`、`-tooltip-value-<id>`、`-legend`、`-legend-<id>`、`-legend-marker-<id>`、`-axis-left`、`-axis-right`、`-ltick-<n>`、`-rtick-<n>`、`-category-<n>`、`-ref-label-<n>`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

NSH 差异：静态柱与折线（无弹簧生长、路径描画动画与错峰动画；柱透明度为静态），tooltip 无进出场动效，指针仅在类目轴上解析。`data-tone-*` / 任意 HTML 透传不适用。

## Look 导出与纯函数

`packages/tone/src/looks/combo-chart.ts`（同时从 `nsh-tone/charts` 导出）：

- 类型：`ToneComboReferenceLine`、`ComboAxisScale`、`ComboColoredBar`、`ComboColoredLine`、`ComboChartLayoutInput`、`ComboChartLayout`、`ComboBarRect`、`ComboChartPalette`、`ComboChartDrawState`、`ComboLegendItem`、`ComboChartLookOptions`。
- 常量：`COMBO_CHART_DEFAULT_HEIGHT = 240`、`COMBO_CHART_DEFAULT_WIDTH = 480`、`COMBO_CHART_PAD_TOP = 14`、`COMBO_CHART_PAD_TOP_AXIS_LABEL = 22`、`COMBO_CHART_PAD_BOTTOM = 28`、`COMBO_CHART_PAD_LEFT = 48`、`COMBO_CHART_PAD_RIGHT = 16`、`COMBO_CHART_PAD_RIGHT_AXIS = 48`、`COMBO_CHART_MIN_PLOT = 80`、`COMBO_CHART_AXIS_LABEL_Y = 1`、`COMBO_CHART_TICK_TOP_OFFSET = 8`、`COMBO_CHART_CATEGORY_BOTTOM_OFFSET = 22`、`COMBO_CHART_CATEGORY_WIDTH = 64`、`COMBO_CHART_LABEL_MIN_GAP = 64`、`COMBO_CHART_BAR_GAP = 3`、`COMBO_CHART_STACK_MIN_BAR = 8`、`COMBO_CHART_STACK_MAX_BAR = 40`、`COMBO_CHART_STACK_SLOT_RATIO = 0.56`、`COMBO_CHART_GROUP_MIN_BAR = 4`、`COMBO_CHART_GROUP_MAX_BAR = 28`、`COMBO_CHART_GROUP_SLOT_INSET = 12`、`COMBO_CHART_GROUP_SLOT_RATIO = 0.2`、`COMBO_CHART_BAR_OPACITY = 0.88`、`COMBO_CHART_STACK_BAR_OPACITY = 0.9`、`COMBO_CHART_BAR_DIM_OPACITY = 0.42`、`COMBO_CHART_LINE_WIDTH = 2`、`COMBO_CHART_LINE_DASH = [4, 4]`、`COMBO_CHART_POINT_RADIUS = 4`、`COMBO_CHART_POINT_STROKE = 2`、`COMBO_CHART_REF_LINE_WIDTH = 1.25`、`COMBO_CHART_REF_DASH = [4, 3]`、`COMBO_CHART_REF_LABEL_TOP_OFFSET = 17`、`COMBO_CHART_CROSSHAIR_DASH = [3, 3]`、`COMBO_CHART_HOVER_HIGHLIGHT_RADIUS = 6`、`COMBO_CHART_TICK_FONT_SIZE = 12`、`COMBO_CHART_AXIS_LABEL_FONT_SIZE = 12`、`COMBO_CHART_TIP_WIDTH = 176`、`COMBO_CHART_TIP_PADDING = 10`、`COMBO_CHART_TIP_LABEL_MARGIN = 6`、`COMBO_CHART_HOVER_TOLERANCE = 12`、`COMBO_CHART_BAR_MIN_HEIGHT = 2`、`COMBO_CHART_STACK_MIN_HEIGHT = 1.5`、`COMBO_CHART_LEGEND_GAP = 12`、`COMBO_CHART_LEGEND_ITEM_GAP = 6`、`COMBO_CHART_LEGEND_DOT_SIZE = 8`、`COMBO_CHART_LEGEND_LINE_WIDTH = 2`、`COMBO_CHART_LEGEND_LINE_END = 12`、`COMBO_CHART_TOOLTIP_DOT_SIZE = 6`、`COMBO_CHART_HIDDEN_OPACITY = 0.42`。
- 纯函数：`computeComboAxisScale`、`comboLineColorIndex`、`resolveComboSeries`、`computeComboChartLayout`、`comboLeftY`、`comboRightY`、`comboSlotStart`、`comboSlotCenterX`、`comboGroupStart`、`resolveComboHoverSlot`、`comboBarRects`、`comboLinePoints`、`buildComboReadout`、`comboChartPalette`、`drawComboChart`、`comboChartLook(options)`。
