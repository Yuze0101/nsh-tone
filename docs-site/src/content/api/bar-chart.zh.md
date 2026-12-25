---
title: 柱状图
description: ToneBarChart —— Tone UI 的柱状图适配到 NSH：NSH `Canvas` 绘制阈值带、值轴网格线（横向或纵向）、跨正负值域的强零线、悬停槽高亮、圆角分组/堆叠柱（非悬停槽 42% 变暗）、100% 堆叠归一化与百分比药丸、参考线；原生 `Text`/`View` 叠加层提供值刻度（ASCII 负号 / 紧凑 / %）、类别标签（横向行超过 10 字符截断为 9 字符 + 省略号）、带/参考线标签、直接数值标签、堆叠合计、可切换图例、玻璃浮层提示（堆叠合计行）与礼貌实时区域；支持纵向/横向、`ToneChartSyncProvider` 同步、指针悬停/点击与 Arrow/Home/End/Escape/Enter/Space 键盘操作。
order: 120
group: core
---

# 柱状图

`ToneBarChart` 是 Tone 的**柱状图**：每个类别标签一个槽位，每个序列一根柱（并排分组或累计堆叠），支持纵向柱或横向行（`orientation="horizontal"`）、可选 100% `normalized` 归一化堆叠、直接数值标签（`showValues`）、网格后方阈值带、柱上参考线，以及按 `syncId` 的跨图悬停同步。悬停、键盘步进或轻点类别时，浮层提示显示各可见序列的原始数值（堆叠且可见序列多于一个时追加合计行），并以 `{ index, label, values }` 触发 `onPointClick`。

Tone 用 SVG + d3 + `motion/react` 渲染柱状图；NSH 没有 SVG 元素，因此 `looks/bar-chart.ts` 计算布局、值域、堆叠段、标签几何与 Canvas 绘制，`ui/bar-chart.tsx` 在 NSH `Canvas` 上用原生 `Text`/`View` 叠加（桶位 data/—）。它复用 `looks/chart.ts` 共享基础（柱状图值域规则、ASCII 负号刻度、纵向键步进、提示度量）与 `ui/chart-sync.tsx`。从 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel 导出。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根容器 | `width: 100%`，纵向排列，`gap: 12`；可选 `style` 最后合并 |
| 图表盒 | 高度 `height`（纵向默认 224；横向默认 `max(180, rows × 40 + 40)`，显式高度优先）；绘图包裹层 `position: relative`、宽度 100% |
| 内边距 | 上 16、下 26、右 16、左 48（横向 76）；绘图区 `max(80, width − 64 / 92)` × `max(80, height − 42)` |
| 值轴 | 纵向为 Y（下 → 上）；横向为 X（左 → 右）。柱状图值域规则：最大值仅取正值、负值底部加 8%、正值顶部加 10%，纳入参考线与阈值带边界，再做 4 步 nice 取整；无有限数据时为 `[0, 100]`；normalized 固定 `[0, 100]`，刻度 `0/25/50/75/100` |
| 值刻度 | 12pt `tabular-nums` `faint`；纵向在左侧 40pt 栏右对齐，横向在绘图区下方居中；文本来自 `tickFormatter`，否则 normalized 为 `"N%"`，否则默认刻度且使用 **ASCII** 负号（`-40`、`-2K`）；≥ 1000 紧凑为 `K/M/B/T` |
| 类别标签 | 纵向：每个槽位下方居中，按 64pt 间距抽稀（至少 3 个槽位，末位始终显示）；横向：每行在 64pt 标签栏右侧对齐（盒宽 `padLeft − 8`），超过 10 字符截断为 9 字符 + `…`。12pt 等宽 `faint`；悬停类别变为 `tone-ink` 600 |
| 槽位与柱 | `slotSize = plotWidth / labels`（纵向）或 `plotHeight / labels`（横向）；分组柱默认圆角 4pt、序列间距 3pt，宽度 `max(4, min(34, (slot − min(12, slot×0.18)×2 − gap×(series−1)) / series))`；堆叠柱为槽位 62% 的单柱并限制在 8–44pt；柱组在槽内居中 |
| 序列配色 | 循环 `tone-chart-1..8`（或 `colorVar`：token 名、`var(--token)`、`#hex`/`rgb()`） |
| 堆叠柱 | 正值叠加于 0 上方、负值叠加于 0 下方；内部段与负值段圆角 1.5pt，最后一个正值段取 `min(barRadius, barSize/2)`；normalized 段为 `max(0, value) / 正值合计 × 100`，零/负值段跳过 |
| 悬停高亮 | 6pt 圆角 `hover` 填充，覆盖悬停槽内缩 2pt（宽/高 `slot − 4`）；其它槽柱体 42% 透明度变暗；绘制在网格之后、柱体之前 |
| 变暗与几何 | 柱体逐标签绘制：分组柱位于 `groupStart + seriesIndex × (barSize + gap)`，堆叠段位于累计值之间；非有限值跳过；非堆叠零值柱仍渲染 2pt（`max(2, |end − zero|)`），堆叠段至少 1.5pt |
| 网格与零线 | 每刻度 1pt `tone-border-subtle`（纵向为水平线，横向为垂直线；`showGrid={false}` 隐藏）；值域跨越正负时 0 线切换为 `tone-border-strong` |
| 阈值带 | 网格后方：`tone-warning`（或 `colorVar`）9% 覆盖另一轴全长；12pt/500 标签取带色位于带右上角（纵向：右边缘；横向：竖向带右边缘） |
| 参考线 | 柱体上方：1.25pt `tone-border-strong` `[4, 3]` 虚线（`dashed: false` 实线），纵向图表为水平线、横向图表为垂直线；12pt/500 弱化标签纵向在线右上方右对齐，横向在线右侧顶部左对齐 |
| 直接数值标签 | `showValues`：分组柱 → `valueFormatter(value)` 12pt/500 `secondary`，纵向正柱上方 4pt / 负柱下方 11pt 居中，横向正柱右侧 5pt / 负柱左侧；堆叠（非 normalized）→ `valueFormatter(posAcc)` 位于正堆叠上方/右侧（仅 `posAcc > 0`）；normalized → 36×18pt、4pt 圆角药丸（Canvas 上 `surface` 86% 不透明）内 `Math.round(plotVal)%` 12pt/600 ink，仅当段高 ≥ 24pt（纵向）/ 段宽 ≥ 40pt（横向）且柱厚 ≥ 20pt 时显示 |
| 提示浮层 | 玻璃浮层（`glassSurfaceLook("floating")`）、1pt `tone-border`、`radii.md`、内边距 10pt、纵向间距 4pt；宽度 `min(168, max(120, width − 16))`；纵向：距顶 10pt，槽中心位于前 62% 时放右侧否则左侧，距边缘 8pt 夹取；横向：顶部跟随行 `clamp(8, height − 88, padTop + row × slot)`，左侧锚定绘图区 55%；13pt 标签，行含 6pt 圆点 + 13pt `secondary` 名称与 13pt/600 等宽墨色数值，堆叠合计行上方细线（`合计` / `Total`；原始合计，normalized 时仅累计正值）；`pointerEvents: none` |
| 空状态 | 解析后的高度；居中 `radii.lg`（16）盒、1pt `tone-border`、`subtle` 填充、13pt `muted` 文本：`emptyLabel` ?? `"No data"` / `"暂无数据"` |
| 焦点 | 绘图区内的命中层使用标准双环焦点光晕，`radii.sm`；设置 `onPointClick` 时 `cursor: pointer` |

## 绘制与序列

- **画布顺序**：阈值带 → 网格/零线 → 悬停槽高亮 → 柱体（分组或堆叠，按悬停变暗）→ normalized 百分比药丸（仅 `showValues`）→ 参考线。文本叠加层（刻度、类别、带/参考线标签、直接数值标签/药丸、提示）位于 Canvas 之上，为原生节点。
- **分组与堆叠**：分组槽居中排布序列（`barSize × series + 3 × (series − 1)`）；堆叠槽绘制由累计段组成的单柱。图例隐藏序列会将其从值域、堆叠、合计与绘制中移除；最后一个可见序列不可隐藏。
- **归一化堆叠**：值域固定 0–100，刻度 25%（`0%`、`25%`、`50%`、`75%`、`100%`）；提示行与读屏文本保留原始数值，合计行累计原始正值（与 Tone 一致）。
- **堆叠负值**：负值段在 0 下方累计；直接堆叠标签显示正值累计（`posAcc`），`posAcc` 为 0 时不显示。

## 交互、键盘与无障碍

- **指针**：`onMouseMove` 按局部 X（纵向）或局部 Y（横向）以槽宽（`slot = plotSize / labels`）解析类别槽，超出两端 ±12pt 内仍可命中并夹取到首/末类别；移出清除悬停。按下（`clickCount > 0`）解析槽位并激活，以 `{ index, label, values }` 触发 `onPointClick`，其中 `values` 为该索引处可见序列的原始数值。
- **键盘**（绘图层可聚焦）：聚焦选中索引 0；`ArrowRight` / `ArrowDown` 前进，`ArrowLeft` / `ArrowUp` 后退（从空状态起：前进 → 0，后退 → 末位），`Home` / `End` 跳到两端，`Escape` 清除，`Enter` / `Space` 激活悬停类别。指针按下标志阻止轻点聚焦跳到索引 0；键盘激活在 key-down 处理并忽略 `clickCount === 0` 的点击，避免重复触发。
- **图例**：点击项切换显隐（`accessibilityState.pressed`）；始终保留至少一个可见序列。
- **无障碍**：绘图层为 `role="image"`，`accessibilityLabel` 为 `ariaLabel`（默认 `"Bar chart"`），`accessibilityDescription` 同步实时读屏文本（`"<标签>: <序列> <数值>, …"`）；视觉隐藏的 1×1 `accessibilityLiveRegion="polite"` 视图（`${testID}-live`）承载相同读屏文本。图例项为 `role="button"` 开关。刻度、类别、带/参考线标签与数值标签均为真实 `Text` 节点；画布对辅助技术隐藏。
- **提示与读屏文本**：显示类别标签、每个有值的可见序列（由 `valueFormatter` 格式化，默认千分位、U+2212 负号），以及 `stacked` 或 `normalized` 且可见序列多于一个时的合计行。

## 多图同步 —— `ToneChartSyncProvider`

与折线面积图相同的 Provider：`ToneChartSyncProvider` 内共享 `syncId` 的图表渲染相同的活动类别（悬停高亮、提示、读屏文本）。支持非受控 `defaultActiveIndex` 与受控 `activeIndex` / `onActiveIndexChange(index, label, syncId)`，以及 NSH 响应式 Hook `useToneChartSync(syncId?)`。没有 `syncId`（或不在 Provider 内）的图表保持本地悬停。

## API —— `ToneBarChart`

| 属性 | 类型 | 说明 |
|---|---|---|
| `labels` | `string[]` | 类别标签，每个一项槽位 |
| `series` | `ToneBarSeries[]` | `{ id, label, data, colorVar? }` |
| `height` | `number` | 纵向默认 224；横向 `max(180, labels × 40 + 40)` |
| `orientation` | `"vertical" \| "horizontal"` | 默认 `"vertical"` |
| `valueFormatter` | `(v:number)=>string` | 提示、直接标签与读屏数值；默认 `defaultChartValueFormatter` |
| `tickFormatter` | `(v:number)=>string` | 值刻度标签；默认 normalized `%` 或 `formatDefaultChartYTick(v, span, true)` |
| `ariaLabel` | `string = "Bar chart"` | 绘图区/空状态的无障碍名称 |
| `showGrid` | `boolean = true` | 网格线（关闭时跨零值域仍显示零线） |
| `showLegend` | `boolean = true` | 可切换图例行 |
| `barRadius` | `number = 4` | 柱圆角（限制在柱厚一半内） |
| `stacked` | `boolean = false` | 累计堆叠柱 |
| `normalized` | `boolean = false` | 100% 归一化堆叠（隐含堆叠；0–100% 轴；合计行累计原始正值） |
| `showValues` | `boolean = false` | 直接数值标签、堆叠合计或 normalized 百分比药丸 |
| `syncId` | `string` | `ToneChartSyncProvider` 内的共享通道 |
| `referenceLines` | `ToneChartReferenceLine[]` | `{ value, label?, colorVar?, dashed? }` |
| `thresholdBands` | `ToneChartThresholdBand[]` | `{ from, to, label?, colorVar? }` |
| `onPointClick` | `(payload: ToneChartPointClickPayload)=>void` | 点击/轻点或 Enter/Space；payload 为 `{ index, label, values }` |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案语言（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子节点使用 `-plot`、`-canvas`、`-plot-wrap`、`-legend`、`-tick-N`、`-category-N`、`-band-label-N`、`-ref-label-N`、`-value-<c>-<series>`、`-pill-<c>-<series>`、`-total-<c>`、`-tooltip`、`-tooltip-label`、`-tooltip-row-<id>`、`-tooltip-value-<id>`、`-tooltip-total`、`-tooltip-total-value`、`-live`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

## look 导出与纯函数

`packages/tone/src/looks/bar-chart.ts`（同时经 `nsh-tone/charts` 导出）：

- 类型：`ToneBarSeries`、`ToneBarOrientation`、`BarChartColoredSeries`、`BarChartStackSegment`、`BarChartStackLabel`、`BarChartLayout`、`BarChartLayoutInput`、`BarChartPalette`、`BarChartDrawState`、`BarChartValueItem`、`BarChartLookOptions`。
- 常量：`BAR_CHART_DEFAULT_HEIGHT = 224`、`BAR_CHART_HORIZONTAL_MIN_HEIGHT = 180`、`BAR_CHART_HORIZONTAL_ROW_HEIGHT = 40`、`BAR_CHART_PAD_TOP = 16`、`BAR_CHART_PAD_BOTTOM = 26`、`BAR_CHART_PAD_LEFT = 48`、`BAR_CHART_HORIZONTAL_PAD_LEFT = 76`、`BAR_CHART_PAD_RIGHT = 16`、`BAR_CHART_LABEL_MIN_GAP = 64`、`BAR_CHART_DEFAULT_RADIUS = 4`、`BAR_CHART_BAR_GAP = 3`、`BAR_CHART_MIN_BAR = 4`、`BAR_CHART_MAX_BAR = 34`、`BAR_CHART_STACK_MIN_BAR = 8`、`BAR_CHART_STACK_MAX_BAR = 44`、`BAR_CHART_STACK_SLOT_RATIO = 0.62`、`BAR_CHART_DIM_OPACITY = 0.42`、`BAR_CHART_TIP_WIDTH = 168`、`BAR_CHART_NORMALIZED_TICKS`、`BAR_CHART_PILL_WIDTH = 36`、`BAR_CHART_PILL_HEIGHT = 18`、`BAR_CHART_PILL_ALPHA = 0.86`、`BAR_CHART_TICK_FONT_SIZE = 12`、`BAR_CHART_MAX_HORIZONTAL_LABEL = 10`、`BAR_CHART_HIGHLIGHT_RADIUS = 6`。
- 纯函数：`resolveBarChartHeight`、`computeBarStackLabels`、`computeBarTotal`、`computeBarChartLayout`、`barChartValueToPos`、`barChartSlotStart`、`barChartGroupStart`、`resolveBarHoverSlot`、`barChartPalette`、`drawBarChart`（mock 上下文可测）、`barChartLook(options)`。

`packages/tone/src/looks/chart.ts` 新增柱状图支持：`computeChartDomain({ bar: true })`（仅正值最大值、负值 8% 留白）、`formatDefaultChartYTick(tick, span, asciiMinus)`、`nextChartHoverIndex(..., verticalKeys)` 支持 `ArrowDown`/`ArrowUp`，以及 `chartTooltipMetrics(..., tipWidth)`。

`packages/tone/src/ui/bar-chart.tsx`：`ToneBarChart(props)` + `ToneBarChartProps` 及再导出的图表类型（同时默认导出）。`ui/chart-sync.tsx` 提供 `ToneChartSyncProvider` / `useToneChartSync`。

## 测试与验证

- `tests/components/bar-chart.test.tsx` **7/7** 通过：基础（高度规则、堆叠/归一化段边界、负值堆叠、零值/短序列、合计、纵向/横向/归一化/负值布局、柱刻度 ASCII 负号与数值格式化 U+2212、ArrowDown/Up 键、槽位解析）；mock 画布绘制（阈值带、6 条网格线、悬停高亮内缩 2pt 圆角 6、8 根分组柱与非悬停槽 42% 变暗、横向带/网格/柱/参考线、归一化 6 段堆叠柱与 1.5/4 圆角 + 4 个 86% surface 药丸、自定义带色覆盖、负值值域零线使用强色）；渲染（430×224 纵向与 430×200 横向包裹层、48/76 边栏、刻度/类别/横向截断标签、带/参考线标签、堆叠合计 35/60/75、normalized 0–100% 刻度与药丸、负值 ASCII 刻度与 U+2212 标签、zh/en/自定义空状态盒、无障碍角色 + 图例 pressed）；指针/键盘（Tab 聚焦索引 0、Arrow 左右上下、Home/End、Escape、Enter/Space 单次激活、精确槽位点按、提示锚定 197/188 与横向 top 95/112 + left 夹取 254、堆叠合计 75 与 normalized 合计 100、横向点击 + 长标签 payload）；图例切换与最后可见保护；同步 Provider 非受控双向 + 受控 Pin 04 / Reset / 图内触发 03 与 05；暗色 token（subtle/border/faint/secondary、活动类别 ink 600）与关闭网格/自定义圆角渲染。
- 截图：`docs/screenshots/bar-chart/{light,dark}.png`（800×442，web 目标）展示 6 个月收入/成本分组柱、参考线、基线带、图例与可悬停柱；画廊新增 **Bar Chart 柱状图** 卡片（`gallery/src/demos/bar-chart.tsx`，宽 760），含 grouped/stacked/normalized 模式、横纵切换、直接标签、数值开关、空状态/重置与图例；重拍 `docs/screenshots/gallery/{light,dark}.png` 为 1100×23349；`gallery/App.test.tsx` 新增柱状图演示交互测试（模式循环、横向高度 280、数值开关、点击 May `$74k`/`$46k`、堆叠合计 `$120k`、归一化药丸 62%/38%、图例显隐、空状态 + 重置）。
- 审计与门禁：`node scripts/tone.mjs audit` 524 文件 · 24 规则 · 0 MUST / 0 SHOULD；`tests/look-guard.test.ts` 3/3；`tests/gallery.test.ts` 通过（含新组件截图条目 800×442）；关闭条目后 `node scripts/progress.mjs --check --strict` 通过（133/222）；全量 `node scripts/run-tests.ts` 21/21。

## 与 Tone 的差异

- **渲染**：Tone 用 SVG 矩形并带弹簧 scaleY/scaleX 入场、错峰延迟、动态变暗与 `motion/react`；NSH 用 `Canvas` 绘制圆角柱、高亮、药丸、网格与阈值带，所有文本用原生节点。柱体以最终几何直接呈现（无生长/错峰入场），悬停变暗（42%）为静态填充透明度，提示无入出场动效。
- **值域**：柱状图值域规则（仅正值最大值、负值 8% 留白）与 d3 `nice(4)` 阈值在纯函数中重写；normalized 刻度固定 0/25/50/75/100 且带 `%` 标签。
- **标签**：直接数值标签、堆叠合计、normalized 百分比标签（其药丸底绘于 Canvas）、类别标签与带/参考线标签均为由布局辅助定位的原生 `Text` 节点，便于测试检查并使用等宽数字；横向标签与 Tone 一样在 10 字符截断。
- **指针**：命中仅按类别轴（X 或 Y 槽位）解析——值轴不是命中目标；触控通过 `onPress` 激活类别，无单独的指针捕获拖动。
- **键盘**：与 Tone 柱状图键位一致（`ArrowRight`/`ArrowDown` 前进，`ArrowLeft`/`ArrowUp` 后退，`Home`、`End`、`Escape`、`Enter`/`Space`）；聚焦选中首个类别，指针聚焦不会跳到索引 0。
- **同步 Hook**：与折线图相同的 NSH 响应式访问器（`useToneChartSync`），`ToneChartSyncProvider` API 与通道语义一致。
- **文案与无障碍**：NSH 通过 `accessibilityLabel` / `role="image"` / `accessibilityState.pressed` / `accessibilityLiveRegion="polite"` 暴露语义，而非 DOM `aria-*`；实时区域为视觉隐藏的 1×1 视图（`${testID}-live`）；提示受 `maxHeight` 裁切且不内嵌滚动视图。
- **样式属性**：NSH 额外支持 `testID`、`class`/`className` 与 `style`；不透传任意 HTML 属性或 `data-tone-*` 属性。
