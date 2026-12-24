---
title: Progress 进度条
description: ToneProgress — Tone UI 线性进度条在 nsh/base Progress 上的实现：凹槽轨道、七种语义色填充、4/6/10pt 尺寸、标签与数值表头、max 刻度、自定义数值文本、indeterminate 呼吸与 progressbar 无障碍语义。
order: 18
group: feedback
---

# Progress 进度条

`ToneProgress` 包装 `nsh/base` `Progress`（`progressbar` 角色、0–100 范围与由 `value` 驱动的值、
`indeterminate` 时无值、指示器宽度为轨道占比），并套用 Tone meter 外观：

- **轨道 / 填充**：`looks/meter.ts` 的 `progressLook` —— 药丸轨道（`height` pt、
  `borderRadius: height / 2`、`tone-bg-muted`、裁剪溢出）与语义色填充（圆角同高、背景色 180ms 过渡）。
- **色系**：`primary` → `tone-primary`，`accent` → `tone-accent-solid`，`success` / `warning` /
  `danger` / `info` / `ai` → `tone-<tone>-solid`。
- **尺寸**：`sm` 4pt、`md` 6pt（默认）、`lg` 10pt；`height` 用显式点数覆盖。
- **表头**：可选左侧 `label`（`meterLabelStyle`：xs、`tone-ink-muted`）与右侧数值
  （`meterValueStyle`：xs、500、`tone-ink`、等宽数字）：`value / max` 的取整百分比，或
  `valueLabel` 原文（如 "12 of 16 MB"）。给出 `label`、`valueLabel` 或 `showValue` 为 true 时显示表头。
- **不确定进度**：`progressLook` 给指示器 `w-1/3 animate-pulse motion-reduce:animate-none`；基座
  `Progress` 保持 `progressbar` 角色并省略数值。

## 用法

```tsx
import { ToneProgress } from "nsh-tone";

<ToneProgress value={68} label="Import budget" />

<ToneProgress
  value={12}
  max={16}
  tone="success"
  label="Uploaded"
  valueLabel="12 of 16 MB"
/>

<ToneProgress indeterminate tone="accent" label="Connecting" />

<ToneProgress value={55} size="lg" tone="danger" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `number` | `0` | `0..max` 内数值；越界夹到 0% / 100% |
| `max` | `number` | `100` | 刻度上限；非正或非有限值回退 100 |
| `indeterminate` | `boolean` | `false` | 范围未知：三分之一呼吸段，读屏无值 |
| `tone` | `ToneProgressTone` | `"primary"` | `primary` / `accent` / `success` / `warning` / `danger` / `info` / `ai` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 粗细 4 / 6 / 10pt |
| `height` | `number` | — | 显式粗细，覆盖 `size` |
| `label` | `string` | — | 轨道上方表头标签 |
| `valueLabel` | `string` | — | 右侧文本，替代百分比 |
| `showValue` | `boolean` | 确定进度且给 `label` 时 true | 是否显示取整百分比（强制开启时 indeterminate 显示 `…`） |
| `accessibilityLabel` | `string \| null` | `label` | progressbar 读屏名称 |
| `testID` | `string` | — | 根标识；基座进度条为 `${testID}-bar` |
| `style` | `Live<ViewStyle>` | — | 根列追加样式 |
| `class` | `string` | — | 根追加类名 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 轨道 | `tone-bg-muted`、高 4 / 6 / 10pt（或 `height`）、`borderRadius: height / 2`、裁剪 |
| 填充 | `tone-primary`（primary）、`tone-accent-solid`（accent）、`tone-<tone>-solid`（语义色），圆角随高、180ms 颜色过渡 |
| 不确定 | `w-1/3 animate-pulse motion-reduce:animate-none` |
| 标签 | `meterLabelStyle`：xs、`tone-ink-muted` |
| 数值 | `meterValueStyle`：xs、500、`tone-ink`、等宽数字 |
| 表头行 | 基线对齐行、`justifyContent: space-between`、`gap: 8`；根列 `gap: 6` |

- 表头文字与进度条样式在 JSX 内求值，主题切换后标签/数值即时重着色（light `#505056ff` /
  `#09090bff` → dark `#b4b4baff` / `#fafafaff`），`tone` 改变即时重绘填充。

## 无障碍

- 基座 `Progress` 为单个 `progressbar`（0–100 范围）；确定进度由 `value` 驱动指示器宽度，读屏播报
  百分比。
- `indeterminate` 时保留角色与范围但无值（浏览器省略 `aria-valuenow`）；三分之一呼吸段表示活动，
  并在 reduced-motion 下停止（`motion-reduce:animate-none`）。
- `accessibilityLabel` 命名进度条（默认取 `label`）；表头文字仅为视觉展示，不重复进入 progressbar 名称。
- 进度条不接收按压或键盘焦点；启动/停止工作的控件留在外部。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/progress.test.tsx`（2 个 NSH 测试，桌面 `platform: "linux"`）：
  - 数值 / 尺寸 / 色系：`role:progressbar[Import budget]` 存在且表头显示 68%；标签
    `#505056ff`、数值 `#09090bff`；条高 4 / 6 / 10 / 14（显式）；`max={10}` 且值 3 显示 `30%`；
    值 150 夹到 `100%`；`valueLabel` 显示 `12 of 16 MB`；`showValue={false}` 仅显示标签；
    indeterminate 保持 `progressbar` 且只显示标签，或显示自定义 `…`；按压 `+10` 后更新为 `78%`
    并移除 `68%`；
  - 主题切换：标签与数值颜色 `#505056ff` → `#b4b4baff`、`#09090bff` → `#fafafaff`。
- 截图：`docs/screenshots/progress/light.png`、`dark.png`（760×420；示例进度条、七种色系与三种尺寸）。
- 演示：`gallery/src/demos/progress.tsx`（Tabs · Progress · Slider 区段），`gallery/App.test.tsx`
  按压 `+10%` 到 78%。
