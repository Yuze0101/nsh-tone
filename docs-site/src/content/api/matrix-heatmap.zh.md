---
title: 二维矩阵热力图
description: ToneMatrixHeatmap —— Tone UI 的二维 X × Y 矩阵热力图适配到 NSH：原生 View 单元组成 role="grid" / role="row" 网格，行标签列按测量容器宽度在 minmax(56px, 84px) 间伸缩、数据列最小 36pt 等分剩余宽度（内容超宽时置于横向 Scroll），32pt 行高、4pt 间距、radii.sm 圆角，单元 1pt tone-border-subtle 边框与 surface-muted 底（活动：ink 边框 + selected 状态；同行/列十字线：border-strong），5 级顺序强度（tone-chart-seq-1..5，floor(ratio × 4.999)）或自定义 colorVar 叠加填充（0.05 / 0.1 + ratio × 0.84 透明度），AA 对比度墨色（tone-ink / on-warning / on-primary / on-accent），礼貌实时读数（`Y × X · 数值 单位 · 标签` 或 `区间 lo – hi 单位`）与 5 色块图例，悬停/聚焦读数与十字线、指针点击 / Enter / Space 触发 onCellClick、漫游键盘焦点（方向键钳制、Home/End、Tab 进入当前格）以及 140pt 空状态盒。
order: 126
group: core
---

# 二维矩阵热力图

`ToneMatrixHeatmap` 是 Tone 的**二维 X × Y 矩阵热力图**：每个网格坐标可放一个可选数值单元；有限数值按有限单元范围（可由 `minValue`/`maxValue` 覆盖）归一化，绘制为带强度填充与可选格式化数值的格子。行/列标签随悬停格高亮；悬停或聚焦单元时读数从范围切换为 `"<行> × <列> · <数值> <单位> · <标签>"`；点击或 Enter/Space 以原始单元加轴标签触发 `onCellClick`。缺失或非有限数值的单元保留无障碍 `"—"` 标签，仅在存在原始单元对象时响应点击。

`looks/matrix-heatmap.ts` 承载范围/比例/等级/填充/墨色计算、后写覆盖的单元解析、按宽度计算的网格布局、键盘步进、标签/文案与样式；`ui/matrix-heatmap.tsx` 渲染实时读数 + 图例、横向 `Scroll` + `role="grid"`、表头/行标签、漫游焦点单元、填充/数值与空状态盒（桶位 data/A）。从 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel 导出。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根容器 | `width: 100%`、纵向、`gap: 12`，经 `onLayout` 测量可用宽度（默认 480）；可选 `style` 最后合并 |
| 顶部栏 | 横向、可换行、居中、两端对齐、`gap: 8`：左侧礼貌实时读数 + 右侧图例 |
| 读数 | 横向、可换行、居中、`gap: 6`、`minHeight: 20`；空闲 `区间 lo – hi 单位`（`text.sm` `muted` 等宽）；活动标签 `text.sm` medium 500 `tone-ink`、`·` `faint`、数值 `text.sm` semibold 600 `tone-ink` 等宽、可选 `·` + 标签 `muted` |
| 图例 | 横向、居中、`gap: 4`：格式化 `lo` / `hi` 文本（`text.sm` `faint` 等宽）夹 5 个 14×10pt 色块，圆角 `round(radii.sm × 0.35)`（默认 2pt），1pt `tone-border-subtle`、`surface-muted` 底；默认填充 `tone-chart-seq-1..5`，自定义 `colorVar` 填充透明度 `[0, 0.16, 0.36, 0.64, 0.94]`（设置 `colorVar` 时 0 级隐藏） |
| 网格布局 | 标签列 `56..84pt` + 数据列 `36pt+`，4pt 间距；`width ≥ 84 + 列数 × 40` → 标签 84pt、单元等分剩余宽度；`56 + 列数 × 40 ≤ width` → 标签 84→56pt 收缩、单元保持 36pt；更窄 → 内容宽 `56 + 列数 × 40`，在 `Scroll`（`horizontal`、`scrollbar={false}`、底部内距 4）内横向滚动 |
| 行几何 | 表头行 24pt（20pt 行高 + 4pt 底部内距）+ 数据行 32pt，行间距 4pt；总高 `24 + 4 + 行数 × 32 + (行数 − 1) × 4 + 4` |
| 表头标签 | 角落空白 `role="columnheader"` 标签 `"Row"` / `"行"`；X 标签 13pt 居中等宽截断，悬停列字重 600 `tone-ink` 否则 500 `faint`；Y 标签右对齐、末尾内距 8pt，悬停行字重 600 `tone-ink` 否则 500 `muted` |
| 单元 | `role="cell"`、宽为计算单元宽、高 32pt、圆角 `radii.sm`、1pt 边框（活动 `tone-ink` / 十字线 `tone-border-strong` / 空闲 `tone-border-subtle`）、`surface-muted` 底、`overflow: hidden`，可点击时指针光标 |
| 单元填充 | 值为背景的绝对定位铺满层：默认按等级 `tone-chart-seq-1..5`（全透明）；自定义 `colorVar` 经 `resolveChartColor` 解析并以 `0`（无值）/ `0.05`（比例 0）/ `0.1 + ratio × 0.84` 透明度叠加 |
| 单元数值 | `text.sm` medium 500 等宽、位于填充之上（`zIndex: 10`），颜色取墨色 token（`tone-ink` / `on-warning` / `on-primary` / `on-accent`） |
| 焦点环 | 漫游单元上的双环聚焦光晕（`boxShadow`）+ `radii.sm` |
| 空状态 | 全宽盒、`minHeight: 140`、`radii.lg`、1pt `tone-border`、`subtle` 填充、`role="image"` 且标签为 `ariaLabel ?? "Matrix heatmap"` / `"矩阵热力图"`，`text.sm` `muted` 文本 `emptyLabel ?? "No data"` / `"暂无数据"`；任一标签列表为空时显示 |

## 范围、等级、填充与墨色

- **范围**：有限单元值给出 `lo..hi`（空/全非有限 → `0..1`）；`minValue`/`maxValue` 为有限数时替换边界；`span = hi − lo || 1`。
- **比例**：`(value − lo) / span` 钳制到 `0..1`；缺失/非有限值视为 `0`。
- **等级**：`min(4, floor(ratio × 4.999))` → 默认调色板单元和色块使用 `tone-chart-seq-1..5`。
- **填充透明度**（`colorVar`）：无值 `0`，比例 0 为 `0.05`，其余 `0.1 + ratio × 0.84`（最大值 → `0.94`）。
- **墨色 token**（`matrixHeatmapInkToken`）：默认调色板 0–2 级用 `tone-ink`，3 级 `on-warning`，4 级 `on-primary`；提供 `colorVar` 时填充透明度低于 `0.56` 用 `tone-ink`，随后琥珀类 token（`chart-6` / `warning`）用 `on-warning`，饱和中深色 token（`chart-4/5/7/8`、`accent`、`danger`、`info`、`success`）用 `on-accent`，其余 `on-primary`。不带 `--`/`var()` 的 token 名也按同样方式归一化。
- **单元解析**：单元以 `"x:y"` 为键、后写覆盖；超出标签范围的坐标仍参与定义域（Tone 语义），但不会渲染到网格。

## 交互、键盘与无障碍

- **悬停 / 聚焦**：进入单元设置活动坐标（更新读数、ink 边框、同行/列十字线边框、表头字重/颜色与 `accessibilityState.selected`）；离开时仅在仍为该单元时清除；聚焦单元时激活，失焦清除。
- **漫游焦点**：仅当前坐标单元 `focusable`；Tab 进入，ArrowRight/Left 横向步进，ArrowDown/Up 纵向步进（钳制），Home → 首列，End → 末列；通过保存的 `ViewRef` 聚焦并 0ms 重试；忽略 IME 组合态按键。
- **激活**：指针按下（`clickCount > 0`）或 Enter/Space 以 `{ ...rawCell, xLabel, yLabel }` 调用 `onCellClick`（原始单元可含非有限值；无原始单元的坐标不响应）并把漫游目标移到该单元。键盘激活带来的 `clickCount === 0` 按下事件会被忽略，避免双触发。
- **无障碍**：网格 `role="grid"` 标签 `ariaLabel ?? "2D matrix heatmap"` / `"二维矩阵热力图"`，`role="row"` 行，角落与 X 标签 `role="columnheader"`，Y 标签 `role="cell"`（NSH 无 `rowheader` 角色），单元 `role="cell"` 标签 `"<y> × <x>: <值|—>[ 单位]"`，活动单元带 `accessibilityState.selected`，读数为礼貌实时区域。

## API —— `ToneMatrixHeatmap`

| Prop | 类型 | 说明 |
|---|---|---|
| `xLabels` | `string[]` | 列标签（X 轴） |
| `yLabels` | `string[]` | 行标签（Y 轴） |
| `cells` | `ToneMatrixHeatmapCell[]` | `{ x, y, value, label? }`；同 `"x:y"` 后写覆盖 |
| `colorVar` | `string` | 自定义填充色（token、`var(--token)`、`#hex`、`rgb()`/`hsl()`）；启用逐格透明度填充及琥珀/深色墨色规则 |
| `showValues` | `boolean = true` | 在单元内显示格式化数值 |
| `valueFormatter` | `(value: number) => string` | 单元数值、读数、图例端点、aria 标签；默认 `formatToneNumber(v, { locale })` |
| `unitLabel` | `string` | 追加到读数数值、图例端点、aria 标签与范围文本 |
| `minValue` / `maxValue` | `number` | 定义域上下界覆盖（有限数） |
| `onCellClick` | `(cell: ToneMatrixHeatmapCell & { xLabel: string; yLabel: string }) => void` | 指针点击 / Enter / Space 激活 |
| `ariaLabel` | `string` | 网格与空状态盒的无障碍名称 |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案 locale（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-top`、`-readout`、`-range`、`-active-label`、`-active-sep`、`-active-value`、`-active-note-sep`、`-active-note`、`-legend`、`-legend-lo`、`-legend-hi`、`-swatch-<lvl>`、`-swatch-fill-<lvl>`、`-scroll`、`-grid`、`-head-row`、`-corner`、`-x-<n>`、`-row-<n>`、`-y-<n>`、`-cell-<x>-<y>`、`-cell-fill-<x>-<y>`、`-cell-value-<x>-<y>`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

NSH 差异：静态边框/填充（无颜色过渡），单元为可聚焦 View（`role="cell"`）+ 漫游焦点而非 HTML button，Y 标签使用 `role="cell"`（NSH 无 `rowheader` 角色），以测量容器宽度替代 CSS grid 轨道算法，`data-tone-*` / 任意 HTML 透传不适用。

## Look 导出与纯函数

`packages/tone/src/looks/matrix-heatmap.ts`（同时从 `nsh-tone/charts` 导出）：

- 类型：`ToneMatrixHeatmapCell`、`MatrixHeatmapRange`、`ResolvedMatrixHeatmapCell`、`MatrixHeatmapLayout`、`MatrixHeatmapCopy`、`MatrixHeatmapCoord`、`MatrixHeatmapLookOptions`、`MatrixHeatmapColumn`。
- 常量：`MATRIX_HEATMAP_DEFAULT_WIDTH = 480`、`MATRIX_HEATMAP_LABEL_MIN_WIDTH = 56`、`MATRIX_HEATMAP_LABEL_MAX_WIDTH = 84`、`MATRIX_HEATMAP_CELL_MIN_WIDTH = 36`、`MATRIX_HEATMAP_CELL_HEIGHT = 32`、`MATRIX_HEATMAP_GAP = 4`、`MATRIX_HEATMAP_HEADER_LINE_HEIGHT = 20`、`MATRIX_HEATMAP_HEADER_PAD_BOTTOM = 4`、`MATRIX_HEATMAP_SCROLL_PAD_BOTTOM = 4`、`MATRIX_HEATMAP_SWATCH_WIDTH = 14`、`MATRIX_HEATMAP_SWATCH_HEIGHT = 10`、`MATRIX_HEATMAP_SWATCH_RADIUS_FACTOR = 0.35`、`MATRIX_HEATMAP_EMPTY_MIN_HEIGHT = 140`、`MATRIX_HEATMAP_OPACITIES = [0, 0.16, 0.36, 0.64, 0.94]`、`MATRIX_HEATMAP_LEVEL_COUNT = 5`、`MATRIX_HEATMAP_LEVEL_STEPS = 4.999`、`MATRIX_HEATMAP_FILL_MIN_OPACITY = 0.05`、`MATRIX_HEATMAP_FILL_BASE_OPACITY = 0.1`、`MATRIX_HEATMAP_FILL_SCALE = 0.84`、`MATRIX_HEATMAP_INK_CONTRAST = 0.56`。
- 纯函数：`matrixHeatmapKey`、`computeMatrixHeatmapRange`、`matrixHeatmapRatio`、`matrixHeatmapLevel`、`matrixHeatmapFillOpacity`、`matrixHeatmapSeqToken`、`matrixHeatmapInkToken`、`resolveMatrixHeatmapCells`、`matrixHeatmapCellLookup`、`computeMatrixHeatmapLayout`、`nextMatrixHeatmapCoord`、`matrixHeatmapCellLabel`、`resolveMatrixHeatmapCopy`、`matrixHeatmapLook(options)`。
