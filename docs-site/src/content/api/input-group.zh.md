---
title: Input Group 组合输入框
description: ToneInputGroup（+ Addon、Text、Button）— Tone UI 组合输入框框架，基于 NSH View + 上下文 + looks/input-group.ts：微凹 Tone 输入井（sm 32 / md 36 / lg 42、accent focus-within 光晕、危险 invalid 环、禁用 50% 变淡）、tone-bg-subtle 齐平附加条（1pt 分隔线与 9pt 外圆角）、muted 500 字重标签、支持 inline-start/inline-end 对齐的齐平侧按钮，以及 ToneInput 上下文集成（去掉自身输入井并无边框填满框架）。
order: 66
group: form
---

# Input Group 组合输入框

`ToneInputGroup` 把前置/后置附加条、行内标签、输入框与可选侧按钮对齐在
同一个微凹 Tone 输入框架内。Tone 依赖 CSS 后代选择器去掉内部输入框的
边框/背景，并用 `first:`/`last:` 处理圆角与分隔线；NSH 没有 DOM 选择器，
因此框架通过上下文（`ToneInputGroupContext`）传递 `size`、`invalid`、
`disabled` 与 `name`。`ToneInput` 检测该上下文后在框架内以无边框透明
方式渲染；附加条、标签与按钮读取同一上下文获取尺寸。框架、附加条、
文本与按钮 look 位于 `looks/input-group.ts`——颜色全部来自 `tone-*`
token（无颜色字面量），框架支持悬停、focus-within/focus-visible 焦点环
与减少动效过渡。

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

## API — ToneInputGroup

`ToneInputGroup`（别名 `InputGroup`、`InputGroupProps`；同时是默认导出）：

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

## API — ToneInputGroupAddon

齐平的 `tone-bg-subtle` 附加条，内缘 1pt `tone-border` 分隔线，外缘 9pt
（`radii.md - 1`）圆角；继承组尺寸并拉伸到内容高度（md/sm/lg 分别为
34/30/40pt）。不可选中（`userSelect: "none"`），子项居中、gap 6，按尺寸
内边距 `8 / 10 / 12pt`。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `align` | `Live<"inline-start" \| "inline-end" \| undefined>` | `"inline-start"` | `inline-start` 圆左侧角、分隔线在末端（右）；`inline-end` 圆右侧角、分隔线在起始（左） |
| `children` | `JSX.Element \| JSX.Element[]` | — | 通常为 `ToneInputGroupText`，或图标/内容 |
| `accessibilityLabel` | `string \| null` | — | 附加条容器标签 |
| `style` / `class` / `className` / `testID` | — | — | 样式最后合并、类名、testID |

## API — ToneInputGroupText

按组尺寸缩放的 muted 500 字重读数：sm 12pt（`xs`）、md 13pt（`sm`）、
lg 14pt（`caption`）；颜色 `tone-ink-muted`，单行。接受字符串/数字子项
（以该样式渲染在 `Text` 中）或 JSX 子项（渲染在 gap 4 的行内）。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element \| string \| number` | — | 行内标签内容（`https://`、`USD`、`$` 等） |
| `accessibilityLabel` | `string \| null` | — | 读屏标签覆盖 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到文本/行样式 |
| `class` / `className` / `testID` | — | — | 类名与 testID |

## API — ToneInputGroupButton

基于 `nsh/base` `Button` 的齐平侧按钮：`tone-bg-subtle` 填充，所在侧
1pt 分隔线与 9pt 外圆角，gap 6，居中图标 + 标签，悬停
`tone-bg-hover`、按下 `tone-bg-active` + `scale: 0.98`、焦点环、禁用
45% 变淡（父组禁用时抑制自身变淡，仅保留组的 50%）。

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

别名：`InputGroupAddon`、`InputGroupText`、`InputGroupButton`，以及
`InputGroupAddonProps` / `InputGroupTextProps` / `InputGroupButtonProps`。

Look 导出（`looks/input-group.ts`，同时从根入口导出）：
`ToneInputGroupSize`、`ToneInputGroupAlign`、`inputGroupLook({ size?,
invalid?, disabled?, style? })`（框架样式 + hover/focusWithin/
focusVisible）、`inputGroupAddonLook({ size?, align?, style? })`、
`inputGroupTextLook({ size?, style? })`（`textStyle` / `rowStyle`）、
`inputGroupButtonLook({ size?, align?, disabled?, style? })`（按钮样式 +
`labelStyle` / `iconSize` / `iconTint`）、`inputGroupInputLook({ size? })`
（ToneInput 在组内使用的无边框输入样式）及其 `…LookOptions` 类型。

## 行为与实测

- **框架、附加条与无边框输入（浅色 md）**：860 宽的 URL 组为 860×36，
  背景 `#ffffffff`、1pt `#8c8c91ff` 边、圆角 `[10,10,10,10]`、一层
  凹槽阴影 `{ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06" }`。
  起始附加条位于 `x = 21, y = 54`（79×34），填充 `#fafafaff`、圆角
  `[9,0,0,9]`、边框宽 `[0,1,0,0]`；输入框从 `x = 100` 开始（665×34），
  无背景、无边框色、无阴影（自身输入井已去除）；末端附加条位于
  `x = 765`（114×34，右缘 879 在框架内），圆角 `[0,9,9,0]`、边框宽
  `[0,0,0,1]`。`https://` 标签为 13pt/500/`#505056ff`；第二组
  （`aria-label="Price"`）保持非受控值 `483.90`。
- **输入与聚焦**：在受控 `handbook` 输入框追加 `-docs` 更新为
  `handbook-docs`，镜像与变更日志同步更新；聚焦时框架边框变为
  `#09090bff`，阴影变为两层——凹槽加 3pt 扩展光晕 `#09090b29`。
- **尺寸**：sm 组高 32、内部内容高 30、附加条标签 12pt；lg 组高 42、
  内容高 40、标签 14pt；md 保持 36/34/13pt。各尺寸均可输入。
- **无效态**：`invalid` 组静止时边框 `#ce2d32ff`；聚焦内部输入框后边框
  保持危险色且阴影为两层危险焦点环；`accessibilityLabel` 仍命名该组。
- **按钮**：尾部 Copy 按钮 74×34，位于 `x = 805`，填充 `#fafafaff`、圆角
  `[0,9,9,0]`、边框宽 `[0,0,0,1]`（`#e8e8ebff`）、标签 13pt/500/
  `#323236ff`；前置 Prefill 按钮（`align="inline-start"`）76×34、位于
  `x = 21`，圆角 `[9,0,0,9]`、边框宽 `[0,1,0,0]`。各自按压后计数递增
  （`copies 1 · firsts 1`）。
- **禁用组**：框架 50% 透明，组与子项 `disabled: true`，内部输入框禁用，
  Apply 按钮自身 opacity 1 但有效透明度继承为 50%；按压抛出
  `ERR_NSH_TEST_DISABLED` 且计数不变，输入保持 `10.00`。
- **深色 token**：框架 `#121213ff`、边 `#6d6d73ff`、内嵌凹槽阴影
  `#0000003d`；附加条与按钮表面 `#121213ff`、分隔线 `#262629ff`；
  `https://` 标签 `#b4b4baff` 13/500；Copy 标签 `#d4d4d8ff` 13/500；
  内部输入仍无背景。

## 与 Tone 的差异

- **无 CSS 后代选择器**：Tone 通过 `[&_input]` 规则去掉内部输入框样式，
  并用 `first:`/`last:` 处理子项；NSH 通过 `ToneInputGroupContext` 传递。
  `ToneInput` 读取后变为无边框透明、填满剩余宽度并继承组尺寸、无效与
  禁用态。组内会省略内部输入框自身的标签、描述与错误（Tone 将 alert
  绝对定位在输入框下方），请用 `ToneField` 在外部放置标签/错误，或将组
  标记为 `invalid`。ToneInput 的前后图标、清除与密码控件仍叠加在无边框
  输入上。
- **按钮对齐显式指定**：没有兄弟选择器来匹配 `first:`/`last:`，因此
  `ToneInputGroupButton` 通过 `align="inline-end"`（默认）或
  `"inline-start"` 选择分隔线与圆角。按钮基于 `nsh/base` `Button`，使用
  `label` / `icon` / `children` / `onPress` 而非原生 HTML `<button>` 与
  事件属性；悬停会改变背景填充但标签保持 `tone-ink-secondary`（Tone
  还会把标签变为 `tone-ink`），按压 scale 0.98、焦点环与 45% 禁用变淡
  保持一致。
- **禁用态**：Tone 给组加 `pointer-events-none` 与 `data-disabled` 属性；
  NSH 应用 50% 透明、暴露 `accessibilityState.disabled`、将组标记为
  disabled，并禁用内部 ToneInput 与按钮（按压抛出
  `ERR_NSH_TEST_DISABLED`）。父组已变淡时会抑制按钮自身禁用透明度，
  避免双重变淡。
- **无效态/表单上下文**：`ToneInputGroup` 接受 `name` 并存入上下文以
  对齐，但 NSH 没有 `ToneFieldContext` / `useToneFormError` 查询，无效态
  通过显式 `invalid` 指定（子 ToneInput 自身 invalid 只影响输入，不会改变
  框架边框）。Tone 还镜像 `data-invalid` / `data-disabled`；NSH 使用样式
  与 `accessibilityState`。
- **附加条边缘与文本**：分隔线使用逻辑属性 `borderEndWidth` /
  `borderStartWidth` 与显式逐角圆角（`radii.md - 1 = 9`），而非 Tailwind
  `border-e` / `rounded-s-[calc(…)]`；标签为真实 `Text`，由
  `inputGroupTextLook` 按尺寸设置 12/13/14pt，而非从附加条继承字号的
  行内 `<span>`。
- **Live 属性与补充**：`size`、`invalid`、`disabled`、`align`、`style`
  支持 `Live`；NSH 新增 `accessibilityLabel`（组上 `aria-label` 别名）、
  `class` / `className`、`testID`，以及按钮显式 `disabled` 属性。
  `ToneInputGroupText` 可直接接受字符串。
