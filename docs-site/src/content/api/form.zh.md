---
title: Form 表单
description: ToneForm + ToneFieldset + ToneFormField — Tone UI 表单体系在 NSH signals 上的实现（looks/form.ts + form-context.ts）：16pt 间距满宽表单列与 group 读屏语义、errors 映射按 name 流入 ToneField/ToneInput/ToneTextarea、16pt 圆角卡片或纯文本 fieldset（15pt/600 legend、13pt 弱化说明、12pt 内部栈、45% 禁用并透传禁用）、具名控件值注册 + Enter / type="submit" 提交、onSubmit(preventDefault) 与有效时 onFormSubmit(values)、ToneFormField TanStack 形状适配与 extractToneFieldError；全部颜色来自 tone-* token。
order: 71
group: form
---

# Form 表单

`ToneForm` 是 Tone 的表单容器，在 NSH 上由 **signals + 上下文** 自建（没有
DOM `<form>` / `FormData` / TanStack Form）：满宽列、16pt 间距的 `role="group"`
容器，负责把 `errors` 映射按字段 `name` 传播给 `ToneField`、`ToneInput`、
`ToneTextarea`，收集具名控件注册的实时值，并在提交时先调用 `onSubmit(event)`
（提供 `values`、`errors`、`preventDefault()` 与 `defaultPrevented`），未被阻止且
表单有效（`errors` 映射无非空消息且没有无效的 `ToneField`）时再调用
`onFormSubmit(values)`。`ToneButton type="submit"` 与表单内 `ToneInput` 按 Enter
都会触发提交；`ToneButton` 默认 `type="button"`，不会误提交。

`ToneFieldset` 是分组容器：`plain`（无边框）或 `card`（`tone-bg-surface` 填充、
1pt `tone-border` 边、16pt 圆角与 16pt 内边距），15pt/600 负字距 legend、
13pt 弱化说明与 12pt 内部栈；`disabled` 让它降为 45% 不透明度，并通过上下文把
内部 `ToneField` / `ToneInput` / `ToneTextarea` / `ToneCheckboxGroup` /
`ToneButton` 置为禁用。

`ToneFormField` 接受类似 TanStack Form 的 `{ name, state: { meta: { isTouched,
errors } } }` 对象，用 `extractToneFieldError` 从字符串、Standard Schema issue
对象或 `{ message }` 中取首条消息，再渲染 `ToneField`。

```tsx
import { signal } from "nsh";
import {
  ToneForm,
  ToneFieldset,
  ToneField,
  ToneInput,
  ToneButton,
  type ToneFormErrorsMap,
} from "nsh-tone";

function ProjectForm() {
  const name = signal("ag");
  const errors = signal<ToneFormErrorsMap>({ name: "At least 3 characters" });
  return (
    <ToneForm
      errors={errors()}
      onSubmit={() => {}}
      onFormSubmit={(values) => {
        if (String(values.name).trim().length < 3) {
          errors.set({ name: "At least 3 characters" });
        } else {
          errors.set({});
        }
      }}
    >
      <ToneFieldset variant="card" legend="Project" description="Shown on builds">
        <ToneField name="name" label="Project name" required description="At least 3 characters">
          <ToneInput
            name="name"
            accessibilityLabel="Project name"
            value={name()}
            onChange={(e) => name.set(e.value)}
          />
        </ToneField>
      </ToneFieldset>
      <ToneButton type="submit" size="sm" label="Submit" />
    </ToneForm>
  );
}
```

## 类型

```ts
type ToneFormErrorsMap = Record<string, string | string[] | undefined>;
type ToneFormValidationMode = "onSubmit" | "onBlur" | "onChange"; // 默认 "onSubmit"
type ToneFieldsetVariant = "plain" | "card";

interface ToneFormSubmitEvent {
  readonly values: Record<string, unknown>;
  readonly errors: ToneFormErrorsMap;
  preventDefault(): void;
  readonly defaultPrevented: boolean;
}

interface ToneTanStackFieldLike {
  name: string;
  state: { meta: { isTouched: boolean; errors: ReadonlyArray<unknown> } };
}
```

## API — ToneForm

`ToneForm`（别名 `Form`、`FormProps`；默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `errors` | `Live<ToneFormErrorsMap \| undefined>` | — | 按字段名映射的校验错误；由嵌套 `ToneField`、`ToneInput`、`ToneTextarea` 消费；值为非空字符串或字符串数组（数组取首条非空） |
| `validationMode` | `Live<"onSubmit" \| "onBlur" \| "onChange" \| undefined>` | `"onSubmit"` | 对齐 Tone API；保存在表单上下文供 `useToneFormContext().validationMode()` 读取，NSH 无内置字段校验器故不改变外部错误的显示时机 |
| `onFormSubmit` | `(values: Record<string, unknown>) => void` | — | 表单有效且未被 `preventDefault` 阻止时调用，参数为收集的值 |
| `onSubmit` | `(event: ToneFormSubmitEvent) => void` | — | 每次提交尝试都会先调用（含无效表单）；`event.preventDefault()` 阻止 `onFormSubmit` |
| `values` | `Live<Record<string, unknown> \| undefined>` | — | NSH 扩展：额外 / 覆盖值，收集时合并覆盖已注册控件 |
| `id` | `string` | — | 根 `nativeID` |
| `name` | `string` | — | 仅接受以对齐 Tone API（NSH 无 DOM form name） |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | `role="group"` 容器的读屏名称 |
| `accessibilityHint` | `string \| null` | — | 容器读屏提示 |
| `aria-describedby` | `string \| null` | — | 映射为容器 `accessibilityDescription` |
| `class` / `className` | `string` | — | 根列类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到表单根列样式 |
| `testID` | `string` | — | 根 testID |
| `children` | `JSX.Element \| JSX.Element[]` | — | 字段、fieldset 与按钮 |

### 值收集与有效性

- **值来源**：`ToneInput`、`ToneTextarea` 与 `ToneCheckboxGroup` 在自己的
  `name`（或最近 `ToneField.name` / `ToneInputGroup.name`）存在时通过
  `useToneFormValue` 注册 `() => current()` 实时 getter；提交时逐个取值形成
  `values`，再合并 `values` 属性。自定义控件可在组件体内调用
  `useToneFormValue(name, getter)` 注册。
- **有效性**：`toneFormErrorsHaveAny(errors)` 为真（任一字符串或字符串数组含非空消息），
  或任一已注册有效性的 `ToneField` 处于 invalid（显式 `error` / `invalid` 或解析出的
  错误）时视为无效；此时 `onSubmit` 仍执行，但跳过 `onFormSubmit`。
- **已注册控件**：`ToneInput` 与 `ToneTextarea` 读取最近 `ToneField` 上下文：继承
  `controlId`（`nativeID`）、`name`、`invalid`、`disabled`、`required`、错误与
  description，并按 `name` 向表单注册值；在 `ToneField` 内时不再重复显示表单错误
  （由 `ToneField` 的 `role="alert"` 行显示），`error={false}` 抑制表单错误。
  `ToneCheckboxGroup` 注册其选中值数组并继承 `ToneField` / `ToneFieldset` 禁用态。

## API — ToneFieldset

`ToneFieldset`（别名 `Fieldset`、`FieldsetProps`）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `legend` | `string` | — | 15pt/600、负 0.015em 字距、`tone-ink` 的标题；同时作为组的读屏名称（除非提供 `accessibilityLabel` / `aria-label`） |
| `description` | `string` | — | 13pt/400、行高 21.13、`tone-ink-muted` 的说明，显示在 legend 下方 6pt 处 |
| `variant` | `Live<"plain" \| "card" \| undefined>` | `"plain"` | `card`：`tone-bg-surface` 填充、1pt `tone-border` 边、16pt 圆角、16pt 内边距 |
| `disabled` | `Live<boolean \| undefined>` | `false` | 45% 不透明度；通过上下文禁用内部 `ToneField` / `ToneInput` / `ToneTextarea` / `ToneCheckboxGroup` / `ToneButton`；容器 `accessibilityState.disabled` 为 true |
| `id` | `string` | — | 根 `nativeID` |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | 覆盖组的读屏名称（默认取 `legend`） |
| `aria-describedby` | `string \| null` | — | 映射为容器 `accessibilityDescription` |
| `class` / `className` | `string` | — | 根类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根样式 |
| `testID` | `string` | — | 根 testID；legend `${testID}-legend`、说明 `-description`、内容栈 `-body` |
| `children` | `JSX.Element \| JSX.Element[]` | — | 字段（内部 12pt 列间距） |

## API — ToneFormField 与 `extractToneFieldError`

- `ToneFormField`（`ToneFormFieldProps`）：接受 `field: ToneTanStackFieldLike`、
  `showUntouchedError?: boolean`（默认 `false`）及除 `name` / `error` 外的全部
  `ToneFieldProps`（`label`、`required`、`optional`、`optionalLabel`、`hint`、
  `description`、`invalid`、`disabled`、`trailing`、`children`、`testID`、
  `style`、`class`、`controlId`、`htmlFor`）。在 `isTouched` 或
  `showUntouchedError` 为真时用 `extractToneFieldError(field.state.meta.errors)`
  得到错误并交给 `ToneField`（`name` 取 `field.name`）。
- `extractToneFieldError(errors?: ReadonlyArray<unknown>): string | undefined`：
  依次查找首个非空字符串，或带非空字符串 `message` 的对象（Standard Schema /
  zod / valibot / arktype 的 issue 形状）。

## 上下文与工具导出（`ui/form.tsx` 与 `ui/form-context.ts`）

- 类型：`ToneFormErrorsMap`、`ToneFormSubmitEvent`、`ToneFormContextValue`、
  `ToneFieldContextValue`、`ToneFieldsetContextValue`、`ToneFormValidationMode`、
  `ToneFieldsetVariant`、`ToneTanStackFieldLike`。
- 上下文：`ToneFormContext`、`ToneFormErrorsContext`、`ToneFieldContext`、
  `ToneFieldsetContext`（`nsh` `context<T>()`，默认分别为 `null` / `undefined`）。
- 函数：`useToneFormContext()`（最近表单上下文）、`useToneFieldContext()`（最近字段
  上下文）、`useToneFormError(name?)`（读取表单错误映射并返回消息或 `null`）、
  `useToneFormValue(name, getter)`（挂载期间注册控件值 getter，卸载自动注销）、
  `resolveToneFormError(errors, name?)`、`normalizeToneFormErrors(errors)`（去掉
  `undefined` 键）、`toneFormErrorsHaveAny(errors)`。
- Look 导出（`looks/form.ts`）：`formLook({ style? })`（`rootStyle`：列、stretch、
  gap 16、宽 100%、minWidth 0）；`fieldsetLook({ variant?, disabled?, style? })`
  （`rootStyle`：列、gap 12、minWidth 0、margin/padding 0、无边框，`card` 叠加
  `radii.lg` 16 圆角 + continuous、1pt `tone-border`、`tone-bg-surface` 与 16pt
  内边距，禁用 opacity 0.45；`legendStyle`：`text.base` 15pt、`weights.semibold`
  600、行高 `15 × leadingBody` 24.3、字距 `-0.225`、`tone-ink`、`marginBottom: 2`；
  `descriptionStyle(underLegend)`：13pt、行高 `13 × 1.625` 21.13、
  `tone-ink-muted`、`marginTop: -8`（无 legend 时 0）；`innerStyle`：列、gap 12、
  minWidth 0）。

## 行为与实测

- **基础表单结构（浅色，420 宽，linux 指针）**：`form-basic` 根 420×289（x=20,
  y=20），`role="group"`、读屏名称 `Project form`。纯文本 fieldset `form-profile`
  420×245（y=20），无背景与边框；legend `Project` 15pt/600、行高 24.3、
  字距 −0.225、`#09090bff`，y=20 高 24；说明 `Manage core settings` y=50 高 21
  （legend 底部下方 6pt），13pt/400、行高 21.13、`#505056ff`。字段 `Project name`
  y=83 高 86：标签行高 18（标签文字高 16；右侧 hint `3+ chars` x=382、13pt
  `#505056ff`），输入框 y=107 高 36、宽 420、背景 `#ffffffff`、危险边
  `#ce2d32ff`、圆角 10、1pt 边、凹槽阴影 `{0,1,2,0,#09090b06}`；输入读屏名称
  `Project name`、description `At least 3 characters`；错误行 y=149 高 20，
  `role="alert"` 名称 `At least 3 characters`，文案 12pt、行高 19.8、`#bf2328ff`，
  标签同时变为 `#bf2328ff`。`Alert email` 字段 y=181 高 84；提交按钮 x=20 y=281
  69×28，`Cancel` x=97 y=281 69×28。首屏 4 个 alert（基础表单 name 与 extra 的
  apiKey、bio、slug 各 1）。
- **卡片 fieldset**：`form-card` 420×181，背景 `#ffffffff`、边 `#e8e8ebff`、圆角
  `[16,16,16,16]`、1pt 边；legend 位于 `(x+17, y+17)` 高 24（1pt 边 + 16pt 内边距），
  说明位于 legend 底部 +6（y+41）高 21，内容栈 `-body` 位于说明底部 +12
  （y+80）高 84、宽 386；组读屏名称 `Workspace`。
- **禁用 fieldset**：`form-off` 根 opacity ≈ 0.45；组 `role="group"` 名称 `Locked`、
  `disabled=true`；内部 `ToneInput` `enabled=false`、`ToneButton` `enabled=false`，
  按压按钮抛 disabled 错误且回调计数保持 0。
- **错误映射与覆盖**：`form-extra` 的 `errors` 为
  `{ apiKey: "API key is required", bio: ["Too short", "Needs detail"], slug:
  "Slug taken", ignored: "Should be suppressed" }`。无 `ToneField` 包裹的
  `ToneInput name="apiKey"` 直接显示表单错误行（alert `API key is required`、
  description 同文案、危险边 `#ce2d32ff`）；`ToneTextarea name="bio"` 在
  `ToneField name="bio"` 内只显示一条 alert `Too short`（数组首条，全页 `Too
  short` 文本计数为 1），textarea description 为 `Too short`、危险边；`ToneField
  error="Override error"` 覆盖表单错误 `Slug taken`（后者不出现），slug 输入
  description 为 `Override error`；`ToneField error={false}` 的 `ignored` 字段
  抑制 `Should be suppressed` 且输入保持普通边 `#8c8c91ff`。
- **提交生命周期**：初始 `errors` 有 name 错误；按 Submit → 原始 `onSubmit` 计数
  `raw` 1（`prevented no`），`onFormSubmit` 未调用（`submits` 0），错误仍在；按
  Cancel → `cancel` 1，不提交也不改变 raw/submits。清空并重新输入 `alpha` 后
  name 错误消失、全页 alert 降为 3；提交 → `onFormSubmit` 收到 `{ name: "alpha",
  email: "ops@acme.dev" }`，`submits` 1、`raw` 2、`saved alpha|ops@acme.dev`。
  把邮箱改为 `bad` 再提交：`onFormSubmit` 运行并由业务校验设置 `email: "Enter a
  valid email"`，字段显示 alert、输入危险边、全页 alert 4，`submits` 仍为 1、
  `raw` 3；改成 `ops@tone.dev` 后错误清除，在邮箱输入按 Enter → `submits` 2、
  `raw` 4、`saved alpha|ops@tone.dev`。
- **显式 values 与 preventDefault**：`form-prevent` 的 `values={{ extra:
  "extra-value" }}` 与注册的 `note` 合并，首次提交 `onFormSubmit` 收到
  `{"note":"hello","extra":"extra-value"}`；打开 Prevent 后再次提交，`onSubmit`
  记录 `prevented:true` 且 `onFormSubmit` 不运行（`submits` 保持 1、`raw` 2）；
  关闭 Prevent、把 note 改为 `hi` 再提交，`onFormSubmit` 收到
  `{"note":"hi","extra":"extra-value"}`。
- **值收集覆盖控件**：`form-extra` 错误存在时提交 `raw` 1、`submits` 0；点击
  Clear errors（清空 errors 映射并清除 slug 显式错误）后全部错误消失、全页 alert
  降为 1，各输入恢复 `#8c8c91ff` 边；再提交 `onFormSubmit` 收到
  `apiKey=sk_test;bio=hi;slug=taken;ignored=ok;ws=tone-ui`（`ToneInput`、
  `ToneTextarea`、`ToneField` 内具名输入与 `error={false}` 字段均按注册值收集）。
- **ToneFormField 适配**：`field` 的 `isTouched=false`、`errors=["Too short"]` 时
  不显示错误与描述仍可见（`Public handle`）；点击 Touch 后 alert `Too short` 出现、
  描述被错误行替换、输入危险边；切换为 `[{ message: "Object issue" }, "Second"]`
  后 alert 变为 `Object issue`（仅 1 条文本）。
- **深色 token**：卡片 fieldset 背景 `#171719ff`、边 `#262629ff`、圆角 16；禁用
  fieldset opacity ≈ 0.45；legend `#fafafaff`；说明与 hint `#b4b4baff`；错误文案
  `#ff9592ff`；无效标签 `#ff9592ff`；无效输入背景 `#121213ff`、边 `#cb3c41ff`、
  内嵌凹槽 `{0,1,1.5,0,#0000003d,inset}`。

## 与 Tone 的差异

- **无 DOM `<form>` / `FormData` / TanStack Form**：Tone 的 `ToneForm` 基于
  `@base-ui/react/form`，用真实 `<form>` 与 `FormData` 收集具名输入并配合
  `@tanstack/react-form`；NSH 没有 DOM 表单与这些库，改为 **signals + 上下文**
  （`form-context.ts`）：`ToneInput` / `ToneTextarea` / `ToneCheckboxGroup` 以及
  任何调用 `useToneFormValue(name, getter)` 的控件按 `name` 注册实时值 getter，
  提交时收集并合并 NSH 扩展的 `values` 属性。未注册的自定义控件（如只有 `name`
  的旧控件）不会自动进入 `values`，需调用 `useToneFormValue` 或传入 `values`。
- **不重导出 TanStack hooks**：Tone 导出 `useToneForm = useForm`、
  `useToneFormField = useField`、`useToneFormStore = useStore`；NSH 不引入
  TanStack，改用 signals 管理值/错误，并提供 `useToneFormContext`、
  `useToneFormValue`、`useToneFormError` 与 `ToneFormField` 适配同形 `field` 对象。
- **提交事件形状**：Tone 的 `onSubmit` 是 React DOM submit 事件处理器，`onFormSubmit`
  由 BaseForm 在通过自身校验后调用；NSH 的 `onSubmit` 接收
  `ToneFormSubmitEvent { values, errors, preventDefault(), defaultPrevented }`，
  每次提交尝试都会先运行，调用 `preventDefault()` 可阻止 `onFormSubmit`；
  `onFormSubmit` 只在 `errors` 映射无非空消息且没有无效 `ToneField` 时运行。
  `validationMode` 仅存入上下文（NSH 没有 Base UI Field 校验器与 TanStack
  validators），外部错误始终立即显示。
- **Enter 提交**：Tone 中 `<form>` 的隐式提交依赖浏览器与提交按钮；NSH 中
  `ToneInput` 收到 Return（非输入法组合期间）会先执行自身 `onSubmit`，再调用
  最近 `ToneForm` 的 `submit()`；`ToneTextarea` 是换行输入不自动提交。中文输入法
  组合期间的 Enter 由 `ToneInput` 既有的组合守卫吞掉，`ToneForm` 本身不需要额外
  `onKeyDown` 判断。`ToneButton` 默认 `type="button"`，提交按钮需显式
  `type="submit"`（Tone 的 `ToneButton` 会渲染原生 `<button>`，默认类型为 submit）。
  `type="reset"` 接受但对齐为普通按钮（NSH 无原生表单重置）。
- **ToneField 的集成方式**：Tone 通过 `BaseField.Root` 注入 id/aria 关联并由
  `useToneFormError(name)` 读取；NSH 的 `ToneField` 新增 `name`、`controlId`、
  `htmlFor`、`hint`，读取 `ToneFormContext`（显式 `error` 优先；`error={false}`
  抑制；其余取 `form.errorFor(name)`），注册有效性，并把字段上下文（`controlId`、
  `name`、错误/说明、invalid/disabled/required）提供给子控件。NSH 无 label/for 与
  DOM id，`ToneInput` / `ToneTextarea` 通过字段上下文继承 `nativeID`、禁用、必填、
  无效态与 description；在 `ToneField` 内不再重复渲染表单错误行。
- **ToneFieldset 无原生 `<fieldset>`/`<legend>`**：Tone 使用
  `@base-ui/react/fieldset` 的原生 fieldset/legend 与 disabled 属性；NSH 用
  `View` + `Text` 重建同样视觉（15pt/600 legend、2pt 下边距、说明 −8pt 上移、
  12pt 内部栈、卡片 16pt 圆角/内边距），根为 `role="group"` 并以 legend 为读屏
  名称；`disabled` 通过上下文透传给 `ToneField` / `ToneInput` / `ToneTextarea` /
  `ToneCheckboxGroup` / `ToneButton`，而不是浏览器原生 fieldset 禁用（非这些组件
  的普通 `View` 子项只继承 45% 视觉）。
- **无折叠错误动画**：与既有 `ToneField` 一致，错误行立即出现/消失，没有
  `ToneCollapse` 折叠、`ToneFieldError` 的 `forceShow` 或末文案锁存；`ToneField`
  错误行沿用既有 12pt/400 行高 19.8 的 `fieldErrorStyle`（Tone 的 `ToneFieldError`
  为 13pt/500 加 `pt-1`）。`ToneForm(name)` 仅接受对齐。
- **NSH 扩展**：`errors`、`validationMode`、`values`、`style`、`variant`、
  `disabled` 支持 `Live`；新增 `ToneForm.values`、`useToneFormContext`、
  `useToneFormValue`、`useToneFormError`、`useToneFieldContext`、
  `resolveToneFormError`、`normalizeToneFormErrors`、`toneFormErrorsHaveAny`、
  `ToneFormSubmitEvent`、`ToneField.name/controlId/htmlFor/hint`、
  `ToneInput/ToneTextarea.name/id`、`ToneButton.type`、
  `ToneCheckboxGroup/ToneInput/ToneTextarea` 的表单上下文集成与默认导出。
