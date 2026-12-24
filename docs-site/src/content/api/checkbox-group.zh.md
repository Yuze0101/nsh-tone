---
title: Checkbox Group 复选框组
description: ToneCheckboxGroup — Tone UI 多选复选框组，基于 NSH View（role group）+ ToneCheckbox 列表行与自定义可按压卡片 + looks/checkbox-group.ts：list/cards 两种变体、vertical/horizontal 排布、图标/描述/尾注、受控与非受控值数组、组/项禁用、必填星号、内联 danger 错误行、zh/en 默认读屏名与 aria 别名；全部颜色来自 tone-* token。
order: 67
group: form
---

# Checkbox Group 复选框组

`ToneCheckboxGroup` 把一组多选复选框组织成一个带标签的 `group`：支持
`list`（复选框行）与 `cards`（带边框的卡片磁贴）两种变体、垂直或水平
排布、可选的项图标 / 描述 / 尾注（`meta`）、受控 `value` 或非受控
`defaultValue`、`onValueChange` 回调、组级与项级禁用、`required` 必填
标记、内联 danger 错误行、英文/中文默认读屏名称以及 Tone 的 `aria-*`
别名。Tone 依赖 Base UI `CheckboxGroup` + 原生 `input` + `<label htmlFor>`
与 Tailwind 断点网格；NSH 使用 `View`（`role="group"`）承载选项，列表行
复用 `ToneCheckbox`（自定义标题/说明排版与可选前置图标），卡片为可聚焦
按压的 `View`（`role="checkbox"`），右侧复选框盒复用 `checkboxLook`。
Look 位于 `looks/checkbox-group.ts`，颜色全部来自 `tone-*` token
（无颜色字面量）。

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

## API — ToneCheckboxGroupOption

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | — | 选项值，写入值数组 |
| `label` | `string` | — | 可见标题与读屏名称 |
| `description` | `string` | — | 标题下的说明文字（存在时标题变为 500 字重，卡片主体顶部对齐） |
| `icon` | 内置 Lucide 图标名 | — | 前置图标（列表 14pt、卡片 16pt，`tone-ink-muted`）；NSH 使用内置图标名替代 Tone 的任意 `ReactNode` |
| `meta` | `string` | — | 卡片右侧等宽数字尾注（13pt/500/`tone-ink-muted`） |
| `disabled` | `boolean` | `false` | 禁用单个选项（按压抛出 `ERR_NSH_TEST_DISABLED`） |
| `testID` | `string` | — | 选项 testID 覆盖；默认 `${testID}-item-${value}`（非字母数字字符转为 `_`） |

## API — ToneCheckboxGroup

`ToneCheckboxGroup`（别名 `CheckboxGroup`、`CheckboxGroupProps`；同时是
默认导出）：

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

## Look 导出（`looks/checkbox-group.ts`，同时从根入口导出）

- `CheckboxGroupVariant`（`"list" | "cards"`）、`CheckboxGroupOrientation`
  （`"vertical" | "horizontal"`）。
- `checkboxGroupLook({ variant?, orientation? })`：`rootStyle`（列、gap 8）、
  `labelStyle`（`caption` 14pt/500/`tone-ink-secondary`）、`groupStyle`
  （列表垂直列 gap 8、水平行换行 columnGap 20 / rowGap 8、卡片垂直列
  gap 8、水平行换行 gap 8 stretch）、`errorRowStyle`（行、center、gap 6）、
  `errorTextStyle`（13pt/500/`tone-danger-ink`）、列表行 `listBodyStyle`
  （列、gap 2、flex 收缩）、`listLabelRowStyle`（行、center、gap 6）、
  `listLabelStyle({ disabled?, multiline? })`（`caption` 14pt、多行 500 /
  单行 400、禁用 `tone-ink-disabled`）、`listDescriptionStyle`（`caption`
  14pt/400/`tone-ink-muted`、`leadingBody` 行高）。
- `checkboxCardLook({ checked?, disabled?, invalid?, multiline?, grow? })`：
  `style`（行、两端对齐、gap 12、触控最小高 44、paddingH 12、paddingV
  `rowPy`、`radii.lg` 16、1pt 边、选中 `tone-accent-border` + 选中填充、
  无效 `tone-danger` + 表面填充、空闲 `tone-border` + 表面填充、过渡；
  `grow` 时 `flexGrow 1` / `flexBasis 240` / `minWidth 200`）、
  `hoverStyle`（仅空闲可用项变 `tone-border-hover`）、`activeStyle`
  （scale 0.99）、`focusVisibleStyle`（`focusRing()`）、`disabledStyle`
  （opacity 0.45）、`bodyStyle`、`textStyle`、`labelStyle`（14pt/500/
  `tone-ink`）、`descriptionStyle`（14pt/400/`tone-ink-muted`）、
  `metaStyle`（13pt/500/等宽数字/`tone-ink-muted`）、`trailingStyle`。

## 行为与实测

- **列表与排版（浅色 900 宽）**：860 宽的组内"Notification channels"组标签
  14pt/500/`#323236ff`；带说明的"Doc sync"标题 14pt/500/`#09090bff`，
  说明"Changes to shared docs" 14pt/400/`#505056ff`（行高 22.68）；
  无说明的"Release digest"标题 14pt/400/`#09090bff`；禁用"Locked"标题
  `#a1a1aaff` 且整行 opacity 0.45。列表行高度 ≥44pt（带说明 45–46pt，
  无说明 44pt），垂直间距 8pt；水平组同一行排列，列间距 20pt。
- **无障碍结构**：组为 `role="group"`，名称按显式
  `accessibilityLabel`/`ariaLabel`/`aria-label` → `label` → 默认
  `Checkbox group` / `复选框组` 解析；`aria-invalid="true"` 与
  `error={true}` 使组与项暴露 invalid 且无错误行；列表与卡片选项均为
  `role="checkbox"`，报告 `checked`、`disabled`、`label` 与
  `description`（卡片同时设置 `accessibilityHint` 与
  `accessibilityDescription`）。组级 `disabled` 传播到所有选项并禁用按压。
- **列表交互（受控）**：初始 `["sync","mentions"]`；按"Release digest"
  追加为 `sync,mentions,digest`；取消"sync"变为 `mentions,digest`；再次
  勾选"sync"追加到末尾 `mentions,digest,sync`。每次变更触发
  `onValueChange`（测试记录 `sync+mentions+digest | mentions+digest |
  mentions+digest+sync`）。禁用项与禁用组按压均抛出
  `ERR_NSH_TEST_DISABLED`。
- **非受控**：`defaultValue=["b"]` 初始选中 Beta；勾选 Alpha 得到
  `b,a`，取消 Beta 得到 `a`，再取消 Alpha 得到空数组（日志记录
  `b | b+a | a | none`），`onValueChange` 同步触发。
- **卡片磁贴（浅色）**：选中"Offline cache"卡片背景 `#09090b0f`
  （`tone-bg-selected`）、1pt 边 `#d4d4d8ff`（`tone-accent-border`）、
  圆角 `[16,16,16,16]`、边框宽 `[1,1,1,1]`，高度 64pt；空闲"Realtime"
  背景 `#ffffffff`、边 `#e8e8ebff`、高 63pt；禁用"Backup" opacity 0.45、
  高 44pt。卡片右侧复选框盒 16×16：选中填充 `#09090bff`，勾号 11pt；
  取消选中后填充 `#ffffffff`、边 `#8c8c91ff`。卡片尾注（`128 MB`）
  13pt/500/`#505056ff`。
- **无效态**：`error="Pick at least one destination"` 的卡片组渲染带
  `role="alert"` 的内联错误行（`circle-alert` 12pt + 文案 13pt/500/
  `#bf2328ff`），组 `accessibilityDescription` 为错误文案；所有卡片
  边框变为 `#ce2d32ff`、背景保持 `#ffffffff`；已选卡片复选框盒填充
  `#ce2d32ff`，未选错误盒背景 `#ffffffff`、边 `#ce2d32ff`。按压错误组
  卡片仍可切换选中态并保持危险边框。
- **必填与本地化**：`required` 在标签后显示 ` *`（"Required picks *"
  仍为 14pt/500/`#323236ff`）；`locale="zh-CN"` 且无标签时组读屏名为
  "复选框组"；`locale="zh-TW"` + `label="渠道"` 时读屏名为"渠道"，
  水平中文选项可正常切换。
- **水平排布**：列表 `Email` / `Push` / `SMS` 三项同一 y、x 间距 20pt；
  水平卡片组在 860 宽下三张卡片同 y，宽度约 281/282/281（`flexGrow 1`
  + `flexBasis 240` + gap 8），右缘对齐 880。
- **深色 token**：组标签 `#d4d4d8ff`；列表标题 `#fafafaff`；禁用标题
  `#52525bff`；说明与尾注 `#b4b4baff`；错误文案 `#ff9592ff`；选中卡片
  背景 `#ffffff1a`、边 `#fafafa33`；空闲/禁用卡片背景 `#171719ff`、
  边 `#262629ff`；错误卡片背景 `#171719ff`、边 `#cb3c41ff`；选中复选框
  填充 `#fafafaff`，错误已选填充 `#c6292eff`，错误未选背景 `#171719ff`、
  边 `#c6292eff`。

## 与 Tone 的差异

- **实现基础**：Tone 组合 Base UI `CheckboxGroup`（内部维护值数组、全部
  选项值）与原生 `<input type="checkbox">` + `<label htmlFor>`；NSH 以
  `View`（`role="group"`，`accessibilityState` 暴露 disabled/invalid）
  搭配 `ToneCheckbox`（列表行）和自定义可按压 `View`（卡片，`role=
  "checkbox"`）实现，不生成隐藏表单字段；`name` 存在时通过 `useToneFormValue` 向最近的 `ToneForm` 注册选中值数组。
- **卡片布局与网格**：Tone 使用 Tailwind 响应式网格（默认 1 列、`sm` 2
  列、`lg` 3 列）与 `space-y-2`；NSH 无断点类，改为 flex-wrap + 等宽增长
  （`flexGrow 1`、`flexBasis 240`、`minWidth 200`），在 860pt 宽下自然
  得到三列约 281pt，较窄时按可用宽度换行，而非精确的 1/2/3 断点。
- **错误行无折叠动画**：Tone 用 `ToneCollapse` + `lastErrorRef` 在错误
  出现/消失时保留最后文案并做折叠动效；NSH 直接按当前错误文案渲染
  `role="alert"` 行（无折叠动画与最后文案锁存），文案为空/`false`/
  `null`/`true` 时不渲染行。`error={true}` 与 `aria-invalid="true"` 仍
  触发危险视觉状态。
- **表单上下文与音效**：Tone 从 `ToneFieldContext` 继承
  name/disabled/required/label/invalid/error 并触发选择触感与 tick 音效；
  NSH 已有 `ToneFieldContext` / `ToneFieldsetContext` / `ToneFormContext`
  （见 [Form](/api/form)）：`ToneCheckboxGroup` 继承字段与 fieldset 的禁用态，
  并在存在 `name`（或最近 `ToneField.name`）时向 `ToneForm` 注册选中值数组，
  但仍不消费表单 `errors` 映射，标签/非法/错误/必填状态由显式属性提供
  （可在 `ToneField` 内用 `name` 对齐）；`sound` 仅为 API 对齐接受，不发声
  也不触发触感。
- **aria 属性映射**：Tone 把 `aria-label` / `aria-labelledby` /
  `aria-describedby` / `aria-invalid` 直接写到 DOM；NSH 无 DOM 属性，
  `aria-label`、`ariaLabel` 与 `accessibilityLabel` 映射为组读屏名称，
  `aria-invalid` 参与危险态，`aria-describedby` 在无错误文案时映射为
  `accessibilityDescription`；显式 `label` 直接成为读屏名称（而非
  `aria-labelledby` 关联）。`required` 在 NSH 以可见 `*` 呈现，因为
  `AccessibilityState` 没有 required 字段。
- **图标与选项扩展**：Tone 的 `icon` 接受任意 `ReactNode`；NSH 使用内置
  Lucide 图标名 `ToneIconName`（14pt 列表 / 16pt 卡片）。NSH 额外为选项
  提供 `testID`，组件提供 `onChange` 别名、`style` / `wrapperStyle`、
  `class` / `className`、`locale` 默认中文读屏名，以及 `orientation` /
  `variant` / 值数组等的 `Live` 响应式属性。
- **列表行与卡片细节**：列表行由 `ToneCheckbox` 渲染（16pt `checkboxLook`
  复选框盒、行 gap 10、触控最小高 44pt、禁用 45% 透明），标题/说明采用
  Tone 的 14pt caption 字阶与多行 500 / 单行 400 字重；卡片按压 scale
  0.99、空闲悬停边 `tone-border-hover`、焦点 `focusRing()` 双环、禁用
  45% 透明，选中/无效状态与 Tone 的 token 选择一致（`tone-accent-border`
  / `tone-bg-selected` / `tone-danger`）。
