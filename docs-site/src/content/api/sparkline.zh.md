---
title: 迷你趋势线
description: ToneSparkline —— Tone UI 的行内迷你趋势线适配到 NSH：NSH `Canvas` 绘制可选虚线参考线、18%→0 面积渐变 / 1.6pt 单调曲线（或 1.25pt 圆角柱、非末柱使用弱化色且悬停时其余柱 40% 变暗）、带 1.2pt `surface` 描边的 2.4pt 末点圆点，以及交互虚线十字准线与 2.8pt 标记点；原生叠加层提供玻璃浮层提示（标签 + 半粗等宽数值）与礼貌实时区域；支持 area/line/bars 形态、`colorVar`、`showEndDot`、`referenceValue`、`labels` + `valueFormatter`、`responsive`/`w-full` 自适应宽度、指针悬停与 Arrow/Home/End/Escape 键盘步进。
order: 122
group: core
---

# 迷你趋势线

`ToneSparkline` 是 Tone 的**行内趋势迷你线**：用于 KPI 卡片与表格单元格的紧凑图表（默认 84×28）。支持三种 `variant` —— `"area"`（默认，单调曲线 + 渐变填充）、`"line"`（仅单调曲线）与 `"bars"`（每值一柱，圆角 1.25pt）——可选虚线 `referenceValue` 参考线与末点圆点（`showEndDot`，默认开）。非有限值被丢弃，`labels` 仍按原始索引配对；空序列不渲染任何内容。开启 `interactive` 后，悬停或聚焦显示虚线十字准线、2.8pt 标记点（线/面积）、玻璃浮层提示（`"<label> "` + 数值，或无标签时仅数值）与礼貌实时读数，键盘用 ArrowLeft/Right、Home/End 步进，Escape 清除。

Tone 用 SVG + `motion/react` 渲染（路径绘制入场、柱体弹簧生长、末点圆点 2.2s 脉冲环）；NSH 没有 SVG 元素，因此 `looks/sparkline.ts` 计算布局、值域、曲线路径、悬停解析与 Canvas 绘制，`ui/sparkline.tsx` 在 NSH `Canvas` 上用原生 `View`/`Text` 叠加交互命中层、提示与实时区域（桶位 data/—）。复用 `looks/chart.ts` 共享基础（`buildChartCurvePath` 单调曲线、`resolveChartColor`、`defaultChartValueFormatter`）。从 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel 导出。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根容器 | `position: relative`、高度 `height`（默认 28），宽度 = `width`（默认 84）——自适应模式为 `100%`；`style` 最后合并 |
| 内边距 | line/area 在 `showEndDot` 或 `interactive` 开启且 `width ≥ 32`、`height ≥ 24` 时为 `6pt`，否则 `4pt`；bars 恒为 `4pt` |
| 内框 | `innerW = max(8, width − 2×pad)`，`innerH = max(8, height − 2×pad)` |
| 值域 | 有限值与 `referenceValue`（有限时）的最小/最大；平坦序列（`min === max`）位于内框垂直中心 |
| 点位 | line/area：`x = pad + i / (n − 1) × innerW`（单点居中于 `pad + innerW / 2`）；bars：`x = pad + i × (barWidth + gap) + barWidth / 2` |
| 线与面积 | 单调三次曲线（`curveMonotoneX` 移植）`1.6pt`、圆头端点/连接；area 形态从曲线向下填充至 `height − pad`，线性渐变由 `colorVar` 18% 透明度至 0%；line 形态无填充 |
| 末点圆点 | 末点半径 `2.4pt`，填充序列色、`surface` 描边 `1.2pt`；在 `(showEndDot || count === 1)` 且无活动点时绘制；交互悬停活动时隐藏 |
| 柱 | `gap = min(2, max(0.5, innerW / (n × 4)))`（`n > 1`，否则 0）；`barWidth = max(1, (innerW − gap × (n − 1)) / max(1, n))`；高度 `max(3, (flat ? 0.5 : (v − min) / span) × innerH)`；顶部 `height − pad − h`；圆角 `1.25pt`（钳制至半宽/半高）；末柱与活动柱使用 `colorVar`，其余柱 `tone-chart-3`；有活动柱时其余柱 40% 透明度（末柱保留颜色但仍变暗） |
| 参考线 | 1pt `tone-border-strong` `[2, 2]` 虚线，位于参考值 Y、从 `pad` 到 `width − pad`，最先绘制（在序列之后方） |
| 活动叠加 | 虚线垂直十字准线（`1pt`、`tone-border-strong`、`[2, 2]`），从 `y = 2` 到 `height − 2`；line/area 另绘 `2.8pt` 标记点，填充 `surface`、序列色描边 `1.6pt`；bars 仅高亮活动柱 |
| 序列配色 | `colorVar` 经 `resolveChartColor` 解析（token 名、`var(--token)`、`#hex`/`rgb()`）；默认 `tone-chart-1` |
| 提示 | 玻璃浮层（`glassSurfaceLook("floating")`）、1pt `tone-border`、`radii.sm`、内边距 8pt × 2pt、行内 13pt `muted` 标签（右边距 4pt）+ 13pt/600 等宽 `tone-ink` 数值，单行，`maxWidth` 不超过迷你线宽，垂直居中（`round((height − 20) / 2)`），`pointerEvents: none` |
| 聚焦 | 交互命中层使用标准双环聚焦光晕、`radii.sm`，光标 `crosshair` |

## 交互、键盘与无障碍

- **悬停**：命中层铺满整个根容器。`onMouseMove` 由局部 X 解析点位：`relX = x − pad`；超出 `[-4, innerW + 4]` 清空悬停；否则 `ratio = clamp(relX / innerW, 0, 1)`，line/area 取 `round(ratio × (n − 1))`，bars 取 `min(n − 1, floor(ratio × n))`，最后钳制到末索引；单值恒为 0。`onMouseLeave` 清空。
- **聚焦**：聚焦命中层且无悬停时选中末点；失焦清空。ArrowRight 前进（无选中 → 0）、ArrowLeft 后退（无选中 → 末点）、Home/End 跳到两端、Escape 清除；忽略输入法组合态。
- **提示定位**：估算宽度 `max(36, ((label.length + 1 if labelled) + value.length) × 7 + 18)`，不超过迷你线宽。活动点位于前半段（`x ≤ width / 2`）时提示位于其右侧 8pt，否则位于左侧 8pt，钳制在 `[0, width − tipWidth]`。
- **无障碍**：命中层为 `role="image"`，`accessibilityLabel` 为 `ariaLabel`（默认 `"Trend sparkline"`），`accessibilityDescription` 与实时读数一致（`"<label>: <value>"` 或仅数值，静止时为空）。仅 `interactive` 时可聚焦。交互迷你线另渲染视觉隐藏的 1×1 `accessibilityLiveRegion="polite"` 视图（`${testID}-live`）携带同一读数。画布对辅助技术隐藏。非交互迷你线的命中层为不可聚焦、指针穿透的图像。
- **自适应**：`responsive`（或 `className`/`class` 含 `w-full`）让根宽 `100%`、绘制宽度跟随测量到的宿主宽度；非自适应仅在测量宿主宽度小于 `width` 时收缩。仅 `interactive` 或自适应时进行测量。

## API —— `ToneSparkline`

| Prop | 类型 | 说明 |
|---|---|---|
| `data` | `number[]` | 数值序列；非有限值跳过 |
| `width` | `number = 84` | 基础宽度（自适应模式跟随宿主） |
| `height` | `number = 28` | 高度（pt） |
| `colorVar` | `string` | 序列色（token、`var(--token)` 或字面色）；默认 `tone-chart-1` |
| `variant` | `"area" \| "line" \| "bars"` | 默认 `"area"` |
| `showEndDot` | `boolean = true` | line/area 末点圆点（单点恒显示） |
| `interactive` | `boolean = false` | 悬停/键盘十字准线、标记点、提示与实时读数 |
| `labels` | `string[]` | 按索引与 `data` 配对的标签，用于提示/读数 |
| `valueFormatter` | `(v:number)=>string` | 提示/读数数值格式；默认 `defaultChartValueFormatter` |
| `referenceValue` | `number` | 虚线参考线（同时参与值域） |
| `animate` | `boolean = true` | 为与 Tone 对齐而接受；NSH 渲染为静态 |
| `responsive` | `boolean = false` | 跟随测量宿主宽度（`className` 含 `w-full` 亦开启） |
| `ariaLabel` | `string = "Trend sparkline"` | 命中层的无障碍名称 |
| `testID` | `string` | 前缀；子元素使用 `-canvas`、`-hit`、`-live`、`-live-text`、`-tip`、`-tip-label`、`-tip-value` |
| `class` / `className` / `style` | — | 根样式扩展 |

NSH 差异：静态渲染（无柱体弹簧生长、路径绘制入场、末点脉冲环或提示进出场动效；`animate` 接受但忽略）；提示宽度按文本长度估算而非用布局副作用实测（Tone 的 `ResizeObserver` 宿主测量改为 `onLayout`）；交互命中层是位于 Canvas 前方的可聚焦 `role="image"` View 而非可聚焦 SVG 元素；`data-tone-*` / 任意 HTML 透传不适用。

## Look 导出与纯函数

`packages/tone/src/looks/sparkline.ts`（同时从 `nsh-tone/charts` 导出）：

- 类型：`ToneSparklineVariant`、`SparklineEntry`、`SparklinePoint`、`SparklineBar`、`SparklineLayout`、`SparklineLayoutInput`、`SparklinePalette`、`SparklineDrawState`、`SparklineLookOptions`。
- 常量：`SPARKLINE_DEFAULT_WIDTH = 84`、`SPARKLINE_DEFAULT_HEIGHT = 28`、`SPARKLINE_DEFAULT_COLOR_VAR = "tone-chart-1"`、`SPARKLINE_LINE_WIDTH = 1.6`、`SPARKLINE_AREA_ALPHA_TOP = 0.18`、`SPARKLINE_AREA_ALPHA_BOTTOM = 0`、`SPARKLINE_DOT_RADIUS = 2.4`、`SPARKLINE_DOT_STROKE = 1.2`、`SPARKLINE_ACTIVE_DOT_RADIUS = 2.8`、`SPARKLINE_ACTIVE_DOT_STROKE = 1.6`、`SPARKLINE_BAR_RADIUS = 1.25`、`SPARKLINE_BAR_MIN_HEIGHT = 3`、`SPARKLINE_BAR_DIM_OPACITY = 0.4`、`SPARKLINE_PAD_WITH_DOT = 6`、`SPARKLINE_PAD_DEFAULT = 4`、`SPARKLINE_MIN_INNER = 8`、`SPARKLINE_MIN_WIDTH_FOR_DOT_PAD = 32`、`SPARKLINE_MIN_HEIGHT_FOR_DOT_PAD = 24`、`SPARKLINE_TIP_OFFSET = 8`、`SPARKLINE_TIP_MIN_WIDTH = 36`、`SPARKLINE_TIP_CHAR_WIDTH = 7`、`SPARKLINE_TIP_PADDING_WIDTH = 18`、`SPARKLINE_TIP_PAD_X = 8`、`SPARKLINE_TIP_PAD_Y = 2`、`SPARKLINE_CROSSHAIR_INSET = 2`。
- 纯函数：`resolveSparklineWidth`、`resolveSparklineHeight`、`resolveSparklineVariant`、`filterSparklineEntries`、`resolveSparklineDrawnWidth`、`sparklineY`、`computeSparklineLayout`、`resolveSparklineHoverIndex`、`nextSparklineHoverIndex`、`estimateSparklineTipWidth`、`sparklineTooltipLeft`、`sparklineTooltipTop`、`buildSparklineReadout`、`sparklinePalette`、`drawSparkline`（可 mock 上下文测试）、`sparklineLook(options)`。
