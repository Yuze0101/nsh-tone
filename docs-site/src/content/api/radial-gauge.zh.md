---
title: 环形仪表盘
description: "ToneRadialGauge —— Tone UI 的半圆/全圆径向仪表盘适配到 NSH：Canvas 绘制 surface-muted 轨道与圆头数值弧（全圆半径 (size − thickness − 6) / 2，居中于 size × size 盒并从十二点顺时针；或 180° 半圆顶弧，半径 (size − thickness − 8) / 2、圆心 (size / 2, r + thickness / 2 + 4)、盒高 ceil(cy + thickness / 2 + (showBounds ? 18 : 6))），颜色取 chart-1 / colorVar 或 ≤ clamped 的最高阈值，可选 12pt faint 最小/最大刻度绘制在 (cx ∓ r, height − 2)（半圆默认显示），以及原生居中读数——格式化 25pt / 600 / 等宽墨色数值（−0.025em 字距）、可选 13pt / 500 secondary 标签与可选 13pt 副标签（全圆 faint、半圆 muted）——以 role=\"progressbar\" 及 min/max/now 数值暴露。"
order: 128
group: core
---

# 环形仪表盘

`ToneRadialGauge` 是 Tone 的**径向仪表盘**：Canvas 绘制弧线，原生居中读数。数值被钳制到 `[min, max]`（非有限值回退到 `min`）并归一化为 `0..1` 比例；弧线绘制该比例的全圆（`variant="full"`）或 180° 顶弧（`variant="semi"`，默认）。无阈值时弧色取 `chart-1`（或 `colorVar`）；提供 `thresholds` 时由 `≤ clamped` 的最高阈值决定颜色。半圆默认显示最小/最大刻度；两种变体都把格式化数值、可选标签与可选副标签居中叠加在几何上。

`looks/radial-gauge.ts` 承载钳制、阈值颜色选择、半圆/全圆几何、格式化、文案、Canvas 绘制与样式；`ui/radial-gauge.tsx` 渲染 `Canvas` 与居中 `View`/`Text` 叠层以及 progressbar 无障碍。从 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel 导出。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根容器 | `position: relative`、`flexShrink: 0`；全圆：`size × size` 盒（纵向居中）；半圆：`size` 宽 × 计算 `height`；`style` 最后合并 |
| Canvas | 绝对铺满根盒、`pointerEvents: none`、对无障碍隐藏；按 `scale(width / size, height / height)` 缩放绘制逻辑几何 |
| 轨道 | 无填充；描边 `surface-muted`、`lineWidth: thickness`、平头（全圆：整圆；半圆：从九点经顶部到三点的 180° 弧） |
| 数值弧 | 描边解析后的颜色（`chart-1`/`colorVar`/阈值）、`lineWidth: thickness`、圆头；比例为 0 时跳过；全圆：`−π/2 → −π/2 + 2π × ratio`；半圆：`π → π + π × ratio` |
| 半圆刻度 | 默认 `showBounds = variant === "semi"`；12pt（`400 12px system-ui`）`faint` 文本，居中、字母基线 `y = height − 2`，位于 `x = cx − r`（最小）与 `x = cx + r`（最大），用分组 `formatToneNumber` 格式化 |
| 半圆叠层 | 绝对定位 `left: 16`、`right: 16`、`bottom: 16`（显示刻度）否则 `4`；纵向、居中 |
| 全圆叠层 | 绝对定位 inset 0、纵向、居中、`justifyContent: center`、`paddingHorizontal: 16` |
| 数值文本 | `text["2xl"]`（默认 25pt）、`lineHeight: 1`（25）、600、等宽数字、`tone-ink`、字距 `−0.025em`（−0.625pt）、单行、居中 |
| 标签文本 | `text.sm`（13pt）、`lineHeight: round(13 × 1.5)`（20）、500、`tone-text-secondary`；`marginTop: 6`（全圆，`mt-1.5`）或 `4`（半圆，`mt-1`）、`maxWidth: 100%`、单行、居中 |
| 副标签文本 | `text.sm`（13pt）、20pt 行高、400、`marginTop: 2`（`mt-0.5`）、`maxWidth: 100%`、单行、居中；颜色 `faint`（全圆）或 `muted`（半圆） |

## 数值、阈值与几何

- **数值**：`safe = Number.isFinite(value) ? value : min`；`clamped = max(min, min(max, safe))`；`span = max − min || 1`；`ratio = clamp((clamped − min) / span, 0, 1)`。默认 `min = 0`、`max = 100`。
- **阈值**：复制 `thresholds` 按 `value` 升序排序；起始颜色取最低阈值的 `colorVar`（缺失则 `colorVar`/`chart-1`）；凡 `clamped >= threshold.value` 的阈值依次覆盖（最高匹配者胜出）。低于所有阈值的数值保留最低阈值的颜色（与 Tone 一致）；空列表使用纯 `colorVar`。
- **颜色解析**：`resolveChartColor(0, ref)` 接受 token 名（`chart-1`、`tone-danger`、`tone-chart-3`）、`var(--token)`、`#hex`、`rgb()`/`hsl()`；默认 `colorVar` 为 `chart-1`。
- **全圆几何**：`r = (size − thickness − 6) / 2`，`center = size / 2`，周长 `2πr`，高 `size`，起始角 `−π/2`。
- **半圆几何**：`r = (size − thickness − 8) / 2`，`cx = size / 2`，`cy = r + thickness / 2 + 4`，显示刻度时高 `ceil(cy + thickness / 2 + 18)`，否则 `ceil(cy + thickness / 2 + 6)`；弧长 `πr`，起始角 `π`。
- **默认值**：`size = 180`（正有限值，否则 180），`thickness = 14`（正有限值，否则 14）。
- **格式化**：数值用 `valueFormatter(clamped)` 或 `formatToneNumber(clamped, { locale })`；刻度用 `formatToneNumber(value, { locale })`。

## 无障碍

- 根容器为 `role="progressbar"` 且 `accessible`，`accessibilityLabel` 取 `ariaLabel` → `label` → 本地化默认（`Semi-circular radial gauge` / `Radial gauge`，`zh*` 为 `半圆径向仪表盘` / `径向仪表盘`），`accessibilityValue = { min, max, now: clamped, text: 格式化数值 }`。
- Canvas 对辅助技术隐藏（`accessible={false}`、`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），数值/标签/副标签文本节点仍可读。

## API —— `ToneRadialGauge`

| Prop | 类型 | 说明 |
|---|---|---|
| `value` | `number` | 当前值；非有限回退到 `min`，再钳制到 `[min, max]` |
| `min` / `max` | `number = 0 / 100` | 量程上下限 |
| `variant` | `"semi" \| "full" = "semi"` | 180° 顶弧或全圆环 |
| `size` | `number = 180` | 盒宽（全圆为 `size × size`） |
| `thickness` | `number = 14` | 弧线描边宽度 |
| `label` | `string` | 数值下方标签 |
| `sublabel` | `string` | 标签下方副标签 |
| `valueFormatter` | `(value: number) => string` | 格式化钳制后的数值；默认本地化分组数字 |
| `colorVar` | `string = "chart-1"` | 无阈值匹配时的弧色（token、`var(--token)`、`#hex`、`rgb()`/`hsl()`） |
| `thresholds` | `ToneRadialGaugeThreshold[]` | `{ value, colorVar }` 阶；`value ≤ clamped` 的最高者胜出 |
| `showBounds` | `boolean` | 半圆下方显示最小/最大刻度；默认 `variant === "semi"` |
| `ariaLabel` | `string` | 无障碍名称覆盖（回退 `label`，再本地化默认） |
| `locale` | `string` | 文案与数字 locale（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-canvas`、`-overlay`、`-value`、`-label`、`-sublabel` |
| `class` / `className` / `style` | — | 根样式扩展 |

NSH 差异：弧线为静态（无弹簧扫入或绘制动画），`role="meter"` 映射为 NSH 的 `progressbar`（附格式化 `text` 数值），Tone 的滚动数字动画改为静态等宽文本，刻度绘制在 Canvas 上而非 SVG `<text>`，`locale` 为 NSH 新增用于文案与数字格式化（Tone 数值固定英文格式），`data-tone-*` / 任意 HTML 透传不适用。

## Look 导出与纯函数

`packages/tone/src/looks/radial-gauge.ts`（同时从 `nsh-tone/charts` 导出）：

- 类型：`ToneRadialGaugeThreshold`、`ToneRadialGaugeVariant`、`RadialGaugeValue`、`RadialGaugeFullGeometry`、`RadialGaugeSemiGeometry`、`RadialGaugeGeometry`、`RadialGaugeCopy`、`RadialGaugeBoundsDraw`、`RadialGaugeDrawOptions`、`RadialGaugeLookOptions`。
- 常量：`RADIAL_GAUGE_DEFAULT_SIZE = 180`、`RADIAL_GAUGE_DEFAULT_THICKNESS = 14`、`RADIAL_GAUGE_DEFAULT_MIN = 0`、`RADIAL_GAUGE_DEFAULT_MAX = 100`、`RADIAL_GAUGE_FULL_INSET = 6`、`RADIAL_GAUGE_SEMI_INSET = 8`、`RADIAL_GAUGE_SEMI_CENTER_PAD = 4`、`RADIAL_GAUGE_SEMI_BOUNDS_RESERVE = 18`、`RADIAL_GAUGE_SEMI_BASE_RESERVE = 6`、`RADIAL_GAUGE_BOUNDS_FONT_SIZE = 12`、`RADIAL_GAUGE_BOUNDS_BASELINE_OFFSET = 2`、`RADIAL_GAUGE_BOUNDS_FONT = "400 12px system-ui"`、`RADIAL_GAUGE_OVERLAY_PADDING = 16`、`RADIAL_GAUGE_VALUE_TRACKING = 0.025`、`RADIAL_GAUGE_FULL_LABEL_MARGIN = 6`、`RADIAL_GAUGE_LABEL_MARGIN = 4`、`RADIAL_GAUGE_SUBLABEL_MARGIN = 2`、`RADIAL_GAUGE_SEMI_VALUE_BOTTOM = 4`、`RADIAL_GAUGE_SEMI_VALUE_BOUNDS_BOTTOM = 16`、`RADIAL_GAUGE_FULL_OVERLAY_BOTTOM = 0`。
- 纯函数：`resolveRadialGaugeSize`、`resolveRadialGaugeThickness`、`resolveRadialGaugeValue`、`resolveRadialGaugeColorVar`、`resolveRadialGaugeColor`、`resolveRadialGaugeShowBounds`、`radialGaugeFullGeometry`、`radialGaugeSemiGeometry`、`computeRadialGaugeGeometry`、`formatRadialGaugeValue`、`formatRadialGaugeBound`、`resolveRadialGaugeCopy`、`resolveRadialGaugeAriaLabel`、`drawRadialGauge`、`radialGaugeLook(options)`。
