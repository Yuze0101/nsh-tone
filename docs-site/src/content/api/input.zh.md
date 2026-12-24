---
title: Input 输入框
description: ToneInput — Tone UI 输入框在 nsh/base Input 上的实现：凹槽输入面、标签/说明/错误、清除与密码可见切换、前导图标、ghost 变体、IME 组合输入守卫。
order: 2
group: core
---

# Input 输入框

`ToneInput` 把 `nsh/base` `Input` 包装为 Tone 的凹槽输入面（`inputLook`）：浅凹背景、
1px 控制边框、内凹阴影、accent 聚焦双环与 invalid 危险环；支持标签、说明、内联错误、
前后图标/装饰、清除按钮、密码可见切换、ghost 变体与 sm/md/lg 高度档。IME 组合输入
期间不触发 `onSubmit`（`onCompositionChange` 跟踪 `composing`，与平台原生按键消费配合）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneInput } from "nsh-tone";

const email = signal("");
<ToneInput
  label="邮箱"
  description="仅用于收据与主题更新"
  leadingIcon="search"
  clearable
  value={email()}
  onChange={(e) => email.set(e.value)}
/>

<ToneInput label="API Key" required error="Key must start with sk-" value="tone-123" />
<ToneInput label="密码" togglePassword masked value={pwd()} onChange={(e) => pwd.set(e.value)} />
<ToneInput label="筛选" surface="ghost" placeholder="Filter…" leadingIcon="search" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | — | 受控文本；不传则为非受控（由 `defaultValue` 起步） |
| `defaultValue` | `string` | `""` | 非受控初始文本 |
| `placeholder` | `string` | — | 占位符（`tone-ink-faint`） |
| `onChange` | `(e: { value: string }) => void` | — | 用户编辑文本（非受控时内部同步） |
| `onSubmit` | `(e: { text: string }) => void` | — | 回车提交；IME 组合输入中不触发 |
| `onCompositionChange` | `(e: { composing: boolean; text: string }) => void` | — | 组合输入开始/变化/结束 |
| `label` | `string` | — | 字段上方标签（`fieldLabelStyle`，13pt 500） |
| `description` | `string` | — | 字段下方说明（muted，13pt） |
| `error` | `string \| boolean \| null` | — | 错误文案或 invalid 标志；展示 alert 行（危险色 + circle-alert 图标）并标记 invalid |
| `invalid` | `boolean` | `false` | 独立标记无效（无文案时只改边色/聚焦环） |
| `required` | `boolean` | `false` | 标签追加 `*`（必填语义） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 高度 32 / 36 / 42pt（随密度轴），字号 13 / 14 / 15pt |
| `surface` | `"default" \| "ghost"` | `"default"` | `default` 凹槽；`ghost` 透明，悬停淡底，聚焦出现边框与聚焦环 |
| `leadingIcon` / `trailingIcon` | `ToneIconName` | — | 内嵌 Lucide 图标（14/16/18pt，随 size）；无效时危险色 |
| `startAdornment` / `endAdornment` | `JSX.Element` | — | 自定义前/后装饰 |
| `clearable` | `boolean` | `false` | 有文本且可编辑时显示清除按钮（`accessibilityLabel="Clear"`） |
| `onClear` | `() => void` | — | 清除回调；未提供时受控输入触发 `onChange({ value: "" })`，非受控直接清空 |
| `togglePassword` | `boolean` | `false` | 掩码文本并显示可见性切换（Show/Hide password）；`masked` 可单独使用 |
| `disabled` / `readonly` | `boolean` | `false` | 禁用（可读不可编辑、45–50% 不透明度、`enabled()` false）/ 只读 |
| `autoFocus` / `selectTextOnFocus` / `maxLength` | 原生输入能力 | — | 透传 `nsh/base` `Input` |
| `keyboardType` / `returnKeyType` / `autoComplete` / `submitBehavior` / `autoCapitalize` / `autoCorrect` | `nsh/base` 类型 | — | 键盘与自动填充行为 |
| `accessibilityLabel` / `accessibilityHint` | `string \| null` | `label` / `description` | 读屏名称/提示；说明与错误也写入 `accessibilityDescription` |
| `testID` | `string` | — | 输入本体标识；子控件为 `${testID}-clear`、`${testID}-toggle-password`，外壳为 `${testID}-field` |
| `style` / `wrapperStyle` / `class` | 样式 | — | `style` 覆盖输入本身；`wrapperStyle` 作用于外层（label+field+help） |

## 视觉与状态 Token

| 状态 | 默认面（default） | ghost 面 |
|---|---|---|
| 静止 | 背景 `tone-bg-input`，1px `tone-border-control`，`inputTrough` 阴影 | 透明、边框透明 |
| 悬停 | 边框 `tone-border-hover` | 背景 `tone-bg-hover` |
| 聚焦 | 边框 `tone-control-accent` + 3pt accent 16–22% halo + trough | accent 边框 + `tone-bg-surface` 底 + 聚焦 halo |
| 无效 | 边框 `tone-danger`；聚焦 3pt danger 18–24% halo；错误行 `tone-danger-ink` | 边框 `tone-danger`；聚焦危险 halo |
| 禁用 | `tone-bg-disabled` 底、`tone-border` 边、50% 不透明度 | 45% 不透明度 |
| 占位符/光标 | 占位符 `tone-ink-faint`，光标 `tone-control-accent` | 同左 |

- 图标/装饰绝对定位在输入两侧；前导图标为输入增加 `paddingStart`（30/34pt），尾部槽位
  （清除/密码切换/尾图标）自动计算 `paddingEnd`。
- 清除与密码切换是 `nsh/base` `Button` + `buttonLook("ghost", { size: "icon-xs" })` 的 24pt
  小按钮，带 44pt 触摸 hitSlop 与焦点环。
- 动效：`inputLook` 过渡 `border-color, box-shadow, background-color`，遵循
  `ToneThemeScope` 的 motion 轴；`reduceMotion()` 下即时。

## 无障碍

- 读屏：`accessibilityLabel` 默认取 `label`（否则 placeholder）；`accessibilityHint` 取
  `description`；错误/说明写入 `accessibilityDescription`；`accessibilityState.invalid`
  标记无效，`disabled` 由禁用态自动上报。
- 错误行 `role="alert"`，含 `circle-alert` 图标与 `tone-danger-ink` 文本。
- 清除/密码切换按钮有明确标签（Clear / Show password / Hide password），键盘可 Tab 到达并激活。
- IME：`onCompositionChange` 追踪 `composing`，组合输入中的 Enter 不会触发 `onSubmit`
  （平台层同样消费组合中按键）。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（扫描 `src/ui` 与 `src/looks`）。
- 组件测试：`tests/components/input.test.tsx`（4 个 NSH 测试）：受控/非受控输入、键入、
  清除（受控清空回调/非受控重置与 `onClear`）、密码显隐标签切换、禁用态不可启用、
  无效边色与错误行、标签/说明/错误文字色与字号、sm/md/lg 高度 32/36/42、IME `compose`
  状态流（`true:teng` → `false:` → submit 计数）、明暗切换后输入面色更新。
- 截图：`docs/screenshots/input/light.png`、`dark.png`（760×620，`node scripts/screenshot.ts --target web`）。
- 演示：`gallery/src/demos/input.tsx`，在 gallery 的 Fields 区段呈现。
