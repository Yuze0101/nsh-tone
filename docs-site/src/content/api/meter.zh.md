---
title: Meter 用量仪表条
description: ToneMeter — Tone UI 标量仪表条，基于 NSH View + looks/meter.ts meterGaugeLook：13pt/500 标签与 13pt/600 等宽数字读数、6/10/14pt 药丸轨道（tone-bg-muted）、语义填充（neutral/accent/info/success/warning/destructive/ai + usage/completion 阈值映射）、2–24 段透明遮罩缺口、阈值刻度（上下各伸出 3pt）与带标签图例、format/formatValue 读数、min/max 夹取、无障碍 progressbar 值与 ±3pt 刻度。
order: 52
group: core
---

# Meter 用量仪表条

`ToneMeter` 是 Tone 的标量测量仪表（配额、容量、评分等非交互读数）：顶部
标题行左侧为 13pt/500 `tone-ink-secondary` 标签、右侧为 13pt/600 `tone-ink`
等宽数字读数，下方是 `tone-bg-muted` 药丸轨道及按比例填充的语义色条，
可选阈值刻度与图例。外观来自 `looks/meter.ts` 的 `meterGaugeLook` 与
`meterGaugeFill`，直接以 NSH `View`/`Text` 构建（不使用基座 `Progress`，
因为它是针对不确定任务进度的进度条，而 Meter 是带 `min/max`、阈值色与
刻度的标量仪表）。

- **根布局**：`width: "100%"`、`minWidth: 0`、纵向 `gap: 6`；标题行
  `flexDirection: "row"`、居中对齐、`space-between`、`gap: 8`。标签单行截断，
  读数不收缩（`flexShrink: 0`）。无 `label` 且 `showValue` 为 `true`
  （默认）时仍渲染标题行，用空占位把读数对齐到右侧；`showValue={false}`
  且无 `label` 时完全省略标题行。
- **读数**：`showValue` 默认 `true`。优先级：`formatValue(clamped, percent)`
  → `format`（`Intl.NumberFormatOptions`，运行时支持 `Intl.NumberFormat`
  时按 `locale`（`zh` → `zh-CN`）格式化夹取后的 `value`，否则回退到
  `maximumFractionDigits`/整数的简单格式化）→ 默认显示四舍五入百分比
  `"{pct}%"`。`percent = round((clamped - min) / safeSpan * 100)`，
  `safeSpan = max > min ? max - min : 100`。Tone 原实现的滚动数字动画
  未实现（直接显示整数百分比）。
- **轨道与填充**：尺寸 `sm` **6pt** / `md` **10pt**（默认）/ `lg`
  **14pt**；轨道宽 100%、`overflow: hidden`、背景 `tone-bg-muted`（浅
  `#09090b0b` / 深 `#ffffff13`），圆角无分段时 **9999**（药丸）、有分段时
  `radii.sm` **6pt**。填充为同高同圆角的子视图，`width: "100%"` 并以
  `transform: scaleX(ratio)`（`ratio = clamp((clamped - min) / safeSpan,
  0, 1)`，`transformOrigin: "left center"`）表示占比；背景色按解析后的
  语义色，`transform`/`background-color` 220ms 过渡（遵守 reduced/instant
  动效轴）。因为使用 `scaleX`，指示器布局宽度始终等于轨道宽，视觉宽度按
  比例缩放（与 Tone 的 GPU `scaleX` 一致）。
- **语义色与阈值映射**：`neutral` → `tone-primary`；`accent` →
  `tone-accent`；`info` → `tone-info`；`success` → `tone-success`；
  `warning` → `tone-warning`；`destructive` → `tone-danger`；`ai` →
  `tone-primary`。特殊 `tone="usage"`（越高越危险）：`pct >= 90` →
  `destructive`、`>= 70` → `warning`、其余 `success`；`tone="completion"`
  （越高越健康）：`pct >= 75` → `success`、`40–74` → `warning`、其余
  `destructive`。`min` 默认 0、`max` 默认 100，`value` 夹取到 `[min, max]`
  且非有限数按 `min` 处理。
- **分段（`segments`）**：给出有限数时夹取并四舍五入到 **2–24**，为 0 时不
  分段。分段通过轨道 `maskImage` 上的 `linear-gradient(to right, …)`
  在每个分段边界切出透明缺口（贯穿轨道与填充，与背景表面无关），轨道与
  填充同时改用 6pt 圆角。Tone 使用 `calc(x% ± 1px)` 精确 1px 缺口；NSH
  渐变解析器只接受百分比或长度（无 `calc`），这里以 **0.25%** 宽度近似
  1pt 缺口（在 480pt 宽轨道上约 1.2pt）。
- **阈值（`thresholds`）**：每项 `{ value, tone?, label? }` 的 `pct` 夹取
  到 0–100，仅保留 `0 < pct < 100` 的阈值。轨道外层为相对定位容器，
  刻度以 `left: "{pct}%"` 绝对定位、`width: 2`、`top/bottom: -3`（上下各
  伸出轨道 3pt）、`borderRadius: 9999`、颜色 `tone`（默认 `neutral` 映射
  色）、`transform: translateX(-50%)` 居中，层对辅助技术隐藏
  （`accessibilityElementsHidden`）且不接收指针。带 `label` 的阈值渲染在
  轨道下方图例行：右对齐、可换行、`gap: 12`；每项为 2×10pt 色条 +
  13pt `tone-ink-muted` 等宽标签。
- **无障碍值**：根 `role="progressbar"`，`accessibilityValue` 提供
  `{ min, max, now: clamped }`，`showValue` 为真时另附 `text` 为显示的读数
  文本（如 `"68%"` 或 `formatValue` 结果）。可访问名优先级：
  `accessibilityLabel` → `ariaLabel` → `"aria-label"` → `label` →
  `locale` 以 `zh` 开头时 `"仪表"`，否则 `"Meter"`。
- **与 Tone 的差异**：NSH `AccessibilityRole` 无 `meter`，根角色使用
  `progressbar`（带 min/max/now/value 文本）；无滚动数字动画（静态整数
  百分比）；分段缺口用 0.25% 近似而非 1px `calc`；`locale` 为字符串属性
  而非全局 Tone locale（仅影响默认名称与 `Intl` 标签）；`format` 在
  `Intl` 不可用时回退简单格式化；未暴露 `ref`/`className`（使用
  `class`）。额外提供 `accessibilityLabel`、`testID`、`style`、`class`。

## 用法

```tsx
import { signal } from "nsh";
import { ToneMeter } from "nsh-tone";

const usage = signal(68);

<ToneMeter
  testID="volume"
  value={usage()}
  max={100}
  tone="usage"
  label="Persistent volume"
  showValue
/>;

// 小号轨道、完成度阈值与图例、自定义读数
<ToneMeter
  value={72}
  tone="completion"
  size="sm"
  label="Rollout"
  thresholds={[
    { value: 40, tone: "warning", label: "40%" },
    { value: 75, tone: "success", label: "75%" },
  ]}
/>;

// 分段（5 段）、lg 14pt、自定义 formatValue
<ToneMeter
  value={50}
  min={0}
  max={200}
  size="lg"
  segments={5}
  tone="accent"
  label="Segmented"
  formatValue={(v, p) => `${v} of 200 · ${p}%`}
/>;

// 数字格式化、禁用读数、纯刻度与中文默认名称
<ToneMeter value={1234.5} max={2000} tone="info" label="Quota" format={{ maximumFractionDigits: 1 }} />;
<ToneMeter value={42} showValue={false} ariaLabel="Bare gauge" thresholds={[{ value: 50, tone: "warning" }]} />;
<ToneMeter value={42} locale="zh" showValue />; // 可访问名 "仪表"，读数 "42%"
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | — | 当前读数；夹取到 `[min, max]`，非有限数按 `min` 处理。 |
| `min` | `number` | `0` | 量程下界。 |
| `max` | `number` | `100` | 量程上界；`max <= min` 时跨度按 100 计算。 |
| `label` | `string` | — | 标题行左侧标签。 |
| `showValue` | `boolean` | `true` | 是否显示右侧读数（无标签时标题行仍显示读数）。 |
| `format` | `Intl.NumberFormatOptions` | — | 读数的数字格式（`formatValue` 优先）。 |
| `formatValue` | `(value: number, percent: number) => string` | — | 自定义读数文本。 |
| `tone` | `"neutral" \| "accent" \| "info" \| "success" \| "warning" \| "destructive" \| "ai" \| "usage" \| "completion"` | `"neutral"` | 填充色族；`usage` 高值危险、`completion` 高值健康。 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 轨道高度 6 / 10 / 14pt。 |
| `segments` | `number` | — | 离散段数（夹取到 2–24），用透明遮罩切出缺口。 |
| `thresholds` | `ReadonlyArray<ToneMeterThreshold>` | — | 阈值 `{ value, tone?, label? }`；刻度 + 可选图例。 |
| `ariaLabel` | `string` | — | 无 `label` 时的可访问名（默认 `"Meter"`/`"仪表"`）。 |
| `"aria-label"` | `string` | — | `ariaLabel` 的 Tone 兼容别名。 |
| `accessibilityLabel` | `string \| null` | — | 可访问名（最高优先级）。 |
| `locale` | `string` | `"en"` | 默认名称语言（`zh` 开头 → `"仪表"`）与 `Intl` 标签。 |
| `testID` | `string` | — | 根标识；子项 `${testID}-label`、`-value`、`-track`、`-indicator`、`-tick-${index}`、`-legend-${index}`。 |
| `style` | `Live<ViewStyle>` | — | 追加到根样式。 |
| `class` | `string` | — | 根类名。 |

导出：`ToneMeter`（默认导出同名）、`ToneMeterProps`、`ToneMeterTone`、
`ToneMeterSemanticTone`、`ToneMeterSize`、`ToneMeterThreshold`。look：
`looks/meter.ts` 的 `meterGaugeLook({ style })` 返回 `rootStyle`、
`headerStyle`、`labelStyle`、`valueStyle`、`trackWrapStyle`、
`trackStyle(height, segments)`、`indicatorStyle(height, tone, segments, ratio)`、
`ticksStyle`、`tickStyle(pct, tone)`、`legendStyle`、`legendItemStyle`、
`legendSwatchStyle(tone)`、`legendTextStyle`，以及 `meterGaugeFill(tone)`、
`METER_GAUGE_HEIGHTS`、`MeterGaugeTone`；全部已从 `nsh-tone` 导出。

## 状态与 Token（实测）

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 轨道 | `tone-bg-muted` `#09090b0b` | `#ffffff13` |
| neutral / ai 填充 | `tone-primary` `#09090bff` | `#fafafaff` |
| accent 填充 | `tone-accent` `#09090bff` | `#fafafaff` |
| info 填充 | `tone-info` `#2563a8ff` | `#1273c4ff` |
| success 填充 | `tone-success` `#1a7e64ff` | `#237f66ff` |
| warning 填充 / 刻度 | `tone-warning` `#b87700ff` | `#ffc53dff` |
| destructive 填充 | `tone-danger` `#ce2d32ff` | `#cb3c41ff` |
| 标签 | `tone-ink-secondary` `#323236ff`，13pt/500 | `#d4d4d8ff` |
| 读数 | `tone-ink` `#09090bff`，13pt/600 tabular | `#fafafaff` |
| 图例文字 | `tone-ink-muted`，13pt tabular | 同 token 深色值 |

实测（600×900 桌面 Linux，480pt 宽仪表）：usage 根位于 `(20, 51)`、
480×**31pt**；标签 13pt/500 `#323236ff`，读数 `68%` 13pt/600
`#09090bff`；轨道 `(20, 72)` 480×**10pt**、圆角 `[9999,9999,9999,9999]`、
背景 `#09090b0b`；指示器高 10pt、圆角 9999、`tone="usage"` 68%（<70）
解析为 success `#1a7e64ff`；推进到 93% 后读数 `93%`、颜色变为
destructive `#ce2d32ff`（指示器布局宽仍为轨道宽，视觉按 `scaleX` 缩放）。
completion 72% 的 sm 轨道高 **6pt**，填充 warning `#b87700ff`；40% 刻度
`(212, 115)` 2×**12pt**（轨道 y=118 上下各伸出 3pt）、75% 刻度 x=380，
颜色分别 `#b87700ff` / `#1a7e64ff`，图例文本 `40%`、`75%`；越界阈值 0/100
被过滤，裸仪表仅保留 50% 刻度 `(260, 297)` 2×16pt。`size="lg"`
`segments={5}` 的 0–200 读数 50：轨道高 **14pt**、轨道与填充圆角
`[6,6,6,6]`，读数 `50 of 200 · 25%`，accent 填充 `#09090bff`，分段缺口在
截图中可见；`format={{ maximumFractionDigits: 1 }}` 的 1234.5 读数
`1,234.5`，info 填充 `#2563a8ff`；夹取 999/50 → `100%`、destructive
`#ce2d32ff`；`showValue={false}` 无读数文本，`locale="zh"` 裸读数的可访问名
为 `仪表`。深色切换后轨道 `#ffffff13`、success `#237f66ff`、warning
`#ffc53dff`、info `#1273c4ff`、标签 `#d4d4d8ff`、读数 `#fafafaff`，切回
浅色恢复。

## 无障碍与键盘

- 根为 `role="progressbar"`（Tone 使用 ARIA `meter`，NSH 角色集无
  `meter`），`accessibilityValue` 提供 `min`/`max`/`now` 及（`showValue`
  时）`text`；实测 `role=progressbar`、标签 `Persistent volume`、值
  `"68%"`；`ariaLabel="Warning gauge"` 覆盖无标签读数；`locale="zh"` 默认
  名 `仪表`；`showValue={false}` 时无值文本（实测 `value` 为空）。阈值刻度
  与图例色条对辅助技术隐藏（`accessibilityElementsHidden`），只有图例文字
  可读。
- 键盘：Meter 是非交互读数，不进入 Tab 焦点、不响应按键；其数值通过
  `accessibilityValue` 与可选读数文本暴露给读屏。状态变化（父信号更新
  `value`）即时反映到读数文本、无障碍值与填充颜色/比例（实测 68%→93%）。
- 指针/触屏：纯展示，不拦截按压；画廊通过外部按钮预设切换读数与完成度。

## 审计与验证

- 组件测试：`tests/components/meter.test.tsx` **3/3**（入口
  `tests/components/entries/meter.tsx`，浅/深 600×900 桌面 Linux）：
  1. usage 仪表：`role=progressbar`/标签/值 `"68%"`，标题 13pt/500 与
     13pt/600 token，根与轨道宽 480、轨道高 10、圆角 9999、轨道背景
     `#09090b0b`、填充 success `#1a7e64ff`；按压外部 Bump 后 93% 文字出现、
     可访问值 `"93%"`、填充变 destructive `#ce2d32ff`。
  2. completion 72% warning + sm 高 6；两条阈值刻度 x/y/尺寸/颜色、图例
     文本 `40%`/`75%`；越界阈值过滤与裸仪表无标题行/仅 50% 刻度/可访问名；
     `locale="zh"` 默认名 `仪表` 与读数 `"42%"`；分段 lg 高 14、圆角 6、
     自定义 `formatValue` 读数、accent 填充；`format` 输出 `"1,234.5"` 与
     info 填充；999→100% destructive；下夹取 -5→10 无值且无读数文本、
     标签 `Clamped`、可访问名 `Warning gauge`。
  3. 深色切换：轨道、success/warning/info 填充、标签与读数 token 变化并
     恢复。
- 画廊：`gallery/src/demos/meter.tsx` 位于新 **Meter 用量仪表条卡片**
  （TabsMeterSection 之后）：节点配额卡（状态行 `demo-meter-status`、
  配额行 `demo-meter-quota`、usage 主仪表、42% sm 缓存仪表、Healthy/
  Elevated/Critical 预设按钮）与 5 段 completion 仪表（40%/75% 阈值图例、
  `Advance +15%` 按钮）；`gallery/App.test.tsx` **3/3** 通过（触屏：
  预设 72 → `usage 72% · completion 72%` 且读数为 `72%`；Advance →
  `completion 87%` 且填充变为 success `#1a7e64ff`）。新增卡片改变
  flex-wrap 排布，画廊 headless 高度 7500→**7160**，Web 截图
  1100×7050→**1100×6840**（页脚完整可见）。
- 截图：`docs/screenshots/meter/{light,dark}.png`（760×440）：配额卡含
  两组 usage 药丸（68% / 42%）、预设按钮、5 段 completion 72% warning
  填充（可见透明分段缺口）、40%/75% 阈值刻度与图例；深浅色均已目视复查，
  `docs/screenshots/gallery/{light,dark}.png` 重拍并检查页脚。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **206 文件 0 违规**
  （0 MUST · 0 SHOULD）；look/UI/demo/shot 无颜色字面量。全量 harness
  `node scripts/run-tests.ts` **ALL PASS 17/17**。
