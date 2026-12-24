---
title: Textarea 多行输入
description: ToneTextarea — Tone UI 多行输入框，基于 nsh/base Input (multiline)：凹槽/ghost 表面、标签/说明/内联错误、字数统计（90% 警告、达上限危险）、自动增高与 maxHeight 夹止、IME 组合输入守卫。
order: 3
group: core
---

# Textarea 多行输入

`ToneTextarea` 是 Tone UI 多行输入框的 NSH 实现：底层为 `nsh/base` `Input` 的 `multiline`
模式，样式来自 `inputLook({ multiline: true })`（凹槽面、1px 控制边、内凹阴影、accent 聚焦环、
invalid 危险环，或 `surface="ghost"` 透明态）。支持标签、说明、内联错误、字数计数器
（`showCount` + `maxLength`，≥90% 转 warning、达上限转 danger 并加粗）、按内容自动增高
（`onContentSizeChange` 驱动，受 `minHeight`/`maxHeight` 夹止）以及 IME 组合输入保护。

## 用法

```tsx
import { signal } from "nsh";
import { ToneTextarea } from "nsh-tone";

const bio = signal("");
<ToneTextarea
  label="简介"
  description="支持 Markdown"
  placeholder="介绍一下自己"
  maxLength={120}
  showCount
  value={bio()}
  onChange={(e) => bio.set(e.value)}
/>
<ToneTextarea label="反馈" required error="内容太短" value="ny" />
<ToneTextarea label="备注" surface="ghost" placeholder="Write…" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` / `defaultValue` | `string` | — | 受控文本 / 非受控初始文本（与 ToneInput 一致） |
| `placeholder` | `string` | — | 占位符（`tone-ink-faint`） |
| `onChange` | `(e: { value: string }) => void` | — | 用户编辑文本 |
| `onSubmit` | `(e: { text: string }) => void` | — | 提交（配合 `submitBehavior="submit"`；组合输入中不触发） |
| `onCompositionChange` | `(e: { composing: boolean; text: string }) => void` | — | IME 组合输入状态 |
| `onContentSizeChange` | `(e: { size: { width, height } }) => void` | — | 透传内容尺寸变化（自动增高依据） |
| `label` / `description` / `error` / `invalid` / `required` | 同 ToneInput | — | 标签/说明/内联错误（`role="alert"` + `circle-alert`）/无效/必填星号 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 最小高度 68 / 84 / 108pt，字号 13 / 14 / 15pt，padding 6/8/10pt 纵向 |
| `surface` | `"default" \| "ghost"` | `"default"` | 凹槽面 / 透明（悬停淡底、聚焦出现边框与光环） |
| `showCount` | `boolean` | `false` | 显示字数计数 `${n}` 或 `${n} / ${maxLength}`（tabular-nums） |
| `autoResize` | `boolean` | `true` | 随内容高度在 `[minHeight, maxHeight]` 内增高；关闭时固定高度（可滚动） |
| `minHeight` / `maxHeight` | `number` | 档位最小值 / 无上限 | 覆盖最小高度 / 自动增高上限（points） |
| `maxLength` | `number` | — | 最大字符数（透传 base Input，按 Unicode code point 计数）；同时驱动计数颜色 |
| `disabled` / `readonly` | `boolean` | `false` | 禁用（不透明度 50%，ghost 45%）/ 只读 |
| `autoFocus` / `selectTextOnFocus` / `keyboardType` / `returnKeyType` / `autoComplete` / `submitBehavior` / `autoCapitalize` / `autoCorrect` | `nsh/base` | — | 透传键盘/自动填充/提交行为 |
| `accessibilityLabel` / `accessibilityHint` | `string \| null` | `label` / `description` | 读屏名称/提示；错误也写入 `accessibilityDescription` |
| `testID` | `string` | — | 输入本体标识；计数为 `${testID}-count` |
| `style` / `wrapperStyle` / `class` | 样式 | — | 覆盖输入本身 / 外层容器样式 |

## 状态与 Token

| 状态 | 视觉 |
|---|---|
| 静止（default） | `tone-bg-input` 底、1px `tone-border-control`、`inputTrough` 阴影 |
| 悬停 / 聚焦 | 边 `tone-border-hover` → 聚焦 `tone-control-accent` + 3pt accent halo |
| 无效 | 边 `tone-danger`；聚焦 danger halo；错误行 `tone-danger-ink` + `circle-alert` |
| 禁用 / ghost | 禁用 `tone-bg-disabled` + 50%（ghost 45%）；ghost 悬停 `tone-bg-hover`、聚焦加 `tone-bg-surface` |
| 计数器 | 未达 90%：`tone-ink-muted`；≥90%：`tone-warning-ink`；达上限：`tone-danger-ink` + 500 字重 |

- 自动增高：`onContentSizeChange` 将内容高度写入信号，样式高度 = `clamp(contentHeight, minHeight,
  maxHeight)`（初始化 0 时使用 `minHeight`）。测试实测 1 行 60pt → 6 行增长到 160pt 并被 `maxHeight=160` 夹止。
- 计数长度与 maxLength 使用 JS 字符串长度（`value.length`）；`Live` 数据在 JSX 中读取以跟随主题/字数更新。

## 无障碍

- 同 ToneInput：`accessibilityLabel` 默认 `label`/placeholder，`accessibilityHint` 默认
  `description`，错误写入 `accessibilityDescription`，`accessibilityState.invalid` 标记无效。
- 错误行 `role="alert"`；计数器为普通文本（tabular-nums）并位于底部右端。
- IME：`composing` 通过 `onCompositionChange` 跟踪，组合期间不触发 `onSubmit`；多行默认
  `submitBehavior="newline"`，需提交时显式设 `submitBehavior="submit"`。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（扫描 `src/ui` / `src/looks`）。
- 组件测试：`tests/components/textarea.test.tsx`（4 个 NSH 测试）：受控/非受控文本、
  键入更新值与计数（`18 / 120`）、计数器三色（`#bf2328ff` / `#8a4f00ff` / `#505056ff`）与
  500 字重、最小高度 68/84/108、错误边色与文案、ghost/disabled、自动增高 60→160 夹止、
  IME 组合流（`true:teng` → `false:` → Submit 1）、明暗切换面色。
- 截图：`docs/screenshots/textarea/light.png`、`dark.png`（760×520，`node scripts/screenshot.ts --target web`）。
- 演示：`gallery/src/demos/textarea.tsx`，在 gallery 的 Textarea 区段呈现。
