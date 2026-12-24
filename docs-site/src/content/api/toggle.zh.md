---
title: Toggle 切换按钮
description: ToneToggle — Tone UI 开关按钮，基于 nsh/base Toggle + looks/toggle.ts：ghost/outline 变体、sm/md/lg 指针与触摸尺寸、图标+标签或纯图标、受控/非受控 pressed、关态静音墨/开态选中填充、45% 禁用与 44pt 命中区。
order: 29
group: core
---

# Toggle 切换按钮

`ToneToggle` 包装 `nsh/base` `Toggle`（按压、键盘激活、button 角色、pressed 状态、禁用），
外观来自 `looks/toggle.ts`：

- **变体**：`ghost`（默认）关态无底，开态取选中填充（`tone-bg-selected`）且标签/图标变墨色；
  `outline` 关态为凸起纸面（`tone-bg-surface`、`tone-border-strong`、`shadowXs`），开态同样
  选中填充并配 `tone-border-hover`。
- **尺寸**：`sm` / `md`（默认）/ `lg`——指针下 28 / 32 / 38pt，触摸下 32 / 36 / 42pt；无 `label`
  （纯图标）为正方形（`width === height`），带标签时两侧留内边距；字号 13 / 14 / 15pt、500 字重；
  图标 14 / 15 / 18pt；圆角 sm/md 用 `radii.sm`（6pt）、lg 用 `radii.md`（10pt）；间距
  6pt（指针）/ 8pt（触摸）。
- **内容**：前导 `icon`（`ToneIconName`）、可见 `label`，或自定义 `children` 替换默认行；无
  `label` 时读屏名取 `accessibilityLabel`（纯图标必须设置）。
- **值**：受控 `pressed` + `onChange(pressed)`（别名 `onPressedChange`），或非受控
  `defaultPressed`（默认 false）。两个回调都收到下一个布尔值。
- **状态**：关态墨色 `tone-ink-muted`，开态 `tone-ink`；悬停 `tone-bg-hover`（开态不触发）；
  按压 `tone-bg-active` + 缩放 0.98；键盘焦点双环光晕；禁用 45% 不透明并拒绝按压；触摸命中区
  经 hitSlop 扩到 44pt。

## 用法

```tsx
import { signal } from "nsh";
import { ToneToggle } from "nsh-tone";

const bold = signal(false);
<ToneToggle label="Bold" pressed={() => bold()} onChange={(v) => bold.set(v)} />
<ToneToggle label="Italic" defaultPressed />
<ToneToggle label="Favorite" icon="heart" defaultPressed />
<ToneToggle label="Pinned" icon="bookmark" variant="outline" defaultPressed />
<ToneToggle icon="bookmark" accessibilityLabel="Bookmark" />
<ToneToggle label="Locked" icon="lock" disabled />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 可见标签；纯图标时省略并配 `icon` |
| `icon` | `ToneIconName` | — | 前导内置 Lucide 图标 |
| `children` | `JSX.Element` | — | 自定义内容替换默认图标+标签行（不自动加样式） |
| `pressed` | `Live<boolean>` | — | 受控值；省略即非受控 |
| `defaultPressed` | `boolean` | `false` | 非受控初始值 |
| `onChange` | `(pressed: boolean) => void` | — | 按压时以新值触发 |
| `onPressedChange` | `(pressed: boolean) => void` | — | `onChange` 别名，两者都调用 |
| `variant` | `"ghost" \| "outline"` | `"ghost"` | 关态外观；开态统一选中填充 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 高度与字体梯度 |
| `disabled` | `Live<boolean>` | `false` | 45% 不透明、拒绝按压 |
| `accessibilityLabel` | `string \| null` | `label` | 读屏名称（纯图标必填） |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |
| `testID` | `string` | — | 根标识 |

## 状态与 Token

| 状态 | Ghost | Outline | 墨色 |
|---|---|---|---|
| 关 | 透明 | `tone-bg-surface` + `tone-border-strong` + `shadowXs` | `tone-ink-muted` |
| 开（`pressed`） | `tone-bg-selected` | `tone-bg-selected` + `tone-border-hover` | `tone-ink` |
| 悬停 | `tone-bg-hover`（仅关态） | `tone-bg-hover` + `tone-border-hover`（仅关态） | — |
| 按压 | `tone-bg-active`、缩放 0.98 | `tone-bg-active` + `tone-border-hover`、缩放 0.98 | — |
| 键盘焦点 | 双环光晕（`focusRing`） | 同上 | — |
| 禁用 | 45% 不透明 | 45% 不透明 | — |

- 浅色 token：surface `#ffffffff`、border strong `#d4d4d8ff`、border hover `#717176ff`、
  selected `#09090b0f`、hover `#09090b0a`、active `#09090b14`；ink `#09090bff`、muted
  `#505056ff`。
- 深色 token：surface `#171719ff`、border strong `#3f3f44ff`、border hover `#86868dff`、
  selected `#ffffff1a`、hover `#ffffff11`、active `#ffffff1c`；ink `#fafafaff`、muted
  `#b4b4baff`。
- 内容样式（`toggleLabel` / `toggleGlyph`）读取 pressed 信号，文字与图标实时换墨色；look 在 JSX
  内读取主题 token。

## 无障碍

- `nsh/base` `Toggle` 负责 button 角色与 pressed 状态（`accessibilityState.pressed` /
  `aria-pressed`）、Space/Return/点击/触摸激活、键盘焦点与禁用语义；在下一项
  `ToneToggleGroup` 中方向键可在按钮间移动。
- 可访问名称为 `accessibilityLabel`，否则 `label`；纯图标必须设置 `accessibilityLabel`。
- 禁用切换按钮拒绝按压（测试中抛 `ERR_NSH_TEST_DISABLED`）并报告 disabled；触摸命中区经
  `hitSlop` 扩到 44pt 且不改变布局。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（新 `looks/toggle.ts` 只用 token 与
  finishes）。
- 组件测试：`tests/components/toggle.test.tsx`（2 个 NSH 测试）：
  - 浅色交互与状态：受控 `Bold` 初始 `pressed:"false"`、muted 墨色 `#505056ff`、透明填充；
    按压后 `pressed:"true"`、事件 `bold:true|bold2:true`、选中填充 `#09090b0f`、墨色
    `#09090bff`；再按复原；非受控 `defaultPressed` 图标+标签初始为开并可关闭；`Favorite`
    记录 `fav:false`；outline 关态 `#ffffffff` / `#d4d4d8ff`，开态 `#09090b0f` /
    `#717176ff`；触摸尺寸 32/36/42，纯图标正方形，标签宽度大于高度，字号 13/14/15pt 500，
    纯图标名称 "Bookmark"/"Lock"；禁用 45% 不透明且按压抛 `ERR_NSH_TEST_DISABLED` 不触发回调；
  - 指针/深色：桌面高度 28/32/38、图标 32×32；深色 muted 墨色 `#b4b4baff`、outline surface
    `#171719ff` / `#3f3f44ff`、outline on `#ffffff1a` / `#86868dff`；按压 Bold 得
    `#ffffff1a` 填充与 `#fafafaff` 墨色。
- 截图：`docs/screenshots/toggle/light.png`、`dark.png`（760×190；ghost 与 outline 行、
  纯图标与带标签尺寸）。
- 演示：`gallery/src/demos/toggle.tsx`（Buttons 卡片；受控 Bold/Italic/Underline/Preview 与
  outline/纯图标切换）；gallery 测试检查 `demo-toggle-bold`。
