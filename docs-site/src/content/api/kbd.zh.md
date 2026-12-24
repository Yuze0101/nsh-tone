---
title: Kbd 快捷键
description: ToneKbd — Tone UI 键盘快捷键键帽，基于 View + Text：keycap/outline/flat 三种变体、18/22/26pt 尺寸、组合键与可选分隔符、kbd 字体角色、等宽数字与分组读屏标签。
order: 22
group: core
---

# Kbd 快捷键

`ToneKbd` 用 `View` + `Text` 渲染键盘快捷键提示（无基座 Kbd；bucket B 组合），外观来自
`looks/kbd.ts`：

- **变体**
  - `keycap`（默认）：凸起纸面键帽 —— `tone-bg-card`、1px `tone-border`、连续 `radii.sm` 6pt
    圆角、`elevation.shadowXs`、文字 `tone-ink-secondary`。
  - `outline`：透明底、1px `tone-border-strong`、无阴影、文字 `tone-ink-secondary`。
  - `flat`：`tone-bg-muted` 填充、无边框/阴影、文字 `tone-ink-muted`。
- **尺寸**：`sm` 高 18pt（最小宽 18、左右 5pt、文字 11pt、间距 3pt）、`md` 22pt（22、6、12、
  4 —— 默认）、`lg` 26pt（26、8、13、4）。
- **文字**：`font-kbd` 类（Tone 的 kbd 字体角色，默认 Tailwind 配置为 "Tone Sans"）、500 字重、
  等宽数字；行按尺寸间距排列并 `flex-start` 对齐。
- **内容**：`label` 或自定义 `children` 渲染单个键帽（`-cap-0`）；`keys` 为每个按键渲染键帽
  （`-cap-0`、`-cap-1`…），中间可选 `separator` 文本（`-sep-N`，11pt 500
  `tone-ink-muted`，kbd 字体）。空 `keys` 数组回退到单标签。

## 用法

```tsx
import { ToneKbd } from "nsh-tone";

<ToneKbd label="Esc" />
<ToneKbd keys={["⌘", "K"]} />
<ToneKbd keys={["Ctrl", "Shift", "P"]} separator="+" />
<ToneKbd keys={["⌘", "⌥", "Space"]} />
<ToneKbd variant="outline" label="Enter" />
<ToneKbd variant="flat" size="sm" label="Tab" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 单个按键标签 |
| `children` | `JSX.Element` | — | 单键帽自定义内容（优先于 `label`） |
| `keys` | `ReadonlyArray<string>` | — | 组合键拆分为多个键帽；优先于 `label`/`children` |
| `separator` | `string` | — | `keys` 键帽之间的文本（如 `"+"`） |
| `variant` | `"keycap" \| "outline" \| "flat"` | `"keycap"` | 键帽表面配方 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 18 / 22 / 26pt 键帽 |
| `accessibilityLabel` | `string \| null` | `keys` 以空格连接 | 组合键分组的读屏名称 |
| `testID` | `string` | — | 根标识；键帽 `-cap-${index}`，分隔符 `-sep-${index}` |
| `style` / `class` | 样式 / 类名 | — | 根行追加样式 / 类名 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 键帽 | `tone-bg-card`、1px `tone-border`、连续 `radii.sm` 6、`shadowXs`、文字 `tone-ink-secondary` |
| outline | 1px `tone-border-strong`、透明底、无阴影、文字 `tone-ink-secondary` |
| flat | `tone-bg-muted`、无边框/阴影、文字 `tone-ink-muted` |
| 键帽尺寸 | 高 / 最小宽 / 左右内边距 / 字号 = 18/18/5/11、22/22/6/12、26/26/8/13 |
| 分隔符 | 11pt、500、`tone-ink-muted`、kbd 字体 |

- 键帽与文字样式在 JSX 内读取，主题切换后键帽、边框、阴影与分隔符即时重着色。

## 无障碍

- 键帽为静态内容：无按压处理、无焦点停靠、无 button 角色。
- 单个 `label`/`children` 键帽按普通文本朗读。
- `keys` 行分组为单个可访问元素，默认名称是按键以空格连接（如 "⌘ K"）；可提供
  `accessibilityLabel` 作为口语化名称（如 "Command Shift K"）。分隔符为组内装饰标点。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/kbd.test.tsx`（2 个 NSH 测试，桌面 `platform: "linux"`）：
  - 键帽：背景 `#ffffffff`、边 `#e8e8ebff` `[1,1,1,1]`、圆角 `[6,6,6,6]`、有阴影、高 22pt；
    文字 `#323236ff` 12pt 500 且解析字体族含 `Tone Sans`；组合键按顺序排布（首键 ≥ 22pt、
    次键高 22pt），根标签 `⌘ K`；CTRL 行的 `+` 分隔符为 `#505056ff`，根名称
    `Command Shift K`；outline 无背景、边 `#d4d4d8ff`、无阴影；flat 背景 `#09090b0b`、无边框、
    文字 `#505056ff`；尺寸 18pt（文字 11pt）与 26pt（文字 13pt）；
  - 主题切换：键帽背景 `#171719ff`、边 `#262629ff`、文字 `#d4d4d8ff`；flat 文字
    `#b4b4baff`；outline 边 `#3f3f44ff`。
- 截图：`docs/screenshots/kbd/light.png`、`dark.png`（760×180；组合键、分隔符、尺寸与变体）。
- 演示：`gallery/src/demos/kbd.tsx`（Status & Icons 卡片）；gallery 测试检查 demo 首个键帽。
