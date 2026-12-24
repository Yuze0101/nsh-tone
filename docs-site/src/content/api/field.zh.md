---
title: Field 表单项
description: ToneField — Tone UI 表单项包装，基于 View + ToneLabel：带必填/可选/非法/禁用状态与尾部操作的标签行、控件 children、带图标的 alert 错误行或弱化描述行。
order: 24
group: form
---

# Field 表单项

`ToneField` 用 `View` + `ToneLabel` 把任意控件（ToneInput、ToneSelect、ToneTextarea、开关行、
自定义组合）包成表单列（bucket B 组合；无基座 Field）：

- **标签行**：`ToneLabel` md 13pt/500，支持 `required`（危险色 `*` 与 "… required" 读屏名称）、
  `optional` + 可本地化 `optionalLabel`、非法时的 danger 墨色与禁用墨色。可选 `trailing` 元素
  （如 Help 链接或计数器）位于行尾（`justifyContent: space-between`、`gap: 8`）。
- **非法判定**：`invalid` 为真、`error === true` 或 `error` 为非空字符串时非法，标签转为
  `tone-danger-ink`。
- **错误 / 描述**：非空 `error` 字符串在视觉上替换描述为 alert 行（`role="alert"`、间距 6pt、
  12pt `circle-alert` 图标着 `tone-danger-ink` + `fieldErrorStyle`：xs、`tone-danger-ink`）。
  没有错误消息时显示 `description`（`fieldDescriptionStyle`：xs、`tone-ink-muted`）。
  `error={true}` 仅让标签变非法不增加行，描述照常显示。
- **布局**：列、`alignSelf: stretch`、`gap: 6`，控件 children 位于标签行与错误/描述行之间。

## 用法

```tsx
import { ToneField, ToneInput } from "nsh-tone";

<ToneField
  label="Email"
  required
  description="Receipts and theme updates only"
  trailing={<Text>Help</Text>}
>
  <ToneInput placeholder="you@example.com" />
</ToneField>

<ToneField label="API key" required error="Key must start with sk-" description="Hidden while the error shows">
  <ToneInput value="tone-123" invalid />
</ToneField>

<ToneField label="Website" optional optionalLabel="可选">
  <ToneInput placeholder="https://" />
</ToneField>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 由 ToneLabel（md 13pt/500）渲染；无 label 且无 `trailing` 时不渲染标签行 |
| `required` | `boolean` | `false` | 星号 + "… required" 读屏名称 |
| `optional` | `boolean` | `false` | 可选注释（required 时忽略） |
| `optionalLabel` | `string` | `"Optional"` | 可选注释文本（可本地化） |
| `description` | `string` | — | 控件下方帮助行（显示错误消息时被替换） |
| `error` | `string \| boolean \| null` | — | 非空字符串显示 alert 行；`true` 或字符串使标签非法 |
| `invalid` | `boolean` | `false` | 无错误文本时也把标签标为非法 |
| `disabled` | `boolean` | `false` | 禁用标签墨色（控件自行处理禁用状态） |
| `trailing` | `JSX.Element` | — | 标签行尾元素 |
| `name` | `string` | — | 字段名：读取 `ToneForm` 的 `errors[name]`（显式 `error` 优先，`error={false}` 抑制）、注册字段有效性并向子控件提供字段上下文 |
| `controlId` / `htmlFor` | `string` | 自动 `tone-field-N` | 写入字段上下文作为子 `ToneInput`/`ToneTextarea` 的 `nativeID`（无 DOM for 关联） |
| `hint` | `string` | — | 标签行右侧 13pt `tone-ink-muted` 提示；testID `${testID}-hint` |
| `children` | `JSX.Element` | — | 控件 |
| `testID` | `string` | — | 根标识；标签行 `-label-row`、ToneLabel `-label`（内部 `-text`/`-required`/`-optional`）、错误 `-error`、描述 `-description` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 根列 | `alignSelf: stretch`、`gap: 6` |
| 标签行 | 行、居中、`justifyContent: space-between`、`gap: 8`；尾部 `flexShrink: 0`；`hint` 为 13pt `tone-ink-muted` 行高 18 |
| 标签 | ToneLabel md：`tone-ink` 13/500；非法 `tone-danger-ink`；禁用 `tone-ink-disabled`；星号 `tone-danger`（禁用变 `tone-ink-disabled`）；可选 `tone-ink-muted` 400 |
| 错误行 | `role="alert"`、居中行、`gap: 6`；`circle-alert` 12pt `tone-danger-ink`；文字 `fieldErrorStyle` xs `tone-danger-ink`（light `#bf2328ff`、dark `#ff9592ff`） |
| 描述 | `fieldDescriptionStyle` xs `tone-ink-muted`（light `#505056ff`、dark `#b4b4baff`） |

- 标签、错误与描述样式在 JSX 内通过响应式 getter 读取，主题切换时即时重着色。

## 无障碍

- 错误行使用 `role="alert"`，错误出现即播报；图标为装饰。
- 在 `ToneForm` / `ToneFieldset` 内：`name` 解析表单错误（无显式 `error` 时），`invalid` 参与表单有效性与子控件无效态，`disabled` 合并 fieldset 禁用态并传入字段上下文；字段上下文（controlId、name、错误/描述、invalid/disabled/required）由 `ToneInput`、`ToneTextarea` 与 `ToneCheckboxGroup` 读取。详见 [Form](/api/form)。
- 必填/可选分组来自 ToneLabel：必填标签名称为 "… required"，可选为 "… Optional"（或自定义
  `optionalLabel`）。
- NSH 无 label/for 关联：控件保留自己的可访问名称（如 `ToneInput` 的 `label`/
  `accessibilityLabel`、描述用 `accessibilityHint`）。ToneField 负责可见标签、帮助与 alert 文本
  的布局，不重复控件的可访问名称。`error={true}` 仅为视觉状态；请同时把消息或 `invalid` 传给控件。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/field.test.tsx`（2 个 NSH 测试，桌面 `platform: "linux"`）：
  - 布局与状态：Email `#09090bff` 13/500、描述 `#505056ff` 12pt；label y < input y < desc y；
    必填星号 `#ce2d32ff`、读屏名称 `API key required`；错误行位于输入下方、
    `role:alert[Enter a valid email]`、文字 `#bf2328ff`、Email 标签非法 `#bf2328ff`、描述隐藏；
    `error={true}` 使 Name `#bf2328ff` 且无错误行、描述保留；自定义可选注释 `可选` `#505056ff`、
    名称 `Website 可选`；禁用 Locked `#a1a1aaff`、星号 `#a1a1aaff`；尾部链接位于标签右侧；
    无标签字段无标签行，帮助与输入可见；
  - 主题切换：标签 `#fafafaff`、描述 `#b4b4baff`、错误 `#ff9592ff`、禁用 `#52525bff`、
    星号 `#cb3c41ff`。
- 截图：`docs/screenshots/field/light.png`、`dark.png`（760×270；必填+描述+尾部帮助、错误、
  可选与禁用字段）。
- 演示：`gallery/src/demos/field.tsx`（Fields 区段顶部）；gallery 测试检查 demo 邮箱输入框；
  gallery 截图尺寸更新为 1100×3680。
