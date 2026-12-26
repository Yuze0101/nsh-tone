---
title: Token 用量条
description: ToneTokenMeter —— Tone UI 的上下文窗口用量计，适配到 NSH View、`nsh/base` Button、ToneProgressRing、TonePopover 与 ToneButton：紧凑的自适应宽度触发器（`surface` 底色 + 1pt `tone-border`、10pt 圆角、10×4pt 内边距），内含 16pt 用量圆环（≥85% danger、≥68% warning，其余根墨色）、13pt/600 tabular 墨色百分比、13pt tabular muted 紧凑 `已用 / 上限` 计数，以及 1pt 左分隔线后的可选 13pt faint `$N.NNN` 费用芯片；触发器开关 288pt 弹层（14pt 内边距、10pt 圆角、弹层阴影），内含标题 + 可选等宽模型徽章、8pt 胶囊占比条（四段累计：系统 `chart-1`、历史 `chart-2`、文件 `chart-4`、输出 `chart-3`）、四行分解（8pt 圆点、13pt secondary 标签、13pt/500 墨色紧凑计数）、三格遥测条（缓存命中、预估费用、吞吐）与可选全宽「管理上下文预算」按钮。
order: 136
group: core
---

# Token 用量条

`ToneTokenMeter` 是 Tone 的**上下文窗口用量计**：紧凑芯片含迷你进度环、百分比、紧凑计数与可选费用，点击展开弹层显示模型、分段上下文分解、遥测（缓存命中、预估费用、吞吐）与上下文预算托盘入口。Tone 使用 React `useMemo`、SVG 圆环、GPU 合成累计 `scaleX` 图层、`TonePopover`、`ToneButton` 与 Tailwind 间距实现；在 NSH 上，look 层承载所有纯百分比 / 紧凑计数 / 分解 / 分段 / 格式化逻辑、文案与令牌样式，`ui/token-meter.tsx` 组合 `View`、`Text`、`Button`（`nsh/base`）、`ToneProgressRing`、`TonePopover` 与 `ToneButton`。

`looks/token-meter.ts` 导出类型、常量、纯函数与 `tokenMeterLook`；`ui/token-meter.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 触发器 | 横向（居中、8pt 间距），10×4pt 内边距，`radii.md`（10）圆角，1pt `tone-border` 边框，`surface` 底色；微动效 `border-color` 过渡；悬停 `tone-border-hover`，聚焦环，按下 0.86 不透明度；触屏 8pt 命中扩展，指针设备无扩展 |
| 圆环 | 16×16pt 不收缩容器（对无障碍隐藏），内含 `ToneProgressRing` xs 16pt、2.2pt 线宽；68% 以下 `neutral`（主墨色），68% 起 `warning`，85% 起 `destructive` |
| 百分比 | 无衬线 13pt/600/19.5 `tone-ink` tabular `N%`（取整并钳制在 0–100） |
| 计数 | 无衬线 13pt/19.5 `tone-text-muted` tabular `已用 / 上限`，紧凑格式（`48.2k / 128k`、`48.2k`、`1.0M`） |
| 费用芯片 | 仅当 `estimatedCostUsd` 有定义：13pt/19.5 `tone-text-faint` tabular `$N.NNN`，左 1pt `tone-border` 分隔线与 8pt 起始内边距 |
| 弹层卡片 | `TonePopover` 位于 `bottom` 侧，按 `start` / `center` / `end` 对齐（默认 `end`），8pt 偏移，宽 288pt，14pt 内边距，10pt 圆角，1pt `tone-border`，弹层底色与阴影 |
| 主体 | 纵向，12pt 间距（`minWidth: 0`），内宽 258pt |
| 头部 | 横向（居中、两端对齐、8pt 间距），含无衬线 14pt/600/21 `tone-ink`「上下文用量」/「Context Usage」；设置 `model` 时右侧显示等宽 13pt/19.5 `tone-text-secondary` 徽章，`muted` 底色、6pt 圆角、6×2pt 内边距 |
| 分段占比条 | 8pt 高全宽胶囊轨道（9999 圆角、裁剪、`muted` 底色），四个绝对定位满尺寸图层按逆序绘制（`output`、`files`、`history`、`system`），各自以 `scaleX(累计比例)` 从左中心水平缩放，时长取 panel 动效 |
| 分段颜色 | 系统 `tone-chart-1`、历史 `tone-chart-2`（浅色 `#52525b` / 深色 `#a1a1aa`）、文件 `tone-chart-4`（橙）、输出 `tone-chart-3`（浅色 `#8c8c91` / 深色 `#71717a`） |
| 分解行 | 纵向，6pt 间距；每行为两端对齐横向（8pt 间距），左侧 8pt 圆形圆点（圆角 4）+ 无衬线 13pt/19.5 `tone-text-secondary` tabular 标签，右侧 13pt/19.5/500 `tone-ink` tabular 紧凑计数；行顺序为系统提示 / 对话历史 / 上下文文件 / 模型输出（英文 System / History / Files / Output） |
| 遥测条 | 仅当 `cacheHitRate`、`estimatedCostUsd`、`tokensPerSec` 任一有定义：三个等宽（`flexBasis: 0`）居中单元格（8pt 间距），顶部 1pt `tone-border` 分隔线与 10pt 顶部内边距；每格纵向排列 13pt/19.5 `tone-text-faint` 居中标签与 14pt/600/21 `tone-ink` tabular 居中数值（缓存命中 / 预估费用 / 吞吐；英文 Cache / Cost / Speed） |
| 遥测数值 | 缓存：`normalizeTokenMeterPct(cacheHitRate)` + `%`；费用：`$N.NNN`；吞吐：`N t/s` |
| 托盘区 | 仅当提供 `onOpenTray`：顶部 1pt `tone-border` 分隔线与 10pt 顶部内边距，内含全宽 sm secondary `ToneButton`，带 12pt `sliders-horizontal` 图标与「管理上下文预算」/「Manage context budget」标签 |

## 百分比、分解、分段与格式化逻辑

- **百分比**（`resolveTokenMeterPct`、`safeTokenMeterMax`）：分母为 `max(1, maxTokens)`；`maxTokens` 非有限回退 1，`usedTokens` 非有限按 0；比例取整并钳制到 `0–100`。`48200 / 128000` → `38`，`90000 / 128000` → `70`，`120000 / 128000` → `94`；`0 / 0` → `0`，`1 / 0` → `100`。
- **圆环阈值**（`resolveTokenMeterRingTone`、`resolveTokenMeterRingColorToken`）：`pct >= 85` → `destructive`（`tone-danger`），`pct >= 68` → `warning`（`tone-warning`），否则 `neutral`（主墨色，与 `tone-chart-1` 一致）。圆环由钳制后的百分比驱动 `ToneProgressRing`（`xs`，16pt 盒，显式 2.2pt 线宽）。
- **默认分解**（`resolveTokenMeterBreakdown`）：未提供 `breakdown` 时，`system = round(used × 0.14)`、`history = round(used × 0.32)`、`files = round(used × 0.42)`、`output = max(0, used − round(used × 0.88))`；`usedTokens` 非有限按 0。`48200` 得到 `6748 / 15424 / 20244 / 5784`（显示 `6.7k / 15.4k / 20.2k / 5.8k`）。显式 `breakdown` 原样使用（解析函数返回同一对象引用）。
- **分段**（`resolveTokenMeterSegments`）：按 `system`、`history`、`files`、`output` 顺序返回本地化标签、原始 token 数、颜色令牌与累计位置。执行 `acc += max(0, tokens / max(1, maxTokens))`，每段 `leftPct = min(1, 之前 acc) × 100`、`widthPct = (min(1, 新 acc) − 之前) × 100`，因此负值桶贡献 0、总量超出窗口时在 100% 截断、`maxTokens < 1` 或非有限时分母取 1。示例分解 `{4200, 18400, 21000, 4600}` 相对 128000 覆盖 `0–3.28125%`、`3.28125–17.65625%`、`17.65625–34.0625%`、`34.0625–37.65625%`；条形图层的 `scaleX` 使用累计比例 `(leftPct + widthPct) / 100`。
- **紧凑计数**（`formatCompactTokens`）：`>= 1,000,000` → `(n / 1,000,000).toFixed(1)M`；`>= 1,000` → `(n / 1,000).toFixed(n >= 100,000 ? 0 : 1)k`；其余直接字符串。`48200` → `48.2k`，`128000` → `128k`，`1000000` → `1.0M`，`999` → `999`。
- **比率归一化**（`normalizeTokenMeterPct`）：非有限 → 0；`(0, 1]` 区间值乘 100；随后取整并钳制到 `0–100`（`0.78` → `78`，`95` → `95`，`1` → `100`，`0` → `0`）。
- **格式化**（`formatTokenMeterCost`、`formatTokenMeterSpeed`）：费用用 `toFixed(3)` 加前缀 `$`（非有限 → `$0.000`）；吞吐渲染 `${value} t/s`（非有限 → `0 t/s`）。三个遥测属性任一非 `undefined`（含 `0`）时 `hasTokenMeterTelemetry` 为真；遥测条仍保留三个等宽槽位，因此单个指标占据前三分之一，与 Tone 的 `grid-cols-3` 一致。
- **触发器可访问名称**（`tokenMeterTriggerAriaLabel`）：`${pct}% ${紧凑已用} / ${紧凑上限}`，`estimatedCostUsd` 有定义时追加 ` ${cost}`（如 `38% 48.2k / 128k $0.140`），与去掉装饰圆环后的可见文本一致。
- **弹层与托盘行为**：触发器即 `TonePopover` 的 trigger；点击开关，点击外部或 Escape 关闭，`align` 控制相对触发器的 start / center / end 对齐。托盘按钮调用 `onOpenTray()` 并保持弹层打开（与 Tone 一致）；触觉与音效为空操作。
- **文案**（`resolveTokenMeterCopy`）：`zh*` → `上下文用量` / `系统提示` / `对话历史` / `上下文文件` / `模型输出` / `缓存命中` / `预估费用` / `吞吐` / `管理上下文预算`；否则 `Context Usage` / `System` / `History` / `Files` / `Output` / `Cache` / `Cost` / `Speed` / `Manage context budget`。`locale` 默认取 NSH `locale()`。
- **偏差**：SVG 圆环改为 `ToneProgressRing`（xs、16pt、2.2pt 线宽、440ms roll 动画，`role="progressbar"` 位于触发器隐藏容器内），而非 CSS `stroke-dashoffset` + panel 时长过渡；占比图层使用 `transform: scaleX` 在 panel 时长内按逆序绘制（视觉叠放与 Tone 的 GPU 累计图层一致）；触发器中的费用芯片始终显示（Tone 在 `sm` 断点以下隐藏）；弹层使用固定 14pt 内边距（Tone 的 `p-3.5`）与 288pt 宽度；遥测在指标少于三项时仍占三个等宽槽位；弹层开合为非受控（与 Tone 的 `TonePopover` 对齐，无 `open` / `onOpenChange` 属性）；`className` / `class` / `testID` / `style` 为 NSH 新增（`style` 合并到触发器）；不适用 `data-slot` 与任意 HTML 属性；触觉与音效为空操作。

## 无障碍

- 触发器是 `Button`（`role="button"`），可访问标签等于其可见文本（`38% 48.2k / 128k $0.140`），带聚焦环与 0.86 按下不透明度；圆环容器对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），读屏只读一次百分比、计数与费用。
- `TonePopover` 负责焦点与关闭：Escape 与点击外部关闭弹层，触发器切换开合；弹层卡片为具名表面（由 `TonePopover` 的 Popover 基础组件提供）。
- 分解行将颜色圆点（装饰）与文本标签、token 计数按阅读顺序排列；头部标题与可选模型徽章均为普通文本。
- 遥测条每格为普通标签 / 数值文本对（`Cache` `78%`、`Cost` `$0.140`、`Speed` `92 t/s`；中文为缓存命中 / 预估费用 / 吞吐）；未提供的指标槽位不渲染文本。
- 托盘按钮为 sm secondary `ToneButton`（`role="button"`，标签等于本地化可见文本），带 `sliders-horizontal` 图标与聚焦环。

## API —— `ToneTokenMeter`

| Prop | 类型 | 说明 |
|---|---|---|
| `usedTokens` | `number` | 上下文窗口已用 token 数（非有限在百分比 / 默认分解中按 0 处理） |
| `maxTokens` | `number` | 上下文窗口上限（`< 1` 或非有限时分母取 1）；同样以紧凑格式显示在触发器计数中 |
| `breakdown` | `ToneTokenBreakdown` | 显式 `{ system, history, files, output }`；省略时按 `usedTokens` 的 14% / 32% / 42% / 余量拆分 |
| `cacheHitRate` | `number` | `(0, 1]` 小数乘 100 或已是百分比，取整并钳制；显示缓存遥测格 |
| `estimatedCostUsd` | `number` | 美元费用，以 `$N.NNN` 显示在触发器芯片与费用遥测格 |
| `tokensPerSec` | `number` | 生成吞吐，以 `N t/s` 显示在吞吐遥测格 |
| `model` | `string` | 弹层头部可选的等宽模型徽章（空值隐藏） |
| `align` | `"start" \| "center" \| "end" = "end"` | 弹层相对触发器的对齐方式 |
| `onOpenTray` | `() => void` | 设置后渲染托盘区与全宽「管理上下文预算」按钮；按下时触发 |
| `locale` | `string` | 文案与数字 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 触发器附加 class |
| `testID` | `string` | 触发器 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 触发器附加样式，最后合并 |

### testID 后缀

- 触发器：`-trigger`、`-ring`、`-pct`、`-counts`、`-trigger-cost`（定义费用时）。
- 弹层卡片：`-popover`（`TonePopover` testID）、`-body`、`-header`、`-title`、`-model`（设置时）、`-bar`、`-bar-system`、`-bar-history`、`-bar-files`、`-bar-output`、`-breakdown`、`-row-system`、`-row-system-dot`、`-row-system-label`、`-row-system-tokens`，以及 `history`、`files`、`output` 的同名四槽。
- 遥测（任一遥测属性有定义时）：`-telemetry`、`-stat-cache`、`-stat-cache-label`、`-stat-cache-value`、`-stat-cost`、`-stat-cost-label`、`-stat-cost-value`、`-stat-speed`、`-stat-speed-label`、`-stat-speed-value`（标签 / 数值仅在提供指标时渲染，三个格子槽位始终存在）。
- 托盘（设置 `onOpenTray` 时）：`-tray`、`-open-tray`。

## Look 导出与纯函数

`packages/tone/src/looks/token-meter.ts`：

- 类型：`ToneTokenBreakdown`、`ToneTokenMeterAlign`、`ToneTokenMeterSegmentId`、`ToneTokenMeterSegment`、`ToneTokenMeterCopy`、`TokenMeterLookOptions`。
- 常量：`TOKEN_METER_RING_RADIUS = 6.5`、`TOKEN_METER_RING_STROKE = 2.2`、`TOKEN_METER_RING_SIZE = 16`、`TOKEN_METER_WARNING_PCT = 68`、`TOKEN_METER_DANGER_PCT = 85`、`TOKEN_METER_POPOVER_WIDTH = 288`、`TOKEN_METER_POPOVER_PAD = 14`、`TOKEN_METER_BODY_GAP = 12`、`TOKEN_METER_ROW_GAP = 6`、`TOKEN_METER_SECTION_PAD_TOP = 10`、`TOKEN_METER_BAR_HEIGHT = 8`、`TOKEN_METER_DOT_SIZE = 8`、`TOKEN_METER_TRIGGER_PAD_X = 10`、`TOKEN_METER_TRIGGER_PAD_Y = 4`、`TOKEN_METER_TRIGGER_GAP = 8`、`TOKEN_METER_TRIGGER_RADIUS = 10`、`TOKEN_METER_COST_PAD_START = 8`、`TOKEN_METER_ACTIVE_OPACITY = 0.86`、`TOKEN_METER_SYSTEM_RATIO = 0.14`、`TOKEN_METER_HISTORY_RATIO = 0.32`、`TOKEN_METER_FILES_RATIO = 0.42`、`TOKEN_METER_SYSTEM_TOKEN = "tone-chart-1"`、`TOKEN_METER_HISTORY_TOKEN = "tone-chart-2"`、`TOKEN_METER_FILES_TOKEN = "tone-chart-4"`、`TOKEN_METER_OUTPUT_TOKEN = "tone-chart-3"`。
- 纯函数：`resolveTokenMeterCopy`、`safeTokenMeterMax`、`resolveTokenMeterPct`、`formatCompactTokens`、`normalizeTokenMeterPct`、`resolveTokenMeterRingTone`、`resolveTokenMeterRingColorToken`、`resolveTokenMeterBreakdown`、`resolveTokenMeterSegments`、`formatTokenMeterCost`、`formatTokenMeterSpeed`、`hasTokenMeterTelemetry`、`tokenMeterTriggerAriaLabel`、`tokenMeterLook(options)`（响应式 `triggerStyle`、`triggerHoverStyle`、`triggerFocusVisibleStyle`、`triggerActiveStyle`、`hitSlop`、`ringWrapStyle`、`triggerPctStyle`、`triggerCountsStyle`、`triggerCostStyle`、`popoverStyle`、`bodyStyle`、`headerStyle`、`titleStyle`、`modelStyle`、`barStyle`、`barLayerStyle(segment)`、`breakdownStyle`、`breakdownRowStyle`、`breakdownLeftStyle`、`breakdownDotStyle(colorToken)`、`breakdownLabelStyle`、`breakdownValueStyle`、`telemetryStyle`、`telemetryCellStyle`、`telemetryLabelStyle`、`telemetryValueStyle`、`trayStyle`、`trayButtonStyle`、`barTrackToken`、`ink`、`secondaryInk`、`mutedInk`、`faintInk`）。
- `packages/tone/src/ui/token-meter.tsx` 额外导出 `ToneTokenMeter`、`ToneTokenMeterProps`、`TokenMeter` / `TokenMeterProps` 别名，并重导出上述常量、函数与类型。
