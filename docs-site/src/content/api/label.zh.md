---
title: Label 标签
description: ToneLabel — Tone UI 排版标签，基于 View + Text：sm/md/lg 尺寸、default/muted 墨色、invalid 与 disabled 状态、危险色必填星号、可本地化的可选项注释、自定义内容与分组读屏名称。
order: 23
group: core
---

# Label 标签

`ToneLabel` 是用 `View` + `Text` 实现的排版标签（无基座 Label；bucket B 组合），外观来自
`looks/label.ts`：

- **尺寸**：`sm` 12pt / 500、`md` 13pt / 500（默认）、`lg` 15pt / 600。
- **墨色状态**：`default` 用 `tone-ink`；`muted` 用 `tone-ink-muted`；`invalid` 用
  `tone-danger-ink`；`disabled` 用 `tone-ink-disabled`（最高优先级，覆盖 tone 与 invalid）。
- **必填**：在标签后显示 `*`，色为 `tone-danger`（禁用时变 `tone-ink-disabled`），同字号、
  500 字重；行按基线对齐，间距 2pt。
- **可选**：在标签后显示弱化注释（`optionalLabel`，默认 "Optional"，400 字重）；`required`
  为真时忽略。
- **自定义内容**：`children` 以未加样式的形式替换 `label` 文本，可放入任意内联内容；`style` /
  `class` 扩展到根行。

## 用法

```tsx
import { ToneLabel } from "nsh-tone";

<ToneLabel label="Email" required />
<ToneLabel label="Website" optional />
<ToneLabel label="API key" required invalid />
<ToneLabel label="Locked" required disabled />
<ToneLabel label="备注" optional optionalLabel="可选" />
<ToneLabel label="Section" size="lg" tone="muted" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 标签文本 |
| `children` | `JSX.Element` | — | 自定义内容（优先于 `label`，不加样式） |
| `required` | `boolean` | `false` | 显示危险色 `*` 并把行命名为 "… required" |
| `optional` | `boolean` | `false` | 显示弱化注释（`required` 时忽略） |
| `optionalLabel` | `string` | `"Optional"` | 可选注释文本（可本地化） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 12 / 13 / 15pt；lg 使用 600 字重 |
| `tone` | `"default" \| "muted"` | `"default"` | 墨色族 |
| `disabled` | `boolean` | `false` | `tone-ink-disabled` 墨色并弱化标记 |
| `invalid` | `boolean` | `false` | 非禁用时 `tone-danger-ink` 墨色 |
| `accessibilityLabel` | `string \| null` | 派生 | 读屏名称覆盖 |
| `testID` | `string` | — | 根标识；文本 `-text`、星号 `-required`、注释 `-optional` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 根行 | 基线行、`alignSelf: flex-start`、`maxWidth: 100%`、`gap: 2` |
| 标签文本 | `tone-ink`（default）、`tone-ink-muted`（muted）、`tone-danger-ink`（invalid）、`tone-ink-disabled`（disabled） |
| 尺寸 | sm 12/500、md 13/500、lg 15/600 |
| 必填星号 | `tone-danger`（light `#ce2d32ff`、dark `#cb3c41ff`）、500；禁用时 `tone-ink-disabled` |
| 可选注释 | `tone-ink-muted`（禁用时禁用墨色）、400 |

- 样式在 JSX 内通过 getter 读取，主题切换时标签、标记与注释即时重着色（`#09090bff` →
  `#fafafaff`；muted `#505056ff` → `#b4b4baff`；invalid `#bf2328ff` → `#ff9592ff`；
  disabled `#a1a1aaff` → `#52525bff`；星号 `#ce2d32ff` → `#cb3c41ff`）。

## 无障碍

- 普通标签是普通文本（不分组、无角色、无焦点）。
- 字符串 `label` 带 `required` 或 `optional` 时，整行成为单个可访问元素，名称为
  `"<label> required"` 或 `"<label> <optionalLabel>"`（如 "Email required"、"Website Optional"、
  "备注 可选"）；星号与注释不会单独朗读。
- `accessibilityLabel` 可覆盖该名称（如 "Password (required)"）。NSH 可访问词汇没有原生 required
  状态，因此必填信息由名称承载。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/label.test.tsx`（2 个 NSH 测试，桌面 `platform: "linux"`）：
  - light：默认 Email `#09090bff` 13pt 500；星号 `#ce2d32ff`；行名称 `Email required`；可选
    注释 `#505056ff` 400、名称 `Website Optional`；自定义可选文本 `可选`、名称 `备注 可选`；
    `required` 优先于 `optional`（无 optional 节点）；muted Hint `#505056ff`；invalid API key
    `#bf2328ff` 500；disabled Locked 与 Locked hint `#a1a1aaff`；禁用行星号变 `#a1a1aaff`；
    Small 12/500、Large 15/600；自定义 `accessibilityLabel` "Password (required)"；自定义子内容
    18pt；根 `style={{ marginLeft: 12 }}` 相对 24pt 页边距再右移 12pt；
  - 主题切换：标签 `#fafafaff`、muted `#b4b4baff`、invalid `#ff9592ff`、disabled `#52525bff`、
    星号 `#cb3c41ff`、可选注释 `#b4b4baff`。
- 截图：`docs/screenshots/label/light.png`、`dark.png`（760×190；尺寸、状态、必填/可选与自定义
  注释）。
- 演示：`gallery/src/demos/label.tsx`（Status & Icons 卡片）；gallery 测试检查 demo 的 Email 标签。
