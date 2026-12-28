# 组件 API 参考（中文）

> 由 `scripts/build-skill.mjs` 从 `docs/registry/components.tsv` 与 `docs-site/src/content/api/*.zh.md` 生成，共 171 个已交付条目。每页完整文档：`https://yuze0101.github.io/nsh-tone/zh/components/<id>.md`。
> 离线查询：`node scripts/tone.mjs api <id> --lang zh`。

## ToneNumberKeyboard — `number-keyboard` (安全数字键盘)

ToneNumberKeyboard — Tone UI 的自定义移动端数字键盘（bucket B：NSH View + Button 网格 + Overlay）：48pt 按键网格，支持默认三列与 sidebar 四列模式（右侧删除 + 主色斜切确认按钮）、可选标题/关闭头栏、额外键（默认 "."）、收起键兜底、PIN 场景 Fisher–Yates 数字洗牌、420ms/75ms 长按退格连发、45% 禁用态、内联或底部停靠 Overlay 与安全区留白、中英文案和深浅色 token。

```tsx
import { signal, Text, View } from "nsh";
import { ToneNumberKeyboard } from "nsh-tone";

function PinPad() {
  const pin = signal("");
  return (
    <View style={{ gap: 8 }}>
      <Text>{`PIN: ${"•".repeat(pin().length)}`}</Text>
      <ToneNumberKeyboard
        inline
        title="Payment PIN"
        mode="sidebar"
        locale="en"
        confirmDisabled={pin().length < 4}
        onInput={(key) => pin.set(pin() + key)}
        onDelete={() => pin.set(pin().slice(0, -1))}
        onConfirm={() => submit(pin())}
        onClose={() => pin.set("")}
      />
    </View>
  );
}
```

### API — ToneNumberKeyboard

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | `true` | 面板可见性（停靠 Overlay 或内联） |
| `onClose` | `() => void` | — | 关闭回调；显示头栏收起箭头，且默认模式无额外键时显示左下角收起键 |
| `onInput` | `(key: string) => void` | 必填 | 数字键与额外键按下时调用 |
| `onDelete` | `() => void` | — | 退格单击或长按连发时调用 |
| `onConfirm` | `() => void` | — | sidebar 确认按钮调用（未禁用时） |
| `mode` | `"default" \| "sidebar"` | `"default"` | 三列键盘，或带右侧删除 + 确认列的键盘 |
| `extraKey` | `string \| null` | `"."` | 额外键：默认模式左下角 / sidebar 末尾；`null` 或 `""` 隐藏；sidebar 额外键为普通 surface 键，默认模式额外键为透明键 |
| `shuffle` | `boolean` | `false` | 打开 / 变化时随机排列十个数字 |
| `title` | `string` | — | 头栏标题与默认分组名称 |
| `confirmLabel` | `string` | 本地化 | 确认按钮文案（默认 "Done" / 「完成」） |
| `confirmDisabled` | `boolean` | `false` | 禁用并 45% 淡化 sidebar 确认按钮 |
| `inline` | `boolean` | `false` | 在文档流内渲染，而不是底部 Overlay |
| `disabled` | `boolean` | `false` | 整板 45% 淡化并拦截所有输入 |
| `haptic` | `boolean` | `true` | 为兼容保留；NSH 无触觉引擎（无操作） |
| `sound` | `boolean` | `false` | 为兼容保留；NSH 无音效引擎（无操作） |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | 文案语言（`zh*` 为中文） |
| `class` / `className` | `string` | — | 根附加类 |
| `accessibilityLabel` | `string \| null` | 标题 / 本地化 | 分组无障碍名称覆盖（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到面板根样式（NSH 新增） |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

## ToneButton — `button` (按钮)

ToneButton — Tone UI 按钮在 nsh/base Button 上的 NSH 原生实现：6 种变体、8 档尺寸、图标、加载/选中/禁用态与无障碍语义。

```tsx
import { ToneButton } from "nsh-tone";

<ToneButton label="保存" variant="primary" onPress={() => save()} />
<ToneButton label="取消" variant="secondary" size="sm" />
<ToneButton label="新建" variant="accent" icon="plus" />
<ToneButton label="删除" variant="destructive" />
<ToneButton variant="ghost" size="icon" icon="search" accessibilityLabel="搜索" />
<ToneButton label="保存中" loading />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 可见标签；纯图标按钮用 `accessibilityLabel` |
| `children` | `JSX.Element` | — | 自定义内容，替换默认标签行 |
| `variant` | `"primary" \| "accent" \| "secondary" \| "ghost" \| "destructive" \| "link"` | `"primary"` | 语义变体 |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"md"` | 尺寸档（桌面/触摸两套高度） |
| `icon` | `ToneIconName` | — | 前置 Lucide 子集图标 |
| `trailingIcon` | `ToneIconName` | — | 后置图标（loading 时隐藏） |
| `loading` / `busy` | `boolean`（可为实时 getter） | `false` | 加载中：显示旋转指示器、拒绝按压、`aria-busy`，不变暗 |
| `disabled` | `boolean` | `false` | 禁用：不响应按压，45% 透明度，读屏报 disabled |
| `selected` | `boolean` | `false` | 选中/当前态：读屏报 selected，填充取选中 shade |
| `fullWidth` | `boolean` | `false` | `alignSelf: stretch` 撑满行宽 |
| `accessibilityLabel` | `string \| null` | `label` | 读屏名称（图标按钮必填） |
| `accessibilityHint` | `string \| null` | — | 读屏提示 |
| `style` | `ViewStyle`（实时） | — | 追加样式（外边距、flex、宽度） |
| `class` | `string` | — | 追加 Tailwind 类（look 的类在前） |
| `testID` | `string` | — | 测试标识 |
| `onPress` / `onPressDown` / `onPressUp` | `() => void` | — | 按压回调（来自 `nsh/base` `Button`） |

## ToneButtonGroup — `button-group` (按钮组)

ToneButtonGroup — Tone UI 按钮组，基于 NSH View + context 与 looks/button-group.ts buttonGroupLook：attached 纸质宿主（tone-bg-card、1pt tone-border、10pt 圆角、4pt 内边距、shadowXs）、按钮间 1×16 hairline 分隔线（tone-border-strong，相邻激活按钮时 110ms 淡出）、垂直/水平朝向、非附着 gap 6 模式、group size/disabled 传播到 ToneButton、attached 变体与紧凑尺寸、dark 调色板实时切换。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneButtonGroup } from "nsh-tone";

function RangePicker() {
  const range = signal("day");
  return (
    <ToneButtonGroup accessibilityLabel="View range">
      <ToneButton
        label="Day"
        variant="ghost"
        selected={range() === "day"}
        onPress={() => range.set("day")}
      />
      <ToneButton
        label="Week"
        variant="ghost"
        selected={range() === "week"}
        onPress={() => range.set("week")}
      />
      <ToneButton
        label="Month"
        variant="ghost"
        selected={range() === "month"}
        onPress={() => range.set("month")}
      />
    </ToneButtonGroup>
  );
}
```

### API

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 横向一行或纵向一列 |
| `attached` | `boolean` | `true` | 是否使用附着纸质宿主 + 分隔线 |
| `size` | `ToneButtonSize` | 未设置（子按钮默认 `md`） | 传给未自行设置 `size` 的子 `ToneButton`；子按钮自己的 `size` 优先 |
| `disabled` | `boolean` | `false` | 禁用组内全部 `ToneButton`（自身 `disabled` 或 `loading` 语义不变） |
| `children` | `JSX.Element` | — | 建议使用 `ToneButton`；分隔线激活检测依赖 `ToneButton` 通过 context 注册 |
| `class` / `className` | `string` | — | 追加到根 View 的类名（`class` 优先） |
| `style` | `ViewStyle` | — | 合并到宿主样式之上（例如 padding / margin / alignSelf） |
| `testID` | `string` | — | 根 View 测试 ID；分隔线自动派生 `${testID}-divider-${index}`（index 从 1 开始） |
| `accessibilityLabel` | `string \| null` | — | 根 View 的无障碍标签；根节点 `role="group"` |

## ToneLabel — `label` (标签)

ToneLabel — Tone UI 排版标签，基于 View + Text：sm/md/lg 尺寸、default/muted 墨色、invalid 与 disabled 状态、危险色必填星号、可本地化的可选项注释、自定义内容与分组读屏名称。

```tsx
import { ToneLabel } from "nsh-tone";

<ToneLabel label="Email" required />
<ToneLabel label="Website" optional />
<ToneLabel label="API key" required invalid />
<ToneLabel label="Locked" required disabled />
<ToneLabel label="备注" optional optionalLabel="可选" />
<ToneLabel label="Section" size="lg" tone="muted" />
```

### Props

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

## ToneTagInput — `tag-input` (标签输入框)

ToneTagInput — Tone UI 标签/芯片输入框，基于 NSH Input + View + looks/tag-input.ts：微凹 Tone 输入井（sm 32 / md 36 / lg 42、accent focus-within 光晕、danger invalid 环、禁用填充）、10pt 同心圆角芯片（13pt/500、可选 Backspace 警戒态 danger-soft）、16pt 移除按钮、Enter / 逗号 / 粘贴提交、重复与空白跳过、maxTags 上限与 n/max 计数、stripHash、实时读屏公告、zh/en 占位与移除名称；全部颜色来自 tone-* token。

```tsx
import { signal } from "nsh";
import { ToneTagInput } from "nsh-tone";

function StackTags() {
  const tags = signal<string[]>(["react", "tailwind", "base-ui"]);
  return (
    <ToneTagInput
      value={tags()}
      onChange={(next) => tags.set(next)}
      placeholder="Add tag and press Enter..."
    />
  );
}
```

### API — ToneTagInput

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `Live<ReadonlyArray<string> \| undefined>` | — | 受控标签数组；缺省时使用内部非受控数组 |
| `defaultValue` | `ReadonlyArray<string>` | `[]` | 非受控初始标签；不会被 `stripHash` 清洗（与 Tone 一致） |
| `onChange` | `(next: string[]) => void` | — | 标签数组变化回调（Enter / 逗号 / 粘贴 / Backspace / 移除按钮） |
| `placeholder` | `Live<string \| undefined>` | — | 空标签时的自定义占位；有标签未达上限时显示 `Add...` / `添加...`，达到上限显示 `Max N` / `已达上限 N` |
| `size` | `Live<"sm" \| "md" \| "lg" \| undefined>` | `"md"` | 输入井最小高度 `32 / 36 / 42`；内联输入字号在指针平台 14pt、触控平台 16pt |
| `maxTags` | `Live<number \| undefined>` | `12` | 最大标签数（非法/负数回退 12）；达到上限显示计数与上限占位，提交被截断并公告 |
| `stripHash` | `Live<boolean \| undefined>` | `false` | 提交时去掉每个值开头的单个 `#` |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用输入与移除按钮；输入井改用 `tone-bg-disabled` 填充与 `tone-border` 边 |
| `required` | `Live<boolean \| undefined>` | `false` | 仅接受以对齐 Tone API（NSH 无隐藏表单输入，不产生视觉/读屏效果） |
| `error` | `Live<string \| boolean \| null \| undefined>` | — | 真值或 `aria-invalid` 使输入井进入危险态；非空字符串同时渲染内联 `role="alert"` 错误行（`pt-1`、gap 6、13pt/500 danger-ink + 12pt circle-alert 图标） |
| `id` | `string` | — | 输入框 `nativeID`（输入井 `nativeID` 为 `${id}-field`） |
| `name` | `string` | — | 仅接受以对齐 Tone API（NSH 无隐藏表单输入） |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | 输入框读屏名称 |
| `accessibilityHint` | `string \| null` | — | 输入框读屏提示 |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | 危险态别名（不产生错误文案） |
| `aria-describedby` | `string \| null` | — | 无错误文案时映射为输入框 `accessibilityDescription` |
| `aria-labelledby` | `string \| null` | — | 仅接受以对齐 Tone API（NSH 无 DOM id 关联） |
| `locale` | `Live<string \| undefined>` | `"en"` | 占位、移除按钮名称与公告语言（`zh*` 使用中文） |
| `class` / `className` | `string` | — | 输入井类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到输入井样式 |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 合并到外层包装列 |
| `testID` | `string` | — | 输入框 testID；输入井 `${testID}-field`、芯片 `${testID}-chip-${safeTag}`（非字母数字转 `_`）、移除按钮 `-chip-${safeTag}-remove`、计数 `-count`、错误行 `-error`、公告区 `-live` |

## ToneForm — `form` (表单)

ToneForm + ToneFieldset + ToneFormField — Tone UI 表单体系在 NSH signals 上的实现（looks/form.ts + form-context.ts）：16pt 间距满宽表单列与 group 读屏语义、errors 映射按 name 流入 ToneField/ToneInput/ToneTextarea、16pt 圆角卡片或纯文本 fieldset（15pt/600 legend、13pt 弱化说明、12pt 内部栈、45% 禁用并透传禁用）、具名控件值注册 + Enter / type="submit" 提交、onSubmit(preventDefault) 与有效时 onFormSubmit(values)、ToneFormField TanStack 形状适配与 extractToneFieldError；全部颜色来自 tone-* token。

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

### API — ToneForm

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

### API — ToneFieldset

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

## ToneField — `field` (表单项)

ToneField — Tone UI 表单项包装，基于 View + ToneLabel：带必填/可选/非法/禁用状态与尾部操作的标签行、控件 children、带图标的 alert 错误行或弱化描述行。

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

### Props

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

## ToneFieldGroup — `field-group` (表单项分组)

ToneFieldGroup — Tone UI 的表单项分组，基于 NSH `View`、`Text` 与 `ToneFieldsetContext`（B 类组合件，目录名 "Field Group" 表单项分组）：无边框、无内边距的满宽 `role="group"` 分组；仅在提供 `legend` 或 `description` 时绘制的带底线标题区（2pt 间距，15pt/600 `tone-ink` 标题在 14pt `muted` 说明之上，10pt 底部内边距与 1pt `tone-border` 底线，文案可为字符串或 JSX）；主体在 `columns={1}` 时为 16pt 间距纵向列，在 `columns={2}` 时从 640pt `sm` 窗口宽度起变为 `minmax(0, 1fr)` 两等分响应式网格；`disabled` 时降为 45% 不透明度，并通过 `ToneFieldsetContext` 禁用嵌套的 `ToneField` / `ToneInput` / `ToneButton`。

### API — `ToneFieldGroup`

| 属性 | 类型 | 说明 |
|---|---|---|
| `legend` | `string \| JSX.Element` | 分组标题：字符串渲染为 15pt/600 标题，JSX 原样渲染 |
| `description` | `string \| JSX.Element` | 标题下的辅助说明（字符串为 14pt muted） |
| `columns` | `Live<1 \| 2> = 1` | `2` 从 640pt 起为响应式两列网格，低于 640pt 为单列 |
| `disabled` | `Live<boolean> = false` | 分组降为 45% 不透明度，无障碍状态 `disabled`，并通过 `ToneFieldsetContext` 禁用嵌套控件（NSH 增补） |
| `accessibleLabel` / `accessibilityLabel` / `"aria-label"` | `string \| null` | 分组读屏名称，覆盖字符串 `legend`（NSH 增补） |
| `viewportWidth` | `number` | 代替 `windowSize().width` 的 640pt 断点窗口宽度（NSH 增补；便于测试与嵌入布局确定性） |
| `class` / `className` | `string` | 根节点额外类名 |
| `testID` | `string` | 前缀；后缀见下 |
| `style` | `Live<ViewStyle>` | 最后合并的根节点额外样式 |
| `children` | `JSX.Element \| JSX.Element[]` | 由主体排布的字段 / 控件 |

## ToneTable — `table` (表格)

ToneTable — Tone UI 复合表格，基于 NSH 基座 Table 部件与 looks/table.ts tableLook：边框纸卡或表面、通过 context 下发的 compact/default/spacious 密度内边距、带 ↑/⇅ 字符与旋转箭头盒的可排序表头、可选中行及悬停/按压态、subtle 表头/表尾带与行分隔线、maxHeight 下的吸顶表头、横向边缘渐隐与 13pt 等宽数字。

```tsx
import { signal, Text } from "nsh";
import {
  ToneBadge,
  ToneTable, ToneTableBody, ToneTableCell, ToneTableCaption,
  ToneTableFooter, ToneTableHead, ToneTableHeader, ToneTableRow,
} from "nsh-tone";

const sortDir = signal<"asc" | "desc" | null>(null);
const selected = signal("search");

<ToneTable testID="latency" accessibilityLabel="Endpoint latency" density="default" maxHeight={240} stickyHeader>
  <ToneTableCaption>Endpoint latency · 接口延迟</ToneTableCaption>
  <ToneTableHeader>
    <ToneTableRow>
      <ToneTableHead testID="latency-endpoint" sortable sortDirection={sortDir()} onSort={() => sortDir.set(sortDir() === null ? "asc" : sortDir() === "asc" ? "desc" : null)}>
        Endpoint
      </ToneTableHead>
      <ToneTableHead>Method</ToneTableHead>
      <ToneTableHead>Status</ToneTableHead>
      <ToneTableHead align="end">P95</ToneTableHead>
    </ToneTableRow>
  </ToneTableHeader>
  <ToneTableBody>
    <ToneTableRow testID="row-search" selected={selected() === "search"} onPress={() => selected.set("search")}>
      <ToneTableCell><Text>{"/v1/search"}</Text></ToneTableCell>
      <ToneTableCell>{"POST"}</ToneTableCell>
      <ToneTableCell><ToneBadge tone="success" size="sm" label="200" /></ToneTableCell>
      <ToneTableCell align="end">{"84 ms"}</ToneTableCell>
    </ToneTableRow>
  </ToneTableBody>
  <ToneTableFooter>
    <ToneTableRow>
      <ToneTableCell>{"1 endpoint"}</ToneTableCell>
      <ToneTableCell />
      <ToneTableCell>{"1 OK"}</ToneTableCell>
      <ToneTableCell align="end">{"84 ms avg"}</ToneTableCell>
    </ToneTableRow>
  </ToneTableFooter>
</ToneTable>;
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | — | `ToneTableHeader`、`ToneTableBody`、`ToneTableFooter`、`ToneTableCaption`（惯例说明文字放最前）。 |
| `bordered` | `Live<boolean>` | `true` | 纸卡外观（`tone-bg-card`、1px `tone-border`、16pt 圆角、`shadowCard`）；`false` 使用 `tone-bg-surface`。 |
| `density` | `Live<"compact" \| "default" \| "spacious">` | `"default"` | 通过 context 下发给所有部件的单元格内边距密度。 |
| `stickyHeader` | `Live<boolean>` | `false` | 在纵向滚动器内吸附表头；仅在同时给出 `maxHeight` 时生效。 |
| `maxHeight` | `number \| string` | — | 内层纵向 `Scroll` 的最大高度；数字字符串用 `parseFloat` 解析。 |
| `accessibilityLabel` | `string \| null` | — | 表格无障碍名称（`role="table"`）。 |
| `style` | `Live<ViewStyle>` | — | 基座表格额外样式（基础 `width: "100%"`）。 |
| `wrapperStyle` | `Live<ViewStyle>` | — | 纸卡包装层额外样式（最后合并）。 |
| `scrollStyle` | `Live<ViewStyle>` | — | 外层横向滚动器额外样式。 |
| `wrapperClass` / `wrapperClassName` | `string` | — | 纸卡包装层 class（互为别名）。 |
| `scrollClass` / `scrollContainerClassName` | `string` | — | 外层横向滚动器 class（互为别名）。 |
| `class` | `string` | — | 基座表格 class。 |
| `testID` | `string` | — | 根 id；派生 id 见上文。 |

### 属性

| 组件 | 属性 | 说明 |
|---|---|---|
| `ToneTableHeader` / `ToneTableBody` / `ToneTableFooter` | `children`、`testID`、`class`、`style` | 分区组（`rowgroup`），表头/表尾使用 subtle 带并由 context 提供 section。 |
| `ToneTableRow` | `children`、`selected`、`onPress`、`accessibilityLabel`、`testID`、`class`、`style` | 自定义 `View role="row"`；`selected` 填充 `tone-bg-selected` 并暴露选中态；`onPress` 增加可聚焦、可按压与 `tone-bg-active`。 |
| `ToneTableHead` | `children`、`sortable`、`sortDirection`、`onSort`、`align`、`accessibilityLabel`、`testID`、`class`、`style` | 列表头单元格；`align`：`"start"`（默认）/`"center"`/`"end"`；`sortable` 用带 `↑`/`⇅` 箭头的 `Button` 包裹内容并调用 `onSort`。 |
| `ToneTableCell` | `children`、`align`、`testID`、`class`、`style` | 数据/表尾单元格；字符串/数字子节点获得 13pt 等宽单元格样式（表尾 500 `tone-ink`，表体 400 `tone-ink-secondary`）。 |
| `ToneTableCaption` | `children`、`testID`、`class`、`style` | 说明视图；字符串/数字子节点获得居中 13pt `tone-ink-muted`、上下内边距 10。 |

## ToneGlassPill — `glass-pill` (玻璃胶囊)

ToneGlassPill —— Tone UI 的浮动玻璃胶囊，适配为 NSH View（`nsh/base` View + `signal`）：`tier="floating"`、胶囊圆角与可选交互高光 / 按压反馈的 `ToneGlass`，包裹一行横向内容（8pt 间距、14×6pt 内边距），含可选前置图标槽（14pt 图标）、单行 15pt/500 墨色标签与可选后置徽标——字符串与数字渲染为 `tone-accent-soft` 底的胶囊芯片，`tone-accent-ink` 文字 12pt/500 `tone-text-xs`、6×2pt 内边距、9999 圆角；其它节点按原样渲染；`selected` 在表面外加 1pt `tone-accent` 描边；`media` / `clarity` / `tier` / `glintMode` 透传给玻璃表面。

### API —— `ToneGlassPill`

| 属性 | 类型 | 说明 |
|---|---|---|
| `interactive` | `boolean = false` | 启用按压高光与 0.98 按压缩放（仅完整动效） |
| `icon` | `JSX.Element \| JSX.Element[]` | 前置图标槽（演示中为 14pt 图标或状态圆点） |
| `badge` | `string \| number \| JSX.Element \| JSX.Element[]` | 后置徽标：字符串/数字渲染为强调柔和底胶囊芯片；其它节点按原样渲染 |
| `children` | `string \| JSX.Element \| JSX.Element[]` | 标签内容 |
| `selected` | `boolean = false` | 在胶囊外加 1pt `tone-accent` 描边 |
| `tier` | `"floating" \| "bar" = "floating"` | 透传给玻璃表面的浮层层级 |
| `media` | `boolean = false` | 照片之上的磨砂 media 玻璃 |
| `clarity` | `"clear" \| "frosted" \| "tinted"` | media 玻璃清晰度预设 |
| `glintMode` | `"press" \| "hover" \| "both" = "press"` | 高光触发模式 |
| `as` | `ToneGlassAs = "div"` | `button` 使根成为可聚焦按钮 |
| `onPress` | `() => void` | 按压回调 |
| `accessibilityLabel` | `string \| null` | 无障碍名称 |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；`-glint`、`-icon`、`-label`、`-badge`、`-badge-text` 后缀 |
| `style` | `ViewStyle` | 最后合并的根附加样式 |

## ToneStepper — `stepper` (步骤条)

ToneStepper — Tone UI 的多步骤流程指示器（bucket B：View/Text + base Button）：horizontal 隐藏滚动条横向 Scroll / vertical 绝对导轨、done/active/pending/error 四态 24pt 徽章、14pt 标签 + 13pt 等宽 meta + 可选描述、1.5pt 连接线填充（done 全 / error 半 danger / 其余 0）、点击步骤与 onStepClick、aria-current="step"、状态化读屏名、45% 禁用、步骤序号/名称/元信息、中文文案与深色 token。

```tsx
import { signal } from "nsh";
import { ToneStepper } from "nsh-tone";

function Wizard() {
  const step = signal(1);
  return (
    <ToneStepper
      currentIndex={step()}
      onStepClick={step.set}
      steps={[
        { id: "repo", label: "Repository", meta: "GitHub" },
        { id: "build", label: "Build", meta: "Vite 8", description: "Compile assets" },
        { id: "deploy", label: "Deploy", meta: "Workers" },
      ]}
    />
  );
}
```

### API — ToneStepper

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `steps` | `ReadonlyArray<ToneStepperStep>` | — | 步骤定义；`id` 用于 testID |
| `currentIndex` | `number` | — | 0 起始的当前步骤（响应式）；每步可用 `status` 覆盖；`-1` 全部 pending、超过末项全部 done |
| `orientation` | `ToneStepperOrientation` | `"horizontal"` | 横向滚动行或纵向堆叠 |
| `onStepClick` | `(index: number) => void` | — | 提供后步骤可点击并回传索引；`disabled` 步骤拒绝 |
| `ariaLabel` | `string` | `Steps` / `步骤进度` | 步骤列表读屏名（优先） |
| `accessibilityLabel` | `string \| null` | — | NSH 别名（`ariaLabel` 未设时生效） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 内置文案语言；`zh*` → 中文（`步骤进度`、`已完成`、`出错`） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根列表样式 |
| `class` / `className` | `string` | — | 根列表附加类名 |
| `testID` | `string` | — | 根为 `testID`；步骤 `${testID}-step-${id}`、徽章 `-badge`、序号 `-badge-index`、图标 `-badge-icon`、标签 `-label`、meta `-meta`、描述 `-desc`、包裹层 `${testID}-item-${index}`、横向内容行 `${testID}-row`、连接线 `${testID}-connector-${index}` / `-fill` |

## ToneApprovalCard — `approval-card` (操作审批卡)

ToneApprovalCard — Tone UI 的代理操作审批卡（bucket B：View/Text + Button + Collapsible + Checkbox + Input）：20pt 内边距 raised 卡片、风险等级驱动的边/环/混色底（medium 强边、high danger 边、critical danger 边 + 1pt danger-border 环 + 45% danger-soft 混色底）、盾牌图标 + 15/600 标题 + 风险/已批准/已拒绝徽章、等宽 scope 行、分隔 subtle 参数表（待审批可编辑参数为 sm 等宽右对齐输入）、会话内始终允许复选框、必填暂缓原因面板（校验 alert）与暂缓/允许执行操作行（critical 为 destructive 审批钮），返回 pending 重置内部状态，中英文案与深色 token。

```tsx
import { ToneApprovalCard } from "nsh-tone";

function Approval() {
  return (
    <ToneApprovalCard
      title="Run shell command"
      riskLevel="high"
      scope={["shell.exec", "workspace: acme-prod"]}
      parameters={[{ key: "command", value: "tone migrate --apply", editable: true, description: "Migration command" }]}
      onParameterChange={(key, value) => console.log(key, value)}
      allowSessionToggle
      requireRejectReason
      onApprove={() => console.log("approved")}
      onApproveAlways={() => console.log("always")}
      onReject={(reason) => console.log("declined", reason)}
    />
  );
}
```

### API — ToneApprovalCard

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string` | 必填 | 操作标题（15pt/600，单行截断） |
| `scope` | `ReadonlyArray<string>` | `[]` | scope 行（等宽 13pt secondary） |
| `riskLevel` | `ToneApprovalRiskLevel` | — | 风险等级驱动边/环/混色底/徽章/图标与审批钮变体 |
| `parameters` | `ReadonlyArray<ToneApprovalParameter>` | `[]` | 参数行（key/value/editable/description） |
| `onParameterChange` | `(key: string, value: string) => void` | — | 待审批可编辑参数输入回调 |
| `status` | `ToneApprovalStatus` | `"pending"` | 生命周期；回到 pending 重置内部状态 |
| `onApprove` | `() => void` | — | 允许执行 |
| `onApproveAlways` | `() => void` | — | 勾选会话复选框时允许执行（同时使复选框显示） |
| `onReject` | `(reason?: string) => void` | — | 暂缓；要求原因时收到裁剪后的原因 |
| `allowSessionToggle` | `boolean` | `false` | 无 `onApproveAlways` 也显示会话复选框 |
| `alwaysApproveLabel` | `string` | 本地化 | 会话复选框标签覆盖 |
| `requireRejectReason` | `boolean` | `false` | 暂缓先打开必填原因面板 |
| `rejectReasonPlaceholder` | `string` | 本地化 | 原因输入占位覆盖 |
| `approveLabel` / `rejectLabel` | `string` | 允许执行 / 暂缓 | 操作按钮标签覆盖 |
| `locale` | `string` | NSH `locale()` | `zh*` 前缀 → 中文文案 |
| `accessibilityLabel` | `string \| null` | — | 根无障碍标签覆盖（NSH 新增） |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到卡片表面样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

## ToneSidebarNav — `sidebar-nav` (侧边导航)

ToneSidebarNav — Tone UI 的侧边导航（bucket B：View + Scroll）：分组标签、14pt/500 行、10pt 圆角 active/hover 共享元素浮层、图标 + 徽章药丸 + 旋转箭头、可折叠子菜单（base Collapsible 原弹簧展开、激活子项自动展开父级）、折叠成 32pt 图标轨（ToneTooltip 右侧提示 + 右侧 TonePopover 飞出子菜单）、zh/RTL/深色 token。

```tsx
import { signal } from "nsh";
import { ToneSidebarNav } from "nsh-tone";

function Sidebar() {
  const active = signal("inbox");
  return (
    <ToneSidebarNav
      activeId={active()}
      onSelect={active.set}
      groups={[
        {
          label: "Workspace",
          items: [
            { id: "inbox", label: "Inbox", icon: "bell", badge: 4 },
            {
              id: "projects",
              label: "Projects",
              icon: "layers",
              children: [
                { id: "website", label: "Website" },
                { id: "mobile", label: "Mobile", badge: 2 },
              ],
            },
            { id: "settings", label: "Settings", icon: "settings" },
          ],
        },
      ]}
    />
  );
}
```

### API — ToneSidebarNav

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `groups` | `ReadonlyArray<ToneSidebarNavGroup>` | — | 分组定义（响应式）；`label` 折叠时隐藏 |
| `activeId` | `string` | — | 激活行或子项 id（响应式）；命中父项子项时父行也高亮 |
| `onSelect` | `(id: string) => void` | — | 选中叶子行、子项或飞出子项时回传 id；应用拥有 `activeId` |
| `collapsed` | `Live<boolean \| undefined>` | `false` | 折叠成图标轨（工具提示 + 飞出子菜单） |
| `ariaLabel` | `string` | `Sidebar navigation` / `侧边导航` | 导航地标读屏名（优先） |
| `accessibilityLabel` | `string \| null` | — | NSH 别名（`ariaLabel` 未设时生效） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 文案与方向语言；`zh*` → 中文地标名；RTL 基础语言（ar/he/fa/ur/…）设置根 `direction: rtl` 并镜像箭头 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根 `Scroll` 样式 |
| `class` / `className` | `string` | — | 根 `Scroll` 附加类名 |
| `testID` | `string` | — | 根为 `testID`；分组 `${testID}-groups`、`-group-${index}`、`-group-label-${index}`；条目 `${testID}-item-${id}`、`-label`、`-badge`、`-badge-text`、`-icon`、`-chevron`；浮层 `${testID}-active` / `-hover`；子菜单面板 `${testID}-sub-${parentId}`、子行 `${testID}-sub-${subId}`、`-label`、`-badge`；飞出层 `${testID}-flyout-${parentId}`、`-header`；工具提示 `${testID}-tooltip-${id}`（触发器 `-trigger`，气泡标签 `-label`） |

## ToneArtifactCanvas — `artifact-canvas` (产物分屏画布)

ToneArtifactCanvas —— Tone UI 的可停靠 AI 产物协作画布，适配到 NSH View、`nsh` Scroll / Overlay、`nsh/base` Button、ToneBadge、ToneSelect、ToneSegmentedControl、ToneCopyButton、ToneTooltip、ToneButton、ToneSpinner、ToneCodeBlock、ToneDiffViewer 与 `signal`：`.tone-card` 纸面（16pt 连续圆角、1pt `tone-border`、`shadowCard`、裁剪），内含 subtle 工具条（1pt 底线；换行两端对齐行、14×10pt 内边距、8pt 间距）——左侧 14pt/600 标题 + 可选 neutral 类型徽章 + 可选流式旋转指示器/标签 + 可选 14pt muted 摘要，右侧换行组含 sm 版本选择器、sm 视图模式与（预览时）视口分段控制、subtle 分隔的工具组（ghost 复制 / 下载 / 全屏 / 关闭）；可选 2pt `tone-accent-soft` 流式条，内含脉冲的半宽 `tone-accent` 段；以及 `recessed` 可滚动主体（最小 260pt、16pt 内边距），在预览（桌面 `surface` 卡片或 390pt 移动框，带 390px/iOS 头部与抓手胶囊）、代码（ToneCodeBlock）、差异（ToneDiffViewer）与大纲（surface 面板，2pt 间距、按层级缩进的可选行、14pt 标签与等宽 meta）间切换。全屏时卡片由 NSH `Overlay` 承载，四边内缩 16pt、z-index 50、`shadowLg`。

### API —— `ToneArtifactCanvas`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `string` | 头部标题；同时为默认文件名主干（`${title}.txt`） |
| `typeLabel` | `string` | 标题旁可选的 neutral `ToneBadge` |
| `subtitle` | `string` | 当前版本无 `summary` 时的摘要行 |
| `versions` | `ReadonlyArray<ToneArtifactVersion>` | 产物版本；默认最后一个为当前版本 |
| `activeVersionId` | `string` | 受控当前版本 id |
| `defaultVersionId` | `string` | 非受控初始版本 id（默认最后一个版本） |
| `onVersionChange` | `(versionId: string) => void` | 版本选择器回调 |
| `viewMode` | `"preview" \| "code" \| "diff" \| "outline"` | 受控视图模式 |
| `defaultViewMode` | `"preview" \| "code" \| "diff" \| "outline" = "preview"` | 非受控初始视图模式 |
| `onViewModeChange` | `(mode: ToneArtifactViewMode) => void` | 视图模式分段控制回调 |
| `viewport` | `"desktop" \| "mobile"` | 受控预览视口 |
| `defaultViewport` | `"desktop" \| "mobile" = "desktop"` | 非受控初始预览视口 |
| `onViewportChange` | `(viewport: ToneArtifactViewport) => void` | 视口分段控制回调 |
| `preview` | `JSX.Element` | 当前版本无预览时的回退内容 |
| `code` | `string` | 代码回退 |
| `language` | `string` | 语言回退（归一化到 Tone 代码块集合） |
| `filename` | `string` | 文件名回退（默认 `${title}.txt`） |
| `hunks` | `ReadonlyArray<ToneDiffHunk>` | 差异回退 |
| `outline` | `ReadonlyArray<ToneArtifactOutlineItem>` | 大纲回退 |
| `onSelectOutline` | `(item: ToneArtifactOutlineItem) => void` | 按下大纲行时调用 |
| `streaming` | `boolean = false` | 显示流式指示器 / 标签与 2pt 条 |
| `fullscreen` | `boolean` | 受控全屏浮层状态 |
| `onFullscreenChange` | `(fullscreen: boolean) => void` | 全屏切换回调 |
| `onDownload` | `(content: string, filename: string) => void` | 下载动作；接收生效代码与文件名 |
| `onClose` | `() => void` | 设置后渲染关闭按钮并在按下时调用 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根卡片附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根卡片附加样式，最后合并 |

## ToneSheet — `sheet` (抽屉面板)

ToneSheet — Tone UI 边缘抽屉在 nsh/base Sheet 上的实现：底部/顶部/左/右边缘面板、纸面圆角、scrim 遮罩、抓取条、标题/描述/正文/页脚插槽、受控/非受控开关、Escape/遮罩/下滑取消、detents 分段停靠与无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneSheet, ToneInput } from "nsh-tone";

const open = signal(false);
<ToneButton label="Filters" onPress={() => open.set(true)} />
<ToneSheet
  open={open()}
  title="Filters"
  description="Refine the list"
  onOpenChange={(e) => open.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => open.set(false)} />
      <ToneButton label="Apply" onPress={() => open.set(false)} />
    </>
  }
>
  <ToneInput label="Search" placeholder="Search notes…" leadingIcon="search" />
</ToneSheet>

// 右侧详情面板
<ToneSheet
  side="right"
  width={320}
  open={details()}
  title="Details"
  description="Right side panel"
  onOpenChange={(e) => details.set(e.open)}
>
  <Text>Owner · Ada Lovelace</Text>
</ToneSheet>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理 |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开 |
| `side` | `"bottom" \| "top" \| "left" \| "right"` | `"bottom"` | 面板所在/滑入边缘 |
| `title` | `string` | — | 标题；同时作为读屏名称（未设 `accessibilityLabel`） |
| `description` | `string` | — | 标题下说明文案 |
| `children` | `JSX.Element` | — | 面板主体内容 |
| `footer` | `JSX.Element` | — | 底部页脚（右对齐行；`detents` 时固定在可见面板底部） |
| `showClose` | `boolean` | `true` | 是否显示头部关闭按钮 |
| `closeLabel` | `string` | `"Close"` | 关闭按钮读屏名称 |
| `showGrabber` | `boolean` | 底部 `true`，其它 `false` | 是否显示抓取条 |
| `grabberLabel` | `string` | `"Sheet handle"` | 抓取条读屏名称 |
| `width` | `number` | `360` | 左/右面板宽度（受窗口宽度 −48 与 90% 约束） |
| `closeOnEscape` | `boolean` | `true` | Escape / Android 返回是否关闭（仍调用 `onCancel`） |
| `closeOnBackdropPress` | `boolean` | `true` | 点击遮罩是否关闭（仍调用 `onCancel`） |
| `closeOnSwipe` | `boolean` | `false` | 底部面板下滑关闭（超过 30% 高度或 800pt/s） |
| `autoFocus` | `boolean` | `true` | 打开时焦点进入首个控件 |
| `detents` | `SheetDetent[]` | — | 底部面板停靠高度（`"medium"` / `"large"` / `{ height }` / `{ fraction }`） |
| `detent` / `defaultDetent` | `SheetDetent` | — | 受控停靠高度 / 初始停靠高度（默认最小） |
| `onDetentChange` | `(e: { detent: SheetDetent }) => void` | — | 用户拖动或抓取条切换停靠高度 |
| `onOpen` / `onClose` | `() => void` | — | 完全出现 / 完全消失 |
| `onCancel` | `() => void` | — | 用户尝试关闭（Escape、返回、遮罩、下滑），无论是否关闭 |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 关闭或关闭按钮（reason `"cancel"`）；受控时需同步 `open` |
| `accessibilityLabel` | `string \| null` | `title` | 读屏 dialog 名称 |
| `testID` | `string` | — | Sheet 根标识；内容 `${testID}-content`，标题 `${testID}-title`，描述 `${testID}-description`，关闭按钮 `${testID}-close`，页脚 `${testID}-footer` |
| `style` / `class` | 样式 / 类名 | — | 追加到面板样式（`sheetPanelStyle` 之上）/ 面板类名 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim` 遮罩 |
| `footerStyle` / `grabberStyle` | `ViewStyle` | — | 追加到页脚 / 抓取条触控区 |

## ToneInfiniteScroll — `infinite-scroll` (触底无限加载)

ToneInfiniteScroll — Tone UI 的列表底部哨兵（bucket B：List/Scroll onScroll + ToneButton + ToneSpinner）：48pt 最小高的居中状态行，四态——加载中（sm 旋转指示器 + 13pt muted 文案、polite `role="status"`）、失败（`role="alert"` 包装 + secondary sm 重试按钮、refresh 图标与错误文案）、到底（260pt 内两侧 1pt 细线夹 13pt muted 文案、polite status）、待加载（ghost sm「加载更多」按钮）；自动触发由 `scrollOffset`/`viewportHeight`（来自外层 `Scroll` 的 `onScroll`）+ 哨兵 `onLayout` 顶部偏移计算（距离视口底 ≤ threshold 默认 180pt，下一帧延迟检查），支持异步加载器内部追踪、in-flight 去重、错误锁存与手动重试、外部 `error` 覆盖、受控 `loading`、`disabled` 暂停；中英文案、深浅色 token。

```tsx
import { signal, View } from "nsh";
import { Scroll } from "nsh";
import { ToneInfiniteScroll } from "nsh-tone";

function Feed() {
  const offsetY = signal(0);
  const viewportH = signal(240);
  return (
    <View style={{ height: 240 }}>
      <Scroll
        style={{ width: "100%", height: "100%" }}
        onScroll={(e) => {
          offsetY.set(e.offset.y);
          viewportH.set(e.size.height);
        }}
      >
        {/* rows ... */}
        <ToneInfiniteScroll
          hasMore={hasMore()}
          scrollOffset={offsetY()}
          viewportHeight={viewportH()}
          threshold={120}
          onLoadMore={loadNextPage}
        />
      </Scroll>
    </View>
  );
}
```

### API — ToneInfiniteScroll

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `hasMore` | `boolean` | 必填 | 是否仍有更多页可加载 |
| `onLoadMore` | `() => Promise<void> \| void` | 必填 | 哨兵进入触发阈值（或手动重试/加载更多）时调用 |
| `loading` | `boolean` | — | 受控加载态（覆盖内部 Promise 追踪） |
| `error` | `boolean \| string \| null` | — | 外部错误态/文案（显示内联重试按钮）；`false`/`null` 清除内部锁存错误 |
| `threshold` | `number` | `180` | 距底部多少 pt 提前触发（取整且不小于 0；非法值回退 180） |
| `scrollOffset` | `number` | `0` | 外层 Scroll 的内容滚动偏移（`e.offset.y`；替代 Tone `scrollRootRef`，NSH 新增） |
| `viewportHeight` | `number` | 窗口高度 | 外层 Scroll 视口高度（`e.size.height`；NSH 新增） |
| `loadingLabel` | `string` | 本地化 | 加载中文案覆盖 |
| `endLabel` | `string` | 本地化 | 到底文案覆盖 |
| `retryLabel` | `string` | 本地化 | 默认重试文案覆盖 |
| `loadMoreLabel` | `string` | 本地化 | 待加载按钮文案覆盖 |
| `disabled` | `boolean` | `false` | 暂停自动触发（并阻止手动加载调用） |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | 文案语言（`zh*` 为中文） |
| `class` / `className` | `string` | — | 根附加类 |
| `accessibilityLabel` | `string \| null` | — | 哨兵行无障碍名称（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到根状态行样式（NSH 新增） |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

## ToneDiffViewer — `diff-viewer` (代码差异视图)

ToneDiffViewer —— Tone UI 的 AI 代码变更审阅器，适配到 NSH View、`nsh/base` Scroll、ToneButton、ToneBadge、ToneSegmentedControl 与 ToneIcon：16pt 圆角 `.tone-card`，可选凹陷底多文件标签条（sm 分段控件，含 14pt 按文件类型着色的 `file-text` 图标与等宽 `文件名 +adds -dels` 标签），可换行的 subtle 文件头（图标、等宽 600 文件名、可选 neutral 语言徽章、等宽 `+adds` success / `-dels` danger 统计、sm Unified / Side-by-Side 分段控件，以及仍有待审 hunk 时的 primary `全部接受` 按钮），以及以 1pt `tone-border` 分隔的 hunk 栈。每个 hunk 有凹陷底工具栏（等宽 muted `@@` 头；待审时为 secondary 拒绝 + primary 接受，决定后为已接受 / 已拒绝徽章 + ghost 撤销），下方为可横向滚动的等宽 13pt/20pt 代码（unified 最小宽 460：40 / 40 / 18pt 行号列、新增 / 删除 2pt 起始条与柔和底色、24% 透明度 success / danger 词级高亮；split 最小宽 640：两个 36 / 16pt 行号列的半栏，中间 subtle 分隔线）；长上下文段折叠为整行 `展开隐藏的 N 行上下文`；拒绝时代码降为 52% 不透明度；hunk 可直接传入，也可由 `oldCode` / `newCode` 经 `createToneDiffHunks`（jsdiff `structuredPatch` 分组）自动生成；决定、文件选择与视图模式均支持受控 / 非受控。

### API —— `ToneDiffViewer`

| 属性 | 类型 | 说明 |
|---|---|---|
| `filename` | `string` | 单文件文件名（默认 `untitled`）；基名决定文件类型图标着色 |
| `language` | `string` | 单文件语言标签，为真值时渲染为 neutral `ToneBadge` |
| `hunks` | `ToneDiffHunk[]` | 单文件 hunk；非空时优先于 `oldCode` / `newCode` |
| `files` | `ToneDiffFile[]` | 多文件标签页；非空时覆盖单文件属性；文件数大于 1 时显示标签条 |
| `activeFileId` | `string` | 受控活动文件 id（未知时回退第一个文件） |
| `onActiveFileChange` | `(id: string) => void` | 用户切换文件标签时调用 |
| `collapseThreshold` | `number = 6` | 上下文段折叠阈值；`0` 或负数禁用折叠 |
| `viewMode` | `"unified" \| "split"` | 受控视图模式 |
| `defaultViewMode` | `"unified" \| "split" = "unified"` | 非受控初始视图模式 |
| `onViewModeChange` | `(mode: ToneDiffViewMode) => void` | 模式控件切换时调用 |
| `onDecision` | `(hunkId: string, decision: "pending" \| "accepted" \| "rejected") => void` | 拒绝、接受、撤销以及全部接受逐个标记 hunk 时调用 |
| `oldCode` / `newCode` | `string` | 未提供非空 `hunks` 时由 `createToneDiffHunks` 自动比较的原始前后文本（需同时提供） |
| `onApplyAll` | `() => void` | 全部接受将所有待审 hunk 标记接受后调用 |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根节点额外类名 |
| `testID` | `string` | 根 testID；槽位后缀见下 |
| `style` | `ViewStyle` | 最后合并的根样式 |

## ToneCodeBlock — `code-block` (代码块)

ToneCodeBlock — Tone UI 语法高亮代码块，基于 NSH View/Text/Scroll 与 looks/code-block.ts codeBlockLook：subtle 纸面 22pt 连续圆角、语言标签或胶囊标签页（roving tablist）、换行切换与复制按钮、行号与 diff 沟槽、高亮/增删行色条、轻量 tokenizer 映射 Tone 语法配色、48pt 底部渐隐与展开/收起栏、maxHeight 双向滚动。

```tsx
import { ToneCodeBlock } from "nsh-tone";

<ToneCodeBlock
  tabs={[
    { id: "tsx", label: "card.tsx", code: tsxSource, highlightLines: [4], addedLines: [9] },
    { id: "css", label: "tokens.css", code: cssSource },
  ]}
/>;

<ToneCodeBlock
  title="motion.ts"
  language="ts"
  code={source}
  collapsible
  maxVisibleLines={6}
  maxHeight={240}
/>
```

### Props (ToneCodeBlockProps)

| Prop | Type | Default | Notes |
|---|---|---|---|
| `tabs` | `ReadonlyArray<ToneCodeTab>` | — | Multi-tab mode: array of code tabs. |
| `code` | `string` | — | Single-snippet shorthand when `tabs` is omitted. |
| `title` | `string` | — | Optional header label for single-snippet mode. |
| `language` | `ToneCodeLanguage` | — | Syntax language for single-snippet mode (inferred from tab label/content when omitted; `"text"` fallback). |
| `highlightLines` | `ReadonlyArray<number>` | — | 1-based line numbers to highlight with a soft accent gutter bar. |
| `addedLines` | `ReadonlyArray<number>` | — | 1-based line numbers highlighted as inline diff additions (`+`). |
| `removedLines` | `ReadonlyArray<number>` | — | 1-based line numbers highlighted as inline diff removals (`−`). |
| `showLineNumbers` | `boolean` | — |  |
| `startingLineNumber` | `number` | — |  |
| `defaultWrap` | `boolean` | — | Enable soft line wrapping initially (default `false`). |
| `showWrapToggle` | `boolean` | — | Show the wrap toggle in the header (default `true`). |
| `copyable` | `boolean` | — | Show the copy button in the header (default `true`). |
| `collapsible` | `boolean` | — | Collapse long blocks behind an expand/collapse bar (default `16` visible lines when `true`). |
| `maxVisibleLines` | `number` | — | Maximum lines visible before collapsing (enables the collapse bar when exceeded). |
| `maxHeight` | `number | string` | — | Optional max height for scrolling long snippets (number or numeric px string). |
| `highlight` | `boolean` | — | Enable syntax highlighting (default `true`). |
| `locale` | `string` | — |  |
| `class` | `string` | — | Extra classes on the root surface. |
| `className` | `string` | — | Tone-compatible alias for `class`. |
| `style` | `ViewStyle` | — |  |
| `testID` | `string` | — |  |

## ToneRadioGroup — `radio-group` (单选组)

ToneRadio / ToneRadioGroup — Tone UI 单选组在 nsh/base RadioGroup/Radio 上的实现：accent 环与中心圆点、list/cards 变体、水平/垂直、受控/非受控、label/description/error、invalid、sm/md/lg 环径与无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneRadio, ToneRadioGroup } from "nsh-tone";

const plan = signal("pro");
<ToneRadioGroup
  label="套餐"
  description="随时可更改"
  options={[
    { value: "basic", label: "Basic", description: "个人项目", meta: "Free" },
    { value: "pro", label: "Pro", description: "成长团队", meta: "$12/mo" },
    { value: "team", label: "Team", description: "联系销售", meta: "$49/mo", disabled: true },
  ]}
  value={plan()}
  onChange={setPlan}
/>

<ToneRadio label="独立单选" defaultChecked={false} />
```

### ToneRadioGroup Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` / `defaultValue` | `string` | — | 受控值 / 非受控初值 |
| `onChange` / `onValueChange` | `(value: string) => void` | — | 选中项变化（两者等价，均会调用） |
| `options` | `ToneRadioOption[]` | 必填 | `{ value, label, description?, meta?, icon?, disabled?, testID? }` |
| `label` | `string` | — | 组标签（`fieldLabelStyle`，必填时追加 `*`） |
| `description` | `string` | — | 组说明（无错误时显示在组下方） |
| `error` | `string \| boolean \| null` | — | 错误文案或 invalid 标志；显示 alert 行（danger ink + `circle-alert`） |
| `invalid` | `boolean` | `false` | 标记无效（传给 `RadioGroup` 与每个 `ToneRadio`，圆环变 danger） |
| `required` | `boolean` | `false` | 标签追加 `*` |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | 方向：决定布局（column/row，水平可换行）与 `RadioGroup` 的 `axis` 方向键 |
| `variant` | `"list" \| "cards"` | `"list"` | 普通行 / 可选卡片（卡片弹性换行、gap 8） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 圆环 14 / 16 / 20pt |
| `disabled` | `boolean` | `false` | 整组禁用 |
| `accessibilityLabel` | `string \| null` | `label` | 读屏组名 |
| `testID` | `string` | — | 组标识（`RadioGroup` 根） |
| `style` / `wrapperStyle` / `class` | 样式 | — | 选项容器样式 / 外层（含 label/error）样式 / 类 |

### ToneRadio Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` / `defaultChecked` | `boolean` | `false` | 受控 / 非受控选中 |
| `onChange` | `(e: { checked: boolean }) => void` | — | 与 `nsh/base` `Radio` 相同的事件 |
| `onCheckedChange` | `(checked: boolean) => void` | — | 便捷回调 |
| `label` / `description` / `meta` | `string` | — | 文字列 / 说明 / 行尾注（tabular-nums，faint 色） |
| `icon` | `ToneIconName` | — | 标签前图标（14/16pt，muted；禁用为 ink-disabled） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 圆环/圆点尺寸 |
| `disabled` / `invalid` / `required` | `boolean` | `false` | 禁用 / 无效 / 必填星号 |
| `card` | `boolean` | `false` | 卡片外观（由 `ToneRadioGroup variant="cards"` 传入） |
| `accessibilityLabel` / `accessibilityHint` | `string \| null` | `label` / — | 读屏名称/提示；`description` 写入 `accessibilityDescription` |
| `testID` | `string` | — | 根标识；圆环为 `${testID}-indicator`，圆点为 `${testID}-dot` |
| `children` | `JSX.Element` | — | 自定义行内容（替换 label/description） |

## ToneBottomTabBar — `bottom-tab-bar` (底部标签栏)

ToneBottomTabBar —— Tone UI 的底部导航，适配到 NSH `nsh/base` `Tabs`/`Tab`（桶 A）：非交互外层（`pointer-events: none`）带 6pt 顶部内距、安全区侧边距 `max(12, 安全区左右)` 与底部内距 `max(10, 安全区底部)`——默认吸底（`zIndex: tone-z-dock` 40），`position="fixed"` 经 NSH `Overlay` 停靠，`static` 为相对定位——居中放置浮动玻璃胶囊（`popover` 纸面、浅色 1pt `tone-border` / 深色 `tone-border-strong`、`shadowPopover`、9999 连续胶囊圆角、6pt 内距、`maxWidth: 380`、最小高 `tone-mobile-tabbar-h` 56pt、`overflow: visible` 容纳角标）。非 `static` 时胶囊之后有 `-edge` 底部羽化层（`tone-bg` 底洗 `to top 82% → 52% 处 42% → 透明`，支持背景模糊的平台另加四段阶梯切片 0.5 / 1.5 / 4+135% / 8+150%）。`role="navigation"` 地标（`Main navigation` / `主导航` 或 `ariaLabel`）内，`role="tablist"` 等分列网格（`repeat(N, minmax(0, 1fr))`、4pt 间距）容纳最小 44pt 的标签（胶囊圆角、4×4pt 内距、2pt 间距），含 20pt 图标盒（16pt 图标，激活 ink / 非激活 `tone-text-secondary`）、13pt 单行标签（激活 600 ink、非激活 500 secondary）与角标：`true` 在图标盒逻辑末端 −4pt、顶部 −2pt 绘制 6pt `tone-accent` 圆点；正数在末端 −10pt、顶部 −6pt 绘制最小 18pt 的 `tone-accent-solid` 胶囊，内含 `on-accent` 12pt/600 等宽数字（超过 99 显示 `99+`）。激活胶囊（`-pill`）即 Tabs 指示器——实底纸面（浅色 `surface` / 深色 `elevated`、1pt `tone-border` / 深色 `tone-border-strong`、`shadowXs`、胶囊圆角、在选中标签内绝对填充），由原生放在选中标签上并在完整动效下于标签之间以 snappy 弹簧（520/38/0.9）滑行。禁用标签降至 0.45（TONE-022 下限；Tone 为 40%）且拒绝按压；NSH `Tabs` roving 焦点以方向键 / Home / End 移动（支持 RTL）并自动激活选中；选中新标签时调用 `onChange(id)`。

### API —— `ToneBottomTabBar`

| 属性 | 类型 | 说明 |
|---|---|---|
| `items` | `ReadonlyArray<ToneBottomTabItem>` | 按顺序排列的标签：`id`、`label`、可选 `icon`（内置 Lucide 名称或节点）、`badge`（`number \| boolean`）、`disabled` |
| `activeId` | `string` | 受控选中标签 id |
| `onChange` | `(id: string) => void` | 选中新 id 时调用（重复按当前项不调用） |
| `position` | `"sticky" \| "fixed" \| "static" = "sticky"` | 吸底 `z-index: tone-z-dock`；`fixed` 经 `Overlay` 停靠；`static` 相对定位且无羽化层 |
| `persistViewTransition` | `boolean = false` | 兼容属性；NSH 忽略 |
| `ariaLabel` | `string \| null` | 导航地标朗读名称（默认 主导航 / Main navigation） |
| `locale` | `string` | 默认地标名称语言（`zh*` → 主导航）与 RTL 镜像 |
| `haptic` | `boolean` | 兼容属性；库内无触感 |
| `sound` | `boolean` | 兼容属性；忽略 |
| `class` / `className` | `string` | 追加到外层的额外类 |
| `testID` | `string` | 外层根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的外层附加样式 |

## ToneActionSheet — `action-sheet` (底部操作表)

ToneActionSheet —— Tone UI 的底部操作表，适配到 NSH `nsh/base` `Sheet` 与 `Button`（桶 A）：位于 `popover` 纸面上的底部面板（1pt 顶部 `tone-border` / 深色 `tone-border-strong` 边、`radii.xl` 22pt 顶部连续圆角、`shadowPopover`、最宽 672pt、最高窗口 85%），含 36×4pt `tone-border-strong` 抓取药丸、可选标题栏（15pt/600 ink 标题、14pt muted 描述、幽灵 `x` 关闭按钮、1pt `tone-border` 底分隔线）与可滚动主体：操作组（1pt `tone-border`、`radii.lg` 16pt 连续圆角、`surface` 底、裁剪）内为全宽最小 48pt 的操作按钮——16×12pt 内距、10pt 间距、16pt 图标与 15pt/500 标签（ink，`destructive` 时 `tone-danger-ink`）、行间 1pt `tone-border-subtle` 分隔线、悬停 `tone-hover`、按下 `tone-active`、禁用降至 0.45 且不响应按压——以及 Cancel 按钮（次级纸面：`surface`、1pt `tone-border-strong`、`shadowXs`、`radii.md` 10pt 圆角、最小高 46pt、15pt/600 ink 标签「取消 / Cancel」）。非 `contained` 时是模态 `nsh/base` `Sheet`（`side="bottom"`、居中、672pt 封顶）：原生滑入/淡入动效、`tone-scrim` 遮罩、焦点陷阱/归还、Escape/返回/遮罩关闭与 dialog 语义；`contained` 时填充最近的定位祖先（位于 `tone-z-dock` 40 的 `absolute` 层 + `tone-scrim` 遮罩）：面板自 100%（不透明度 0.92 → 1）以 300ms drawer 曲线滑入，退出至 100%（0.85）用 220ms `exitSpatial`，遮罩 220ms `out` 淡入、110ms `exit` 淡出后卸载；减弱动效仅 120ms 不透明度淡入淡出，瞬时直接切换；Escape（经 NSH `keymap`）与遮罩按压调用 `onClose`。选择可用操作时先 `onClose()` 再 `onSelect()`。

### API —— `ToneActionSheet`

| 属性 | 类型 | 说明 |
|---|---|---|
| `open` | `boolean` | 受控显示状态 |
| `onClose` | `() => void` | 请求关闭：Cancel、关闭按钮、Escape/返回、遮罩按压，或已选中某个操作 |
| `title` | `string` | 标题栏标题；非空时亦为 dialog 读屏名 |
| `description` | `string` | 标题下的说明 |
| `actions` | `ReadonlyArray<ToneActionSheetItem>` | 操作列表：`id`、`label`、可选 `icon`（内置 Lucide 名或节点）、`destructive`、`disabled`、`onSelect` |
| `cancelLabel` | `string` | Cancel 标签（默认 取消 / Cancel） |
| `contained` | `boolean = false` | 渲染于最近的定位祖先内（绝对层 + `tone-scrim`）而非模态 `Sheet` |
| `locale` | `string` | 内置文案语言（`zh*` → 中文） |
| `class` / `className` | `string` | 追加类（模态弹出层） |
| `testID` | `string` | 面板测试 ID；后缀见下 |
| `style` | `ViewStyle` | 追加于面板纸面（`contained`）或 `-root` 纸面（模态）最末 |
| `backdropStyle` | `ViewStyle` | 追加于 `tone-scrim` 遮罩之上 |

## ToneDrawer — `drawer` (底部抽屉)

ToneDrawer — Tone UI 底部抽屉，基于 nsh/base Sheet + looks/drawer.ts：顶部圆角纸面面板、默认 88% 高度上限、grabber 抓取条、可选 36pt 图标块头部 + 关闭按钮、可滚动正文、固定页脚、默认下滑关闭、detents 分段停靠与受控/非受控开关。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDrawer, ToneInput } from "nsh-tone";

const open = signal(false);
<ToneButton label="Filter notes" icon="sliders-horizontal" onPress={() => open.set(true)} />
<ToneDrawer
  open={open()}
  title="Filter notes"
  description="Refine the list · bottom drawer"
  icon="sliders-horizontal"
  onCancel={() => console.log("cancelled")}
  onOpenChange={(e) => open.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => open.set(false)} />
      <ToneButton label="Apply" onPress={() => open.set(false)} />
    </>
  }
>
  <ToneInput label="Search" placeholder="Search notes…" leadingIcon="search" />
</ToneDrawer>;

// 分段停靠：中/高两档，可按抓取条或拖动切换；下滑关闭默认开启
<ToneDrawer
  open={snap()}
  title="Activity"
  description="Drag or press the handle"
  detents={["medium", "large"]}
  defaultDetent="medium"
  grabberLabel="Resize drawer"
  onDetentChange={(e) => detent.set(e.detent)}
  onOpenChange={(e) => snap.set(e.open)}
>
  <ToneScrollArea style={{ maxHeight: 260 }}>{rows}</ToneScrollArea>
</ToneDrawer>;

// 无标题纯操作抽屉，固定 420pt 高度上限
<ToneDrawer
  open={bare()}
  showClose={false}
  showGrabber={false}
  maxHeight={420}
  onOpenChange={(e) => bare.set(e.open)}
>
  <Text>Quick actions</Text>
</ToneDrawer>;
```

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（初始关闭，除非 `defaultOpen`）。 |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开。 |
| `title` | `string` | — | 头部标题，同时作为读屏名称（未设 `accessibilityLabel` 时）。 |
| `description` | `string` | — | 标题下说明文案。 |
| `icon` | `ToneIconName` | — | 头部 36pt 中性图标块中的 Lucide 图标。 |
| `children` | `JSX.Element` | — | 正文内容（默认在滚动视口内）。 |
| `footer` | `JSX.Element` | — | 固定页脚内容（右对齐行、`gap: 8`、可换行）。 |
| `showClose` | `boolean` | `true` | 显示头部关闭按钮。 |
| `closeLabel` | `string` | `"Close"` | 关闭按钮读屏名称。 |
| `showGrabber` | `boolean` | `true` | 显示顶部抓取条。 |
| `grabberLabel` | `string` | `"Drawer handle"` | 抓取条读屏名称。 |
| `closeOnEscape` | `boolean` | `true` | Escape / Android 返回是否关闭（仍触发 `onCancel`）。 |
| `closeOnBackdropPress` | `boolean` | `true` | 点击遮罩是否关闭（仍触发 `onCancel`）。 |
| `closeOnSwipe` | `boolean` | `true` | 下滑关闭（抽屉默认开启；超过 30% 高度或 800pt/s）。 |
| `autoFocus` | `boolean` | `true` | 打开时焦点进入首个控件。 |
| `detents` | `SheetDetent[]` | — | 停靠高度（`"medium"`/`"large"`/`{ height }`/`{ fraction }`）。 |
| `detent` / `defaultDetent` | `SheetDetent` | — | 受控停靠高度 / 初始停靠高度（默认最小）。 |
| `onDetentChange` | `(e: { detent: SheetDetent }) => void` | — | 用户拖动或按压抓取条切换停靠高度。 |
| `maxHeight` | `number \| \`${number}%\`` | `"88%"` | 面板最大高度（pt 或窗口百分比）。 |
| `scrollable` | `boolean` | `true` | 正文是否包在垂直滚动视口内。 |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 移除之后。 |
| `onCancel` | `() => void` | — | 用户尝试关闭（Escape、返回、遮罩、下滑），无论是否关闭。 |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 关闭请求或关闭按钮；受控时需同步 `open`。 |
| `accessibilityLabel` | `string \| null` | `title` → `"Drawer"` | 读屏 dialog 名称。 |
| `testID` | `string` | — | Sheet 根标识；内容 `${testID}-content`，头部 `-header`、图标 `-icon`、文案列 `-copy`、标题 `-title`、描述 `-description`、正文 `-body`、页脚 `-footer`、关闭按钮 `-close`。 |
| `style` / `class` | `Live<ViewStyle>` / `string` | — | 追加到面板样式（`sheetPanelStyle("bottom")` + `drawerLook` 之上）/ 面板类名。 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim` 遮罩。 |
| `footerStyle` / `grabberStyle` / `bodyStyle` | `ViewStyle` | — | 追加到页脚 / 抓取条触控区 / 正文容器（滚动视口或普通 View）。 |

## ToneStickyActionBar — `sticky-action-bar` (底部吸底操作栏)

ToneStickyActionBar — Tone UI 的移动端底部操作栏（bucket B：View + ToneButton + Overlay）：bar glass 表面 + 1pt rail 顶线、安全区留白与 672pt 最大宽居中行，左侧 44pt 最小图标按钮（17pt 字形、13pt/500 secondary/accent 文案、圆点/计数/99+ 角标、0.98 按下缩放、悬停底色、45% 禁用）与可选摘要，右侧等宽 md CTA（primary/secondary/accent/destructive、loading/disabled）；fixed 通过 Overlay 停靠在软键盘之上，sticky/static 在流内渲染；中英区域名称、RTL 方向与角标镜像、深浅色 token。

```tsx
import { signal } from "nsh";
import { ToneStickyActionBar } from "nsh-tone";

function ProductBar() {
  const liked = signal(false);
  const cart = signal(2);
  return (
    <ToneStickyActionBar
      icons={[
        { id: "save", label: "Save", icon: "heart", active: liked(), onClick: () => liked.set(!liked()) },
        { id: "bag", label: "Bag", icon: "layers", badge: cart(), onClick: openBag },
      ]}
      summary={<Price value={24} />}
      secondaryAction={{ label: "Add to Bag", onClick: addToBag }}
      primaryAction={{ label: "Buy Now", onClick: checkout }}
    />
  );
}
```

### API — ToneStickyActionBar

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icons` | `ReadonlyArray<ToneStickyActionIcon>` | `[]` | 左侧图标操作（44pt 触控目标） |
| `summary` | `JSX.Element` | — | 图标旁的价格/摘要块 |
| `primaryAction` | `ToneStickyActionButton` | 必填 | 右侧主 CTA |
| `secondaryAction` | `ToneStickyActionButton` | — | 与主 CTA 并排的次 CTA |
| `position` | `"fixed" \| "sticky" \| "static"` | `"fixed"` | 底部 Overlay 停靠、流内底部吸底或静态流内 |
| `haptic` | `boolean` | `true` | 为兼容保留；NSH 无触觉引擎（无操作） |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | 区域语言（`zh*` →「底部操作栏」） |
| `rtl` | `boolean` | `false` | 从右到左行序与角标端侧（NSH 新增） |
| `accessibilityLabel` | `string \| null` | 本地化 | 区域名称覆盖（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到 bar 根样式（NSH 新增） |
| `class` / `className` | `string` | — | bar 附加类 |
| `testID` | `string` | — | 根/区域 testID；后缀见下 |

## ToneNavigationMenu — `navigation-menu` (顶部导航菜单)

ToneNavigationMenu —— Tone UI 的顶部导航菜单（C 类：MenuBar/Sheet）：`role="navigation"` 横向列表，32pt 高触发项 / 链接（12pt 水平内边距、4pt 间距、md 10pt 圆角、14pt medium secondary 标签，悬停/打开转 ink），共享悬停药丸以 NSH `sharedElement` + Tone snappy 弹簧（520/38/0.9）在项间移动；面板触发项以 13pt faint 的 ChevronDown 在 160ms 内旋转 180° 并在打开时填充 `tone-bg-selected`；每个面板锚定一个 NSH `HoverCard`（openDelay 60ms / closeDelay 160ms），面板为 floating 玻璃表面（lg 16pt 圆角、1pt 边、8pt 内边距、滚动高度上限 min(360, 视口高−96)），内容为 280pt 单列或 460pt 两列（640pt 断点或 `columns=2` / 超过 3 个链接）链接网格：16pt muted 图标 + 14pt medium ink 标题 + 可选徽章（12pt muted、`subtle` 填充、6px×2pt 内边距、6pt 圆角、1pt `tone-border`）+ 14pt muted 描述（1.625 行高）；弹层 180ms out 曲线入场（底侧 −4pt/0.95，顶/左/右 ±4pt/0.96）、110ms exit 曲线退场，内容 180ms 淡入 + 220ms 从 ±14pt 方向位移；减弱动效 120ms 仅淡入淡出、瞬时 0ms；键盘 Left/Right/Home/End 移动顶层焦点并按需切换面板、Up/Down/Home/End 在链接间移动、触发器 ArrowDown/Up 打开并聚焦首/尾链接、Escape 关闭并归还焦点、Tab 关闭面板；中英文无障碍名称（`主导航`/`Main navigation`）。

### API — ToneNavigationMenu

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneNavigationMenuItem>` | — | 顶层导航项与下拉分组 |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 面板相对触发器的方向（空间不足由 HoverCard 翻转） |
| `align` | `"start" \| "center" \| "end"` | `"start"` | 沿该方向的对齐 |
| `sideOffset` | `number` | `8` | 触发器与面板的间距（pt） |
| `ariaLabel` | `string` | 本地化默认 | 导航地标无障碍名称（Tone 属性） |
| `"aria-label"` | `string` | — | `ariaLabel` 的 Tone 原始写法，优先级更高 |
| `accessibilityLabel` | `string` | — | NSH 别名 |
| `locale` | `string` | NSH `locale()` | 名称语言（`zh*` 中文） |
| `className` / `class` | `string` | — | 追加到根 Scroll 的类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 覆盖根的额外样式（NSH 扩展） |
| `testID` | `string` | — | 根测试 ID；派生 ID 见下 |
| `defaultOpenItemId` | `string \| null` | `null` | 非受控初始打开项（NSH 扩展，便于固定演示/截图） |
| `openItemId` | `string \| null` | — | 受控打开项（NSH 扩展）；提供时由父级决定打开项 |
| `onOpenChange` | `(e: { itemId: string; open: boolean; reason: OpenChangeReason }) => void` | — | 面板打开/关闭回调（NSH 扩展）；`reason` 为 `"hover"` / `"triggerPress"` / `"pressOutside"` / `"cancel"` / `"select"` / `"focus"` 等 |

### API — ToneNavigationMenu

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `string` | 稳定标识，用于打开状态与焦点归还 |
| `label` | `string` | 顶层可见文本与无障碍名称 |
| `href` | `string` | 可选安全链接；安全且非 `#` 时渲染 `Link`，否则渲染 `Button`；无 `links` / `content` 时为普通顶层项 |
| `onSelect` | `() => void` | 顶层普通项按下回调 |
| `links` | `ReadonlyArray<ToneNavigationLinkItem>` | 下拉链接网格；与 `content` 二选一（`content` 优先） |
| `content` | `JSX.Element` | 自定义面板内容（原样渲染，8pt 内边距） |
| `columns` | `1 \| 2` | 指定两列宽网格（`2` 时生效；或 `links.length > 3` 时自动） |

### API — ToneNavigationMenu

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `string` | 可选标识 |
| `title` | `string` | 标题文本；也是链接 / 按钮的无障碍名称 |
| `href` | `string` | 可选安全链接（`Link`，`openWith="system"`），否则为 `Button` |
| `description` | `string` | 可选描述（14pt muted、1.625 行高） |
| `icon` | `JSX.Element \| ToneIconName` | 可选图标；字符串按 ToneIcon 16pt 渲染，或任意 JSX |
| `badge` | `string` | 可选徽章文本 |
| `onSelect` | `() => void` | 选择回调（链接按下或按钮按下时调用，随后面板关闭） |

## ToneMotionRoot — `motion-root` (动效根容器)

ToneMotionRoot — Tone UI 三态动效边界，基于 NSH ToneThemeScope 上下文与动效运行时：结合系统减弱动效解析 full / reduced / instant 档位、无布局包裹、可实时切换的 motion 属性、嵌套覆盖、继承最近 ToneThemeScope、220ms 标准 / 120ms ease-out 减弱 / 0ms linear 瞬时过渡样式，适用于所有读取 useLookAxis().motion 的 look。

```tsx
import { signal } from "nsh";
import { ToneMotionRoot, type ToneMotionMode } from "nsh-tone";

function AppShell(props: { children: JSX.Element }) {
  const mode = signal<ToneMotionMode>("full");
  return (
    <ToneMotionRoot motion={mode()}>
      {props.children}
    </ToneMotionRoot>
  );
}
```

### API

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | — | 受解析后动效档位约束的子树；单个或多个子项直接透传（Provider 不增加布局盒） |
| `motion` | `Live<"full" \| "reduced" \| "instant" \| undefined>` | 继承 | NSH 扩展：为该边界请求动效档位；传响应式 getter（如 `motion={mode()}`）可实时更新子树。省略时继承最近 `ToneThemeScope` 的 motion 轴（或全局 `toneThemeConfig().motion`） |

## ToneAnimatedList — `animated-list` (动效列表)

ToneAnimatedList / ToneAnimatedItem —— Tone UI 的 popLayout 弹簧列表与动效子项（C 类：LayoutAnimation + Presence）的 NSH 适配：数据驱动列表按 key 管理行生命周期，新行从 opacity 0、+6pt、scale 0.98 以 gentle 弹簧（320/34/1）入场，移除行固定在其最后测量的纵向位置作为绝对浮层，在 110ms 内沿 exit 曲线（opacity→0、y −4、scale 0.98）退出后卸载，其余行通过 NSH `animateLayout` gentle 弹簧滑动补位；`stagger` 使用 40ms 步长且波次上限 160ms；减弱动效 120ms 仅淡入淡出且无布局动画，瞬时 0ms 直接切换，首次渲染落定；静态 children 模式保留上游组合。

```tsx
// 数据驱动：children 回调接收 item / index 访问器（类似 NSH <Each>）
<ToneAnimatedList items={() => items()} keyOf={(item) => item.id} stagger style={{ gap: 6 }}>
  {(item) => (
    <ToneAnimatedItem style={{ height: 38 }}>
      <Text>{item().label}</Text>
    </ToneAnimatedItem>
  )}
</ToneAnimatedList>

// 静态 children：首波落定，后挂载项入场
<ToneAnimatedList style={{ gap: 6 }}>
  <Each of={items()} key={(item) => item.id}>
    {(item) => <ToneAnimatedItem staggerIndex={0}>{item().label}</ToneAnimatedItem>}
  </Each>
</ToneAnimatedList>
```

### API —— ToneAnimatedList

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `Live<ReadonlyArray<T> \| undefined>` | — | 行数据（响应式）；传入（含空数组）启用数据驱动模式，省略为静态 children 模式 |
| `keyOf` | `(item: T, index: number) => string \| number` | 原始值 / 对象身份 | 行匹配键；同时作为行 testID 标签 |
| `children` | `JSX.Element \| JSX.Element[] \| ((item: Accessor<T>, index: Accessor<number>) => JSX.Element)` | — | 数据模式：接收 item/index 访问器的行渲染回调；静态模式：直接子元素 |
| `renderItem` | `(item: T, index: number) => JSX.Element` | — | 数据模式便捷行渲染器（每行调用；条目/索引变化时重建）；优先级高于回调 `children` |
| `stagger` | `Live<boolean \| undefined>` | `false` | 按列表索引为入场行添加有界错峰（40ms 步长，160ms 上限） |
| `className` / `class` | `string` | — | 列表根额外 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到列表根（`position: relative`）的样式；行间距请放在这里（`gap`） |
| `testID` | `string` | — | 根 id；数据行包装层为 `${testID}-item-${key}` |

### API —— ToneAnimatedItem

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | — | 行内容 |
| `className` / `class` | `string` | — | 包装层额外 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到包装层的样式（动画通道位于其上） |
| `layoutId` | `string` | — | 共享布局标识；映射为 NSH `sharedElement` |
| `staggerIndex` | `number` | — | 有界入场错峰索引（独立/静态项生效；托管于数据列表时由列表 `stagger` 控制） |
| `testID` | `string` | — | 包装层 id |

## ToneTransitionPanel — `transition-panel` (动效切换容器)

ToneTransitionPanel —— Tone UI 的键控视图切换容器（C 类：sharedElement + presence）：`activeKey` 变化时新场景从 14pt（`--tone-page-travel`）以 gentle 弹簧（320/34/1）滑入并淡入，旧场景滑向 −offset × 0.65 并在 110ms 内沿 exit 曲线淡出；退出场景脱离布局成为不接收指针且对辅助技术隐藏的绝对覆盖层；RTL 区域镜像位移方向；减弱动效两侧 120ms 仅淡入淡出、瞬时动效无动画直接切换、首次渲染已落定；根裁剪位移。

### API —— ToneTransitionPanel

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `activeKey` | `string \| number` | — | 当前场景标识；变化时旧场景退出、新场景进入 |
| `direction` | `number` | `1` | 前进（`>= 0`）或后退（`< 0`）位移；RTL 区域镜像 |
| `className` / `class` | `string` | — | 根额外 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到相对裁剪根的额外样式 |
| `locale` | `string` | NSH `locale()` | NSH 扩展：RTL 方向解析所用区域标签 |
| `testID` | `string` | — | 根 id；后缀 `-track` 与 `-scene-<id>` |
| `children` | `JSX.Element \| JSX.Element[] \| null` | — | 当前场景内容（裸字符串请包 `<Text>`） |

## ToneDialog — `dialog` (对话框)

ToneDialog — Tone UI 模态对话框在 nsh/base Dialog 上的实现：居中纸面卡片、scrim 遮罩、标题/描述/正文/页脚插槽、幽灵关闭按钮、受控/非受控开关、Escape/遮罩/返回取消、alertdialog 与无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDialog } from "nsh-tone";

const edit = signal(false);
<ToneButton label="Edit profile" onPress={() => edit.set(true)} />
<ToneDialog
  open={edit()}
  title="Edit profile"
  description="Make changes to your profile here."
  onOpenChange={(e) => edit.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => edit.set(false)} />
      <ToneButton label="Save" onPress={() => edit.set(false)} />
    </>
  }
>
  <ToneInput label="Name" defaultValue="Ada Lovelace" />
</ToneDialog>

// 确认型 alertdialog
<ToneDialog
  role="alertdialog"
  size="sm"
  showClose={false}
  open={confirm()}
  title="Delete note?"
  description="This action cannot be undone."
  onOpenChange={(e) => confirm.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => confirm.set(false)} />
      <ToneButton variant="destructive" label="Delete" onPress={remove} />
    </>
  }
>
  <Text>“Design tokens” will be permanently removed.</Text>
</ToneDialog>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（默认关闭，除非 `defaultOpen`） |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开 |
| `title` | `string` | — | 标题；同时作为读屏名称（未设 `accessibilityLabel` 时） |
| `description` | `string` | — | 标题下的说明文案；同时作为读屏描述（未设 `accessibilityDescription` 时） |
| `children` | `JSX.Element` | — | 头部与页脚之间的主体内容 |
| `footer` | `JSX.Element` | — | 页脚内容（右对齐行，`gap: 8`） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 卡片宽度 360 / 440 / 560pt |
| `role` | `"dialog" \| "alertdialog"` | `"dialog"` | 读屏角色；确认/紧急提示用 `alertdialog` |
| `showClose` | `boolean` | `true` | 是否显示头部关闭按钮 |
| `closeLabel` | `string` | `"Close"` | 关闭按钮读屏名称 |
| `closeOnEscape` | `boolean` | `true` | Escape / Android 返回是否关闭（关闭时仍调用 `onCancel`） |
| `closeOnBackdropPress` | `boolean` | `true` | 点击遮罩是否关闭（关闭时仍调用 `onCancel`） |
| `closeOnSwipe` | `boolean` | `true` | iOS/手机浏览器下滑是否关闭 |
| `autoFocus` | `boolean` | `true` | 打开时焦点是否进入首个控件 |
| `animation` | `"slide" \| "fade" \| "none"` | `"fade"` | 进出场动效 |
| `presentation` | `"fullScreen" \| "pageSheet" \| "formSheet"` | — | iOS sheet 形态（桌面/Web 忽略） |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 移除之后 |
| `onCancel` | `() => void` | — | 用户尝试关闭（Escape、返回、遮罩、下滑），无论是否允许关闭 |
| `onOpenChange` | `(e: { open: boolean; reason: "cancel" \| "backdropPress" \| "swipe" }) => void` | — | 关闭请求或关闭按钮触发；受控时需同步 `open`（关闭按钮回调 reason 为 `"cancel"`） |
| `accessibilityLabel` / `accessibilityDescription` | `string` | `title` / `description` | 读屏名称与描述 |
| `testID` | `string` | — | 对话框根标识；卡片 `${testID}-card`，标题 `${testID}-title`，描述 `${testID}-description`，关闭按钮 `${testID}-close`，页脚 `${testID}-footer` |
| `backdropTestID` | `string` | — | 遮罩标识（测试按压遮罩边缘用） |
| `style` / `class` | 样式 / 类名 | — | 追加到卡片样式（`dialogCard` 之上）/ 卡片类名 |
| `overlayStyle` | `ViewStyle` | — | 追加到 `Dialog` 弹出层（居中容器）的样式 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim` 遮罩的样式 |

## ToneChatThread — `chat-thread` (对话流)

ToneChatThread —— Tone UI 的智能贴底对话流，适配到 NSH View、`nsh` Scroll、`nsh/base` Button、ToneBadge、ToneAlert、ToneCopyButton、ToneSpinner、ToneIcon 与 `signal`：`surface` 面板（22pt 圆角、1pt `tone-border`、裁剪）包裹纵向滚动区（Tone 中为 role log），其 740pt 上限居中列（16pt 内边距、20pt 间距）包含居中 13pt muted 系统芯片（`subtle` 底、6pt 圆角）、右对齐 15pt 用户气泡（`subtle` 底、22pt 圆角、16×10pt 内边距、最大宽 85%）与全宽 15pt 助手回合，附带可选 13pt muted 作者/时间头（4pt 侧内距、8pt 间距）、8pt 间距 meta 槽、中止 neutral 徽章或 destructive 错误提示（顶距 8pt）、流式条（12pt 旋转指示器 + 13pt/500 accent-ink「正在生成…」标签 + 带 8pt 停止方块的 28pt 描边 Stop 按钮）以及助手页脚（顶距 2pt、6pt 间距）：24pt 圆形分支切换器（`chevron-left` / 等宽 `当前 / 总数` / `chevron-right`）、ghost Copy、28pt 点赞/点踩切换（按下时 success-soft/success-ink 或 danger-soft/danger-ink）、28pt ghost「重新生成」按钮（`refresh-cw`）与自定义动作；在底部 64pt 内保持贴底跟随新内容与流式增长，向上滚动则取消贴底并浮出玻璃「回到底部」胶囊（距底 14pt、14×6pt 内边距、6pt 间距、arrow-down、流式时附带旋转指示器）。

### API —— `ToneChatThread`

| 属性 | 类型 | 说明 |
|---|---|---|
| `messages` | `ReadonlyArray<ToneChatThreadMessage>` | 按顺序排列的消息 |
| `streaming` | `boolean = false` | 贴底时保持跟随；把最后一个助手回合标记为流式；填充实时区域；为跳转胶囊添加旋转指示器 |
| `onStop` | `() => void` | 设置后流式条渲染 Stop 按钮并在按下时调用 |
| `stopLabel` | `string` | 自定义停止标签（默认「Stop generating」/「停止生成」） |
| `stickThreshold` | `number = 64` | 保持贴底的底部距离阈值（非有限 → 64） |
| `emptyState` | `JSX.Element` | 自定义空状态内容 |
| `onFeedback` | `(messageId: string, value: ToneChatFeedback) => void` | 每次点赞/点踩切换时以 `"up"`、`"down"` 或 `null` 调用 |
| `onRegenerate` | `(messageId: string) => void` | 按下助手回合「重新生成」时调用 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 面板附加 class |
| `scrollClassName` | `string` | 滚动区附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根节点附加样式，最后合并（如 `{ height: 340 }`） |
| `scrollStyle` | `ViewStyle` | 滚动区附加样式合并 |

## ToneChatMessage — `chat-message` (对话气泡)

ToneChatMessage — Tone UI 的对话消息（bucket B：View/Text + ToneBadge + ToneAlert + ToneButton + ToneCopyButton）：system 居中弱化胶囊提示、user 右对齐作者/头像表头 + 最大 576pt 22pt 圆角气泡 + 复制/操作/等宽时间页脚、assistant 表头 + meta 槽 + 15pt/1.7 正文内联流式光标（`animate-pulse` 1.5×15.75pt ink 竖条）+ 中止徽章 + destructive 错误告警 + 重试/重新生成 + 引用槽 + 复制/操作/时间页脚，中英文案、深色 token。

```tsx
import { ToneChatMessage } from "nsh-tone";

function Thread() {
  return (
    <>
      <ToneChatMessage role="system" content="Context compacted — 12 earlier messages summarized." />
      <ToneChatMessage role="user" author="Ada" content="Explain the 3.4.2 release timeline." timestamp="09:14" />
      <ToneChatMessage
        role="assistant"
        author="Tone"
        content="The 3.4.2 release ships on Thursday."
        streaming={false}
        copyText="The 3.4.2 release ships on Thursday."
        timestamp="09:14"
      />
    </>
  );
}
```

### API — ToneChatMessage

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `role` | `ToneChatMessageRole` | 必填 | `user` / `assistant` / `system` |
| `content` | `string \| JSX.Element` | 必填 | 消息内容；字符串套用样式，JSX 原样渲染 |
| `author` | `string \| JSX.Element` | — | 表头发送者名称（13pt/500 secondary） |
| `avatar` | `JSX.Element` | — | 表头头像槽（不设尺寸；调用方自备 24pt 级头像） |
| `meta` | `JSX.Element` | — | assistant 内容上方全宽 meta 槽 |
| `citations` | `JSX.Element` | — | assistant 内容下方引用槽（非流式） |
| `timestamp` | `string` | — | 页脚等宽弱化时间 |
| `streaming` | `boolean` | `false` | 流式：内联光标 + busy，隐藏页脚/中止/错误/引用 |
| `status` | `ToneChatMessageStatus` | `"normal"` | 生命周期：aborted 徽章 / error 告警 |
| `error` | `string \| JSX.Element` | 本地化默认 | 错误文案（存在即触发错误告警） |
| `onRetry` | `() => void` | — | 错误告警中的 Retry / 页脚的 Regenerate |
| `actions` | `JSX.Element` | — | 页脚尾部操作槽 |
| `copyText` | `string` | — | 提供时页脚渲染幽灵 sm 复制按钮 |
| `locale` | `string` | NSH `locale()` | `zh*` 前缀 → 中文文案与复制标签 |
| `accessibilityLabel` | `string \| null` | — | 根无障碍标签覆盖（NSH 新增） |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到根布局样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

## TonePromptComposer — `prompt-composer` (对话输入框)

TonePromptComposer — Tone UI 的 AI 对话输入卡（bucket B：View/Text + Canvas + Input(multiline) + Button）：14pt 内边距卡片、聚焦/拖拽边与输入聚焦光晕、流内斜杠/引用补全列表（/ 与 @ 在光标处实时过滤、玻璃表面、头部与选项行）、附件芯片（图片预览/文件/音频、名称、大小、移除）、引用芯片（中性等宽徽章 + 类型图标 + 移除）、无边框自动增高多行输入（<640pt 16pt、44–200pt、Enter 发送 / Shift+Enter 换行 / IME 提交不发送）、页脚幽灵附件按钮、模型选择菜单、上下文百分比环与主发送/停止按钮，支持深色 token 与中英文案。

```tsx
import { signal } from "nsh";
import { TonePromptComposer, type ToneMentionChip, type ToneSlashCommand } from "nsh-tone";

function Composer() {
  const value = signal("");
  const commands: ReadonlyArray<ToneSlashCommand> = [
    { id: "summarize", command: "summarize", label: "Summarize the thread" },
  ];
  const files: ReadonlyArray<ToneMentionChip> = [{ id: "h", label: "handbook.md", kind: "file" }];
  return (
    <TonePromptComposer
      value={value()}
      onChange={(v) => value.set(v)}
      onSubmit={() => value.set("")}
      slashCommands={commands}
      mentionCandidates={files}
      contextPercent={42}
    />
  );
}
```

### API — TonePromptComposer

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | 必填 | 受控文本（响应式读取） |
| `onChange` | `(val: string) => void` | 必填 | 文本变化回调 |
| `onSubmit` | `() => void` | 必填 | Enter / 发送按钮提交（菜单打开时 Enter 先选选项） |
| `onStop` | `() => void` | — | 流式停止按钮与 Escape（无菜单时）回调 |
| `streaming` | `boolean` | `false` | 流式态：主按钮切为 Stop/停止 |
| `placeholder` | `string` | 中英自动 | 占位文案；同时作为输入无障碍标签默认值 |
| `mentions` | `ReadonlyArray<ToneMentionChip>` | `[]` | 引用芯片 |
| `onRemoveMention` | `(id: string) => void` | — | 点击引用移除 |
| `attachments` | `ReadonlyArray<TonePromptAttachment>` | `[]` | 附件芯片 |
| `onAddAttachment` | `() => void` | — | 附件按钮自定义处理（优先于内置拾取器） |
| `onFilesAdded` | `(files: File[]) => void` | — | 拾取器 / 粘贴 / 拖放得到文件 |
| `accept` | `string` | — | 拾取器扩展名过滤（如 `.md,.png`） |
| `onRemoveAttachment` | `(id: string) => void` | — | 点击附件移除 |
| `slashCommands` | `ReadonlyArray<ToneSlashCommand>` | — | 启用 `/` 补全候选 |
| `mentionCandidates` | `ReadonlyArray<ToneMentionChip>` | — | 启用 `@` 补全候选 |
| `onSelectSlashCommand` | `(command: ToneSlashCommand) => void` | — | 选中命令回调；提供时不插入文本 |
| `onSelectMention` | `(mention: ToneMentionChip) => void` | — | 选中引用回调；提供时不插入文本 |
| `models` / `model` / `onModelChange` | `ReadonlyArray<ToneModelOption>` / `string` / `(m: string) => void` | — | 同时提供时显示模型选择菜单 |
| `modelParams` / `onModelParamsChange` | `ToneModelParams` / `(next: ToneModelParams) => void` | — | 接收保留；温度/深度思考调节由独立 `ToneModelSwitcher` 提供 |
| `contextPercent` | `number` | — | 上下文占用百分比（0–100 截断） |
| `stickyKeyboard` | `boolean` | — | 接受保留（NSH 自动保持聚焦输入在软键盘上方） |
| `locale` | `string` | NSH `locale()` | `zh*` 前缀 → 中文文案 |
| `accessibilityLabel` | `string \| null` | — | 根无障碍标签覆盖 |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到根样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

## ToneStatefulButton — `stateful-button` (多态按钮)

ToneStatefulButton — Tone UI 多态操作按钮，基于 nsh/base Button：异步 onPress 走 idle → loading → success / error，支持逐状态标签、图标与变体覆盖、超时复位、受控 state 直接渲染及完整无障碍语义。

```tsx
import { ToneStatefulButton } from "nsh-tone";

<ToneStatefulButton
  label="Save changes"
  loadingLabel="Saving…"
  successLabel="Saved"
  onPress={async () => save()}
/>
<ToneStatefulButton
  label="Publish"
  variant="secondary"
  icon="upload"
  successVariant="secondary"
  errorVariant="destructive"
  onPress={() => publish()}
  onError={(reason) => toast({ title: "Publish failed", description: String(reason), kind: "danger" })}
/>
<ToneStatefulButton label="Saving" loadingLabel="Saving…" state="loading" />
<ToneStatefulButton label="Done" state="success" successVariant="secondary" />
<ToneStatefulButton label="Try again" state="error" errorVariant="destructive" />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | 必填 | 空闲标签；默认 loading 标签的基础 |
| `loadingLabel` | `string` | `"<label>…"` | 等待中可见标签 |
| `successLabel` | `string` | `"Done"` | resolve 后可见标签 |
| `errorLabel` | `string` | `"Try again"` | reject/抛出后可见标签 |
| `icon` | `ToneIconName` | — | 可选空闲前导图标 |
| `successIcon` | `ToneIconName` | `"check"` | 成功前导图标 |
| `errorIcon` | `ToneIconName` | `"circle-x"` | 错误前导图标 |
| `variant` | `ToneButtonVariant` | `"primary"` | idle/loading 的 ToneButton 变体 |
| `successVariant` | `ToneButtonVariant` | `variant` | 可选成功变体覆盖 |
| `errorVariant` | `ToneButtonVariant` | `variant` | 可选错误变体覆盖 |
| `size` | `ToneButtonSize` | `"md"` | ToneButton 尺寸 |
| `state` | `ToneButtonState` | — | 受控视觉状态（`idle` / `loading` / `success` / `error`），关闭内部转换 |
| `duration` | `Live<number>` | `1600` | 成功/错误复位毫秒（有限正数，否则 1600） |
| `disabled` | `Live<boolean>` | `false` | 禁用 ToneButton（45% 不透明、拒绝按压） |
| `fullWidth` | `boolean` | `false` | 拉伸到行宽 |
| `onPress` | `() => void \| Promise<unknown>` | — | 点击处理 / 异步动作 |
| `onSuccess` | `(value: unknown) => void` | — | 异步动作的 resolve 值 |
| `onError` | `(reason: unknown) => void` | — | reject 或同步抛出原因 |
| `onStateChange` | `(state: ToneButtonState) => void` | — | 每次内部转换（不含受控 `state`） |
| `accessibilityLabel` | `string \| null` | 当前标签 | 恒定读屏名覆盖 |
| `accessibilityHint` | `string \| null` | — | 读屏提示 |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |
| `testID` | `string` | — | 根按钮标识 |

## ToneChartSyncProvider — `chart-sync-provider` (多图联动)

ToneChartSyncProvider —— Tone UI 的多图准星联动模式适配到 NSH：一个不渲染 UI 的 Provider 维护响应式命名通道表（`syncId` → `{ index, label }`），供后代图表（ToneLineAreaChart、ToneBarChart、ToneComboChart）与 Hook 消费者共享，使悬停、键盘步进或点击任一点时所有联动图表的准星、提示与读屏读数同步移动；非受控状态由 `defaultActiveIndex` 注入默认通道（`__tone_chart_default__`），受控 `activeIndex`（任意非 `undefined` 值，含 `null`）覆盖所有通道索引而 `activeLabel` 仍取存储通道条目，不可变更新跳过未变化的 `(index, label)` 写入，各命名通道彼此隔离，`onActiveIndexChange(index, label, syncId)` 报告来源通道（默认通道为 `undefined`）；`useToneChartSync(syncId?)` 返回响应式访问器 `activeIndex()`、`activeLabel()`、`setActiveIndex(index, label?)` 与 `isSynced`，在 Provider 外退化为本地空操作。

### API —— `ToneChartSyncProvider`

| 属性 | 类型 | 说明 |
|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | 图表与 Hook 消费者；共享 `syncId` 的图表彼此联动 |
| `defaultActiveIndex` | `number \| null` | 为数字时向默认通道注入初值（非受控）；`null`/省略则初始为空 |
| `activeIndex` | `number \| null` | 受控活动索引；非 `undefined`（含 `null`）时覆盖通道条目 |
| `onActiveIndexChange` | `(index: number \| null, label?: string, syncId?: string) => void` | 每次 `setActiveIndex`（无论是否变化）触发，默认通道的 `syncId` 为 `undefined` |

## ToneTextarea — `textarea` (多行文本框)

ToneTextarea — Tone UI 多行输入框，基于 nsh/base Input (multiline)：凹槽/ghost 表面、标签/说明/内联错误、字数统计（90% 警告、达上限危险）、自动增高与 maxHeight 夹止、IME 组合输入守卫。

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

### Props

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

## ToneAgentTree — `agent-tree` (多智能体执行树)

ToneAgentTree —— Tone UI 的多智能体执行树，适配到 NSH View、`nsh/base` Button、ToneIcon、ToneSpinner、ToneCopyButton 与 `nsh` Scroll：22pt 圆角 `surface` 面板（1pt `tone-border`、12pt 内边距），顶部为带分隔线的头部（无衬线 14pt/600 标题与等宽 tabular `Total N.NNs` 总耗时），下方为递归节点列表。每行包含缩进的 20pt 分支开关（12pt 箭头以微动效旋转 90°）、无抖动的状态图标（运行中 spinner、完成 check、错误 circle-x、排队 clock）、可选中的智能体名称（14pt/500，单行省略）、可选等宽角色徽章与 token 数，以及 208pt 瀑布耗时按钮（8pt 胶囊轨道、绝对定位状态色条与 48pt tabular 耗时）。选中带输入 / 输出 / 错误负载的节点会展开缩进的 subtle JSON 检查器，含 `复制 JSON` 按钮与限高可滚动的输入 / 输出框；分支默认展开所有有子节点的节点；选中支持受控 / 非受控。

### API —— `ToneAgentTree`

| Prop | 类型 | 说明 |
|---|---|---|
| `nodes` | `ReadonlyArray<ToneAgentTreeNode>` | 树的根节点 |
| `totalDurationMs` | `number` | 显式瀑布刻度；默认取最深的 `startMs + durationMs`（下限 1；非正 / 非有限值回退） |
| `defaultExpandedIds` | `ReadonlyArray<string>` | 初始展开的分支 id；默认展开所有有子节点的节点 |
| `selectedNodeId` | `string \| null` | 受控选中节点 id（`null` 表示无选中） |
| `onSelectNode` | `(node: ToneAgentTreeNode \| null) => void` | 每次选中 / 取消选中（含耗时按钮点击）时调用 |
| `locale` | `string` | 文案与数字 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根节点附加 class |
| `testID` | `string` | 根 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根样式，最后合并 |

## ToneMatrixHeatmap — `matrix-heatmap` (二维矩阵热力图)

ToneMatrixHeatmap —— Tone UI 的二维 X × Y 矩阵热力图适配到 NSH：原生 View 单元组成 role="grid" / role="row" 网格，行标签列按测量容器宽度在 minmax(56px, 84px) 间伸缩、数据列最小 36pt 等分剩余宽度（内容超宽时置于横向 Scroll），32pt 行高、4pt 间距、radii.sm 圆角，单元 1pt tone-border-subtle 边框与 surface-muted 底（活动：ink 边框 + selected 状态；同行/列十字线：border-strong），5 级顺序强度（tone-chart-seq-1..5，floor(ratio × 4.999)）或自定义 colorVar 叠加填充（0.05 / 0.1 + ratio × 0.84 透明度），AA 对比度墨色（tone-ink / on-warning / on-primary / on-accent），礼貌实时读数（`Y × X · 数值 单位 · 标签` 或 `区间 lo – hi 单位`）与 5 色块图例，悬停/聚焦读数与十字线、指针点击 / Enter / Space 触发 onCellClick、漫游键盘焦点（方向键钳制、Home/End、Tab 进入当前格）以及 140pt 空状态盒。

### API —— `ToneMatrixHeatmap`

| Prop | 类型 | 说明 |
|---|---|---|
| `xLabels` | `string[]` | 列标签（X 轴） |
| `yLabels` | `string[]` | 行标签（Y 轴） |
| `cells` | `ToneMatrixHeatmapCell[]` | `{ x, y, value, label? }`；同 `"x:y"` 后写覆盖 |
| `colorVar` | `string` | 自定义填充色（token、`var(--token)`、`#hex`、`rgb()`/`hsl()`）；启用逐格透明度填充及琥珀/深色墨色规则 |
| `showValues` | `boolean = true` | 在单元内显示格式化数值 |
| `valueFormatter` | `(value: number) => string` | 单元数值、读数、图例端点、aria 标签；默认 `formatToneNumber(v, { locale })` |
| `unitLabel` | `string` | 追加到读数数值、图例端点、aria 标签与范围文本 |
| `minValue` / `maxValue` | `number` | 定义域上下界覆盖（有限数） |
| `onCellClick` | `(cell: ToneMatrixHeatmapCell & { xLabel: string; yLabel: string }) => void` | 指针点击 / Enter / Space 激活 |
| `ariaLabel` | `string` | 网格与空状态盒的无障碍名称 |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案 locale（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-top`、`-readout`、`-range`、`-active-label`、`-active-sep`、`-active-value`、`-active-note-sep`、`-active-note`、`-legend`、`-legend-lo`、`-legend-hi`、`-swatch-<lvl>`、`-swatch-fill-<lvl>`、`-scroll`、`-grid`、`-head-row`、`-corner`、`-x-<n>`、`-row-<n>`、`-y-<n>`、`-cell-<x>-<y>`、`-cell-fill-<x>-<y>`、`-cell-value-<x>-<y>`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneSegmentedControl — `segmented-control` (分段控制器)

ToneSegmentedControl — Tone UI 的胶囊分段切换器在 NSH 上的实现（bucket B：role=radiogroup + role=radio + 共享元素胶囊）：floating（默认，透明宿主 + 实心纸面激活胶囊）与 track（control-track 凹槽 + inputTrough 阴影）两种变体、sm/md/lg 三档（32/36/42pt）、图标 + 字符串标签、隐藏粗体占位防跳动、指针/触控内边距、44pt 触控命中扩展、45% 禁用、双环焦点、fullWidth 等分、横向溢出滚动 + 原生 12pt 渐隐边、方向键/Home/End 循环跳过禁用并选中聚焦、Space/Enter 选中、中英文分组读屏名；全部颜色来自 tone-* token。

```tsx
import { signal } from "nsh";
import { ToneSegmentedControl, type ToneSegmentedOption } from "nsh-tone";

const VIEWS: ReadonlyArray<ToneSegmentedOption> = [
  { value: "day", label: "Day", icon: "sun-moon" },
  { value: "week", label: "Week", icon: "calendar" },
  { value: "month", label: "Month", icon: "clock" },
];

function PeriodPicker() {
  const view = signal("week");
  return (
    <ToneSegmentedControl
      options={VIEWS}
      value={view()}
      onChange={(next) => view.set(next)}
    />
  );
}
```

### API — ToneSegmentedControl

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `options` | `ReadonlyArray<ToneSegmentedOption<T>>` | — | 按顺序声明的分段；`label` 为字符串（另作默认读屏名），`icon` 可为内置 Tone 图标名或自定义 JSX 节点 |
| `value` | `T` | — | 受控选中值 |
| `defaultValue` | `T` | 第一个选项 | 非受控初始值 |
| `onChange` | `(value: T) => void` | — | 选中值变化时以新值调用（与 Tone 一致，不是事件对象） |
| `onValueChange` | `(value: T) => void` | — | `onChange` 的同签名别名（NSH 扩展） |
| `size` | `Live<"sm" \| "md" \| "lg" \| undefined>` | `"sm"` | 分段高度/字号/图标/内边距档位（32/36/42pt） |
| `variant` | `Live<"floating" \| "track" \| undefined>` | `"floating"` | 透明宿主 + 纸面胶囊，或 `tone-control-track` 凹槽 |
| `fullWidth` | `Live<boolean \| undefined>` | `false` | 分段 `flex: 1` 等分整行并占满父宽（`width: 100%`） |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用全部分段；根节点 45% 不透明度并报告 disabled |
| `haptic` | `boolean` | `true` | 为 Tone API 对齐保留；NSH 无内置触觉引擎，不产生效果 |
| `sound` | `boolean` | `true` | 为 Tone API 对齐保留；NSH 无内置 Tone 声音引擎，不产生效果 |
| `ariaLabel` | `string \| null` | — | 分组读屏名覆盖（Tone 属性） |
| `"aria-label"` | `string \| null` | — | 分组读屏名覆盖（Tone HTML 写法，优先级最高） |
| `accessibilityLabel` | `string \| null` | — | 分组读屏名覆盖（NSH 写法） |
| `locale` | `Live<string \| undefined>` | `"en"` | 默认分组读屏名语言：`zh*` → `分段控制`，否则 `Segmented control` |
| `testID` | `string` | — | 根测试 ID；分段 `${testID}-item-${value}`（可用 `option.testID` 覆盖）、标签 `${itemId}-label`、胶囊 `${testID}-pill` |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到宿主根样式的额外样式（margin、width 等） |
| `class` / `className` | `string` | — | 追加到宿主的类名 |

## ToneSplitButton — `split-button` (分段下拉按钮)

ToneSplitButton — Tone UI 分段下拉按钮，由两个相连的 ToneButton（主操作 + 图标下拉触发器）与 ToneDropdownMenu / nsh/base Menu 组成：primary/accent/secondary/ghost/destructive、xs/sm/md/lg、无缝拼接圆角、1pt 重叠接缝、打开时 chevron 旋转 160ms、loading/menuDisabled/disabled、对齐到末端的菜单与完整键盘导航。

```tsx
import { ToneSplitButton, type ToneMenuItem } from "nsh-tone";

const items: ToneMenuItem[] = [
  { id: "save", label: "Save", icon: "check", shortcut: "⌘S" },
  { id: "save-as", label: "Save as…", icon: "folder", shortcut: "⇧⌘S" },
  { type: "separator" },
  { id: "export", label: "Export PDF", icon: "download" },
  { id: "delete", label: "Delete draft", icon: "trash", destructive: true },
];

<ToneSplitButton
  accessibilityLabel="Save changes"
  label="Save changes"
  icon="check"
  items={items}
  onPress={() => save()}
  onSelect={(item) => run(item.label!)}
/>

<ToneSplitButton label="Publish" icon="upload" variant="secondary" size="sm" items={publishItems} />

<ToneSplitButton
  label="View"
  variant="secondary"
  items={[
    { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: toggleSidebar },
    { id: "sort-name", type: "radio", label: "Name", checked: sort() === "name", onSelect: () => sort.set("name") },
  ]}
/>

<ToneSplitButton label="Locked" disabled items={items} />
<ToneSplitButton label="Action" menuDisabled items={items} />
<ToneSplitButton label="Deploy" loading items={items} />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | 必填 | 主按钮可见标签 |
| `icon` | `ToneIconName` | — | 主按钮前导 Lucide 图标 |
| `items` | `ReadonlyArray<ToneMenuItem>` | 必填 | 菜单行（动作/分隔线/标签/checkbox/radio） |
| `onPress` | `() => void` | — | 主按钮点击 |
| `onSelect` | `(item: ToneMenuItem) => void` | — | 菜单项选中（在其自身 `onSelect` 之后） |
| `variant` | `Live<"primary" \| "accent" \| "secondary" \| "ghost" \| "destructive">` | `"primary"` | 两半共用变体 |
| `size` | `Live<"xs" \| "sm" \| "md" \| "lg">` | `"md"` | 两半共用高度；触发器为对应方形图标尺寸 |
| `disabled` | `Live<boolean>` | `false` | 同时禁用主按钮与触发器（45% 不透明） |
| `menuDisabled` | `Live<boolean>` | `false` | 仅禁用触发器，主按钮仍可点 |
| `loading` | `Live<boolean>` | `false` | 主按钮忙碌转圈并拒绝按压；菜单仍可用 |
| `fullWidth` | `boolean` | `false` | 拉伸根容器，主按钮 `flexGrow: 1` |
| `open` / `defaultOpen` | `boolean` | — / `false` | 受控 / 非受控初始菜单展开 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 桌面浮层 / 触摸底部 sheet |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 弹层方向 |
| `align` | `"start" \| "center" \| "end"` | `"end"` | 沿方向对齐（默认贴触发器右缘） |
| `offset` / `margin` | `number` | `4` / `8` | 与触发器间距 / 安全边距 |
| `closeOnPressOutside` | `boolean` | `true`（基座） | 点击外部关闭 |
| `onOpenChange` | `(e: { open, reason }) => void` | — | 展开/关闭（`triggerPress`/`select`/`cancel` 等） |
| `onOpen` / `onClose` / `onCancel` / `onPosition` | 回调 | — | 透传 `ToneDropdownMenu` |
| `accessibilityLabel` | `string \| null` | `label` | 主按钮读屏名（也用于默认触发器名） |
| `menuAccessibilityLabel` | `string \| null` | `<主按钮名> options` | 触发器读屏名 |
| `testID` | `string` | — | 根标识；主按钮 `-action`、触发器 `-trigger`、菜单行 `-menu-<id>` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |
| `menuStyle` | `Live<ViewStyle>` | — | 覆盖弹出层 `menuPopupLook` 样式 |

## ToneSeparator — `separator` (分割线)

ToneSeparator — Tone UI 分割线，基于普通 View：subtle/default/strong 三种粗细、可调厚度、居中标签两侧等宽线，以及随主题切换的 token。

```tsx
import { ToneSeparator } from "nsh-tone";

<ToneSeparator />

<ToneSeparator tone="strong" thickness={2} />

<ToneSeparator label="or continue with" />

<View style={{ flexDirection: "row", alignItems: "center", height: 64, gap: 12 }}>
  <Text>Left</Text>
  <ToneSeparator orientation="vertical" />
  <Text>Right</Text>
</View>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 水平撑满宽度；垂直撑满父高度 |
| `tone` | `"subtle" \| "default" \| "strong"` | `"default"` | 边框 token 权重 |
| `thickness` | `number` | `1` | 线条厚度点数（≤ 0 或非有限 → 1） |
| `label` | `string` | — | 仅水平：两侧线条间的居中标签 |
| `accessibilityLabel` | `string \| null` | — | 为读屏分组并命名该元素 |
| `testID` | `string` | — | 根标识；带标签时线条 `-line-start` / `-line-end`，标签 `-label` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式（在 look 后合并）/ 类名 |

## TonePagination — `pagination` (分页)

TonePagination — Tone UI 分页栏，基于 nsh/base Button + ToneSelect + looks/pagination.ts：左侧总行数与每页条数选择、右侧首页/上一页/页码胶囊（智能省略号）/下一页/末页，支持 compact 计数变体、受控页码、禁用条与桌面 32pt / 触屏 44pt 尺寸。

```tsx
import { signal } from "nsh";
import { TonePagination } from "nsh-tone";

const page = signal(1);
const size = signal(10);

<TonePagination
  testID="results"
  accessibilityLabel="Results pages"
  page={page()}
  pageCount={12}
  totalItems={238}
  pageSize={size()}
  pageSizeOptions={[10, 25, 50]}
  onPageChange={(next) => page.set(next)}
  onPageSizeChange={(next) => {
    size.set(next);
    page.set(1);
  }}
/>;

// 紧凑计数（无页码）：6 / 12 + 四个箭头
<TonePagination page={page()} pageCount={12} variant="compact" onPageChange={page.set} />;

// 仅当前页与省略号
<TonePagination page={6} pageCount={100} siblingCount={0} onPageChange={(p) => console.log(p)} />;

// 整条禁用（60% 不透明度，所有项不可按）
<TonePagination page={4} pageCount={8} disabled onPageChange={(p) => console.log(p)} />;
```

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `page` | `number` | — | 当前页（从 1 起，夹取到 `1..pageCount`）。受控：在 `onPageChange` 中更新。 |
| `pageCount` | `number` | — | 总页数（至少按 1 处理）。 |
| `onPageChange` | `(page: number) => void` | — | 选择页码、上/下一页、首页或末页；选择当前页不会触发。 |
| `pageSize` | `number` | — | 当前每页条数；与 `pageSizeOptions`、`onPageSizeChange` 同时提供时显示选择器。 |
| `pageSizeOptions` | `ReadonlyArray<number>` | — | 每页选择器选项（如 `[10, 25, 50]`）。 |
| `onPageSizeChange` | `(size: number) => void` | — | 每页选择器选中新值。 |
| `totalItems` | `number` | — | 总行数，渲染为 `"{totalItems} rows"` 并加 `testID` `${testID}-total`。 |
| `variant` | `"default" \| "compact"` | `"default"` | `default` 为数字分页栏；`compact` 仅计数 + 四个箭头。 |
| `showPageNumbers` | `boolean` | `true` | 默认变体是否显示页码胶囊；`false` 时只显示计数。 |
| `siblingCount` | `number` | `1` | 当前页两侧各显示多少个邻页（≥0）。 |
| `disabled` | `boolean` | `false` | 整条禁用并降至 60% 不透明度；不响应按压/选择。 |
| `accessibilityLabel` | `string \| null` | `"Pagination"` | 导航 landmark 的可访问名。 |
| `testID` | `string` | — | 根标识；控件 `${testID}-first` / `-previous` / `-next` / `-last` / `-page-${n}` / `-counter` / `-total` / `-size`，省略号 `${testID}-ellipsis-left` / `-ellipsis-right`。 |
| `style` | `Live<ViewStyle>` | — | 追加到导航条样式（`paginationLook().navStyle` 之上）。 |
| `class` | `string` | — | 导航条类名。 |

## ToneListCell — `list-cell` (分组列表项)

ToneListGroup 与 ToneListCell —— Tone UI 的 iOS Inset Grouped / 设置列表（bucket B：View + Text + base Link）：内嵌 `.tone-card`（或 plain 通栏）分组、13pt muted 标题/脚注与行间细线分隔；40/52/64pt 密度行，可选 32×32 前置图标块、15pt/500 标题 + 13pt/400 muted 描述（截断或换行）、14pt 等宽数字值、自定义右侧插槽与 15pt 箭头；可交互行铺透明绝对定位操作层（View 按钮或安全 href Link），hover/active 填充与焦点环、destructive danger-ink、45% 禁用、RTL 镜像与深浅色 token。

```tsx
import { signal } from "nsh";
import { ToneIcon, ToneListCell, ToneListGroup, toneColor } from "nsh-tone";

function Settings() {
  const deletes = signal(0);
  return (
    <ToneListGroup title="Account" footer="Changes sync instantly">
      <ToneListCell
        title="Profile"
        description="Name, photo and preferences"
        value="Ada"
        leadingIcon={<ToneIcon name="settings" size={16} tint={toneColor("tone-ink-secondary")} />}
        onClick={() => openProfile()}
      />
      <ToneListCell
        title="Notifications"
        trailing={<ToneButton label="Edit" size="xs" variant="secondary" onPress={edit} />}
        onClick={() => openNotifications()}
      />
      <ToneListCell
        title="Delete account"
        destructive
        onClick={() => deletes.update((n) => n + 1)}
      />
    </ToneListGroup>
  );
}
```

### API — ToneListGroup

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string \| JSX.Element` | — | 条目上方标题（字符串为 13pt/500 muted） |
| `footer` | `string \| JSX.Element` | — | 条目下方脚注（字符串为 13pt/400 muted） |
| `variant` | `"inset" \| "plain"` | `"inset"` | 圆角卡片表面或贴边通栏 |
| `rtl` | `boolean` | `false` | 从右到左布局方向（NSH 新增） |
| `children` | `JSX.Element` | — | 行内容；相邻节点间自动插入 1pt 分隔线 |
| `accessibilityLabel` | `string \| null` | 字符串 title | 分组地标无障碍名称（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到根堆叠样式 |
| `class` / `className` | `string` | — | 根附加类 |
| `testID` | `string` | — | 根 testID；后缀 `-title`、`-items`、`-footer`、`-divider-${index}` |

### API — ToneListCell

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string \| JSX.Element` | 必填 | 主标题（字符串：15pt/500 ink，未换行时截断） |
| `description` | `string \| JSX.Element \| null` | — | 支持文案（字符串：13pt/400 muted）；空值/缺省隐藏 |
| `value` | `string \| number \| JSX.Element` | — | 右侧值（字符串/数字：14pt 等宽数字 muted、末端对齐、限宽） |
| `leadingIcon` | `JSX.Element` | — | 32×32 图标块中的前置图标/内容 |
| `iconSurface` | `boolean` | `true` | 前置图标块启用 subtle 底色 + 10pt 圆角 |
| `trailing` | `JSX.Element` | — | 指针可交互的自定义右侧兄弟插槽 |
| `wrap` | `boolean` | `false` | 标题/描述多行换行，并放宽值最大宽度 |
| `density` | `"compact" \| "default" \| "spacious"` | `"default"` | 行高/内边距预设（未知值回退 default） |
| `showChevron` | `boolean` | 可交互且无 trailing | 箭头显示覆盖 |
| `destructive` | `boolean` | `false` | 标题使用 danger-ink |
| `disabled` | `boolean` | `false` | 45% 不透明度并禁用操作 |
| `href` | `string` | — | 目标地址；安全 URL 渲染基础 `Link` 操作层 |
| `onClick` | `() => void` | — | 行操作回调（按钮层，或与 Link 同时触发） |
| `haptic` | `boolean` | `true` | 为兼容保留；NSH 无触觉引擎（无操作） |
| `rtl` | `boolean` | `false` | 从右到左布局并镜像箭头（NSH 新增） |
| `accessibilityLabel` | `string \| null` | 字符串 title | 操作层无障碍名称覆盖（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到行样式 |
| `class` / `className` | `string` | — | 根附加类 |
| `testID` | `string` | — | 根 testID；后缀 `-action`、`-leading`、`-body`、`-title`、`-description`、`-trailing-wrap`、`-value`、`-trailing`、`-chevron` |

## ToneGlass — `glass` (浮层玻璃)

ToneGlass —— Tone UI 的实底优先浮层玻璃表面，适配为 NSH View（`nsh/base` View + `signal`）：`bar` 实底铬条纸面（`tone-bg`、1pt `tone-rail`、`barShadow`）、`floating` 实底 popover 纸面（`popover`、1pt `tone-border` / 深色 `tone-border-strong`、`shadowPopover`）、可选 `media` 磨砂玻璃（`tone-glass-media-bg` / `tone-glass-media-border` / media 阴影、`backdrop-filter: blur(16pt) saturate(145%)`、`clear` / `frosted` / `tinted` 清晰度预设、无背景滤镜平台回退为实底 popover）、none / md / lg / xl / pill 连续圆角阶梯，以及交互式中性光标高光（`tone-glass-glint` 170pt 径向光斑跟随指针、悬停透明度 0.55；`tone-glass-press-glow` 180pt 按压光晕、透明度 1；键盘 Enter / Space 居中于 50% / 50%）与 0.98 按压缩放（按下 90ms、释放 230ms），减弱与瞬时光效下两者均关闭。

### API —— `ToneGlass`

| 属性 | 类型 | 说明 |
|---|---|---|
| `tier` | `"floating" \| "bar" = "floating"` | 浮层层级：实底 popover 纸面或实底铬条纸面 |
| `media` | `boolean = false` | 可选磨砂 media 玻璃，用于照片 / 地图 / 视频之上（无背景滤镜平台回退为实底 popover） |
| `rounded` | `"none" \| "md" \| "lg" \| "xl" \| "pill" = "xl"` | 连续圆角预设 |
| `interactive` | `boolean = false` | 启用光标高光与 0.98 按压缩放（仅完整动效） |
| `glintMode` | `"press" \| "hover" \| "both" = "press"` | 触发高光的指针动作 |
| `clarity` | `"clear" \| "frosted" \| "tinted"` | media 玻璃清晰度预设；省略即 regular 16pt / 145% |
| `as` | `"div" \| "section" \| "aside" \| "header" \| "nav" \| "footer" \| "article" \| "button" = "div"` | 语义宿主映射为无障碍角色 |
| `onPress` | `() => void` | 按压回调；使根成为可聚焦按钮 |
| `accessibilityLabel` | `string \| null` | 表面无障碍名称（可按时建议提供） |
| `children` | `JSX.Element \| JSX.Element[]` | 裁剪表面内的内容 |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；交互式的 `-glint` 为高光层 |
| `style` | `ViewStyle` | 最后合并的根附加样式 |

## ToneCheckbox — `checkbox` (复选框)

ToneCheckbox — Tone UI 复选框在 nsh/base Checkbox 上的实现：accent 填充 + 哑光 bevel、check/dash 标记、受控/非受控/indeterminate、label/description、invalid、sm/md/lg 尺寸与无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneCheckbox } from "nsh-tone";

const on = signal(true);
<ToneCheckbox
  label="通知"
  description="邮件与推送"
  checked={on()}
  onChange={(e) => on.set(e.checked)}
/>
<ToneCheckbox label="全选" checked={mixed() ? "indeterminate" : all()} onChange={(e) => all.set(e.checked)} />
<ToneCheckbox label="自动保存" defaultChecked={false} />
<ToneCheckbox label="同意条款" required invalid description="必须同意才能继续" checked={false} />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` | `boolean \| "indeterminate"` | — | 受控值；`"indeterminate"` 为混合态（读屏报 mixed，按压请求 `true`） |
| `defaultChecked` | `boolean \| "indeterminate"` | `false` | 非受控初值（未传 `checked` 时生效，内部 signal 维护） |
| `onChange` | `(e: { checked: boolean }) => void` | — | 与 `nsh/base` 相同的事件形态：按压请求的下一个布尔值 |
| `onCheckedChange` | `(checked: boolean) => void` | — | 便捷形式，直接给出布尔值 |
| `label` | `string` | — | 盒子右侧标签（`choiceLabelStyle`，13pt，ink） |
| `description` | `string` | — | 标签下方说明（12pt muted） |
| `children` | `JSX.Element` | — | 自定义标签内容（替换 label/description） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 盒子 14 / 16 / 20pt |
| `disabled` | `boolean` | `false` | 禁用：root 45% 不透明度，不可按压，读屏 disabled |
| `invalid` | `boolean` | `false` | 无效：danger 边/填充，`accessibilityState.invalid` |
| `required` | `boolean` | `false` | 标签追加 `*` |
| `accessibilityLabel` | `string \| null` | `label` | 读屏名称（无标签盒子必填） |
| `accessibilityHint` | `string \| null` | — | 读屏提示 |
| `testID` | `string` | — | 根节点标识 |
| `style` / `class` | 样式 | — | 追加在根行样式/类之后 |
| `hitSlop` | `CheckboxProps["hitSlop"]` | 无标签且触摸时 14pt 四周 | 扩展按压区域 |

## ToneCheckboxGroup — `checkbox-group` (复选框组)

ToneCheckboxGroup — Tone UI 多选复选框组，基于 NSH View（role group）+ ToneCheckbox 列表行与自定义可按压卡片 + looks/checkbox-group.ts：list/cards 两种变体、vertical/horizontal 排布、图标/描述/尾注、受控与非受控值数组、组/项禁用、必填星号、内联 danger 错误行、zh/en 默认读屏名与 aria 别名；全部颜色来自 tone-* token。

```tsx
import { signal, Text } from "nsh";
import { ToneCheckboxGroup, type ToneCheckboxGroupOption } from "nsh-tone";

const SCOPES: ToneCheckboxGroupOption[] = [
  { value: "offline", label: "Offline cache", description: "Keep recent notes on device", icon: "download", meta: "128 MB" },
  { value: "realtime", label: "Realtime", description: "Sync every keystroke", icon: "zap", meta: "Live" },
  { value: "backup", label: "Backup", meta: "Daily", disabled: true },
];

function SyncScope() {
  const scope = signal<string[]>(["offline"]);
  return (
    <ToneCheckboxGroup
      label="Sync scope"
      variant="cards"
      options={SCOPES}
      value={scope()}
      onValueChange={(next) => scope.set(next)}
    />
  );
}
```

### API — ToneCheckboxGroupOption

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | — | 选项值，写入值数组 |
| `label` | `string` | — | 可见标题与读屏名称 |
| `description` | `string` | — | 标题下的说明文字（存在时标题变为 500 字重，卡片主体顶部对齐） |
| `icon` | 内置 Lucide 图标名 | — | 前置图标（列表 14pt、卡片 16pt，`tone-ink-muted`）；NSH 使用内置图标名替代 Tone 的任意 `ReactNode` |
| `meta` | `string` | — | 卡片右侧等宽数字尾注（13pt/500/`tone-ink-muted`） |
| `disabled` | `boolean` | `false` | 禁用单个选项（按压抛出 `ERR_NSH_TEST_DISABLED`） |
| `testID` | `string` | — | 选项 testID 覆盖；默认 `${testID}-item-${value}`（非字母数字字符转为 `_`） |

### API — ToneCheckboxGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` | `ReadonlyArray<ToneCheckboxGroupOption>` | — | 选项列表 |
| `value` | `Live<ReadonlyArray<string> \| undefined>` | — | 受控选中值数组；留空时使用内部非受控状态 |
| `defaultValue` | `ReadonlyArray<string>` | `[]` | 非受控初始选中值（`value` 缺省时使用） |
| `onValueChange` | `(value: string[]) => void` | — | 值变化回调：新勾选追加在末尾，取消勾选保持其余顺序 |
| `onChange` | `(value: string[]) => void` | — | `onValueChange` 的 NSH 便捷别名 |
| `label` | `Live<string \| undefined>` | — | 组标签（14pt/500/`tone-ink-secondary`）；`required` 时追加 ` *` |
| `orientation` | `Live<"vertical" \| "horizontal" \| undefined>` | `"vertical"` | 垂直堆叠或水平换行（列表列间距 20 / 行间距 8；卡片等宽换行） |
| `variant` | `Live<"list" \| "cards" \| undefined>` | `"list"` | `list` 复选框行或 `cards` 带边框卡片磁贴 |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用整个组（所有选项禁用、`accessibilityState.disabled`） |
| `required` | `Live<boolean \| undefined>` | `false` | 在可见标签后追加 `*`（Tone 源组标签不绘星号；NSH 显示必填标记） |
| `sound` | `boolean` | `true` | 接受以对齐 Tone API；NSH 无内置 Tone 音效引擎，无效果 |
| `id` | `string` | — | 组视图 `nativeID` |
| `name` | `string` | — | 最近字段或组名；存在时通过 `useToneFormValue` 向 `ToneForm` 注册选中值数组（无表单时无效果） |
| `error` | `Live<string \| boolean \| null \| undefined>` | — | 布尔真值或 `aria-invalid` 使组/项进入危险态；非空字符串同时渲染内联 `role="alert"` 错误行 |
| `locale` | `Live<string \| undefined>` | `"en"` | 默认读屏名称语言（`zh*` 使用"复选框组"，否则 `"Checkbox group"`） |
| `accessibilityLabel` / `ariaLabel` / `aria-label` | `string \| null` | — | 显式读屏名称，优先于 `label` 与默认名称 |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | 危险态别名（`aria-invalid="true"` 触发无效视觉但不产生错误文案） |
| `aria-describedby` | `string` | — | 无错误文案时作为组的 `accessibilityDescription` |
| `aria-labelledby` | `string` | — | 接受以对齐 Tone API；NSH 无 DOM id 关联，读屏名称仍按显式名称 → `label` → 默认名称解析 |
| `class` / `className` | `string` | — | 选项容器类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到选项容器 |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 合并到外层标签 + 选项 + 错误包装列 |
| `testID` | `string` | — | 组 testID；标签为 `${testID}-label`，错误行为 `${testID}-error`，选项默认 `${testID}-item-${value}` |

## ToneCopyButton — `copy-button` (复制按钮)

ToneCopyButton — Tone UI 复制按钮，基于 nsh/base Button + NSH Clipboard：复制文本后限时切换为对勾 / Copied（失败为 circle-x / Copy failed），读屏名称同步，支持纯图标与自定义剪贴板写入器。

```tsx
import { ToneCopyButton } from "nsh-tone";

<ToneCopyButton text="https://tone.example/docs" />
<ToneCopyButton text="npm install nsh-tone" label="Copy command" copiedLabel="Command copied" variant="ghost" size="sm" />
<ToneCopyButton text="token-123" label={null} size="icon" accessibilityLabel="Copy token" />
<ToneCopyButton
  text={link()}
  duration={2000}
  onCopy={(value) => toast({ title: "Link copied", description: value, kind: "success" })}
/>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `text` | `Live<string>` | 必填 | 写入剪贴板的文本；可传实时 getter |
| `label` | `string \| null` | `"Copy"` | 空闲可见标签；`null` 时所有状态都隐藏标签 |
| `copiedLabel` | `string` | `"Copied"` | 成功后的可见标签与读屏名称 |
| `errorLabel` | `string` | `"Copy failed"` | 失败后的可见标签与读屏名称 |
| `icon` | `ToneIconName` | `"copy"` | 空闲前导图标 |
| `copiedIcon` | `ToneIconName` | `"check"` | 成功前导图标 |
| `variant` | `ToneButtonVariant` | `"secondary"` | 透传 `ToneButton` |
| `size` | `ToneButtonSize` | `"md"` | 透传 `ToneButton`；`label={null}` 时用 `icon*` |
| `duration` | `Live<number>` | `1600` | 已复制/错误持续毫秒；非正或非有限回退 1600 |
| `disabled` | `Live<boolean>` | `false` | 拒绝按压，经 `ToneButton` 45% 不透明 |
| `fullWidth` | `boolean` | `false` | 拉伸到行宽 |
| `writeText` | `(text) => ClipboardWrite \| void \| Promise<...>` | `Clipboard.writeText` | 写入器覆盖（自定义剪贴板/测试） |
| `onCopy` | `(text: string) => void` | — | 写入成功后触发 |
| `onError` | `(reason: unknown) => void` | — | `"failed"` 或写入 Promise 拒绝时触发 |
| `onStatusChange` | `(status: "idle" \| "copied" \| "error") => void` | — | 每次状态转换触发 |
| `accessibilityLabel` | `string \| null` | 状态标签 | 恒定读屏名覆盖 |
| `accessibilityHint` | `string \| null` | — | 读屏提示 |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |
| `testID` | `string` | — | 根按钮标识 |

## ToneRichTextEditor — `rich-text-editor` (富文本编辑器)

ToneRichTextEditor — Tone UI 富文本编辑器，基于 nsh/base RichEditor + looks/rich-text-editor.ts：凹槽编辑框、可换行格式工具栏（标记/标题/列表/引用/代码块/撤销重做）、StarterKit 默认会话、Markdown/HTML/文本种子内容、标题/正文/引用/代码排版、label/description/error/invalid/required、只读/禁用与外部编辑器会话。

```tsx
import { signal } from "nsh";
import { ToneRichTextEditor, type ToneRichTextEditorAction } from "nsh-tone";

const revision = signal("0");

<ToneRichTextEditor
  label="Release notes"
  required
  description="Markdown content · live formatting toolbar"
  format="markdown"
  content={"# Release notes\n\nA **short** summary with *emphasis*."}
  minHeight={140}
  maxHeight={280}
  onChange={({ change }) => revision.set(String(change.revision))}
/>;
```

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `editor` | `RichEditorSession \| null` | — | 外部编辑器会话；不传时 Tone 自建 `StarterKit` 会话并负责释放。建议配合 `key` 更换会话。 |
| `content` | `string` | `""` | 自建会话的初始内容（传 `editor` 时忽略）。 |
| `format` | `"text" \| "markdown" \| "html"` | `"text"` | `content` 的解析格式。 |
| `placeholder` | `string \| null` | `"Write something…"` | 空文本块的占位符；`null` 隐藏。 |
| `editable` | `boolean` | `true` | 文档是否可编辑；`false` 仍可选择和复制。 |
| `disabled` | `boolean` | `false` | 禁用编辑与工具栏并压暗编辑框。 |
| `label` | `string` | — | 字段标签；`required` 时显示 ` *`。 |
| `description` | `string` | — | 帮助文本（被字符串 error 替换）。 |
| `error` | `string \| boolean \| null` | — | 错误消息或仅标红；字符串时错误行 `role="alert"`。 |
| `invalid` | `boolean` | `false` | 独立标记无效（保留 description）。 |
| `required` | `boolean` | `false` | 在标签后追加必填星号。 |
| `minHeight` | `number` | `120` | 编辑区最小高度（pt）。 |
| `maxHeight` | `number` | — | 编辑区最大高度（pt），超出后文档内部滚动。 |
| `toolbar` | `boolean` | `true` | 是否显示格式工具栏。 |
| `toolbarActions` | `readonly ToneRichTextAction[]` | 全部 14 项 | 工具栏动作子集（按 Text style / Blocks / History 分组并保持固定顺序）。 |
| `toolbarLabel` | `string` | `"Formatting"` | 工具栏读屏名称。 |
| `accessibilityLabel` | `string \| null` | `label` → `placeholder` → `"Rich text editor"` | 编辑器读屏名称。 |
| `onChange` | `(e: { change: { revision: number } }) => void` | — | 文档/状态修订变化（基座事件）。 |
| `onSelectionChange` | `(e: { selection }) => void` | — | 选区变化。 |
| `onFocus` / `onBlur` | `() => void` | — | 编辑器获得/失去焦点（同时驱动编辑框焦点环）。 |
| `onCompositionChange` | `(e: { composing: boolean }) => void` | — | 输入法组合开始/结束。 |
| `onReadonlyInput` | `() => void` | — | 只读时键入字符的通知。 |
| `onPasteFiles` | `(e: { paste: RichEditorPastedFiles }) => void` | — | 粘贴文件（由应用决定插入方式）。 |
| `onContentSizeChange` | `(e: { contentSize }) => void` | — | 文档排布尺寸变化。 |
| `onScroll` | `(e: { offset, contentSize, size }) => void` | — | 编辑器滚动状态变化。 |
| `autoFocus` | `boolean` | `false` | 挂载时获取焦点。 |
| `autoCorrect` / `autoCapitalize` | `boolean` / `AutoCapitalize` | 基座默认 | 透传基座文本输入选项。 |
| `showOnlyWhenEditable` / `showOnlyCurrent` / `includeChildren` | `boolean` | 基座默认 | 透传占位符显示规则。 |
| `focusMode` | `string \| null` | `"all"` | 透传 `focusedNode` 部件选取方式。 |
| `editorRef` | `RichEditorRef \| ((ref) => void)` | — | 转发基座 ref（focus/blur/docJson/selection/scrollToPosition 等）。 |
| `editorStyles` / `editorClasses` | `RichEditorStyles` / `RichEditorClasses` | — | 合并/追加到 Tone 文档样式与类。 |
| `wrapperStyle` | `Live<ViewStyle>` | — | 外层标签/编辑器/帮助堆叠的附加样式。 |
| `style` / `class` | `Live<ViewStyle>` / `string` | — | 编辑框附加样式/类。 |
| `testID` | `string` | — | 根 id；派生 `-label`、`-frame`、`-toolbar`、`-editor`、`-error`、`-description`，以及动作 id（如 `-bold`、`-heading1`、`-undo`）。 |

## ToneToolTrace — `tool-trace` (工具调用轨迹)

ToneToolTrace — Tone UI 的可折叠工具调用轨迹（bucket B：View/Text + Button/Collapsible + ToneSpinner + ToneIcon + ToneCodeBlock）：整宽触发行（终端图标、14/500 摘要或运行中脉动标签、旋转箭头）、8pt 起始缩进 1pt 竖线步骤面板、14×14 状态字形（running 旋转环 / pending 时钟 / cancelled 斜线 / error 圆叹 / done 勾选）、等宽工具名、单行截断 13pt 标签、等宽时间、展开输入/输出代码井（160pt 最大高度）与 diff 高亮代码块、中英文案、深色 token。

```tsx
import { ToneToolTrace } from "nsh-tone";

function Trace() {
  return (
    <ToneToolTrace
      title="Release pipeline"
      steps={[
        { id: "read", tool: "read_file", label: "Read handbook.md", status: "done", durationMs: 120, input: { path: "docs/handbook.md" }, output: "# Release 3.4.2" },
        { id: "write", tool: "write_file", label: "Write release notes", status: "error", durationMs: 480, output: { error: "EACCES" } },
        { id: "deploy", tool: "deploy", label: "Deploy to staging", status: "pending" },
      ]}
    />
  );
}
```

### API — ToneToolTrace

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `steps` | `ReadonlyArray<ToneToolTraceStep>` | 必填 | 步骤列表（响应式读取，顺序显示） |
| `title` | `string` | `N steps` / `N 个步骤` | 无运行中步骤时的摘要标题 |
| `defaultOpen` | `boolean` | `true` | 初始展开；非受控 |
| `locale` | `string` | NSH `locale()` | `zh*` 前缀 → 中文文案 |
| `accessibilityLabel` | `string \| null` | — | 根无障碍标签覆盖（NSH 新增） |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到根纵列样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

## ToneToolCallCard — `tool-call-card` (工具调用卡)

ToneToolCallCard —— Tone UI 的结构化工具执行卡，适配到 NSH View、`nsh` Scroll / Image、`nsh/base` Button / Link、ToneBadge、ToneAlert、ToneApprovalCard、ToneButton、ToneCopyButton、ToneSpinner、ToneIcon 与 `signal`：`surface` 面板（22pt 圆角、1pt `tone-border`、裁剪），全宽 subtle 折叠头部（14×10pt 内边距、12pt 间距、触屏最小高 44pt、悬停 `hover` 底）含 13pt 状态图标（旋转指示器 / 对勾 / 警告三角 / circle-x / 时钟）、14pt muted 类型图标（`terminal`、`database`、`search`、`globe`、`wrench`）、等宽 14pt/600 墨色工具名、可选 13pt muted 标题、状态 `ToneBadge`、可选等宽 13pt tabular 耗时与旋转 180° 的 13pt faint 箭头；展开后为带 subtle 顶线的 14pt 内边距主体（12pt 间距），按 `kind` 切换：终端（recessed 面板、subtle 头部含 faint `$` + 命令 + exit 徽章 + ghost Copy、最高 208pt 的等宽日志滚动区）、SQL（recessed 查询面板含「SQL」标签 + Copy + 144pt 滚动区，外框结果表含 subtle 表头、12×6pt 等宽单元格、悬停行、NULL faint 单元格、208pt 上限与 subtle 行/列数页脚）、检索（subtle 10×6pt 查询芯片 + 命中数，外框分隔列表含 14pt/600 accent-ink 链接标题 + arrow-up-right、等宽域名与两行 muted 摘要）、截图（recessed 面板含三个 8pt 交通灯圆点、等宽 url、视口标签、打开链接与 240pt 封面图或 128pt 等待框）或 generic（无类型专属块）。任何类型还可显示 medium 风险 pending 的 ToneApprovalCard 审批条、尾部 Cancel（`square`）/ Retry（`refresh-cw`）secondary 按钮、含等宽错误文本的 destructive ToneAlert 与惰性 subtle JSON 面板（箭头开关「Parameters / Output (JSON)」、展开后 Copy JSON、并排 Input / Output surface 代码井、144pt 上限、2 空格美化 JSON）。

### API —— `ToneToolCallCard`

| 属性 | 类型 | 说明 |
|---|---|---|
| `kind` | `"generic" \| "terminal" \| "sql" \| "search" \| "screenshot" = "generic"` | 结果布局类型 |
| `toolName` | `string` | 工具标识（头部等宽显示） |
| `title` | `string` | 工具名旁的次要标题 |
| `status` | `"queued" \| "running" \| "awaiting_approval" \| "success" \| "error" \| "cancelled"` | 生命周期状态，驱动图标、徽章、色调与可用动作 |
| `durationMs` | `number` | 执行耗时（毫秒，`84ms`、`1.20s`） |
| `command` | `string` | 终端命令（默认 `toolName`） |
| `logs` | `string \| ReadonlyArray<string>` | 终端输出（数组以 `\n` 连接） |
| `exitCode` | `number` | 终端退出码徽章（`exit N`，0 为 success，否则 danger） |
| `query` | `string` | 结果表上方的 SQL 查询 |
| `sqlResult` | `ToneToolSqlResult` | `{ columns, rows, rowCount? }` |
| `searchQuery` | `string` | 检索查询芯片文本 |
| `searchResults` | `ReadonlyArray<ToneToolSearchResult>` | `{ title, url?, domain?, snippet? }` 条目 |
| `url` | `string` | 截图页面 URL（默认 `about:blank`） |
| `imageSrc` | `string` | 截图图片来源（data URI、asset 或 URL） |
| `imageAlt` | `string` | 截图图片无障碍标签回退 |
| `viewportLabel` | `string` | 截图视口标签 |
| `input` | `unknown` | 结构化入参负载（惰性 JSON 面板） |
| `output` | `unknown` | 结构化出参负载（惰性 JSON 面板） |
| `error` | `string` | 在 destructive 提示中显示的错误文本 |
| `approvalReason` | `string` | `awaiting_approval` 时的审批提示 |
| `onApprove` | `() => void` | 批准回调（审批条） |
| `onReject` | `() => void` | 拒绝回调（审批条） |
| `onCancel` | `() => void` | `running` / `queued` 的取消回调 |
| `onRetry` | `() => void` | `error` / `cancelled` 的重试回调 |
| `defaultExpanded` | `boolean = true` | 非受控时初始是否展开主体 |
| `expanded` | `boolean` | 受控展开状态 |
| `onExpandedChange` | `(expanded: boolean) => void` | 每次头部切换时触发 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根面板附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根面板附加样式，最后合并 |

## ToneToolbar — `toolbar` (工具栏)

ToneToolbar / ToneToolbarGroup / ToneToolbarSeparator — Tone UI 工具栏，基于 nsh/base Toolbar + looks/toolbar.ts：raised/outline/ghost 变体、sm/md/lg 内边距与间距、水平/垂直、fullWidth/wrap、命名分组、细线分隔、toolbar 角色与单一 Tab 停留点方向键漫游、整组禁用。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneToggle, ToneToolbar, ToneToolbarGroup, ToneToolbarSeparator } from "nsh-tone";

const bold = signal(true);
const align = signal("left");

<ToneToolbar accessibilityLabel="Formatting">
  <ToneToolbarGroup accessibilityLabel="History">
    <ToneButton label="Undo" variant="ghost" size="sm" onPress={undo} />
    <ToneButton label="Redo" variant="ghost" size="sm" disabled />
  </ToneToolbarGroup>
  <ToneToolbarSeparator />
  <ToneToolbarGroup accessibilityLabel="Marks">
    <ToneToggle label="Bold" size="sm" pressed={() => bold()} onChange={(v) => bold.set(v)} />
    <ToneToggle label="Italic" size="sm" />
  </ToneToolbarGroup>
  <ToneToolbarSeparator />
  <ToneToolbarGroup accessibilityLabel="Alignment">
    <ToneToggle label="Left" size="sm" pressed={() => align() === "left"} onChange={(v) => v && align.set("left")} />
    <ToneToggle label="Center" size="sm" pressed={() => align() === "center"} onChange={(v) => v && align.set("center")} />
  </ToneToolbarGroup>
</ToneToolbar>

<ToneToolbar accessibilityLabel="Tools" orientation="vertical" size="sm" variant="outline">
  <ToneToolbarGroup accessibilityLabel="Drawing" orientation="vertical">
    <ToneToggle icon="bookmark" accessibilityLabel="Bookmark tool" size="sm" />
    <ToneToggle icon="lock" accessibilityLabel="Lock tool" size="sm" />
  </ToneToolbarGroup>
  <ToneToolbarSeparator orientation="horizontal" size="sm" />
  <ToneButton label="Clear" variant="ghost" size="sm" onPress={clear} />
</ToneToolbar>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | — | 栏内项目：按钮、切换按钮、切换按钮组、分组、分隔线及其他控件 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 方向与方向键轴，创建时固定 |
| `variant` | `Live<"raised" \| "outline" \| "ghost">` | `"raised"` | 栏表面 |
| `size` | `Live<"sm" \| "md" \| "lg">` | `"md"` | 内边距 3/4/6、间距 2/4/6 |
| `fullWidth` | `boolean` | `false` | `alignSelf: stretch`，在列父容器中撑满 |
| `wrap` | `boolean` | `false` | 水平栏允许换行 |
| `disabled` | `boolean` | `false` | 禁用栏内全部控件 |
| `accessibilityLabel` | `string \| null` | — | 栏读屏名（如 "Formatting"） |
| `testID` / `style` / `class` | — | — | 根标识 / 追加样式 / 追加类名 |

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | — | 组内控件 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 与所在工具栏方向一致 |
| `gap` | `Live<number>` | `2` | 控件间距（pt） |
| `disabled` | `boolean` | `false` | 禁用组内全部控件 |
| `accessibilityLabel` | `string \| null` | — | 组读屏名（如 "History"） |
| `testID` / `style` / `class` | — | — | 根标识 / 追加样式 / 追加类名 |

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `orientation` | `Live<"vertical" \| "horizontal">` | `"vertical"` | 线方向：水平工具栏用竖线，垂直工具栏用横线 |
| `size` | `Live<"sm" \| "md" \| "lg">` | `"md"` | 竖线长 16 / 20 / 24pt |
| `testID` / `style` / `class` | — | — | 根标识 / 追加样式 / 追加类名 |

## ToneTour — `tour` (功能导览)

ToneTour —— Tone UI 的 spotlight 功能导览（modal coachmark）：基于 NSH 模态 Dialog 的全窗口层，目标外区域以四块 scrim 遮罩压暗，目标处显示 1pt accent 光圈 + 双层焦点环 + 半径 min(12, w/2, h/2) 的圆角聚光窗；目标由 ViewRef（通过 measure() 异步测量）、静态 rect 或解析函数给出，聚光窗按 8pt 内边距扩展并裁剪到视口；340pt 浮动玻璃卡片（xl 22pt 圆角、16pt 内边距 + 安全区底部、12pt 间距）含等宽数字计数器、15pt semibold 标题、14pt secondary 描述、步骤圆点（6pt 非激活 / 16pt active ink 药丸、160ms 背景过渡、触控 44pt hit-slop）与 ghost Skip / secondary Back / primary Next·Done；卡片按 right / left / bottom / top 算法自动回退并钳制在 16pt 视口边距内，无目标步骤居中；keymap 全局绑定 Left/Right 与 Escape；进场 220ms ease-out 遮罩淡入 + snappy spring 卡片缩放 0.96→1 / +6→0，退场 110ms exit 曲线 + 0.97 / +4，减弱动效 120ms 淡入淡出、瞬时模式直接切换；中英文文案。

### API — ToneTour

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控可见性 |
| `onOpenChange` | `(open: boolean) => void` | — | 用户关闭时以 `false` 调用（scrim / Escape / 关闭按钮 / Skip / Done） |
| `steps` | `ReadonlyArray<ToneTourStep>` | — | 步骤列表；为空时不打开 |
| `step` | `number` | — | 受控 0 起始步骤索引 |
| `defaultStep` | `number` | `0` | 非受控初始步骤 |
| `onStepChange` | `(index: number) => void` | — | 步骤变化回调（圆点、键盘、Back、Next） |
| `onFinish` | `() => void` | — | 最后一步 Done 时在关闭前调用 |
| `onSkip` | `() => void` | — | 提供后非最后一步显示 Skip，点击时在关闭前调用 |
| `skipLabel` | `string` | 本地化 `Skip` / `跳过` | Skip 文案 |
| `showCloseButton` | `boolean` | `true` | 是否显示头部关闭按钮 |
| `lockScroll` | `boolean` | — | Tone 兼容；NSH 模态 Dialog 已隔离背景 |
| `inertBackground` | `boolean` | — | Tone 兼容；NSH 模态 Dialog 已隔离背景 |
| `spotlightPadding` | `number` | `8` | 聚光窗外扩内边距（pt） |
| `locale` | `string` | NSH locale | 文案语言（`zh*` 中文，否则英文） |
| `className` / `class` | `string` | — | 附加到根视图的类名 |
| `style`（look 选项） | `ViewStyle` | — | `tourLook({ style })` 合并到卡片样式（NSH 扩展） |
| `testID` | `string` | — | 对话框测试 ID，派生子 ID 见下 |

### API — ToneTour

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `string` | 步骤标识 |
| `target` | `ToneTourRect \| ViewRef \| (() => ToneTourRect \| ViewRef \| null \| undefined)` | 可选聚光目标；省略则居中卡片 |
| `title` | `string \| JSX.Element` | 标题（字符串同时作为对话框可访问名称） |
| `description` | `string \| JSX.Element` | 描述 |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | 偏好方位，无空间时回退 |

## ToneSkeleton — `skeleton` (骨架屏)

ToneSkeleton — Tone UI 加载占位，基于普通 View：带微光渐层的静音色脉冲块、多行文本（末行缩短）、rect / rounded / circle 形状、自定义尺寸与圆角、减弱动效下移除脉冲，并可选暴露 busy progressbar 角色。

```tsx
import { ToneSkeleton } from "nsh-tone";

<ToneSkeleton />
<ToneSkeleton lines={3} />
<ToneSkeleton variant="circle" size={40} />
<ToneSkeleton variant="rounded" width={240} height={96} />
<ToneSkeleton width={120} height={12} radius="pill" animation="none" />
<ToneSkeleton lines={2} accessibilityLabel="Loading inbox" />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `"text" \| "rect" \| "rounded" \| "circle"` | `"text"` | 占位形状 |
| `lines` | `number` | `1` | 文本行数，夹取到 1–12；其它形状忽略 |
| `size` | `number` | `40` | 圆形直径点数 |
| `width` | `number \| "${number}%" \| "auto"` | `"100%"` | 条宽度；多行末行数值宽度缩为 60% |
| `height` | `number` | 文本 12 / rect 与 rounded 48 | 块高度；文本用作行高 |
| `lineHeight` | `number` | `12` | 未设 `height` 时的文本行高 |
| `gap` | `number` | `8` | 文本行间距 |
| `radius` | `number \| "sm" \| "md" \| "lg" \| "pill"` | 随形状 | 圆角覆盖 |
| `animation` | `"pulse" \| "none"` | `"pulse"` | 减弱动效时移除脉冲 |
| `accessibilityLabel` | `string \| null` | — | 将组暴露为 busy `progressbar`；否则装饰性 |
| `testID` | `string` | — | 根标识；多行文本子项为 `-line-0…n` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |

## ToneScrollArea — `scroll-area` (滚动容器)

ToneScrollArea — Tone UI 滚动容器，基于 nsh Scroll + nsh/base Scrollbar + looks/scroll.ts：plain/outline/raised/subtle 表面、圆角裁剪、内容内边距、Tone 覆盖式滚动条（tone-rail 轨道 + 6pt muted 药丸滑块）、垂直/水平滚动、scrolling/hover/always 模式与淡入淡出、原生滚轮/拖拽/吸附透传。

```tsx
import { signal, Text, View } from "nsh";
import { ToneScrollArea } from "nsh-tone";

const offset = signal(0);

<ToneScrollArea
  accessibilityLabel="Inbox"
  variant="outline"
  padding={8}
  mode="always"
  style={{ width: 220, height: 180 }}
  onScroll={(e) => offset.set(Math.round(e.offset.y))}
>
  {messages.map((m) => (
    <View style={{ paddingVertical: 6 }}>
      <Text>{m.from}</Text>
      <Text>{m.text}</Text>
    </View>
  ))}
</ToneScrollArea>

<ToneScrollArea accessibilityLabel="Build log" variant="subtle" scrollbar={false} style={{ height: 120 }}>
  <Text>{log}</Text>
</ToneScrollArea>

<ToneScrollArea accessibilityLabel="Recent files" horizontal variant="raised" padding={8} style={{ height: 96 }}>
  <View style={{ flexDirection: "row", gap: 8 }}>{cards}</View>
</ToneScrollArea>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | — | 滚动内容 |
| `variant` | `Live<"plain" \| "outline" \| "raised" \| "subtle">` | `"plain"` | 容器表面 |
| `padding` | `Live<number>` | `0` | 内容内边距（随内容滚动） |
| `horizontal` | `boolean` | `false` | 水平滚动（轨道沿底边） |
| `scrollbar` | `boolean` | `true` | 是否渲染 Tone 覆盖式滚动条 |
| `mode` | `"scrolling" \| "hover" \| "always"` | `"scrolling"` | 滚动条显示时机 |
| `motion` | `ScrollbarMotion` | `TONE_SCROLLBAR_MOTION` | 显隐时长与方式（reduceMotion 时即时） |
| `minThumbLength` | `number` | `36` | 滑块最短长度（pt） |
| `fadingEdgeLength` | `number \| { start?, end? }` | — | 内容边缘淡出长度 |
| `bounces` | `boolean` | `true`（基座） | 边缘回弹 |
| `smoothWheel` | `boolean` | `false`（基座） | 桌面平滑滚轮 |
| `pagingEnabled` | `boolean` | `false` | 按视口分页吸附 |
| `snapToInterval` / `snapToOffsets` | `number` / `number[]` | — | 吸附间隔 / 偏移 |
| `contentInset` / `contentOffset` | `Partial<Edges>` / `Partial<{x,y}>` | — | 内容留白 / 初始偏移 |
| `accessibilityLabel` | `string \| null` | — | 滚动条读屏名 |
| `testID` | `string` | — | 根标识；视口默认 `${testID}-viewport`、滚动条 `${testID}-bar` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名（尺寸与弹性） |
| `onScroll` / `onScrollEnd` / `onScrollDragStart` / `onScrollDragEnd` / `onMomentumStart` / `onMomentumEnd` | 回调 | — | 透传 `nsh` `Scroll` 事件 |

## ToneRollingNumber — `rolling-number` (滚动数字)

ToneRollingNumber —— Tone UI 的动画等宽数字（C 类：动画值）：用 Tone 的 `formatToneNumber` 管线格式化数字与数字字符串（BCP-47 区域、排版减号 `−` / `asciiMinus`、`decimals` 0–20、`signDisplay`、窄货币符号、百分比、本地化紧凑档 `万/亿/万亿` / `K/M/B/T` 含进位舍入与 `—` 回退），并拆分为符号、前缀、主体与后缀；主体每位数字位于裁切单行单元格中，数值变化时纵向滚动——440ms、`cubic-bezier(0.23, 1, 0.32, 1)`（向上 `9→0` / 向下 `0→9` 回绕使用旋转曲线 `cubic-bezier(0.22, 1, 0.36, 1)`），按右侧位值对齐，方向由 `trend`（`"auto"` 取数值差，或强制 `1` / `-1` / `0`）决定，中性 `0` 220ms ease-out 交叉淡入淡出，减弱/瞬时动效直接切换；非数字字符串（`v1.0.1`）与补零字符串（`007`）静态显示；根节点为单一无障碍元素，以完整格式化文本命名，`style` / `class` 的文字样式会继承到数字。

### API —— ToneRollingNumber

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `number \| string` | — | 要显示/动画的数字或格式化数字字符串 |
| `prefix` | `string` | `""` | 数字前的文本（不参与滚动） |
| `suffix` | `string` | `""` | 数字后的文本（不参与滚动） |
| `prefixClassName` | `string` | — | 前缀 `Text` 额外 class |
| `suffixClassName` | `string` | — | 后缀 `Text` 额外 class |
| `decimals` | `number` | — | 固定小数位数（`0–20`，截断）；覆盖解析字符串的小数位 |
| `asciiMinus` | `boolean` | `false` | 使用 ASCII `-` 而非排版减号 `−`（`\u2212`） |
| `locale` | `string` | NSH `locale()` | Intl 格式化与紧凑档区域 |
| `compact` | `boolean` | `false` | 本地化紧凑档并带进位 |
| `currency` | `string` | — | ISO 货币代码（窄符号） |
| `percent` | `boolean` | `false` | 百分比格式（`0.142` → `14.2%`） |
| `signDisplay` | `"auto" \| "always" \| "exceptZero" \| "never"` | `"auto"` | 符号显示 |
| `trend` | `"auto" \| 1 \| -1 \| 0` | `"auto"` | 滚动方向（`0` = 中性交叉淡入淡出） |
| `stagger` | `boolean` | — | 已弃用；兼容接受并忽略 |
| `fallback` | `string` | `"—"` | 非有限数字的回退文本 |
| `className` / `class` | `string` | — | 根 class（两者都给时 `className` 优先） |
| `style` | `Live<TextStyle \| undefined>` | — | 根样式，最后合并；文字样式继承到数字 |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string` | 格式化文本 | 无障碍名称覆盖 |
| `accessibilityDescription` | `string \| null` | — | 无障碍描述补充 |
| `accessibilityElementsHidden` | `boolean` | — | 对辅助技术隐藏 |
| `importantForAccessibility` | `"auto" \| "yes" \| "no" \| "no-hide-descendants"` | — | 无障碍可见性透传 |
| `testID` | `string` | — | 根 testID；派生后缀见下表 |

## ToneScrollHeader — `scroll-header` (滚动吸顶玻璃栏)

ToneScrollHeader —— Tone UI 的滚动感知吸顶玻璃栏，适配为 NSH View（`nsh/base` View）：`header` 地标在静止时贴齐透明（透明底与透明底线；`borderedAtRest` 时显示 `tone-border-subtle` 底线），一旦 `scrollY > threshold`（默认 8，取自模块源码）即凝为实底铬条纸面（`tone-bg`、1pt `tone-rail` 底线、bar 细线阴影），`blur={false}` 时改为素面 `tone-bg` + 1pt `tone-border`；`sticky`（默认）以 `position: sticky`、`top: 0`、`zIndex: tone-z-header`（30）吸顶，最小高 48pt；`progressiveBlur` 在滚动时挂载两层顶部羽化（blur 2.5pt saturate 135% 遮罩至 45%；blur 10pt saturate 150% 自 28% 渐隐至 74%），无背景滤镜平台改为 `tone-bg` 洗色。

### API —— `ToneScrollHeader`

| 属性 | 类型 | 说明 |
|---|---|---|
| `scrollY` | `number = 0` | 响应式内容滚动偏移（由滚动 `Scroll` 的 `onScroll` 传入）；`scrollY > threshold` 时凝为玻璃栏 |
| `scrollTarget` | `unknown` | 为兼容性接受；不用于检测 |
| `scrollTargetRef` | `unknown` | 为兼容性接受（`scrollTarget` 别名） |
| `scrollRef` | `ScrollRef \| null` | 为兼容性接受：发出 `scrollY` 的内容 `Scroll` ref（亦可用于程序化 `scrollTo`） |
| `sticky` | `boolean = true` | 吸顶到滚动视口顶部（`sticky`、top 0、z 30）；false 保持流内（`relative`） |
| `threshold` | `number = 8` | 凝为玻璃栏所需的滚动距离（模块源码默认；目录写 12） |
| `blur` | `boolean = true` | 滚动后使用实底玻璃纸面；false 使用素面 `tone-bg` + `tone-border` |
| `progressiveBlur` | `boolean = false` | 滚动时在栏上方挂载顶部羽化（两层背景层或洗色回退） |
| `borderedAtRest` | `boolean = false` | 静止时保留 `tone-border-subtle` 细底线 |
| `children` | `JSX.Element \| JSX.Element[] \| string` | 栏内容行 |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；羽化加 `-edge`、`-edge-slice-0`、`-edge-slice-1` |
| `style` | `ViewStyle` | 最后合并的根附加样式 |

## ToneWheelPicker — `wheel-picker` (滚轮选择器)

ToneWheelPicker / ToneWheelPickerSheet —— Tone UI 的 iOS 风格滚动吸附滚轮选择器及其底部弹层的 NSH 适配：每列是原生 `Scroll`，按 `itemHeight` 吸附并设置 `snapToAlignment="start"`，上下用占位行使选项对齐同心圆角中心选择带；行透明度/缩放随与选中项的刻度距离递减（1 / 0.58 / 0.45 透明度、1 / 0.94 / 0.88 缩放；禁用 0.45）；触摸滚动 120ms 后吸附到最近可用选项；内容 View 的 `onWheel` 负责模拟 Tone 的离散滚轮档与连续触控板模型（100ms 落定、4pt 微推阈值、跳过禁用项）；聚焦列消费 ArrowUp/Down、PageUp/PageDown 与 Home/End；`ToneWheelPickerSheet` 以底部 `ToneSheet` 包裹选择器，带草稿值、打开时重置、取消与确定。

```tsx
const columns: ToneWheelPickerColumn[] = [
  {
    id: "day",
    label: "Date",
    options: [
      { value: "today", label: "Today" },
      { value: "tomorrow", label: "Tomorrow" },
      { value: "fri", label: "Fri" },
    ],
  },
  {
    id: "slot",
    label: "Time",
    options: [
      { value: "10:00", label: "10:00" },
      { value: "14:00", label: "14:00" },
      { value: "19:00", label: "19:00" },
    ],
  },
];

function Booking() {
  const values = signal(["today", "14:00"]);
  const sheetOpen = signal(false);
  return (
    <View style={{ gap: 8, width: 360 }}>
      <ToneWheelPicker
        testID="time-picker"
        columns={columns}
        value={values()}
        onChange={(next) => values.set(next)}
      />
      <ToneButton label="Sheet" onPress={() => sheetOpen.set(true)} />
      <ToneWheelPickerSheet
        testID="time-sheet"
        open={sheetOpen()}
        onClose={() => sheetOpen.set(false)}
        title="Schedule"
        columns={columns}
        value={values()}
        onConfirm={(next) => values.set(next)}
      />
    </View>
  );
}
```

### API — ToneWheelPicker

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `columns` | `ReadonlyArray<ToneWheelPickerColumn>` | — | 列定义（响应式），每列为 `{ id, label?, options, width? }` |
| `value` | `ReadonlyArray<string>` | — | 按列索引的受控选中值 |
| `defaultValue` | `ReadonlyArray<string>` | — | 非受控时的初始选中值 |
| `onChange` | `(values: string[], changedColumnIndex: number) => void` | — | 传入完整解析值数组与发生变更的列索引 |
| `itemHeight` | `number` | `44` | 行高（pt），同时是滚动吸附间隔 |
| `visibleCount` | `3 \| 5 \| 7` | `5` | 可见奇数行数；主体高度为 `itemHeight × visibleCount` |
| `disabled` | `boolean` | `false` | 0.45 透明度变暗，禁用滚动与所有选项 |
| `surface` | `"card" \| "transparent"` | `"card"` | 根背景：卡片表面或透明 |
| `haptic` | `boolean` | 上游默认 `true` | 兼容保留；NSH 无触觉引擎 |
| `sound` | `boolean` | `false` | 兼容保留；NSH 无声音反馈引擎 |
| `locale` | `string \| null` | 应用区域 | 内置无障碍标签语言（`Wheel picker` / `滚轮选择器`） |
| `accessibilityLabel` | `string \| null` | 本地化标签 | NSH 扩展：覆盖根分组无障碍名称 |
| `className` / `class` | `string` | — | 根视图额外类名 |
| `style` | `ViewStyle` | — | 最后合并到根外观的额外样式 |
| `testID` | `string` | — | 根 id，见 testID 表 |

### API — ToneWheelPickerSheet

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控弹层可见性 |
| `onClose` | `() => void` | — | 关闭请求（取消、确定后、Escape、遮罩、滑动） |
| `title` | `string` | — | 取消与确定之间的可选居中标题 |
| `cancelLabel` | `string` | 本地化 Cancel / 取消 | 取消按钮文字 |
| `confirmLabel` | `string` | 本地化 Done / 确定 | 确定按钮文字 |
| `onChange` | `(values: string[], changedColumnIndex: number) => void` | — | 确定前的草稿变更 |
| `onConfirm` | `(values: string[]) => void` | — | 按下确定时收到解析后的草稿值 |
| `contained` | `boolean` | — | 兼容 Tone API；NSH 弹层始终模态 |
| `testID` | `string` | — | 弹层根 id；内部选择器为 `${testID}-picker` |

## ToneArcSlider — `arc-slider` (弧形滑块)

ToneArcSlider — Tone UI 的触感弧形滑块，用 NSH Canvas 绘制 240×68 viewBox（bucket C：Canvas 绘制 + PanResponder 拖动）：底部微笑弧或顶部拱形弧（半径 148、扫角 76°）、外侧径向刻度（每 5 个及两端为主刻度）、完整轨道与按步长吸附的激活弧（primary / accent / 暖色渐变）、拖动时变为半透明玻璃的 18pt 滑块，以及可选的悬浮拖动提示气泡（tactile 500/30/0.8 弹簧入场，110ms 退场，减弱 120ms 淡出，瞬时不播放）。指针点击/拖动（2pt 激活阈）、键盘方向键 / PageUp / PageDown / Home / End、辅助技术 increment/decrement 与 accessibilityValue 均按 step 吸附；接入 ToneField/ToneForm 上下文，并把 slider 角色映射到 NSH adjustable。

```tsx
import { signal } from "nsh";
import { ToneArcSlider } from "nsh-tone";

function Brightness() {
  const value = signal(68);
  return (
    <ToneArcSlider
      value={value()}
      onValueChange={(v) => value.set(v)}
      min={0}
      max={100}
      step={1}
      width={260}
      tone="warm"
      ticks={21}
      showDragTooltip
      startIcon="sun-moon"
      endIcon="zap"
      accessibilityLabel="Brightness"
      formatValue={(v) => `${v}%`}
    />
  );
}
```

### API — ToneArcSlider

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `number` | — | 受控数值 |
| `defaultValue` | `number` | `min` | 非受控初始值 |
| `onValueChange` | `(value: number) => void` | — | 按下/拖动/键盘/辅助技术操作时以吸附值持续触发 |
| `min` / `max` | `number` | `0` / `100` | 数值范围 |
| `step` | `number` | `1` | 吸附步长（非正回退为 1） |
| `arc` | `"bottom" \| "top"` | `"bottom"` | 底部微笑弧或顶部拱形弧 |
| `tone` | `"primary" \| "accent" \| "warm"` | `"primary"` | 激活弧颜色 / 暖色渐变 |
| `ticks` | `number` | `21` | 外侧径向刻度数；`<= 1` 隐藏 |
| `startIcon` / `endIcon` | `ToneIconName \| JSX.Element` | — | 最小 / 最大端点的图标（NSH 字符串会解析为 `ToneIcon`） |
| `width` | `number` | `240` | 渲染宽度 pt；高度按 240:68 比例，最大 100% |
| `strokeWidth` | `number` | `5.5` | viewBox 单位的弧线宽 |
| `formatValue` | `(value: number) => string` | `String(value)` | `accessibilityValue.text` 与拖动提示的文字 |
| `showDragTooltip` | `boolean` | `false` | 拖动时显示悬浮数值气泡 |
| `disabled` | `boolean` | `false` | 变暗、不可交互、移出焦点与动作 |
| `readOnly` | `boolean` | `false` | 可聚焦但忽略所有编辑 |
| `error` | `string \| boolean \| null` | — | 错误消息（同时无效）或仅无效标记 |
| `invalid` | `boolean` | — | NSH 无效态样式/状态别名 |
| `haptic` / `sound` | `boolean` | — | 为兼容而接受；NSH 中为空操作 |
| `id` | `string` | 字段 `controlId` | 交互根 native id |
| `name` | `string` | 字段 `name` | 表单值键 |
| `locale` | `string` | 应用 locale | 选择 `zh*` 的本地化默认标签 |
| `aria-label` | `string` | — | 无障碍名称覆盖 |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | 无效状态覆盖 |
| `aria-labelledby` | `string` | 字段 label id | 设置时抑制默认标签 |
| `aria-describedby` | `string` | — | 额外描述 id/字符串兜底 |
| `accessibilityLabel` / `ariaLabel` | `string \| null` | — | NSH 版 `aria-label` |
| `accessibilityDescription` | `string \| null` | — | `aria-describedby` 之前的 NSH 描述兜底 |
| `className` / `class` | `string` | — | 外层行包装器类名 |
| `style` / `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 外层行包装器附加样式（按顺序合并） |
| `testID` | `string` | — | 根测试 id；后缀 `-canvas`、`-thumb`、`-tooltip`、`-tooltip-text`、`-start`、`-end` |

## ToneSwipeRow — `swipe-row` (滑动操作行)

ToneSwipeRow — Tone UI 的滑动操作行，基于 NSH `View`、`PanResponder` + `AnimatedValue` 与 `nsh/base` `Button`（A 类）：相对定位、裁剪的 `radii.xl`（22pt）连续圆角卡片（1pt `tone-border`、`surface` 填充）内放可横向平移的前景行（`-foreground`，z 10，全宽，`surface` 填充，有操作时为 `role="group"`，无障碍描述为 可滑动行 / `Swipeable row`，启用且有操作时可得焦点），滑动后在后方露出操作轨——向起始边滑动时露出末端的 `actions`（`-trailing`），向末尾滑动时露出起始端的可选 `leadingActions`（`-leading`，在 RTL 中镜像）。操作轨距卡片边缘内缩 1pt，z 0，仅起始/末尾侧 21pt 连续圆角，裁剪；仅在其一侧展开时可接收指针事件，收起时对无障碍隐藏；透明度随拖动原生过渡（1pt 内为 0，12pt 起为 1，其间线性；展开的一侧固定为 1）。每个操作（尾侧 `-action-<id>` / 前侧 `-leading-action-<id>`）是一个 `nsh/base` `Button`：居中列布局（4pt 间距、8pt 横向内距、44pt 最小高、13pt/500 单行截断标签、可选 16pt 图标），三种色调——`neutral`（`tone-bg-muted` 底 / ink 字，尾侧默认）、`accent`（`tone-primary` / on-primary，前侧默认）、`destructive`（`tone-danger-solid` / on-danger）——悬停 110ms `out` 过渡变暗到 0.9，键盘聚焦绘制 Tone 焦点环。拖动仅横向且超过 6pt 阈值才开始，范围约束在 `[−rightWidth, +leftWidth]`，越界有 0.1 弹性；松手按 `offset + velocity × 0.12` 投影：收起状态投影超过轨宽 42% 或甩动超过 −280pt/s 时展开尾侧（前侧镜像：超过 42% 或 +280pt/s）；尾侧展开时回拉投影超过 25% 或超过 +240pt/s 则收起，若被一路带到前侧 42% 之外则直接切到前侧；前侧展开时镜像处理。吸附在全动效下用 snappy 弹簧（520/38/0.9，240ms），减弱动效下为 120ms `out` 补间，瞬时动效下直接设置。外部 `openedSide` 变化以同样方式动画（非空的初始受控值从静止的打开位置开始）。打开一行会关闭其他已打开且带操作的兄弟行。点选操作会先关闭该行再调用 `onClick()`。聚焦行上的键盘：`ArrowLeft`（LTR；RTL 为 `ArrowRight`）从收起打开尾侧或关闭前侧；`ArrowRight`（LTR；RTL 为 `ArrowLeft`）从收起打开前侧或关闭尾侧；`Escape` 关闭任意展开侧并把焦点还给行。展开时行上锚定一个 NSH `Overlay`，报告外部点击与 Escape 并关闭该行；按下前景同样会关闭。禁用行拒绝拖动与按键并解析为收起。`locale` 决定书写方向与无障碍角色描述；`actionWidth`（默认 72pt）、`class`/`className`、`testID`、`style` 为 NSH 新增。

### API — `ToneSwipeRow`

| Prop | 类型 | 说明 |
|---|---|---|
| `children` | `JSX.Element \| JSX.Element[] \| string` | 可平移前景视图中的前景内容 |
| `actions` | `ReadonlyArray<ToneSwipeAction>` | 尾侧（末端）操作，向起始边滑动时露出（LTR 向左、RTL 向右）。默认色调 `neutral` |
| `leadingActions` | `ReadonlyArray<ToneSwipeAction>` | 可选前侧（起始端）操作，向末尾滑动时露出（LTR 向右、RTL 向左）。默认色调 `accent` |
| `openedSide` | `"left" \| "right" \| null` | 受控展开侧；非空的初始值从静止打开位置开始 |
| `onOpenedSideChange` | `(side: "left" \| "right" \| null) => void` | 每次侧别变化都会调用：拖动、甩动、键盘、按下前景、外部点击、Escape、兄弟行打开，以及禁用/受控解析 |
| `actionWidth` | `number = 72` | 单个操作按钮宽度（有限非负；轨宽 = 数量 × 宽度） |
| `disabled` | `boolean` | 拒绝拖动与按键、报告禁用、解析为收起并关闭已展开的行 |
| `locale` | `string` | 用于 RTL 方向与 可滑动行 / `Swipeable row` 角色描述的 locale |
| `class` / `className` | `string` | 卡片附加类名 |
| `testID` | `string` | 卡片 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的卡片额外样式 |

## ToneSlideToConfirm — `slide-to-confirm` (滑动确认)

ToneSlideToConfirm —— Tone UI 的触感滑动确认控件，适配到 NSH View（`View` + `PanResponder` + `AnimatedValue`）：胶囊轨道（`radii.pill` 圆角、1pt `tone-border`、`subtle` 底、裁剪、`role="adjustable"`、最宽 340pt），含居中 13/14/15pt 500 muted 提示、跟随滑块的 `accent-soft` 填充，以及圆形表面滑块（`tone-border-strong` 边、`shadowSm` → 拖动时 `shadowMd` 与 1.04 缩放、激活或成功时强调色边与强调色图标）；尺寸 `md` 44/36/4、`lg` 52/44/4、`xl`/`hero` 64/54/5；拖动时以 4pt 橡皮筋阻力跟随指针，越过 82% 进入激活，释放时 ≥ 82% 或 ≥ 55% 且 > 650pt/s 的甩动即确认；`onConfirm` 进行中时滑块以 snappy 弹簧（520/38/0.9）弹至终点、标签显示 `pendingLabel`（确认中… / Confirming…）、数值 100，成功后图标换为 18pt `check`、标签 `successLabel`（已确认 / Confirmed）并在 1.5s 后以 gentle 弹簧（320/34/1）复位，被拒绝的 Promise 以 fluid 弹簧（420/34/0.85）弹回起点；键盘 Enter / Space / End 直接确认，前进方向键步进 `max(12, 25% 行程)`（越过 82% 即确认），后退方向键 / Home 复位；`adjustable` 朗读 `value N%` 并提供 increment / decrement 动作；RTL 镜像行程。

### API —— `ToneSlideToConfirm`

| 属性 | 类型 | 说明 |
|---|---|---|
| `children` | `string \| JSX.Element \| JSX.Element[]` | 轨道提示标签（`label` 的替代）；字符串形式同时作为控件名称 |
| `label` | `string \| JSX.Element` | 轨道提示标签（`children` 的替代） |
| `onConfirm` | `() => void \| Promise<unknown>` | 滑块到达终点（或甩动 / 键盘确认）时调用的同步或异步确认回调 |
| `pendingLabel` | `string \| JSX.Element` | `onConfirm` 进行中时的标签（默认 确认中… / Confirming…） |
| `successLabel` | `string \| JSX.Element` | 成功复位前的标签（默认 已确认 / Confirmed） |
| `ariaLabel` | `string` | 覆盖字符串 `label` / `children` 的朗读名称 |
| `locale` | `string` | 默认文案与方向语言（`zh*` → 中文；RTL 前缀镜像行程） |
| `size` | `"md" \| "lg" \| "xl" \| "hero" = "md"` | 轨道高度 / 滑块 / 内边距预设 |
| `fill` | `boolean = true` | 在滑块后绘制 `accent-soft` 填充 |
| `disabled` | `boolean = false` | 降至 0.45、不可聚焦、忽略拖动与键盘 |
| `class` / `className` | `string` | 追加到轨道的额外类 |
| `testID` | `string` | 轨道根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的轨道附加样式 |
| `thumbStyle` | `ViewStyle` | 最后合并的滑块附加样式 |

## ToneSlider — `slider` (滑块)

ToneSlider — Tone UI 滑块在 nsh/base Slider 上的实现：6pt 胶囊轨道、28/44pt 触摸区、accent/primary/danger 填充、18pt 哑光拨钮（hover/focus/dragging 类）、单值/双柄区间、label/格式化数值/刻度 marks、错误与禁用态。

```tsx
import { signal } from "nsh";
import { ToneSlider } from "nsh-tone";

const volume = signal(40);
<ToneSlider label="音量" description="主输出" min={0} max={100} step={5}
  value={volume()} onChange={(e) => volume.set(e.value as number)} />

const price = signal<[number, number]>([20, 70]);
<ToneSlider label="价格区间" min={0} max={100} step={10} value={price()}
  formatValue={(v) => `$${v}`}
  onChange={(e) => { if (Array.isArray(e.value)) price.set([e.value[0] ?? 0, e.value[1] ?? 100]); }} />

<ToneSlider label="Primary" tone="primary" value={60} marks={[0, 50, 100]} />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` / `defaultValue` | `number \| [number, number]` | — | 受控值 / 非受控初值（区间用二元组）；未受控时组件内部 signal 同步用于数值显示 |
| `onChange` | `(e: { value: SliderValue }) => void` | — | 与 `nsh/base` 相同：拖动/按键变化时持续触发 |
| `onValueChange` | `(value: ToneSliderValue) => void` | — | 便捷回调 |
| `onChangeEnd` | `(e: { value: SliderValue }) => void` | — | 指针抬起/按键结束 |
| `onValueCommitted` | `(value: ToneSliderValue) => void` | — | 便捷提交回调 |
| `min` / `max` / `step` | `number` | `0 / 100 / 1` | 值域与步长（从 min 起算，max 总可达） |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 方向（垂直需配合 `length`） |
| `length` | `number` | `168` | 垂直轨道长度（pt） |
| `tone` | `"accent" \| "primary"` | `"accent"` | 填充色（invalid 时强制 danger） |
| `label` | `string` | — | 字段标签（`fieldLabelStyle`） |
| `description` | `string` | — | 轨道下说明（`fieldDescriptionStyle`） |
| `error` | `string \| boolean \| null` | — | 错误文案或 invalid 标志；填充变 danger-solid，错误行显示 alert |
| `invalid` | `boolean` | `false` | 独立无效标记 |
| `disabled` | `boolean` | `false` | 禁用：根 45% 不透明度，不可拖动/按键，读屏 disabled |
| `showValue` | `boolean` | `true` | 头部显示格式化当前值（区间显示 `a – b`，tabular-nums） |
| `formatValue` | `(value: number) => string` | `String(v)` | 数值格式化（显示与无障碍值） |
| `marks` | `(number \| { value, label? })[]` | — | 水平轨道下的刻度标签（按百分比绝对定位并自动对齐首尾） |
| `accessibilityLabel` / `startAccessibilityLabel` | `string \| null` | `label` / `${label} min` | 读屏名称：单值/区间末端使用前者，区间起点使用后者 |
| `testID` | `string` | — | Slider 根标识；值文本为 `${testID}-value` |
| `style` / `wrapperStyle` / `class` | 样式 | — | 根 / 外层 / 类 |

## ToneHoverHighlight — `hover-highlight` (滑移高亮列表)

ToneHoverHighlight — Tone UI 的共享高亮列表（bucket C：View/Text + 内置 ToneIcon + NSH sharedElement）：垂直或水平 items，共享高亮底在悬停/聚焦项与 activeId 项之间弹簧滑移（选中态 tone-bg-selected、仅悬停 tone-bg-hover），14pt 标签（active 500 ink、悬停 ink、其余 400 secondary）、13pt muted meta、16pt 75% 图标，role listbox/menu/group（option selected / button current），方向键/Home/End 漫游与 RTL 交换、触屏 4.5pt hit slop，减弱/瞬时动效就地切换，深浅色 token。

```tsx
import { signal } from "nsh";
import { ToneHoverHighlight } from "nsh-tone";

function FolderNav() {
  const active = signal("inbox");
  return (
    <ToneHoverHighlight
      role="listbox"
      ariaLabel="Mail folders"
      activeId={active()}
      onSelect={(id) => active.set(id)}
      items={[
        { id: "inbox", label: "Inbox", meta: "12", icon: "bell" },
        { id: "sent", label: "Sent", meta: "4", icon: "send" },
        { id: "drafts", label: "Drafts", meta: "2", icon: "file-text" },
      ]}
    />
  );
}
```

### API — ToneHoverHighlight

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneHoverHighlightItem>` | — | 按显示顺序排列的条目 |
| `activeId` | `Live<string \| undefined>` | — | 受控 active 条目 id；无悬停/聚焦时高亮停在它上面 |
| `onSelect` | `(id: string) => void` | — | 按压条目时回调（不自行改写 activeId） |
| `orientation` | `Live<"vertical" \| "horizontal" \| undefined>` | `"vertical"` | 纵向列或行内横排 |
| `role` | `"listbox" \| "menu" \| "group"` | — | 角色；`listbox` 时条目为 `option` + selected，否则为 `button` 且 active 项为 `current` |
| `ariaLabel` / `aria-label` / `accessibilityLabel` | `string \| null` | — | 列表的无障碍名称（三种拼写依次取第一个存在值） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 未显式设置 `rtl` 时据此推断 RTL（基础语言：ar/he/iw/fa/ur/ps/sd/ug/yi） |
| `rtl` | `Live<boolean \| undefined>` | 由 `locale` 推断 | 强制 RTL 方向与水平键位镜像（NSH 新增） |
| `className` / `class` | `string` | — | 根附加类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根样式（NSH 新增） |
| `testID` | `string` | — | 根 testID；后缀见下 |

## ToneSelectionToolbar — `selection-toolbar` (划词悬浮工具栏)

ToneSelectionToolbar —— Tone UI 的视口钳制浮层玻璃划词操作条，适配到 NSH（`nsh/base` 的 `Input` 与 `Button`、`nsh` `Overlay`、`View` + `signal`）：可选宿主 View 报告选中文本与其盒子；当修剪后的选区达到 `minLength` 且拖拽结束时，浮动玻璃胶囊（`ToneGlass` floating 层级、`md` 10pt 圆角、4pt 内边距、2pt 间距、交互高光）经 `Overlay`（`placement="top"`、`align="center"`、`offset` 默认 10、`margin` 12，上方无空间时翻到下方）锚定在选区盒上方；动作为 28pt 高按钮（6pt 圆角、10pt 内边距、13pt/500 标签、可选图标、可选 `ToneKbd` 快捷键、`dividerBefore` 1×16pt 分隔线、destructive 用 `danger-ink`/`danger-soft`、禁用降至 0.45）；带 `inlineInput` 的动作把胶囊形变为行内输入模式（28pt 返回 `arrow-left`、可选 `accent-ink` 图标、28pt 无边框 `Input` 宽 200/240pt、28pt 主色 Apply/Send 按钮配 `corner-down-left` 图标；Enter 以修剪后的输入加选区文本提交，Esc 退回，外按关闭）；进退 `opacity 0 / scale 0.96 / translateY ±5pt→∓4pt`，snappy 弹簧 240ms 进、110ms 退，内行切换 75ms 退，reduced 120ms，instant 直切。

### API —— `ToneSelectionToolbar`

| 属性 | 类型 | 说明 |
|---|---|---|
| `actions` | `ReadonlyArray<ToneSelectionAction>` | 动作按钮：`{ id, label, icon?, shortcut?, dividerBefore?, destructive?, disabled?, onSelect?, inlineInput? }` |
| `onAction` | `(actionId: string, selectedText: string) => void` | 统一动作回调（行内提交后也会调用） |
| `selection` | `ToneSelectionSnapshot \| null` | NSH 新增：用外部选区驱动（`{ text, pageBounds: { origin, size }, dragging? }`），替代包裹可选中 `children` |
| `containerRef` | `unknown` | 仅兼容接受；不使用 |
| `minLength` | `number = 1` | 显示工具条所需的修剪后最少字符数 |
| `offset` | `number = 10` | 选区盒与工具条间距（pt） |
| `disabled` | `boolean = false` | 禁用选区跟踪（工具条不显示） |
| `clearOnAction` | `boolean = false` | 动作或行内提交后清除宿主选区 |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `class` / `className` | `string` | 根包裹的额外类 |
| `style` | `ViewStyle` | 合并到胶囊布局行的附加样式 |
| `testID` | `string` | 根 testID；后缀见下 |
| `children` | `JSX.Element \| JSX.Element[]` | 工具条观察的可选中内容（使用 `selection` 时省略） |

## ToneProgressRing — `progress-ring` (环形进度条)

ToneProgressRing —— Tone UI 的环形进度（C 类：Canvas 弧线）：NSH 以 Canvas 绘制（不使用 SVG），四档光学尺寸 xs 16 / sm 24 / md 42 / lg 64pt（线宽 1.5 / 1.5 / 2 / 2.5pt，读数 12 / 12 / 13 / 14pt），九种色调（neutral / accent / info / success / warning / destructive / ai，以及 `completion` ≥75 success · 40–74 warning · <40 destructive 与 `usage` ≥90 destructive · 70–89 warning · <70 success）；确定进度在 440ms 内沿 drawer 曲线从 12 点方向滚动圆头弧线，不确定模式以 20% 色调铺满轨道并叠加 25% 四分之一弧线每 0.65s 旋转 360°；读数在 `xs`/`sm` 中位于环后内联（6pt 间距），在 `md`/`lg` 中居中叠于环上，600 字重 ink 等宽数字；减弱/瞬时动效直接跳到目标并静止轨道；`role="progressbar"`，min 0、max `safeMax`、`now` 为钳制值（不确定时省略），文本为中英文百分比 / 进行中（`Progress` / `进度`、`In progress` / `进行中`）。

### API —— ToneProgressRing

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `number` | `0` | 当前进度；钳制到 `[0, max]`；`indeterminate` 时忽略 |
| `max` | `number` | `100` | 上限；非有限或 `<= 0` 时回退 100 |
| `indeterminate` | `boolean` | `false` | 持续轨道：20% 色调轨道 + 25% 旋转四分之一弧线 |
| `size` | `"xs" \| "sm" \| "md" \| "lg"` | `"md"` | 光学尺寸（16 / 24 / 42 / 64pt） |
| `tone` | `ToneProgressRingTone` | `"neutral"` | `neutral`、`accent`、`info`、`success`、`warning`、`destructive`、`ai`、`completion`、`usage` |
| `strokeWidth` | `number` | 预设线宽 | 显式描边宽度（pt） |
| `showValue` | `boolean` | `false` | 显示百分比读数（不确定时忽略） |
| `formatValue` | `(pct, value, max) => JSX.Element \| JSX.Element[] \| string \| number \| null \| undefined` | — | 开启 `showValue` 时的自定义读数 |
| `label` | `string` | 本地化默认 | 无障碍名称回退（`Progress` / `进度`） |
| `children` | `JSX.Element \| JSX.Element[] \| string \| number \| null` | — | 自定义读数 / 中心内容，覆盖 `showValue` 与 `formatValue` |
| `locale` | `string` | NSH `locale()` | 默认名称与数值文本语言（`zh*` 中文） |
| `trackClassName` | `string` | — | Tone API 兼容属性；接受但 Canvas 轨道没有可套用的 SVG 元素 |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string` | — | 读屏名称覆盖（NSH 别名，优先于 `label`） |
| `accessibilityDescription` | `string \| null` | — | 读屏描述补充 |
| `className` / `class` | `string` | — | 根节点额外 class（两者都给时 `className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 额外根样式，最后合并 |
| `testID` | `string` | — | 根节点 testID；派生后缀见下表 |

## ToneDonutChart — `donut-chart` (环形图)

ToneDonutChart —— Tone UI 的环形占比图适配到 NSH：NSH `Canvas` 绘制 `surface-muted` 底环、从十二点顺时针且相邻扇区留 3pt 间隙的弧、非活动弧 35% 变暗与活动弧 1.02× 放大；原生 `Text`/`View` 叠加层提供圆心读数（格式化总值或 `centerValue` 配 `centerLabel`，悬停时切换为活动段的数值与 "<label> · <pct>%"）和可交互图例行（10pt 圆点、标签、格式化数值、取整百分比），并同步悬停与聚焦状态；支持环带上的指针命中、弧点击切换、图例按下/悬停/聚焦、按语言切换文案以及带边框的空状态。

### API —— `ToneDonutChart`

| Prop | 类型 | 说明 |
|---|---|---|
| `segments` | `ToneDonutSegment[]` | `{ id, label, value, colorVar? }`，按顺序绘制 |
| `size` | `number = 164` | 环盒宽高（pt） |
| `thickness` | `number = 18` | 环描边宽度（pt） |
| `centerLabel` | `string` | 无活动段时的圆心标题 |
| `centerValue` | `string \| number` | 无活动段时的圆心主读数（默认格式化总值） |
| `valueFormatter` | `(v:number)=>string` | 分段数值与圆心读数；默认 `defaultChartValueFormatter` |
| `showLegend` | `boolean = true` | 是否显示图例行 |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"`（总值非正时同样显示） |
| `locale` | `string` | 文案语言（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-ring`、`-canvas`、`-hit`、`-center`、`-center-value`、`-center-label`、`-legend`、`-legend-<id>`、`-live`、`-live-text`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneRadialGauge — `radial-gauge` (环形仪表盘)

ToneRadialGauge —— Tone UI 的半圆/全圆径向仪表盘适配到 NSH：Canvas 绘制 surface-muted 轨道与圆头数值弧（全圆半径 (size − thickness − 6) / 2，居中于 size × size 盒并从十二点顺时针；或 180° 半圆顶弧，半径 (size − thickness − 8) / 2、圆心 (size / 2, r + thickness / 2 + 4)、盒高 ceil(cy + thickness / 2 + (showBounds ? 18 : 6))），颜色取 chart-1 / colorVar 或 ≤ clamped 的最高阈值，可选 12pt faint 最小/最大刻度绘制在 (cx ∓ r, height − 2)（半圆默认显示），以及原生居中读数——格式化 25pt / 600 / 等宽墨色数值（−0.025em 字距）、可选 13pt / 500 secondary 标签与可选 13pt 副标签（全圆 faint、半圆 muted）——以 role="progressbar" 及 min/max/now 数值暴露。

### API —— `ToneRadialGauge`

| Prop | 类型 | 说明 |
|---|---|---|
| `value` | `number` | 当前值；非有限回退到 `min`，再钳制到 `[min, max]` |
| `min` / `max` | `number = 0 / 100` | 量程上下限 |
| `variant` | `"semi" \| "full" = "semi"` | 180° 顶弧或全圆环 |
| `size` | `number = 180` | 盒宽（全圆为 `size × size`） |
| `thickness` | `number = 14` | 弧线描边宽度 |
| `label` | `string` | 数值下方标签 |
| `sublabel` | `string` | 标签下方副标签 |
| `valueFormatter` | `(value: number) => string` | 格式化钳制后的数值；默认本地化分组数字 |
| `colorVar` | `string = "chart-1"` | 无阈值匹配时的弧色（token、`var(--token)`、`#hex`、`rgb()`/`hsl()`） |
| `thresholds` | `ToneRadialGaugeThreshold[]` | `{ value, colorVar }` 阶；`value ≤ clamped` 的最高者胜出 |
| `showBounds` | `boolean` | 半圆下方显示最小/最大刻度；默认 `variant === "semi"` |
| `ariaLabel` | `string` | 无障碍名称覆盖（回退 `label`，再本地化默认） |
| `locale` | `string` | 文案与数字 locale（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-canvas`、`-overlay`、`-value`、`-label`、`-sublabel` |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneBadge — `badge` (徽章)

ToneBadge — Tone UI 紧凑徽章，基于 View + Text 组合：soft/solid/outline 三种变体、七种语义色、18/22/26pt 尺寸、胶囊/圆角形状、状态圆点、图标、带 max 溢出的计数与自定义内容。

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

### Props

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

## ToneCascader — `cascader` (级联选择器)

ToneCascader — Tone UI 的 Finder 风格多列细线级联选择器，基于 NSH `View`、`Text`、`Scroll`、`nsh/base` `Popover` 与 `ToneSheet`（B 类组合件，目录名 "Cascader" 级联选择器，registry item `form`）：内凹 combobox 触发器（按 `separator` 拼接的完整路径或末级标签、浅色占位符、内联清除按钮、旋转箭头）打开桌面弹层——可横向滚动的 `role=listbox` 列行，列间以 1pt `tone-border-subtle` 细线分隔，列最小宽 164pt、最高 240pt，14pt 说明行带激活选中底色与中等字重、悬停底色、禁用 45% 透明度、右侧 13pt 箭头或提交叶子的墨色对勾——或在窄窗口（低于 768pt，或 `forceMobileSheet` 且 `mobileSheet` 开启）打开底部 `ToneSheet`，含 44pt 返回按钮、44pt `全部` / 面包屑按钮与 44pt 行高下钻列表；支持点击或悬停展开、`changeOnSelect` 提交中间级、受控 / 非受控值与打开状态、键盘列导航、中英文案与 ToneField / ToneForm 集成。

### API — `ToneCascader`

| 属性 | 类型 | 说明 |
|---|---|---|
| `options` | `ReadonlyArray<ToneCascaderOption>` | `{ value, label, icon?: ToneIconName \| JSX.Element, disabled?, children? }` |
| `value` | `ReadonlyArray<string>` | 受控路径 |
| `defaultValue` | `ReadonlyArray<string> = []` | 非受控初始路径 |
| `onChange` | `(path: string[], selectedOptions: ToneCascaderOption[]) => void` | 叶子提交、`changeOnSelect` 分支提交、清除（`[]`）、抽屉选中 |
| `onValueChange` | `(path: string[], selectedOptions: ToneCascaderOption[]) => void` | NSH 的 `onChange` 别名 |
| `expandTrigger` | `"click" \| "hover" = "click"` | 点击或悬停展开分支 |
| `changeOnSelect` | `boolean = false` | 允许点击提交中间非叶子层级 |
| `separator` | `string = " / "` | 触发器标签分隔符 |
| `size` | `"sm" \| "md" \| "lg" = "md"` | 触发器高 32 / 36 / 42 与值字号 13 / 14 / 15pt |
| `showFullPath` | `boolean = true` | 触发器显示完整路径或末级标签 |
| `clearable` | `boolean = true` | 已提交路径时显示清除按钮 |
| `placeholder` | `string` | 默认 `Select...` / `请选择级联项...` |
| `emptyLabel` | `string` | 默认 `No options` / `暂无选项` |
| `mobileSheet` | `boolean = true` | 低于 768pt 时使用底部抽屉 |
| `mobileTitle` | `string` | 抽屉标题（默认为占位符） |
| `forceMobileSheet` | `boolean = false` | 始终使用底部抽屉 |
| `locale` | `Live<string>` | 文案区域（`zh*` 中文，否则英文）；回退到 NSH `locale()` |
| `id` | `string` | 触发器 `nativeID` |
| `name` | `string` | 表单字段名（注册 `a/b/c`，解析错误） |
| `disabled` | `boolean = false` | 禁用触发器（也来自 ToneField / ToneFieldset） |
| `required` | `boolean` | `label` / ToneField 必填星号与无障碍必填状态 |
| `error` | `string \| boolean \| null` | 错误消息或无效标记；`false` 抑制继承的表单错误 |
| `invalid` | `boolean` | 独立于 `error` 标记无效 |
| `label` | `string` | 字段上方可见标签（在 ToneField 内隐藏） |
| `description` | `string` | 字段下方帮助文字（在 ToneField 内隐藏） |
| `open` / `defaultOpen` / `onOpenChange` | `boolean \| null` / `boolean` / `({ open, reason? }) => void` | 受控 / 初始弹层可见性与变更事件（NSH 增补） |
| `aria-invalid` / `aria-describedby` / `aria-labelledby` / `aria-required` | ARIA 对齐 | `aria-invalid` 标记字段无效 |
| `accessibilityLabel` / `aria-label` / `accessibilityHint` | `string \| null` | 触发器读屏名 / 提示 |
| `class` / `className` | `string` | 触发器 / 根附加类名 |
| `testID` | `string` | 前缀；后缀见下 |
| `style` / `wrapperStyle` | `Live<ViewStyle>` | 触发器附加样式 / 根包装样式 |

## ToneSpinner — `spinner` (加载指示器)

ToneSpinner — Tone UI 圆形加载指示器，基于普通 View：旋转圆环（22% 透明轨道 + 实色引导弧）、14/18/24pt 或显式直径、八种色调、右侧或下方标签与 busy progressbar 角色。

```tsx
import { ToneSpinner } from "nsh-tone";

<ToneSpinner label="Loading…" />
<ToneSpinner size="sm" />
<ToneSpinner size="lg" tone="accent" label="Syncing" />
<ToneSpinner size={32} tone="success" label="Saving" labelPlacement="bottom" />
<ToneSpinner tone="danger" label="Retrying" accessibilityLabel="Retrying upload" />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg" \| number` | `"md"`（18） | 圆环直径点数 |
| `tone` | `ToneSpinnerTone` | `"primary"` | `primary` / `accent` / `muted` / `success` / `warning` / `danger` / `info` / `ai` |
| `label` | `string` | — | 位于圆环右侧或下方的可见文本 |
| `labelPlacement` | `"end" \| "bottom"` | `"end"` | 标签在右侧或下方 |
| `accessibilityLabel` | `string \| null` | `label` 或 `"Loading"` | progressbar 读屏名称 |
| `testID` | `string` | — | 根标识；圆环 `-ring`，标签 `-label` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |

## ToneProgressiveBlur — `progressive-blur` (渐进模糊)

ToneProgressiveBlur —— Tone UI 的可选滚动边缘羽化层，适配为 NSH View（`nsh/base` View）：纵向边缘（`top` / `bottom`）渲染 Tone 的四层阶梯雾化（绝对填充 View，`backdropFilter` 模糊 0.5 / 1.5 / 4+135% / 8+150%，方向遮罩不透明至 75/50/30/14%、渐隐于 100/82/62/44%）；横向边缘（`left` / `right`）渲染单条着色带（宽 = `height`，`tone-bg` 78% → 透明渐变、不透明 → 透明遮罩，`subtle` 4pt 或 `regular` / `strong` 8pt 背景模糊）；`intensity="subtle"` 将整层降为 0.72 不透明度；默认 `edge="top"` / `height=56` / `intensity="regular"`；无背景滤镜平台（Linux、终端、GPUI）去掉切片并改为同方向 `tone-bg` 洗色（82% → 52% 处 42% → 透明）。

### API —— `ToneProgressiveBlur`

| 属性 | 类型 | 说明 |
|---|---|---|
| `edge` | `"top" \| "bottom" \| "left" \| "right" = "top"` | 羽化贴边方向（模块源码默认；目录写 `bottom`） |
| `intensity` | `"subtle" \| "regular" \| "strong" = "regular"` | `subtle` 降至 0.72 不透明度（横向 4pt）；`regular` / `strong` 保持 1（横向 8pt；纵向四层切片三者相同） |
| `height` | `number \| string = 56` | 渐变带厚度：正数 pt 或 `N%` 字符串；非法值回退 56 |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；切片渲染时加 `-slice-0` … `-slice-3` |
| `style` | `ViewStyle` | 最后合并的根附加样式 |

## ToneDescriptions — `descriptions` (键值描述列表)

ToneDescriptions — Tone UI 结构化键值元信息列表（bucket B：View/Text + ToneCopyButton）：带 1pt 细线 CSS 网格的卡片或无边距网格、可选标题/extra 表头、响应式列数（<640pt 单列，640–1023pt 至多 2 列，≥1024pt 按 1–4 列）、夹紧跨列（1–4 / full）、纵向或基线横向布局、compact/default/spacious 内边距、13pt/500 弱化标签 + 14pt/500 等宽数字 ink 值、可复制值（ghost Copy/Copied 按钮或中文 复制/已复制）、空值回退（—）、深色 token 与窄屏折行。

```tsx
import { ToneDescriptions } from "nsh-tone";

function Metadata() {
  return (
    <ToneDescriptions
      title="Sync metadata"
      columns={2}
      items={[
        { label: "Version", value: "v3.4.2", mono: true, copyable: true },
        { label: "Region", value: "cn-east-1", mono: true },
        { label: "Domain", value: "handbook.tonenote.app", span: "full", mono: true, copyable: true },
      ]}
    />
  );
}
```

### API — ToneDescriptions

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneDescriptionItem>` | 必填 | 键值对条目 |
| `title` | `string \| JSX.Element` | — | 表头标题；字符串套 15pt/600 样式 |
| `extra` | `JSX.Element` | — | 表头行尾部元素 |
| `columns` | `1 \| 2 \| 3 \| 4` | `2` | 桌面列数（<1024pt 响应式收缩） |
| `layout` | `"vertical" \| "horizontal"` | `"vertical"` | 标签在值上方或与值同一基线 |
| `density` | `"compact" \| "default" \| "spacious"` | `"default"` | 边框单元格内边距 14/8、cardP/12、cardP/16 |
| `bordered` | `boolean` | `true` | 卡片底/边/阴影 + 细线网格；`false` 为带间距的普通网格 |
| `emptyFallback` | `string \| JSX.Element` | `"—"` | null / undefined / "" 值的回退内容 |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 复制按钮文案语言（`zh*` → 复制/已复制） |
| `accessibilityLabel` | `string \| null` | — | 可读名覆盖 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根样式 |
| `class` / `className` | `string` | — | 根附加类名 |
| `testID` | `string` | — | 根为 `testID`；表头 `-header`（`-title`、`-extra`）、网格 `-grid`、条目 `-item-${id\|index}`（`-label`、`-value`、`-copy`） |

## ToneProgress — `progress` (进度条)

ToneProgress — Tone UI 线性进度条在 nsh/base Progress 上的实现：凹槽轨道、七种语义色填充、4/6/10pt 尺寸、标签与数值表头、max 刻度、自定义数值文本、indeterminate 呼吸与 progressbar 无障碍语义。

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

### Props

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

## TonePresence — `presence` (进退场容器)

TonePresence / ToneCollapse — Tone UI 的统一进退场包装与零重排折叠原语（bucket C：NSH createMotion + AnimatedValue 通道 + Easing.bezier + 布局动画）：fade-scale（0.96/10pt，退场 0.97/-6pt）、slide-up（14pt→0，退场 -10pt）、slide-down（-14pt→0，退场 10pt）与 pop（0.9→1，退场 0.92）在 gentle 320/34/1 或 tactile 500/30/0.8 弹簧上入场、110ms exit 曲线退场，退出落定后卸载；collapse 委派 ToneCollapse（0 ↔ 自然高度，180ms 入 / 120ms 出，opacity 同步过渡）；减弱动效仅 120ms 透明度、瞬时 0ms；closed 区域 pointer-events none 并对读屏隐藏；triggerKey 等待退出后重挂载入场，exit 中再次显示可反向；初次即 show 不播放入场。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneCollapse, TonePresence, Text, View } from "nsh";

function Notice() {
  const open = signal(true);
  const openDetails = signal(true);
  return (
    <View style={{ gap: 10 }}>
      <ToneButton size="sm" variant="secondary" label={open() ? "Hide" : "Show"} onPress={() => open.set(!open())} />
      <TonePresence show={open()} variant="fade-scale" triggerKey="notice">
        <Text>Animated presence surface</Text>
      </TonePresence>
      <ToneCollapse open={openDetails()} onTransitionDone={(v) => console.log("settled", v)}>
        <Text>Zero-reflow collapse body</Text>
      </ToneCollapse>
    </View>
  );
}
```

### API — TonePresence

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `show` | `boolean` | — | 是否显示；变为 `false` 时先播放退场再卸载（必填） |
| `variant` | `"fade-scale" \| "slide-up" \| "slide-down" \| "collapse" \| "pop"` | `"fade-scale"` | 进退场预设；`collapse` 委派 `ToneCollapse` |
| `triggerKey` | `string \| number` | `"tone-presence"` | 变化时等待退出并重挂载新 key 进入 |
| `className` / `class` | `string` | — | 包装（或 collapse 根）附加类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到包装根样式（NSH 新增） |
| `testID` | `string` | — | 包装根（或 collapse 根）testID |
| `children` | `JSX.Element \| JSX.Element[]` | — | 进退场内容；纯字符串请包在 `<Text>` 中 |

### API — ToneCollapse

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 展开或者收起（必填） |
| `innerClassName` / `innerClass` | `string` | — | 内部裁剪容器类名 |
| `unmountOnExit` | `boolean` | `false` | 收起落定后卸载子树；关闭态不渲染子树 |
| `onTransitionDone` | `(open: boolean) => void` | — | 每次 `open` 变化落定后回调一次 |
| `className` / `class` | `string` | — | 根附加类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根样式（NSH 新增；内边距放 `innerStyle`） |
| `innerStyle` | `Live<ViewStyle \| undefined>` | — | 内部裁剪容器样式（NSH 新增） |
| `testID` | `string` | — | 根 testID；内部裁剪容器 `${testID}-inner` |
| `children` | `JSX.Element \| JSX.Element[]` | — | 折叠内容；纯字符串请包在 `<Text>` 中 |

## ToneCard — `card` (卡片)

ToneCard — Tone UI 卡片表面，基于 View（可按压时用基座 Button）：raised/outline/subtle/ghost 四种变体、36pt 图标表头、title/description/actions、可选分割线页脚与悬停/按压/焦点/禁用状态。

```tsx
import { Text } from "nsh";
import { ToneBadge, ToneButton, ToneCard } from "nsh-tone";

<ToneCard
  title="Design tokens"
  description="362 classified tokens"
  icon="layers"
  actions={<ToneBadge tone="success" label="Live" />}
  footer={
    <>
      <ToneBadge tone="neutral" variant="outline" label="v1.3" />
      <ToneButton size="sm" variant="secondary" label="Open" />
    </>
  }
>
  <Text>4 canvases × 6 accents × light/dark.</Text>
</ToneCard>

<ToneCard variant="outline" title="Pressable card" onPress={open}>
  <Text>Whole card is a button</Text>
</ToneCard>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | — | 表头与页脚之间的正文 |
| `variant` | `"raised" \| "outline" \| "subtle" \| "ghost"` | `"raised"` | 表面配方 |
| `padding` | `number` | `metrics.cardP`（20） | 内边距点数 |
| `title` | `string` | — | 15pt、600、`tone-ink` |
| `description` | `string` | — | 13pt、`tone-ink-muted`、normal 行高 |
| `icon` | `ToneIconName` | — | 前置 36pt 图标块 + 18pt 墨色图标 |
| `actions` | `JSX.Element` | — | 表头尾部内容（徽章、菜单、开关…） |
| `footer` | `JSX.Element` | — | 正文下方页脚行 |
| `footerDivider` | `boolean` | `true` | 页脚上方 1px `tone-border` 发丝线 |
| `onPress` | `() => void` | — | 整卡变为按钮 |
| `disabled` | `boolean` | `false` | 可按压卡 45% 变暗并拒绝按压 |
| `accessibilityLabel` | `string \| null` | — | 可按压卡的读屏名称 |
| `testID` | `string` | — | 根标识；表头 `-header`、图标 `-icon`、标题 `-title`、描述 `-description`、分割线 `-divider`、页脚 `-footer` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |

## ToneSwitch — `switch` (开关)

ToneSwitch — Tone UI 开关在 nsh/base Switch 上的实现：40×22（sm 34×18 / lg 48×26）轨道、2pt 内缩、弹簧拨钮行程、accent/primary 色调、label start/end、受控/非受控、invalid/disabled 与无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneSwitch } from "nsh-tone";

const on = signal(true);
<ToneSwitch
  label="通知"
  description="邮件与推送"
  checked={on()}
  onChange={(e) => on.set(e.checked)}
/>
<ToneSwitch label="自动保存" defaultChecked={false} onCheckedChange={(v) => save.set(v)} />
<ToneSwitch label="主色" tone="primary" checked={on()} />
<ToneSwitch label="标签在前" labelPosition="start" size="sm" checked={on()} />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` / `defaultChecked` | `boolean` | `false` | 受控 / 非受控开关状态（非受控由内部 signal 维护） |
| `onChange` | `(e: { checked: boolean }) => void` | — | 与 `nsh/base` `Switch` 相同的事件 |
| `onCheckedChange` | `(checked: boolean) => void` | — | 便捷布尔回调 |
| `label` / `description` | `string` | — | 轨道旁标签（13pt ink）与说明（12pt muted）；整行可按压 |
| `children` | `JSX.Element` | — | 自定义标签内容（替换 label/description） |
| `tone` | `"accent" \| "primary"` | `"accent"` | 开启时轨道色：`tone-control-accent`（随强调色 preset）或 `tone-primary`；primary 拨钮为 `tone-ink-on-primary` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 轨道 34×18 / 40×22 / 48×26，拨钮 14/18/22，行程 16/18/22 |
| `labelPosition` | `"end" \| "start"` | `"end"` | 标签在轨道后（默认）或前（`row-reverse`，整行仍为按压区） |
| `disabled` | `boolean` | `false` | 禁用：根 45% 不透明度，不可按压，读屏 disabled |
| `invalid` | `boolean` | `false` | 无效：传给基座 `Switch`，读屏 invalid |
| `required` | `boolean` | `false` | 标签追加 `*` |
| `accessibilityLabel` | `string \| null` | `label` | 读屏名称（无标签开关必填） |
| `accessibilityHint` | `string \| null` | — | 读屏提示；`description` 写入 `accessibilityDescription` |
| `testID` | `string` | — | 根标识 |
| `style` / `class` | 样式 | — | 追加在根行样式/类之后 |
| `hitSlop` | `SwitchProps["hitSlop"]` | 无标签触摸时 `(44 − 轨道高)/2` | 扩展按压区域 |

## ToneCombobox — `combobox` (可检索下拉框)

ToneCombobox — Tone UI 可检索下拉框在 nsh/base Combobox 上的实现：可编辑输入过滤、单选/多选 chips、可清除、远程搜索与加载、分组选项与描述/图标、label/description/error、受控/非受控与无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneCombobox } from "nsh-tone";

const fw = signal("react");
<ToneCombobox
  label="Framework"
  required
  description="输入即可过滤"
  placeholder="Search frameworks"
  options={[
    { value: "react", label: "React", description: "UI library", icon: "heart", keywords: ["jsx"] },
    { value: "vue", label: "Vue", description: "Progressive framework" },
    { value: "svelte", label: "Svelte", description: "Compiler" },
  ]}
  value={fw()}
  onChange={(e) => fw.set(e.value[0] ?? "")}
  clearable
/>

const tags = signal<string[]>(["design", "code"]);
<ToneCombobox
  label="Tags"
  multiple
  maxVisibleTags={2}
  clearable
  placeholder="Add tags"
  options={TAGS}
  value={tags()}
  onChange={(e) => tags.set(e.value)}
/>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` | `ToneComboboxOption[]` | 必填 | `{ value, label, description?, group?, icon?, keywords?, disabled? }` |
| `value` / `defaultValue` | `string \| string[]` | — | 受控值（单选字符串、多选数组；空字符串视同未选）/ 非受控初值 |
| `onChange` | `(e: { value: string[] }) => void` | — | 与 `nsh/base` 相同的事件（始终数组；单选 0 或 1 项） |
| `onValueChange` | `(value: string \| string[]) => void` | — | 便捷回调（单选返回字符串，清空为 `""`） |
| `onConfirm` | `(e: { value: string[] }) => void` | — | 列表关闭（确认）时的值 |
| `multiple` | `boolean` | `false` | 多选：勾选切换并保持展开、chips 展示；否则选择后替换并关闭 |
| `maxVisibleTags` | `number` | `3` | 多选 chip 最多显示数量，其余折叠为 `+N` |
| `placeholder` | `string` | `"Select…"` | 输入为空时的占位符 |
| `emptyText` | `string` | `"No results"` | 无匹配项时的空态文案 |
| `label` / `description` / `error` / `invalid` / `required` | 同表单族 | — | 标签（必填 `*`）/说明/错误（alert 行）/无效/必填 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 高度 32 / 36 / 42pt，字号 13 / 14 / 15pt，图标 14/16/18 |
| `disabled` | `boolean` | `false` | 禁用：50% 不透明度，不可打开/输入，读屏 disabled |
| `clearable` | `boolean` | `false` | 有值时显示清除按钮（`Clear`），清空值但不改变列表展开状态 |
| `loading` | `boolean` | `false` | 搜索进行中：隐藏空态文案、读屏 busy |
| `onSearch` | `(query: string) => void` | — | 输入变化时的便捷回调（远程搜索） |
| `shouldFilter` | `boolean` | 未给 `onSearch` 时为 `true` | 本地过滤开关；`false` 时列表保持全部选项，由应用自行搜索 |
| `query` / `defaultQuery` | `string \| null` | — | 受控查询串 / 非受控初值 |
| `onQueryChange` | `(e: { query: string }) => void` | — | 输入变化事件（同时触发 `onSearch`） |
| `open` / `onOpenChange` | `boolean \| null` / `(e: { open }) => void` | — | 受控展开状态 / 展开状态变化 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 弹层形态（桌面弹层、触摸 sheet） |
| `placement` / `align` / `offset` / `margin` | `"bottom"` / `"start"` / `4` / `8` | — | 弹层定位 |
| `prefix` / `suffix` / `footer` | `JSX.Element` | — | 输入前的附加内容（与 chips 并列）/ 触发器后的内容 / 列表底部 |
| `accessibilityLabel` | `string \| null` | `label` | 输入框读屏名称（combobox 角色） |
| `testID` | `string` | — | 组合框根标识；输入框 `${testID}-input`，触发器 `${testID}-toggle` |
| `style` / `wrapperStyle` / `class` | 样式 | — | 根视图追加样式 / 外层包装 / 根类名 |

## ToneSplitPane — `split-pane` (可拖拽分栏)

ToneSplitPane — Tone UI 的可拖拽 2/3 栏工作台分栏器，基于 NSH `View`、`Text` 与 `PanResponder`（目录名 "Split Pane" 可拖拽分栏，registry item `navigation`）：`radii.xl` 22pt 连续圆角外框（1pt `tone-border`、`surface` 填充、裁剪），容纳按比例分配的两栏或三栏（默认 0.42，三栏时首栏 0.24、第三栏默认 0.26），每栏最小尺寸 150 / 150 / 160pt，1pt `tone-border` 发丝分隔线配 12pt 命中区，14×28 / 28×14pt 纸面握把（两条握纹），支持拖拽（`PanResponder`）、双击复位、焦点在 `role="adjustable"` 分隔线上的方向键 ±2% / Home / End 步进，可选折叠边缘（true / first / second / both），配 20×20pt 折叠按钮与浮动纸面恢复胶囊，支持水平 / 垂直方向、按 `onLayout` 测宽在低于 `stackBelow`（600pt）时自动竖排、受控或非受控的 ratio / 第三栏比例 / 折叠状态、zh / en 文案与深色 token。

### API — `ToneSplitPane`

| 属性 | 类型 | 说明 |
|---|---|---|
| `first` / `second` | `JSX.Element \| JSX.Element[] \| string` | 首栏与主栏内容 |
| `third` | `JSX.Element \| JSX.Element[] \| string` | 可选第三栏（三栏工作台） |
| `direction` | `"horizontal" \| "vertical" = "horizontal"` | 分栏方向 |
| `stackBelow` | `number = 600` | 横向分栏在容器宽低于此值时竖排 |
| `defaultRatio` | `number` | 非受控第一栏初始比例（两栏 0.42，三栏 0.24） |
| `ratio` | `number` | 受控第一栏比例（`0.1..0.9`） |
| `onRatioChange` | `(ratio: number) => void` | 拖拽 / 键盘 / 复位时触发 |
| `defaultThirdRatio` | `number = 0.26` | 第三栏初始比例 |
| `thirdRatio` | `number` | 受控第三栏比例（`0.12..0.45`） |
| `onThirdRatioChange` | `(ratio: number) => void` | 次分隔线改变第三栏比例时触发 |
| `storageKey` | `string` | 为对齐接受（NSH 不持久化比例） |
| `minFirstPx` / `minSecondPx` / `minThirdPx` | `number = 150 / 150 / 160` | 各栏最小尺寸 |
| `collapsible` | `boolean \| "first" \| "second" \| "both" = false` | 可折叠的栏（`true` = 首栏 + 三栏时的第三栏 / 次分隔线上的尾栏；`"second"` 折叠尾栏） |
| `collapsed` | `"first" \| "second" \| "third" \| null` | 受控折叠栏 |
| `onCollapsedChange` | `(collapsed: ToneSplitPaneCollapsed) => void` | 折叠 / 恢复时触发 |
| `firstLabel` / `secondLabel` / `thirdLabel` | `string` | 恢复胶囊文案 |
| `locale` | `Live<string \| undefined>` | 文案语言（`zh*` 中文）；缺省回退 NSH `locale()` |
| `class` / `className` | `string` | 根节点额外类名 |
| `style` | `Live<ViewStyle \| undefined>` | 合并到根外框的额外样式 |
| `firstStyle` / `secondStyle` / `thirdStyle` | `Live<ViewStyle \| undefined>` | 各栏额外样式 |
| `testID` | `string` | 根 id；后缀见下 |

## ToneSpatialStage — `spatial-stage` (空间舞台)

ToneSpatialStage 与 ToneSpatialPin —— Tone UI 的纯中性工作室舞台与浮动玻璃锚点胶囊，适配到 NSH View：裁剪的 `radii.xl`（22pt）连续圆角舞台铺在 `stage` 纸面令牌上（浅色 `#f4f4f5` / 深色 `#222225`，覆盖为 `#171719` 表面），1pt `tone-border` 边；`showFrame` 或 `frameMarks` 增加八个 11×1pt `tone-stage-frame-mark` 四角裁切标记条（位于内容之上 z 1、不接指针、对无障碍隐藏）与 `shadowSoft` 投影；`ambient`（`none` / `warm` / `cool` / `neutral` 默认 / `prism`）为兼容接受且保持纯中性（Tone 仅记录 `data-ambient`），废弃的 `ambientIntensity` / `ambientPosition` 同样忽略；`ToneSpatialPin` 是按 `(x, y)` 百分比绝对定位并以 `translate: -50% -50%` 居中的 `Button`，实底浮层纸面（`popover`、1pt `tone-border` / 深色 `tone-border-strong`、popover 阴影、`radii.md` 10pt 圆角）、10×4pt 内边距、6pt 间距、13pt/500 墨色标签、前置 12pt `crosshair` 图标（`tone-text-muted`，激活为 `tone-accent-ink`；自定义图标用 `tone-text-secondary`；`icon={null}` 省略），`active` 为强调色边加 2pt `tone-ring` 光环；胶囊带中性悬停高光（悬停 0.55、按压 1）、完整动效下 0.98 按压缩放、聚焦环与 44pt 触屏 hit slop。

### API —— `ToneSpatialStage`

| 属性 | 类型 | 说明 |
|---|---|---|
| `ambient` | `"none" \| "warm" \| "cool" \| "neutral" \| "prism" = "neutral"` | 为兼容接受；舞台保持纯中性 |
| `ambientIntensity` | `"subtle" \| "regular" \| "strong" \| number` | 废弃兼容属性；忽略 |
| `ambientPosition` | `string` | 废弃兼容属性；忽略 |
| `showFrame` | `boolean = false` | 绘制四角裁切标记与柔和框线阴影 |
| `frameMarks` | `boolean = false` | `showFrame` 别名（任一为真即开启框线） |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；框线加 `-frame`，角标 `-mark-${corner}-${axis}` |
| `style` | `ViewStyle` | 最后合并的根附加样式 |
| `children` | `JSX.Element \| JSX.Element[]` | 舞台内容（胶囊为绝对定位） |

### API —— `ToneSpatialPin`

| 属性 | 类型 | 说明 |
|---|---|---|
| `x` | `number \| string` | 水平锚点：数字转为百分比（`50` → `"50%"`）；字符串透传 |
| `y` | `number \| string` | 垂直锚点 |
| `label` | `string \| JSX.Element` | 可见标签（`children` 的替代）；字符串形式作为按钮名称 |
| `children` | `string \| JSX.Element \| JSX.Element[]` | 可见标签内容；字符串形式作为按钮名称 |
| `active` | `boolean = false` | 强调色边 + 2pt `tone-ring` 光环；默认 crosshair 变为 `tone-accent-ink` |
| `icon` | `JSX.Element \| null` | 省略 → 12pt `crosshair`；节点 → 自定义图标；`null` → 无图标 |
| `ariaLabel` | `string` | 覆盖字符串 `label` / `children` 的朗读名称 |
| `onClick` | `() => void` | 按压回调 |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 胶囊按钮 testID；`-icon`、`-label`、`-glint` 后缀 |
| `style` | `ViewStyle` | 最后合并的胶囊附加样式 |

## ToneEmptyState — `empty-state` (空状态)

ToneEmptyState — Tone UI 的轻量无边框空状态卡片，基于 NSH `View`、`Text`、`Canvas` 与 `ToneIcon`（目录名 "Empty State" 空状态，registry item `feedback`）：`tone-bg-subtle` 填充的居中列，`radii.lg` 16pt 连续圆角、无边框（内边距 24/40pt，`compact` 16/24pt），40×40 图标盒（1pt `tone-border`、`surface` 填充、`radii.md` 10pt、`shadowXs`、18pt 次级墨色字形）或八种 96×64 `Canvas` 建筑线稿插画（empty、search、error、inbox、offline、forbidden、not-found、rate-limited，全部取自主题 token），15pt/600 带字距墨色标题，可选 14pt 弱化色描述（最大 384pt、居中），以及居中的可换行操作行（上方 16pt、间距 8pt），含主操作与次操作；`role` 可为 status / alert / region / none，支持 `compact`，操作按钮由调用方提供。

### API — `ToneEmptyState`

| 属性 | 类型 | 说明 |
|---|---|---|
| `icon` | `ToneIconName \| JSX.Element` | 40×40 盒内的 18pt 字形；替代插画 |
| `illustration` | `"empty" \| "search" \| "error" \| "inbox" \| "offline" \| "forbidden" \| "not-found" \| "rate-limited" = "empty"` | 未给 `icon` 时的 Canvas 插画 |
| `headingAs` | `"div" \| "h2" \| "h3" \| "h4"` | 为 Tone 对齐接受（NSH 渲染 `Text`） |
| `title` | `string` | 必填；15pt/600 带字距墨色 |
| `description` | `string` | 14pt 弱化色，最大 384pt，居中 |
| `action` | `JSX.Element` | 主操作（行内第一个） |
| `secondaryAction` | `JSX.Element` | 次操作（主操作之后） |
| `compact` | `boolean = false` | 内边距 16/24 替代 24/40 |
| `role` | `"status" \| "alert" \| "region" \| "none" = "status"` | 卡片无障碍角色 |
| `locale` | `Live<string \| undefined>` | 对齐属性（Tone 无内置文案） |
| `style` | `Live<ViewStyle>` | 根卡片附加样式 |
| `class` / `className` | `string` | 根附加类名 |
| `testID` | `string` | 根 id；后缀见下 |

## ToneKbd — `kbd` (快捷键)

ToneKbd — Tone UI 键盘快捷键键帽，基于 View + Text：keycap/outline/flat 三种变体、18/22/26pt 尺寸、组合键与可选分隔符、kbd 字体角色、等宽数字与分组读屏标签。

```tsx
import { ToneKbd } from "nsh-tone";

<ToneKbd label="Esc" />
<ToneKbd keys={["⌘", "K"]} />
<ToneKbd keys={["Ctrl", "Shift", "P"]} separator="+" />
<ToneKbd keys={["⌘", "⌥", "Space"]} />
<ToneKbd variant="outline" label="Enter" />
<ToneKbd variant="flat" size="sm" label="Tab" />
```

### Props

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

## ToneShortcutSheet — `shortcut-sheet` (快捷键速查表)

ToneShortcutProvider / useToneShortcut / useToneShortcutRegistry / ToneShortcutSheet — Tone UI 的键盘快捷键注册表与可搜索速查表，基于 NSH `context`、`signal`、`effect`、`keymap`、`ToneDialog`、`ToneInput` 与 `ToneKbd`（B 类组合件，目录名 "Shortcut Sheet" 快捷键速查表，registry item `patterns`）：Provider 以 NSH keymap 注册实时绑定（单键与双键和弦、Apple 上 `mod` 为 Command 其他平台为 Control、`allowInInput`、`enabled`），另有 448pt 对话框（标题 Keyboard Shortcuts / 键盘快捷键、头部关闭按钮）内含内凹搜索框（搜索图标、清除按钮）和最高 340pt 的可滚动分组列表——13pt/600 弱化色分组标题、14pt 墨色标签、右侧 22pt `ToneKbd` 键帽（和弦以本地化 `后` / `then` 连接）、空态、最后绑定的内置 `shift+?` / `mod+/` 开关、中英文案、`isMac` 键帽与无 Provider 的独立模式。

### API — `ToneShortcutProvider`、`useToneShortcut`、`useToneShortcutRegistry`、`ToneShortcutSheet`

| 属性 | 类型 | 说明 |
|---|---|---|
| `ToneShortcutProvider.children` | `JSX.Element \| JSX.Element[] \| null` | Provider 子树 |
| `ToneShortcutProvider.enableDefaultSheetShortcut` | `boolean = true` | 绑定内置 `shift+?` / `mod+/` 速查表开关 |
| `ToneShortcutProvider.isMac` | `boolean` | 覆写 Apple 快捷键键帽检测（默认 `macos` / `ios`） |
| `ToneShortcutProvider.onSheetOpenChange` | `({ open }) => void` | 内置快捷键切换或通过速查表关闭 |
| `useToneShortcut(binding)` | `ToneShortcutBinding` | `{ id: Live<string>, keys: Live<string>, label: Live<string>, group?: Live<string>, enabled?: Live<boolean>, allowInInput?: Live<boolean>, handler(event: ToneShortcutEvent) }`；挂载期间注册，Provider 外为空操作 |
| `useToneShortcutRegistry()` | `ToneShortcutRegistry` | `{ shortcuts(), sheetOpen(), setSheetOpen(open), isMac(), register(binding) }` |
| `ToneShortcutSheet.open` / `defaultOpen` | `boolean` / `boolean` | 受控可见性 / Provider 外非受控初始打开状态 |
| `onClose` | `() => void` | 关闭时调用，替代重置 Provider / 内部状态 |
| `onOpenChange` | `({ open, reason? }) => void` | 已关闭，或应用请求关闭（Escape、背景按下、关闭按钮） |
| `extraShortcuts` | `ReadonlyArray<ToneShortcutExtra>` | `{ id, keys, label, group? }` 仅列出与搜索，不绑定 |
| `locale` | `Live<string \| undefined>` | 文案区域（`zh*` 中文，否则英文）；回退到 NSH `locale()` |
| `isMac` | `boolean` | 覆写 Apple 快捷键键帽检测 |
| `size` | `"sm" \| "md" \| "lg" = "md"` | 对话框卡片尺寸 token（卡片宽度为 `width`，默认 448pt） |
| `title` / `placeholder` / `emptyLabel` / `closeLabel` | `string` | 文案覆写（默认值见上） |
| `closeOnEscape` / `closeOnBackdropPress` / `autoFocus` | `boolean = true` | 对话框关闭与初始聚焦 |
| `width` / `listMaxHeight` | `number = 448` / `340` | 卡片宽度与滚动列表最大高度（pt） |
| `class` / `className` | `string` | 对话框卡片附加类名 |
| `style` | `Live<ViewStyle>` | 主体列上合并的附加样式 |
| `testID` | `string` | 根 testID；后缀见下 |

## ToneAspectRatio — `aspect-ratio` (宽高比容器)

ToneAspectRatio — Tone UI 宽高比容器，基于 NSH View 原生 aspectRatio 与 looks/aspect-ratio.ts aspectRatioLook：全宽可收缩（minWidth 0）相对定位裁剪框、ratio 默认 16/9（非法值安全回退 16/9）、rounded 圆角梯度（none/sm/md/lg/xl 走主题 radii）、overflow hidden 裁剪与绝对子项锚定、style 最后合并（可覆盖比例/边框/背景/内边距）、aspectRatioFitStyle 媒体填充辅助、ToneThemeScope 半径轴响应。

```tsx
import { Text, View } from "nsh";
import { ToneAspectRatio } from "nsh-tone";

<ToneAspectRatio
  ratio={16 / 9}
  rounded="lg"
  style={{ borderWidth: 1, borderColor: String(token("tone-border")) }}
>
  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
    <Text>16 : 9</Text>
  </View>
</ToneAspectRatio>
```

### API

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `ratio` | `Live<number \| undefined>` | `16 / 9` | 宽 ÷ 高（如 `16 / 9`、`4 / 3`、`1`、`21 / 9`）；有限且大于 0 才生效，否则回退 `16 / 9`；传响应式 getter 可动态切换（如 `ratio={ratio()}`） |
| `rounded` | `Live<"none" \| "sm" \| "md" \| "lg" \| "xl" \| undefined>` | `"none"` | 圆角梯度，映射主题 `radii`：sm 6、md 10、lg 16、xl 22（默认主题）；`none` 不设圆角 |
| `fit` | `Live<"cover" \| "contain" \| undefined>` | — | Tone API 兼容保留；NSH 没有 CSS 后代选择器，不会自动改写子元素样式。请把 `aspectRatioFitStyle(fit)` 传给直接子级 `Image`/`Video` 的 `style`（见下） |
| `children` | `JSX.Element` | — | 画框内容；普通流式子项可用 `flex: 1` 铺满，绝对定位子项以画框为包含块并被裁剪 |
| `class` / `className` | `string` | — | 追加到根 View 的类名（`class` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到 look 之上：可加边框/背景/外边距/宽度，也可覆盖 `aspectRatio`、`borderRadius`、`padding` |
| `testID` | `string` | — | 根 View 测试 ID |
| `accessibilityLabel` | `string \| null` | — | 根 View 无障碍标签 |

## ToneDynamicPill — `dynamic-pill` (灵动状态胶囊)

ToneDynamicPill —— Tone UI 的灵动岛式形变状态胶囊，适配到 NSH View（`nsh/base` 的 `View`、`Button`、`nsh` Overlay、`signal`）：浮动纸面胶囊（9999 圆角、1pt `tone-border` / 深色 `tone-border-strong`、popover 阴影）内含 20pt 状态图标（加载时 14pt 强调色旋转器、成功/错误时 18pt `success-soft`/`danger-soft` 徽章配 `check`/`circle-alert`、空闲时 8pt muted 圆点或自定义图标）、13pt/500 标题字距标签、行内详情与等宽百分比、2pt 细线进度条（强调 / 成功 / 危险）、可选 `1/N` 队列翻页（20pt 上/下）与尾随动作；可展开时形变为 360pt `xl` 圆角卡片，露出 16/12/14pt 详情面板（详情 + 等宽百分比、2pt 进度条、展开内容与高亮当前行的任务队列列表）；Esc 收起；进退 `opacity 0 / scale 0.94 / translateY ∓6pt`（gentle 弹簧进、110ms 退出），进度 scaleX 220ms，减弱 120ms，瞬时光效直接切换；`position="top" | "bottom"` 经 `Overlay` 锚定（z 70、14/16pt 安全区），`autoDismissMs` 在收起、未悬停的空闲/成功胶囊上倒计时关闭。

### API —— `ToneDynamicPill`

| 属性 | 类型 | 说明 |
|---|---|---|
| `status` | `"idle" \| "loading" \| "success" \| "error"` | 运行状态，反映在前置图标与进度颜色 |
| `label` | `string` | 胶囊主标签 |
| `detail` | `string` | 可选次要元数据；设置后允许展开 |
| `icon` | `JSX.Element` | 可选 `idle` 状态自定义图标（替代圆点） |
| `queue` | `ReadonlyArray<ToneDynamicPillQueueItem>` | 多任务队列（`{ id, status, label, detail?, progress?, expandedContent?, action? }`）：显示翻页、以当前项覆盖内容、展开时列出任务 |
| `activeQueueId` | `string` | 受控当前队列项 id（缺失 → 首项） |
| `onActiveQueueChange` | `(id: string) => void` | 当前队列项变化时调用 |
| `progress` | `number` | 0–100 进度：2pt 细线 + 等宽百分比；允许展开 |
| `autoDismissMs` | `number` | 收起、未悬停的成功/空闲胶囊自动关闭倒计时 |
| `onDismiss` | `() => void` | 倒计时触发时调用 |
| `expanded` | `boolean` | 受控展开状态 |
| `defaultExpanded` | `boolean = false` | 非受控初始展开状态 |
| `onExpandedChange` | `(expanded: boolean) => void` | 展开/收起回调（切换或 Esc） |
| `expandedContent` | `JSX.Element \| string` | 展开时露出的详情内容 |
| `action` | `JSX.Element` | 胶囊内尾随动作 |
| `position` | `"top" \| "bottom" \| "inline" = "inline"` | 流内或经 `Overlay` 视口锚定 |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的胶囊附加样式 |

## ToneStreamMarkdown — `stream-markdown` (流式 Markdown)

ToneStreamMarkdown —— Tone UI 的流式 AI 回复 Markdown 适配到 NSH：由 `TextView`（nsh/base）增量解析 CommonMark + GitHub Markdown（表格、任务列表、脚注、提示块、公式），以 `options.streaming` 在回复到达时修复末尾未闭合语法，并用呼吸的内联光标（`block` 0.5 × 1.05em 竖条或 `circle` 圆点，4pt 左距，−0.15em 基线偏移）跟随文本末尾；`size` 为 `sm`（14pt / 1.75 行高）或 `base`（15pt），中文 1.82 行高与 0.012em 字距；在 `.tone-prose` 排版之上叠加 Tone Streamdown 样式——accent-ink 500 下划线链接、0.86em 带边框 subtle 行内代码、surface 表格（16pt 圆角、`tone-border` 外框、subtle 表头行、13pt/600 secondary 表头、14pt 单元格、12×8 内边距）、2pt `tone-border-strong` 引用竖线与 14pt 起始内边距、16pt 分隔线边距；围栏代码块经 `ToneCodeBlock` 渲染（语言标签、复制 + 换行控件、`codeBlockMaxHeight` 默认 360、`lineNumbers` 默认关闭）；`citations` 注册 Markdown 扩展把代码之外的 `[n]` / `[^n]` 标记变成 20pt 带边框 subtle 芯片（13pt/600 secondary，role="button"，本地化 "Source n: title" 标签），点击调用 `onSelectCitation`（无对应来源的标记保持原样字面文本）。

### API —— `ToneStreamMarkdown`

| 属性 | 类型 | 说明 |
|---|---|---|
| `children` | `string` | Markdown 内容（主槽位） |
| `content` | `string` | 内容别名；同时提供时 `children` 优先 |
| `mode` | `"streaming" \| "static" = "streaming"` | 流式模式修复末尾未闭合语法；静态按原样解析 |
| `isAnimating` | `boolean = false` | 回复仍在到达；为真时显示 `caret` |
| `caret` | `"block" \| "circle" \| boolean` | 动画期间的光标形状（`true` → block） |
| `parseIncompleteMarkdown` | `boolean = true` | 流式模式下修复未闭合语法 |
| `controls` | `boolean = true` | 显示代码块复制与换行控件 |
| `codeBlockMaxHeight` | `number = 360` | 代码块滚动体最大高度 |
| `tableMaxHeight` | `number = 280` | 为对齐而接受；表格随内容增长 |
| `lineNumbers` | `boolean = false` | 在代码块中显示行号 |
| `size` | `"sm" \| "base" = "sm"` | 14pt 聊天/侧栏尺度或 15pt 长文尺度 |
| `citations` | `ToneStreamCitation[]` | 行内引用来源（`id`、`index`、`title`、`domain`、`url?`、`excerpt`、`confidence?`、`publishedAt?`） |
| `onSelectCitation` | `(source: ToneStreamCitation) => void` | 点击引用芯片时调用 |
| `locale` | `string` | 文案/语言区域（`en` / `zh*`）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根的附加 class |
| `testID` | `string` | 根测试 ID；子节点后缀 `-caret`、`-citation-<index>` |
| `style` | `ViewStyle` | 最后合并的根样式 |
| `selectable` | `boolean = true` | 文本可选择复制 |
| `links` | `"report" \| "open" = "report"` | 链接按下行为 |
| `onLinkPress` | `(event: { url }) => void` | 链接按下回调 |
| `options` | `MarkdownOptions` | 额外 TextView Markdown 选项；`streaming` 默认取模式解析结果 |

## ToneFluidTray — `fluid-tray` (流体多级托盘)

ToneFluidTray —— Tone UI 的家族式单表面高度形变托盘，适配到 NSH View（`nsh/base` 的 `View`、`Button` 与 `Dialog`，`signal` + `createAnimatedValue`）：同一表面在多级视图（`viewKey`）间形变，新场景自 +14pt（返回与 RTL 时镜像）横滑并以 180ms 淡入，旧场景滑向 −12pt 并以 120ms 退出；`placement="inline"` 为实底卡片纸面（`card` 底、1pt tone-border、22pt 连续圆角、`shadowLg`），自 translateY 6pt / scale 0.98 以流体弹簧进入；`placement="bottom"`（默认）与 `"center"` 以模态 `Dialog` 浮于 `tone-scrim` 之上，使用浮动玻璃纸面（`popover` 底、1pt `tone-border` / 深色 `tone-border-strong`、popover 阴影）或实底卡片纸面，底部距安全区 16pt 或居中，最大宽 420；可关闭的底部托盘带 36×4pt 拖拽把手，向下拖动超过 90pt 或 400pt/s 即关闭；头部含 28pt 返回按钮、15pt/600 标题（−0.015em 字距）、14pt muted 副标题与 28pt 幽灵关闭按钮；文案 zh/en 本地化。

### API —— `ToneFluidTray`

| 属性 | 类型 | 说明 |
|---|---|---|
| `open` | `boolean` | 受控可见性；省略则内部维护 |
| `defaultOpen` | `boolean = false` | `open` 未设置时的初始可见性 |
| `onOpenChange` | `(open: boolean) => void` | 关闭回调（关闭按钮、Escape、背景、滑动） |
| `viewKey` | `string` | 当前视图标识；变化时横滑内容并形变高度 |
| `title` | `string \| JSX.Element` | 头部标题；字符串同时作为对话框名称 |
| `subtitle` | `string \| JSX.Element` | 头部副标题 |
| `onBack` | `() => void` | 显示返回按钮；按压使下一次视图过渡反向 |
| `backLabel` | `string` | 返回按钮无障碍标签（默认 `Back` / `返回`） |
| `surface` | `"glass" \| "solid" = "glass"` | 浮动玻璃纸面或实底卡片纸面（inline 恒为实底） |
| `placement` | `"bottom" \| "center" \| "inline" = "bottom"` | 底部浮动托盘、居中浮动托盘或流内 inline 卡片 |
| `maxWidth` | `number = 420` | 浮动托盘最大宽度（pt） |
| `showClose` | `boolean` | 关闭按钮可见性（默认：浮动且可关闭） |
| `closeOnBackdrop` | `boolean = true` | 背景按压关闭浮动托盘 |
| `dismissible` | `boolean = true` | 允许 Escape / 背景 / 关闭 / 滑动关闭（需 `onOpenChange`） |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `class` / `className` | `string` | 表面纸面的额外类 |
| `contentClass` / `contentClassName` | `string` | 内边距内容包裹的额外类 |
| `testID` | `string` | 根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并到面板包裹的附加样式 |
| `children` | `JSX.Element \| JSX.Element[] \| string` | 当前视图内容 |

## ToneCarousel — `carousel` (轮播画廊)

ToneCarousel — Tone UI 轮播画廊，基于 nsh/base Carousel 全家族 + looks/carousel.ts：声明式 slides、subtle/surface/plain 幻灯片框、raised 圆形箭头（28/32pt）、点状分页与滑动墨色药丸指示器、水平/垂直、looping、受控 index、onChange/onIndexChange、原生滑动/滚轮/键盘、autoPlay（悬停/聚焦/拖动暂停）。

```tsx
import { signal } from "nsh";
import { ToneCarousel, type ToneCarouselSlide } from "nsh-tone";

const current = signal(0);
const slides: ToneCarouselSlide[] = [
  { id: "design", label: "Design tokens", content: <Text>362 classified tokens</Text> },
  { id: "theme", label: "Theme pipeline", content: <Text>Light and dark canvases</Text> },
  { id: "gallery", label: "Gallery shell", content: <Text>Native NSH components</Text> },
];

<ToneCarousel
  accessibilityLabel="Tone features"
  slides={slides}
  index={current()}
  onChange={({ index }) => current.set(index)}
  looping
  height={180}
/>

<ToneCarousel
  slides={slides}
  orientation="vertical"
  height={150}
  pagination={false}
/>

<ToneCarousel slides={slides} autoPlay autoPlayInterval={4000} looping controls={false} />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `slides` | `ReadonlyArray<ToneCarouselSlide>` | 必填 | 按顺序的幻灯片 |
| `index` / `defaultIndex` | `number` | — / `0` | 受控当前页 / 非受控初始页（0 起） |
| `onChange` | `(event: { index: number }) => void` | — | 用户切换页面 |
| `onIndexChange` | `(index: number) => void` | — | Tone 风格回调，两者都调用 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 滚动方向与方向键轴（创建时固定） |
| `looping` | `boolean` | `false` | 首尾循环（创建时固定） |
| `height` | `number` | `180` | 视口高度（pt） |
| `slideVariant` | `Live<"subtle" \| "surface" \| "plain">` | `"subtle"` | 幻灯片框外观 |
| `controls` | `boolean` | `true` | 显示上一张/下一张箭头 |
| `pagination` | `boolean` | `true` | 显示分页点 |
| `autoPlay` | `boolean` | `false` | 自动前进（循环回卷） |
| `autoPlayInterval` | `number` | `4000` | 自动播放间隔 ms（≥300） |
| `accessibilityLabel` | `string \| null` | — | 轮播 region 读屏名 |
| `previousLabel` / `nextLabel` | `string` | `"Previous slide"` / `"Next slide"` | 箭头读屏名 |
| `paginationLabel` | `string` | `"Choose a slide"` | 分页组读屏名 |
| `testID` | `string` | — | 根标识；`-content`、`-prev`、`-next`、`-dots`、`-slide-<i>`、`-slide-<i>-frame`、`-dot-<id | i>`、`-dot-<id>-frame`（幻灯片框） |
| `style` / `slideStyle` / `class` | 样式 / 类名 | — | 根追加样式 / 幻灯片框追加样式 / 根类名 |
| `onDragStart` / `onDragEnd` / `onFocus` / `onBlur` | `() => void` | — | 透传基座轮播事件（自动播放据此暂停） |

## ToneLightbox — `lightbox` (媒体灯箱)

ToneLightbox — Tone UI 的全屏常暗图片查看器在 NSH 上的实现（bucket B：base Dialog + Image）：92% 深色遮罩、玻璃头部（计数/标题/说明 + 关闭钮）、居中舞台与圆形上一张/下一张、计算适配图片盒（宽 90% / 高 72%）、16pt 圆角与大阴影、加载环与错误 alert 卡片、浮动玻璃控制胶囊（上/下张、缩小、重置 1:1/百分比、放大、旋转 90°、下载）、缩略图 tab 轨、0.5–4× 缩放、滚轮/捏合/拖拽手势、键盘快捷键、中英文案；全部使用深色方案 Tone token，不受应用深浅色影响。

```tsx
import { signal } from "nsh";
import { ToneLightbox, type ToneLightboxItem } from "nsh-tone";
import photo1 from "./photo-1.png";
import photo2 from "./photo-2.png";

const ITEMS: ToneLightboxItem[] = [
  { src: photo1, title: "Mountain lake", caption: "Dawn over the ridge", alt: "Mountain lake at dawn" },
  { src: photo2, title: "Forest path", caption: "Light through the pines", alt: "Forest path" },
];

function Viewer() {
  const open = signal(false);
  const index = signal(0);
  return (
    <ToneLightbox
      open={open()}
      onClose={() => open.set(false)}
      items={ITEMS}
      index={index()}
      onIndexChange={(next) => index.set(next)}
    />
  );
}
```

### API — ToneLightbox

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控可见性；没有可渲染项（`items` 为空）时关闭 |
| `onClose` | `() => void` | — | 关闭请求：关闭钮、空白舞台按压、向下拖拽、Escape/返回或 base Dialog 关闭变化 |
| `items` | `ReadonlyArray<ToneLightboxItem>` | — | 幻灯片列表；`src` 接受 URL、`asset:/…` 路径或导入的 `ImageAsset` |
| `index` | `number` | — | 受控当前索引（夹取到项范围） |
| `defaultIndex` | `number` | `0` | 非受控初始索引 |
| `onIndexChange` | `(index: number) => void` | — | 每次导航变化时以新索引调用 |
| `loop` | `boolean` | `true` | 首尾循环；`false` 时隐藏/禁用边缘导航 |
| `showThumbnails` | `boolean` | `true` | 多项时显示缩略图 tab 轨 |
| `allowDownload` | `boolean` | `true` | 在控制胶囊中显示下载钮 |
| `onDownload` | `(item: ToneLightboxItem, index: number) => void` | — | 自定义下载；未提供时用 `openUrl` 打开 http/https 的 `downloadUrl ?? src` |
| `closeOnBackdropClick` | `boolean` | `true` | 空白舞台按压或向下拖拽关闭；`false` 时仅关闭钮/Escape 可关 |
| `locale` | `Live<string \| undefined>` | `"en"` | 默认文案与读屏名称语言（`zh*` → 中文） |
| `accessibilityLabel` | `string \| null` | — | NSH 扩展：覆盖对话框读屏名称（默认标题 → alt → `Image lightbox` / `图片预览`） |
| `style` | `Live<ViewStyle \| undefined>` | — | NSH 扩展：合并到全屏根节点样式 |
| `class` / `className` | `string` | — | 根节点类名（`className` 优先） |
| `testID` | `string` | — | 对话框测试 ID；派生 `-root`、`-header`、`-counter`、`-title`、`-caption`、`-close`、`-stage`、`-prev`/`-next`、`-frame`、`-image`、`-loading`/`-loading-ring`、`-error`、`-footer`、`-toolbar`、`-toolbar-prev`/`-toolbar-next`、`-zoom-out`/`-zoom-reset`/`-zoom-in`、`-rotate`、`-download`、`-thumbs`、`-thumb-${index}` |

## ToneSparkline — `sparkline` (迷你趋势线)

ToneSparkline —— Tone UI 的行内迷你趋势线适配到 NSH：NSH `Canvas` 绘制可选虚线参考线、18%→0 面积渐变 / 1.6pt 单调曲线（或 1.25pt 圆角柱、非末柱使用弱化色且悬停时其余柱 40% 变暗）、带 1.2pt `surface` 描边的 2.4pt 末点圆点，以及交互虚线十字准线与 2.8pt 标记点；原生叠加层提供玻璃浮层提示（标签 + 半粗等宽数值）与礼貌实时区域；支持 area/line/bars 形态、`colorVar`、`showEndDot`、`referenceValue`、`labels` + `valueFormatter`、`responsive`/`w-full` 自适应宽度、指针悬停与 Arrow/Home/End/Escape 键盘步进。

### API —— `ToneSparkline`

| Prop | 类型 | 说明 |
|---|---|---|
| `data` | `number[]` | 数值序列；非有限值跳过 |
| `width` | `number = 84` | 基础宽度（自适应模式跟随宿主） |
| `height` | `number = 28` | 高度（pt） |
| `colorVar` | `string` | 序列色（token、`var(--token)` 或字面色）；默认 `tone-chart-1` |
| `variant` | `"area" \| "line" \| "bars"` | 默认 `"area"` |
| `showEndDot` | `boolean = true` | line/area 末点圆点（单点恒显示） |
| `interactive` | `boolean = false` | 悬停/键盘十字准线、标记点、提示与实时读数 |
| `labels` | `string[]` | 按索引与 `data` 配对的标签，用于提示/读数 |
| `valueFormatter` | `(v:number)=>string` | 提示/读数数值格式；默认 `defaultChartValueFormatter` |
| `referenceValue` | `number` | 虚线参考线（同时参与值域） |
| `animate` | `boolean = true` | 为与 Tone 对齐而接受；NSH 渲染为静态 |
| `responsive` | `boolean = false` | 跟随测量宿主宽度（`className` 含 `w-full` 亦开启） |
| `ariaLabel` | `string = "Trend sparkline"` | 命中层的无障碍名称 |
| `testID` | `string` | 前缀；子元素使用 `-canvas`、`-hit`、`-live`、`-live-text`、`-tip`、`-tip-label`、`-tip-value` |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneDensityToggle — `density-toggle` (密度切换)

ToneDensityToggle — Tone UI 紧凑 / 标准 / 舒展密度切换器，基于 ToneToggleGroup（ToggleGroup + ToneToggle ghost 轨道）与主题密度类型：受控 density + onChange、showSpacious 默认、旧版 comfortable 锁存（显示为 default，选择 default 时回传 comfortable）、sm/md 尺寸、禁用、中英标签、界面密度组名、实时响应选项/语言、深色 token，可搭配 ToneThemeScope density 或 ToneThemeController.setDensity。

```tsx
import { signal } from "nsh";
import { ToneDensityToggle, ToneThemeScope, type ToneDensity } from "nsh-tone";

function DensitySection(props: { children: JSX.Element }) {
  const density = signal<ToneDensity>("default");
  return (
    <ToneThemeScope density={density()}>
      <ToneDensityToggle density={density()} onChange={(d) => density.set(d)} />
      {props.children}
    </ToneThemeScope>
  );
}
```

### API

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `density` | `Live<T>` | — | 当前密度档位（受控）：`compact`、`default` 或 `spacious`；旧版 `comfortable` 渲染为 `default` 并锁存旧版模式 |
| `onChange` | `(density: T) => void` | — | 按下不同选项时以新值回调；旧版模式下选择 `default` 回传 `comfortable`。按下已激活选项不触发 |
| `showSpacious` | `Live<boolean \| undefined>` | 非旧版时 true | 是否包含 `spacious`；为 `false` 时选项顺序为 `Default`、`Compact`（与 Tone 一致）。默认 `!legacy` |
| `size` | `Live<"sm" \| "md" \| undefined>` | `"sm"` | 控件尺寸：`sm`（触控 32pt / 指针 28pt）或 `md`（触控 36pt / 指针 32pt） |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用所有选项；按压抛出 `ERR_NSH_TEST_DISABLED` 且不触发 `onChange` |
| `ariaLabel` | `string \| null` | 本地化 | 组读屏名称覆盖；默认 `Interface density`（英文）/ `界面密度`（中文） |
| `accessibilityLabel` | `string \| null` | — | `ariaLabel` 别名（NSH） |
| `locale` | `Live<string \| undefined>` | `"en"` | `zh*`（含 `zh-tw`）使用中文标签（`紧凑` / `标准` / `舒展`）与组名；其余为英文 |
| `class` / `className` | `string` | — | 追加到开关组轨道的类名（`className` 优先） |
| `testID` | `string` | — | 根 testID；选项默认为 `${testID}-item-${value}`（如 `-item-default`） |

## ToneBreadcrumb — `breadcrumb` (面包屑)

ToneBreadcrumb — Tone UI 的路径导航（bucket B：View + Link/Button）：role="navigation" 地标、13/14pt 换行路径、13pt 细线 chevron（RTL 镜像）、安全 href 过滤（sanitizeBreadcrumbHref）、base Link / Button / 静态文本 / 当前页 aria-current、4/2pt 悬停按压焦点环交互、图标 75% 强度、45% 禁用、maxItems≥3 折叠中间项为 24pt 省略号 + ToneDropdownMenu 菜单（onNavigate / onClick / openUrl）；全部颜色来自 tone-* token。

```tsx
import { ToneBreadcrumb } from "nsh-tone";

function Trail() {
  return (
    <ToneBreadcrumb
      items={[
        { label: "Workspace", href: "#workspace", icon: "folder" },
        { label: "Components", href: "/components", onClick: () => {} },
        { label: "Guides" },
        { label: "Button" },
      ]}
    />
  );
}
```

### API — ToneBreadcrumb

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneBreadcrumbItem>` | — | 从根到当前页的路径条目（传函数时响应式更新） |
| `maxItems` | `number` | — | 当 ≥3 且 `items.length > maxItems` 时把中间项折叠进省略号菜单：首项 + 省略号 + 最后 `maxItems − 2` 项 |
| `separator` | `JSX.Element` | 13pt `chevron-right` | 自定义分隔节点（替换默认 chevron） |
| `size` | `"sm" \| "md"` | `"sm"` | 13pt（行高 18）/ 14pt（行高 20）；分隔符仍 13pt |
| `onNavigate` | `(href: string, item: ToneBreadcrumbItem) => void` | — | 折叠菜单中带安全 `href` 的隐藏项被选中时调用（避免外部打开） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 内置文案与方向：`zh*` → `面包屑导航` / `更多路径`；RTL 基础语言（ar、he、fa、ur 等）镜像 chevron |
| `ariaLabel` | `string` | `Breadcrumb` / `面包屑导航` | 导航地标读屏名覆盖（优先） |
| `accessibilityLabel` | `string \| null` | — | NSH 别名（`ariaLabel` 未设时生效） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根地标样式之上 |
| `class` / `className` | `string` | — | 根地标附加类名 |
| `testID` | `string` | — | 根为 `testID`；条目 `${testID}-item-${index}`、当前页 `-current`、交互条目 `-link-${index}`、静态条目 `-text-${index}`、标签 `-label-${index}`、分隔符 `-separator-${index}` / `-separator-ellipsis`、省略号 `-ellipsis`、菜单 `-menu`（行 `-menu-crumb-${n}`） |

## ToneCommandDialog — `command-dialog` (命令面板)

ToneCommandDialog — Tone UI 命令面板，基于 nsh/base Command + Dialog + looks/command-dialog.ts：512pt 浮动纸面卡片（22pt 圆角）、搜索头（图标/过滤输入/清除/ESC 关闭）、288pt 上限的分组命令列表（图标、快捷键、提示、勾选、禁用）、空态与「Move/Run + 计数」页脚，原生过滤、方向键/Return/Escape 键盘导航与受控/非受控开合。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneCommandDialog, type ToneCommandItem } from "nsh-tone";

const open = signal(false);
const items = (): ToneCommandItem[] => [
  { id: "go-inbox", label: "Go to Inbox", icon: "folder", shortcut: "⌘1", keywords: ["mail"], group: "Go to", onSelect: () => openInbox() },
  { id: "go-drafts", label: "Go to Drafts", icon: "file-text", shortcut: "⌘2", group: "Go to", onSelect: () => openDrafts() },
  { id: "new-message", label: "New Message", icon: "plus", shortcut: "⌘N", keywords: ["compose", "write"], group: "Commands", onSelect: () => compose() },
  { id: "star", label: "Star Conversation", icon: "heart", shortcut: "⌘⇧L", checked: true, group: "Commands", onSelect: () => star() },
  { id: "export", label: "Export Mailbox", icon: "download", disabled: true, group: "Commands" },
  { id: "theme-dark", label: "Dark Appearance", icon: "sun-moon", hint: "Theme", keywords: ["night"], group: "Commands", onSelect: () => setDark() },
];

<ToneButton label="Search commands" icon="search" onPress={() => open.set(true)} />
<ToneCommandDialog
  open={open()}
  items={items()}
  placeholder="Search commands…"
  onSelect={(item) => console.log("ran", item.id)}
  onQueryChange={(q) => console.log("query", q)}
  onOpenChange={(e) => {
    open.set(e.open);
    if (!e.open) console.log(e.reason);
  }}
/>;

// 非受控、固定 440pt 宽、禁止遮罩关闭
<ToneCommandDialog
  defaultOpen
  width={440}
  closeOnBackdropPress={false}
  items={items()}
  onCancel={() => console.log("dismissed")}
/>;
```

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneCommandItem>` | — | 命令列表（按顺序）：`id`、`label`、可选 `group`/`icon`/`hint`/`keywords`/`shortcut`/`disabled`/`checked`/`onSelect`。 |
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（初始 `defaultOpen`）。 |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开。 |
| `onSelect` | `(item: ToneCommandItem) => void` | — | 任意命令被选择（在其自身 `onSelect` 之后）。 |
| `onOpenChange` | `(e: { open: boolean; reason: DialogChangeReason \| "select" }) => void` | — | 关闭请求与原因（`select`、`cancel`、`backdropPress` 等）；受控时同步 `open`。 |
| `onCancel` | `() => void` | — | 用户未选择而尝试关闭（空查询 Escape、ESC 按钮、遮罩）。 |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 退场后移除。 |
| `onQueryChange` | `(query: string) => void` | — | 查询变化（输入、Escape 清空、清除按钮）。 |
| `placeholder` | `string` | `"Search commands…"` | 搜索框占位符。 |
| `accessibilityLabel` | `string` | `"Command palette"` | 面板与列表读屏名称；未设时面板为 `"Command palette"`、列表为 `"Commands"`。 |
| `searchAccessibilityLabel` | `string` | 同 `accessibilityLabel` | 搜索框读屏名称。 |
| `closeLabel` | `string` | `"Close command palette"` | 头部 ESC 按钮读屏名称。 |
| `emptyLabel` | `string` | `"No matching commands"` | 无匹配时的空态文案。 |
| `width` | `number` | `512` | 卡片宽度（pt，最大受遮罩 92% 限制）。 |
| `closeOnBackdropPress` | `boolean` | `true` | 点击遮罩关闭。 |
| `autoFocus` | `boolean` | `true` | 打开时搜索框自动聚焦。 |
| `testID` | `string` | — | 根标识；卡片 `${testID}-card`、命令 `${testID}-command`、清除 `${testID}-clear`、关闭 `${testID}-close`、页脚 `${testID}-footer`。 |
| `style` | `Live<ViewStyle>` | — | 追加到卡片样式（`commandDialogLook` 之上）。 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim` 遮罩。 |
| `class` | `string` | — | 卡片类名。 |

## ToneModelSwitcher — `model-switcher` (模型切换器)

ToneModelSwitcher — Tone UI 的可搜索分组模型选择器（bucket B：Menu/Select，基于 `nsh/base` Button/Input/Popover 与 ToneBadge/ToneIcon/ToneSlider/ToneSwitch/ToneSheet）：secondary 触发器（标签、neutral 徽章、旋转 chevron）；288pt 浮层或 <768pt 时 `mobileSheet` 底部面板；sm 搜索框与清空按钮；240pt 滚动列表（按 provider/分组、10pt 圆角选项行、描述、等宽上下文窗口、选中 check）；温度（0–2，默认 0.7）与深度思考开关；基于聚焦的 Down/Up/Home/End/Enter/Escape 键盘导航；中英文案、空列表/无匹配状态与深色 token。

```tsx
import { signal } from "nsh";
import { ToneModelSwitcher, type ToneModelOption, type ToneModelParams } from "nsh-tone";

const MODELS: ToneModelOption[] = [
  { value: "claude-opus-5-6", label: "Claude Opus 5.6", provider: "Anthropic", description: "Deep reasoning", contextWindow: "200K", badge: "New" },
  { value: "gpt-5-mini", label: "GPT-5 mini", provider: "OpenAI", contextWindow: "64K", disabled: true },
  { value: "gemini-3-pro", label: "Gemini 3 Pro", group: "Google", contextWindow: "1M" },
];

function Picker() {
  const model = signal("claude-opus-5-6");
  const params = signal<ToneModelParams>({ temperature: 0.7, reasoning: true });
  return (
    <ToneModelSwitcher
      models={MODELS}
      value={model()}
      onValueChange={model.set}
      params={params()}
      onParamsChange={params.set}
    />
  );
}
```

### API — ToneModelSwitcher

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `models` | `ReadonlyArray<ToneModelOption>` | 必填 | 按展示顺序排列的模型 |
| `value` | `string` | 必填 | 当前模型值（受控） |
| `onValueChange` | `(value: string) => void` | 必填 | 选中启用模型后的回调 |
| `params` | `ToneModelParams` | — | 参数区的当前温度/深度思考值 |
| `onParamsChange` | `(next: ToneModelParams) => void` | — | 滑块/开关回调；默认显示参数区 |
| `showParams` | `boolean` | `Boolean(onParamsChange)` | 强制显示/隐藏参数区 |
| `searchable` | `boolean` | `models.length > 5` | 强制显示/隐藏搜索框 |
| `open` | `boolean` | — | 受控面板可见性；禁用时强制关闭 |
| `defaultOpen` | `boolean` | `false` | 非受控时初始打开 |
| `onOpenChange` | `(open: boolean) => void` | — | 面板打开或关闭 |
| `disabled` | `boolean` | `false` | 触发器 45% 透明、拒绝按压并强制关闭 |
| `mobileSheet` | `boolean` | `false` | <768pt 时改用底部 ToneSheet |
| `placeholder` | `string` | — | 无匹配模型时的触发标签（回退到 `value`） |
| `emptyMessage` | `string` | 本地化 | 覆盖空列表/无匹配文案 |
| `size` | `"sm" \| "md"` | `"md"` | 触发器按钮尺寸 |
| `side` | `"top" \| "bottom"` | `"bottom"` | 浮层首选方向（空间不足时翻转） |
| `ariaLabel` | `string` | 本地化 | 触发器、抽屉标题与列表的无障碍名称 |
| `accessibilityLabel` | `string \| null` | — | `ariaLabel` 的 NSH 别名 |
| `locale` | `string \| (() => string)` | NSH `locale()` | `zh*` 前缀 → 中文文案 |
| `className` / `class` | `string` | — | 触发器附加类 |
| `contentClassName` | `string` | — | 浮层或抽屉面板附加类 |
| `style` | `ViewStyle` | — | 合并到 secondary 按钮布局的触发器样式 |
| `testID` | `string` | — | 触发器/部件前缀；后缀见下 |

## ToneProse — `prose` (排版正文)

ToneProse — Tone UI 长文排版与 AI 回复容器，基于 NSH nsh/base TextView 与 looks/prose.ts proseLook：Tone 的 65ch 阅读宽度（中文 40ic）、1.75 行高（中文 1.82）与字号/字距阶梯、H1–H6 标题、段落与强调/斜体/删除线/下划线/高亮、行内 code、kbd、引用与告警、列表与任务列表、代码块、表格、分割线与脚注，sm/base/lg 字号与可选 measure。

```tsx
import { ToneProse } from "nsh-tone";

const notes = `# Release notes

Ship faster with **Tone UI**. Read the [migration guide](https://tone.example).

> [!NOTE]
> Alerts stay tinted in both schemes.

- [x] Streaming replies
- [ ] Your own syntax`;

<ToneProse markdown={notes} size="base" lang="zh" onLinkPress={({ url }) => open(url)} />;

<ToneProse
  html={shippingHtml}
  measure={false}
  as="article"
  accessibilityLabel="Shipping notes"
/>;
```

### Props 速查

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `markdown` / `html` / `document` | `string` / `string` / `TextViewDocument` | — | 内容源，按顺序取首个非空 |
| `size` | `"sm" \| "base" \| "lg"` | `"base"` | 正文字号 14 / 15 / 17（随 token 缩放） |
| `measure` | `boolean` | `true` | 65ch（中文 40ic）阅读宽度 |
| `lang` / `locale` | `string` | — | `zh*` 启用中文行高、字距、宽度与标题字距 |
| `as` | `"div" \| "article" \| "section" \| "main"` | `"div"` | 映射无障碍角色 `group` / `region` |
| `selectable`、`links`、`onLinkPress`、`options`、`extensions`、`searchMatches`、`currentSearchMatch`、`streamingCaret`、`codeBlockActions`、`onCodeBlockAction`、`render*`、`on*` | TextView 同名属性 | — | 原样透传（链接、任务、选择、流式、脚注、代码块动作等） |
| `class` / `className` / `style` / `testID` / `accessibilityLabel` | — | — | 根样式与测试/无障碍定位（`style` 最后合并） |

## ToneMark — `mark` (品牌标识)

ToneMark + ToneSealDot — Tone UI 品牌屋徽标（Monolith T / 分体丁字），基于 NSH Canvas 路径（Path2D + roundRect 填充）与 looks/mark.ts markLook / sealDotLook：surface（墨色 T + accent 角帽）与 mono（反相 squircle 容器）双变体、默认 28pt 且 size/style 实时响应、无标题装饰或 image 角色标题；ToneSealDot 七种语义状态色（danger 别名 destructive）、sm 6 / md 8 / lg 10（或数值）、减少动效时关闭 ping 脉冲、2pt 表面镂空环 box-shadow、独立状态标签 role status。

```tsx
import { View } from "nsh";
import { ToneMark, ToneSealDot } from "nsh-tone";

function BrandBar() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <ToneMark variant="surface" size={28} />
      <ToneMark variant="mono" size={36} title="Tone" />
      <ToneSealDot tone="success" size="md" pulse label="System healthy" />
      <ToneSealDot tone="destructive" size="lg" ring />
    </View>
  );
}
```

### API — ToneMark

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `Live<"surface" \| "mono" \| undefined>` | `"surface"` | `surface` 直接在纸面绘制墨色 T 体加分离的 accent 角帽；`mono` 绘制反相 squircle 容器（`tone-primary`），T 体与角帽为 `tone-ink-on-primary` |
| `size` | `Live<number \| undefined>` | `28` | 方形边长（pt，对应 Tone 默认 `h-7 w-7`）；非正数/非有限数回退 28 |
| `title` | `string \| null` | — | 徽标独立出现、旁边无品牌文字时的无障碍标签；暴露 `role="image"` 与该标签。不传则为装饰（无角色、空名称） |
| `accessibilityLabel` | `string \| null` | — | `title` 别名 |
| `class` / `className` | `string` | — | 根 Canvas 类名（`mark.tsx` 中 `className` 优先；Tone 的 `className` 映射到这里） |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到根 Canvas：可覆盖宽高（绘制按实际 Canvas 尺寸缩放并在短边居中） |
| `testID` | `string` | — | 根 Canvas testID |

### API — ToneSealDot

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `tone` | `Live<ToneSealDotTone \| undefined>` | `"accent"` | 语义状态色：`neutral`、`accent`、`info`、`success`、`warning`、`destructive`、`danger`（`destructive` 别名）或 `ai` |
| `size` | `Live<ToneSealDotSize \| number \| undefined>` | `"sm"` | `sm` 6、`md` 8、`lg` 10，或正数直径（圆角 = 直径 ÷ 2） |
| `pulse` | `Live<boolean \| undefined>` | `false` | 圆点后的实时状态脉冲环：同尺寸绝对定位副本、55% 透明、`animate-ping`；`reduceMotion()` 时关闭（display none） |
| `ring` | `Live<boolean \| undefined>` | `false` | 表面镂空环，便于叠在头像/缩略图上：`2pt` 扩展的 `box-shadow`，颜色 `tone-bg-surface`（浅色 `#ffffff`、深色 `#171719`） |
| `label` | `string \| null` | — | 独立出现时的无障碍状态标签：暴露 `role="status"` 与该标签；不传则为装饰（无角色、空名称） |
| `accessibilityLabel` | `string \| null` | — | `label` 别名 |
| `class` / `className` | `string` | — | 根 View 类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到根 View（定位/对齐）；圆点保持自身直径 |
| `testID` | `string` | — | 根 View testID；子部件为 `${testID}-pulse` 与 `${testID}-dot` |

## ToneRating — `rating` (评分)

ToneRating — Tone UI 克制的星形/圆形评分组件，基于 NSH View + Canvas 路径绘制与 looks/rating.ts ratingLook：1.5pt 几何字形（空 32% 描边、满填充、左半裁切半星）、sm 16 / md 20 / lg 26 字号、指针 32pt / 触控 40pt 命中区、radiogroup + radio 语义与方向键/Home/End/数字键、指针半星、可清除复位、悬停预览、受控/非受控值、只读 image 角色、禁用 45% 变淡、危险描边 + alert 错误行、等宽 x / max 读数与分档标签、zh/en 标签。

```tsx
import { signal } from "nsh";
import { ToneRating } from "nsh-tone";

function ServiceSurvey() {
  const score = signal(3);
  return (
    <ToneRating
      value={score()}
      onChange={score.set}
      showValue
      allowHalf
      clearable
      labels={["Poor", "Fair", "Good", "Great", "Excellent"]}
    />
  );
}
```

### API

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `Live<number \| undefined>` | — | 受控分值（`0..max`）；非有限数归 `0`，其余夹到 `0..max` 并取整（`allowHalf` 时取到 `0.5` 步进） |
| `defaultValue` | `number` | `0` | 非受控初始分值；传响应式 getter 或不传值为受控模式 |
| `onChange` | `(value: number) => void` | — | 按下、键盘修改或清除（`0`）时以最终分值回调；结果与当前分值相同时不触发 |
| `max` | `number` | `5` | 字形数量；向下取整并夹到 `1..10`（`safeRatingMax`） |
| `allowHalf` | `boolean` | `false` | 允许 `0.5` 步进：指针按左半边、键盘方向键按 0.5 步、半填充字形 |
| `clearable` | `boolean` | `false` | 再次按下当前分值（或数字键 `0`、`Home`）复位为 `0` |
| `shape` | `"star" \| "circle"` | `"star"` | Canvas 绘制的几何字形 |
| `tone` | `"default" \| "accent" \| "warning"` | `"default"` | 字形墨色 token：`tone-ink`、`tone-accent` 或 `tone-warning` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 字形尺寸 `16 / 20 / 26`；按压目标 `max(指针 ? 32 : 40, 字形 + 8)` |
| `showValue` | `boolean` | `false` | 在字形旁显示等宽读数（`allowHalf` 时显示 `3.5`，否则 `3`，随后 `/ max`） |
| `labels` | `ReadonlyArray<string>` | — | 从分值 `1` 开始的分档标签（1 分对应 `labels[0]`）；当前分档（`labels[ceil(value) - 1]`）显示在读数旁及项标签内 |
| `readOnly` | `boolean` | `false` | 显示静态字形（无按压目标、无焦点）；组暴露 `role="image"` 与 `Rated x out of max`（或 `评分 x / max`）标签 |
| `disabled` | `boolean` | `false` | 组整体 45% 透明，radiogroup 与各项标记禁用并拒绝按压 |
| `required` | `boolean` | `false` | 为 Tone API 对齐保留；不应用原生 required 标记 |
| `name` | `string` | — | 为 Tone API 对齐保留；NSH 无隐藏表单字段 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示危险 alert 行并设为组描述；任意真值将组标记无效并绘制 1pt 危险描边 |
| `locale` | `string` | `"en"` | `zh*` 切换组标签（评分 / 评分 x / max）及无标签分档时的项标签（`x 分（共 max 分）`） |
| `id` | `string` | — | 根 native ID；错误行使用 `${id}-err` |
| `aria-label`、`accessibilityLabel` | `string \| null` | — | 组无障碍标签；覆盖默认 `Rating`/`评分` 与只读摘要 |
| `aria-labelledby` | `string` | — | 抑制默认组标签；NSH 组件视图无法跨引用兄弟标签 |
| `aria-describedby`、`accessibilityHint`、`accessibilityDescription` | `string \| null` | — | 组描述；错误消息优先 |
| `class` / `className` | `string` | — | 根列的类名（`class` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到根列（margin、flex、alignSelf、width） |
| `testID` | `string` | — | 根 testID；各部件为 `${testID}-group`、`-item-N`、`-value`、`-label`、`-error` |

## TonePopover — `popover` (气泡卡片)

TonePopover — Tone UI 气泡卡片在 nsh/base Popover 上的实现：锚定触发器的悬浮纸面卡片、placement/align/offset/margin 定位与自适应翻面、可选标题/描述/关闭按钮/页脚、受控/非受控开关、Escape/外部点击关闭、160ms 淡入缩放与无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneButton, TonePopover } from "nsh-tone";

const open = signal(false);
<TonePopover
  trigger={<ToneButton variant="secondary" label="Dimensions" />}
  open={open()}
  width={240}
  title="Dimensions"
  description="Set the layout constraints"
  showClose
  onOpenChange={(e) => open.set(e.open)}
  footer={
    <ToneButton size="sm" label="Done" onPress={() => open.set(false)} />
  }
>
  <Text>Width 100%</Text>
  <Text>Height Auto</Text>
</TonePopover>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `trigger` | `JSX.Element` | 必填 | 用于切换气泡的触发器元素，弹层锚定在其位置 |
| `children` | `JSX.Element` | — | 卡片主体内容 |
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（从 `defaultOpen` 开始） |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开 |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 首选方向（对侧无空间不足时自动翻面） |
| `align` | `"start" \| "center" \| "end"` | `"center"` | 沿该边的对齐方式 |
| `offset` | `number` | `8` | 触发器与弹层间距 |
| `margin` | `number` | `8` | 与安全区边缘保持的距离 |
| `width` | `number` | — | 卡片固定宽度（默认随内容） |
| `compact` | `boolean` | `false` | 紧凑内边距（12pt）与间距（4pt） |
| `title` | `string` | — | 头部标题 |
| `description` | `string` | — | 标题下的说明 |
| `footer` | `JSX.Element` | — | 页脚内容（右对齐行） |
| `showClose` | `boolean` | `false` | 显示右上角关闭按钮 |
| `closeLabel` | `string` | `"Close"` | 关闭按钮读屏名称 |
| `closeOnEscape` | `boolean` | `true` | Escape / Android 返回关闭（仍调用 `onCancel`） |
| `closeOnPressOutside` | `boolean` | `true` | 外部点击关闭（仍调用 `onCancel`） |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 打开/关闭事件（触发器为 `triggerPress`，按关闭按钮为 `cancel`）；受控时需同步 `open` |
| `onOpen` / `onClose` | `() => void` | — | 显示 / 消失（含应用主动关闭） |
| `onCancel` | `() => void` | — | 用户尝试关闭（Escape、返回、外部点击），无论是否允许关闭 |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | 弹层实际落位与剩余空间 |
| `testID` | `string` | — | 卡片标识；标题 `${testID}-title`，描述 `${testID}-description`，关闭按钮 `${testID}-close`，页脚 `${testID}-footer` |
| `style` / `class` | 样式 / 类名 | — | 卡片追加样式（覆盖 `popoverLook`）/ 类名 |

## ToneToggle — `toggle` (切换按钮)

ToneToggle — Tone UI 开关按钮，基于 nsh/base Toggle + looks/toggle.ts：ghost/outline 变体、sm/md/lg 指针与触摸尺寸、图标+标签或纯图标、受控/非受控 pressed、关态静音墨/开态选中填充、45% 禁用与 44pt 命中区。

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

### Props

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

## ToneToggleGroup — `toggle-group` (切换按钮组)

ToneToggleGroup — Tone UI 切换按钮组，基于 nsh/base ToggleGroup + ToneToggle + looks/toggle.ts：single/collapsible/multiple 选择、受控与非受控值、items 声明式、ghost 凹槽轨/outline 行、水平/垂直、sm/md/lg、整组与单项禁用、toolbar 语义与方向键。

```tsx
import { signal } from "nsh";
import { ToneToggleGroup } from "nsh-tone";

const align = signal("center");
const format = signal<string[]>(["bold"]);

<ToneToggleGroup
  accessibilityLabel="Text alignment"
  value={align()}
  onChange={({ value }) => align.set(value as string)}
  items={[
    { value: "left", label: "Left" },
    { value: "center", label: "Center" },
    { value: "right", label: "Right" },
    { value: "justify", label: "Justify", disabled: true },
  ]}
/>

<ToneToggleGroup
  type="multiple"
  value={format()}
  onChange={({ value }) => format.set(value as string[])}
  items={[
    { value: "bold", label: "Bold" },
    { value: "italic", label: "Italic" },
    { value: "underline", label: "Underline" },
  ]}
/>

<ToneToggleGroup
  variant="outline"
  collapsible
  defaultValue="bold"
  items={[
    { value: "bold", label: "Bold" },
    { value: "italic", label: "Italic" },
  ]}
/>

<ToneToggleGroup
  variant="outline"
  orientation="vertical"
  items={[
    { value: "bookmark", icon: "bookmark", accessibilityLabel: "Bookmark" },
    { value: "lock", icon: "lock", accessibilityLabel: "Lock" },
  ]}
/>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneToggleGroupItem>` | 必填 | 按顺序渲染的切换按钮 |
| `type` | `"single" \| "multiple"` | `"single"` | 单选（字符串值）或多选（数组值） |
| `value` | `string \| readonly string[]` | — | 受控值；省略即非受控 |
| `defaultValue` | `string \| readonly string[]` | 无选中 | 非受控初始值 |
| `onChange` | `(event: { value: string \| string[] }) => void` | — | 选择变化事件 |
| `onValueChange` | `(value: string \| string[]) => void` | — | Tone 风格回调，与 `onChange` 都调用 |
| `collapsible` | `boolean` | `false` | 仅单选：按压已选项清空为 `""` |
| `variant` | `Live<"ghost" \| "outline">` | `"ghost"` | `ghost` 带凹槽轨道；`outline` 纯行 |
| `size` | `Live<"sm" \| "md" \| "lg">` | `"md"` | 透传给所有按钮 |
| `orientation` | `Live<"horizontal" \| "vertical">` | `"horizontal"` | 方向，同时决定方向键轴 |
| `disabled` | `Live<boolean>` | `false` | 禁用整组 |
| `accessibilityLabel` | `string \| null` | — | 组读屏名（如 "Text alignment"） |
| `testID` | `string` | — | 根标识；项默认 `${testID}-item-${value}` |
| `style` / `class` | 样式 / 类名 | — | 追加到轨道 |

## ToneToaster — `toaster` (轻提示通知)

ToneToaster — Tone UI 轻提示在 nsh/base ToastManager/ToastStack/Toast 上的实现：命令式 toast/updateToast/dismissToast、类型图标与语义色、操作/关闭按钮、自动消失、Escape/滑动关闭、展开暂停计时、指针/触摸定位与无障碍角色。

```tsx
import { ToneToaster, toast, updateToast, dismissToast } from "nsh-tone";

// 在根部挂载一次：
<ToneToaster testID="toaster" />

toast({
  id: "saved",
  title: "Saved",
  description: "Theme changes applied live.",
  kind: "success",
  action: { label: "Undo", onPress: undo },
});

toast({ id: "upload", title: "Upload failed", description: "Check your connection.", kind: "danger" });

updateToast("upload", { title: "Retrying…", kind: "loading" });
dismissToast("saved");
dismissToast(); // 关闭全部
```

### `toast(options) => id`

| 选项 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `id` | `string` | 自动 `tone-toast-N` | 相同 id 再次显示会替换旧提示 |
| `title` | `string` | 必填 | 主文本 |
| `description` | `string` | — | 次级文本 |
| `kind` | `"neutral" \| "success" \| "warning" \| "danger" \| "info" \| "loading"` | `"neutral"` | 图标与语义色 |
| `icon` | `ToneIconName` | 类型默认图标 | 覆盖图标 |
| `duration` | `number` | `5000` | 停留毫秒数；`Infinity` 一直显示直到关闭 |
| `action` | `{ label, onPress?, keepsOpen? }` | — | 内联 link 按钮；`onPress` 后默认关闭，`keepsOpen` 可保持 |
| `dismissible` | `boolean` | `true` | 显示 ghost 关闭按钮 |
| `dismissLabel` | `string` | `"Dismiss notification"` | 关闭按钮读屏名称 |
| `role` | `"alert" \| "status"` | danger/warning 为 `alert`，其余 `status` | 读屏角色 |
| `onDismiss` | `() => void` | — | 提示完全离开后调用一次 |

### `ToneToaster` Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `placement` | `ToneToastPlacement` | 指针 `bottomRight` / 触摸 `bottomCenter` | 栈锚点；最新提示最靠近 |
| `closeOnEscape` | `boolean` | `true` | Escape 关闭当前最新提示 |
| `width` | `number` | `340` | 桌面卡片宽度（触摸占满至多 480） |
| `offset` | `number` | `16` | 距视口边 / 安全区的边距 |
| `style` | `Live<ViewStyle>` | — | 栈追加样式 |
| `testID` | `string` | — | 根 Overlay 标识；提示 `${testID ?? "tone-toaster"}-toast-${id}`，操作 `-action`、关闭 `-close`、图标 `-icon` |

## ToneConfirmDialog — `confirm-dialog` (确认对话框)

ToneConfirmDialog — Tone UI 确认对话框，基于 nsh/base Dialog role="alertdialog" + looks/confirm-dialog.ts：360/440/560pt 纸面卡片、危险图标块、默认危险态、取消/确认页脚、加载/禁用门控、受控或内部开关、Escape 取消、遮罩/下滑默认不关闭与读屏语义。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneConfirmDialog } from "nsh-tone";

const open = signal(false);
const deleting = signal(false);
const status = signal("Idle");

<ToneButton label="Delete workspace" variant="destructive" onPress={() => open.set(true)} />
<ToneConfirmDialog
  open={open()}
  destructive
  title="Delete workspace?"
  description="This action cannot be undone. All boards and files will be removed."
  confirmLabel="Delete forever"
  loading={deleting()}
  onCancel={() => status.set("Kept workspace")}
  onConfirm={() => status.set("Deleted workspace")}
  onOpenChange={(e) => open.set(e.open)}
>
  <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>
    “Design tokens” and 24 files will be permanently removed.
  </Text>
</ToneConfirmDialog>;

// 中性确认：主按钮 + 自定义图标
<ToneConfirmDialog
  open={archive()}
  icon="circle-alert"
  title="Archive project?"
  description="You can restore it from the archive."
  confirmLabel="Archive"
  onConfirm={archiveProject}
  onOpenChange={(e) => archive.set(e.open)}
>
  <Text>12 files and 3 boards will be archived.</Text>
</ToneConfirmDialog>;
```

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（初始关闭，除非 `defaultOpen`）。 |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开。 |
| `title` | `string` | 必填 | 标题，同时作为读屏名称（未设 `accessibilityLabel` 时）。 |
| `description` | `string` | — | 说明文案，同时作为读屏描述（未设 `accessibilityDescription` 时）。 |
| `children` | `JSX.Element` | — | 头部与页脚之间的可选详情内容（自绘内容请使用 token 色）。 |
| `confirmLabel` | `string` | `"Confirm"` | 确认按钮文案。 |
| `cancelLabel` | `string` | `"Cancel"` | 取消按钮文案。 |
| `destructive` | `boolean` | `false` | 危险确认：确认按钮用 `destructive` 变体，默认显示 danger 图标块。 |
| `confirmVariant` | `ToneButtonVariant` | `destructive` / `primary` | 覆盖确认按钮变体。 |
| `cancelVariant` | `ToneButtonVariant` | `"ghost"` | 取消按钮变体。 |
| `showCancel` | `boolean` | `true` | 是否显示取消按钮。 |
| `icon` | `ToneIconName \| null` | danger → `"triangle-alert"`，否则 `null` | 图标块中的 Lucide 图标；`null` 隐藏图标块。 |
| `loading` | `boolean` | `false` | Confirm 显示加载态（忙、禁用、拒绝按压），对话框保持打开。 |
| `disabled` | `boolean` | `false` | 禁用 Confirm（不进入忙态）。 |
| `size` | `"sm" \| "md" \| "lg"` | `"sm"` | 卡片宽度 360 / 440 / 560pt。 |
| `closeOnEscape` | `boolean` | `true` | Escape / Android 返回请求取消。 |
| `closeOnBackdropPress` | `boolean` | `false` | 遮罩按压请求取消。 |
| `closeOnSwipe` | `boolean` | `false` | 下滑请求取消。 |
| `autoFocus` | `boolean` | `true` | 打开时聚焦首个控件（默认 Cancel）。 |
| `animation` | `"slide" \| "fade" \| "none"` | `"fade"` | 进出场动效。 |
| `presentation` | `"fullScreen" \| "pageSheet" \| "formSheet"` | — | iOS sheet 形态（桌面/Web 忽略）。 |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 移除之后。 |
| `onCancel` | `() => void` | — | Cancel 按钮、Escape、返回，或被 `closeOn*` 拒绝的关闭尝试。 |
| `onConfirm` | `() => void` | — | 按下可用 Confirm（非 loading/disabled）。 |
| `onOpenChange` | `(e: { open: boolean; reason: DialogChangeReason \| "confirm" }) => void` | — | 关闭请求或确认后回调；受控时需同步 `open`。 |
| `accessibilityLabel` | `string` | `title` | 覆盖读屏名称。 |
| `accessibilityDescription` | `string` | `description` | 覆盖读屏描述。 |
| `testID` | `string` | — | 对话框根标识；卡片 `${testID}-card`，头部 `-header`、图标 `-icon`、文案列 `-copy`、标题 `-title`、描述 `-description`、详情 `-body`、页脚 `-footer`、取消 `-cancel`、确认 `-confirm`。 |
| `backdropTestID` | `string` | — | 遮罩标识（测试按压遮罩边缘用）。 |
| `style` / `class` | `Live<ViewStyle>` / `string` | — | 追加到卡片样式（`dialogCard` 之上）/ 卡片类名。 |
| `overlayStyle` / `backdropStyle` | `ViewStyle` | — | 追加到居中弹出层 / `tone-scrim` 遮罩的样式。 |

## ToneHeatmapGrid — `heatmap-grid` (热力矩阵图)

ToneHeatmapGrid —— Tone UI 的活动热力图适配到 NSH：原生 View 单元格组成 7 行（周日–周六）日历网格并置于横向 `Scroll`（12×12pt 单元、4pt 间距、半小圆角、`surface-muted` 底色、细边框），按序数图表调色板划分为 5 个强度等级；头部显示悬停/聚焦读数（`数值 单位 · 日期 · 标签` 或格式化总值）与 少–多 图例；支持漫游键盘焦点（Tab 进入当前格；上下键按天、左右键按周步进、Home/End 跳转）以及带边框的 subtle 空状态盒。

### API —— `ToneHeatmapGrid`

| Prop | 类型 | 说明 |
|---|---|---|
| `data` | `ToneHeatmapCell[]` | `{ date: string; count: number; label?: string }`；日期决定周对齐 |
| `unitLabel` | `string` | 读数单位；默认 `"events"` / `"次活动"` |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案语言（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-header`、`-summary-row`、`-summary`、`-summary-unit`、`-summary-sep`、`-summary-date`、`-summary-label-sep`、`-summary-label`、`-legend`、`-legend-less`、`-swatch-N`、`-legend-more`、`-scroll`、`-grid`、`-row-N`、`-pad-<row>-<col>`、`-cell-<idx>`、`-cell-fill-<idx>`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneAgentPlanCard — `agent-plan-card` (任务规划清单)

ToneAgentPlanCard —— Tone UI 的智能体任务清单，适配到 NSH View、`nsh/base` Button、ToneIcon、ToneSpinner、ToneButton、ToneInput 与 `signal`：22pt 圆角 `surface` 面板（1pt `tone-border`、裁剪），头部（16×12pt 内边距、10pt 纵向间距、1pt 底分隔线）纵向排列两端对齐行 —— 14pt muted `layers` 图标、14pt/600 tabular 墨色标题（`Execution Plan` / `执行计划`）与不收缩等宽 13pt tabular muted `已完成 / 总数` 计数 —— 与 4pt 胶囊进度细轨（`muted` 底），内有自左缩放的 `tone-primary` 填充；8pt 内边距主体列出步骤行（1pt 边框、`radii.lg` 16 圆角、10×8pt 内边距、10pt 间距；`in_progress` 时 `subtle` 底与 `tone-border` 边，悬停 `hover` 底），裸露开关按钮内含 16pt 状态圆（顶距 2pt；完成时主色填充 + 10pt on-primary 对勾，执行中强调色环 + 12pt 旋转指示器，待办/跳过时 border-strong 环）、14pt/500 标题（完成或跳过时删除线 + faint）、可选 13pt/500 muted「执行中」标签与 14pt muted 详情；可编辑计划追加悬停显现的 20pt ghost 垃圾桶按钮（触屏 44pt 命中区）与 12×8pt `subtle` 添加行（1pt 顶线），内含可增长的 `ToneInput`（回车提交）与带 `plus` 图标的 sm secondary `ToneButton`。

### API —— `ToneAgentPlanCard`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `string` | 头部标题；默认 `Execution Plan` / `执行计划` |
| `steps` | `ReadonlyArray<ToneAgentPlanStep>` | 展示顺序的计划步骤（`{ id, title, detail?, status }`；状态 `pending \| in_progress \| done \| skipped`） |
| `onToggleStep` | `(id: string) => void` | 按下步骤行开关时调用 |
| `onAddStep` | `(title: string) => void` | 与 `editable` 一起启用添加行，接收去空白后的标题 |
| `onRemoveStep` | `(id: string) => void` | 与 `editable` 一起启用尾部移除按钮，接收被移除的 id |
| `editable` | `boolean = false` | 显示添加行（需 `onAddStep`）与移除按钮（需 `onRemoveStep`） |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根面板附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根面板附加样式，最后合并 |

## ToneCalendar — `calendar` (日历)

ToneCalendar — Tone UI 日期与范围日历，基于 nsh/base Calendar + looks/calendar.ts：纸面卡片/无框两种外壳、304pt 网格（38×36 格）、选中主色胶囊、范围软色带、今日强调点、月/年视图、禁用匹配、键盘导航、自定义月/周标签与 renderItem。

```tsx
import { signal } from "nsh";
import { ToneCalendar } from "nsh-tone";

const day = signal<string | null>("2026-10-15");
const span = signal<[string | null, string | null]>(["2026-10-06", "2026-10-14"]);

<ToneCalendar
  defaultMonth="2026-10-15"
  value={day()}
  accessibilityLabel="Pick a date"
  onChange={({ value }) => day.set(value as string | null)}
/>

<ToneCalendar
  range
  defaultMonth="2026-10-15"
  value={span()}
  onChange={({ value }) => span.set(value as [string | null, string | null])}
  onChangeStart={({ value }) => span.set(value as [string | null, string | null])}
/>

<ToneCalendar
  defaultMonth="2026-10-15"
  firstDayOfWeek={1}
  disabledMatcher={[0, 6]}
  previousAccessibilityLabel="上一月"
  nextAccessibilityLabel="下一月"
  weekdays={["日", "一", "二", "三", "四", "五", "六"]}
  months={["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"]}
/>

<ToneCalendar numberOfMonths={2} defaultMonth="2026-10-15" defaultValue="2026-10-20" />
<ToneCalendar variant="plain" defaultMonth="2026-10-15" />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `CalendarValue` | — | 受控值：ISO 日期、`[start, end]`（范围）或 `null` |
| `defaultValue` | `CalendarValue` | — | 非受控初始值 |
| `defaultMonth` | `string \| null` | 当前月 | 无值时初始显示月份（任取该月一个 ISO 日期）；有值时以值的月份优先 |
| `range` | `boolean` | `false` | 范围选择：第一次按开始（`onChangeStart`），第二次完成（`onChange`） |
| `numberOfMonths` | `number` | `1` | 并排月份数（至少 1）；默认壳宽随之加宽，标题显示各月名称 |
| `firstDayOfWeek` | `number` | `0` | 一周首日：0 周日 … 6 周六 |
| `disabledMatcher` | `DateMatcher \| null` | — | 禁用日期：星期数组、`{before?, after?}`、`{from?, to?}` 或 `(iso) => boolean` |
| `yearRange` | `[number, number] \| null` | 当年 ±50 | 年视图可翻页年份 `[start, end)` |
| `variant` | `"card" \| "plain"` | `"card"` | 纸面卡片或无框（弹出层/嵌入） |
| `weekdays` | `readonly string[]` | `Su…Sa` | 从周日开始的星期短名，按索引回退英文默认 |
| `months` | `readonly string[]` | `January…December` | 1–12 月名称，按索引回退英文默认 |
| `renderItem` | `(entry: CalendarEntry) => JSX.Element` | 默认绘制 | 完全自定义条目内容；Tone 格子/状态类仍生效 |
| `previousAccessibilityLabel` | `string \| null` | `"Previous month"` | 上一页/上一月按钮读屏名称（`null` 也回退默认） |
| `nextAccessibilityLabel` | `string \| null` | `"Next month"` | 下一页/下一月按钮读屏名称（`null` 也回退默认） |
| `accessibilityLabel` | `string` | — | 日历根节点读屏名称 |
| `onChange` | `(event: { value: CalendarValue }) => void` | — | 用户完成选择（日期或范围末端） |
| `onChangeStart` | `(event: { value: CalendarValue }) => void` | — | 范围模式开始（或重新开始）范围：`[start, null]` |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根样式（可覆盖默认宽高） |
| `class` | `string` | — | 追加到根节点的类 |
| `testID` | `string` | — | 根节点 testID |

## ToneDateRangePicker — `date-range-picker` (日期范围选择)

ToneDateRangePicker — Tone UI 的两次点击日期范围选择器，基于 NSH `View`、`Text`、`Scroll`、`TonePopover` 与 `ToneSheet`（B 类组合件，目录名 "Date Range Picker" 日期范围选择）：次级按钮触发器（日历图标、等宽数值文案、天数 `ToneBadge`）；桌面端 `TonePopover` 内含 128pt 预设栏（近 7/30/90 天、本月至今或自定义预设）与双月 216pt 日历；宽度低于 768pt（或 `forceMobile`）时改用底部 `ToneSheet`（44pt 横向滚动预设、44pt 日期行与完成页脚）；草稿起点 + 悬停/聚焦预览、有序提交、最小/最大/禁用日期、漫游键盘焦点与中英文案。

### API — `ToneDateRangePicker`

| 属性 | 类型 | 说明 |
|---|---|---|
| `value` | `ToneDateRange` | 受控区间（`{ from, to }` ISO 日期） |
| `defaultValue` | `ToneDateRange` | 非受控初始区间（默认截至 `referenceDate` 或今天的 7 天区间） |
| `onChange` | `(range: ToneDateRange) => void` | 提交新区间（预设或第二次点击日期） |
| `minDate` / `maxDate` | `string` | 可选的含首尾最早 / 最晚 ISO 日期 |
| `disabledDates` | `ReadonlyArray<string> \| ((iso: string) => boolean)` | 显式禁用日期或谓词 |
| `presets` | `ReadonlyArray<ToneDateRangePreset>` | 替换内置四项的自定义预设 |
| `referenceDate` | `string` | 预设、默认区间、“今天”与初始月份的确定性锚点 |
| `locale` | `string` | 文案语言（`zh*` 中文，其余英文）；未设时取 NSH `locale()` |
| `align` | `"start" \| "center" \| "end" = "start"` | 弹层沿触发器底边的对齐方式 |
| `placeholder` | `string` | 未形成完整区间时的触发器文案（默认 `选择日期区间` / `Pick date range`） |
| `mobileSheet` | `boolean = true` | 低于 768pt 时使用底部面板；`false` 保留弹层 |
| `forceMobile` | `boolean = false` | 任意宽度强制使用底部面板 |
| `open` / `defaultOpen` / `onOpenChange` | `boolean` / `boolean` / `(open: boolean) => void` | 受控 / 初始浮层显隐与变化回调（NSH 增补） |
| `accessibilityLabel` | `string` | 触发器读屏名称覆盖（NSH 增补） |
| `class` / `className` | `string` | 触发器额外类名 |
| `testID` | `string` | 前缀；后缀见下 |
| `style` | `ViewStyle` | 最后合并的触发器额外样式 |

## ToneDateTimePicker — `date-time-picker` (日期时间选择器)

ToneDateTimePicker — Tone UI 的日期时间组合选择器，基于 NSH `View`、`Text`、`Scroll`、`ToneCalendar`、`TonePopover`、`ToneSheet`、`ToneButton` 与 `ToneIcon`（B 类组合件，目录名 "Date Time Picker" 日期时间选择器）：内凹字段触发器（日历图标、等宽 `YYYY-MM-DD HH:mm[:ss]` 值或占位符、可选清除按钮、旋转箭头）打开桌面弹层——嵌入式 262pt 日历旁接 1pt `tone-border-subtle` 竖分隔线与 186pt / 214pt 时间面板，面板内含预设胶囊、等宽 `role=listbox` 滚轮列（时、分、可选秒、可选上午 / 下午；28pt 指针 / 44pt 触控行）以及带格式化时间读数、`此刻` 强调文字动作与主色 `确定` 的页脚——或在 768pt 以下（或 `forceMobileSheet` 且 `mobileSheet` 开启时）打开底部 `ToneSheet`：双胶囊「日期 / 时间」标签栏、触控日历与触控时间面板，页脚为 `设为此刻` / `完成`；值、打开状态可受控或非受控，支持分钟 / 秒钟步进、`minTime` / `maxTime` 夹紧、`minDate` / `maxDate` / `isDateDisabled`、12 小时制、秒、中英文案与 ToneField / ToneForm 集成。

### API — `ToneDateTimePicker`

| 属性 | 类型 | 说明 |
|---|---|---|
| `value` | `string` | 受控 `YYYY-MM-DDTHH:mm`（`showSeconds` 时含 `:ss`） |
| `defaultValue` | `string = ""` | 非受控初值 |
| `onChange` | `(dateTime: string) => void` | 选日、滚轮选项、预设、此刻或清除（`""`） |
| `minDate` / `maxDate` | `string` | 包含边界的 ISO 日期上下限 |
| `isDateDisabled` | `(isoDate: string) => boolean` | 额外禁用日期谓词 |
| `weekStartsOn` | `0 \| 1` | 每周首日；默认中文 1、其余 0 |
| `showSeconds` | `boolean = false` | 增加秒列与 `:ss` |
| `minuteStep` / `secondStep` | `number = 1` | 列步进，夹紧 1..30 |
| `use12Hour` | `boolean = false` | 12 小时时列、`AM / PM` 时段列与 12 小时显示 |
| `minTime` / `maxTime` | `string` | 包含边界的时间上下限（`HH:mm[:ss]`），用于选项禁用与夹紧 |
| `presets` | `ReadonlyArray<ToneDateTimePreset \| string>` | 替换默认四项；`[]` 隐藏预设行 |
| `showNowButton` | `boolean = true` | 显示 `此刻`（桌面）/ `设为此刻`（面板） |
| `clearable` | `boolean = false` | 已设日期时显示清除按钮 |
| `size` | `"sm" \| "md" \| "lg" = "md"` | 触发器高度 32 / 36 / 42 与取值文案 13 / 14 / 15pt |
| `placeholder` | `string` | 默认 `选择日期与时间` / `Select date & time` |
| `mobileSheet` | `boolean = true` | 768pt 以下使用底部面板 |
| `mobileTitle` | `string` | 面板标题（默认占位符） |
| `forceMobileSheet` | `boolean = false` | 始终使用底部面板 |
| `locale` | `string` | 文案区域（`zh*` 中文，其余英文）；回退 NSH `locale()` |
| `id` | `string` | 触发器的 `nativeID` |
| `name` | `string` | 表单字段名（值注册 / 错误查找） |
| `disabled` | `boolean = false` | 禁用触发器（也可由 ToneField / ToneFieldset 继承） |
| `required` | `boolean` | 可见 `label` / ToneField 时显示必填星号 |
| `error` | `string \| boolean \| null` | 错误文案或无效标记；`false` 抑制继承的表单错误 |
| `invalid` | `boolean` | 独立于 `error` 标记无效 |
| `label` | `string` | 字段上方可见标签（ToneField 内隐藏） |
| `description` | `string` | 字段下方说明（ToneField 内隐藏） |
| `open` / `defaultOpen` / `onOpenChange` | `boolean \| null` / `boolean` / `({ open, reason? }) => void` | 受控 / 初始浮层可见性与变化事件（NSH 扩展） |
| `aria-invalid` / `aria-describedby` / `aria-labelledby` / `aria-required` | ARIA 兼容 | `aria-invalid` 标记无效 |
| `accessibilityLabel` / `aria-label` / `accessibilityHint` | `string \| null` | 触发器读屏名 / 提示 |
| `class` / `className` | `string` | 根 / 触发器额外类名 |
| `testID` | `string` | 前缀；后缀见下 |
| `style` / `wrapperStyle` | `Live<ViewStyle>` | 额外触发器样式 / 根包装样式 |

## ToneDatePicker — `date-picker` (日期选择器)

ToneDatePicker — Tone UI 日期、日期范围与日期时间选择器，基于 nsh/base DatePicker + looks/date-picker.ts、looks/calendar.ts 与 pickerLook：凹槽触发字段、纸面弹层、Tone 日历（38×36 格）、预设列、清除按钮、时间字段、受控/非受控值、Apply/Cancel 页脚、错误与校验状态。

```tsx
import { signal } from "nsh";
import { ToneDatePicker, type DatePickerValue } from "nsh-tone";

const due = signal<DatePickerValue>("2026-10-15");
const trip = signal<DatePickerValue>(["2026-10-06", "2026-10-14"]);
const reminder = signal<DatePickerValue>("2026-10-15T09:30");

<ToneDatePicker
  label="Due date"
  required
  description="Pick a due date"
  value={due()}
  defaultMonth="2026-10-15"
  cleanable
  clearButtonAccessibilityLabel="Clear due date"
  onChange={({ value }) => due.set(value)}
/>

<ToneDatePicker
  label="Trip"
  range
  value={trip()}
  defaultMonth="2026-10-15"
  cleanable
  clearButtonAccessibilityLabel="Clear trip"
  presets={[
    { label: "This week", value: ["2026-10-05", "2026-10-11"], description: "Oct 5 – 11" },
    { label: "Next week", value: ["2026-10-12", "2026-10-18"], description: "Oct 12 – 18" },
  ]}
  onChange={({ value }) => trip.set(value)}
  onChangeStart={({ value }) => trip.set(value)}
/>

<ToneDatePicker
  label="Reminder"
  timePrecision="minute"
  value={reminder()}
  defaultMonth="2026-10-15"
  defaultTime="09:00"
  onChange={({ value }) => reminder.set(value)}
/>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `DatePickerValue` | — | 受控值：ISO 日期、ISO 日期时间、`[start, end]` 或 `null` |
| `defaultValue` | `DatePickerValue` | `null` | 非受控初始值 |
| `range` | `boolean` | `false` | 范围选择：首按 `onChangeStart`，次按 `onChange` 完成并关闭 |
| `open` / `defaultOpen` | `boolean \| null` / `boolean` | — / `false` | 受控/初始弹层打开状态 |
| `disabled` | `boolean` | `false` | 不打开、不响应、不聚焦；触发框 50% 不透明度 |
| `label` | `string` | — | 字段标签（`required` 追加 ` *`） |
| `description` | `string` | — | 帮助文本；有错误消息时被错误行替换 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示错误行并标红；`true` 仅标红；`false`/`null` 正常 |
| `invalid` | `boolean` | `false` | 独立标红（不显示错误行） |
| `required` | `boolean` | `false` | 标签追加 ` *`（仅视觉） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 触发框 32/36/42pt；文字 13/14/15pt |
| `placeholder` | `string` | 视模式 | 空值占位文本 |
| `formatValue` | `(value: DatePickerValue) => string` | 内置格式化 | 自定义触发框可见文本 |
| `dateFormat` | `string \| null` | 基座 `%Y/%m/%d` | 读屏值 chrono 格式 |
| `timePrecision` | `"minute" \| "second" \| null` | — | 显示时间行并编辑时间；桌面选日后弹层保持打开，再按选中日关闭 |
| `hourCycle` | `"h23" \| "h12"` | `"h23"` | 时间字段 12/24 小时制 |
| `defaultTime` | `string \| null` | `"00:00"` | 选日时附带的初始时间 |
| `defaultMonth` | `string \| null` | 当前月 | 无值时初始显示月份（任取该月日期） |
| `cleanable` | `boolean` | `false` | 值非空时显示清除按钮，支持 Delete/Backspace 清除 |
| `presets` | `DateRangePreset[]` | — | 预设按钮（label/value/description），点击设值并关闭 |
| `numberOfMonths` | `number` | `1` | 日历并排月份数（至少 1） |
| `firstDayOfWeek` | `number` | `0` | 一周首日 0 周日 … 6 周六 |
| `disabledMatcher` | `DateMatcher \| null` | — | 禁用日期（星期数组 / before-after / from-to / 函数） |
| `yearRange` | `[number, number] \| null` | 当年 ±50 | 年视图可翻页年份 `[start, end)` |
| `weekdays` | `readonly string[]` | `Su…Sa` | 默认日历绘制的星期标签，按索引回退英文 |
| `months` | `readonly string[]` | `January…December` | 默认日历绘制的月份名，按索引回退英文 |
| `renderItem` | `(entry: CalendarEntry) => JSX.Element` | 共享 `toneCalendarItem` | 自定义日历条目内容；Tone 格与状态类保留 |
| `previousAccessibilityLabel` / `nextAccessibilityLabel` | `string \| null` | `"Previous month"` / `"Next month"` | 日历翻页箭头读屏名 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 弹层呈现方式（桌面 popup / 触屏 sheet） |
| `placement` / `align` / `offset` / `margin` | base 类型 | `"bottom"` / `"start"` / `4` / `8` | 弹层定位与边距 |
| `header` / `footer` | `JSX.Element` | — | 弹层上方/下方插槽（标题、Cancel/Apply 等） |
| `trigger` | `JSX.Element` | 内置触发框 | 完全替换触发元素（不再应用 Tone 触发框外观；标签/错误框保留） |
| `clearButton` | `JSX.Element` | `x` 图标 | 自定义清除按钮内容 |
| `clearButtonAccessibilityLabel` | `string \| null` | `"Clear date"` | 清除按钮读屏名 |
| `timeLabel` | `JSX.Element` | muted `"Time"` 文本 | 时间行左侧标签 |
| `timeAccessibilityLabel` | `string \| null` | `"Time"` | 时间字段读屏名 |
| `renderSegment` | `(segment: TimeFieldSegmentEntry) => JSX.Element` | 内置文本绘制 | 自定义时间片段内容（状态样式仍生效） |
| `accessibilityLabel` | `string \| null` | `label`，再回退 `"Date"` / `"Date range"` / `"Date and time"` | 触发框读屏名 |
| `onChange` | `(event: { value: DatePickerValue }) => void` | — | 值改变（选日、范围完成、预设、时间编辑、清除） |
| `onChangeStart` | `(event: { value: DatePickerValue }) => void` | — | `range` 首按开始（`[start, null]`）；受控时请把值设回以保持半选状态 |
| `onOpenChange` | `(event: { open: boolean; reason: OpenChangeReason }) => void` | — | 打开/关闭请求及原因（`triggerPress` / `select` 等）；受控时随 `open` 更新 |
| `onOpen` / `onClose` | `() => void` | — | 弹层显示/消失后 |
| `onCancel` | `() => void` | — | 无选择关闭尝试（Escape/外部/遮罩） |
| `testID` | `string` | — | 根包装 id；默认触发 `${testID}-trigger`、值 `${testID}-value`、标签 `${testID}-label`、清除 `${testID}-clear`、错误 `${testID}-error`、描述 `${testID}-description`、时间片段 `${testID}-segment-${segment}` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 外层标签/字段/帮助包装样式 |
| `style` / `triggerStyle` | `Live<ViewStyle \| undefined>` | — | 合并到默认触发框样式（`style` 最后生效） |
| `popupStyle` | `Live<ViewStyle \| undefined>` | — | 合并到弹层纸面样式 |
| `calendarStyle` | `Live<ViewStyle \| undefined>` | — | 合并到嵌入日历包装样式（覆盖宽度等） |
| `class` | `string` | — | 追加到默认触发框的类 |

## ToneContextTray — `context-tray` (上下文用量面板)

ToneContextTray —— Tone UI 的上下文预算追踪与来源管理面板，适配到 NSH View、`nsh` Scroll、`nsh/base` Button、ToneSegmentedControl、ToneCheckbox、ToneBadge、ToneButton、ToneIcon 与 `signal`：`.tone-card` 纸面（16pt 连续圆角、1pt `tone-border`、`shadowCard`、裁剪），带分隔线的头部（16×14pt 内边距、12pt 间距、1pt 底线）含 14pt muted `layers` 图标、14pt/600 墨色标题（「Context Budget & Sources」/「上下文预算与来源」）、等宽 13pt/600 tabular 预算读数 `99.6k / 128k (78%)`（≥85% 为 `tone-danger-ink`、≥68% 为 `tone-warning-ink`、其余 `tone-text-secondary`）、8pt 胶囊占比条（`muted` 底，按 system `chart-1`、file `chart-4` 橙、history `chart-2`、tool `chart-7` 顺序分段）与 sm 分段类别筛选（`All N` 加各存在类别：圆点 + 启用 token 的紧凑合计）；其下为最高 288pt 的列表（水平内距 8pt / 垂直 4pt，行 10pt 圆角、8pt 内边距、悬停底色、禁用时 0.5 不透明度、以 1pt 分隔线分隔），每行含复选框（未提供 `onToggleItem` 时为 8pt 类别圆点）、6pt 类别圆点、14pt/500 墨色标签（禁用时删除线）、可选 11pt 固定图标与 neutral Low / 低优 徽章、可选等宽 13pt muted 详情、按四舍五入占比（2–100%）缩放的 96×4pt 占比条、末列等宽 13pt/500 tabular token 数，以及非固定条目在提供 `onRemoveItem` 时的悬停危险色 24pt 垃圾桶按钮；筛选无结果时显示内联空提示；页脚（1pt 顶线、16×10pt 内边距，subtle 底）左侧为 sm secondary「Prune low-priority (N)」按钮（`trash`），右侧为 sm primary「Compact context」按钮（`scissors`，`compacting` 时忙碌）。

### API —— `ToneContextTray`

| 属性 | 类型 | 说明 |
|---|---|---|
| `items` | `ReadonlyArray<ToneContextItem>` | 上下文条目（`{ id, category, label, detail?, tokens, enabled?, pinned?, priority? }`） |
| `maxTokens` | `number` | 上下文窗口容量（token 数；分母 `max(1, maxTokens)`，非有限 → 1） |
| `title` | `string` | 头部标题；默认「Context Budget & Sources」/「上下文预算与来源」 |
| `onToggleItem` | `(id: string, enabled: boolean) => void` | 设置后每行显示复选框并经此回调切换 |
| `onRemoveItem` | `(id: string) => void` | 设置后非固定行显示尾部移除按钮并调用 |
| `onCompact` | `() => void` | 设置后页脚显示 primary「Compact context」按钮 |
| `onPrune` | `() => void` | 设置后页脚显示 secondary「Prune low-priority」按钮 |
| `compacting` | `boolean = false` | 让 Compact 按钮进入加载 / 忙碌状态 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根卡片附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根卡片附加样式，最后合并 |

## ToneSettingsSection — `settings-section` (设置区块)

ToneSettingsSection — Tone UI 的响应式设置行，基于 NSH `View` 与 `Text`（目录名 "Settings Section" 设置区块，registry item `navigation`）：768pt `md` 断点以上为两栏（左栏占三分之一：15pt/600 墨色可换行标题行，字距 −0.15pt，可带状态槽位，行内间距 6pt，下方 13pt 弱化色提示，行高 1.6；右栏占三分之二：设置面板与内容，栏间距 24pt），768pt 以下堆叠为一栏（间距 16pt）；右侧默认把 children 放进 `.tone-card` 面板（card 填充、1pt `tone-border`、16pt 连续圆角、`shadowCard`、内边距 20pt），可选面板内页脚栏（`subtle` 填充、1pt `subtle` 顶线、上下内边距 12pt），`surface={false}` 时裸渲染；`bordered` 在根上加 1pt `tone-border` 顶线与 24pt 顶内边距。

### API — `ToneSettingsSection`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `JSX.Element \| JSX.Element[] \| string` | 必填分组标题（桌面在左栏，堆叠时在上方） |
| `hint` | `JSX.Element \| JSX.Element[] \| string` | 标题下方可选弱化色策略说明 |
| `status` | `JSX.Element \| JSX.Element[] \| string` | 标题旁可选状态胶囊 / 元信息 |
| `footer` | `JSX.Element \| JSX.Element[] \| string` | 面板内可选页脚栏（保存按钮 + 更新时间） |
| `surface` | `boolean = true` | 把 children 放进卡片面板 |
| `bordered` | `boolean = false` | 1pt 顶线 + 24pt 顶内边距 |
| `viewportWidth` | `number` | 覆盖 768pt `md` 断点（NSH 增补） |
| `class` / `className` | `string` | 根节点额外类名 |
| `contentClassName` | `string` | 面板内容（`-content`）或裸内容（`-body`）的额外类名 |
| `style` | `Live<ViewStyle \| undefined>` | 合并到根的额外样式 |
| `testID` | `string` | 根 id；后缀见下 |
| `children` | `JSX.Element \| JSX.Element[]` | 渲染在右列的控件 |

## ToneTimePicker — `time-picker` (时间选择器)

ToneTimePicker — Tone UI 时间选择器，基于 nsh/base TimeField + looks/time-picker.ts：凹槽时间井、clock 图标、sm/md/lg 32/36/42pt、片段主色焦点药丸、h23/h12、分钟/秒精度、label/description/error/invalid/required、受控/非受控值、min/max 与键盘步进。

```tsx
import { signal } from "nsh";
import { ToneTimePicker } from "nsh-tone";

const start = signal<string | null>("09:30");
const cutoff = signal<string | null>("17:45");

<ToneTimePicker
  label="Meeting start"
  required
  description="Local time · 24-hour"
  value={start()}
  onChange={({ value }) => start.set(value)}
/>

<ToneTimePicker
  label="Daily cutoff"
  hourCycle="h12"
  value={cutoff()}
  onChange={({ value }) => cutoff.set(value)}
/>

<ToneTimePicker
  label="Reminder"
  precision="second"
  hourCycle="h12"
  defaultValue="15:30:45"
  min="09:00"
  max="18:00"
  onChange={({ value }) => console.log(value)}
/>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string \| null` | — | 受控时间：`"HH:MM"` 或 `"HH:MM:SS"`（24 小时制，按 `hourCycle` 显示）；`null` 回退字段自身值 |
| `defaultValue` | `string` | `"00:00"` | 非受控初始时间（传入基座，`value` 未设时生效） |
| `min` | `string \| null` | — | 最早时间（与 `value` 同格式）；步进与输入不越界 |
| `max` | `string \| null` | — | 最晚时间（与 `value` 同格式）；步进与输入不越界 |
| `precision` | `"minute" \| "second"` | `"minute"` | 最小编辑单位；`"second"` 追加秒片段 |
| `hourCycle` | `"h23" \| "h12"` | `"h23"` | 12/24 小时制；`"h12"` 追加 AM/PM 片段 |
| `disabled` | `boolean` | `false` | 不可聚焦/编辑；整井 50% 不透明度，读屏报告 disabled |
| `label` | `string` | — | 字段标签（`required` 追加 ` *`）；也作为读屏名回退 |
| `description` | `string` | — | 帮助文本；有错误消息时被错误行替换 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示错误行并标红；`true` 仅标红；`false`/`null` 正常 |
| `invalid` | `boolean` | `false` | 独立标红（不显示错误行） |
| `required` | `boolean` | `false` | 标签追加 ` *`（仅视觉） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 时间井 32/36/42pt；片段 13/14/15pt；图标 14/16/18pt |
| `leadingIcon` | `ToneIconName \| null` | `"clock"` | 前置图标；`null` 隐藏（片段贴近左边框） |
| `renderSegment` | `(segment: TimeFieldSegmentEntry) => JSX.Element` | 内置 `Text` 绘制 | 自定义片段内容；状态药丸仍生效 |
| `accessibilityLabel` | `string \| null` | `label`，再回退 `"Time"` | 时间字段读屏名 |
| `onChange` | `(event: { value: string }) => void` | — | 时间改变，24 小时制 `"HH:MM"` / `"HH:MM:SS"` |
| `testID` | `string` | — | 根包装 id；默认 `${testID}-field`、`${testID}-label`、`${testID}-error`、`${testID}-description`、`${testID}-segment-${segment}` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 外层标签/字段/帮助包装样式 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到时间井样式（最后生效，可覆盖高度/内边距） |
| `class` | `string` | — | 追加到时间井的类 |

## ToneTimeline — `timeline` (时间轴)

ToneTimeline — Tone UI 按时间顺序的事件流（bucket B：View/Text + ToneIcon）：无障碍列表地标、14pt 间距列、32pt 起始内边距条目、24×24 圆形语义节点（neutral 8pt 环、success 勾选、info、warning 三角、destructive/danger 圆叉、ai cpu 或自定义图标）、终止于最后节点之前的 1pt 条目连接线、可换行基线表头（14pt/500 ink 标题、徽章、13pt 等宽弱化时间）、14pt 弱化详情（正文行高）、可选 13pt meta 槽、响应式条目更新、深色 token 与窄屏折行。

```tsx
import { ToneTimeline } from "nsh-tone";

function History() {
  return (
    <ToneTimeline
      items={[
        { id: "1", title: "Sync service 3.4.2 live", time: "Today 09:14", detail: "7d3c9b4 · cn-northwest-1", tone: "success" },
        { id: "2", title: "46 workspaces verified", time: "Today 09:08", tone: "info" },
        { id: "3", title: "Legacy archive policy enabled", time: "Yesterday 16:42", tone: "neutral" },
      ]}
    />
  );
}
```

### API — ToneTimeline

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTimelineItem>` | 必填 | 按时间顺序的事件（响应式读取） |
| `animateOnMount` | `boolean` | `false` | 为对齐保留；NSH 静态渲染 |
| `accessibilityLabel` | `string \| null` | — | 列表地标无障碍名称 |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到根样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

## ToneQrCode — `qr-code` (矢量二维码)

ToneQrCode —— Tone UI 的矢量二维码（C 类：TS 编码器 + Canvas）：零依赖 ISO/IEC 18004 字节模式编码器（版本 1–10、ECC L/M/Q/H、Reed–Solomon 交织、BCH 格式/版本信息、八掩码罚分评分、超容量返回溢出而非截断）绘制在 NSH `Canvas` 上并置于浅色纸面框内——圆角/圆点/方块模块、静区 4（最少 2）、可选中心 logo 徽章及不超过矩阵 22% 的 ECC-H 挖空、`invertOnDark` 深色纸面、标题行、经 `onExport`（或剪贴板）导出 SVG、本地化无障碍名称与溢出文案。

### API —— ToneQrCode

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | — | 按 UTF-8 字节编码的文本或 URL；空值回退为 `https://tonenote.chendahuang.com` |
| `size` | `number` | `168` | Canvas 边长（pt；有限正数，否则 168） |
| `moduleStyle` | `"rounded" \| "dots" \| "square"` | `"rounded"` | 模块与定位眼几何 |
| `errorCorrectionLevel` | `"L" \| "M" \| "Q" \| "H"` | `"M"`（有 `logo` 时 `"H"`） | ISO 纠错等级；有 logo 时强制 H |
| `quietZone` | `number` | `4` | 静区模块数；有限值四舍五入并下限 2 |
| `invertOnDark` | `boolean` | `false` | 跟随当前主题表面/墨色；关闭时深色模式仍保持浅色纸面 |
| `logo` | `JSX.Element \| JSX.Element[] \| string \| number \| null` | — | 纸面徽章中的中心图标；升级 ECC 至 H 并挖空中心 |
| `caption` | `JSX.Element \| JSX.Element[] \| string \| number \| null` | — | 二维码下方与导出按钮同行的标题 |
| `downloadable` | `boolean` | `false` | 显示导出按钮 |
| `downloadFilename` | `string` | `"tone-qr.svg"` | 传给 `onExport` 的文件名 |
| `onError` | `(error: Error) => void` | — | 载荷超出 V10 容量时调用 |
| `onExport` | `(svg: string, filename: string) => void` | — | NSH 扩展：接收序列化 SVG 与文件名；未提供时复制 SVG 到剪贴板 |
| `locale` | `string` | NSH `locale()` | 文案区域（`zh*` → 中文） |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到根样式 |
| `className` / `class` | `string` | — | 根 class（`className` 优先） |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string` | 本地化默认 | 二维码图像的无障碍名称 |
| `accessibilityDescription` | `string \| null` | — | 二维码图像的读屏描述 |
| `testID` | `string` | — | 根 id；派生后缀见下表 |

## ToneAccordion — `accordion` (手风琴)

ToneAccordion — Tone UI 手风琴在 nsh/base Accordion/AccordionItem/AccordionHeader/AccordionTrigger/AccordionPanel 上的实现：旋转箭头、弹簧面板、声明式 items、单开/多开、受控/非受控值、禁用行、可折叠开关与无障碍语义。

```tsx
import { Text } from "nsh";
import { ToneAccordion } from "nsh-tone";

<ToneAccordion
  defaultValue={["tokens"]}
  accessibilityLabel="Accordion sections"
  items={[
    {
      id: "tokens",
      title: "Design tokens",
      content: <Text>362 tokens classified in theme/schema.</Text>,
    },
    {
      id: "motion",
      title: "Motion physics",
      content: <Text>Snappy · tactile · fluid · gentle springs.</Text>,
    },
    { id: "locked", title: "Locked section", disabled: true, content: <Text>hidden</Text> },
  ]}
/>

<ToneAccordion
  multiple
  defaultValue={["one", "two"]}
  items={[
    { id: "one", title: "First layer", content: <Text>One body</Text> },
    { id: "two", title: "Second layer", content: <Text>Two body</Text> },
  ]}
/>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneAccordionItem>` | 必填 | `{ id, title, content, hint?, icon?, disabled? }` |
| `value` | `string[]` | — | 受控展开项 id |
| `defaultValue` | `string[]` | `[]` | 非受控初始展开项 id |
| `multiple` | `boolean` | `false` | 允许同时展开多项 |
| `disabled` | `boolean` | `false` | 禁用所有行（变暗且拒绝按压） |
| `collapsible` | `boolean` | `true` | 单开模式下允许再次按压收起当前项 |
| `reveal` | `boolean` | `true` | 面板弹簧高度动画 |
| `keepMounted` | `boolean` | `false` | 收起时保留面板内容挂载但隐藏 |
| `onChange` | `(e: { value: string[] }) => void` | — | NSH 风格变化事件（下一组 id） |
| `onValueChange` | `(value: string[]) => void` | — | 便捷回调（下一组 id） |
| `accessibilityLabel` | `string` | — | 手风琴分组读屏名称 |
| `testID` | `string` | — | 根标识；条目 `${testID}-item-${id}`、触发器 `${testID}-trigger-${id}`、箭头 `${testID}-chevron-${id}`、面板 `${testID}-panel-${id}` |
| `style` / `class` | 样式 / 类名 | — | 追加到根栈样式 / 类名 |
| `itemStyle` | `ViewStyle` | — | 每个 `AccordionItem` 追加样式 |

## ToneSignaturePad — `signature-pad` (手写签名板)

ToneSignaturePad —— 基于 NSH Canvas 的 Tone 手写签名板（C 类：Canvas + pan）：内凹 field-surface 卡片，含 176pt 绘制舞台、可选虚线基线、居中引导文案、已签名状态/提示底栏（容器低于 320pt 隐藏提示）与撤销/清空按钮；响应者驱动的压感笔迹（1.2pt 采样、二次曲线中点平滑、圆头圆角、0.65–1.45× 压力权重）、tone-ink 实时墨迹、每次提交笔画后通过 NSH OffscreenCanvas 导出 PNG data URL（headless 用纯 JS 栅格化 + PNG 兜底），撤销/清空回报 null；支持 invalid / disabled / readOnly、ToneField/Fieldset/Form 注册与 ToneCollapse 行内 danger-ink 错误。

```tsx
import { signal } from "nsh";
import { ToneForm, ToneSignaturePad, ToneButton } from "nsh-tone";

function WaiverForm() {
  const hasSignature = signal(false);
  return (
    <ToneForm onSubmit={(e) => console.log("submit", Boolean(e.values.signature))}>
      <ToneSignaturePad
        name="signature"
        height={176}
        locale="en"
        accessibilityLabel="Waiver signature"
        placeholder="Sign here"
        onChange={(url) => hasSignature.set(Boolean(url))}
      />
      <ToneButton type="submit" label="Accept waiver" />
    </ToneForm>
  );
}
```

### API —— ToneSignaturePad

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `height` | `number` | `176` | Canvas 舞台高度（pt） |
| `strokeWidth` | `number` | `2.2` | 基础线宽（pt），压力会乘以其权重 |
| `placeholder` | `string` | 本地化 | 首次笔画前的引导文案 |
| `showBaseline` | `boolean` | `true` | 显示虚线基线 |
| `disabled` | `boolean` | `false` | 禁用绘制与按钮，透明度降至 0.45 |
| `readOnly` | `boolean` | `false` | NSH 扩展：锁定绘制/按钮但不降透明度 |
| `required` | `boolean` | 取自 field | 为对齐而接受（NSH 无 required 状态） |
| `name` | `string` | field name | 表单取值键与表单错误查找 |
| `error` | `string \| boolean \| null` | — | 错误消息（同时标记 invalid）或 invalid 标志；`false` 清除继承的表单错误消息 |
| `exportInkColor` | `string` | `tone-neutral-950` | 导出 PNG 使用的墨色 |
| `locale` | `string` | NSH 语言 | 引导、按钮、状态与 Canvas 名称语言 |
| `onChange` | `(dataUrl: string \| null) => void` | — | 每次提交笔画、撤销或清空后回调 PNG data URL 或 `null` |
| `invalid` | `boolean` | `false` | NSH 扩展：直接标记 invalid |
| `id` | `string` | field controlId | 卡片根节点的原生 id |
| `aria-label` | `string` | — | 覆盖 Canvas 可访问名称 |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | 标记 invalid |
| `aria-labelledby` | `string` | — | 为对齐而接受 |
| `aria-describedby` | `string` | — | 附加描述并入 Canvas 描述 |
| `aria-required` | `boolean \| "true" \| "false"` | — | 为对齐而接受 |
| `className` / `class` | `string` | — | field surface 卡片的 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到卡片的额外样式 |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 合并到外层包装的额外样式（NSH 扩展） |
| `accessibilityLabel` / `ariaLabel` | `string \| null` | — | NSH 拼写的 Canvas 名称覆盖 |
| `accessibilityDescription` | `string \| null` | — | 额外读屏描述 |
| `testID` | `string` | — | 卡片根 test id；后缀见下 |

## ToneInput — `input` (输入框)

ToneInput — Tone UI 输入框在 nsh/base Input 上的实现：凹槽输入面、标签/说明/错误、清除与密码可见切换、前导图标、ghost 变体、IME 组合输入守卫。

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

### Props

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

## ToneTreeView — `tree-view` (树形目录)

ToneTreeView — Tone UI 树形目录，基于 nsh View/Scroll + ToneCheckbox + ToneBadge + looks/tree-view.ts：10pt 圆角行、每级 14pt 缩进与 1pt 引导线、12pt 旋转箭头、14pt/400-500 标签、选中 bg-selected 垂直导航表面、文件树（等宽字体与 folder/file 图标）、可选多选复选框（自底向上叶节点真值、父子级联、混合态、排除禁用子树）、受控选择/展开/勾选、键盘（上下/Home/End/左右/Enter/Space/首字母 typeahead）与禁用 45%。

```tsx
import { signal } from "nsh";
import { ToneTreeView, type ToneTreeNode } from "nsh-tone";

const selected = signal("button.tsx");
const expanded = signal<string[]>(["src", "ui"]);
const files: ToneTreeNode[] = [
  {
    id: "src",
    label: "src",
    kind: "folder",
    children: [
      { id: "main.tsx", label: "main.tsx", kind: "file" },
      {
        id: "ui",
        label: "ui",
        kind: "folder",
        children: [{ id: "button.tsx", label: "button.tsx", kind: "file", badge: "Tone" }],
      },
    ],
  },
  { id: "README.md", label: "README.md", kind: "file" },
];

<ToneTreeView
  testID="files"
  nodes={files}
  accessibilityLabel="Project files"
  selectedId={selected()}
  expandedIds={expanded()}
  onSelect={(id) => selected.set(id)}
  onExpandedChange={(ids) => expanded.set(ids)}
/>;

// 多选权限树：受控勾选、默认展开两级、禁用 Admin 不参与级联
const checked = signal<string[]>(["docs"]);
<ToneTreeView
  nodes={permissions}
  checkable
  checkedIds={checked()}
  defaultExpanded={["workspace", "read"]}
  onCheckedChange={(ids) => checked.set(ids)}
/>;

// 自定义图标、renderIcon、徽标与大树的 360pt 滚动视口
<ToneTreeView
  nodes={nodes}
  renderIcon={(node, { isBranch, isOpen }) => <Text>{isBranch ? (isOpen ? "▼" : "▶") : "•"}</Text>}
  virtualize
  maxHeight={360}
  onSelect={(id) => console.log(id)}
/>;
```

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `nodes` | `ReadonlyArray<ToneTreeNode>` | — | 顶层节点：`id`、`label`、可选 `kind`（`"folder" \| "file"`）、`icon`、`badge`、`disabled`、`children`。 |
| `selectedId` | `string` | — | 选中节点 id（受控）；从 `onSelect` 更新。 |
| `onSelect` | `(id: string) => void` | — | 行被按压、Enter 或 Space 激活（分支行同时翻转展开）。 |
| `variant` | `"default" \| "files"` | 自动 | 默认无衬线树；files 等宽字体 + folder/file 图标；任意节点带 `kind` 时自动 files。 |
| `expandedIds` | `ReadonlyArray<string>` | — | 受控展开 id。 |
| `defaultExpanded` | `ReadonlyArray<string>` | `[]` | 未受控时的初始展开 id。 |
| `onExpandedChange` | `(ids: string[]) => void` | — | 展开 id 变化（按压、Enter/Space、Right/Left）。 |
| `checkable` | `boolean` | `false` | 渲染多选复选框，支持叶节点真值、级联与混合态。 |
| `checkedIds` | `ReadonlyArray<string>` | — | 受控勾选 id（分支由启用叶协调）。 |
| `defaultCheckedIds` | `ReadonlyArray<string>` | `[]` | 未受控时的初始勾选 id。 |
| `onCheckedChange` | `(ids: string[]) => void` | — | 勾选 id 变化（复选框、行 Space、级联）。 |
| `renderIcon` | `(node, { isBranch, isOpen }) => JSX.Element` | — | 节点无 `node.icon` 时的自定义图标渲染。 |
| `virtualize` | `boolean` | 可见行 >120 时 | 是否套用 `maxHeight` 滚动视口。 |
| `maxHeight` | `number` | `360` | 滚动视口最大高度。 |
| `accessibilityLabel` | `string \| null` | 见上 | 树的可访问名。 |
| `ariaLabel` | `string \| null` | — | `accessibilityLabel` 的 Tone 兼容别名（优先级更低）。 |
| `testID` | `string` | — | 根标识；行 `${testID}-row-${id}`、复选框 `${testID}-check-${id}`、标签 `${testID}-label-${id}`、徽标 `${testID}-badge-${id}`、箭头 `${testID}-chevron-${id}`、图标 `${testID}-icon-${id}`、分组 `${testID}-group-${id}`、滚动 `${testID}-scroll`。 |
| `style` | `Live<ViewStyle>` | — | 追加到根样式。 |
| `class` | `string` | — | 根类名。 |

## ToneTreeSelect — `tree-select` (树形选择器)

ToneTreeSelect — Tone UI 的可搜索层级单选/多选选择器在 NSH 上的实现（bucket B：View/Text 树 + Combobox 触发器 + nsh/base Popover / ToneSheet）：凹槽字段触发框（路径显示、多选芯片 +N、清除钮、旋转 chevron）、桌面 248pt 最小宽纸面弹层与触控底部 Sheet、内联搜索过滤并自动展开匹配分支、20/40pt chevron 槽、16pt 复选指示、徽标、选中/悬停/禁用态、多选底栏计数与清除、键盘方向键/Home/End/Right/Left/Enter/Space 与 disabled 跳过、ToneField/ToneFieldset/ToneForm 上下文；全部颜色来自 tone-* token。

```tsx
import { signal } from "nsh";
import { ToneTreeSelect, type ToneTreeSelectNode } from "nsh-tone";

const NODES: ToneTreeSelectNode[] = [
  {
    value: "core",
    label: "Core System",
    selectable: false,
    icon: "layers",
    children: [
      { value: "tokens", label: "Tokens", badge: "L0" },
      { value: "primitives", label: "Primitives", badge: "L1" },
    ],
  },
  {
    value: "design",
    label: "Design",
    icon: "folder",
    children: [
      { value: "button", label: "Button", badge: "Stable" },
      { value: "input", label: "Input", disabled: true },
    ],
  },
];

function ComponentPicker() {
  const value = signal("primitives");
  return (
    <ToneTreeSelect
      label="Component"
      required
      description="Core, Design and utilities"
      nodes={NODES}
      showPath
      defaultExpandAll
      value={value()}
      onChange={(v) => value.set(String(v))}
    />
  );
}
```

### API — ToneTreeSelect

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `nodes` | `ReadonlyArray<ToneTreeSelectNode>` | — | 层级节点，按顺序渲染；有 `children` 即分支 |
| `value` | `string \| string[]` | — | 受控选中值（单选字符串，多选数组） |
| `defaultValue` | `string \| string[]` | 单选 `""` / 多选 `[]` | 非受控初值 |
| `onChange` | `(value: string \| string[]) => void` | — | Tone 风格回调：单选传字符串，多选传数组 |
| `onValueChange` | `(value: string \| string[]) => void` | — | NSH 便捷别名（同签名） |
| `multiple` | `boolean` | `false` | 多选：触发器显示芯片、行内显示复选指示与底栏 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | sm 32 / md 36 / lg 42pt 触发框 |
| `searchable` | `boolean` | `true` | 弹层内搜索行；过滤并自动展开匹配分支 |
| `clearable` | `boolean` | `true` | 有选中值时显示清除钮（禁用时不显示） |
| `showPath` | `boolean` | `false` | 单选触发器显示完整祖先路径 |
| `pathSeparator` | `string` | `" / "` | 路径分隔符 |
| `maxTagCount` | `number` | `2` | 多选触发器可见芯片上限，超出显示 `+N` |
| `defaultExpanded` | `ReadonlyArray<string>` | `[]` | 初始展开的分支值 |
| `defaultExpandAll` | `boolean` | `false` | 初始展开全部分支 |
| `placeholder` | `string` | `Select item...` / `选择节点...` | 无选中值时的占位与默认 Sheet 标题 |
| `searchPlaceholder` | `string` | `Search tree...` / `搜索层级节点...` | 搜索框占位与读屏名称 |
| `emptyLabel` | `string` | `No matching nodes` / `无匹配节点` | 无匹配/空树文案 |
| `mobileSheet` | `boolean` | `true` | 非桌面端用底部 Sheet（`false` 时始终用 Popover） |
| `mobileTitle` | `string` | 取 `placeholder` | 底部 Sheet 标题 |
| `forceMobileSheet` | `boolean` | `false` | 桌面端也强制使用底部 Sheet |
| `locale` | `Live<string \| undefined>` | `"en"` | 默认文案与读屏名称语言（`zh*` → 中文） |
| `id` | `string` | — | 触发器的 `nativeID`；在 `ToneField` 内默认取字段 `controlId` |
| `name` | `string` | — | 表单字段名：向 `ToneForm` 注册值（单选字符串 / 多选数组）并解析其错误；在 `ToneField` 内默认取字段名 |
| `disabled` | `boolean` | `false` | 禁用触发框：禁用墨色/底色、不可打开/聚焦，清除钮隐藏；同时继承 `ToneField`/`ToneFieldset` 禁用态 |
| `required` | `boolean` | `false` | 标签后追加 ` *`（在字段内继承 `ToneField.required`） |
| `error` | `string \| boolean \| null` | — | 非空字符串显示 `role="alert"` 错误行并使字段无效；`true` 仅无效；`false` 抑制继承的表单/字段错误 |
| `invalid` | `boolean` | `false` | NSH 扩展：独立标记无效（无需文案） |
| `label` | `string` | — | NSH 扩展：字段上方可见标签（13pt/500 `tone-ink`，必填追加 `*`）；在 `ToneField` 内不渲染 |
| `description` | `string` | — | NSH 扩展：字段下方说明（12pt/400/行高 19.8 `tone-ink-muted`）；在 `ToneField` 内不渲染 |
| `open` | `boolean \| null` | — | NSH 扩展：受控弹层打开状态；不设时组件自持 |
| `defaultOpen` | `boolean` | `false` | NSH 扩展：非受控初始打开 |
| `onOpenChange` | `(e: { open: boolean; reason?: OpenChangeReason }) => void` | — | 打开/关闭（触发器、外部按压、Escape、返回、单选选中、清除等）时调用 |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | 无效态别名（不产生错误行） |
| `aria-describedby` | `string` | — | 无错误/说明文本时映射为触发器的 `accessibilityDescription` |
| `aria-labelledby` | `string` | — | 接受以对齐 Tone（NSH 无 DOM id 关联，读屏名称取 `accessibilityLabel` → `aria-label` → `label`） |
| `aria-required` | `boolean \| "true" \| "false"` | — | 接受以对齐 Tone |
| `accessibilityLabel` / `aria-label` | `string \| null` | 取 `label` | 触发器读屏名称 |
| `accessibilityHint` | `string \| null` | — | 触发器读屏提示 |
| `class` / `className` | `string` | — | 根包装类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到触发框样式 |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 合并到根包装样式 |
| `testID` | `string` | — | 根 testID；派生触发器 `-trigger`、值文本 `-value`、清除 `-clear`、芯片 `-chip-${value}` 与 `-chip-${value}-remove`、弹层内容 `-content`、搜索行 `-search-row`、搜索 `-search`、清空搜索 `-search-clear`、树 `-tree`、树滚动 `-tree-scroll`、行 `-node-${value}`、chevron `-chevron-${value}`、标签 `-label-${value}`、组 `-group-${value}`、复选指示 `-mark-${value}`、底栏 `-footer` / `-footer-clear`、错误 `-error`、Sheet `-sheet` |

## ToneDataTable — `data-table` (数据表格)

ToneDataTable — Tone UI 完整数据表格，基于 NSH nsh/base DataTable 与 looks/data-table.ts dataTableLook：纸卡表面、搜索与多选 facet 组合框工具栏、13pt/500 可排序表头、14pt 等宽单元格、复选多选（含全选本页与批量操作条）、列显隐浮层、本地/manual 排序筛选分页、骨架/错误/空态、响应式卡片布局与 32/40/48pt 密度行高。

```tsx
import { signal } from "nsh";
import { ToneBadge, ToneButton, ToneDataTable, type ToneDataTableColumn, type ToneDataTableSort } from "nsh-tone";

type Member = { id: string; name: string; team: string; status: string; commits: number };

const rows: Member[] = [
  { id: "ada", name: "Ada Lovelace", team: "Core", status: "Active", commits: 284 },
  { id: "ben", name: "Ben Carter", team: "Design", status: "Away", commits: 142 },
];

const columns: ToneDataTableColumn<Member>[] = [
  { id: "name", header: "Name", sortable: true, sortValue: (row) => row.name, cell: (row) => row.name },
  { id: "team", header: "Team", cell: (row) => row.team },
  {
    id: "status",
    header: "Status",
    cell: (row) => <ToneBadge tone={row.status === "Active" ? "success" : "warning"} size="sm" label={row.status} />,
  },
  { id: "commits", header: "Commits", align: "right", sortable: true, sortValue: (row) => row.commits, cell: (row) => String(row.commits) },
];

const selected = signal<string[]>(["ada"]);
const sort = signal<ToneDataTableSort | null>(null);
const page = signal(1);

<ToneDataTable
  testID="team"
  accessibilityLabel="Team members"
  data={rows}
  columns={columns}
  getRowId={(row) => row.id}
  searchKeys={["name", "team"]}
  searchPlaceholder="Search people"
  facets={[{ id: "team", label: "Team", getValue: (row) => row.team, options: [
    { value: "Core", label: "Core" },
    { value: "Design", label: "Design" },
  ] }]}
  selectable
  pageSize={4}
  enableColumnVisibility
  sort={sort()}
  onSortChange={sort.set}
  selectedIds={selected()}
  onSelectionChange={selected.set}
  page={page()}
  onPageChange={page.set}
  onRowClick={(row) => console.log("open", row.id)}
  bulkActions={(ids, clear) => (
    <ToneButton variant="secondary" size="xs" label={`Export ${ids.length}`} onPress={clear} />
  )}
/>;
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `data` | `ReadonlyArray<T>` | — | 表格行数据 / manual 模式的当前页。 |
| `columns` | `ReadonlyArray<ToneDataTableColumn<T>>` | — | 列定义（`id`、`header`、`align`、`sortable`、`hideBelowMd`、`sortValue`、`cell`）。 |
| `getRowId` | `(row: T) => string` | `row.id` | 选择与行 key 使用的稳定行 id。 |
| `searchKeys` | `ReadonlyArray<keyof T>` | — | 搜索匹配的字段；同时启用搜索框。 |
| `searchPlaceholder` | `string` | `"Filter..."` / `"筛选..."` | 搜索框占位符与无障碍标签。 |
| `facets` | `ReadonlyArray<ToneDataTableFacet<T>>` | — | facet 过滤器（`id`、`label`、`getValue`、`options`）；渲染多选组合框。 |
| `selectable` | `boolean` | `false` | 启用复选框列、全选本页与选择条。 |
| `density` | `Live<"compact" \| "default" \| "spacious">` | `"default"` | 表头/行高 32/32、36/40、44/48。 |
| `pageSize` | `number` | `10` | 本地每页行数，或 manual 模式的初始/当前页大小。 |
| `onRowClick` | `(row: T) => void` | — | 行按压/点击（及卡片按压）；可交互单元格控件不冒泡。 |
| `bulkActions` | `(selectedIds: string[], clear: () => void) => JSX.Element` | — | 有选中行时显示在选择条中的内容。 |
| `emptyTitle` / `emptyDescription` / `emptyAction` | `string` / `string` / `JSX.Element` | 本地化默认值 | 空态内容。 |
| `error` | `boolean \| string \| null` | — | 真值时显示告警块；字符串覆盖本地化文案。 |
| `onRetry` | `() => void` | — | 在错误块中加入重试按钮。 |
| `locale` | `string` | `"en"` | 默认文案（`zh*` → 中文）与默认错误文案。 |
| `mobileView` | `"cards" \| "scroll"` | `"cards"` | 窄容器展示方式。 |
| `forceMobileView` | `boolean` | `false` | `mobileView="cards"` 时强制使用卡片。 |
| `manual` | `boolean` | `false` | 跳过本地排序/筛选/分页；`data` 原样作为一页。 |
| `totalCount` | `number` | — | manual 模式总行数（用于分页）。 |
| `page` / `onPageChange` | `number` / `(page: number) => void` | 内部 | 受控页码（从 1 起）。 |
| `onPageSizeChange` | `(size: number) => void` | — | 给出时页大小由 `pageSize` 受控并从此回调报告。 |
| `sort` / `onSortChange` | `ToneDataTableSort \| null` / `(next: ToneDataTableSort \| null) => void` | 内部 | 受控排序（`{ id, dir: "asc" \| "desc" }`）；表头按 asc → desc → null 循环。 |
| `searchValue` / `onSearchChange` | `string` / `(q: string) => void` | 内部 | 受控搜索查询。 |
| `facetValues` / `onFacetValuesChange` | `Record<string, string[]>` / `(next) => void` | 内部 | 受控 facet 选择。 |
| `selectedIds` / `onSelectionChange` | `string[]` / `(ids: string[]) => void` | 内部 | 受控复选框选择。 |
| `loading` | `boolean` | `false` | 显示骨架表头/行或骨架卡片。 |
| `enableColumnVisibility` | `boolean` | `false` | 显示 Columns 浮层。 |
| `className` / `class` | `string` | — | 根视图 class（别名）。 |
| `style` / `wrapperStyle` | `Live<ViewStyle>` | — | 根 / 纸卡表面额外样式。 |
| `accessibilityLabel` | `string \| null` | — | NSH 网格的无障碍名称。 |
| `testID` | `string` | — | 根 id；派生 id 见英文文档列表（`-toolbar`、`-search`、`-facet-${id}`、`-reset-filters`、`-columns`、`-columns-popover`、`-col-${id}`、`-selection-bar`、`-selection-count`、`-clear-selection`、`-surface`、`-table`、`-check-${rowId}`、`-select-all`、`-header-${id}`、`-cell-${rowId}-${id}`、`-fade-start/-end`、`-error`、`-retry`、`-empty`、`-empty-reset`、`-skeleton*`、`-cards`、`-card-${rowId}`、`-select-page`、`-total-cards`、`-pagination`）。 |

## ToneNumberField — `number-field` (数字步进框)

ToneNumberField — Tone UI 数字步进框，基于 nsh/base NumberInput + looks/number-field.ts：凹槽输入井、贴边 −/+ 步进按钮（指针 28/32/38、触摸 44pt）、controlsRight 右侧按钮列、prefix/suffix、sm/md/lg、居中/左/右对齐、label/description/error，保留原生步进、本地化数字输入、边界钳制与 spinbutton 无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneNumberField } from "nsh-tone";

const tickets = signal<number | null>(2);
const price = signal<number | null>(19.95);

<ToneNumberField
  label="Tickets"
  description="Up to 10 per order"
  required
  value={tickets()}
  min={1}
  max={10}
  step={1}
  onChange={({ value }) => tickets.set(value)}
/>

<ToneNumberField
  label="Price"
  prefix="$"
  suffix="USD"
  value={price()}
  min={0}
  max={1000}
  step={0.05}
  onChange={({ value }) => price.set(value)}
  onSubmit={({ value }) => save(value)}
/>

<ToneNumberField
  label="Temperature"
  suffix="°C"
  controlsRight
  placeholder="Not set"
  min={-20}
  max={40}
  step={0.5}
  onChange={({ value }) => console.log(value)}
/>

<ToneNumberField
  label="Quantity"
  description="Whole units only"
  error={quantity < 1 ? "Must be at least 1" : undefined}
  value={quantity}
  min={1}
  step={1}
  onChange={({ value }) => setQuantity(value)}
/>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `number \| null` | — | 受控值；数字或 `null`（空），配合 `onChange` |
| `defaultValue` | `number \| null` | — | 非受控初始值（默认空） |
| `min` / `max` | `number \| null` | — | 步进与提交钳制边界；`max < min` 时基座取 `min` |
| `step` | `number` | `1` | 单步增量（Page Up/Down 为 10 步）；非正/非有限值基座回退为 1 |
| `placeholder` | `string` | — | 空框占位文字，并作为无标签时的读屏名回退 |
| `label` | `string` | — | 上方可见标签；`required` 时可见文本追加 ` *` |
| `description` | `string` | — | 帮助行；存在错误消息时视觉上由错误行取代 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示错误行并标红；`true` 仅标红不显示文字；`false`/`null` 无错 |
| `invalid` | `boolean` | `false` | 独立标红（不显示错误行） |
| `required` | `boolean` | `false` | 标签追加 ` *`（仅视觉；基座无 required 状态） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 高度 32 / 36 / 42pt，符号 14 / 16 / 18pt |
| `align` | `"start" \| "center" \| "end"` | `"center"` | 输入文字对齐 |
| `controlsRight` | `boolean` | `false` | 加减按钮放入右侧一列（加在上、减在下）；创建时固定 |
| `prefix` / `suffix` | `string \| JSX.Element` | — | 输入框两侧内容；字符串自动使用静音墨样式，JSX 原样渲染 |
| `disabled` | `boolean` | `false` | 禁用输入与步进；整体 50% 不透明度，读屏报告 disabled |
| `readonly` | `boolean` | `false` | 只读：可选可复制但不可改/步进，按钮禁用，外观不变暗 |
| `onChange` | `(event: { value: number \| null }) => void` | — | 数字读数变化（输入、步进、读屏动作、失焦钳制） |
| `onSubmit` | `(event: { value: number \| null }) => void` | — | 回车：钳制到 `min`/`max` 后的值 |
| `onFocus` / `onBlur` | `() => void` | — | 字段获得/失去焦点（`onBlur` 在钳制后） |
| `accessibilityLabel` | `string \| null` | — | 读屏名称；缺省回退 `label`，再回退 `placeholder` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 追加到外层标签/输入/提示容器 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到输入井框架样式（可覆盖 look） |
| `class` | `string` | — | 追加到输入井框架的类 |
| `testID` | `string` | — | 字段/输入井标识（可 `app.value`/`app.type` 定位）；标签 `${testID}-label`、减号 `${testID}-decrement`、加号 `${testID}-increment`、错误行 `${testID}-error`、描述 `${testID}-description` |

## ToneTransfer — `transfer` (双栏穿梭框)

ToneTransfer — Tone UI 的双栏穿梭框卡片在 NSH 上的实现（bucket B：两个 listbox 面板 + 复选框指示选项行 + 中间操作条）：16pt 圆角卡片与 shadowCard、≥420pt 双栏横排 / 低于阈值纵向堆叠（搜索行、带混合态与计数的全选头按钮、220pt 滚动列表、禁用 45%）、32pt 凹槽搜索井与 accent 聚焦环、32pt 纸面移动按钮与旋转 chevron、方向键/Home/End 循环跳过禁用行、Space/Enter 激活、实时目标 id 注册到 ToneForm；全部颜色来自 tone-* token。

```tsx
import { signal } from "nsh";
import { ToneTransfer, type ToneTransferItem } from "nsh-tone";

const ITEMS: ToneTransferItem[] = [
  { id: "tokens", label: "Design Tokens", description: "Read & export" },
  { id: "deploy", label: "Production Deploy", description: "Cloudflare Pages" },
  { id: "audit", label: "Visual Audit", description: "Automated gate" },
  { id: "drafts", label: "Drafts", description: "Not ready", disabled: true },
];

function ScopePicker() {
  const target = signal<string[]>(["tokens"]);
  return (
    <ToneTransfer
      items={ITEMS}
      value={target()}
      onChange={(next) => target.set(next)}
      style={{ width: 520 }}
    />
  );
}
```

### API — ToneTransfer

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTransferItem>` | — | 可在源/目标面板间移动的所有项，顺序即展示顺序 |
| `value` | `ReadonlyArray<string>` | — | 受控的目标（右/下面板）id 列表 |
| `defaultValue` | `ReadonlyArray<string>` | `[]` | 非受控时的初始目标 id |
| `onChange` | `(nextTargetIds: string[]) => void` | — | 每次移入目标或移回后以新的目标 id 数组调用 |
| `titles` | `readonly [string, string]` | `Available` / `Selected`，或 `可选列表` / `已选列表` | `[源标题, 目标标题]`；同时用作 listbox 与全选按钮的读屏名称 |
| `searchable` | `boolean` | `true` | 两个面板都显示内联搜索框；按 label 或 description 大小写不敏感过滤 |
| `listHeight` | `number` | `220` | 列表主体高度（pt） |
| `disabled` | `boolean` | `false` | 禁用搜索框、全选按钮、选项行和移动按钮；根节点降到 45% 不透明度 |
| `locale` | `Live<string \| undefined>` | `"en"` | 默认文案与读屏文案语言（`zh*` → 中文）：标题、搜索占位/名称、`No items` / `暂无项目`、移动按钮名称 |
| `name` | `string` | — | NSH 扩展：通过 `useToneFormValue` 把实时目标 id 数组注册到最近的 `ToneForm` |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | NSH 扩展：根卡片的读屏名称（不添加 role） |
| `class` / `className` | `string` | — | 根节点类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根卡片样式之上 |
| `testID` | `string` | — | 根测试 ID；派生面板 `-source` / `-target`、头部 `-source-header` / `-target-header`、全选钮 `-source-toggle` / `-target-toggle`、全选指示 `-source-toggle-indicator` / `-target-toggle-indicator`、计数 `-source-count` / `-target-count`、搜索行 `-source-search-row` / `-target-search-row`、字段井 `-source-search-field` / `-target-search-field`、输入框 `-source-search` / `-target-search`、列表 `-source-list` / `-target-list`、滚动 `-source-scroll` / `-target-scroll`、选项 `-source-item-${id}` / `-target-item-${id}`、选项指示 `-source-item-${id}-indicator` / `-target-item-${id}-indicator`、操作钮 `-to-target` / `-to-source`、图标包裹 `-to-target-icon` / `-to-source-icon` |

## ToneThinkingShimmer — `thinking-shimmer` (思考微光文案)

ToneThinkingShimmer — Tone UI 的行内推理/加载状态文案（bucket B：View (animate-pulse) + Text）：14pt/500 muted 单行截断标签加可选 13pt muted 等宽数字已用时长 `N.Ns`，6pt 间距居中行，非减弱动效下以 `animate-pulse` 脉动，置于礼貌（polite）`role="status"` 实时区域；负数/非有限时长隐藏，文本本地化安全，双语文档，深色 muted token。

```tsx
import { ToneThinkingShimmer } from "nsh-tone";

function Thinking() {
  return (
    <ToneThinkingShimmer
      text="Analyzing context and design tokens..."
      elapsedSec={2.4}
    />
  );
}
```

### API — ToneThinkingShimmer

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `text` | `string` | 必填 | 推理/生成期间显示的微光状态标签 |
| `elapsedSec` | `number` | — | 已用秒数，渲染为 `N.Ns`；负数/非有限值隐藏 |
| `class` / `className` | `string` | — | 根附加类（追加在 `animate-pulse` 之后） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到行内行的根样式（NSH 新增） |
| `accessibilityLabel` | `string \| null` | — | 状态区域的无障碍名称覆盖（NSH 新增） |
| `testID` | `string` | — | 根 `testID`；后缀 `-label` 与 `-elapsed` |

## ToneMentionInput — `mention-input` (提及输入框)

ToneMentionInput —— 基于 NSH `nsh/base` Input 与 `Overlay` 的 Tone 光标锚定提及/自动补全输入框（C 类：Input + Popover）：检测光标前的 `@`、`#`、`/` 或自定义触发符（需位于词边界），按 label / value / description / keywords 过滤静态候选池或调用动态 `getItems(trigger, query)`，并在输入光标的 `onCaretMove` 页面坐标处弹出浮动玻璃候选卡（272pt 宽、lg 圆角、34pt 头部、列表最高 224pt / 最低 88pt、触控选项行至少 44pt）。指针按压或上下方向键 + Enter/Tab 替换当前 token，恢复光标并上报选择结果；Escape / 外部按压关闭；IME 组合输入期间关闭并暂停检测；单行 Enter 提交，多行 Enter 换行、Cmd/Ctrl+Enter 提交；接入 ToneForm/Field 上下文并通过 ToneCollapse 展示 danger-ink 行内错误。

```tsx
import { signal } from "nsh";
import { ToneMentionInput, type ToneMentionItem } from "nsh-tone";

const items: ToneMentionItem[] = [
  { id: "u1", trigger: "@", label: "Lin Zhixia", description: "Design Systems", group: "People" },
  { id: "t1", trigger: "#", label: "edge-wal", description: "Single-writer WAL", group: "Topics" },
  { id: "c1", trigger: "/", label: "verify", description: "Run regression suite", group: "Commands" },
];

function Composer() {
  const value = signal("Ask ");
  return (
    <ToneMentionInput
      value={value()}
      onChange={(next) => value.set(next)}
      items={items}
      rows={3}
      accessibilityLabel="Message"
      onSelectMention={(sel) => console.log(sel.insertedText)}
      onSubmit={(next) => console.log("submit", next)}
    />
  );
}
```

### API —— ToneMentionInput

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `string` | — | 受控文本值 |
| `defaultValue` | `string` | `""` | 非受控初始文本 |
| `onChange` | `(value: string) => void` | — | 文本变化（键入、粘贴、提及插入） |
| `items` | `ReadonlyArray<ToneMentionItem>` | `[]` | 静态候选池，按触发符与查询过滤 |
| `getItems` | `(trigger, query) => ReadonlyArray<ToneMentionItem>` | — | 动态提供者，优先于 `items` |
| `triggers` | `ReadonlyArray<ToneMentionTrigger>` | `["@", "#", "/"]` | 激活的触发字符 |
| `formatInsert` | `(item, trigger) => string` | `` `${trigger}${value ?? label} ` `` | 自定义插入 token |
| `onSelectMention` | `(selection: ToneMentionSelection) => void` | — | 选中候选时触发 |
| `onSubmit` | `(value: string) => void` | — | 单行 Enter（弹层关闭）或多行 Cmd/Ctrl+Enter（弹层关闭） |
| `multiline` | `boolean` | `true` | 多行文本域或单行输入框 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 输入框尺寸 |
| `rows` | `number` | `3` | 多行最小行数（决定最小高度） |
| `maxSuggestions` | `number` | `8` | 候选行上限 |
| `placeholder` | `string` | 本地化 | 占位文本 |
| `emptyLabel` | `string` | 本地化 | 空态文案 |
| `maxLength` | `number` | — | 输入字符上限 |
| `disabled` | `boolean` | `false` | 禁止编辑、聚焦与弹层 |
| `readOnly` | `boolean` | `false` | 可聚焦但忽略编辑与弹层 |
| `required` | `boolean` | 取自 field | 接受；仅在受支持的校验/无障碍元数据中体现 |
| `error` | `string \| boolean \| null` | — | 错误消息（同时标记 invalid）或 invalid 标志；`false` 清除继承表单错误的显示 |
| `id` | `string` | field controlId | 原生输入 id |
| `name` | `string` | field name | 表单取值键与表单错误查找 |
| `locale` | `string` | NSH 语言 | placeholder/空态/头部/列表框默认文案语言 |
| `aria-label` | `string` | — | 覆盖无障碍名称 |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | 覆盖 invalid 状态 |
| `aria-describedby` | `string` | — | 附加描述 |
| `aria-labelledby` | `string` | field 标签 id | 抑制 placeholder 兜底名称 |
| `aria-required` | `boolean \| "true" \| "false"` | — | 为对齐而接受 |
| `className` / `class` | `string` | — | 外层包装的 class |
| `inputClassName` / `inputClass` | `string` | — | Input 的 class |
| `style` / `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 额外外层样式（按顺序合并） |
| `inputStyle` | `Live<InputStyle \| undefined>` | — | 覆盖于 look 之上的输入框样式 |
| `accessibilityLabel` / `ariaLabel` | `string \| null` | — | NSH 拼写的 `aria-label` |
| `accessibilityDescription` | `string \| null` | — | 额外读屏描述兜底 |
| `testID` | `string` | — | 输入框 test id；弹层/列表/头部/选项/分组/空态/错误使用后缀 |

## ToneCallout — `callout` (提示框)

ToneCallout — Tone UI 知识库提示框（bucket B：View/Text）：6 种语义色调（neutral/info/success/warning/destructive/danger 别名/ai）+ variant 别名、与 Alert 共用的提示纸面（16pt continuous 圆角）、本地化默认标题（Note/Info/Tip/Warning/Critical/AI Note；备注/信息/提示/警告/严重/智能建议）、可选 JSX 标题或 title={null} 无标题行、14pt/600 字距标题 + 14pt/400 正文 + 13pt/500 弱化正体出处、可折叠标题触发钮与旋转箭头（Collapsible reveal、受控/非受控 open）、标题行 action 与 28×28 ghost 关闭钮、alert/status 角色与深色 token。

```tsx
import { ToneCallout } from "nsh-tone";

function Docs() {
  return (
    <>
      <ToneCallout tone="info" title="Caching tip" collapsible>
        Pass ETag headers on polling endpoints to avoid transferring unchanged payloads.
      </ToneCallout>
      <ToneCallout tone="neutral" cite="Release Runbook · v2.4">
        Only measurable latency belongs in an SLO.
      </ToneCallout>
    </>
  );
}
```

### API — ToneCallout

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `tone` | `ToneCalloutTone` | `"neutral"` | 语义色调；`danger` 解析为 `destructive` |
| `variant` | `ToneCalloutVariant` | — | `tone` 的别名，仅在省略 `tone` 时生效 |
| `title` | `string \| JSX.Element \| null` | 本地化色调标题 | 标题；`null` 隐藏标题行并使用无标题布局 |
| `icon` | `ToneIconName \| JSX.Element` | 按色调默认 | 前导图标；内置名 15pt 并按色调着色，JSX 原样 |
| `action` | `JSX.Element` | — | 标题行（或无标题行）尾部操作 |
| `cite` | `string \| JSX.Element` | — | 正文下方出处标注，渲染为 `— cite` |
| `children` | `string \| JSX.Element` | — | 正文；字符串套 14pt/400 secondary 样式，JSX 原样 |
| `collapsible` | `boolean` | `false` | 有标题布局下标题作为正文折叠触发钮 |
| `open` | `boolean` | — | 折叠模式下的受控展开状态 |
| `defaultOpen` | `boolean` | `true` | 非受控初始展开状态 |
| `onOpenChange` | `(open: boolean) => void` | — | 触发钮请求切换，参数为 next |
| `dismissible` | `boolean` | `false` | 显示 ghost 关闭钮并收起整张卡片 |
| `onDismiss` | `() => void` | — | 关闭钮按压（随后卡片收起） |
| `role` | `ToneCalloutRole` | destructive 为 alert | 覆盖可访问性角色 |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 标题与 `Dismiss callout` 文案语言（`zh*`） |
| `accessibilityLabel` | `string \| null` | — | 可读名覆盖 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到纸面样式 |
| `class` / `className` | `string` | — | 纸面附加类名 |
| `testID` | `string` | — | 根为 `testID`；图标 `-icon`、标题 `-title`、触发钮 `-trigger`（`-chevron`）、尾部 `-trailing`、关闭钮 `-dismiss`、正文包裹 `-body-wrap`、正文 `-body`、出处 `-cite` |

## ToneAlert — `alert` (提示条)

ToneAlert — Tone UI 的内联提示条（bucket B：View/Text）：6 种语义色调（neutral/info/success/warning/destructive/danger 别名/ai）、3 种变体（default/outline/soft）、14/10pt 内边距 + 16pt continuous 圆角纸面、15pt 图标 + 14pt/600 标题 + 14pt/400 正文、可选 action 与 ghost 关闭钮（28×28）、base Collapsible 弹簧收起、受控/非受控 open、role alert/status（静态省略 role）、中文关闭文案、深色 token。

```tsx
import { ToneAlert, ToneButton } from "nsh-tone";

function Notices() {
  return (
    <>
      <ToneAlert tone="info" title="Heads up">
        Changes take effect after saving.
      </ToneAlert>
      <ToneAlert
        tone="destructive"
        title="Archived"
        action={<ToneButton size="xs" variant="secondary" label="Undo" />}
      >
        handbook-v3 archived; public links paused.
      </ToneAlert>
      <ToneAlert tone="warning" title="Quota" dismissible onDismiss={() => undefined}>
        Monthly export quota has reached 85%.
      </ToneAlert>
    </>
  );
}
```

### API — ToneAlert

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `tone` | `ToneAlertTone` | `"neutral"` | 语义色调；`danger` 别名解析为 `destructive` |
| `variant` | `ToneAlertVariant` | `"default"` | `default` 纸面 / `outline` 透明 / `soft` 语义浅底 |
| `title` | `string \| JSX.Element` | — | 标题；字符串套用 14pt/600 样式，JSX 原样 |
| `icon` | `ToneIconName \| JSX.Element` | 按色调默认 | 前导图标；内置名 15pt 并按色调着色，JSX 原样 |
| `children` | `string \| JSX.Element` | — | 正文；字符串套用 14pt/400 secondary 样式，JSX 原样 |
| `action` | `JSX.Element` | — | 尾部操作（撤销/升级等） |
| `dismissible` | `boolean` | `false` | 显示 ghost 关闭钮并启用收起动画 |
| `open` | `boolean` | — | 受控可见性；提供后即使未 dismissible 也走 Collapsible |
| `defaultOpen` | `boolean` | `true` | 非受控初始可见性（仅 dismissible 或受控时生效） |
| `onOpenChange` | `(open: boolean) => void` | — | 关闭按钮触发，参数为 `false` |
| `onDismiss` | `() => void` | — | 关闭按钮按压后回调（在 `onOpenChange` 之后） |
| `live` | `boolean` | `false` | 非破坏性动态提示用 `role="status"` 播报 |
| `role` | `ToneAlertRole` | 按 tone/live | 覆盖可访问性角色（`alert` / `status` / `none`） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 关闭按钮文案语言（`zh*` → `关闭提示`） |
| `accessibilityLabel` | `string \| null` | — | 提示区域读屏名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到纸面样式 |
| `class` / `className` | `string` | — | 纸面附加类名 |
| `testID` | `string` | — | 根为 `testID`；图标 `-icon`、文字列 `-body-wrap`、标题 `-title`、正文 `-body`、尾部 `-trailing`、关闭钮 `-dismiss` |

## ToneFilterBar — `filter-bar` (条件筛选条)

ToneFilterBar — Tone UI 的条件筛选条，基于 NSH `View`、`Text`、`Scroll`、`ToneButton`、`ToneInput`、`TonePopover`、`ToneSegmentedControl` 与 `ToneIcon`（B 类组合件，目录名 "Filter Bar" 条件筛选条）：可选已保存视图条（「视图」标签、sm 分段控件含「全部」与各视图及其规则数、幽灵删除按钮、保存视图弹层）位于 28pt `radii.md` 规则芯片行之上（subtle 字段段、可循环运算符段、180pt 上限取值触发器、`x` 移除段），多规则时前置等宽 `且 AND` / `或 OR` 切换；`添加筛选` 弹层（属性芯片、运算符芯片、文本 / 单选 / 多选 / 区间取值编辑器与主色添加按钮）与逐芯片行内编辑弹层；规则、逻辑、已保存视图与当前视图均可受控或非受控，中英文案。

### API — `ToneFilterBar`

| 属性 | 类型 | 说明 |
|---|---|---|
| `fields` | `ReadonlyArray<ToneFilterFieldDef>` | 字段定义（`id`、`label`，可选 `type`、`operators`、带可选 `dotColor` 的 `options`、`placeholder`） |
| `rules` | `ReadonlyArray<ToneFilterRule>` | 受控规则（`{ id, fieldId, operator, value }`）；非受控时使用 `defaultRules` |
| `defaultRules` | `ReadonlyArray<ToneFilterRule>` | 非受控初始规则（默认无） |
| `onChange` | `(rules: ToneFilterRule[]) => void` | 规则变更（添加、循环、编辑、移除、清空、选择视图） |
| `logic` | `"and" \| "or"` | 受控组合方式；内部默认 `"and"` |
| `onLogicChange` | `(logic: "and" \| "or") => void` | 切换逻辑；在 `logic` 非受控时也会让切换出现 |
| `savedViews` | `ReadonlyArray<ToneSavedView>` | 视图条中的视图（`{ id, label, rules, deletable? }`）；本地保存视图追加在后 |
| `activeViewId` | `string \| null` | 受控当前视图；内部默认无 |
| `onSelectView` | `(view: ToneSavedView \| null) => void` | 选择视图或删除当前视图（null） |
| `allowSaveView` | `boolean = false` | 有规则时提供 `保存视图` 弹层 |
| `onCreateView` | `(label: string, rules: ToneFilterRule[]) => void` | 确认保存；未提供时追加并选中本地视图 |
| `onDeleteView` | `(viewId: string) => void` | 确认删除；未提供时移除本地视图 |
| `locale` | `string` | 文案语言（`zh*` 中文，其余英文）；未设时取 NSH `locale()` |
| `accessibilityLabel` | `string \| null` | 根分组读屏名称（NSH 增补） |
| `class` / `className` | `string` | 根节点额外类名 |
| `testID` | `string` | 前缀；后缀见下 |
| `style` | `Live<ViewStyle>` | 最后合并的根节点额外样式 |

## ToneBanner — `banner` (通栏公告)

ToneBanner — Tone UI 的通栏公告条（bucket B：View/Text）：6 种语义色调（neutral/info/success/warning/destructive/danger 别名/ai）、default/accent/solid 三变体、sm/md 内边距、仅上下 1pt 边无圆角、15pt 图标 + 可换行的基线行（14pt/600 标题 + 14pt/400 正文）、尾部 action 与 28×28 ghost 关闭钮、sticky 吸顶、base Collapsible 弹簧收起、受控/非受控 open、role alert/region（无标题省略 role）、中文关闭文案、深色 token。

```tsx
import { ToneBanner, ToneButton } from "nsh-tone";

function Announcements() {
  return (
    <>
      <ToneBanner tone="info" title="Update available" dismissible onDismiss={() => undefined}>
        v3.4 runtime is live with automatic region failover.
      </ToneBanner>
      <ToneBanner
        tone="destructive"
        title="Sync paused"
        action={<ToneButton size="xs" variant="secondary" label="Undo" />}
      >
        handbook-v3 has unresolved conflicts; publishing paused.
      </ToneBanner>
      <ToneBanner tone="success" variant="accent" sticky title="Release live">
        All 46 handbook pages passed build checks.
      </ToneBanner>
    </>
  );
}
```

### API — ToneBanner

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `tone` | `ToneBannerTone` | `"neutral"` | 语义色调；`danger` 别名解析为 `destructive` |
| `variant` | `ToneBannerVariant` | `"default"` | `default` 纸面 / `accent` 语义浅底 / `solid` 实心条 |
| `size` | `ToneBannerSize` | `"md"` | `sm` 上下 6pt / `md` 上下 10pt |
| `title` | `string \| JSX.Element` | — | 标题；字符串套用 14pt/600 样式，JSX 原样 |
| `icon` | `ToneIconName \| JSX.Element` | 按色调默认 | 前导图标；内置名 15pt 并按色调着色，JSX 原样 |
| `children` | `string \| JSX.Element` | — | 正文；字符串套用 14pt/400 secondary 样式，JSX 原样 |
| `action` | `JSX.Element` | — | 尾部操作（撤销/详情等） |
| `dismissible` | `boolean` | `false` | 显示 ghost 关闭钮并启用收起动画 |
| `open` | `boolean` | — | 受控可见性；提供后即使未 dismissible 也走 Collapsible |
| `defaultOpen` | `boolean` | `true` | 非受控初始可见性 |
| `onOpenChange` | `(open: boolean) => void` | — | 关闭按钮触发，参数为 `false` |
| `onDismiss` | `() => void` | — | 关闭按钮按压后回调（在 `onOpenChange` 之后） |
| `sticky` | `boolean` | `false` | 吸顶于滚动容器顶部，层级 `tone-z-sticky` |
| `role` | `ToneBannerRole` | 按 tone/标题 | 覆盖可访问性角色（`alert` / `region` / `status` / `none`） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 关闭按钮文案与回退名语言（`zh*`） |
| `accessibilityLabel` | `string \| null` | — | 地标读屏名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到表面样式 |
| `class` / `className` | `string` | — | 表面附加类名 |
| `testID` | `string` | — | 根为 `testID`；图标 `-icon`、文字组 `-copy`、标题 `-title`、正文 `-body`、尾部 `-trailing`、关闭钮 `-dismiss`、收起 wrapper `-wrap` |

## ToneAvatar — `avatar` (头像)

ToneAvatar / ToneAvatarGroup —— Tone UI 的身份与在线状态头像适配到 NSH：由名称（或显式 seed）经 FNV-1a 哈希选出 8 套 orb 调色板（Graphite Stone / Cobalt Studio / Glacier Pine / Indigo Ink / Vermilion Accent / Warm Ochre / Claret Dust / Slate Mist），回退层把低调表面与边框按 16% 混向 orb 色，首字母（CJK 取末字或后两字，拉丁取首尾词首 / 驼峰大写 / 前两字母并大写）以 42% orb 色混向 ink；无首字母或 `showInitials={false}` 时绘制两层 radial-gradient 光球 + 1pt 38/64 细环 + 4.4/64 高光点；五档尺寸 xs 24 / sm 28 / md 32（默认）/ lg 40 / xl 48pt，首字母 12 / 12 / 13 / 14 / 15pt（500 字重），圆角 circle 或 squircle（作用域半径轴 sm → md → md → lg → xl，1pt 边框）；照片用 NSH `Image` 覆盖，加载中与失败时回退始终可见；在线状态点 online success / busy danger / away warning / offline faint，直径 6 / 8 / 8 / 10 / 12pt，1.5pt surface 环，squircle 向外悬出 2pt，状态标签按 10 种语言本地化（en / zh / ja / zh-tw / ko / fr / de / es / pt / ar）并支持覆盖；根节点 `role="image"`、读屏名称含状态；`ToneAvatarGroup` 默认 sm、6pt 重叠、最多 4 人、2pt surface 环、圆角裁剪、悬停上移 2pt（减弱动效关闭）与 `+N` 等宽溢出药丸；全部颜色来自 token 与 look helper（零颜色字面量）。

### API —— ToneAvatar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` | `string` | 必填 | 名称：首字母回退、默认种子与读屏名称基础 |
| `src` | `string \| ImageAsset` | — | 照片来源；加载中与失败时保留回退 |
| `seed` | `string` | `name` | 显式确定性种子（优先于名称） |
| `size` | `ToneAvatarSize`（`xs \| sm \| md \| lg \| xl`） | `"md"` | 五档尺寸（24 / 28 / 32 / 40 / 48pt） |
| `shape` | `ToneAvatarShape`（`circle \| squircle`） | `"circle"` | 圆形或超椭圆圆角（作用域半径轴） |
| `status` | `ToneAvatarStatus`（`online \| busy \| away \| offline`） | — | 在线状态点与读屏标签 |
| `statusLabel` | `string` | 本地化标签 | 覆盖状态读屏文本 |
| `locale` | `string` | NSH `locale()` | 状态标签语言 |
| `showInitials` | `boolean` | `true` | `false` 时强制绘制光球 |
| `compactInitials` | `boolean` | `xs`/`sm` 为 `true` | 首字母单字 / 末字模式 |
| `className` / `class` | `string` | — | 根节点额外 class（两者都给时 `className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 额外根样式，最后合并 |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string \| null` | — | 读屏名称覆盖（非空值优先） |
| `testID` | `string` | — | 根节点 testID；派生后缀见下表 |

### API —— ToneAvatarGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `readonly ToneAvatarGroupItem[]` | 必填 | 成员列表；`ToneAvatarGroupItem = { name, src?, seed?, showInitials? }` |
| `max` | `number` | `4` | 最多显示头像数；其余计入 `+N`（非有限/负值按 0，向下取整） |
| `size` | `ToneAvatarGroupSize`（`xs \| sm \| md \| lg`） | `"sm"` | 组尺寸 |
| `shape` | `ToneAvatarShape` | `"circle"` | 圆 / 超椭圆圆角 |
| `showInitials` | `boolean` | `true` | 对所有成员的头像首字母设置，可被成员项覆盖 |
| `locale` | `string` | NSH `locale()` | 透传给成员头像 |
| `className` / `class` | `string` | — | 根节点额外 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 额外根样式 |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string \| null` | — | 提供时根节点作为 `role="group"` 暴露 |
| `testID` | `string` | — | 根节点 testID；派生后缀见下表 |

## ToneChartCard — `chart-card` (图表卡片)

ToneChartCard —— Tone UI 的标准化分析图表容器适配到 NSH：`.tone-card` 纸面（surface-card、1pt tone-border、radii.lg、20pt 内边距、shadowCard），可换行头部左侧为标题块（15pt/600 墨色标题、−0.015em 字距，可选 14pt muted 副标题，可选 25pt/600 等宽墨色指标及上方 tone 徽章增量），右侧为尾部控件——调用方 controls、由 tableData.headers 驱动的 sm ToneSegmentedControl 图表 ↔ 数据表切换、以及调用 onExportCsv 的 secondary CSV ToneButton；下方主体按优先级依次为静态 200pt subtle 加载骨架（两个 12pt 胶囊宽 64/80 与八根底对齐柱 42/68/54/84/62/92/74/58%，顶部 radii.sm 圆角）、180pt 无边框 subtle 空态井（radii.lg、40pt 图标块、15pt/600 标题、14pt muted 描述、role="status"）、条纹数据表（subtle 表头行 + tone-border 分隔线、细线行分隔、12×8 单元格、首列起对齐其余止对齐、row/cell 角色）或调用方图表 children，最后为 tone-border-subtle 细线上方的可选页脚。

### API —— `ToneChartCard`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `string` | 头部标题（15pt/600 墨色，单行） |
| `subtitle` | `string` | 可选副标题，位于标题下 |
| `metric` | `string \| number` | 可选 25pt/600 等宽指标读数 |
| `delta` | `string` | 可选增量徽章文案，位于指标旁 |
| `deltaTone` | `"success" \| "danger" \| "destructive" \| "neutral"` | 徽章色调（`danger`/`destructive` → danger，`success` 或省略 → success，其余 → neutral） |
| `controls` | `JSX.Element` | 调用方控件，置于尾部控件组开头 |
| `loading` | `boolean` | 用 200pt 加载骨架替代主体 |
| `empty` | `boolean` | 用 180pt 空态井替代主体（优先于表格与 children） |
| `emptyTitle` | `string` | 空态标题覆盖；默认本地化 "No chart data" / "暂无可视化数据" |
| `emptyDescription` | `string` | 可选空态描述 |
| `tableData` | `{ headers: string[]; rows: (string \| number)[][] }` | 启用图表 ↔ 数据表切换与数据表视图的数据集 |
| `defaultView` | `"chart" \| "table" = "chart"` | 存在 `tableData` 时的初始视图 |
| `onExportCsv` | `() => void` | 渲染 CSV 按钮并处理点击 |
| `footer` | `JSX.Element \| string` | 细线上方的页脚内容；`undefined`/`null`/`""` 隐藏 |
| `locale` | `string` | 文案语言（`en` / `zh*`）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根的附加 class |
| `testID` | `string` | 前缀；子节点使用 `-header`、`-title-block`、`-title`、`-subtitle`、`-metric-row`、`-metric`、`-delta`、`-controls`、`-view`（项 `-item-chart` / `-item-table`）、`-export`、`-body`、`-loading`（`-loading-header-0/1`、`-loading-bar-0..7`）、`-empty`（`-empty-icon`、`-empty-title`、`-empty-description`）、`-table-wrap`、`-table`、`-table-head`、`-th-<i>`、`-tr-<r>`、`-td-<r>-<c>`、`-footer`、`-footer-text` |
| `style` | `ViewStyle` | 最后合并的根附加样式 |
| `children` | `JSX.Element` | 非加载、空态、表格视图时显示的图表主体 |

## ToneImageCompare — `image-compare` (图像对比滑块)

ToneImageCompare — Tone UI 的细线前后图像对比滑块，基于 NSH `View`、`Text`、`Image` 与 `Canvas` 图标（目录名 "Image Compare" 图像对比滑块，registry item `lightbox`）：`aspectRatio` 画框（默认 `16 / 10`、`radii.lg` 16pt 连续圆角、1pt `tone-border`、`tone-bg-recessed` 填充、裁切）内以下层「后图」与上层「前图」叠加，前图沿当前分割轴以 `clipPath: inset()` 裁切；13pt/500 纸面角标（`beforeLabel` 左上、`afterLabel` 右上）、1pt 纸面细线中轴与 32pt 不透明 `move-horizontal` 手柄（拖动时放大 1.1）、加载失败源的 `image-off` 兜底、指针按下 / 拖动（`PanResponder`）擦洗、双击复位、`ArrowLeft` / `ArrowRight`（垂直时 `ArrowUp` / `ArrowDown`）与 `Home` / `End` 键盘步进（Shift 为 1%）、`role="adjustable"` 滑块语义与 increment / decrement 动作、受控或非受控百分比、`disabled` 与中英文案。

### API — `ToneImageCompare`

| 属性 | 类型 | 说明 |
|---|---|---|
| `beforeSrc` / `afterSrc` | `string \| ImageAsset` | 前（左 / 上）与后（右 / 下）图像源 |
| `beforeAlt` / `afterAlt` | `string` | 读屏名（默认 `beforeLabel` / `afterLabel` / 本地化默认） |
| `beforeLabel` / `afterLabel` | `string` | 角标（左上 / 右上） |
| `value` | `number` | 受控分割百分比 `0..100` |
| `defaultValue` | `number = 50` | 非受控初始分割；也是双击复位目标 |
| `onValueChange` | `(percentage: number) => void` | 每次拖动 / 按下 / 键盘变化时触发 |
| `orientation` | `"horizontal" \| "vertical" = "horizontal"` | 分割轴 |
| `step` | `number = 5` | 方向键步进（Shift 为 1） |
| `aspectRatio` | `string \| number = "16 / 10"` | 画框宽高比（`"16 / 10"`、`"1.6"` 或数字） |
| `locale` | `Live<string \| undefined>` | 文案区域（`zh*` 中文）；回退到 NSH `locale()` |
| `accessibilityLabel` | `string` | 中轴读屏名 |
| `disabled` | `boolean = false` | 忽略交互，0.45 透明度 |
| `class` / `className` | `string` | 根画框附加类名 |
| `style` | `Live<ViewStyle>` | 根画框上合并的附加样式 |
| `testID` | `string` | 根 testID；后缀见下 |

## ToneReasoningPanel — `reasoning-panel` (推理过程面板)

ToneReasoningPanel —— Tone UI 的可折叠 AI 推理卡片，适配到 NSH View、`nsh/base` Button/Collapsible、ToneSpinner 与 ToneIcon：22pt 圆角 surface 卡片，全宽标题按钮（14/10pt 内边距、12pt 间距、44pt 触控最小高度、焦点环）在 `thinking` 时显示 14pt muted 旋转指示器与单行 14pt/500 等宽数字呼吸标签，从 `durationSec` 起每 100ms 跳动 `Reasoning · N.Ns`（中文 `深度推理中 · N.Ns`），在 `done` 时切换为 14pt muted 对勾与 `Thought for N.Ns`（中文 `已思考 N.N 秒`）；显式 `title` 覆盖耗时标签；标题按钮切换展开主体（1pt `tone-border-subtle` 上边线、360pt 最大高度纵向滚动、16/12pt 内边距、2pt `tone-border` 起始竖线、14pt 缩进、8pt 间距），内含两位数字编号步骤（`01.` 等宽数字 faint、14pt muted 1.625 行高文本、6pt 间距）与可选内容槽；非受控面板在进入 `thinking` 时自动展开，并在 `thinking` → `done` 后 240ms 自动收起。

### API —— `ToneReasoningPanel`

| 属性 | 类型 | 说明 |
|---|---|---|
| `status` | `"thinking" \| "done"` | `thinking` 实时跳动耗时 + 旋转指示器；`done` 固定对勾 + 基础时长 |
| `title` | `string` | 标题覆盖；省略则使用本地化耗时标签 |
| `durationSec` | `number = 0` | 基础耗时秒数；思考中实时增长；状态/时长变化时重置 |
| `steps` | `ReadonlyArray<string>` | 展开主体中的编号步骤（为空/省略时不渲染） |
| `content` | `JSX.Element \| string` | 步骤下方的可选内容（字符串或 JSX；假值时不渲染） |
| `defaultOpen` | `boolean` | 非受控初始展开（默认：思考中展开，完成收起） |
| `open` | `boolean` | 受控展开状态；切换只通过 `onOpenChange` 上报 |
| `onOpenChange` | `(open: boolean) => void` | 标题按钮切换面板时调用（自动过渡不调用） |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根节点额外类名 |
| `testID` | `string` | 根 testID；槽位后缀见下 |
| `style` | `ViewStyle` | 最后合并的根样式 |

## ToneSoundProvider — `sound` (微声效反馈)

ToneSoundProvider — Tone UI 微声效反馈层，基于 NSH Sound：内存合成六种语义音效（click/toggle/open/close/success/error）WAV，零二进制资源；统一 toneSound 控制器负责预加载、惰性加载排队、静音、主音量/单次音量与速率钳制、失败隔离与卸载释放。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneSoundProvider, toneSound } from "nsh-tone";

const enabled = signal(true);
const volume = signal(0.7);

// 应用根部挂载一次（不占布局）
<ToneSoundProvider
  enabled={enabled()}
  volume={volume()}
  onPlay={(e) => console.log(e.name, e.volume, e.rate)}
  onError={(e) => console.warn(e.name, e.code)}
  onReady={() => console.log("six tones loaded")}
/>

<ToneButton label="Save" onPress={() => toneSound.play("click")} />
<ToneButton label="Save changes" onPress={() => toneSound.play("success", { rate: 1.1 })} />
<ToneButton label="Mute" onPress={() => enabled.set(false)} />
```

### Props（ToneSoundProvider）

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | — | 应用内容；provider 自身不渲染布局 |
| `enabled` | `Live<boolean \| undefined>` | — | 响应式总开关；提供时随变化调用 `setEnabled`（省略则交给 `toneSound.setEnabled`） |
| `volume` | `Live<number \| undefined>` | — | 响应式主音量 0–1；提供时随变化调用 `setVolume`（省略则交给 `toneSound.setVolume`） |
| `sounds` | `Partial<Record<ToneSoundName, string \| Uint8Array>>` | — | 按名称覆盖内置合成音效 |
| `preload` | `boolean` | `true` | 挂载时预加载全部六种；`false` 时首次播放惰性加载 |
| `onPlay` | `(event: ToneSoundPlayEvent) => void` | — | 音效成功开始播放；事件为 `{ name, volume, rate }`（生效值） |
| `onError` | `(error: ToneSoundError) => void` | — | 加载或播放失败；同时写入 `toneSound.error()` |
| `onReady` | `() => void` | — | 本轮预加载完成（含部分/全部失败或平台不可用），每代 provider 最多一次 |

### API（toneSound / useToneSound）

| 成员 | 类型 | 说明 |
|---|---|---|
| `play(name, options?)` | `(name: ToneSoundName, options?: ToneSoundPlayOptions) => boolean` | 已解码时立即播放并返回 true；未加载时启动加载，完成后若仍开启则按当时选项自动播放一次并返回 false；禁用、不可用、失败、非法名称或有效音量为 0 返回 false |
| `stop(name?)` | `(name?: ToneSoundName) => void` | 停止指定音效或全部已解码音效（调用 `Sound.stop`） |
| `preload()` | `() => Promise<void>` | 检查可用性并加载尚未加载/未失败的音效；`ready()` 置 true 后触发 `onReady` |
| `setEnabled(v)` / `enabled()` | `(v: boolean) => void` / `() => boolean` | 总开关；关闭时停止全部已加载音效并清空播放 |
| `setVolume(v)` / `volume()` | `(v: number) => void` / `() => number` | 主音量 0–1（钳制；非有限值忽略） |
| `ready()` | `() => boolean` | 最近一次 `preload()` 是否完成（含失败/不可用） |
| `unavailable()` | `() => boolean` | 平台是否报告无法播放声音 |
| `loadedCount()` | `() => number` | 当前内存中已解码的内置音效数量（0–6） |
| `error()` | `() => ToneSoundError \| null` | 最近一次加载/播放错误；成功清理/释放后为 null |
| `dispose()` | `() => void` | 停止并释放全部已解码音效，清空加载/失败/错误状态与 `ready`（保留开关/音量/来源配置） |

## ToneToc — `toc` (文档目录)

ToneToc — Tone UI 的文档目录（bucket B：View + Scroll + scrollValue 思路）：显式 items、10 + depth×12 缩进、13pt/400 行（触摸 14pt / 44pt）、active/hover 浮层与 sharedElement 弹簧指示器、徽章药丸、desktop 隐藏滚动条 Scroll + 滚动监听（offsets + 响应式 scrollY + scrollRef 跳转）、窄屏 sticky 玻璃触发条 + ToneSheet 触摸目录、中文/英文文案、RTL、深色 token。

```tsx
import { signal, type ScrollRef } from "nsh";
import { Scroll } from "nsh";
import { ToneToc, type ToneTocItem } from "nsh-tone";

function DocsPage() {
  const active = signal("overview");
  const scrollY = signal(0);
  const scrollRef = signal<ScrollRef | null>(null);
  const items: ToneTocItem[] = [
    { id: "overview", title: "Overview", depth: 0 },
    { id: "auth", title: "Authentication", depth: 1 },
    { id: "limits", title: "Rate Limits", depth: 1, badge: "v2" },
  ];
  return (
    <View style={{ flexDirection: "row", gap: 16 }}>
      <Scroll
        ref={(node: ScrollRef) => scrollRef.set(node)}
        onScroll={(e) => scrollY.set(e.offset.y)}
        style={{ flex: 1 }}
      >
        {/* sections… */}
      </Scroll>
      <ToneToc
        items={items}
        offsets={[0, 300, 620]}
        scrollY={scrollY()}
        scrollRef={scrollRef()}
        activeId={active()}
        onActiveChange={active.set}
        locale="en"
      />
    </View>
  );
}
```

### API — ToneToc

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTocItem>` | — | 显式目录条目；空数组时不渲染 |
| `activeId` | `string` | — | 受控激活节 id；省略则内部维护 |
| `onActiveChange` | `(id: string) => void` | — | 激活节变化（点击、滚动监听、回退）时回调；去重 |
| `onItemClick` | `(item: ToneTocItem) => void` | — | 每次点击条目（桌面或触摸）回调原条目 |
| `title` | `string \| null` | `On this page` / `本页目录` | 标题与地标默认名；`null` 隐藏桌面标题并改用 `Contents`/`目录` 触发条与 `Table of contents`/`页内目录` 地标名 |
| `offsets` | `ReadonlyArray<number>` | — | 与 `items` 对齐的内容 Y 偏移；启用滚动监听（配 `scrollY`）与自动跳转（配 `scrollRef`） |
| `scrollY` | `number` | — | 响应式内容滚动偏移；与 `offsets` 共同驱动 ScrollSpy |
| `scrollRef` | `ScrollRef \| null` | — | 内容 `Scroll` ref；点击条目时滚动到 `offset − scrollOffset` |
| `scrollOffset` | `number` | `80` | 滚动监听阈值与跳转预留偏移 |
| `mobileTrigger` | `boolean` | `true` | 窄窗口（`width < 768`）自动切到 sticky 触发条 + 底部 sheet |
| `forceMobileTrigger` | `boolean` | `false` | 忽略视口宽度强制使用移动布局 |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 文案语言（`zh*` → 中文）与 RTL 方向判断 |
| `ariaLabel` | `string` | — | 导航地标读屏名（优先于标题与 `accessibilityLabel`） |
| `accessibilityLabel` | `string \| null` | — | NSH 别名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根地标样式 |
| `class` / `className` | `string` | — | 根地标附加类名 |
| `testID` | `string` | — | 根为 `testID`；桌面：`-header`、`-title`、`-scroll`、`-list`、`-item-${id}`（`-label`、`-badge`、`-badge-text`）、`-indicator`；移动：`-trigger`（`-trigger-title`、`-trigger-separator`、`-trigger-active`、`-trigger-chevron`）、`-sheet`（ToneSheet 内容 `${testID}-sheet-content`、标题 `-sheet-title`、关闭 `-sheet-close`）、`-sheet-scroll`、`-sheet-list`；触摸行沿用 `-item-${id}`（桌面与移动互斥渲染） |

## ToneFileDropzone — `file-dropzone` (文件拖拽上传)

ToneFileDropzone — Tone UI 文件拖拽上传区，基于 NSH onFileDrop/onFileDragEnter/onFileDragLeave、Picker.pickFiles 与 looks/file-dropzone.ts：虚线拖拽面（22pt 圆角、拖入 accent-soft 填充与 accent 边 + 1.01 缩放、无效 danger 边、禁用 45%）、36pt 上传徽标、自动 hint、点击/Enter/Space 选择文件（accept/maxSizeBytes/maxFiles/multiple 校验与拒收公告）、可控上传队列（排队/上传中/完成/失败 + 预览/类型/状态徽标、进度条、错误行、重试/移除按钮）、中英文案与深色；全部颜色来自 tone-* token。

```tsx
import { signal } from "nsh";
import { ToneFileDropzone, type ToneUploadFile } from "nsh-tone";

function Uploads() {
  const files = signal<ToneUploadFile[]>([
    { id: "1", name: "tokens.json", size: "18 KB", progress: 100 },
  ]);
  return (
    <ToneFileDropzone
      files={files()}
      accept=".json,.png,image/*"
      maxSizeBytes={5 * 1024 * 1024}
      maxFiles={6}
      onFilesSelected={(picked) =>
        files.update((prev) => [
          ...prev,
          ...picked.map((f, i) => ({
            id: `u-${prev.length + i}`,
            name: f.name,
            size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
            progress: 100,
            status: "done" as const,
          })),
        ])
      }
      onRemoveFile={(id) => files.set(files().filter((f) => f.id !== id))}
    />
  );
}
```

### API — ToneFileDropzone

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `files` | `Live<ReadonlyArray<ToneUploadFile>>` | 必填 | 调用方持有的队列（虚拟化受控组件） |
| `onAddFiles` | `(names: string[]) => void` | — | 被接受文件的名称（在 `onFilesSelected` 之后调用） |
| `onFiles` | `(names: string[]) => void` | — | 同上（Tone 的第二个名称回调） |
| `onFilesSelected` | `(files: ToneSelectedFile[]) => void` | — | 被接受的文件对象（先于 `onAddFiles` / `onFiles` 调用） |
| `onReject` | `(rejected: ToneRejectedFile[]) => void` | — | 被 `accept` / `maxSizeBytes` / `maxFiles` 拒绝的文件与原因 |
| `onRemoveFile` | `(id: string) => void` | 必填 | 点击某行移除按钮（调用方负责从 `files` 删除） |
| `onRetryFile` | `(id: string) => void` | — | 失败行的重试按钮（仅 `error` 状态且提供时显示） |
| `accept` | `Live<string \| undefined>` | — | 允许的后缀 / MIME 规则列表，逗号分隔，如 `".png,image/*,application/pdf"`；不区分大小写；`*` 与 `*/*` 接受任意 |
| `maxSizeBytes` | `Live<number \| undefined>` | — | 单文件字节上限；超过即拒收（`maxSize`）并传入选择器 `maxSize` |
| `maxFiles` | `Live<number \| undefined>` | — | `files` 最大条目数；剩余槽位 `max(0, maxFiles - files.length)`，超出拒收（`maxFiles`） |
| `multiple` | `Live<boolean \| undefined>` | `true` | 是否允许多个文件；`false` 时只保留第一个有效文件 |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用拖拽面与队列按钮（45% 不透明度、不可聚焦、忽略点击、非拖放目标） |
| `error` | `Live<string \| boolean \| null \| undefined>` | — | 非空字符串 → 危险边 + `role="alert"` 错误行；任意真值（含 `true`）→ 仅危险边；`false` / `null` 无外部错误 |
| `id` | `string` | — | 拖拽面 `nativeID`；错误行 `nativeID` 为 `${id}-err` |
| `name` | `string` | — | 仅接受以对齐 Tone API（NSH 无隐藏表单输入） |
| `hint` | `Live<string \| undefined>` | — | 自定义提示文案；未给时由 `accept` / `maxSizeBytes` / `maxFiles` 自动拼接（`undefined` 才自动，空字符串保留） |
| `locale` | `Live<string \| undefined>` | `"en"` | 标题、占位、提示、状态 meta、拒绝消息、公告与按钮读屏名（`zh*` → 中文） |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | 拖拽面读屏名称（否则由内部标题+提示文本合成） |
| `accessibilityHint` | `string \| null` | — | 拖拽面读屏提示 |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | 危险边别名（不产生错误文案） |
| `aria-describedby` | `string \| null` | — | 无错误文案时成为拖拽面 `accessibilityDescription` |
| `aria-labelledby` | `string \| null` | — | 仅接受以对齐 Tone API（NSH 无 DOM id 关联） |
| `class` / `className` | `string` | — | 根列类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根列样式 |
| `testID` | `string` | — | 根 testID；拖拽面 `-zone`、错误行 `-error`（文本 `-error-text`）、队列 `-list`、条目 `-item-${safeId(file.id)}`（派生 `-icon` / `-preview` / `-name` / `-meta` / `-progress` / `-error-text` / `-retry` / `-remove`；非字母数字转 `_`） |

## ToneTooltip — `tooltip` (文字提示)

ToneTooltip — Tone UI 文字提示在 nsh/base Tooltip 上的实现：包裹触发元素、悬停延迟/键盘聚焦即显、label + shortcut 快捷键提示或富内容、placement/align/offset/margin/delay、受控/非受控开关、Tone 纸面气泡与无障碍语义。

```tsx
import { ToneButton, ToneTooltip } from "nsh-tone";

<ToneTooltip label="Copy link" shortcut="⌘K" delay={400}>
  <ToneButton size="sm" variant="secondary" label="Copy" />
</ToneTooltip>

<ToneTooltip
  placement="right"
  rich
  content={
    <View style={{ gap: 2 }}>
      <Text style={{ fontSize: 13 }}>Shipped yesterday</Text>
      <Text style={{ fontSize: 12 }}>Arriving Friday</Text>
    </View>
  }
>
  <ToneButton variant="ghost" label="Order 1024" />
</ToneTooltip>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | 必填 | 触发元素（按钮、图标等），提示包裹在其外层视图上 |
| `label` | `string` | — | 气泡文本（未提供 `content` 时使用） |
| `content` | `JSX.Element` | — | 自定义气泡内容，替代 `label`/`shortcut` |
| `shortcut` | `string` | — | label 后的快捷键提示（如 `⌘K`） |
| `open` | `boolean` | — | 受控显示；未给时由基座管理 |
| `defaultOpen` | `boolean` | `false` | 非受控初始显示 |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | 首选方向（自动翻面） |
| `align` | `"start" \| "center" \| "end"` | `"center"` | 沿该边对齐 |
| `offset` | `number` | `6` | 触发器与气泡间距 |
| `margin` | `number` | `8` | 与安全区边缘的距离 |
| `delay` | `number` | `500` | 指针停留毫秒数；键盘聚焦立即显示；`Infinity` 仅由 `open` 控制 |
| `disabled` | `boolean` | `false` | 禁用提示（悬停/聚焦均不显示；`open` 仍可强制显示） |
| `rich` | `boolean` | `false` | 纵向富内容布局（`tooltipLook({ rich: true })`） |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 悬停/聚焦开关事件（reason 为 `hover` 或 `focus`） |
| `onOpen` / `onClose` | `() => void` | — | 显示 / 消失（含应用主动关闭） |
| `testID` | `string` | — | 触发器包装 `${testID}-trigger`；气泡 `${testID}`；label 文本 `${testID}-label` |
| `wrapperStyle` | `ViewStyle` | `{ alignSelf: "flex-start" }` | 触发器包装样式 |
| `style` / `class` | 样式 / 类名 | — | 气泡追加样式（覆盖 `tooltipLook`）/ 类名 |

## ToneDropdownMenu — `dropdown-menu` (下拉菜单)

ToneDropdownMenu — Tone UI 下拉菜单在 nsh/base Menu 上的实现：声明式 items（动作/复选/单选/分组标题/分隔线）、图标与快捷键、危险与禁用状态、保持展开与单选关闭、弹层/手机 sheet、键盘导航/typeahead 与无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDropdownMenu } from "nsh-tone";

const sidebar = signal(true);
const sort = signal("name");
<ToneDropdownMenu
  trigger={<ToneButton variant="secondary" label="Actions" />}
  items={[
    { id: "new", label: "New file", icon: "plus", shortcut: "⌘N", onSelect: createFile },
    { id: "paste", label: "Paste", icon: "copy", shortcut: "⌘V", disabled: true },
    { type: "separator" },
    {
      id: "sidebar",
      type: "checkbox",
      label: "Show sidebar",
      checked: sidebar(),
      keepOpen: true,
      onSelect: () => sidebar.set(!sidebar()),
    },
    { id: "sort-label", type: "label", label: "Sort by" },
    { id: "sort-name", type: "radio", label: "Name", checked: sort() === "name", onSelect: () => sort.set("name") },
    { id: "sort-date", type: "radio", label: "Date modified", checked: sort() === "date", onSelect: () => sort.set("date") },
    { type: "separator" },
    { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: remove },
  ]}
/>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `trigger` | `JSX.Element` | 必填 | 打开菜单的触发器（通常为 `ToneButton`） |
| `items` | `ReadonlyArray<ToneMenuItem>` | 必填 | 行定义数组（见下表），可响应式更新（如复选状态） |
| `open` | `boolean` | — | 受控展开；未给时基座自行管理 |
| `defaultOpen` | `boolean` | `false` | 非受控初始展开 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 弹层形态（桌面弹层、手机 sheet） |
| `placement` / `align` | `"bottom"` / `"start"` | — | 弹层方向与对齐（默认 `bottom` + `start`） |
| `offset` / `margin` | `number` | `4` / `8` | 与触发器间距 / 安全区边距 |
| `closeOnPressOutside` | `boolean` | `true` | 外部点击是否关闭（桌面继续传递到指针下控件） |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 打开/关闭事件（触发 `triggerPress`、选择 `select`、取消 `cancel`、外部 `pressOutside`）；受控时同步 `open` |
| `onOpen` / `onClose` | `() => void` | — | 显示 / 消失 |
| `onCancel` | `() => void` | — | 用户尝试关闭但未选择（Escape、外部点击、遮罩） |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | 弹层实际落位 |
| `onSelect` | `(item: ToneMenuItem) => void` | — | 任一行被选择后触发（在行自身 `onSelect` 之后） |
| `testID` | `string` | — | 根标识；行 `${testID}-${item.id}`，分隔线 `${testID}-separator-${index}` |
| `style` / `class` | 样式 / 类名 | — | 追加到弹层样式（`menuPopupLook` 之上）/ 弹层类名 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim` 遮罩（sheet 形态） |

### Props

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `id` | `string` | — | 稳定标识（用于 testID 与 `onSelect` 回调；行类型建议提供） |
| `type` | `"item" \| "checkbox" \| "radio" \| "separator" \| "label"` | `"item"` | 行类型 |
| `label` | `string` | — | 行文本（`"label"` 为分组标题） |
| `icon` | `ToneIconName` | — | 前置图标 |
| `shortcut` | `string` | — | 右侧快捷键/备注文本 |
| `disabled` | `boolean` | `false` | 禁用行（不可按压，读屏 disabled，45% 透明） |
| `destructive` | `boolean` | `false` | 危险操作（文字/图标 `tone-danger-ink`，附加 `data-destructive`） |
| `checked` | `boolean` | `false` | 复选/单选行的勾选状态 |
| `keepOpen` | `boolean` | `false` | 选择后保持菜单展开（设置开关）；默认关闭 |
| `onSelect` | `() => void` | — | 行被选择时回调 |

## TonePullRefresh — `pull-refresh` (下拉刷新)

TonePullRefresh — Tone UI 的下拉刷新列表包装组件，基于 NSH `View`、`Scroll`、`PanResponder` + `AnimatedValue`、`nsh/base` `Button`、`ToneIcon` 与 `ToneSpinner`（B 类组合件，目录名 "Pull Refresh" 下拉刷新）：相对定位、裁剪的容器内包含可选的流内刷新按钮（`-refresh`，`showRefreshButton` 时显示）或为键盘 / 读屏准备的兜底按钮（收起时是 1×1、透明度 0 的角落 `sr-only`，聚焦后变为距顶部 8pt 的居中浮层）、不弹跳的 `Scroll`（`-scroll`，内容 `-content` 随阻尼下拉下移）以及固定在顶部 z 10、`pointerEvents: none`、`accessibilityLiveRegion: "polite"` 的 48pt 指示器（`-indicator`，以 `pull − 48` 从上方滑出，并随 `min(1, pull / max(1, min(threshold, 48)) × 1.25)` 淡入）。在列表顶部向下拉过 6pt 死区（触摸或笔；鼠标需 `allowMouse`）会阻尼为 `maxPull × (1 − exp(−(dy − 6) / (maxPull × 1.35)))`（默认阈值 64、maxPull 104）；越过阈值时文案切为 松手刷新 / `Release to refresh`，14pt `refresh-cw` 图标（`secondary`）随下拉从 0° 转到 180°（减弱动效下为 0°）。未达阈值松手回弹到 0；达到或越过阈值松手——或按下刷新按钮——进入 `refreshing`（下拉刷新 / 松手刷新 / 刷新中，`Pull to refresh` / `Release to refresh` / `Refreshing`，按钮 刷新内容 / `Refresh content`，均可逐项覆盖），下拉固定在 48 并以 `sm` `ToneSpinner` 取代图标，等待 `onRefresh()` 后回到 0 与空闲态（gentle 弹簧 320/34/1；减弱动效下 120ms `out` 补间；瞬时节直接设置）。失败的 `onRefresh` 同样会回落；`disabled` 或刷新中拒绝下拉与按钮。`locale`、`refreshing`（受控）、`class`/`className`、`testID` 与 `style` 为 NSH 增补。

### API — `TonePullRefresh`

| 属性 | 类型 | 说明 |
|---|---|---|
| `onRefresh` | `() => Promise<void> \| void` | 下拉越过阈值松手或按下刷新按钮时执行；返回 Promise 时刷新态保持到它结束 |
| `threshold` | `number = 64` | 触发刷新的阻尼下拉距离（有限正数） |
| `maxPull` | `number = 104` | 阻尼下拉的渐近上限（有限正数） |
| `disabled` | `boolean` | 拒绝下拉与刷新按钮；按钮报告禁用并降到 0.45 |
| `allowMouse` | `boolean = false` | 同时响应桌面鼠标拖动（默认保留鼠标选字与滚动） |
| `showRefreshButton` | `boolean = false` | 在列表上方流内常显刷新按钮，取代收起后聚焦露出的兜底按钮 |
| `pullingLabel` | `string` | 未达阈值下拉时的文案（默认 下拉刷新 / `Pull to refresh`） |
| `releaseLabel` | `string` | 达到阈值后的文案（默认 松手刷新 / `Release to refresh`） |
| `refreshingLabel` | `string` | 刷新中的文案（默认 刷新中 / `Refreshing`） |
| `refreshButtonLabel` | `string` | 空闲时刷新按钮的文案（默认 刷新内容 / `Refresh content`） |
| `locale` | `string` | 文案语言（`zh*` → 中文）；未设时取 NSH `locale()` |
| `refreshing` | `boolean` | 受控刷新态（NSH 增补）：指示器、spinner、文案与按钮跟随此值，而非组件自己的刷新过程 |
| `children` | `JSX.Element \| JSX.Element[]` | 滚动且随下拉平移的列表内容 |
| `class` / `className` | `string` | 容器额外类名 |
| `testID` | `string` | 容器 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的容器额外样式 |

## ToneSelect — `select` (下拉选择)

ToneSelect — Tone UI 下拉选择在 nsh/base Select 上的实现：凹槽触发器、旋转 chevron、可搜索/可清除弹层、分组选项与描述/图标、label/description/error、受控/非受控、invalid/disabled 与无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneSelect } from "nsh-tone";

const plan = signal<string | null>("pro");
<ToneSelect
  label="套餐"
  required
  description="随时可更改"
  placeholder="选择套餐"
  options={[
    { value: "basic", label: "Basic", description: "个人项目" },
    { value: "pro", label: "Pro", description: "成长团队" },
    { value: "team", label: "Team", description: "联系销售", disabled: true },
  ]}
  value={plan()}
  onChange={(e) => plan.set(e.value)}
/>

<ToneSelect label="食物" searchable cleanable placeholder="选择食物"
  options={FOODS} value={food()} onChange={(e) => food.set(e.value)} />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` | `ToneSelectOption[]` | 必填 | `{ value, label, description?, group?, icon?, disabled? }` |
| `value` / `defaultValue` | `string \| null` | — | 受控值 / 非受控初值（`null` 为未选） |
| `onChange` | `(e: { value: string \| null }) => void` | — | 与 `nsh/base` 相同的事件（清空时为 `null`） |
| `onValueChange` | `(value: string \| null) => void` | — | 便捷回调 |
| `placeholder` | `string` | `"Select…"` | 未选时触发器文字（faint 色） |
| `emptyText` | `string` | `"No results"` | 搜索无结果文案 |
| `label` / `description` / `error` / `invalid` / `required` | 同表单族 | — | 标签（必填 `*`）/说明/错误（alert 行）/无效/必填 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 触发器高度 32 / 36 / 42pt，字号 13 / 14 / 15pt，图标 14/16/18 |
| `disabled` | `boolean` | `false` | 禁用：触发器 50% 不透明度，不可打开，读屏 disabled |
| `searchable` | `boolean` | `false` | 弹层顶部搜索框（过滤标题/关键词） |
| `searchPlaceholder` | `string` | — | 搜索框占位符（同时作为其读屏名） |
| `cleanable` | `boolean` | `false` | 有值时显示清除按钮（`Clear`），点击清空为 `null` 且不打开列表 |
| `open` / `onOpenChange` | `boolean \| null` / `(e: { open }) => void` | — | 受控打开状态 / 打开状态变化 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 弹层形态（桌面弹层、触摸 sheet） |
| `placement` / `align` / `offset` / `margin` | `"bottom"` / `"start"` / `4` / `8` | — | 弹层定位 |
| `accessibilityLabel` | `string \| null` | `label` | 触发器读屏名称（combobox 角色） |
| `testID` | `string` | — | Select 根标识；触发器 `${testID}-trigger`，文字 `${testID}-label`，搜索框 `${testID}-search` |
| `style` / `triggerStyle` / `wrapperStyle` / `class` | 样式 | — | 触发器追加样式 / 触发器覆盖 / 外层 / 类 |

## ToneInlineEdit — `inline-edit` (行内编辑)

ToneInlineEdit — Tone UI 点击即编辑的行内文本组件，基于 NSH Button + Input(keymap/effect/signal) 与 looks/inline-edit.ts inlineEditLook：静止态透明触发按钮（悬停底色、铅笔提示、成功闪色）、编辑态 Tone 输入井（1pt 控制色边 + 双层焦点环、校验失败 danger 边）、sm/md/lg/display 字阶、单行隐藏镜像定宽、多行 rows 最小高度与 onContentSizeChange 自动增高、校验/trim/allowEmpty、同步或异步 onSave（spinner 锁 + 错误胶囊）、Escape/Cancel 取消、Enter/Cmd+Ctrl+Enter/失焦提交规则、IME 组合保护、中英 locale 与无障碍标签、底部取消/保存胶囊（指针 24pt / 触控 44pt）。

```tsx
import { signal, Text, View } from "nsh";
import { ToneInlineEdit } from "nsh-tone";

function DocumentHeader() {
  const title = signal("Q3 Infrastructure Roadmap");
  const summary = signal("Multi-region database failover and edge cache rollout.");
  return (
    <View style={{ gap: 6 }}>
      <ToneInlineEdit
        size="lg"
        value={title()}
        selectAllOnFocus
        validate={(next) => (next.length < 3 ? "Title needs at least 3 chars" : null)}
        onSave={title.set}
        placeholder="Enter document title..."
      />
      <ToneInlineEdit
        multiline
        rows={2}
        value={summary()}
        onSave={summary.set}
        placeholder="Add summary..."
      />
    </View>
  );
}
```

### API

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | — | 受控文本；编辑中 `draft` 与 `value` 分离，提交成功（或父层在 `onSave` 中更新）后显示新值；外部 `value` 变化在非编辑态同步 |
| `defaultValue` | `string` | `""` | 非受控初始文本 |
| `onChange` | `(value: string) => void` | — | 编辑时每次草稿变化回调（含 IME 结束后的提交） |
| `onSave` | `(value: string) => void \| Promise<void>` | — | 提交回调；执行时先校验/trim，若返回 Promise 则进入保存态（spinner、按钮与输入禁用）直到 resolve；reject 显示错误信息并保持编辑态（优先用 `Error.message`，否则本地化「Failed to save」/「保存失败，请重试」） |
| `onCancel` | `() => void` | — | Escape 或取消按钮取消时回调 |
| `onEditingChange` | `(editing: boolean) => void` | — | 进入/退出编辑态回调 |
| `validate` | `(value: string) => string \| null \| undefined` | — | 返回非空字符串则阻止提交并显示该错误；再次输入会清除错误 |
| `multiline` | `boolean` | `false` | 多行模式 |
| `rows` | `number` | 自动（1 行最小） | 多行初始最小行数；最小高度 = `max(1, floor(rows)) × lineHeight + 2×padY + 2`（md 两行 57pt） |
| `submitOnEnter` | `boolean` | `false` | 多行模式：`true` 时普通 Enter 提交、Shift+Enter 换行；`false` 时 Enter 换行、`Cmd/Ctrl+Enter` 提交 |
| `submitOnBlur` | `boolean` | `true` | 输入框失焦时提交（保存中或按下控制按钮期间除外） |
| `showControls` | `boolean` | `true` | 编辑时显示底部取消/保存图标按钮胶囊；`false` 时仍会在有错误时显示错误行 |
| `showEditIcon` | `boolean` | `true` | 静止态提示图标：触控始终显示；指针平台在悬停或聚焦触发按钮时显示；禁用/只读时始终隐藏 |
| `trim` | `boolean` | `true` | 提交前去除首尾空白 |
| `allowEmpty` | `boolean` | `true` | 是否允许提交空串；`false` 时空值报本地化错误「Value cannot be empty」/「内容不能为空」 |
| `selectAllOnFocus` | `boolean` | `false` | 进入编辑时全选文本；否则光标置于末尾 |
| `size` | `"sm" \| "md" \| "lg" \| "display"` | `"md"` | 字阶与内边距见下表 |
| `placeholder` | `string` | — | 输入占位符；也作为静止空值时的回退文本（`emptyText` 优先） |
| `emptyText` | `string` | — | 静止空值显示文本；优先级 `emptyText` → `placeholder` → 本地化「Click to edit...」/「点击输入内容...」 |
| `maxLength` | `number` | — | 透传 `Input` 的最大长度 |
| `disabled` | `boolean` | `false` | 静止触发按钮禁用（45% 透明度、拒绝按压） |
| `readOnly` | `boolean` | `false` | 触发按钮不进入编辑、无悬停底色与提示图标；仍可聚焦 |
| `id` | `string` | — | 透传为触发/输入框 `nativeID`，错误胶囊 `nativeID` 为 `${id}-err` |
| `name` | `string` | — | 仅保留 Tone API 形态；NSH 无隐藏表单字段 |
| `"aria-label"` / `accessibilityLabel` | `string` | — | 触发按钮读作 `"${label}: ${value}"`（本地化「Click to edit: …」/「点击编辑：…」）；输入框读作 label 本身（缺省「Edit text」/「编辑内容」） |
| `"aria-describedby"` / `accessibilityHint` | `string` | — | 作为输入框 `accessibilityDescription` 与触发按钮 `accessibilityHint`；有错误时错误文本优先 |
| `locale` | `string` | `"en"` | `zh*` 时使用中文标签、空态与错误文案 |
| `class` / `className` | `string` | — | 追加到根 View |
| `displayClassName` | `string` | — | 追加到静止触发按钮 |
| `inputClassName` | `string` | — | 追加到输入框 |
| `style` | `Live<ViewStyle>` | — | 合并到根 View 样式（margin/flex/width） |
| `testID` | `string` | — | 静止触发与编辑输入共用 `testID`（如 `app.press(id)`/`app.type(id)` 可直接使用）；根为 `${testID}-root`，编辑盒 `${testID}-edit`，文本 `${testID}-text`，提示图标 `${testID}-pencil`，控制行 `${testID}-controls`，取消/保存 `${testID}-cancel` / `${testID}-save`，错误 `${testID}-error`，保存 spinner `${testID}-spinner` |

## ToneInlineReview — `inline-review` (行内修订审阅)

ToneInlineReview —— Tone UI 的 AI 行内句子修订卡片，适配到 NSH View、`nsh/base` Link、ToneBadge、ToneButton 与 ToneIcon：16pt 圆角 `.tone-card`，可换行元信息栏（subtle 填充、1pt `tone-border-subtle` 底线、16×10pt 内边距；compact 12×8）包含 13pt `cpu` 图标 + 14pt/500 ink 状态标签（`建议修改` / `已应用修改` / `已恢复原文`，英文 Suggested Edit / Edit Applied / Reverted to Original）、可选 sm 圆角置信度徽章（`Conf. 96%` / `置信度 70%`，≥85% success、≥60% warning、其余 neutral，等宽数字）与可选来源芯片（安全 href 渲染为带 11pt `arrow-up-right` 图标与 160pt 标签上限的链接芯片，否则为 muted 180pt 上限的普通芯片）；右侧操作组按状态切换 ghost 忽略 + primary 接受（`pending`）、secondary 一键撤回（`accepted`）、secondary 重新应用（`reverted`）；主体（16×14 内边距；compact 12×10）在待审时渲染词级差异（删除片段 `tone-danger-soft` 底 / `tone-danger-ink` 字与 60% 透明度 `tone-danger` 删除线、新增片段 `tone-success-soft` 底 / `tone-success-ink` 字、相同片段为 14pt `tone-ink` 1.68 行高），已接受显示建议文本，已恢复显示 secondary 原文；可选理由位于 8pt 上边距与 subtle 顶线之下；状态支持受控（`status`）/非受控（`defaultStatus`），并通过 `onStatusChange` / `onAccept(proposed)` / `onRevert(original)` 上报。

### API —— `ToneInlineReview`

| 属性 | 类型 | 说明 |
|---|---|---|
| `original` | `string` | 原始基准文本 |
| `proposed` | `string` | AI 建议替换文本 |
| `confidence` | `number` | 0..1 或 0..100 分数；非法/省略则隐藏徽章 |
| `source` | `{ label: string; href?: string }` | 来源芯片；安全 href 渲染为链接芯片 |
| `status` | `"pending" \| "accepted" \| "reverted"` | 受控状态；覆盖内部状态 |
| `defaultStatus` | `"pending" \| "accepted" \| "reverted" = "pending"` | 非受控初始状态 |
| `onStatusChange` | `(status: ToneInlineReviewStatus) => void` | 每次状态更新时调用 |
| `onAccept` | `(proposed: string) => void` | 点击接受 / 重新应用时调用，传入 `proposed` |
| `onRevert` | `(original: string) => void` | 点击忽略 / 撤回时调用，传入 `original` |
| `rationale` | `string \| JSX.Element` | 句子下方的可选理由（字符串或 JSX） |
| `compact` | `boolean = false` | 紧凑密度（元信息栏 12×8、主体 12×10） |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根节点额外类名 |
| `testID` | `string` | 根 testID；槽位后缀见下 |
| `style` | `ViewStyle` | 最后合并的根样式 |

## ToneMorphCard — `morph-card` (形变卡片)

ToneMorphCard — Tone UI 的共享元素形变卡片（bucket C：View/Text + NSH Dialog + sharedBounds + LayoutAnimation 弹簧）：`.tone-card` 触发卡（14pt 标题、13pt 等宽 tabular meta、14pt muted 摘要、可选角标）展开为居中悬浮对话框（popover 纸面、22pt 连续圆角、shadowPopover，16pt 视口留白，最大宽 384/448/512/576）；全动效下经 Dialog 根内两阶段 sharedBounds 克隆（320/34/1 gentle 弹簧，370ms 落定）滑移并交叉淡化内容；源/目标宽高比差异超过 1.25× 自动切换 clip/scale 防拉伸（0.96→1 / 0.97 退出）；scrim 180/120ms、详情上移 6pt + 40ms stagger；减弱动效 120ms 淡入淡出、瞬时直切；role dialog、焦点陷阱与归还、Esc/返回/遮罩/关闭钮关闭、受控 open、RTL、深浅色 token。

```tsx
import { signal } from "nsh";
import { ToneMorphCard } from "nsh-tone";

function AuditCards() {
  const open = signal(false);
  return (
    <ToneMorphCard
      id="token-audit"
      title="Design token audit"
      meta="Updated today"
      summary="Unified optical tokens and keyboard polish across every surface."
      detail="All semantic colour, radius, shadow and motion parameters derive from a single schema."
      open={open()}
      onOpenChange={open.set}
    />
  );
}
```

### API — ToneMorphCard

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `id` | `string` | — | 本卡片共享边界键（组件实例内自动加作用域前缀） |
| `title` | `string` | — | 触发卡与对话框标题；对话框无障碍名称（除非 `accessibilityLabel`） |
| `meta` | `string` | — | 标题下 13pt 等宽 tabular muted 元数据 |
| `summary` | `string \| JSX.Element` | — | 触发卡摘要；字符串样式化，JSX 原样渲染 |
| `detail` | `string \| JSX.Element` | — | 展开对话框正文；字符串样式化，JSX 原样渲染 |
| `badge` | `string \| JSX.Element` | — | 头栏右侧角标（卡片与对话框均显示）；字符串样式化为 13pt/500 secondary |
| `open` | `Live<boolean \| undefined>` | — | 受控打开状态；不传时组件自管 |
| `onOpenChange` | `(open: boolean) => void` | — | 触发卡打开或关闭请求（关闭钮/遮罩/Esc/返回）时回调；受控外部改 `open` 不触发 |
| `maxWidth` | `Live<"sm" \| "md" \| "lg" \| "xl" \| undefined>` | `"md"` | 对话框面板最大宽度 384/448/512/576pt |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 关闭文案（任意 `zh*` →「关闭」，否则 "Close"）与 RTL 语言推断 |
| `rtl` | `Live<boolean \| undefined>` | 由 `locale` 推断 | 强制 RTL 方向与头栏镜像（NSH 新增） |
| `className` / `class` | `string` | — | 根包装附加类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根包装样式（NSH 新增；常用于设宽度） |
| `accessibilityLabel` | `string \| null` | — | 覆盖触发卡与对话框的无障碍名称 |
| `testID` | `string` | — | 根/触发卡 testID；后缀见下 |

## ToneVirtualDataGrid — `virtual-data-grid` (虚拟滚动网格)

ToneVirtualDataGrid —— Tone UI 的虚拟化数据网格适配到 NSH：桌面端用单个横向 `Scroll` 包裹 36pt 表头、NSH 原生纵向虚拟化 `List`（40pt 行，可选可测量内联子行）和 36pt 汇总页脚，卡片表面采用 16pt 连续圆角、1pt 边框与 shadowCard；固定列（选择 42pt、展开 38pt 及初始左/右固定数据列）通过相对 `left` 偏移跟随横向滚动位置保持不动，边缘用 border-strong；工具栏提供全局搜索、列筛选弹层（文本/多选选项）、活跃筛选标签+清除、列显示弹层、排序、列宽调整、固定切换；支持受控/非受控多选（选择当前筛选结果、浮动选择栏 + bulkActions）、可展开子行、列 footer 函数（接收筛选并排序后的行）、加载骨架、空状态/无匹配状态、暗色/亮色 token；窄容器（<768pt 窗口或 <560pt 容器，或 `forceMobile`）切换为虚拟化移动卡片列表（主字段标题、两列次要字段、行号、展开详情、`hideOnMobile`、`mobileCardRender` 自定义卡片、全选当前结果）；`en`/`zh*` 内置文案；全部颜色来自 token 与 look helper（零颜色字面量）。

### API — `ToneVirtualDataGrid<TData>`

| 属性 | 类型 | 说明 |
|---|---|---|
| `data` | `T[]` | 行数据 |
| `columns` | `ToneVirtualGridColumn<T>[]` | 列定义：`id, header, accessorKey?, accessorFn?(row,index), cell?(row,value), footer?: 节点或 (rows)=>节点, size=150, minSize=84, maxSize=520, align?, sortable?, resizable?, pinnable?, hideable?（默认 true）, filterable?, filterOptions?, numeric?, hideOnMobile?` |
| `getRowId` | `(row,index)=>string` | 稳定行 id（默认 `row.id`，否则索引） |
| `height` | `number=440` | 桌面卡片高度（含表头/页脚内部区域） |
| `rowHeight` | `number=40` | 行高与虚拟化估算值 |
| `subRowHeight` | `number=120` | 保留的估算参数（NSH `List` 动态测量子行） |
| `mobileCardHeight` | `number=118` | 移动卡片虚拟化估算高度（实际列表项为 +10 gap） |
| `overscan` | `number=10` | 保留参数（原生 `List` 自带窗口化策略） |
| `enableFiltering` | `boolean=true` | 全局搜索 |
| `enableColumnFilters` | `boolean?` | 列筛选总开关（未传时按列 `filterable`/`filterOptions` 自动判断） |
| `enableSorting` | `boolean=true` | 排序 |
| `enableResizing` | `boolean=true` | 列宽调整 |
| `enablePinning` | `boolean=true` | 固定列控制与切换 |
| `enableColumnVisibility` | `boolean=false` | 列显示弹层 |
| `initialColumnVisibility` | `Record<string, boolean>` | 初始列显隐 |
| `initialSorting` | `{id, desc?}[]` | 初始排序（取首项） |
| `initialPinning` | `{left?,right?,start?,end?}` | 初始固定列 |
| `selectable` | `boolean=false` | 多选 + 浮动栏 |
| `selectedRowIds` / `defaultSelectedRowIds` | `string[]` | 受控/非受控选择 |
| `onSelectionChange` | `(ids:string[])=>void` | 选择变化 |
| `bulkActions` | `(ids, clear)=>节点` | 浮动栏动作 |
| `renderSubRow` | `(row)=>节点` | 展开详情 |
| `defaultExpandedRowIds` | `string[]` | 初始展开 |
| `showFooter` | `boolean=false` | 显示页脚（任一列有 footer 自动开启） |
| `loading` / `skeletonRows` | `boolean` / `number=8` | 骨架状态与行数 |
| `searchPlaceholder` | `string` | 搜索占位 |
| `onRowClick` | `(row)=>void` | 行点击 |
| `mobileCardRender` | `(row,index)=>节点` | 自定义移动卡片 |
| `forceMobile` | `boolean` | 强制移动/桌面模式 |
| `toolbarRight` | `节点` | 工具栏右侧插槽 |
| `emptyTitle` / `emptyDescription` | `string` | 空状态覆盖 |
| `locale` | `string` | `en`/`zh*`；默认 NSH `locale()` |
| `testID` | `string` | 根 id；子部件以 `${testID}-...` 为前缀 |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneFloatingBar — `floating-bar` (悬浮操作条)

ToneFloatingBar — Tone UI 的底部选择/操作坞在 NSH 上的实现（bucket B：View + LayoutAnimation）：floating 玻璃药丸、主色计数药丸 + 支持文案、包裹式操作行、24pt 幽灵清除钮、Enter/Exit 弹性运动、计数变更原生 LayoutAnimation、inline / fixed 底部居中停靠（安全区 + 软键盘）、可选 Escape 清除、全部颜色来自 tone-* token。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneFloatingBar } from "nsh-tone";

function SelectionDock() {
  const count = signal(3);
  return (
    <ToneFloatingBar
      open={count() > 0}
      count={count()}
      label="selected"
      onClear={() => count.set(0)}
      dismissOnEscape
    >
      <ToneButton size="xs" variant="secondary" label="Archive" />
      <ToneButton size="xs" variant="ghost" label="Tag" />
    </ToneFloatingBar>
  );
}
```

### API — ToneFloatingBar

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 是否显示；false→true 入场、true→false 出场（初始即 true 静止显示，不播入场） |
| `count` | `number` | — | 选中项数量，显示在主色计数药丸中；未设置时整个计数组（含 `label`）隐藏；变化触发 LayoutAnimation 宽度动画 |
| `label` | `string` | — | 计数旁的状态文案（如 `selected` / `项已选`）；仅在有 `count` 时显示 |
| `onClear` | `() => void` | — | 设置后显示幽灵清除钮并在按压时调用；配合 `dismissOnEscape` 时 Escape 也调用（不自动改 `open`） |
| `dismissOnEscape` | `boolean` | `false` | 打开且提供 `onClear` 时绑定窗口级 Escape → `onClear`（默认关闭，避免非模态条劫持 Escape） |
| `ariaLabel` | `string` | `Floating action bar` / `浮动操作栏` | 区域读屏名覆盖 |
| `children` | `JSX.Element \| JSX.Element[]` | — | 计数组之后的操作按钮等内容，放在包裹式内容行中（gap 8、可换行） |
| `position` | `ToneFloatingBarPosition` | `"inline"` | 行内流或窗口底部居中固定停靠 |
| `bottomOffset` | `Live<number \| undefined>` | `20` | 固定停靠的基础底部偏移（pt）；实际底部 = `max(bottomOffset + 安全区底部, 16 + 软键盘高度)` |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 内置文案语言；`zh*` → 中文（`浮动操作栏` / `清除选择`） |
| `clearLabel` | `string` | `Clear selection` / `清除选择` | 清除钮读屏名覆盖 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到药丸表面样式之上（margin、width、背景等） |
| `class` / `className` | `string` | — | 药丸表面附加类名 |
| `testID` | `string` | — | 药丸本身为 `testID`；固定停靠包裹层 `-dock`、计数组 `-count`、计数药丸 `-count-pill`、数字 `-count-value`、文案 `-label`、操作行 `-content`、清除钮 `-clear` |

## ToneFloatingDock — `floating-dock` (悬浮栏)

ToneFloatingDock —— Tone UI 的浮动玻璃胶囊坞，适配到 NSH `nsh/base` `Tabs`/`Tab`、`Input`、`Tooltip` 与 `Button`（桶 A）：`fit-content` 的换行行位于 `zIndex: tone-z-dock`（40），间距 6pt（640pt 宽起为 8pt），承载导航胶囊（`role="navigation"`、`popover` 纸面、浅色 1pt `tone-border` / 深色 `tone-border-strong`、`shadowPopover`、9999 连续胶囊圆角、6pt 内距、4pt 间距、`overflow: visible`），其内 `role="tablist"` 的 `Tabs` 行（2pt 间距）容纳最小 44pt 的标签（6pt 间距 / 纵向内距，有标签或 ≥640pt 时为 12pt 横向内距与 44pt 最小宽；<640pt 纯图标时为 6pt / 38pt）、胶囊圆角、可用非激活标签悬停 `tone-hover` 填充、禁用标签降至 0.45。标签含 16pt 图标（`-icon` 槽 16×16，激活 ink / 非激活 `tone-text-secondary`）、可选角标（`true` → 图标槽末端 −4 / 顶部 −2 的 6pt `tone-accent` 圆点；正数 → 末端 −8 / 顶部 −6 的最小 18pt `tone-accent-solid` 胶囊，`on-accent` 12pt/600 等宽文本，超过 99 为 `99+`）以及 `showLabels` 时的 13pt 单行标签（激活 600 ink / 非激活 500 secondary）。激活胶囊即 `Tabs` 指示器——实底纸面（浅色 `surface` / 深色 `elevated`、1pt `tone-border` / 深色 `tone-border-strong`、`shadowXs`）——以 snappy 弹簧原生滑行；`showLabels={false}` 时标签以 label 命名并附带 Tone 提示气泡（`popover`、1pt `tone-border`、6pt 圆角、8×4pt 内距、`shadowMd`、12pt popover-foreground 文本）。`searchable` 时停靠栏旁有变形搜索胶囊：`popover` 纸面、边框、popover 阴影、胶囊圆角、6pt 内距、最小高 56pt；44pt 内行关闭时宽 44（44pt 圆形 `search` 按钮、16pt ink 图标），打开时宽 220（按钮缩至 34pt 且图标 muted + 字段行 ≥186pt、4pt 间距：透明 Input 640pt 下 16pt 防缩放 / 以上 caption 14pt，ink 文本、`tone-text-faint` 占位符、accent 光标，加 44pt 圆形 `x` 关闭按钮 muted → 悬停 ink）；打开时聚焦输入并让字段行进入（透明度 0 + x −6pt → 1，gentle 弹簧 370ms；减弱 120ms；瞬时 0ms），Escape（为聚焦输入绑定）、关闭按钮或外部关闭会清空查询并以 110ms 退出（减弱 120ms；瞬时 0ms）后卸载；两按钮在完整动效下按压缩放 0.95。仅新 id 调用 `onChange(id)`；方向键 / Home / End roving 并选中（支持 RTL）。地标默认 `Floating navigation dock` / `悬浮导航栏`；占位符 `Search...` / `搜索...`；关闭名称 `Close search` / `关闭搜索`。

### API —— `ToneFloatingDock`

| 属性 | 类型 | 说明 |
|---|---|---|
| `items` | `ReadonlyArray<ToneFloatingDockItem>` | 按顺序排列的标签：`id`、`label`、可选 `icon`（内置 Lucide 名称或节点）、`badge`（`number \| boolean`）、`disabled` |
| `activeId` | `string` | 受控选中标签 id |
| `onChange` | `(id: string) => void` | 选中新 id 时调用（重复按当前项不调用） |
| `searchable` | `boolean = false` | 在导航胶囊旁附带变形搜索胶囊 |
| `searchOpen` | `boolean` | 受控搜索打开状态；省略则由停靠栏自行管理 |
| `onSearchOpenChange` | `(open: boolean) => void` | 搜索胶囊打开或关闭时调用 |
| `searchValue` | `string` | 受控查询文本；否则停靠栏保留自身查询 |
| `onSearchChange` | `(value: string) => void` | 查询文本变化时调用（清空时为空串） |
| `searchPlaceholder` | `string` | 搜索占位符及切换/输入名称（默认 搜索... / Search...） |
| `showLabels` | `boolean = true` | 在图标旁显示 13pt 标签；`false` → 纯图标标签附提示 |
| `trailingAction` | `JSX.Element \| JSX.Element[]` | 渲染在胶囊之后 |
| `ariaLabel` | `string \| null` | 导航地标朗读名称（默认 悬浮导航栏 / Floating navigation dock） |
| `locale` | `string` | 内置文案语言与 RTL 镜像 |
| `class` / `className` | `string` | 追加到停靠行的额外类 |
| `testID` | `string` | 停靠行根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的停靠行附加样式 |
| `navStyle` | `ViewStyle` | 最后合并的导航胶囊附加样式 |
| `searchStyle` | `ViewStyle` | 最后合并的搜索胶囊附加样式 |

## ToneHoverCard — `hover-card` (悬浮资料卡)

ToneHoverCard — Tone UI 悬浮预览卡，基于 nsh/base HoverCard + looks/hover-card.ts：默认 256pt 纸面卡片（16pt 圆角、hairline 边、matte 阴影）、160ms 悬停延迟 / 140ms 离开延迟、默认底部 start 对齐 + 6pt 间距、360pt 高度上限的可滚动正文、受控/非受控开合与触屏按压切换。

```tsx
import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneHoverCard } from "nsh-tone";

const open = signal(false);
<ToneHoverCard
  width={272}
  openDelay={120}
  closeDelay={120}
  open={open()}
  onOpenChange={(e) => open.set(e.open)}
  trigger={
    <View role="link" testID="mention-mira">
      <Text style={{ color: String(token("tone-info-ink")) }}>@mira</Text>
    </View>
  }
>
  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
    <View
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: String(token("tone-bg-subtle")),
        borderWidth: 1,
        borderColor: String(token("tone-border")),
      }}
    >
      <Text style={{ fontWeight: 600, color: String(token("tone-ink")) }}>MC</Text>
    </View>
    <View style={{ gap: 2 }}>
      <Text style={{ fontSize: 15, fontWeight: 600, color: String(token("tone-ink")) }}>Mira Chen</Text>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Design lead · Platform</Text>
    </View>
  </View>
  <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>
    Shapes the components teams build on.
  </Text>
  <ToneButton size="sm" label="Follow" />
</ToneHoverCard>;

// 顶部居中对齐、固定宽 240pt、正文上限 180pt；应用可完全受控地钉住卡片
<ToneHoverCard
  open={pinned()}
  onOpenChange={(e) => pinned.set(e.open)}
  placement="top"
  align="center"
  offset={10}
  width={240}
  maxHeight={180}
  scrollable
  onPosition={(e) => console.log(e.placement)}
>
  {rows}
</ToneHoverCard>;

// 无滚动包装的静态预览
<ToneHoverCard scrollable={false} openDelay={0} closeDelay={0} trigger={chip}>
  <Text>Quick preview</Text>
</ToneHoverCard>;
```

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `trigger` | `JSX.Element` | — | 被预览的触发元素：指针停留其上打开卡片（触屏按压切换），卡片据此定位；保留自身角色与按压。 |
| `children` | `JSX.Element` | — | 卡片内容（每次打开时创建），默认位于高度受限的滚动区内。 |
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（初始 `defaultOpen`）。 |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开。 |
| `openDelay` | `number` | `160` | 指针停留多久后打开（毫秒；`Infinity` 只能由应用或触屏按压打开）。 |
| `closeDelay` | `number` | `140` | 指针离开触发器与卡片后多久关闭（毫秒；`Infinity` 仅 Escape/外部按压/应用可关）。 |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 卡片相对触发器的侧边；空间不足自动翻转。 |
| `align` | `"start" \| "center" \| "end"` | `"start"` | 沿侧边的对齐方式。 |
| `offset` | `number` | `6` | 卡片与触发器间距（pt）。 |
| `margin` | `number` | `8` | 与安全区边缘保持的距离（pt）。 |
| `width` | `number` | `256` | 卡片宽度（pt）。 |
| `maxHeight` | `number` | `360` | 正文容器高度上限（pt）。 |
| `scrollable` | `boolean` | `true` | 正文包在滚动视口内；`false` 改用普通 View。 |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 打开/关闭请求与原因（`hover`、`triggerPress`、`pressOutside`、`cancel`）。 |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 退场移除之后。 |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | 弹层放置完成：最终侧边、根视图边界与可用空间。 |
| `testID` | `string` | — | 卡片标识；正文为 `${testID}-body`。 |
| `accessibilityLabel` | `string` | — | 卡片的可访问标签。 |
| `style` | `Live<ViewStyle>` | — | 追加到卡片的样式（`hoverCardLook` 之上）。 |
| `bodyStyle` | `ViewStyle` | — | 追加到正文容器（滚动视口或普通 View）。 |
| `class` | `string` | — | 卡片类名。 |

## ToneTabs — `tabs` (选项卡)

ToneTabs — Tone UI 选项卡在 nsh/base Tabs/Tab 上的实现：segmented 凹槽轨道+凸起滑块与 underline 细线+墨条两种外观、声明式 items、受控/非受控值、可选图标、禁用项、水平/垂直方向、活动面板与无障碍语义。

```tsx
import { signal } from "nsh";
import { ToneTabs } from "nsh-tone";

const tab = signal("overview");
<ToneTabs
  value={tab()}
  onValueChange={(v) => tab.set(v)}
  accessibilityLabel="Sections"
  items={[
    { id: "overview", label: "Overview", icon: "layers", content: <Text>Overview panel</Text> },
    { id: "tokens", label: "Tokens", content: <Text>Tokens panel</Text> },
    { id: "audit", label: "Audit", content: <Text>Audit panel</Text> },
    { id: "locked", label: "Locked", disabled: true },
  ]}
/>

<ToneTabs variant="underline" defaultValue="plan" items={[
  { id: "plan", label: "Plan", content: <Text>Plan panel</Text> },
  { id: "usage", label: "Usage", content: <Text>Usage panel</Text> },
]} />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTabItem>` | 必填 | `{ id, label, icon?, disabled?, content? }` |
| `value` | `string` | — | 受控选中项 id |
| `defaultValue` | `string` | 首个未禁用项 | 非受控初始选中项 |
| `onChange` | `(e: { value: string }) => void` | — | NSH 风格变化事件 |
| `onValueChange` | `(value: string) => void` | — | 便捷回调（选中 id） |
| `variant` | `"segmented" \| "underline"` | `"segmented"` | 外观：凹槽轨道+滑块 / 细线+墨条 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 排列与方向键 |
| `accessibilityLabel` | `string` | — | 标签列表读屏名称（tablist） |
| `testID` | `string` | — | 根标识；标签 `${testID}-tab-${id}`，面板 `${testID}-panel` |
| `style` / `class` | 样式 / 类名 | — | 追加到标签列表样式 / 类名 |
| `contentStyle` | `ViewStyle` | — | 活动面板追加样式 |
| `indicatorStyle` | `ViewStyle` | — | 覆盖指示器样式（segmented 默认 `tabsIndicatorStyle`；underline 默认使用类） |

## ToneColorPicker — `color-picker` (颜色选择器)

ToneColorPicker — Tone UI 颜色选择器，基于 nsh/base ColorPicker 部件族 + looks/color-picker.ts 与 pickerLook：色块触发字段、弹出纸面面板、饱和度/亮度区、色相与透明度滑条、通道与整色输入框、预设色板、可选吸管、hex/rgb/hsl/hsb/oklch 格式与受控/非受控颜色。

```tsx
import { signal } from "nsh";
import { ToneColorPicker } from "nsh-tone";

const accent = signal<string | null>("#3b82f6");
const tint = signal<string | null>("#14b8a6");
const PRESETS = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#8b5cf6"];

<ToneColorPicker
  label="Accent"
  required
  value={accent()}
  presets={PRESETS}
  onChange={({ formatted }) => accent.set(formatted)}
/>

<ToneColorPicker
  label="Highlight"
  format="rgb"
  description="RGB format"
  value={tint()}
  presets={PRESETS}
  onChange={({ formatted }) => tint.set(formatted)}
/>
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string \| null` | — | 受控颜色（任意 CSS 形式）；`null` 视为未设并回退内部值 |
| `defaultValue` | `string` | `"#000000"` | 非受控初始颜色（`value` 未设时） |
| `format` | `"hex" \| "rgb" \| "hsl" \| "hsb" \| "oklch"` | `"hex"` | 面板整色输入框与 `onChange.formatted` 的写法 |
| `disabled` | `boolean` | `false` | 不打开、不聚焦、不响应；触发框 50% 不透明度、读屏 disabled |
| `label` | `string` | — | 字段标签（`required` 追加 ` *`）；读屏名回退 |
| `description` | `string` | — | 帮助文本；有错误消息时被错误行替换 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示错误行并标红；`true` 仅标红；`false`/`null` 正常 |
| `invalid` | `boolean` | `false` | 独立标红（不显示错误行） |
| `required` | `boolean` | `false` | 标签追加 ` *`（仅视觉） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 触发框 32/36/42pt；文字 13/14/15pt；色块与 chevron 14/16/18pt |
| `open` | `boolean \| null` | — | 受控弹层开关；配合 `onOpenChange` |
| `defaultOpen` | `boolean` | `false` | 非受控时初始打开 |
| `presets` | `readonly string[]` | — | 预设颜色色块，按压即选色（不关闭弹层） |
| `showAlpha` | `boolean` | `true` | 是否显示透明度滑条与透明度数值框 |
| `showEyedropper` | `boolean` | `false` | 是否在整色行显示平台吸管按钮（无吸管平台由基座禁用） |
| `formatValue` | `(value: string) => string` | 内置截断 | 自定义触发框可见文本 |
| `accessibilityLabel` | `string \| null` | `label`，再回退 `"Color"` | 触发框/面板读屏名基础 |
| `onChange` | `(event: { value: string; formatted: string }) => void` | — | 颜色改变（拖拽/滑条每一步、按键、通道输入、整色提交、预设） |
| `onChangeEnd` | `(event: { value: string; formatted: string }) => void` | — | 一次改变结束（抬指、按键、输入离开/提交、预设按压） |
| `onOpenChange` | `(event: { open: boolean; reason: OpenChangeReason }) => void` | — | 弹层开关请求及原因（`triggerPress`/`pressOutside`/`cancel` 等） |
| `onOpen` / `onClose` / `onCancel` | `() => void` | — | 弹层显示 / 消失 / 关闭尝试 |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 弹层相对触发框方向（空间不足翻转） |
| `align` | `"start" \| "center" \| "end"` | `"start"` | 沿该方向对齐 |
| `offset` | `number` | `4` | 触发框与弹层间距 |
| `margin` | `number` | `8` | 与安全区边缘距离 |
| `trigger` | `JSX.Element` | 内置触发字段 | 完全替换触发元素（不再应用 Tone 触发外观；基座 Popover 仍附加按压、expanded 状态；标签/错误框保留） |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 外层标签/字段/帮助包装样式 |
| `triggerStyle` | `Live<ViewStyle \| undefined>` | — | 合并到默认触发框样式（`style` 再覆盖） |
| `popupStyle` | `Live<ViewStyle \| undefined>` | — | 合并到弹层纸面卡片样式（宽度/内边距等） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到默认触发框（最后生效） |
| `class` | `string` | — | 追加到默认触发框的类 |
| `testID` | `string` | — | 根包装 id；默认 `${testID}-label`、`-trigger`、`-swatch`、`-value`、`-error`、`-description`、`-popup`、`-area`、`-hue`、`-hue-label`、`-hue-field`、`-alpha`、`-alpha-label`、`-alpha-field`、`-preview`、`-color-field`、`-presets`、`-preset-${i}`、`-preset-${i}-check`、`-eyedropper` |

## ToneOtpInput — `otp-input` (验证码输入)

ToneOtpInput — Tone UI 一次性验证码输入，基于 nsh/base OtpInput + looks/otp.ts：凹槽数字格、等分分组（3+3 等）、焦点格强调描边+光环、已填格强化边/底、错误红框与 error 行、masked 圆点、数字/字母数字过滤、全角归一、粘贴/自动填充、onComplete、sm/md/lg 尺寸。

```tsx
import { signal } from "nsh";
import { ToneOtpInput } from "nsh-tone";

const code = signal("");

<ToneOtpInput
  label="Verification code"
  description="6-digit code from your authenticator"
  required
  length={6}
  groups={2}
  value={code()}
  accessibilityLabel="Verification code, 6 digits"
  onChange={({ value }) => code.set(value)}
  onComplete={({ value }) => verify(value)}
/>

<ToneOtpInput label="Backup code" length={4} groups={2} validationType="alphanumeric" />
<ToneOtpInput label="PIN" length={4} masked defaultValue="2468" accessibilityLabel="PIN" />
<ToneOtpInput label="Confirm code" length={4} error="Code does not match" />
```

### Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `length` | `number` | 必填 | 格子数量（每格一个字符） |
| `validationType` | `"numeric" \| "alphanumeric"` | `"numeric"` | 数字（数字键盘）或字母数字（字母自动大写） |
| `value` | `string \| null` | — | 受控验证码（原样显示）；配合 `onChange` |
| `defaultValue` | `string \| null` | — | 非受控初始验证码 |
| `masked` | `boolean` | `false` | 已填格显示圆点、字段为安全输入（读屏不读码） |
| `disabled` | `boolean` | `false` | 禁止聚焦/编辑；根整体 50% 不透明度，读屏报告 disabled |
| `groups` | `number` | `1` | 分组数（至少 1，最多每格一组），均分格子 |
| `label` | `string` | — | 上方可见标签；`required` 追加 ` *` |
| `description` | `string` | — | 帮助行；有错误消息时视觉上由错误行替换 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示错误行并标红；`true` 仅标红；`false`/`null` 无错 |
| `invalid` | `boolean` | `false` | 独立标红（不显示错误行） |
| `required` | `boolean` | `false` | 标签追加 ` *`（仅视觉） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 格 34×40 / 40×48 / 48×56pt；字 19 / 21 / 25pt |
| `onChange` | `(event: { value: string }) => void` | — | 用户修改验证码（输入/删除/粘贴/自动填充） |
| `onComplete` | `(event: { value: string }) => void` | — | 用户编辑填满最后一格后（在 `onChange` 之后）触发 |
| `onFocus` / `onBlur` | `() => void` | — | 输入获得/失去焦点 |
| `accessibilityLabel` | `string \| null` | — | 读屏名称；缺省回退 `label`，再回退 `"Verification code"` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 追加外层标签/格子/帮助容器样式 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到格子根样式（可覆盖 look） |
| `class` | `string` | — | 追加到格子根的类 |
| `testID` | `string` | — | 字段/输入根标识；标签 `${testID}-label`、错误行 `${testID}-error`、描述 `${testID}-description` |

## TonePageTransition — `page-transition` (页面转场容器)

TonePageTransition —— Tone UI 的路由无关空间页面转场容器（C 类：NavStack + sharedElement）：`transitionKey` 变化时播放平静的 sibling/fade 交叉淡入或克制的 14pt 前进/后退位移（进入 180ms out 曲线，退出 120ms exit 曲线；前进退至 −6pt、后退退至 +10pt；RTL 镜像方向），`mode="enter"` 立即切换而 `mode="presence"` 先退出再进入，`none`/瞬时无动画直接切换，减弱动效 120ms 仅淡入淡出无位移，首次渲染落定；`resolveToneNavDirection` 从路径名推导 forward/back/sibling；`viewTransitionName` 映射为 NSH `sharedElement`；View Transition 辅助函数（`startToneViewTransition`、`useToneViewTransition`）保留 Tone API 并同步应用更新。

### API —— TonePageTransition

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `transitionKey` | `string \| number` | — | 当前页面/路由标识；变化时驱动转场 |
| `kind` | `"sibling" \| "forward" \| "back" \| "fade" \| "none"` | `"sibling"` | 空间关系与位移；`"none"` 为普通 0ms 容器 |
| `mode` | `"enter" \| "presence"` | `"enter"` | 仅入场切换或先退出再入场等待 |
| `viewTransitionName` | `string` | — | 共享元素键，映射为页面根上的 NSH `sharedElement` |
| `className` / `class` | `string` | — | 动画页面/场景根额外 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到页面/场景根的额外样式（`minWidth: 0`） |
| `locale` | `string` | NSH `locale()` | NSH 扩展：RTL 镜像所用区域标签 |
| `testID` | `string` | — | NSH 扩展：根 id；动画场景追加 `-scene-<id>` |
| `children` | `JSX.Element \| JSX.Element[] \| null` | — | 当前键的页面内容（裸字符串请包 `<Text>`） |

## TonePageHeader — `page-header` (页头)

TonePageHeader — Tone UI 的标准页头，基于 NSH `View` 与 `Text`（目录名 "Page Header" 页头，registry item `navigation`）：8pt 间距的纵列，含可选面包屑行，然后是一行主区（低于 640pt `sm` 断点时自动换为纵列）——flex-1 左列含标题行（25pt `2xl` / 600 / 墨色展示标题，字距 −0.022em、行高 1.12，旁侧可选状态徽章）和 13pt 弱化色等宽数字元信息行，右侧为可换行的操作区，`bordered`（默认）时带 20pt 底内边距与 1pt `tone-border` 底分隔线。

### API — `TonePageHeader`

| 属性 | 类型 | 说明 |
|---|---|---|
| `breadcrumb` | `JSX.Element \| JSX.Element[] \| string` | 主行上方可选面包屑行 |
| `title` | `JSX.Element \| JSX.Element[] \| string` | 必填页面标题 |
| `headingAs` | `"h1" \| "h2" \| "h3" = "h1"` | 映射为 `role="header"` + `accessibilityLevel` 1–3 |
| `status` | `JSX.Element \| JSX.Element[] \| string` | 标题旁可选状态徽章 |
| `meta` | `JSX.Element \| JSX.Element[] \| string` | 可选元信息行（计数、环境、时间） |
| `actions` | `JSX.Element \| JSX.Element[] \| string` | 右对齐（宽屏）/ 换行（窄屏）操作行 |
| `bordered` | `boolean = true` | 20pt 底内边距 + 1pt `tone-border` 底分隔线 |
| `locale` | `Live<string \| undefined>` | 为对齐接受（无内置文案） |
| `viewportWidth` | `number` | 覆盖 640pt `sm` 断点（NSH 增补） |
| `class` / `className` | `string` | 根节点额外类名 |
| `style` | `Live<ViewStyle \| undefined>` | 合并到根的额外样式 |
| `testID` | `string` | 根 id；后缀见下 |

## ToneMobileHeader — `mobile-header` (移动端导航栏)

ToneMobileHeader —— Tone UI 的移动端导航栏，适配到 NSH View（`View` + `nsh/base` Button）：顶栏（`role="header"`）使用实底栏纸面（`tone-bg` 底、栏细线阴影、可选 1pt `tone-rail` 底边）、最小高度 52pt（`tone-mobile-header-h`）、满宽、行居中且槽位间距 8pt、两侧安全区边距 `max(12, 安全区左右)`，默认吸顶（`zIndex: tone-z-header` 30），`sticky={false}` 为相对定位，`safeTop` 可选加顶部安全区内边距；内容之后有 `-edge` 顶部羽化层（`tone-bg` 渐变 82% → 52% 处 42% → 透明，加在支持背景模糊的平台上的四段阶梯背景切片 0.5 / 1.5 / 4+135% / 8+150%）；`onBack` 给出且未传 `left` 时渲染 `chevron-left` 返回按钮（44×44pt、`radii.md` 10pt 圆角、左右内边距 4pt、18pt 墨色图标且 RTL 镜像、悬停 `tone-hover` 填充、名称 返回 / Back）；标题块（15pt/600 墨色、−0.015em 字距、13pt muted 副标题、单行）在有前置槽位（或 `align="center"`）时居中、否则左对齐，传入 `onTitleClick` 后成为最小 44pt 的按压按钮；居中布局两侧各保留 44pt 最小槽位。

### API —— `ToneMobileHeader`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `string \| JSX.Element \| JSX.Element[]` | 导航栏标题 |
| `subtitle` | `string \| JSX.Element \| JSX.Element[]` | 标题下的可选副标题 |
| `left` | `JSX.Element \| JSX.Element[]` | 前置槽位；优先于 `onBack` |
| `right` | `JSX.Element \| JSX.Element[]` | 尾部操作槽位 |
| `onBack` | `() => void` | 未传 `left` 时渲染返回按钮 |
| `onTitleClick` | `() => void` | 使标题块成为可按压按钮 |
| `backLabel` | `string` | 返回按钮朗读名称（默认 返回 / Back） |
| `align` | `"center" \| "left"` | 默认：有前置槽位（left/back）为 `center`，否则 `left` |
| `sticky` | `boolean = true` | 吸顶 `top: 0`、`z-index: tone-z-header`；`false` → 相对定位 |
| `bordered` | `boolean = true` | 绘制 1pt `tone-rail` 底边 |
| `safeTop` | `boolean = false` | 加入顶部安全区内边距 |
| `persistViewTransition` | `boolean = false` | 兼容属性；NSH 忽略 |
| `locale` | `string` | 默认返回名称（`zh*` → 返回）与 RTL 镜像 |
| `class` / `className` | `string` | 追加到栏的额外类 |
| `testID` | `string` | 栏根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的根附加样式 |

## ToneMobileNavStack — `mobile-nav-stack` (移动端导航栈)

ToneMobileNavStack — Tone UI 移动端导航栈，基于 NSH createNavStack / NavStack / NavPage 与 looks/mobile-nav-stack.ts mobileNavStackLook：受控 stack 页面数组（key/title/render）、原生推入/弹出、页面保活、slide 过渡、前台页抬升阴影、返回键/浏览器返回/系统侧滑返回与 onPop、tone-bg 表面、contained 受限容器与 locale 无障碍标签。

```tsx
import { signal } from "nsh";
import { ToneMobileNavStack, type ToneMobileNavEntry } from "nsh-tone";

const depth = signal(1);
const stack = (): ToneMobileNavEntry[] => [
  {
    key: "root",
    title: "Explore",
    render: () => <ExploreScreen onOpen={() => depth.set(2)} />,
  },
  ...(depth() >= 2
    ? [{ key: "detail", title: "Route Detail", render: () => <DetailScreen /> }]
    : []),
];

<ToneMobileNavStack
  stack={stack()}
  onPop={() => depth.set(Math.max(1, depth() - 1))}
  edgeSwipeBack
  locale="zh"
/>;
```

### Props 速查

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `stack` | `ReadonlyArray<ToneMobileNavEntry>` | — | 栈底到栈顶的页面；末项为前台页；key 唯一 |
| `onPop` | `() => void` | — | 用户原生返回（返回键、浏览器返回、侧滑返回）弹出后调用；父层需同步 `stack` |
| `edgeSwipeBack` | `boolean` | `true` | 开启原生侧滑/预测式返回（需栈深 > 1 且有 `onPop`） |
| `edgeWidth` | `number` | `28` | Tone API 对齐保留；原生手势自管边缘区 |
| `popThreshold` | `number` | `0.35` | Tone API 对齐保留；原生手势自管阈值 |
| `contained` | `boolean` | `true` | `true` 填满容器（`height: "100%"`）；`false` `flex: 1` + 最小窗口高 |
| `locale` | `string` | — | `zh*` 根默认无障碍标签为中文 |
| `class` / `className` / `style` / `testID` / `accessibilityLabel` | — | — | 根样式、测试与无障碍定位 |

## ToneMobileSearchBar — `mobile-search-bar` (移动端搜索栏)

ToneMobileSearchBar — Tone UI 的移动端搜索栏（bucket B：View + `nsh/base` Input + Scroll + keymap）：40pt 药丸输入域（聚焦时表面底色、accent 描边与 3pt 聚焦光环）、15pt 搜索图标、640pt 以下 16pt 缩放安全字号 / 以上 14pt 输入、20pt 圆形清空按钮、可选取消按钮（focus/always/never），聚焦时浮出 10pt 下方最高 240pt 的面板显示最近/热门药丸或 `role="listbox"` 建议列表（44pt 行、方向键循环高亮、Enter 选择/提交、Escape 取消、IME 组合保护），中英文案与深浅色 token。

```tsx
import { ToneMobileSearchBar } from "nsh-tone";

function Search() {
  return (
    <ToneMobileSearchBar
      locale="zh-CN"
      value={query()}
      onChange={setQuery}
      onSubmit={runSearch}
      onCancel={closeSearch}
      recentSearches={recent()}
      onClearRecent={clearRecent}
      hotSearches={["降噪", "手机支架"]}
      suggestions={suggestions()}
      onSelectSuggestion={logPick}
    />
  );
}
```

### API — ToneMobileSearchBar

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | — | 受控查询文本 |
| `defaultValue` | `string` | `""` | 非受控初始文本 |
| `onChange` | `(value: string) => void` | — | 查询变化（输入、清空、取消、选择词） |
| `onSubmit` | `(value: string) => void` | — | 无活动建议时 Enter（`trim()` 后），或选择词时 |
| `onCancel` | `() => void` | — | 取消按钮或 Escape；同时清空并失焦 |
| `onFocusChange` | `(focused: boolean) => void` | — | 焦点进入/离开搜索栏 |
| `placeholder` | `string` | 本地化默认 | 占位与输入无障碍名称覆盖 |
| `cancelLabel` | `string` | 本地化默认 | 取消按钮文案覆盖 |
| `showCancel` | `"focus" \| "always" \| "never"` | `"focus"` | 取消按钮显示时机（`focus`：聚焦或有内容） |
| `recentSearches` | `ReadonlyArray<string>` | — | 空查询聚焦时显示的最近搜索药丸 |
| `onClearRecent` | `() => void` | — | 提供时显示清空最近按钮 |
| `hotSearches` | `ReadonlyArray<string>` | — | 空查询聚焦时显示的热门搜索药丸 |
| `suggestions` | `ReadonlyArray<string>` | — | 非空查询时显示的建议列表 |
| `onSelectSuggestion` | `(query: string) => void` | — | 选择建议/最近/热门词时回调 |
| `disabled` | `boolean` | `false` | 禁用输入（输入域 45% 不透明度） |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | 文案语言（`zh*` 为中文） |
| `class` / `className` | `string` | — | 根附加类 |
| `accessibilityLabel` | `string \| null` | — | 根搜索区域的无障碍名称（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到相对定位根的样式（NSH 新增） |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

## ToneAudioPlayer — `audio-player` (音频波形播放器)

ToneAudioPlayer — Tone UI 的音频波形播放器（bucket C：View/Text + NSH AudioPlayer + 本地 Canvas 字形 + PanResponder）：`.tone-card` 表面分 sm（紧凑 32pt 播放行 + 已播时间）与 md（标题/副标题/时间头栏 + 36pt 行）；圆形 primary/accent 播放钮（浮雕阴影、0.95 按压）、药丸条波形拖动条（已播 ink/accent、未播悬停 faint、播放中当前条脉冲）、按压/拖动与键盘（5s/10s、Home/End、空格）定位、倍速循环（1×/1.25×/1.5×/2×）、md 静音开关与 alert 错误行；`src` 经 NSH AudioPlayer 流式播放或走确定性 100ms 预览时钟，中英文案、RTL 镜像、深浅色 token。

```tsx
import { signal } from "nsh";
import { ToneAudioPlayer } from "nsh-tone";

function MemoPlayer() {
  const playing = signal(false);
  return (
    <ToneAudioPlayer
      title="Voice memo"
      subtitle="Recorded yesterday"
      duration={94}
      onPlayChange={playing.set}
      onSeek={(seconds) => console.log("seek", seconds)}
    />
  );
}
```

### API — ToneAudioPlayer

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `src` | `string \| (() => string \| undefined)` | — | 音频源 URL/路径；省略时运行确定性预览时钟 |
| `title` | `string \| JSX.Element` | — | `md` 模式的曲目标题 |
| `subtitle` | `string \| JSX.Element` | — | `md` 模式的次级元数据 |
| `duration` | `number` | `94` | 无 `src` 或元数据加载前的时长（秒） |
| `peaks` | `readonly number[]` | 32 条 | 归一化波形振幅 `[0.12, 1]` |
| `playbackRates` | `readonly number[]` | `[1, 1.25, 1.5, 2]` | 倍速按钮循环的档位；≤1 项隐藏按钮 |
| `size` | `"sm" \| "md"` | `"md"` | 紧凑内联行或完整卡片 |
| `tone` | `"primary" \| "accent"` | `"primary"` | 播放钮与已播波形条色调 |
| `showMute` | `boolean` | `true` | 在 `md` 显示静音开关 |
| `locale` | `string` | NSH `locale()` | 文案语言；任意 `zh*` 读中文 |
| `rtl` | `boolean` | `false` | 镜像播放行顺序、定位映射与键盘方向（NSH 新增） |
| `onPlayChange` | `(playing: boolean) => void` | — | 播放状态变化（按压、预览结束、流结束、错误） |
| `onSeek` | `(seconds: number) => void` | — | 按压、拖动或键盘请求定位 |
| `onAudioError` | `(error: unknown) => void` | — | 播放/加载/构造失败 |
| `accessibilityLabel` | `string \| null` | — | 根节点的无障碍名称（NSH 新增） |
| `class` / `className` | `string` | — | 根卡片附加类 |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到根卡片样式（NSH 新增） |
| `testID` | `string` | — | 根 testID；后缀见下 |

## ToneSourcesBar — `sources-bar` (引用来源条)

ToneSourcesBar —— Tone UI 的引用来源折叠面板，适配到 NSH View、`nsh/base` Button、ToneIcon 与 `signal`：22pt 圆角的 `surface` 面板（1pt `tone-border`），全宽头部行（14×8pt 内边距、12pt 间距、透明、聚焦环、触屏最小高度 44pt）内含 13pt muted `file-text` 图标、14pt/600 tabular 墨色 `Sources (N)` / `来源 (N)` 标题、最多三个 13pt 等宽 muted 域名芯片（`subtle` 底色、6pt 圆角、6×2pt 内边距）以及展开时旋转 180° 的 13pt faint `chevron-down`；展开后由 1pt `tone-border-subtle` 顶分隔线引出 12pt 内边距的换行来源卡片网格（8pt 间距、200pt 基准宽、`radii.lg` 16 圆角、`subtle` 底色、10pt 内边距、悬停 `hover` 底色、聚焦环），每张卡片含单行 `[N] 标题` 与悬停位移的 `arrow-up-right` 图标、等宽 faint 域名和两行截断的 muted 摘要；按下卡片调用 `onSelectSource`，来源列表为空时不渲染任何内容。

### API —— `ToneSourcesBar`

| 属性 | 类型 | 说明 |
|---|---|---|
| `sources` | `ReadonlyArray<ToneCitationSource>` | 引用来源；空数组时渲染 `null` |
| `defaultExpanded` | `boolean = false` | 摘要主体初始是否展开（非受控） |
| `onSelectSource` | `(source: ToneCitationSource) => void` | 按下来源卡片时调用 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根面板附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根面板附加样式，最后合并 |

## ToneMenubar — `menubar` (应用菜单栏)

ToneMenubar — Tone UI 桌面应用菜单栏，基于 nsh/base Menu + looks/menubar.ts + 共享菜单纸面：横向标题条（32pt/触屏 44pt 标题、13/500 标签、悬停与选中态）、每标题下拉 Tone 菜单（图标/快捷键/复选/单选/禁用/危险/分组、192pt 最小宽、16pt 圆角、288pt 上限滚动）、单开协调、悬停切换与方向键移动。

```tsx
import { signal } from "nsh";
import { ToneMenubar, type ToneMenubarMenu } from "nsh-tone";

const sidebar = signal(true);
const menus = (): ToneMenubarMenu[] => [
  {
    id: "file",
    label: "File",
    items: [
      { id: "new", label: "New document", icon: "plus", shortcut: "⌘N", onSelect: () => create() },
      { id: "open", label: "Open…", icon: "folder", shortcut: "⌘O", onSelect: () => open() },
      { type: "separator" },
      { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: () => sidebar.set(!sidebar()) },
      { type: "separator" },
      { id: "export", label: "Export", icon: "download", disabled: true },
    ],
  },
  {
    id: "edit",
    label: "Edit",
    items: [
      { id: "find", label: "Find", icon: "search", shortcut: "⌘F", onSelect: () => find() },
      { id: "date", type: "radio", label: "Sort by date", checked: true, onSelect: () => sort() },
    ],
  },
  { id: "view", label: "View", disabled: true, items: [] },
];

<ToneMenubar
  testID="app-menubar"
  menus={menus()}
  ariaLabel="Application menu"
  onOpenChange={(e) => console.log(e.menuId, e.open, e.reason)}
  onSelect={(menu, item) => console.log("chose", menu.id, item.id)}
/>;

// 初始打开 File 菜单（演示/截图）
<ToneMenubar menus={menus()} defaultOpenMenuId="file" />;

// 整条菜单栏禁用
<ToneMenubar disabled menus={menus()} />;
```

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `menus` | `ReadonlyArray<ToneMenubarMenu>` | — | 菜单栏的菜单（从左到右）：`id`、`label`、可选 `disabled`、`items: ToneMenuItem[]`。 |
| `disabled` | `boolean` | `false` | 禁用全部标题并关闭已打开菜单。 |
| `defaultOpenMenuId` | `string \| null` | — | 初始打开的菜单 id（非受控；初始打开不上报 `onOpenChange`）。 |
| `accessibilityLabel` | `string \| null` | `"Menubar"` | 菜单栏条的可访问名。 |
| `ariaLabel` | `string \| null` | — | `accessibilityLabel` 的 Tone 兼容别名（优先级低于 `accessibilityLabel`）。 |
| `onOpenChange` | `(e: { menuId: string; open: boolean; reason: OpenChangeReason }) => void` | — | 某个菜单打开/关闭及基座原因（`triggerPress`、`select`、`cancel`、`pressOutside` 等）。 |
| `onSelect` | `(menu: ToneMenubarMenu, item: ToneMenuItem) => void` | — | 任意行被选择（在其自身 `onSelect` 之后）。 |
| `testID` | `string` | — | 条标识；标题 `${testID}-trigger-${menu.id}`、行 `${testID}-${menu.id}-${item.id}`、分隔线 `${testID}-${menu.id}-separator-${index}`、正文 `${testID}-${menu.id}-body`。 |
| `style` | `Live<ViewStyle>` | — | 追加到标题条样式（`menubarLook().barStyle` 之上）。 |
| `class` | `string` | — | 标题条类名。 |

## ToneAppShell — `app-shell` (应用框架)

ToneAppShell — Tone UI 的标准应用框架，基于 NSH `View`、`Scroll`、`ToneSheet`、`ToneBottomTabBar`、`ToneIcon` 与 `ToneButton`（目录名 "App Shell" 应用框架，registry item `navigation`）：`tone-bg` 行布局，含可选桌面侧栏（`surface` 填充、1pt `tone-rail` 尾侧线、48pt 头部行、12pt 内边距滚动区、`subtle` 顶线页脚；240pt，折叠为 64pt），桌面主列（48pt 头部栏带 `subtle` 底线、居中内容井按 `maxWidth` 640/768/1024/1280pt 或 `full` 限宽、24pt 页面内边距）以及可选右侧检查器列（`surface` 填充、1pt `tone-border` 首侧线、48pt 头部带标题与 32pt 关闭按钮、16pt 内边距滚动区，关闭时宽度收为 0）；低于 768pt（或 `forceMobile`）切换为移动端布局：48pt 头部（菜单 / 返回、标题、副标题、右槽位）、侧栏进入左侧 `ToneSheet`、低于 1024pt 时检查器进入右侧 `ToneSheet`，可选 `ToneBottomTabBar`；zh / en 读屏文案与深色 token。

### API — `ToneAppShell`

| 属性 | 类型 | 说明 |
|---|---|---|
| `sidebar` | `JSX.Element \| JSX.Element[] \| string` | 侧栏内容（移动端降级为左侧 sheet） |
| `sidebarHeader` / `sidebarFooter` | `JSX.Element \| JSX.Element[] \| string` | 侧栏头部 / 页脚槽位（桌面与 sheet 共用） |
| `sidebarWidth` | `number = 240` | 桌面侧栏宽度 |
| `sidebarCollapsed` | `boolean` | 64pt 紧凑图标栏 |
| `mobileSidebarDrawer` | `boolean = true` | 移动端把侧栏暴露为左侧 sheet |
| `mobileSidebarOpen` / `onMobileSidebarOpenChange` | `boolean` / `(open: boolean) => void` | 受控移动端抽屉 |
| `mobileSidebarTitle` | `string` | sheet 标题 |
| `inspector` | `JSX.Element \| JSX.Element[] \| string` | 右侧检查器 / 详情面板 |
| `inspectorTitle` | `string` | 检查器头部标题（默认本地化 `Inspector`） |
| `inspectorWidth` | `number = 300` | 桌面检查器宽度 |
| `inspectorOpen` / `onInspectorClose` | `boolean` / `() => void` | 受控桌面打开状态；桌面关闭按钮与紧凑 sheet 的关闭处理 |
| `header` | `JSX.Element \| JSX.Element[] \| string` | 桌面头部内容（同时是移动端标题的回退） |
| `mobileTitle` / `mobileSubtitle` | `JSX.Element \| JSX.Element[] \| string` | 移动端头部标题 / 副标题 |
| `mobileHeaderLeft` / `mobileHeaderRight` | `JSX.Element \| JSX.Element[] \| string` | 覆盖移动端头部左 / 右槽位 |
| `onMobileBack` | `() => void` | 在移动端头部左槽位加返回按钮 |
| `mobileTabs` | `ReadonlyArray<ToneBottomTabItem>` | 移动端底部标签项 |
| `activeMobileTabId` | `string` | 当前标签 id（默认首项） |
| `onMobileTabChange` | `(id: string) => void` | 与 `mobileTabs` 同时给出才渲染标签栏 |
| `mainId` | `string` | 主区域地标的显式 `nativeID`（自动 `tone-main-N`） |
| `maxWidth` | `"sm" \| "md" \| "lg" \| "xl" \| "full" = "xl"` | 内容井最大宽度（640 / 768 / 1024 / 1280 / 不限） |
| `padded` | `boolean = true` | 默认 24pt（移动端左右 16pt）页面内边距 |
| `forceMobile` | `boolean` | 无视窗口宽度强制移动端 / 桌面布局 |
| `contained` | `boolean` | 填满父容器（`height: 100%`、内部滚动）而非占满窗口高 |
| `viewTransition` | `boolean` | 为对齐接受（忽略） |
| `locale` | `Live<string \| undefined>` | zh / en 读屏文案；缺省回退 NSH `locale()` |
| `class` / `className` | `string` | 根节点额外类名 |
| `mainClassName` | `string` | 主内容井额外类名 |
| `style` | `Live<ViewStyle \| undefined>` | 合并到根的额外样式 |
| `testID` | `string` | 根 id；后缀见下 |
| `children` | `JSX.Element \| JSX.Element[]` | 主内容 |

## ToneMeter — `meter` (用量仪表条)

ToneMeter — Tone UI 标量仪表条，基于 NSH View + looks/meter.ts meterGaugeLook：13pt/500 标签与 13pt/600 等宽数字读数、6/10/14pt 药丸轨道（tone-bg-muted）、语义填充（neutral/accent/info/success/warning/destructive/ai + usage/completion 阈值映射）、2–24 段透明遮罩缺口、阈值刻度（上下各伸出 3pt）与带标签图例、format/formatValue 读数、min/max 夹取、无障碍 progressbar 值与 ±3pt 刻度。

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

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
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

## ToneContextMenu — `context-menu` (右键菜单)

ToneContextMenu — Tone UI 右键/长按菜单，基于 nsh/base ContextMenu + looks/context-menu.ts：光标处锚定的 192pt 最小宽纸面菜单（16pt 圆角、6pt 内边距、360pt 高度上限的滚动行区）、声明式 items（图标/快捷键/复选/单选/禁用/危险/分组）、受控/非受控与触屏底部 sheet 呈现。

```tsx
import { signal, Text, View } from "nsh";
import { ToneContextMenu, type ToneMenuItem } from "nsh-tone";

const sidebar = signal(true);
const items = (): ToneMenuItem[] => [
  { id: "open", label: "Open", icon: "folder", shortcut: "⌘O", onSelect: () => openFile() },
  { id: "duplicate", label: "Duplicate", icon: "copy", shortcut: "⌘D", onSelect: () => duplicate() },
  { id: "paste", label: "Paste", icon: "copy", shortcut: "⌘V", disabled: true },
  { type: "separator" },
  { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: () => sidebar.set(!sidebar()) },
  { type: "separator" },
  { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => remove() },
];

<ToneContextMenu
  testID="file-menu"
  items={items()}
  onOpenChange={(e) => console.log(e.open, e.reason)}
  onPosition={(e) => console.log(e.placement)}
  trigger={
    <View testID="file-row" role="button" style={{ padding: 10 }}>
      <Text>Report.md</Text>
    </View>
  }
/>;

// 受控打开（键盘/按钮触发同样在触发器下方打开首项聚焦）、固定 200pt 上限、强制 sheet
<ToneContextMenu
  open={menu()}
  maxHeight={200}
  presentation="sheet"
  items={items()}
  onOpenChange={(e) => menu.set(e.open)}
  trigger={<View>{rowContent}</View>}
/>;
```

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `trigger` | `JSX.Element` | — | 菜单所属元素：副键（桌面）、长按（触屏）或 Shift+F10/Menu 键打开；保留自身角色与按压。 |
| `items` | `ReadonlyArray<ToneMenuItem>` | — | 菜单行：动作、复选/单选、分隔线与分组标题，按顺序排列。 |
| `open` | `boolean` | — | 受控可见性；未给时由基座维护内部状态。 |
| `disabled` | `boolean` | `false` | 不显示菜单：副键与长按均无效。 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 桌面/常规宽度平板弹出、手机/紧凑宽度底部 sheet；可强制其一。 |
| `offset` | `number` | `4` | 弹出时与指针的间距（pt）。 |
| `margin` | `number` | `8` | 与安全区边缘保持的距离（pt）。 |
| `closeOnPressOutside` | `boolean` | `true` | 弹出时点击外部关闭；false 时基座保持打开并传递外部副键。 |
| `maxHeight` | `number` | `360` | 正文滚动区高度上限（pt）。 |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 打开/关闭与原因；受控时在回调中同步 `open`。 |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 退场后移除。 |
| `onCancel` | `() => void` | — | 用户未选择而尝试关闭（Escape/返回、外部按压/遮罩）。 |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | 弹出位置确定后的侧边、边界与可用空间。 |
| `onSelect` | `(item: ToneMenuItem) => void` | — | 任意行被选择（在其自身 `onSelect` 之后）。 |
| `testID` | `string` | — | 根标识；行 `${testID}-${item.id}`、分隔线 `${testID}-separator-${index}`、正文 `${testID}-body`。 |
| `style` | `Live<ViewStyle>` | — | 追加到弹出卡片（`contextMenuLook` 之上）。 |
| `bodyStyle` | `ViewStyle` | — | 追加到正文滚动区样式。 |
| `class` | `string` | — | 弹出卡片类名。 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim`（sheet 呈现）。 |

## ToneLocaleSwitcher — `locale-switcher` (语言切换器)

ToneLocaleSwitcher — Tone UI 的语言/地区切换器在 NSH 上的实现（bucket B：Dialog/Popover/Menu + 瓦片网格 + nsh/i18n）：outline / ghost / icon / glyph / segmented / inline 六种形态、dialog / popover / menu 三种浮层、10 个常用 locale 原生名称 + 单色文字字形键帽 + 可选副标题、1–3 列自动网格与方向键/Home/End 环绕跳过禁用、searchable 过滤、segmented 溢出弹出、<768pt mobileSheet 底部 Sheet、禁用 45%、双环焦点；选中时调用 NSH `setLocale` 同步 `locale()/t()/Intl` 与布局方向；全部颜色来自 tone-* token。

```tsx
import { signal } from "nsh";
import { ToneLocaleSwitcher } from "nsh-tone";

function LanguageMenu() {
  const value = signal("en");
  return (
    <ToneLocaleSwitcher
      variant="glyph"
      presentation="popover"
      value={value()}
      onValueChange={value.set}
      showSubtitle
      searchable
    />
  );
}
```

### API — ToneLocaleSwitcher

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `locales` | `ReadonlyArray<ToneLocaleOption>` | `TONE_COMMON_LOCALES` | 展示的 locale 清单 |
| `value` | `string` | — | 受控 locale 值 |
| `defaultValue` | `string` | — | 非受控初始值；未提供且未选择过时从 NSH `locale()` 匹配 |
| `onValueChange` | `(value: string) => void` | — | 选择变化时以新值调用 |
| `variant` | `ToneLocaleSwitcherVariant` | `"outline"` | 触发/主体形态 |
| `presentation` | `ToneLocaleSwitcherPresentation` | `"dialog"` | 按钮形态的浮层：dialog / popover / menu |
| `columns` | `"auto" \| 1 \| 2 \| 3` | `"auto"` | 网格列数；auto：≤1 项 1 列、>10 项且 dialog 3 列、≤3 项且 popover 1 列，否则 2 列 |
| `triggerDisplay` | `ToneLocaleTriggerDisplay` | `"auto"` | 触发文字：auto 按 variant 取 name / short / icon / glyph |
| `showGlyph` | `boolean` | `true` | 显示文字字形键帽；`false` 时选中项用 check 图标 |
| `showSubtitle` | `boolean` | `false` | 显示 `option.subtitle`（与 label 不同时） |
| `size` | `"sm" \| "md"` | `"sm"` | 按钮形态与分段高度 32 / 36（分段药丸 28 / 32） |
| `showChevron` | `boolean` | outline 且非 dialog 时 true | 触发尾部 chevron |
| `icon` | `ToneIconName \| JSX.Element \| false` | 自绘地球 | 触发前置图标；`false` 隐藏；默认地球由描边 View 绘制 |
| `dialogTitle` | `string` | `Language` / `语言` | dialog / sheet 标题 |
| `side` | `"top" \| "bottom"` | `"bottom"` | popover / menu / 分段溢出的首选方向 |
| `align` | `"start" \| "center" \| "end"` | `"end"` | 锚定浮层对齐 |
| `sideOffset` | `number` | `6` | 触发与锚定浮层间距 |
| `searchable` | `boolean` | `false` | 显示搜索框（dialog / popover / menu / inline；分段溢出无搜索） |
| `searchPlaceholder` | `string` | `Filter...` / `筛选语言...` | 搜索占位 |
| `emptyMessage` | `string` | `No matching language` / `无匹配语言` | 空搜索文案 |
| `mobileSheet` | `boolean` | `false` | dialog 在窗口宽 <768pt 时改为底部 ToneSheet |
| `segmentedVisibleCount` | `number` | `2` | segmented 可见药丸数（≥2）；激活项不在其中时替换最后一个 |
| `open` | `boolean` | — | 受控浮层开关 |
| `onOpenChange` | `(open: boolean) => void` | — | 浮层开关变化（关闭时清空搜索） |
| `disabled` | `boolean` | `false` | 禁用；触发/根 45% 且不渲染浮层 |
| `ariaLabel` | `string` | — | 触发/radiogroup 读屏名覆盖（默认 `Language: <endonym>` / `语言：<endonym>`） |
| `accessibilityLabel` | `string \| null` | — | NSH 别名 |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 默认 UI 文案语言（`zh*` → 中文） |
| `syncLocale` | `boolean` | `true` | NSH 扩展：选择时调用 `setLocale(next)`；`false` 只更新组件/回调 |
| `className` / `class` | `string` | — | 触发（或 inline/segmented 根）类名 |
| `contentClassName` | `string` | — | 浮层卡片附加类名 |
| `triggerDataId` | `string` | — | Tone API 对齐：无 testID 时作为触发测试 ID 回退（无 data 属性） |
| `panelDataId` | `string` | — | Tone API 对齐：无 testID 时作为面板/选项/搜索 ID 前缀回退 |
| `testID` | `string` | — | 触发 `${testID}-trigger`、面板 `${testID}-panel`、对话框 `-dialog`、Sheet `-sheet`、网格 `-grid`、搜索 `-search`、选项 `-option-${value}`（标签 `-label`、标记 `-mark`）、分段更多 `-more`、触发标签 `-trigger-label` |
| `style` | `Live<ViewStyle \| undefined>` | — | 触发（或 inline/segmented 根）附加样式 |

## TonePresetTile — `preset-tile` (预设卡片)

TonePresetTile + TonePresetTileGroup — Tone UI 触感圆角预设卡片，基于 NSH Button / Radio + RadioGroup + looks/preset-tile.ts：72pt 最小居中图标/14pt/500 标题/可选 13pt 等宽尾注、16pt 圆角与 1pt 边、选中态表面叠加层与 shadowXs、neutral/accent/warm 图标色调、空闲悬停表面/边/墨色、2–4 列等宽网格与 roving 方向键、禁用 45%、zh/en 默认读屏名；全部颜色来自 tone-* token。

```tsx
import { signal } from "nsh";
import { TonePresetTileGroup, type TonePresetTileOption } from "nsh-tone";

const ROOMS: TonePresetTileOption[] = [
  { value: "morning", label: "Morning", icon: "sun-moon" },
  { value: "focus", label: "Focus", icon: "zap" },
  { value: "lounge", label: "Lounge", icon: "heart" },
  { value: "dusk", label: "Dusk", icon: "clock" },
];

function RoomPresets() {
  const room = signal("morning");
  return (
    <TonePresetTileGroup
      ariaLabel="Room presets"
      options={ROOMS}
      value={room()}
      onValueChange={(next) => room.set(next)}
      columns={4}
      tone="warm"
    />
  );
}
```

### API — TonePresetTile

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` | 内置 Lucide 图标名 \| `JSX.Element` | — | 前置图标：图标名按 16pt 由 `ToneIcon` 渲染并跟随 tone / 状态着色；自定义 JSX 原样渲染 |
| `label` | `string` | — | 可见标题（14pt/500、单行居中、超长截断） |
| `meta` | `string` | — | 标题下的次级尾注（13pt、等宽数字、单行） |
| `active` | `Live<boolean \| undefined>` | `false` | 选中态：强边、表面叠加层、着色图标；独立使用时映射为 `pressed` 读屏状态，分组内映射为 `checked` |
| `tone` | `Live<"neutral" \| "accent" \| "warm" \| undefined>` | `"neutral"` | 仅作用于选中态图标的色调提示：`tone-ink` / `tone-accent` / `tone-spectrum-warm` |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用：45% 透明、无按压/悬停反馈、按压抛出 `ERR_NSH_TEST_DISABLED` |
| `role` | `"button" \| "radio"` | `"button"` | `button`（独立 toggle 按钮，基于 `nsh/base` `Button`）或 `radio`（分组内，基于 `nsh/base` `Radio`，由 `RadioGroup` 提供 roving 焦点） |
| `haptic` | `boolean` | `true` | 接受以对齐 Tone API；NSH 无触感引擎，无效果 |
| `sound` | `boolean` | `false` | 接受以对齐 Tone API；NSH 无 Tone 音效引擎，无效果 |
| `accessibilityLabel` | `string \| null` | `label` | 读屏名称 |
| `onPress` | `() => void` | — | 按压回调（NSH 命名） |
| `onClick` | `() => void` | — | 按压回调（Tone 命名别名，两者都会被调用） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到卡片根节点（布局、宽度、flex） |
| `class` / `className` | `string` | — | 根节点类名（`className` 优先） |
| `testID` | `string` | — | 根 testID；叠加层 `${testID}-overlay`、图标容器 `-icon`、标题 `-label`、尾注 `-meta` |

### API — TonePresetTileGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` | `ReadonlyArray<TonePresetTileOption<T>>` | — | 选项列表：`{ value, label, icon, meta?, disabled?, testID? }` |
| `value` | `Live<T>` | — | 受控选中值 |
| `onValueChange` | `(value: T) => void` | — | 选择变化回调（点击未选中卡片或方向键移动到未选中卡片） |
| `columns` | `Live<2 \| 3 \| 4 \| undefined>` | `4` | 列数：按行分块，每格 `flexGrow 1` / `flexBasis 0`；最后一行不足时补占位格保持同列宽 |
| `tone` | `Live<"neutral" \| "accent" \| "warm" \| undefined>` | `"neutral"` | 传递给所有卡片的选中图标色调 |
| `haptic` / `sound` | `boolean` | `true` / `false` | 接受以对齐 Tone API；NSH 无触感/音效，无效果 |
| `ariaLabel` / `aria-label` / `accessibilityLabel` | `string \| null` | — | `radiogroup` 读屏名称；未提供时按 `locale` 取 `Presets` / `预设` |
| `locale` | `Live<string \| undefined>` | `"en"` | 默认读屏名称语言（`zh*` 使用"预设"） |
| `class` / `className` | `string` | — | 网格类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到 `RadioGroup` 根节点（宽度、外边距） |
| `testID` | `string` | — | `RadioGroup` testID；选项默认 `${testID}-item-${value}`（非字母数字转为 `_`） |

## ToneBreakdownBar — `breakdown-bar` (占比分段条)

ToneBreakdownBar —— Tone UI 的分段占比条适配到 NSH：原生 View 绘制胶囊圆角轨道（默认高 10pt、2pt 间距、`surface-muted` 底轨）与按比例宽度展开的分段（最小 4pt，变暗时 32% 透明度）；头部含 caption 标题与礼貌实时状态（活动段色点 + 标签 + 数值 + 占比，或格式化总值 / 里程碑模式 `sum / total (share%)`）；下方点图例显示数值与百分比（或每段 `detail`），非高亮行 55% 变暗；支持受控/非受控选择、点击/悬停/聚焦以及带环绕的 Arrow/Home/End/Escape 键盘步进。

### API —— `ToneBreakdownBar`

| Prop | 类型 | 说明 |
|---|---|---|
| `segments` | `ToneBreakdownSegment[]` | `{ id, label, value, colorVar?, detail? }`；非正值仅出现在图例、不上轨道 |
| `total` | `number` | 里程碑目标（`total > sum` 时总值切换为 `sum / total (share%)` 并以 `total` 为分母） |
| `title` | `string` | 轨道上方 caption 标题 |
| `showTotal` | `boolean = true` | 无活动段时显示格式化总值 / 里程碑总值 |
| `height` | `number = 10` | 轨道高度（pt；胶囊半径 = height / 2） |
| `showLegend` | `boolean = true` | 是否显示点图例 |
| `showPercent` | `boolean = true` | 图例行显示百分比（或 `detail`） |
| `valueFormatter` | `(v:number)=>string` | 总值、图例与活动数值；默认 `formatToneNumber(v, { locale })` |
| `activeId` | `string \| null` | 受控选中 id（`undefined` 为非受控） |
| `onActiveChange` | `(id: string \| null) => void` | 选择变化回调 |
| `onSelect` | `(segment: ToneBreakdownSegment) => void` | 按下/Enter/Space 激活回调（传入含 `safeValue` 与 `color` 的解析段） |
| `ariaLabel` | `string` | 轨道与空状态盒的无障碍名称 |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案与数字 locale（`en` / `zh*`）；默认 NSH `locale()` |
| `rtl` | `boolean` | NSH 新增：从右到左方向并镜像胶囊圆角 |
| `testID` | `string` | 前缀；子元素使用 `-header`、`-title`、`-status-row`、`-active-dot`、`-active-label`、`-active-value`、`-active-share`、`-total`、`-track`、`-segment-<id>`、`-legend`、`-legend-<id>`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneCollapsible — `collapsible` (折叠容器)

ToneCollapsible — Tone UI 单段折叠容器，基于 nsh/base Collapsible + Button + looks/collapsible.ts：整行 Tone 触发按钮（14pt/500 ink 标签、桌面 py 10 / 触屏 min-height 44、圆角 10、悬停/按下填充、焦点双环、禁用 45%）、可选 14pt 旋转箭头（起/止侧）、弹簧展开面板（4pt 上 / 10pt 下 / 同款水平内边距），支持 plain 与 bordered（1px 边框 + 16pt 圆角 + surface 纸面）、受控/非受控 open 与 disabled。

```tsx
import { signal, Text } from "nsh";
import { ToneButton, ToneCollapsible } from "nsh-tone";

const open = signal(true);

// 非受控：字符串 trigger 自动套用 14pt/500 ink 标签样式
<ToneCollapsible
  testID="sync-log"
  defaultOpen
  trigger="Sync output (3 lines)"
  onOpenChange={(next) => console.log("sync", next)}
>
  <Text>✓ handbook-v3 index (46 docs)</Text>
</ToneCollapsible>;

// 受控 + 外部按钮切换；关闭动画结束后内容移出树，内部状态保留
<ToneCollapsible
  testID="controlled"
  open={open()}
  trigger={<Text style={{ fontSize: 14, fontWeight: 500 }}>Advanced sync options</Text>}
  onOpenChange={(next) => open.set(next)}
>
  <Text>Incremental checks upload only changed chunks.</Text>
</ToneCollapsible>;
<ToneButton size="xs" variant="secondary" label={open() ? "Collapse" : "Expand"} onPress={() => open.set(!open())} />;

// 图标在前的箭头、隐藏箭头、禁用与纸面卡片
<ToneCollapsible trigger="Start chevron" chevronSide="start">Body</ToneCollapsible>;
<ToneCollapsible trigger="No chevron" showChevron={false}>Body</ToneCollapsible>;
<ToneCollapsible trigger="Disabled" disabled defaultOpen>Body</ToneCollapsible>;
<ToneCollapsible variant="bordered" defaultOpen trigger="Bordered section">Body</ToneCollapsible>;
```

### Props

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控展开状态；省略时使用 `defaultOpen` 的内部状态。 |
| `defaultOpen` | `boolean` | `false` | 初始展开（`open` 未设置时）。 |
| `onOpenChange` | `(open: boolean) => void` | — | 触发按钮请求切换后的状态（禁用时不调用）。 |
| `disabled` | `boolean` | `false` | 禁用触发按钮（45% 不透明度、读屏禁用、拒绝按压）；内容若已展开仍显示。 |
| `variant` | `"plain" \| "bordered"` | `"plain"` | `plain` 无框；`bordered` 为 1px 边框 + 16pt 圆角 + `tone-bg-surface` 纸面。 |
| `showChevron` | `boolean` | `true` | 是否显示 14pt 旋转箭头。 |
| `chevronSide` | `"start" \| "end"` | `"end"` | 箭头位于触发内容之前或之后。 |
| `trigger` | `JSX.Element \| string` | — | 触发内容；字符串自动套用 Tone 14pt/500 ink 标签，节点自行设样式。 |
| `children` | `JSX.Element` | — | 展开时显示的面板内容；关闭期间保持挂载。 |
| `reveal` | `boolean` | `true` | 使用基座弹簧高度揭示；`false` 时立即出现/移除。 |
| `accessibilityLabel` | `string \| null` | — | 触发按钮内容不足时的可访问名。 |
| `testID` | `string` | — | 根标识；触发 `${testID}-trigger`、内容 `${testID}-content`、箭头 `${testID}-chevron`。 |
| `style` | `Live<ViewStyle>` | — | 追加到根样式（`collapsibleLook().rootStyle` 之上）。 |
| `class` | `string` | — | 根类名。 |

## ToneLineAreaChart — `line-area-chart` (折线面积图)

ToneLineAreaChart —— Tone UI 的折线与面积图适配到 NSH：NSH `Canvas` 绘制阈值带、网格线（含强零线）、渐变面积填充、平滑单调 / 线性 / 阶梯曲线、虚线序列、参考线、单点标记与悬停准线/光晕/圆点，原生 `Text`/`View` 叠加层提供 Y 轴刻度与抽稀 X 轴标签、目标带/参考线标签、可切换图例、玻璃浮层提示（逐序列数值 + 堆叠合计行）与礼貌实时区域；`ToneChartSyncProvider` 按 `syncId` 跨图同步活动索引；`en`/`zh*` 内置文案，全部颜色来自 token（`tone-chart-1..8`）。

### API —— `ToneLineAreaChart`

| 属性 | 类型 | 说明 |
|---|---|---|
| `labels` | `string[]` | X 轴标签，与数据索引一一对应 |
| `series` | `ToneChartSeries[]` | `{ id, label, data, colorVar?, area?, dashed? }`；首序列 2pt、其余 1.75pt |
| `height` | `number = 224` | 图表高度（点） |
| `valueFormatter` | `(v:number)=>string` | 提示/读屏数值格式；默认 `defaultChartValueFormatter` |
| `yTickFormatter` | `(v:number)=>string` | Y 刻度标签；默认 `formatDefaultChartYTick(tick, span)` |
| `ariaLabel` | `string = "Line and area chart"` | 绘图区/空状态的无障碍名称 |
| `showGrid` | `boolean = true` | 水平网格线（关闭时跨零值域仍显示零线） |
| `showLegend` | `boolean = true` | 可切换图例行 |
| `smooth` | `boolean = true` | 未设置 `curve` 时启用平滑单调曲线 |
| `curve` | `"smooth" \| "linear" \| "step"` | 覆盖 `smooth` |
| `stacked` | `boolean = false` | 累计堆叠面积/折线 + 提示合计行 |
| `syncId` | `string` | `ToneChartSyncProvider` 内的共享通道 |
| `referenceLines` | `ToneChartReferenceLine[]` | `{ value, label?, colorVar?, dashed? }` |
| `thresholdBands` | `ToneChartThresholdBand[]` | `{ from, to, label?, colorVar? }` |
| `onPointClick` | `(payload: ToneChartPointClickPayload)=>void` | 点击/轻点或 Enter/Space；payload 为 `{ index, label, values }` |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案语言（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子节点使用 `-plot`、`-canvas`、`-plot-wrap`、`-legend`、`-tick-N`、`-x-N`、`-band-label-N`、`-ref-label-N`、`-tooltip`、`-tooltip-label`、`-tooltip-row-<id>`、`-tooltip-value-<id>`、`-tooltip-total`、`-tooltip-total-value`、`-live`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneKpiCard — `kpi-card` (指标卡片)

ToneKpiCard — Tone UI 指标读数卡片（bucket B：View/Text + Canvas + ToneSkeleton）：raised/subtle 卡片表面、14pt/500 弱化标签与 status/icon/箭头尾部组、25pt/600 等宽数字值（本地化数字格式化）或轻量 hero 遥测数字、语义趋势 delta（success/destructive/neutral + 方向箭头或横杠）、对比副标题、96×28 Canvas 迷你趋势图（折线 + 渐变面积 + 描边端点）、目标读数与 4pt 进度条、次要指标行与页脚、忙碌加载骨架、可点击按钮与净化链接、深色 token 与窄屏布局。

```tsx
import { ToneKpiCard } from "nsh-tone";

function Metrics() {
  return (
    <ToneKpiCard
      label="Active Docs"
      value={1482}
      delta="+1.83%"
      deltaTone="success"
      comparison="vs last 30d"
      icon="file-text"
      sparkline={[12, 15, 13, 18, 17, 22, 20, 26]}
      target={{ current: 1482, goal: 2000, label: "Quarterly goal" }}
      secondaryMetric={{ label: "Weekly growth", value: "6.4%" }}
      footer="Updated 2 min ago"
    />
  );
}
```

### API — ToneKpiCard

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | 必填 | 指标名称（14pt/500 弱化） |
| `value` | `number \| string` | 必填 | 核心数值；数字格式化，字符串原样输出 |
| `prefix` / `suffix` | `string` | — | 值前后缀 |
| `decimals` | `number` | — | 固定小数位（0–20）；默认最多 3 位 |
| `delta` | `string` | — | 趋势变化标签 |
| `deltaTone` | `"success" \| "destructive" \| "danger" \| "neutral"` | `"success"` | Delta 颜色与默认箭头方向（`danger` 为 `destructive` 别名） |
| `comparison` | `string` | — | delta 旁对比副标题 |
| `sparkline` | `ReadonlyArray<number>` | — | 趋势样本；长度 ≥ 2 时绘制 |
| `sparklineAnimate` | `boolean` | `false` | 为对齐保留；NSH 直接绘制最终图形 |
| `icon` | `ToneIconName \| JSX.Element` | — | 表头图标（内置名 → 16pt faint；JSX 原样） |
| `status` | `JSX.Element` | — | 表头右上角状态槽（如 ToneBadge） |
| `target` | `ToneKpiCardTarget` | — | 目标读数 + 4pt 进度条 |
| `secondaryMetric` | `ToneKpiCardSecondaryMetric` | — | 细线下次要指标行 |
| `footer` | `string \| number \| JSX.Element` | — | 细线下页脚槽 |
| `onClick` | `() => void` | — | 卡片变为可按压按钮 |
| `href` | `string` | — | 卡片变为净化链接 |
| `appearance` | `"default" \| "hero"` | `"default"` | 25pt/600 展示体或轻量流式遥测数字 |
| `variant` | `ToneKpiCardVariant` | `"default"` | `default` → raised；`subtle` → 内凹底；`outline`/`ghost` 透传 |
| `animateNumber` | `boolean` | `true` | 为对齐保留；NSH 静态渲染 |
| `loading` | `boolean` | `false` | 忙碌状态 + 骨架行 |
| `locale` | `string` | NSH `locale()` | 加载/进度标签文案（`zh*` → 中文）与中文显示字距 |
| `accessibilityLabel` | `string \| null` | — | 无障碍名称覆盖 |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到根样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

## ToneAgentGraph — `agent-graph` (智能体编排图)

ToneAgentGraph —— Tone UI 的多智能体并行 DAG 执行拓扑，适配到 NSH View、`nsh` Canvas / Scroll、`nsh/base` Button、ToneBadge、ToneCopyButton、ToneSpinner、ToneIcon 与 `signal`：`.tone-card` 纸面（16pt 连续圆角、1pt `tone-border`、`shadowCard`、裁剪），带分隔线的 subtle 工具条（14×10pt 内边距、8pt 间距）含 14pt muted `cpu` 图标、14pt/600 墨色标题（「Multi-Agent Execution DAG」/「Multi-Agent DAG 执行拓扑」）、等宽 13pt tabular muted `N nodes` / `N 节点` 徽章（6pt 圆角、6×2pt 内边距）与带边框缩放组（surface 底、10pt 圆角、2pt 内边距，24pt 减号 / 最小 44pt 百分比重置 / 24pt 加号按钮）；下方 `recessed` 画布（默认高 `clamp(220, 440, layout.height + 24)`）滚动一个按缩放比缩放（自左上 `scale(zoom)`，0.6–1.4）的舞台，Canvas 绘制 18pt 点阵网格与带 14pt 箭头的三次贝塞尔边（重试边 `tone-warning` 虚线、激活边 2pt `tone-accent`、其余 1.5pt `tone-border-strong` 实线），其上是中点标签胶囊（surface、1pt 边框、9pt 圆角、6×3pt 内边距、等宽 13pt muted）与绝对定位的 192×74 节点按钮（surface、`radii.lg` 16 圆角、1pt 边框、12×8pt 内边距、`shadowXs`/`shadowSm`；选中为强调色边、错误为 danger-border、悬停为 border-hover），含 12pt 状态图标、14pt/600 墨色名称、等宽 13pt muted 角色徽章（上限 68pt、6pt 圆角、6×2pt 内边距）、等宽 13pt tabular faint 耗时或状态 + `${compact} tok`，以及 7pt 连接圆点；可选静态 160×100 小地图；选中节点的检查器抽屉（subtle 底、1pt 顶线、14pt 内边距：名称、neutral 角色徽章、状态徽章、sm Copy JSON、28pt 关闭按钮；并排 Input / Output surface 代码井上限 144pt、两空格 JSON；danger-soft 等宽错误块）。

### API —— `ToneAgentGraph`

| 属性 | 类型 | 说明 |
|---|---|---|
| `nodes` | `ReadonlyArray<ToneAgentGraphNode>` | DAG 节点（`{ id, name, role?, status, layer?, durationMs?, tokens?, input?, output?, error? }`） |
| `edges` | `ReadonlyArray<ToneAgentGraphEdge>` | 有向边（`{ id?, from, to, label?, critical?, retry? }`） |
| `title` | `string` | 工具条标题；默认「Multi-Agent Execution DAG」/「Multi-Agent DAG 执行拓扑」 |
| `selectedNodeId` | `string \| null` | 受控选中节点 id（`null` 清除）；省略时内部维护选中 |
| `onSelectNode` | `(node: ToneAgentGraphNode \| null) => void` | 以切换后的节点调用，取消选中时为 `null` |
| `defaultZoom` | `number = 1` | 初始缩放，钳制 0.6–1.4（非有限 → 1） |
| `height` | `number` | 可选画布高度；默认 `clamp(220, 440, layout.height + 24)` |
| `draggable` | `boolean = true` | 仅为兼容性接受；原生舞台不拖动节点 |
| `showMiniMap` | `boolean = false` | 显示静态小地图预览 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根卡片附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根卡片附加样式，最后合并 |

## ToneComboChart — `combo-chart` (柱线组合图)

ToneComboChart —— Tone UI 的双轴柱线组合图适配到 NSH：NSH Canvas 绘制水平网格线（有柱时取左轴刻度，无柱时取右轴刻度）、6pt 悬停槽位底色带、左轴（强制含零）分组或堆叠柱（0.88 / 0.9 透明度，其它槽位悬停时 0.42）、独立右轴折线（2pt 单调/线性/阶梯描边，虚线 `[4,4]`，单点 4pt 圆点带 2pt `surface` 描边环）、绑定左右轴的参考线（1.25pt 虚线 `[4,3]`）以及悬停十字线与带描边环的折线活动点；原生 Text/View 叠加层提供左右两列刻度、顶部轴标题、按步长稀疏的类目标签、参考线标签、图上图例（可切换）、玻璃浮层 tooltip、礼貌实时区域、指针悬停/点击、键盘 ArrowLeft/Right/Home/End/Escape/Enter/Space、`syncId` 配合 ToneChartSyncProvider 以及空状态盒。

### API —— `ToneComboChart`

| Prop | 类型 | 说明 |
|---|---|---|
| `labels` | `string[]` | 类目标签（每个标签一个槽位） |
| `barSeries` | `ToneBarSeries[]` | `{ id, label, data, colorVar? }`，绑定左轴 |
| `lineSeries` | `ToneChartSeries[]` | `{ id, label, data, colorVar?, dashed? }`，绑定右轴 |
| `height` | `number = 240` | 图表高度（pt） |
| `leftAxisLabel` / `rightAxisLabel` | `string` | 轴标题（顶部内边距升至 22pt；无折线时隐藏右标题） |
| `leftTickFormatter` / `rightTickFormatter` | `(v:number)=>string` | 刻度文本（默认 `formatDefaultChartYTick`） |
| `leftValueFormatter` / `rightValueFormatter` | `(v:number)=>string` | tooltip/读数值（默认分组数字） |
| `stackedBars` | `boolean = false` | 按类目累积堆叠柱 |
| `curve` | `"smooth" \| "linear" \| "step" = "smooth"` | 折线插值 |
| `barRadius` | `number = 4` | 柱圆角（钳制到柱宽一半；堆叠内段固定 1.5pt） |
| `showGrid` | `boolean = true` | 水平网格线 |
| `showLegend` | `boolean = true` | 图上可切换图例 |
| `syncId` | `string` | `ToneChartSyncProvider` 的共享通道 id |
| `referenceLines` | `ToneComboReferenceLine[]` | `{ value, label?, colorVar?, dashed?, axis?: "left" \| "right" }` |
| `onPointClick` | `(payload: ToneChartPointClickPayload) => void` | 指针点击 / Enter / Space 激活（`{ index, label, values }`） |
| `ariaLabel` | `string` | 无障碍名称（默认 `"Dual-axis combination chart"`） |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案 locale（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-plot-wrap`、`-plot`、`-canvas`、`-live`、`-live-text`、`-tooltip`、`-tooltip-label`、`-tooltip-row-<id>`、`-tooltip-value-<id>`、`-legend`、`-legend-<id>`、`-legend-marker-<id>`、`-axis-left`、`-axis-right`、`-ltick-<n>`、`-rtick-<n>`、`-category-<n>`、`-ref-label-<n>`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneBarChart — `bar-chart` (柱状图)

ToneBarChart —— Tone UI 的柱状图适配到 NSH：NSH `Canvas` 绘制阈值带、值轴网格线（横向或纵向）、跨正负值域的强零线、悬停槽高亮、圆角分组/堆叠柱（非悬停槽 42% 变暗）、100% 堆叠归一化与百分比药丸、参考线；原生 `Text`/`View` 叠加层提供值刻度（ASCII 负号 / 紧凑 / %）、类别标签（横向行超过 10 字符截断为 9 字符 + 省略号）、带/参考线标签、直接数值标签、堆叠合计、可切换图例、玻璃浮层提示（堆叠合计行）与礼貌实时区域；支持纵向/横向、`ToneChartSyncProvider` 同步、指针悬停/点击与 Arrow/Home/End/Escape/Enter/Space 键盘操作。

### API —— `ToneBarChart`

| 属性 | 类型 | 说明 |
|---|---|---|
| `labels` | `string[]` | 类别标签，每个一项槽位 |
| `series` | `ToneBarSeries[]` | `{ id, label, data, colorVar? }` |
| `height` | `number` | 纵向默认 224；横向 `max(180, labels × 40 + 40)` |
| `orientation` | `"vertical" \| "horizontal"` | 默认 `"vertical"` |
| `valueFormatter` | `(v:number)=>string` | 提示、直接标签与读屏数值；默认 `defaultChartValueFormatter` |
| `tickFormatter` | `(v:number)=>string` | 值刻度标签；默认 normalized `%` 或 `formatDefaultChartYTick(v, span, true)` |
| `ariaLabel` | `string = "Bar chart"` | 绘图区/空状态的无障碍名称 |
| `showGrid` | `boolean = true` | 网格线（关闭时跨零值域仍显示零线） |
| `showLegend` | `boolean = true` | 可切换图例行 |
| `barRadius` | `number = 4` | 柱圆角（限制在柱厚一半内） |
| `stacked` | `boolean = false` | 累计堆叠柱 |
| `normalized` | `boolean = false` | 100% 归一化堆叠（隐含堆叠；0–100% 轴；合计行累计原始正值） |
| `showValues` | `boolean = false` | 直接数值标签、堆叠合计或 normalized 百分比药丸 |
| `syncId` | `string` | `ToneChartSyncProvider` 内的共享通道 |
| `referenceLines` | `ToneChartReferenceLine[]` | `{ value, label?, colorVar?, dashed? }` |
| `thresholdBands` | `ToneChartThresholdBand[]` | `{ from, to, label?, colorVar? }` |
| `onPointClick` | `(payload: ToneChartPointClickPayload)=>void` | 点击/轻点或 Enter/Space；payload 为 `{ index, label, values }` |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案语言（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子节点使用 `-plot`、`-canvas`、`-plot-wrap`、`-legend`、`-tick-N`、`-category-N`、`-band-label-N`、`-ref-label-N`、`-value-<c>-<series>`、`-pill-<c>-<series>`、`-total-<c>`、`-tooltip`、`-tooltip-label`、`-tooltip-row-<id>`、`-tooltip-value-<id>`、`-tooltip-total`、`-tooltip-total-value`、`-live`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneFunnelChart — `funnel-chart` (转化漏斗图)

ToneFunnelChart —— Tone UI 的转化漏斗图适配到 NSH：role="region" 列中的原生 View 阶段行（radii.lg、8pt 内距、6pt 间距），含等宽两位序号、标签、可选说明、半粗数值、可选 vs 对比文本、带边框的整体转化徽章、24pt 主轨道（3%–100% 宽条，chart-1..8 或 colorVar，radii.md）与可选 8pt 胶囊对比轨道（chart-2），上方可选 8pt 圆点对比图例；首阶段之后的步间留存行（↓ 步间留存 <百分比>）；悬停/聚焦高亮当前阶段并将其它阶段降至 0.52 透明度；可点击时为可聚焦 role="button" 行，指针按下及 Enter/Space 触发 onStageClick(stage, index)；空状态为 140pt 盒。

### API —— `ToneFunnelChart`

| Prop | 类型 | 说明 |
|---|---|---|
| `stages` | `ToneFunnelStage[]` | `{ id, label, value, compareValue?, colorVar?, detail? }`，按漏斗顺序 |
| `valueFormatter` | `(value: number) => string` | 阶段数值与 `vs` 对比数值；默认 `formatToneNumber(v, { locale })` |
| `primaryLabel` / `compareLabel` | `string` | 图例标签；默认 `Current`/`Comparison` 或 `当前周期`/`对比基线` |
| `showStepRates` | `boolean = true` | 为首阶段之后的阶段渲染 `↓ 步间留存 <百分比>` 行 |
| `showOverallRates` | `boolean = true` | 在每个阶段渲染整体转化徽章 |
| `onStageClick` | `(stage: ToneFunnelStage, index: number) => void` | 使阶段行成为可聚焦按钮，按下（指针 / Enter / Space）时调用 |
| `ariaLabel` | `string` | 区域 / 空状态盒的无障碍名称 |
| `emptyLabel` | `string` | 覆盖 `"No data"` / `"暂无数据"` |
| `locale` | `string` | 文案与数字 locale（`en` / `zh*`）；默认 NSH `locale()` |
| `testID` | `string` | 前缀；子元素使用 `-legend`、`-legend-primary-dot`、`-legend-primary-label`、`-legend-compare-dot`、`-legend-compare-label`、`-stages`、`-stage-<n>`、`-step-<n>`、`-step-icon-<n>`、`-step-label-<n>`、`-step-rate-<n>`、`-body-<n>`、`-head-<n>`、`-index-<n>`、`-label-<n>`、`-detail-<n>`、`-value-<n>`、`-compare-<n>`、`-overall-<n>`、`-overall-text-<n>`、`-track-<n>`、`-bar-<n>`、`-compare-track-<n>`、`-compare-bar-<n>`、`-empty`、`-empty-text` |
| `class` / `className` / `style` | — | 根样式扩展 |

## ToneStatusView — `status-view` (状态页)

ToneStatusView — Tone UI 的无边框状态/空状态面板（bucket B：View/Text + Button）：6 种预设（empty/404/403/500/offline/rate-limited），96×64 Canvas 主题 token 线稿插画、compact 36×36 图标模式、中英预设文案、等宽代码、15pt/600 标题、14pt/400 弱化描述、可复制 Trace ID 胶囊（剪贴板 + 1.5s 勾选）、次/主操作按钮、alert/region/status 角色、深色 token 与窄屏折行。

```tsx
import { ToneStatusView } from "nsh-tone";

function ErrorPage() {
  return (
    <ToneStatusView
      status="500"
      traceId="req_94f2a8c"
      primaryAction={{ label: "Retry", icon: "refresh-cw", onClick: () => location.reload() }}
      secondaryAction={{ label: "Back home", onClick: () => navigate("/") }}
    />
  );
}
```

### API — ToneStatusView

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `status` | `ToneStatusKind` | 必填 | 预设异常/空状态类型 |
| `title` | `string` | 预设 | 覆盖本地化预设标题 |
| `description` | `string` | 预设 | 覆盖描述；`""` 隐藏 |
| `code` | `string` | 预设 | 覆盖代码徽标（empty 默认省略）；`""` 隐藏 |
| `traceId` | `string` | — | 渲染可复制的等宽 trace 胶囊 |
| `illustration` | `ToneStatusIllustration \| false` | 预设（compact 时为 null） | 覆盖插画，或 `false` 用紧凑图标 |
| `primaryAction` | `ToneStatusAction` | — | 主操作（填充按钮，在次操作之后） |
| `secondaryAction` | `ToneStatusAction` | — | 次操作（凸起按钮，忽略 `icon`） |
| `compact` | `boolean` | `false` | 16/24 内边距并用图标盒替代插画 |
| `role` | `ToneStatusRole` | 按 status | 覆盖可访问性角色 |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 预设文案与 trace 读屏名语言（`zh*`） |
| `accessibilityLabel` | `string \| null` | region 时为标题 | 可读名覆盖 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根面板样式 |
| `class` / `className` | `string` | — | 根附加类名 |
| `testID` | `string` | — | 根为 `testID`；插画 `-illustration`（`-illustration-wrap`）、紧凑图标 `-icon`、代码 `-code`、标题 `-title`、描述 `-description`、trace 槽 `-trace-wrap`、按钮 `-trace`（`-trace-label`、`-trace-value`、`-trace-icon`）、操作区 `-actions`、`-primary`、`-secondary` |

## ToneDesktopTitlebar — `desktop-titlebar` (桌面端标题栏)

ToneDesktopTitlebar — Tone UI 的桌面窗口标题栏，基于 NSH `View`、`Text`、`nsh/base` `Button`、`ToneIcon` 与 `ToneKbd`（B 类组合件，目录名 "Desktop Titlebar" 桌面端标题栏）：38pt（`tone-titlebar-h`）的 `tone-glass-bar` 玻璃栏（`tone-bg` 纸面、1pt `tone-rail` 底边、栏发丝阴影、裁剪、不可选字、聚焦时透明度 1 / 失焦 0.75、`role="toolbar"`），内含三个簇。左簇（`-left-cluster`）：`macos` 下是 78pt 原生红绿灯占位（`-traffic-lights`，对无障碍隐藏）或三个 12pt 模拟圆点（`-dot-close`、`-dot-minimize`、`-dot-zoom`；聚焦时 danger / warning / success，失焦时 muted；1pt `tone-border` 描边）；可选的 `left` 节点（`-left`）；标题块（`-title-block`，`-title` 13pt/600 墨色、`-subtitle` 13pt muted，窗口宽 ≥ `sm` 640pt 时显示副标题）。中簇：给出 `searchPlaceholder` 时显示 26pt 高的命令搜索触发器（`-search`，120–300pt 伸缩、`radii.sm` 连续圆角、1pt `tone-border`、`tone-bg-subtle` 填充、12pt `search` 图标着 `tone-ink-faint`、13pt `tone-ink-muted` 占位文案、`sm` 起显示无边框 `ToneKbd` 快捷键芯片 `-search-shortcut` 默认 `⌘K`；悬停 `tone-border-hover` + 墨色；按下调用 `onSearchClick`）。右簇（`-right-cluster`）：可选的 `right` 节点（`-right`），以及 `windows` 下经 1pt `tone-border-subtle` 起始分隔线分组的窗口控制组（`-controls`）——三个 24×28pt 按钮（`-minimize`、`-maximize`、`-close`；`minus` 12pt、`square` 10pt、`x` 12pt 图形，静止 `tone-ink-muted`，悬停 `tone-bg-hover` + 墨色，关闭按钮悬停 `tone-danger-solid` + `on-danger`），名称为 最小化 / 最大化 / 关闭（zh）或 `Minimize` / `Maximize` / `Close`（en）。`platform="none"` 两者都不绘制。`viewportWidth`（驱动 `sm` 断点，默认 `windowSize().width`）、`locale`、`class`/`className`、`testID` 与 `style` 为 NSH 增补。

### API — `ToneDesktopTitlebar`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `string` | 窗口 / 文档标题（13pt 半粗墨色，省略） |
| `subtitle` | `string` | 标题后的可选副标题（13pt muted，省略；低于 640pt 隐藏） |
| `left` | `JSX.Element \| JSX.Element[]` | 左簇中红绿灯之后的可选节点（4pt 间距） |
| `searchPlaceholder` | `string` | 命令搜索占位文案；设置时显示居中搜索触发器并以其命名 |
| `searchShortcut` | `string = "⌘K"` | 无边框快捷键芯片文案（低于 640pt 或为空时隐藏） |
| `onSearchClick` | `() => void` | 搜索触发器被按下 |
| `right` | `JSX.Element \| JSX.Element[]` | 右簇中窗口控制之前可选节点 |
| `platform` | `"macos" \| "windows" \| "none" = "macos"` | `macos`：红绿灯；`windows`：窗口控制；`none`：都不绘制 |
| `nativeTrafficLights` | `boolean = true` | macOS 下保留 78pt 原生占位（默认），而非绘制模拟圆点 |
| `onMinimize` / `onMaximize` / `onClose` | `() => void` | Windows 控制回调 |
| `focused` | `boolean = true` | 窗口聚焦：为 false 时栏降至 0.75 并灰化模拟圆点 |
| `locale` | `string` | 窗口控制名称语言（`zh*` → 中文）；未设时取 NSH `locale()` |
| `viewportWidth` | `number` | 640pt `sm` 断点所用窗口宽度（NSH 增补；默认 `windowSize().width`） |
| `class` / `className` | `string` | 栏额外类名 |
| `testID` | `string` | 栏 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的栏额外样式 |

## ToneFontSizeControl — `font-size-control` (字号调节)

ToneFontSizeControl — Tone UI 基准字号切换器，基于 NSH ToneToggleGroup（分段 13/14/15/16px）与 ToneButton 步进器（A- / Npx / A+ 胶囊，look 位于 looks/font-size-control.ts）：受控 size + onChange、自定义 steps、controlSize sm/md、禁用、中英读屏名与步进按钮标签、响应式 size/steps/locale、等宽 Npx 读数、搭配主题 fontSize。

```tsx
import { signal } from "nsh";
import { ToneFontSizeControl, ToneThemeScope, type ToneFontSizeStep } from "nsh-tone";

function TextSettings(props: { children: JSX.Element }) {
  const size = signal<ToneFontSizeStep>(14);
  return (
    <ToneThemeScope fontSize={String(size()) as "14"}>
      <ToneFontSizeControl size={size()} onChange={(s) => size.set(s)} />
      {props.children}
    </ToneThemeScope>
  );
}
```

### API

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `Live<T>` | — | 当前基准字号档位（px，受控） |
| `onChange` | `(size: T) => void` | — | 分段按压或步进器 A-/A+ 选择档位时回调 |
| `steps` | `Live<ReadonlyArray<T> \| undefined>` | `[13, 14, 15, 16]` | 可用档位顺序；标签为 `${step}px` |
| `controlSize` | `Live<"sm" \| "md" \| undefined>` | `"sm"` | 分段形态尺寸：`sm`（触控 32pt 开关）或 `md`（36pt） |
| `variant` | `"segmented" \| "stepper"` | `"segmented"` | `segmented` 渲染开关组轨道；`stepper` 渲染 A- / `Npx` / A+ 胶囊。挂载时选定（非响应式） |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用全部分段选项或两个步进按钮（按压抛出 `ERR_NSH_TEST_DISABLED`） |
| `ariaLabel` | `string \| null` | 本地化 | 读屏名称覆盖；默认 `UI font size`（英文）/ `界面字号`（中文） |
| `accessibilityLabel` | `string \| null` | — | `ariaLabel` 别名（NSH） |
| `locale` | `Live<string \| undefined>` | `"en"` | `zh*`（含 `zh-tw`）使用中文组名与步进按钮标签（`减小字号` / `增大字号`）；档位标签仍为 `${n}px` |
| `class` / `className` | `string` | — | 追加到根轨道 / 步进胶囊的类名（`className` 优先） |
| `testID` | `string` | — | 根 testID；分段选项 `${testID}-item-${step}`（如 `-item-15`），步进部件 `-dec`、`-value`、`-inc` |

## ToneIndexBar — `index-bar` (字母索引栏)

ToneIndexBar — Tone UI 的 A–Z / 城市 / 联系人索引列表（bucket B：View/Text + Scroll）：固定高度卡片（默认 360pt）、分组区段与可吸顶标题（position sticky）、默认 46pt 行（标签 + 可选等宽 meta、悬停填充与焦点环）或自定义 renderItem、悬浮在右侧的 24pt 索引栏（最多 20pt 高的按比例分配字母键、当前键 accent-solid / on-accent、12pt/600）、按下/拖动与方向键/Home/End（不环绕）跳转到区段顶部、滚动时自动高亮（顶部 +4pt；到底部选中末节）、550/320ms 自动隐藏的 56pt 悬浮玻璃指示气泡（polite 实时区域、禁指针）；中英文案、深浅色 token、动态增删区段。

```tsx
import { ToneIndexBar, type ToneIndexSection } from "nsh-tone";

const contacts: ReadonlyArray<ToneIndexSection> = [
  {
    index: "A",
    title: "A",
    items: [
      { id: "a1", label: "Alice Chen", meta: "Design" },
      { id: "a2", label: "Aiden Park", meta: "Engineering" },
    ],
  },
  { index: "B", title: "B", items: [{ id: "b1", label: "Ben Zhao", meta: "Platform" }] },
];

function Contacts() {
  return (
    <ToneIndexBar
      sections={contacts}
      height={360}
      onItemClick={(item, section) => open(item, section)}
      onActiveChange={(index) => track(index)}
    />
  );
}
```

### API — ToneIndexBar

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `sections` | `ReadonlyArray<ToneIndexSection<T>>` | 必填 | 分组区段；每段 `{ index, title?, items }`，项 `{ id, label, meta? }` |
| `height` | `number \| string` | `360` | 列表高度（数字或如 `"100%"`） |
| `stickyHeaders` | `boolean` | `true` | 滚动时区段标题吸顶 |
| `onItemClick` | `(item: T, sectionIndex: string) => void` | — | 默认行点击回调（提供时行可交互、可聚焦） |
| `renderItem` | `(item: T, sectionIndex: string) => JSX.Element` | — | 自定义行渲染函数 |
| `onActiveChange` | `(index: string) => void` | — | 当前索引键变化回调（滚动或索引栏触发） |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | 文案语言（`zh*` 为中文） |
| `class` / `className` | `string` | — | 根附加类 |
| `accessibilityLabel` | `string \| null` | — | 索引栏无障碍名称覆盖（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到根卡片样式的覆盖（NSH 新增） |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

## ToneInputGroup — `input-group` (组合输入框)

ToneInputGroup（+ Addon、Text、Button）— Tone UI 组合输入框框架，基于 NSH View + 上下文 + looks/input-group.ts：微凹 Tone 输入井（sm 32 / md 36 / lg 42、accent focus-within 光晕、危险 invalid 环、禁用 50% 变淡）、tone-bg-subtle 齐平附加条（1pt 分隔线与 9pt 外圆角）、muted 500 字重标签、支持 inline-start/inline-end 对齐的齐平侧按钮，以及 ToneInput 上下文集成（去掉自身输入井并无边框填满框架）。

```tsx
import { ToneInput, ToneInputGroup, ToneInputGroupAddon, ToneInputGroupText } from "nsh-tone";

function WorkspaceUrl(props: { value: string; onChange: (value: string) => void }) {
  return (
    <ToneInputGroup accessibilityLabel="Workspace URL">
      <ToneInputGroupAddon align="inline-start">
        <ToneInputGroupText>https://</ToneInputGroupText>
      </ToneInputGroupAddon>
      <ToneInput
        accessibilityLabel="Subdomain"
        value={props.value}
        onChange={(e) => props.onChange(e.value)}
      />
      <ToneInputGroupAddon align="inline-end">
        <ToneInputGroupText>.tonenote.dev</ToneInputGroupText>
      </ToneInputGroupAddon>
    </ToneInputGroup>
  );
}
```

### API — ToneInputGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `Live<"sm" \| "md" \| "lg" \| undefined>` | `"md"` | 框架高度 `32 / 36 / 42`（内容高度扣除 1pt 边框），由附加条、标签、按钮与内部 ToneInput 继承 |
| `invalid` | `Live<boolean \| undefined>` | `false` | 危险边框与危险焦点环；内部 ToneInput 继承无效状态 |
| `disabled` | `Live<boolean \| undefined>` | `false` | 框架变淡至 50%，组暴露 disabled 并禁用内部 ToneInput 与 ToneInputGroupButton |
| `name` | `string` | — | 存入组上下文表单名（对齐 Tone field 上下文；NSH 无隐藏表单字段） |
| `children` | `JSX.Element \| JSX.Element[]` | — | 按行顺序排列的附加条、标签、`ToneInput` 与按钮 |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | `group` 角色读屏名称 |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到框架（宽度、外边距、flex） |
| `class` / `className` | `string` | — | 框架类名（`className` 优先） |
| `testID` | `string` | — | 根 testID |

### API — ToneInputGroupAddon

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `align` | `Live<"inline-start" \| "inline-end" \| undefined>` | `"inline-start"` | `inline-start` 圆左侧角、分隔线在末端（右）；`inline-end` 圆右侧角、分隔线在起始（左） |
| `children` | `JSX.Element \| JSX.Element[]` | — | 通常为 `ToneInputGroupText`，或图标/内容 |
| `accessibilityLabel` | `string \| null` | — | 附加条容器标签 |
| `style` / `class` / `className` / `testID` | — | — | 样式最后合并、类名、testID |

### API — ToneInputGroupText

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element \| string \| number` | — | 行内标签内容（`https://`、`USD`、`$` 等） |
| `accessibilityLabel` | `string \| null` | — | 读屏标签覆盖 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到文本/行样式 |
| `class` / `className` / `testID` | — | — | 类名与 testID |

### API — ToneInputGroupButton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 可见标签 |
| `icon` | 内置 Lucide 图标名 | — | 前置图标（按尺寸 12/14/16pt） |
| `children` | `JSX.Element` | — | 自定义内容替换默认图标 + 标签 |
| `align` | `Live<"inline-start" \| "inline-end" \| undefined>` | `"inline-end"` | 所在侧：`inline-end` 分隔线在起始、圆右侧角；`inline-start` 镜像。NSH 扩展，替代 Tone 的 `first:`/`last:` 选择器 |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用按钮（父组禁用时同样禁用） |
| `onPress` | `() => void` | — | 按压回调 |
| `accessibilityLabel` | `string \| null` | `label` | 读屏名称 |
| `style` / `class` / `className` / `testID` | — | — | 样式最后合并、类名、testID |

## ToneTokenMeter — `token-meter` (Token 用量条)

ToneTokenMeter —— Tone UI 的上下文窗口用量计，适配到 NSH View、`nsh/base` Button、ToneProgressRing、TonePopover 与 ToneButton：紧凑的自适应宽度触发器（`surface` 底色 + 1pt `tone-border`、10pt 圆角、10×4pt 内边距），内含 16pt 用量圆环（≥85% danger、≥68% warning，其余根墨色）、13pt/600 tabular 墨色百分比、13pt tabular muted 紧凑 `已用 / 上限` 计数，以及 1pt 左分隔线后的可选 13pt faint `$N.NNN` 费用芯片；触发器开关 288pt 弹层（14pt 内边距、10pt 圆角、弹层阴影），内含标题 + 可选等宽模型徽章、8pt 胶囊占比条（四段累计：系统 `chart-1`、历史 `chart-2`、文件 `chart-4`、输出 `chart-3`）、四行分解（8pt 圆点、13pt secondary 标签、13pt/500 墨色紧凑计数）、三格遥测条（缓存命中、预估费用、吞吐）与可选全宽「管理上下文预算」按钮。

### API —— `ToneTokenMeter`

| Prop | 类型 | 说明 |
|---|---|---|
| `usedTokens` | `number` | 上下文窗口已用 token 数（非有限在百分比 / 默认分解中按 0 处理） |
| `maxTokens` | `number` | 上下文窗口上限（`< 1` 或非有限时分母取 1）；同样以紧凑格式显示在触发器计数中 |
| `breakdown` | `ToneTokenBreakdown` | 显式 `{ system, history, files, output }`；省略时按 `usedTokens` 的 14% / 32% / 42% / 余量拆分 |
| `cacheHitRate` | `number` | `(0, 1]` 小数乘 100 或已是百分比，取整并钳制；显示缓存遥测格 |
| `estimatedCostUsd` | `number` | 美元费用，以 `$N.NNN` 显示在触发器芯片与费用遥测格 |
| `tokensPerSec` | `number` | 生成吞吐，以 `N t/s` 显示在吞吐遥测格 |
| `model` | `string` | 弹层头部可选的等宽模型徽章（空值隐藏） |
| `align` | `"start" \| "center" \| "end" = "end"` | 弹层相对触发器的对齐方式 |
| `onOpenTray` | `() => void` | 设置后渲染托盘区与全宽「管理上下文预算」按钮；按下时触发 |
| `locale` | `string` | 文案与数字 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 触发器附加 class |
| `testID` | `string` | 触发器 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 触发器附加样式，最后合并 |
