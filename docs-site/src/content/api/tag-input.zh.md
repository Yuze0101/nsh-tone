---
title: Tag Input 标签输入框
description: ToneTagInput — Tone UI 标签/芯片输入框，基于 NSH Input + View + looks/tag-input.ts：微凹 Tone 输入井（sm 32 / md 36 / lg 42、accent focus-within 光晕、danger invalid 环、禁用填充）、10pt 同心圆角芯片（13pt/500、可选 Backspace 警戒态 danger-soft）、16pt 移除按钮、Enter / 逗号 / 粘贴提交、重复与空白跳过、maxTags 上限与 n/max 计数、stripHash、实时读屏公告、zh/en 占位与移除名称；全部颜色来自 tone-* token。
order: 69
group: form
---

# Tag Input 标签输入框

`ToneTagInput` 是 Tone 的芯片式标签编辑器：微凹的 `tone-field-surface`
输入井内排列已有标签芯片与无边框内联输入框。输入后按 Enter 或逗号
（`,` / `，`）提交草稿；粘贴含 `, ， ; ； \n` 分隔符的文本会一次拆分为
多个标签（无分隔符时按普通文本插入草稿）。草稿为空时按 Backspace
第一次把最后一个芯片置为 danger 警戒态（`tone-danger` 边 +
`tone-danger-soft` 底 + `tone-danger-ink` 文本），第二次 Backspace 移除
它。空值与重复值被跳过；`maxTags`（默认 12）封顶并在上限时显示
`n/max` 等宽计数与 "Max N" / "已达上限 N" 占位；`stripHash` 会去掉提交
值的首个 `#`；变更通过 `aria-live="polite"` 公告区域播报（英文 / 中文）。
支持受控 `value` 与非受控 `defaultValue`、sm / md / lg 尺寸、内联错误
行、禁用、`aria-*` 别名与英文 / 中文默认占位、移除名称和公告文案。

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

## API — ToneTagInput

`ToneTagInput`（别名 `TagInput`、`TagInputProps`；同时是默认导出）：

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

## Look 导出（`looks/tag-input.ts`，同时从根入口导出）

- `ToneTagInputSize`（`"sm" | "md" | "lg"`）、`TagInputLookOptions`。
- `tagInputLook({ size?, invalid?, disabled?, style? })`：`rootStyle`
  （满宽列、minWidth 0）、`style`（输入井：行换行、居中对齐、gap 6、
  满宽、minWidth 0、按尺寸最小高 32/36/42、padding 12/4、`radii.md` 10
  圆角、1pt 边 `tone-border`（禁用）/`tone-danger`（无效）/
  `tone-border-control`、`tone-bg-disabled`（禁用）或 `tone-bg-input`
  填充、`inputTrough` 凹槽、过渡）、`hoverStyle`（非禁用非无效时
  `tone-border-hover`）、`focusWithinStyle` / `focusStyle`（无效：
  `tone-danger` + `dangerFocusRing()`；否则 `tone-control-accent` +
  `inputFocusRing()`）、`chipStyle(armed?)`（行、center、gap 4、
  maxWidth 100%、padding 8/2、`radiusConcentric` 10 圆角、1pt 边、警戒态
  `tone-danger` 边 + `tone-danger-soft` 底，否则 `tone-border` +
  `tone-bg-subtle`，颜色过渡）、`chipTextStyle(armed?)`（`text.sm` 13pt/
  500/行高 18.2/单行/警戒 `tone-danger-ink` 或 `tone-ink`）、`removeStyle`
  （16×16、16 最小、零内边距、圆角 `radii.sm` 6、居中、透明）、
  `removeFocusVisibleStyle`（`inputFocusRing()`）、
  `removeDisabledStyle`（opacity 1）、`removeHitSlop`（触控 8pt）、
  `inputStyle`（`InputStyle`：grow 1/shrink 1/basis 0、minWidth 88、
  指针高 20 / 触控高 24、零内边距、无边框透明、字号指针 14pt / 触控
  16pt、颜色 ink / 禁用 ink-disabled、placeholder ink-faint、caret
  control-accent）、`countStyle`（`text.xs` 12pt、`marginStart: "auto"`、
  等宽数字、`tone-ink-muted`、单行）、`errorRowStyle`（行、center、
  gap 6、paddingTop 4）、`errorTextStyle`（13pt/500/行高 18.85/
  `tone-danger-ink`）、`liveStyle`（1×1 绝对定位裁剪容器）、
  `liveTextStyle`（单行）。

## 行为与实测

- **输入井与芯片（浅色 420 宽，指针平台）**：`ti-stack` 输入井为
  420×36，背景 `#ffffffff`、边 `#8c8c91ff`、圆角 `[10,10,10,10]`、
  边框宽 `[1,1,1,1]`、凹槽阴影 `{ x: 0, y: 1, blur: 2, spread: 0,
  color: "#09090b06" }`。三个芯片高 24、y=25，`react` 宽 74 位于 x=33，
  `tailwind` 宽 96 位于 x=113，`base-ui` 宽 89 位于 x=215（gap 6）；
  芯片圆角 `[10,10,10,10]`、1pt 边 `#e8e8ebff`、底 `#fafafaff`；内联
  输入 117×20 位于 x=310、y=27（紧随最后一个芯片 gap 6）。移除按钮
  16×16、圆角 `[6,6,6,6]`，读屏角色 `button`、名称 `Remove react`；
  无标签时占位为 `Type tag and press Enter...`（或中文
  `输入标签后回车...`），有标签后变为 `Add...`。
- **尺寸**：指针平台空输入井 sm / md / lg 高 32 / 36 / 42（圆角均 10）；
  触控平台输入框字号 16pt、高 24，使 sm 输入井实际高 34，md 36，
  lg 42；`ti-zh` 空输入框在触控下高 24。
- **无效与无障碍**：`error="At least one valid tag is required"` 的输入井
  边为 `#ce2d32ff`、背景保持 `#ffffffff`；错误行 `role="alert"` 名称即
  文案，文本 13pt/500/行高 18.85/`#bf2328ff`，输入框
  `accessibilityDescription` 为错误文案；`aria-invalid="true"` 同样使
  输入井变危险边但不渲染错误行；`aria-label="Keywords"` 成为读屏名称；
  `aria-label="Free tags"` + `aria-describedby="Type comma to split"` 时
  描述正确映射。全页 `role="alert"` 计数为 1。
- **禁用**：`ti-disabled` 输入井背景 `#09090b0a`（`tone-bg-disabled`）、
  边 `#e8e8ebff`；输入框 `enabled=false`；芯片保持 `#fafafaff`/
  `#e8e8ebff`；`locale="zh-CN"` 下移除按钮读屏名称 `移除 locked` 且
  `disabled=true`，按压抛出 `ERR_NSH_TEST_DISABLED`。
- **悬停与焦点**：悬停空闲输入井边变 `#717176ff`；悬停无效输入井保持
  `#ce2d32ff`，悬停禁用输入井保持 `#e8e8ebff`。输入获得焦点时输入井
  边框 `#09090bff`、阴影两层（凹槽 + 3pt 扩展光晕 `#09090b29`）；无效
  输入井聚焦保持 `#ce2d32ff` 边与两层阴影（凹槽 + 3pt 扩展 `#ce2d322e`）。
- **提交与移除（受控）**：输入 `motion` 后 Enter → 标签变为
  `react,tailwind,base-ui,motion`，草稿清空为 `""`，公告
  `Added motion`，新芯片出现；单独输入 `one` 再输入 `,` → 追加 `one`，
  公告 `Added one`；按 `React` 芯片的移除按钮 → 移除 `react`，公告
  `Removed react`，输入框保持 focus-within 焦点样式。草稿非空时
  Backspace 删除字符；空草稿第一次 Backspace 将最后一个芯片置为警戒态
  （底 `#fdf1f2ff`、边 `#ce2d32ff`），第二次 Backspace 移除并公告
  `Removed one`。
- **粘贴与非受控**：非受控 `ti-free` 粘贴单值 `Zed` 插入草稿（值变为
  `Zed`），Enter 提交为 `alpha,Zed`，公告 `Added Zed`；粘贴
  `red;green\nblue,red` 拆分为 `red,green,blue`（重复 `red` 跳过），
  公告 `Added red, green, blue`；移除 `alpha` 后为 `Zed,red,green,blue`。
  点击输入井空白区域会把焦点交给输入框（输入 `focus` 后草稿为
  `focus`、边框变为 `#09090bff`）。
- **上限与 `stripHash`**：`maxTags={2}` 且 `stripHash` 时，`#design`
  提交为 `design`（公告 `Added design`）；粘贴 `#alpha, #beta, #gamma`
  只加入 `alpha`（`beta`、`gamma` 被上限截断），公告
  `Added alpha. Reached maximum of 2 tags`，计数 `2/2`，占位变为
  `Max 2`；再次粘贴 `gamma` 并按 Enter 不新增标签，公告
  `Maximum of 2 tags reached`，草稿清空；移除 `alpha` 后计数消失、
  公告 `Removed alpha`。
- **中文与触控**：`locale="zh-CN"` 默认占位 `输入标签后回车...`，输入
  `标签` + Enter 公告 `已添加 标签`；移除按钮名称 `移除 标签`，按压后
  公告 `已移除 标签` 且按钮消失。
- **深色 token**：输入井背景 `#121213ff`、边 `#6d6d73ff`、内嵌凹槽阴影
  `{ x: 0, y: 1, blur: 1.5, spread: 0, color: "#0000003d", inset: true }`；
  芯片背景 `#121213ff`、边 `#262629ff`；禁用输入井背景 `#ffffff0b`、边
  `#262629ff`；无效/`aria-invalid` 输入井边 `#cb3c41ff`、背景
  `#121213ff`；错误文案 `#ff9592ff`。

## 与 Tone 的差异

- **无芯片进入/退出布局动画**：Tone 用 Framer Motion `AnimatePresence`
  `mode="popLayout"` 与 snappy 弹簧 / exit 过渡为芯片做进入缩放 0.9 →
  1、退出 0.9 与重排；NSH 没有该动画层，芯片随值变化立即挂载/卸载，仅
  保留芯片颜色/边框的微过渡；同时省略了 Tone 提交后的
  `scrollIntoView({ block: "nearest" })` 调用。
- **无隐藏表单项**：Tone 为 `name` 渲染隐藏 `<input>`（无标签时带
  `required`）以参与表单提交；NSH 无此机制，`name` 与 `required` 仅为
  API 对齐接受，不产生 DOM/表单效果，也无可见必填标记。
- **无 ToneFieldContext**：Tone 从 `ToneFieldContext` / `useToneFormError`
  继承 name/disabled/required/label/invalid/error 与错误 id；NSH 尚无
  字段上下文，所有状态由显式属性提供。
- **错误行无折叠动画**：Tone 用 `ToneCollapse` 与 `lastErrorRef` 保留最后
  文案并做折叠动效；NSH 直接按当前错误字符串渲染 `role="alert"` 行（无
  折叠动画与末文案锁存），`null` / `false` / `true` / 空字符串不显示文案。
- **aria 属性映射**：Tone 把 `aria-label` / `aria-labelledby` /
  `aria-describedby` / `aria-invalid` 写为 DOM 属性；NSH 无 DOM 属性，
  `aria-label` 与 `accessibilityLabel` 成为输入框读屏名称，
  `aria-invalid` 参与危险态，`aria-describedby` 在无错误时成为
  `accessibilityDescription`，`aria-labelledby` 仅接受。
- **输入事件路径**：Tone 在外层 div 的 `onKeyDown` 上拦截 Enter / 逗号 /
  Backspace 并 `preventDefault`；NSH 使用 `nsh/base` `Input` 的原生事件：
  Enter 走 `onSubmit`（`submitBehavior="submit"` 保持焦点）、Backspace
  走 `onKeyPress`（原生输入框拥有普通按键），逗号通过 `onChange` 拆分
  文本（`，` 与半角 `,` 均作为分隔符），粘贴设置
  `pasteBehavior="report"`：含分隔符的文本批量提交，无分隔符文本通过
  `InputRef.insertText` 插入草稿。`onCompositionChange` 跟踪 IME 组合
  状态，组合中不提交、不拆逗号、不处理 Backspace。
- **公告区实现**：Tone 使用 `sr-only` span；NSH 使用 1×1 绝对定位裁剪的
  `View`（`accessibilityLiveRegion="polite"`）包裹单行 `Text`，供读屏与
  测试读取。
- **字号与触控高度**：Tone 在移动端把内联输入设为 16px 避免 iOS 缩放，
  `sm` 以上为 14pt；NSH 按指针 / 触控轴复制该行为，因此触控下
  `sm` 输入井内容高度 34（16px 行 + 8pt 垂直内边距 + 2pt 边框），不低于
  Tone 的 `min-h` 32。
- **移除按钮与命中区**：Tone 触控下把按钮扩成 24×24 并用负外边距抵消；
  NSH 保持 16×16 布局并用 8pt `hitSlop` 扩大触控命中区，悬停通过
  `onMouseEnter`/`onMouseLeave` 将图标由 `tone-ink-muted` 变为
  `tone-ink`，焦点环使用 `inputFocusRing()`。
- **NSH 扩展**：`value` / `placeholder` / `size` / `maxTags` / `stripHash`
  / `disabled` / `error` / `locale` / `style` / `wrapperStyle` 支持
  `Live`；新增 `accessibilityLabel`、`accessibilityHint`、`class` /
  `className`、`wrapperStyle`、`testID`（含派生子节点 testID），以及
  `id` 映射到 `nativeID`。非 ASCII 标签值在派生 testID 中转为 `_`。
