---
title: 环形图
description: ToneDonutChart —— Tone UI 的环形占比图适配到 NSH：NSH `Canvas` 绘制 `surface-muted` 底环、从十二点顺时针且相邻扇区留 3pt 间隙的弧、非活动弧 35% 变暗与活动弧 1.02× 放大；原生 `Text`/`View` 叠加层提供圆心读数（格式化总值或 `centerValue` 配 `centerLabel`，悬停时切换为活动段的数值与 "<label> · <pct>%"）和可交互图例行（10pt 圆点、标签、格式化数值、取整百分比），并同步悬停与聚焦状态；支持环带上的指针命中、弧点击切换、图例按下/悬停/聚焦、按语言切换文案以及带边框的空状态。
order: 121
group: core
---

# 环形图

`ToneDonutChart` 是 Tone 的**环形占比图**：一个分段占比环、圆心读数与可选图例行。每段按其在非负总值中的占比获得一段弧，弧从十二点方向顺时针展开，分段多于一个时相邻弧之间留 3pt 间隙（单段无间隙）。悬停、点击或聚焦某个弧或图例行时该段被激活：圆心读数从总值/`centerValue` + `centerLabel` 切换为该段的格式化数值与 `"<label> · <pct>%"`，活动弧半径放大到 1.02×，其余弧以 35% 透明度变暗，对应的图例行使用 `hover` 背景。

Tone 用 SVG 圆（`stroke-dasharray` / `stroke-dashoffset`、`-rotate-90`）+ `motion/react` 渲染环形图；NSH 没有 SVG 元素，因此 `looks/donut-chart.ts` 计算几何、弧、角度、命中测试与 Canvas 绘制，`ui/donut-chart.tsx` 在 NSH `Canvas` 上用原生 `Text`/`View` 叠加圆心读数与图例（桶位 data/—）。从 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel 导出。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根容器 | `width: 100%`，`gap: 20`，居中；640pt `sm` 断点以下为纵向列、640pt 起为横向行；可选 `style` 最后合并 |
| 环盒 | `size × size`（默认 164），`position: relative`，`flexShrink: 0`；画布铺满盒并在环坐标系中按画布尺寸缩放绘制 |
| 半径与周长 | `r = (size − thickness − 6) / 2`（外缘内缩 3pt），`circumference = 2πr`，圆心 `size / 2`；默认厚度 18 |
| 分段 | 数值钳制为 `max(0, value)`，非有限值按 0 处理；`share = value / total`，`raw = share × circumference`；多于一段时 `gap = 3` 否则 `0`；`drawLen = max(0, raw − gap)`；虚线偏移 `−累计 raw`（首段为 `0`） |
| 弧配色 | 循环 `tone-chart-1..8`（或 `colorVar`：token 名、`var(--token)`、`#hex`/`rgb()`） |
| 底环 | 半径 `r` 的整圆，描边 `surface-muted`，宽度 `thickness`，平头端点 |
| 弧 | 描边宽度 `thickness`、平头端点、解析后颜色的 `#rrggbbaa`，从 `−π/2` 顺时针绘制；`drawLen ≤ 0` 的弧跳过 |
| 活动态 | 悬停/活动弧描边半径 `r × 1.02`；其余弧以 35% 透明度绘制；无活动弧时全部弧为满透明度 |
| 圆心读数 | 绝对定位铺满、`pointerEvents: none`、水平内边距 12pt、居中列；数值 `text.xl` 半粗、行高 1.2、`-0.02em` 字距、`tone-ink`、等宽数字；标签 `text.sm` 常规、`muted`、上边距 2pt、单行 |
| 图例 | `gap: 6` 纵向列；纵向布局 `width: 100%`；横向布局占满剩余宽度（`flexGrow: 1`、`minWidth: 0`） |
| 图例行 | 横向两端对齐、`gap: 12`、内边距 10pt/6pt、`radii.md`、活动时 `hover` 填充、手型指针；10pt 颜色圆点 + 13pt/500 `tone-ink` 标签（单行），右侧组 13pt/600 等宽 `tone-ink` 数值 + 40pt 宽右对齐 13pt `faint` 取整百分比 |
| 聚焦 | 图例行使用标准双环聚焦光晕，`radii.md` |
| 空状态 | `minHeight: min(size, 140)`（默认 140），全宽居中的 `radii.lg`（16）盒，1pt `tone-border`、`subtle` 填充、13pt `muted` 文本：`emptyLabel` ?? `"No data"` / `"暂无数据"`；无分段或总值非正时显示 |

## 弧、读数与格式化

- **弧数学**：`share = 钳制值 / total`；`drawLen = max(0, share × circumference − gap)`；`donutArcAngles` 的角度为从 `−π/2`（十二点）顺时针的弧度；`gap = 0` 的单段占满整周 `2π`。
- **百分比**：`Math.round(share × 100)` 加 `%`（三等分取整为 `33%`）；负值段对总值贡献 0 并显示 `0%`。
- **圆心读数**：空闲 → 提供 `centerValue` 时按字符串原样显示，否则 `valueFormatter(total)`；标题为 `centerLabel`（默认 `""`）。活动 → `valueFormatter(active.value)` 与 `"<label> · <pct>%"`。
- **默认格式化**：`defaultChartValueFormatter`（分组数字、最多 3 位小数、U+2212 负号）。

## 交互与无障碍

- **环上指针**：`onMouseMove` 解析光标下的弧：到圆心距离必须落在描边带内（`|dist − r| ≤ thickness / 2`），且光标角（从十二点顺时针）位于某段弧的绘制区间 `[startRaw, startRaw + drawLen]`；间隙、中心孔与带外返回 `null`。离开盒体清空活动弧。按下弧（`clickCount > 0`）执行切换：同弧再点取消，异弧激活。
- **图例**：按下图例行激活其弧；鼠标进入与聚焦激活；鼠标离开与失焦清空。空数据或隐藏时不渲染图例行。
- **键盘**：图例行为可聚焦的 `role="button"`，Tab/Shift-Tab 在其间移动 —— 聚焦激活对应弧，失焦清空；环本身不可聚焦（与 Tone 不可聚焦的 SVG 圆一致）。
- **无障碍**：环盒为 `role="image"`，`accessibilityLabel` 为 `"Donut breakdown chart"` / `"环形占比图"`，`accessibilityDescription` 与活动读数一致（`"<label> · <pct>% <value>"`，空闲为空）。视觉隐藏的 1×1 `accessibilityLiveRegion="polite"` 视图（`${testID}-live`）携带同一读数。图例行暴露 `role="button"`、完整标签（`"<label> <value> <pct>"`）与活动行的 `accessibilityState.pressed`。画布对辅助技术隐藏。

## API —— `ToneDonutChart`

| Prop | 类型 | 说明 |
|---|---|---|
| `segments` | `ToneDonutSegment[]` | `{ id, label, value, colorVar? }`，按顺序绘制 |
| `size` | `number = 164` | 环盒宽高（pt） |
| `thickness` | `number = 18` | 环描边宽度（pt） |
| `centerLabel` | `string` | 无活动段时的圆心标题 |
| `centerValue` | `string \| number` | 无活动段时的圆心主读数（默认格式化总值） |
| `valueFormatter` | `(v:number)=>string` | 分段数值与圆心读数；默认 `defaultChartValueFormatter` |
| `showLegend` | `boolean = true` | 是否显示图例行 |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"`（总值非正时同样显示） |
| `locale` | `string` | 文案语言（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-ring`、`-canvas`、`-hit`、`-center`、`-center-value`、`-center-label`、`-legend`、`-legend-<id>`、`-live`、`-live-text`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

NSH 差异：弧为静态（无弹簧绘制/缩放过渡，1.02× 活动半径为静态值），无 `motion/react` 进出场；图例行为可聚焦的 View（`role="button"`）而非 HTML button；横向布局按 640pt 窗口断点激活（对应 Tone `sm:flex-row`）；`data-tone-*` 注释属性与任意 HTML 透传不适用。

## Look 导出与纯函数

`packages/tone/src/looks/donut-chart.ts`（同时从 `nsh-tone/charts` 导出）：

- 类型：`ToneDonutSegment`、`DonutChartGeometry`、`DonutChartArc`、`DonutChartPalette`、`DonutChartDrawState`、`DonutChartCopy`、`DonutChartLegendItem`、`DonutChartLookOptions`。
- 常量：`DONUT_CHART_DEFAULT_SIZE = 164`、`DONUT_CHART_DEFAULT_THICKNESS = 18`、`DONUT_CHART_RADIUS_INSET = 6`、`DONUT_CHART_GAP = 3`、`DONUT_CHART_ACTIVE_SCALE = 1.02`、`DONUT_CHART_DIM_OPACITY = 0.35`、`DONUT_CHART_MIN_EMPTY_HEIGHT = 140`、`DONUT_CHART_LEGEND_GAP = 6`、`DONUT_CHART_LEGEND_DOT = 10`、`DONUT_CHART_LEGEND_PERCENT_WIDTH = 40`、`DONUT_CHART_WIDE_BREAKPOINT = 640`、`DONUT_CHART_CENTER_PADDING = 12`、`DONUT_CHART_LEGEND_PAD_X = 10`、`DONUT_CHART_LEGEND_PAD_Y = 6`。
- 纯函数：`resolveDonutChartSize`、`resolveDonutChartThickness`、`computeDonutChartGeometry`、`computeDonutTotal`、`computeDonutArcs`、`donutSharePercent`、`formatDonutPercent`、`donutArcAngles`、`resolveDonutHoverArc`、`donutChartPalette`、`resolveDonutChartCopy`、`drawDonutChart`（可 mock 上下文测试）、`donutChartLook(options)`。
