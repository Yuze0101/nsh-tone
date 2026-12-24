---
title: Badge 徽章
description: ToneBadge — Tone UI 紧凑徽章，基于 View + Text 组合：soft/solid/outline 三种变体、七种语义色、18/22/26pt 尺寸、胶囊/圆角形状、状态圆点、图标、带 max 溢出的计数与自定义内容。
order: 19
group: core
---

# Badge 徽章

`ToneBadge` 是非交互的状态药丸 / 计数徽章，由 `View` + `Text` 组合（无基座组件；bucket B 组合），
外观定义在 `looks/badge.ts`：

- **变体**
  - `soft`（默认）：半透明色填充 + 1px 语义描边。neutral 用 `tone-bg-muted` +
    `tone-ink-secondary` + `tone-border`；accent 用 `alphaOf(tone-accent-solid, 0.12)` +
    `tone-accent-ink` + `tone-accent-border`；语义色用 `alphaOf(tone-<tone>-ink, 0.12)` +
    `tone-<tone>-ink` + `tone-<tone>-border`。
  - `solid`：不透明填充 + 对应反色文字 —— neutral `tone-primary` / `tone-ink-on-primary`，
    accent `tone-accent-solid` / `tone-ink-on-accent`，语义色 `tone-<tone>-solid` /
    `tone-ink-on-<tone>`；无边框。
  - `outline`：透明背景、语义文字色与 1px 描边（与 soft 的文字/边框 token 相同）。
- **色系**：`neutral`（默认）、`accent`、`success`、`warning`、`danger`、`info`、`ai`。
- **尺寸**：`sm` 高 18pt（左右 6pt、文字 11pt、圆点 5pt、图标 12pt）、`md` 22pt（8pt、12pt、
  6pt、14pt）、`lg` 26pt（10pt、13pt、6pt、16pt）。
- **形状**：`pill`（默认，9999 圆角）或 `rounded`（`radii.sm` 6pt）。
- **内容**：`children` > `label` > 数字 `count`（由 `formatBadgeCount(count, max)` 格式化，
  `max` 默认 99：120 → "99+"）；可选前置 `dot`（文字色圆点）与/或前置 `icon`（同色图标）。
  文字 600 字重、等宽数字。

## 用法

```tsx
import { ToneBadge } from "nsh-tone";

<ToneBadge tone="success" dot label="Active" />
<ToneBadge tone="warning" label="Pending" />
<ToneBadge tone="danger" variant="solid" count={3} />
<ToneBadge tone="neutral" variant="outline" count={120} />
<ToneBadge tone="info" variant="outline" icon="info" label="Beta" />
<ToneBadge tone="ai" icon="cpu" label="AI" />
<ToneBadge tone="accent" shape="rounded" size="lg" label="New" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 文本标签 |
| `count` | `number` | — | 数字计数；超过 `max` 显示 `${max}+` |
| `max` | `number` | `99` | `count` 溢出上限 |
| `children` | `JSX.Element` | — | 自定义内容，优先于 `label` 与 `count` |
| `tone` | `ToneBadgeTone` | `"neutral"` | `neutral` / `accent` / `success` / `warning` / `danger` / `info` / `ai` |
| `variant` | `"soft" \| "solid" \| "outline"` | `"soft"` | 填充 / 文字 / 边框配方 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 18 / 22 / 26pt 高与配套字号、内边距、圆点、图标 |
| `shape` | `"pill" \| "rounded"` | `"pill"` | 9999 圆角 / 6pt 圆角 |
| `dot` | `boolean` | `false` | 文字色前置状态圆点 |
| `icon` | `ToneIconName` | — | 文字色前置 Lucide 图标 |
| `accessibilityLabel` | `string \| null` | — | 合并为单个可访问元素并命名（如仅圆点） |
| `testID` | `string` | — | 根标识；圆点 `${testID}-dot` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |

- 导出 `formatBadgeCount(count, max)`：非有限值归 0，负数夹到 0，`max < 0` 回退 99。

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| soft 填充 | neutral `tone-bg-muted`；accent `alphaOf(tone-accent-solid, 0.12)`；语义色 `alphaOf(tone-<tone>-ink, 0.12)` |
| solid 填充 | `tone-primary` / `tone-accent-solid` / `tone-<tone>-solid` |
| outline 填充 | 透明（无背景） |
| 边框 | 1px：neutral `tone-border`、accent `tone-accent-border`、语义色 `tone-<tone>-border`；solid 无边框 |
| 文字色 | neutral `tone-ink-secondary`；accent `tone-accent-ink`；语义色 `tone-<tone>-ink`；solid 用 `tone-ink-on-primary` / `tone-ink-on-accent` / `tone-ink-on-<tone>` |
| 文字 | 11 / 12 / 13pt、600、等宽数字 |
| 圆点 / 图标 | 圆点 5–6pt 圆；图标 12 / 14 / 16pt 随文字色 |
| 形状 | `pill` 9999 或 `rounded` `radii.sm` 6；内边距 6 / 8 / 10 |

- 所有样式在组件 JSX 内求值，主题切换后填充、描边、文字、圆点与图标即时重着色。

## 无障碍

- 徽章是静态内容：无按压目标、无焦点停靠、无 button 角色；文本按普通文本朗读。
- 提供 `accessibilityLabel` 时，整个徽章成为以该名称命名的单个可访问元素（适用于仅圆点状态或
  更完整描述）。
- 前置圆点与图标为装饰；计数使用等宽数字保持稳定。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/badge.test.tsx`（3 个 NSH 测试，桌面 `platform: "linux"`）：
  - 变体与尺寸：soft success 填充 `#156f571f`、边 `#cde8dbff`、圆角
    `[9999,9999,9999,9999]`、文字 `#156f57ff` 600 12pt；neutral soft `#09090b0b` /
    `#e8e8ebff` / `#323236ff`；AI 文字 `#524ec2ff`；solid success `#1a7e64ff` 无边框、
    文字 `#ffffffff`；solid warning `#ffc53dff` / `#09090bff`；solid neutral `#09090bff` /
    `#ffffffff`；outline success 无背景、边 `#cde8dbff` `[1,1,1,1]`、文字 `#156f57ff`；
    高度 18 / 22 / 26pt、字号 11 / 13pt；rounded 圆角 `[6,6,6,6]`；style 覆盖
    `borderWidths [2,2,2,2]`；
  - 指示与计数：圆点背景 `#156f57ff`、宽 6pt；仅圆点徽章可经 `label:Offline` 找到；计数显示
    `7`、`99+`（120 且 max 99）、`4+`（5 且 max 4）；自定义子内容 `v1.3`；图标徽章文字
    `#524ec2ff`；
  - 主题切换：success soft 文字 `#1fd8a4ff`、填充 `#1fd8a41f`，solid 填充 `#17785eff`，
    solid warning 文字 `#0a0a0bff`。
- 截图：`docs/screenshots/badge/light.png`、`dark.png`（760×360；soft / solid / outline 三行
  色系、尺寸形状与指示）。
- 演示：`gallery/src/demos/badge.tsx`（Status & Icons 区段）；gallery 测试检查徽章行与 `99+`。
