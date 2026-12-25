---
title: 折线面积图
description: ToneLineAreaChart —— Tone UI 的折线与面积图适配到 NSH：NSH `Canvas` 绘制阈值带、网格线（含强零线）、渐变面积填充、平滑单调 / 线性 / 阶梯曲线、虚线序列、参考线、单点标记与悬停准线/光晕/圆点，原生 `Text`/`View` 叠加层提供 Y 轴刻度与抽稀 X 轴标签、目标带/参考线标签、可切换图例、玻璃浮层提示（逐序列数值 + 堆叠合计行）与礼貌实时区域；`ToneChartSyncProvider` 按 `syncId` 跨图同步活动索引；`en`/`zh*` 内置文案，全部颜色来自 token（`tone-chart-1..8`）。
order: 119
group: core
---

# 折线面积图

`ToneLineAreaChart` 是 Tone 的**折线/面积图**：X 轴标签 + 一个或多个序列（首个序列 2pt 描边，其余 1.75pt；可选 `dashed` 虚线与 `area` 填充），默认平滑单调插值（`curve` 可强制 `"linear"` 或 `"step"`），可选累计 `stacked` 堆叠面积（正值叠加在 0 上方、负值叠加在 0 下方），网格后方的阈值带与序列上方的参考线，以及按 `syncId` 的跨图准线同步。悬停、键盘步进或点击数据点会显示浮层提示（各可见序列数值；堆叠且可见序列多于一个时追加合计行），并以可见序列的原始数值触发 `onPointClick`。

Tone 上游使用 SVG、d3 微模块（`d3-shape`、`d3-scale`、`d3-array`、`d3-delaunay`）与 `motion/react`。NSH 没有 SVG 元素，因此本实现在 `looks/chart.ts` + `looks/line-area-chart.ts` 中计算几何、nice 刻度、路径数据与绘制逻辑，在 `ui/line-area-chart.tsx` 中用 NSH `Canvas`（`Path2D` SVG 路径）绘制，并用原生 `Text`/`View` 叠加刻度、标签、图例、提示与实时区域（桶位 data/—）。`charts/index.ts`（`nsh-tone/charts`）现已导出本套件。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根容器 | `width: 100%`，纵向排列，`gap: 12`；可选 `style` 最后合并 |
| 图表盒 | 高度 `height`（默认 224）；绘图包裹层 `position: relative`、宽度 100% |
| 内边距 | 左 48、上 14、右 16、下 28；绘图区 `max(80, width − 64)` × `max(80, height − 42)` |
| Y 轴 | nice 线性值域（4 步）：非堆叠取序列数值，堆叠取每个标签的正/负累计和，并纳入参考线数值与阈值带边界；正值域顶部加 10%，负值域底部加 5%，再向外取整到 1/2/5/10 步长；无数据时为 `[0, 100]` |
| Y 刻度 | 12pt `tabular-nums`、`faint` 墨色，在左侧 40pt 栏中右对齐，垂直居中于网格线；标签由 `yTickFormatter` 或默认规则（按值域跨度取 3/2/1/0 位小数；≥ 1000 紧凑为 `K`/`M`/`B`/`T`；`0`；U+2212 负号）生成 |
| X 标签 | 每 72pt 绘图宽度保留一个标签（至少 3 个槽位，末位始终显示）；12pt 等宽数字 `faint`，首标签左对齐、末标签右对齐、其余居中；活动标签切换为 `tone-ink` 600 |
| 图例 | 可换行横排，12pt 间距；每项为 `role="button"` 开关，8pt 圆点 + 13pt/500 `secondary` 标签，内边距 6/2pt、`radii.sm`、悬停 `hover` 填充、隐藏时 42% 透明度 |
| 序列配色 | 循环 `tone-chart-1..8`（或 `colorVar`：token 名、`var(--token)`、`#hex`/`rgb()`）；顺序色板 `tone-chart-seq-1..5` 以 `CHART_SEQ_VARS` 导出 |
| 描边 | 首个序列 2pt、其余 1.75pt，圆头圆角；`dashed` → `[4, 4]`；单点 → 4pt 标记（序列色填充 + 2pt `surface` 环） |
| 面积填充 | 序列色垂直渐变：基线 `0.14 → 0`；堆叠 `0.24 → 0.04`；堆叠时默认显示面积（`area: false` 关闭），非堆叠仅在 `area: true` 时显示 |
| 阈值带 | 位于网格后方：`tone-warning`（或 `colorVar`）9% 的 `fillRect`，右上角 12pt/500 标签取带色 |
| 网格与零线 | 每刻度 1pt 水平线，`tone-border-subtle`（`showGrid={false}` 时隐藏）；值域跨越正负时 0 线切换为 `tone-border-strong` |
| 参考线 | 绘制在序列上方：1.25pt `tone-border-strong` 虚线 `[4, 3]`（`dashed: false` 为实线），12pt/500 弱化标签在线上方右对齐 4pt |
| 悬停准线 | 贯穿绘图区的 1pt 竖向 `[3, 3]` 线（`tone-border-strong`）；每个可见序列在数值处（堆叠时为堆叠顶）绘制光晕（`r 8.5`，序列色 14%）与圆点（`r 4.25`，`surface` 填充，序列色 2pt 描边） |
| 提示浮层 | 玻璃浮层（`glassSurfaceLook("floating")`）、1pt `tone-border`、`radii.md`、内边距 10pt、纵向间距 4pt；宽度 `min(164, max(120, width − 16))`；距顶 10pt；准线位于绘图区前 62% 时放右侧，否则左侧，距边缘 8pt 夹取；13pt `muted` 标签；行含 6pt 圆点、13pt `secondary` 名称与 13pt/600 等宽墨色数值；堆叠合计行上方有 `border-subtle` 细线（`muted` 合计文字 + 13pt/600 墨色数值）；`pointerEvents: none` |
| 空状态 | 高度 `height`、居中、`radii.lg`（16）、1pt `tone-border`、`subtle` 填充、13pt `muted` 文本：`emptyLabel` ?? `"No data"` / `"暂无数据"` |
| 焦点 | 绘图命中层使用标准双环焦点光晕（`focusRing()`），圆角 `radii.sm`；设置 `onPointClick` 时 `cursor: pointer` |

## 绘制与序列

- **曲线模式**：`smooth` 使用 Tone 的单调三次插值（Fritsch–Carlson，移植自 d3-shape `curveMonotoneX`：两点退化为直线，三点及以上发射三次贝塞尔曲线，端点使用单侧切线）；`linear` 发射 `L`；`step` 发射阶梯后置线段（先水平到下一个 X，再垂直）。非有限值会断开为多个 `M` 子路径——不会把 `NaN` 画到画布。
- **堆叠**：每个标签的正值向上累计、负值向下累计；堆叠面积路径先正向走顶曲线，再以相同插值反向走底曲线，最后闭合回首个底点。
- **画布顺序**：阈值带 → 网格/零线 → 逐序列渐变面积 → 曲线（或单点标记）→ 参考线 → 悬停准线、光晕与圆点。面积用 `Path2D` 渐变填充；曲线用 `Path2D` 描边并在之后重置虚线状态。
- **单点**：只有一个标签/数据点时位于绘图区中心，绘制 4pt 带环标记，仍支持悬停/准线/点击（索引 0）。
- **隐藏序列**：图例切换会把序列从值域、堆叠、绘制、提示与读屏文本中移除；最后一个可见序列不可隐藏。

## 交互、键盘与无障碍

- **指针**：绘图层的 `onMouseMove` 按局部 X 解析最近标签索引（超出左右边缘 12pt 内仍可命中）；移出清除悬停。按下（`clickCount > 0`）按准确落点解析并激活：悬停移动到该索引，并以 `{ index, label, values }` 触发 `onPointClick`，其中 `values` 为该索引处存在数值的可见序列原始值。
- **键盘**（绘图层可聚焦）：聚焦选中索引 0；`ArrowRight`/`ArrowLeft` 步进（从空状态起：Right → 0，Left → 末位），`Home`/`End` 跳到两端，`Escape` 清除，`Enter`/`Space` 激活悬停点。指针按下不会把焦点重置到 0（按下标志保护聚焦处理）；键盘激活在 key-down 处理，并忽略 `clickCount === 0` 的点击，避免重复触发。
- **图例**：点击项切换显隐（`accessibilityState.pressed`）；始终保留至少一个可见序列。
- **无障碍**：绘图层为 `role="image"`，`accessibilityLabel` 为 `ariaLabel`（默认 `"Line and area chart"`），`accessibilityDescription` 携带实时读屏文本（`"<标签>: <序列> <数值>, …"`）；视觉隐藏的 1×1 `accessibilityLiveRegion="polite"` 视图（`${testID}-live`）同步读屏文本。图例项为 `role="button"` 开关，名称即序列标签。坐标轴/阈值带/参考线标签均为真实 `Text` 节点；画布对辅助技术隐藏。
- **提示与读屏文本**：显示标签、每个有值的可见序列（经 `valueFormatter` 格式化，默认千分位、最多 3 位小数），以及 `stacked` 且可见序列多于一个时的合计行（zh 为 `合计`，en 为 `Total`）。

## 多图同步 —— `ToneChartSyncProvider`

用 `ToneChartSyncProvider` 包裹图表并为它们设置相同的 `syncId`：悬停、键盘步进或点击任一图表都会更新共享通道，同一通道的所有图表渲染相同的活动索引（准线、提示与读屏文本）。没有 `syncId` 的图表忽略 Provider，保持本地悬停。

- 非受控：`defaultActiveIndex` 初始化默认通道（`__tone_chart_default__`）。
- 受控：传入 `activeIndex`（可为 `null`），它会覆盖所有图表的通道读取；`onActiveIndexChange(index, label, syncId)` 报告变化（默认通道的 `syncId` 为 `undefined`）。
- `useToneChartSync(syncId?)` 返回 `{ activeIndex(), activeLabel(), setActiveIndex(index, label?), isSynced }` —— 因为 NSH 组件只渲染一次，所以以响应式访问器暴露。Provider 外为空操作且 `isSynced: false`。
- 图表必须同时具有 `syncId` 与 Provider 才参与同步（与 Tone 一致）。

## API —— `ToneLineAreaChart`

| 属性 | 类型 | 说明 |
|---|---|---|
| `labels` | `string[]` | X 轴标签，与数据索引一一对应 |
| `series` | `ToneChartSeries[]` | `{ id, label, data, colorVar?, area?, dashed? }`；首序列 2pt、其余 1.75pt |
| `height` | `number = 224` | 图表高度（点） |
| `valueFormatter` | `(v:number)=>string` | 提示/读屏数值格式；默认 `defaultChartValueFormatter` |
| `yTickFormatter` | `(v:number)=>string` | Y 刻度标签；默认 `formatDefaultChartYTick(tick, span)` |
| `ariaLabel` | `string = "Line and area chart"` | 绘图区/空状态的无障碍名称 |
| `showGrid` | `boolean = true` | 水平网格线（关闭时跨零值域仍显示零线） |
| `showLegend` | `boolean = true` | 可切换图例行 |
| `smooth` | `boolean = true` | 未设置 `curve` 时启用平滑单调曲线 |
| `curve` | `"smooth" \| "linear" \| "step"` | 覆盖 `smooth` |
| `stacked` | `boolean = false` | 累计堆叠面积/折线 + 提示合计行 |
| `syncId` | `string` | `ToneChartSyncProvider` 内的共享通道 |
| `referenceLines` | `ToneChartReferenceLine[]` | `{ value, label?, colorVar?, dashed? }` |
| `thresholdBands` | `ToneChartThresholdBand[]` | `{ from, to, label?, colorVar? }` |
| `onPointClick` | `(payload: ToneChartPointClickPayload)=>void` | 点击/轻点或 Enter/Space；payload 为 `{ index, label, values }` |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案语言（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子节点使用 `-plot`、`-canvas`、`-plot-wrap`、`-legend`、`-tick-N`、`-x-N`、`-band-label-N`、`-ref-label-N`、`-tooltip`、`-tooltip-label`、`-tooltip-row-<id>`、`-tooltip-value-<id>`、`-tooltip-total`、`-tooltip-total-value`、`-live`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

`ToneChartSyncProvider` 属性：`children`、`defaultActiveIndex?`、`activeIndex?`、`onActiveIndexChange?(index, label?, syncId?)`。

## look 导出与纯函数

`packages/tone/src/looks/chart.ts`（共享基础，同时经 `nsh-tone/charts` 导出）：

- 类型：`ToneChartCurve`、`ToneChartReferenceLine`、`ToneChartThresholdBand`、`ToneChartPointClickPayload`、`ToneChartSeries`、`ToneChartSyncState`、`ToneChartCopy`、`ChartNiceScale`、`ChartDomainInput`、`ChartDomain`、`ChartStackBounds`、`ChartPoint`、`ChartTooltipMetrics`。
- 常量：`CHART_COLOR_VARS`、`CHART_SEQ_VARS`、`CHART_DEFAULT_HEIGHT = 224`、`CHART_PAD_LEFT = 48`、`CHART_PAD_TOP = 14`、`CHART_PAD_RIGHT = 16`、`CHART_PAD_BOTTOM = 28`、`CHART_MIN_PLOT = 80`、`CHART_TIP_WIDTH = 164`、`CHART_TIP_MIN_WIDTH = 120`、`CHART_TIP_TOP = 10`、`CHART_TIP_MARGIN = 8`、`CHART_LABEL_MIN_GAP = 72`、`CHART_AREA_ALPHA = 0.14`、`CHART_STACKED_AREA_ALPHA = 0.24`、`CHART_STACKED_AREA_BOTTOM_ALPHA = 0.04`、`CHART_BAND_ALPHA = 0.09`、`CHART_HOVER_HALO_RADIUS = 8.5`、`CHART_HOVER_HALO_ALPHA = 0.14`、`CHART_HOVER_DOT_RADIUS = 4.25`、`CHART_SINGLE_POINT_RADIUS = 4`、`CHART_TIP_OFFSET = 12`、`CHART_TIP_SIDE_RATIO = 0.62` 及图例常量。
- 纯函数：`resolveChartCopy`、`defaultChartValueFormatter`、`formatDefaultChartYTick`、`resolveChartCurve`、`resolveChartColor`、`resolveChartLineColor`、`resolveChartBandColor`、`chartExtent`、`chartTickStep`、`niceChartScale`、`computeChartDomain`、`computeChartStackBounds`、`chartFiniteRuns`、`buildChartCurvePath`、`buildChartBaselineAreaPath`、`buildChartStackAreaPath`、`resolveChartHoverIndex`、`nextChartHoverIndex`、`toggleChartSeriesVisibility`、`visibleChartSeries`、`buildChartPointClickPayload`、`buildChartReadout`、`clampChartTipLeft`、`chartTooltipMetrics`、`chartLabelStep`、`chartXLabelVisible`、`chartXLabelAlign`。

`packages/tone/src/looks/line-area-chart.ts`：

- 类型：`LineAreaChartLayout`、`LineAreaChartLayoutInput`、`LineAreaChartPalette`、`LineAreaChartDrawState`、`LineAreaChartColoredSeries`、`LineAreaChartLookOptions`。
- 常量：`LINE_AREA_CHART_TICK_FONT_SIZE = 12`、`LINE_AREA_CHART_LABEL_WIDTH = 64`、`LINE_AREA_CHART_TIP_PADDING = 10`、`LINE_AREA_CHART_LEGEND_DOT = 8`、`LINE_AREA_CHART_HIDDEN_OPACITY = 0.42`、`LINE_AREA_CHART_TOOLTIP_DOT = 6`。
- 纯函数：`computeLineAreaChartLayout`、`lineAreaChartX`、`lineAreaChartY`、`lineAreaChartPalette`、`drawLineAreaChart`（向任意 Canvas 2D 兼容上下文与预解析调色板绘制，可用 mock 上下文单测）；`lineAreaChartLook(options)` 返回几何 getter、`draw`、`toggle`、`readout`、`tooltipMetrics` 及全部样式（根、图例/图例项/圆点/文本、绘图包裹层、画布、焦点环、命中层、刻度/X 标签、目标带/参考线标签、提示各部分、空状态盒、实时区域）。

`packages/tone/src/ui/chart-sync.tsx`：`ToneChartSyncContext`、`TONE_CHART_DEFAULT_SYNC_CHANNEL`、`ToneChartSyncProvider(props)`、`useToneChartSync(syncId?)`。

`packages/tone/src/ui/line-area-chart.tsx`：`ToneLineAreaChart(props)` 及再导出的图表类型。三个入口（`nsh-tone`、`nsh-tone/charts`、looks/ui barrel）均已导出本套件。

## 测试与验证

- `tests/components/line-area-chart.test.tsx` **7/7** 通过：共享基础（文案、曲线解析、nice 步长/刻度、刻度格式含紧凑与 U+2212、小数/负数/堆叠/空/参考线扩展值域、堆叠边界含负值与短序列、线性/阶梯/平滑/NaN 分段路径、基线/堆叠面积路径、悬停索引 + 键盘步进、图例切换保护、payload/读屏/提示夹取、标签抽稀/对齐）；桌面渲染（430×224 包裹层内 366×182 绘图区、小数/负数/紧凑/自定义刻度、目标带/参考线标签、无障碍角色 + 图例 `pressed`、zh/en/自定义空状态盒边框/圆角/subtle 填充）；`drawLineAreaChart` mock 画布（阈值带填充、5 条网格线、面积渐变 0.14→0、2pt 与 1.75pt 虚线描边、参考线、准线 `[3,3]`、堆叠/非堆叠数值处光晕/圆点、单点标记 3 段圆弧、隐藏序列不绘制、堆叠渐变 0.24→0.04 与堆叠顶悬停）；键盘/指针（Tab 聚焦 → 索引 0、方向键/Home/End/Escape、提示左/右锚定 152/238、Enter/Space 单次激活、索引 3 准确点按、悬停中心 Q3 + 移出清除、点击 payload、单点点击）；图例与堆叠（隐藏/显示行、最后可见保护、堆叠合计 75、隐藏序列后值域重算、合计/目标带/基线 zh 文案）；同步 Provider（非受控双向 + 悬停同步、受控 Pin 04 / Reset / 图内触发 03 与 05）；暗色 token（`subtle`/`border`/`faint`）与 linear/step/grid-off 变体。
- 包检查：`nsh-tone/charts` 现已可解析并导出 `ToneLineAreaChart`、`ToneChartSyncProvider` 与基础函数（此前为空占位入口）。
- 截图：`docs/screenshots/line-area-chart/{light,dark}.png`（800×442，web 目标）展示 12 个月收入/成本演示的平滑曲线、渐变面积、虚线成本线、目标参考线与基线带、图例；画廊新增 **Line & Area Chart 折线面积图** 卡片（`gallery/src/demos/line-area-chart.tsx`，宽 760），并重拍 `docs/screenshots/gallery/{light,dark}.png` 为 1100×22922；`gallery/App.test.tsx` 新增演示交互测试（曲线循环、堆叠合计 `$122k`、点击 Sep 状态、图例隐藏/显示、空状态 + 重置）。
- 审计与门禁：`node scripts/tone.mjs audit` 520 文件 · 24 规则 · 0 MUST / 0 SHOULD；`tests/look-guard.test.ts` 3/3；`tests/gallery.test.ts` 通过（含新组件截图条目 800×442）；关闭条目后 `node scripts/progress.mjs --check --strict` 通过（132/222）；全量 `node scripts/run-tests.ts` 21/21。

## 与 Tone 的差异

- **渲染**：Tone 使用 SVG 路径、渐变与动效（`motion/react` 路径描线入场、序列错峰显现、提示入出场弹簧、准线淡入淡出、`AnimatePresence`）；NSH 用 `Canvas` + `Path2D` SVG 路径字符串绘制图表，刻度、标签、图例、提示与实时区域用原生 `Text`/`View`。图表与提示静态呈现（无描线入场与提示动效），同时天然满足减弱/瞬切动效。
- **曲线**：`curveMonotoneX`、线性与阶梯后置移植为纯路径构造函数（不依赖 d3-shape/d3-scale/d3-array/d3-delaunay）；nice 刻度实现 d3 线性 `nice(4)`/`ticks(4)` 阈值。
- **悬停解析**：按 X 比例四舍五入取最近标签；一维 X 标签无需 Delaunay 三角剖分。
- **触控**：以 `onMouseMove` + `onPress` 覆盖悬停与轻点；没有单独的指针捕获拖动准线（触控用户点击数据点激活）。保留上游的指针按下防跳焦点与聚焦选首点行为。
- **颜色**：NSH token 通过 `toneColor` 解析；`colorVar` 接受 token 名、`var(--token)` 字符串或 `#hex`/`rgb()` 覆盖值。顺序图表色板以 `CHART_SEQ_VARS` 提供给后续图表组件。
- **同步 Hook**：因为 NSH 组件只渲染一次，`useToneChartSync` 返回响应式访问器（`activeIndex()`、`activeLabel()`）而非快照字段；Provider API（`defaultActiveIndex`、`activeIndex`、`onActiveIndexChange`）与通道语义与 Tone 一致。
- **文案与无障碍**：NSH 通过 `accessibilityLabel` / `role="image"` / `accessibilityState.pressed` / `accessibilityLiveRegion="polite"` 暴露语义，而非 DOM `aria-*`；实时区域为视觉隐藏的 1×1 视图（`${testID}-live`），读屏文本同时写入绘图区的 `accessibilityDescription`。
- **提示溢出**：系列较多时受提示 `maxHeight`（`height − 16`）裁切；NSH 不在玻璃浮层内嵌套滚动视图。
- **样式属性**：NSH 额外支持 `testID`、`class`/`className` 与 `style`；不透传任意 HTML 属性或 `data-tone-*` 属性。
