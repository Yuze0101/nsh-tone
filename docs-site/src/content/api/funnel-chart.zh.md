---
title: 转化漏斗图
description: ToneFunnelChart —— Tone UI 的转化漏斗图适配到 NSH：role="region" 列中的原生 View 阶段行（radii.lg、8pt 内距、6pt 间距），含等宽两位序号、标签、可选说明、半粗数值、可选 vs 对比文本、带边框的整体转化徽章、24pt 主轨道（3%–100% 宽条，chart-1..8 或 colorVar，radii.md）与可选 8pt 胶囊对比轨道（chart-2），上方可选 8pt 圆点对比图例；首阶段之后的步间留存行（↓ 步间留存 <百分比>）；悬停/聚焦高亮当前阶段并将其它阶段降至 0.52 透明度；可点击时为可聚焦 role="button" 行，指针按下及 Enter/Space 触发 onStageClick(stage, index)；空状态为 140pt 盒。
order: 127
group: core
---

# 转化漏斗图

`ToneFunnelChart` 是 Tone 的**转化漏斗图**，由原生 NSH `View`/`Text` 行构成（非 `Canvas`）。每个阶段在水平轨道上方展示序号、标签、可选说明、数值、可选 `vs <对比数值>` 与整体转化徽章；条宽为该阶段数值相对漏斗中最大数值的归一化比例（正值带 Tone 的 3% 下限）。首阶段之后可显示步间留存行（`↓ 步间留存 <百分比>`），衡量相对上一阶段的流失；整体转化徽章衡量相对首阶段的比例。任一阶段提供 `compareValue` 时，会以同一分母绘制图例与第二条细胶囊对比轨道。

悬停或聚焦某阶段会高亮它，并将其它所有阶段降至 `0.52` 透明度；提供 `onStageClick` 时阶段主体变为可聚焦的 `role="button"` 行，指针按下或 Enter/Space 触发 `onStageClick(stage, index)`。`looks/funnel-chart.ts` 承载钳制、最大/首阶段分母、宽度、步间/整体比例、百分比/数值格式化、文案与样式；`ui/funnel-chart.tsx` 渲染图例、阶段行、步间行、表头、徽章、轨道、条与空状态盒。从 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel 导出。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根容器 | `width: 100%`、纵向、`gap: 10`；`style` 最后合并 |
| 对比图例（任一阶段有 `compareValue`） | 横向、可换行、居中、`gap: 16`；两项（`gap: 6`），各含 8×8pt 圆点（`borderRadius: round(radii.sm × 0.35)`，默认 2pt）——主色 `chart-1`、对比 `chart-2`——与 `text.sm` medium `secondary` 标签（`Current` / `Comparison`，或 `当前周期` / `对比基线`） |
| 阶段列表 | 纵向、`gap: 8`；每个阶段包装为纵向、`gap: 6` |
| 步间留存行（首阶段之后，`showStepRates`） | 横向、居中、`gap: 6`、`paddingLeft: 24`：`↓` 字形 `text.xs`（12pt）`faint` 置于 10pt 盒内，`步间留存`（`Step retention`）`text.sm` `faint` 等宽，比例 `text.sm` medium `secondary` 等宽 |
| 阶段主体 | `width: 100%`、纵向、`gap: 6`、`padding: 8`、`borderRadius: radii.lg`，其它阶段悬停/聚焦时 `opacity: 0.52` 否则 `1`，可点击时指针光标；悬停填充 `surface-hover`；聚焦环 `radii.lg` |
| 表头行 | 横向、可换行、居中、两端对齐、`gap: 8`；左组横向 `gap: 8`（可收缩）：两位等宽序号（`01`…）`text.sm` medium `faint`、标签 `text.sm` medium `tone-ink`、可选说明 `text.sm` `faint`；右组横向 `gap: 8`：数值 `text.sm` semibold `tone-ink` 等宽、可选 `vs <对比数值>` `text.sm` `faint` 等宽、可选整体徽章 |
| 整体转化徽章 | 横向、居中、1pt `tone-border`、`subtle` 填充、`radii.sm`、内距 `6×2`、`text.xs` medium `secondary` 等宽 |
| 主轨道 | `width: 100%`、高 `24`、`overflow: hidden`、`radii.md`、`surface-muted` 填充；条高 100%、宽 `<pct>%`、`radii.md`、阶段色（按序 `chart-1..` 或 `colorVar`） |
| 对比轨道（有 `compareValue` 的阶段） | `width: 100%`、高 `8`、`overflow: hidden`、胶囊圆角（`radii.pill`）、`surface-muted` 填充；条高 100%、宽 `<pct>%`、胶囊圆角、`chart-2` |
| 空状态 | `stages` 为空时：全宽盒、`minHeight: 140`、`radii.lg`、1pt `tone-border`、`subtle` 填充、`role="image"` 标签 `ariaLabel ?? "Conversion funnel chart"` / `"转化漏斗图"`、`text.sm` `muted` 文本 `emptyLabel ?? "No data"` / `"暂无数据"` |

## 数值、比例、宽度与格式化

- **钳制**：`value` 为 `Number.isFinite(v) ? max(0, v) : 0`；`compareValue` 在提供且有限时同样钳制，否则为 `null`（缺失）。任一阶段定义 `compareValue` 时 `funnelHasCompare` 为真。
- **分母**：`max(1, 全部有限 value, 全部有限 compareValue)` —— 对比条与主条共用同一刻度。
- **条宽**：`max(value > 0 ? 3 : 0, value / maxVal × 100)` 百分比（3% 下限同时作用于主条与对比条）。
- **步间留存**：首阶段 `100%`；后续阶段 `value / 上一阶段原始 value`（上一阶段值非正时为 `0`）；每个阶段的 `stepRate` 为其自身值相对上一阶段。
- **整体转化**：`value / 首阶段 value`（首阶段值非正时为 `0`）。
- **百分比格式化**（`formatFunnelPercent`）：`formatToneNumber(ratio, { locale, percent: true, decimals })`，其中 `decimals` 除恰好为 `1` 时取 `0` 外均为 `1`（`100%`、`58.4%`、`15,000.0%`）。
- **数值格式化**：自定义 `valueFormatter` 或本地化分组 `formatToneNumber(value, { locale })`；作用于阶段数值与对比文本。
- **颜色**：主条用 `resolveChartColor(index, stage.colorVar)`（token、`var(--token)`、`#hex`、`rgb()`/`hsl()`）；对比条与图例对比点恒为 `chart-2`；图例主点为 `chart-1`。

## 交互、键盘与无障碍

- **悬停 / 聚焦**：阶段主体的 `onMouseEnter`/`onFocus` 将该阶段设为悬停 id，其余阶段主体降至 `opacity: 0.52`；根容器的 `onMouseLeave` 与主体的 `onBlur` 清除它（仅当仍为当前阶段）。
- **激活**：提供 `onStageClick` 时，每个主体 `focusable`、`role="button"` 且显示指针光标；指针按下或键盘 Enter/Space（NSH 会把带 `onPress` 的可聚焦 View 的键盘激活作为一次 press 投递）以原始 `ToneFunnelStage` 与序号调用 `onStageClick(stage, index)`。静态阶段使用 `role="none"` 且不可聚焦。
- **无障碍**：非空根容器为 `role="region"` 标签 `ariaLabel ?? "Conversion funnel chart"` / `"转化漏斗图"`；空状态根容器为 `role="none"`，空状态盒为 `role="image"` 且使用同一标签；仅阶段主体携带交互角色。

## API —— `ToneFunnelChart`

| Prop | 类型 | 说明 |
|---|---|---|
| `stages` | `ToneFunnelStage[]` | `{ id, label, value, compareValue?, colorVar?, detail? }`，按漏斗顺序 |
| `valueFormatter` | `(value: number) => string` | 阶段数值与 `vs` 对比数值；默认 `formatToneNumber(v, { locale })` |
| `primaryLabel` / `compareLabel` | `string` | 图例标签；默认 `Current`/`Comparison` 或 `当前周期`/`对比基线` |
| `showStepRates` | `boolean = true` | 为首阶段之后的阶段渲染 `↓ 步间留存 <百分比>` 行 |
| `showOverallRates` | `boolean = true` | 在每个阶段渲染整体转化徽章 |
| `onStageClick` | `(stage: ToneFunnelStage, index: number) => void` | 使阶段行成为可聚焦按钮，按下（指针 / Enter / Space）时调用 |
| `ariaLabel` | `string` | 区域 / 空状态盒的无障碍名称 |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案与数字 locale（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-legend`、`-legend-primary-dot`、`-legend-primary-label`、`-legend-compare-dot`、`-legend-compare-label`、`-stages`、`-stage-<n>`、`-step-<n>`、`-step-icon-<n>`、`-step-label-<n>`、`-step-rate-<n>`、`-body-<n>`、`-head-<n>`、`-index-<n>`、`-label-<n>`、`-detail-<n>`、`-value-<n>`、`-compare-<n>`、`-overall-<n>`、`-overall-text-<n>`、`-track-<n>`、`-bar-<n>`、`-compare-track-<n>`、`-compare-bar-<n>`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

NSH 差异：条宽为静态百分比（无 `scaleX` 生长或错峰动画），步间留存箭头为文本字形（`↓`）而非 SVG 路径，可点击阶段行为可聚焦原生 View（`role="button"`）而非 HTML button，静态行使用 `role="none"`，`data-tone-*` / 任意 HTML 透传不适用。

## Look 导出与纯函数

`packages/tone/src/looks/funnel-chart.ts`（同时从 `nsh-tone/charts` 导出）：

- 类型：`ToneFunnelStage`、`ResolvedFunnelStage`、`FunnelChartCopy`、`FunnelChartLookOptions`、`FunnelChartLegend`。
- 常量：`FUNNEL_CHART_MIN_BAR_PCT = 3`、`FUNNEL_CHART_DIM_OPACITY = 0.52`、`FUNNEL_CHART_PRIMARY_TRACK_HEIGHT = 24`、`FUNNEL_CHART_COMPARE_TRACK_HEIGHT = 8`、`FUNNEL_CHART_BODY_PAD = 8`、`FUNNEL_CHART_BODY_GAP = 6`、`FUNNEL_CHART_LIST_GAP = 8`、`FUNNEL_CHART_ROOT_GAP = 10`、`FUNNEL_CHART_LEGEND_GAP = 16`、`FUNNEL_CHART_LEGEND_ITEM_GAP = 6`、`FUNNEL_CHART_LEGEND_DOT_SIZE = 8`、`FUNNEL_CHART_LEGEND_DOT_RADIUS_FACTOR = 0.35`、`FUNNEL_CHART_TRACK_GAP = 4`、`FUNNEL_CHART_STEP_PAD_LEFT = 24`、`FUNNEL_CHART_STEP_GAP = 6`、`FUNNEL_CHART_STEP_ICON_SIZE = 12`、`FUNNEL_CHART_BADGE_PAD_X = 6`、`FUNNEL_CHART_BADGE_PAD_Y = 2`、`FUNNEL_CHART_EMPTY_MIN_HEIGHT = 140`、`FUNNEL_CHART_MONO_FONT`。
- 纯函数：`funnelStageSafeValue`、`funnelStageCompare`、`funnelHasCompare`、`funnelMaxValue`、`funnelFirstValue`、`funnelBarWidthPct`、`resolveFunnelStages`、`funnelPercentDecimals`、`formatFunnelPercent`、`formatFunnelValue`、`resolveFunnelChartCopy`、`funnelChartLook(options)`。
