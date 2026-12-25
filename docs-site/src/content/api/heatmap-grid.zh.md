---
title: 热力矩阵图
description: ToneHeatmapGrid —— Tone UI 的活动热力图适配到 NSH：原生 View 单元格组成 7 行（周日–周六）日历网格并置于横向 `Scroll`（12×12pt 单元、4pt 间距、半小圆角、`surface-muted` 底色、细边框），按序数图表调色板划分为 5 个强度等级；头部显示悬停/聚焦读数（`数值 单位 · 日期 · 标签` 或格式化总值）与 少–多 图例；支持漫游键盘焦点（Tab 进入当前格；上下键按天、左右键按周步进、Home/End 跳转）以及带边框的 subtle 空状态盒。
order: 123
group: core
---

# 热力矩阵图

`ToneHeatmapGrid` 是 Tone 的**活动热力图**：类 GitHub 日历网格，7 个星期行（周日..周六）× 周列，每天一个 12×12pt 单元格并按活动计数着色。首周按 `data` 中第一个 ISO `YYYY-MM-DD` 日期的 UTC 星期补空，使首个单元格落在真实星期位、网格按列逐周排布。网格上方头部空闲时显示格式化总值（`770 events`），悬停或聚焦单元格时切换为该格读数（`4 events · 2026-01-01 · Release`），右侧是 5 个 10pt 色块的 `Less`–`More` 图例。

NSH 没有 HTML button，因此 `looks/heatmap-grid.ts` 计算统计、等级、日历网格、键盘目标、文案与样式，`ui/heatmap-grid.tsx` 在横向 `Scroll` 中用原生 `View`/`Text` 渲染单元格（桶位 data/—）。从 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel 导出。

## 布局几何与 token

| 元素 | 取值 |
|---|---|
| 根容器 | `width: 100%`，纵向，`gap: 12`；可选 `style` 最后合并 |
| 头部 | 横向、可换行、两端对齐、`gap: 8`：左侧摘要行，右侧图例 |
| 摘要行 | 横向、可换行、居中、`gap: 4`：空闲时强值（`tone-ink`、半粗、等宽数字、13pt）+ 单位（`secondary`）；悬停时 `"<count> <unit>"`（原始计数，均为强值）+ `·`（`faint`）+ 日期（13pt 等宽 `secondary`）+ 可选 `·` + 标签（`secondary`） |
| 图例 | 横向、`gap: 4`：`Less` / `少`、5 个 10×10pt 色块（圆角 `0.35×` 小圆角、1pt `tone-border-subtle`、底色 `surface-muted`；等级 1–4 填充 `tone-chart-seq-2..5`）、`More` / `多`；文字 13pt `faint` |
| 滚动区 | 横向 NSH `Scroll`、`scrollbar={false}`、`width: 100%`、底部 4pt 内距；网格靠起始对齐（宽 `weekCount × 12 + (weekCount − 1) × 4`） |
| 网格 | 纵向、`gap: 4`、`role="grid"`、`accessibilityLabel` `"Activity heatmap"` / `"活动热力图"`；高度固定 `7 × 12 + 6 × 4 = 108pt` |
| 行 | 横向、`gap: 4`、`role="row"`；7 行，周日（第 0 行）至周六（第 6 行） |
| 单元格 | `12×12pt`、`flexShrink: 0`、圆角 `radii.sm × 0.5`、1pt `tone-border-subtle` 边框、`surface-muted` 底色、`overflow: hidden`；内部 `position: absolute; inset: 0` 按等级色填充（等级 1–4 → `tone-chart-seq-2..5`，等级 0 不填） |
| 活动格（悬停/聚焦） | 1pt `tone-ink` 边框、静态 `1.18×` 缩放、`zIndex: 10` |
| 聚焦环 | 标准双环聚焦光晕，`radii.sm × 0.5` |
| 前导补位 | 首个日期之前的空 12×12pt 单元格；对辅助技术隐藏（`role="cell"` + 隐藏） |
| 空状态 | `minHeight: 120`、全宽居中的 `radii.lg`（16）盒、1pt `tone-border`、`subtle` 填充、13pt `muted` 文本：`emptyLabel` ?? `"No data"` / `"暂无数据"`，`role="image"` 使用热力图 aria 标签 |

## 等级、统计与文案

- **计数钳制**：有限计数取 `max(0, count)`，否则 `0`；总值与等级使用钳制后的计数，悬停摘要显示原始 `cell.count`（与 Tone 一致）。
- **统计**：`maxCount = max(1, 最大钳制计数)`，`totalCount = 钳制计数之和`。空闲摘要用 `formatToneNumber` 格式化总值（千分位、U+2212 负号）。
- **等级**：`count ≤ 0` 为 `0`；否则 `r = count / maxCount`：`≤ 0.25` 等级 1、`≤ 0.5` 等级 2、`≤ 0.78` 等级 3，其余等级 4。Tone 的 `HEATMAP_OPACITIES = [0, 0.16, 0.36, 0.64, 0.94]` 对应等级索引；等级 1–4 在单元格与图例色块中均映射到 `tone-chart-seq-2..5`。
- **日历对齐**：首个 ISO `YYYY-MM-DD` 日期的 UTC 星期（0 = 周日）作为前导偏移；非 ISO 日期从 0 开始。`weekCount = max(1, ceil((leadOffset + data.length) / 7))`。
- **文案**：`en` → `{ Activity heatmap, No data, events, Less, More }`；`zh*` → `{ 活动热力图, 暂无数据, 次活动, 少, 多 }`。`unitLabel` 覆盖单位；`emptyLabel` 覆盖空状态文本。

## 交互、键盘与无障碍

- **指针**：悬停单元格显示该格读数与活动样式（边框 + 1.18× 缩放）；离开后清空并恢复总值。单元格响应 `onMouseEnter` / `onMouseLeave`。
- **漫游焦点**：只有当前格（`focusIdx`，初始 0，钳制到数据长度）可聚焦，因此 Tab 只进入网格一次（离开到下一个图表）。聚焦单元格同时作为焦点目标与悬停读数；失焦清空读数。
- **键盘**：ArrowDown → 下一天（+1）、ArrowUp → 上一天（−1）、ArrowRight → 下一周（+7）、ArrowLeft → 上一周（−7）、Home → 首格、End → 末格；目标均钳制在 `[0, data.length − 1]`。焦点移动更新漫游索引并在布局后重试聚焦（忽略输入法组合态按键）。
- **无障碍**：网格 `role="grid"`，行 `role="row"`，单元格 `role="cell"`，`accessibilityLabel` 为 `"<date>: <钳制计数> <unit>"`，`accessibilityState.selected` 反映活动（悬停/聚焦）单元格。补位单元格在空状态下对辅助技术隐藏；空状态盒为 `role="image"` 并使用热力图 aria 标签。

## API —— `ToneHeatmapGrid`

| Prop | 类型 | 说明 |
|---|---|---|
| `data` | `ToneHeatmapCell[]` | `{ date: string; count: number; label?: string }`；日期决定周对齐 |
| `unitLabel` | `string` | 读数单位；默认 `"events"` / `"次活动"` |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案语言（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-header`、`-summary-row`、`-summary`、`-summary-unit`、`-summary-sep`、`-summary-date`、`-summary-label-sep`、`-summary-label`、`-legend`、`-legend-less`、`-swatch-N`、`-legend-more`、`-scroll`、`-grid`、`-row-N`、`-pad-<row>-<col>`、`-cell-<idx>`、`-cell-fill-<idx>`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

NSH 差异：静态最终几何（活动缩放无过渡，1.18× 为静态值）；单元格为带漫游焦点的可聚焦 `role="cell"` View 而非 HTML button；横向溢出容器为隐藏滚动条的 NSH `Scroll`；`data-tone-*` / 任意 HTML 透传不适用。

## Look 导出与纯函数

`packages/tone/src/looks/heatmap-grid.ts`（同时从 `nsh-tone/charts` 导出）：

- 类型：`ToneHeatmapCell`、`HeatmapGridStats`、`HeatmapGridEntry`、`HeatmapGridWeekLayout`、`HeatmapGridCopy`、`HeatmapGridLookOptions`。
- 常量：`HEATMAP_OPACITIES = [0, 0.16, 0.36, 0.64, 0.94]`、`HEATMAP_CELL_SIZE = 12`、`HEATMAP_CELL_GAP = 4`、`HEATMAP_CELL_RADIUS_FACTOR = 0.5`、`HEATMAP_SWATCH_SIZE = 10`、`HEATMAP_SWATCH_RADIUS_FACTOR = 0.35`、`HEATMAP_ACTIVE_SCALE = 1.18`、`HEATMAP_EMPTY_MIN_HEIGHT = 120`、`HEATMAP_ROWS = 7`、`HEATMAP_LEVEL_RATIOS = [0.25, 0.5, 0.78]`、`HEATMAP_LEVEL_COUNT = 5`、`HEATMAP_WEEK_STEP = 7`、`HEATMAP_MONO_FONT`。
- 纯函数：`heatmapCellCount`、`computeHeatmapStats`、`heatmapCellLevel`、`heatmapLevelColorToken`、`heatmapLeadOffset`、`computeHeatmapWeekGrid`、`heatmapGridWidth`、`heatmapGridHeight`、`nextHeatmapIndex`、`resolveHeatmapGridCopy`、`heatmapGridLook(options)`。
