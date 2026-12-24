---
title: Inline Edit 行内编辑
description: ToneInlineEdit — Tone UI 点击即编辑的行内文本组件，基于 NSH Button + Input(keymap/effect/signal) 与 looks/inline-edit.ts inlineEditLook：静止态透明触发按钮（悬停底色、铅笔提示、成功闪色）、编辑态 Tone 输入井（1pt 控制色边 + 双层焦点环、校验失败 danger 边）、sm/md/lg/display 字阶、单行隐藏镜像定宽、多行 rows 最小高度与 onContentSizeChange 自动增高、校验/trim/allowEmpty、同步或异步 onSave（spinner 锁 + 错误胶囊）、Escape/Cancel 取消、Enter/Cmd+Ctrl+Enter/失焦提交规则、IME 组合保护、中英 locale 与无障碍标签、底部取消/保存胶囊（指针 24pt / 触控 44pt）。
order: 60
group: core
---

# Inline Edit 行内编辑

`ToneInlineEdit` 是 Tone 的「点击即编辑」行内文本原语：静止时是一行
可点击的文本（可选铅笔提示与悬停底色），点击后原地换成输入框，提交后
回到文本并短暂显示成功底色。Tone 用 React + CSS grid 镜像 + Portal
浮层实现；NSH 版本用 `nsh/base` 的 `Button` 与 `Input`、响应式
`signal`/`effect`/`keymap` 与 `looks/inline-edit.ts` 的 `inlineEditLook`
重建：触发按钮（`Button`，悬停/焦点/禁用态由 look 提供）、单行输入用
隐藏 `Text` 镜像定宽（输入框绝对铺满）、多行输入用 `onContentSizeChange`
自动增高；校验错误与取消/保存按钮放在输入框下方的控制行（不再使用
Portal 浮层）。仅使用 `tone-*` token，无颜色字面量，随 `setColorScheme`
/ `ToneThemeScope` 实时变化。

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

## API

`ToneInlineEdit`（别名 `InlineEdit`；`InlineEditProps` 为
`ToneInlineEditProps` 别名；同时默认导出）：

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

### 导出与 Look

`looks/inline-edit.ts` 导出：

- `ToneInlineEditSize`（`sm` / `md` / `lg` / `display`）。
- `inlineEditDimensions(size, metrics)`：返回 `{ font, lineHeight, fontWeight, letterSpacing, padX, padY, icon }`。
- `InlineEditLookOptions` 与 `inlineEditLook(options)`：`rootStyle`、
  `triggerStyle`、`triggerHoverStyle`、`triggerFocusVisibleStyle`、
  `triggerDisabledStyle`、`displayText(filled)`、`pencilGlyph`、
  `pencilStyle`、`editBoxStyle`、`mirrorStyle`、`multilineMinHeight`、
  `inputStyle`、`controlsStyle`、`errorPillStyle`、`errorTextStyle`、
  `controlsPillStyle`、`hintStyle`、`cancelButtonStyle`/`cancelHoverStyle`/
  `cancelActiveStyle`、`saveButtonStyle`/`saveHoverStyle`/`saveActiveStyle`、
  `controlFocusVisibleStyle`、`controlDisabledStyle`、`controlGlyph`、
  `saveGlyph`、`spinnerStyle`。

`nsh-tone` 根入口同时导出 `InlineEdit`、`InlineEditProps`、
`InlineEditSize`、`ToneInlineEdit`、`ToneInlineEditProps`、
`ToneInlineEditSize`（look 与 UI 同名类型来自同一源）。

## 尺寸与颜色实测

| size | 字号 | 行高 | 字重 | 字距 | 水平/垂直内边距 | 提示图标 | 静止触发高度 | 圆角 |
|---|---|---|---|---|---|---|---|---|
| `sm` | 13 | 17.94 | 400 | 0 | 6 / 2 | 12 | 24pt | 10 |
| `md` | 14 | 23.1 | 400 | 0 | 8 / 4 | 13 | 33pt | 10 |
| `lg` | 17 | 23.46 | 600 | -0.255 | 8 / 4 | 15 | 33pt | 10 |
| `display` | 25 | 30.5 | 600 | -0.6 | 10 / 4 | 16 | 40pt | 10 |

- 静止触发（`Button`）：`radii.md`（10）圆角、1pt 透明边框、透明背景；
  文本已填为 `tone-ink`，空值（`emptyText`/`placeholder`/本地化空态）为
  `tone-ink-faint`（浅 `#64646bff`、深 `#94949bff`）；悬停（非禁用/非只读）
  底色 `tone-bg-hover`；键盘焦点 `focusRing()`；禁用 `opacity: 0.45`；
  保存成功后 300ms 背景 `tone-success-soft`（`reduceMotion()` 时跳过）。
- 编辑输入框：`radii.md` 10 圆角、1pt 边框、`tone-bg-input` 填充
  （浅 `#ffffffff`、深 `#121213ff`）、1pt `tone-control-accent` 边框
  （浅 `#09090bff`、深 `#fafafaff`）叠加 `inputFocusRing()`（实测两层：
  1pt inputTrough + 3pt 25% 焦点环）；错误时边框 `tone-danger`
  （`#ce2d32ff`）叠加 `dangerFocusRing()`；占位符 `tone-ink-faint`、光标
  `tone-control-accent`、文字 `tone-ink`；过渡 `border-color, box-shadow`
  （110ms / 以轴动效为准）。
- 单行输入宽度由隐藏镜像 `Text`（透明文字、同字体/行高/内边距/边框，最小
  4ch ≈ `4 × 0.55em` + 内边距 + 边框）撑开，`Input` 绝对铺满；空值显示
  `\u200b` 占位；输入高度与触发高度一致（md 33pt）。
- 多行输入宽度 100%，`rows` 最小高度与自动增高：md `rows={2}` 初始 57pt；
  追加两行后实测 103pt（内容高度 + 2×padY + 2 边框）。
- 控制行（编辑时 `showControls || error`）：`marginTop: 6`，多行
  `justifyContent: space-between`，单行右对齐；错误胶囊
  （`role="alert"`）：`padding 8/2`、`radii.sm` 6 圆角、1pt
  `tone-danger` 25% alpha 边框、`tone-bg-surface` 底、`shadowSm`、
  最大宽 280、文字 `tone-danger-ink` 13/500；控制胶囊：`gap: 4`、
  `padding: 4`、`radii.md` 10 圆角、1pt `tone-border`、`tone-bg-surface`、
  `shadowSm`；多行提示文字 `tone-ink-muted` 13pt（`⌘/Ctrl+↵ save · Esc cancel`
  或 `↵ save · ⇧↵ newline`，中文 `⌘/Ctrl+↵ 保存 · Esc 取消` /
  `↵ 保存 · ⇧↵ 换行`）。
- 取消按钮：`tone-bg-subtle` 底、1pt `tone-border` 边、图标 `tone-ink-secondary`
  12pt；悬停 `tone-bg-hover`，按压 `tone-bg-active` + scale 0.95；保存按钮：
  `tone-primary` 底、`bevelPrimary`、图标 `tone-ink-on-primary` 12pt；悬停
  `tone-primary-hover`，按压 `tone-primary-active` + `bevelPressed` + scale
  0.98；两者圆角 `radiusConcentric`（10），指针平台 24×24pt，触控 44×44pt，
  保存中禁用并显示 12pt 旋转环（`animate-spin`，`reduceMotion()` 时静止）。

## 行为

- **进入编辑**：点击/激活静止触发按钮 → 草稿同步为当前 `committed` 值、
  清空错误、`onEditingChange(true)`；输入框自动聚焦并设置光标（默认末尾，
  `selectAllOnFocus` 时全选）。禁用/只读/保存中不会进入编辑。
- **提交**：候选值按 `trim` 处理 → `allowEmpty` 检查 → `validate` 检查 →
  若与当前值相同则直接退出编辑且不调用 `onSave`；否则调用 `onSave`
  （Promise 时进入保存态），成功后非受控模式更新自身值、`onEditingChange(false)`、
  300ms 成功闪色、恢复触发按钮焦点（如 `restoreFocus`）。失败（同步 throw
  或 Promise reject）保持编辑态并显示错误胶囊。
- **取消**：Escape 或取消按钮 → 草稿还原为 `committed`、清空错误、
  `onEditingChange(false)`、`onCancel()`、恢复触发按钮焦点；不调用 `onSave`。
- **键盘**：单行 Enter 提交（`Input` `submitBehavior="submit"`）；
  多行 `submitOnEnter` 时 Enter 提交、Shift+Enter 换行（原生
  `submitBehavior="submit"`）；否则 Enter 换行、`Cmd/Ctrl+Enter` 提交。
  Escape 与 `mod+enter` 在编辑期间通过 `keymap.bind(..., { when: "always",
  overFocused: true })` 注册并由 look 绑定消费；组合输入（`composing`）中
  忽略 Escape 与 `mod+enter`/提交。
- **失焦**：`onBlur` 在 `submitOnBlur` 为真、非保存中且未处于控制按钮按压
  （`onPressDown` 设置跳过标志）时提交（不恢复触发按钮焦点）。控制按钮
  的 `onPressDown` 先置跳过标志，`onPressUp` 且仍在编辑时复位，避免点击
  取消/保存时先触发失焦提交。
- **多行自动增高**：`onContentSizeChange` 更新 `contentHeight`，输入高度 =
  `max(minHeight, ceil(contentHeight + 2×padY + 2))`；受控/非受控均可增长。
- **错误清除**：任何输入变化会清除已有错误；错误边框与错误胶囊即时更新。
- **IME**：`onCompositionChange` 跟踪 `composing`；`onSubmit` 与
  `keymap` 提交/取消在组合中不触发；组合结束后的文本经 `onChange` 进入草稿。
- **成功闪色**：成功保存后（且未减弱动效）静止触发底色切换为
  `tone-success-soft` 300ms 后恢复。

## 与 Tone 的差异

- **控制条位置**：Tone 用 `TonePortal` + `useFloatingPosition` 在输入框下方
  浮动渲染控制条，并有 `motion` 进入/退出动画（y/scale/opacity）与毛玻璃
  胶囊；NSH 版本将错误胶囊与控制胶囊内联在输入框下方（`marginTop: 6`），
  以实色 `tone-bg-surface` + `tone-border` + `shadowSm` 近似毛玻璃，无
  进出场动画。
- **提示图标**：Tone 使用 Lucide `Pencil` 并靠 CSS `group-hover` /
  `focus-visible` 显示；NSH 打包的 41 个 Lucide 子集没有 Pencil，使用
  `file-text` 作为编辑提示图标，指针平台通过 `onMouseEnter/Leave` 与
  `onFocusIn/Out` 状态显示、触控始终显示。
- **键盘捕获**：Tone 在 DOM `onKeyDown` 中直接处理 Escape/Enter/Cmd+Enter；
  NSH 单行/多行回车走 `Input` 原生 `onSubmit` + `submitBehavior`，
  Escape 与 `Cmd/Ctrl+Enter` 通过编辑期间动态注册的 `keymap` 绑定
  （`when: "always"`, `overFocused: true`）实现；输入框不可卸载前无 DOM
  keydown 透传。多行 `rows` 最小高度按实际行高计算（Tone 为
  `calc(rows * 1.5em + 0.5rem)`）；单行定宽用透明 `Text` 镜像近似
  CSS inline-grid（无 CSS grid）。
- **自动增高**：NSH 通过 `onContentSizeChange` 计算高度，而非 CSS grid
  镜像；初始单行最小高度也按行高 + 内边距 + 边框设置。
- **无移动端 16px 下限**：Tone 在 `<640px` 把 sm/md 输入字号抬到 16px
  防止 iOS Safari 自动缩放；NSH 原生文本输入无浏览器缩放问题，字号固定
  按 13/14/17/25 字阶。
- **焦点与失焦**：Tone 用 `onMouseDown.preventDefault()` 保持输入焦点并用
  `relatedTarget` 判断是否点在控制条；NSH 没有 `relatedTarget`，改用控制
  按钮 `onPressDown/onPressUp` 的跳过标志；点击控制按钮会把键盘焦点移到
  按钮上（取消/保存后恢复触发按钮焦点）。
- **表单与无障碍映射**：没有隐藏 `<input type="hidden" name>`（`name` 仅保留
  API 形态）；`id` → `nativeID`，`aria-label`/`aria-describedby` → NSH
  `accessibilityLabel`/`accessibilityDescription`/`accessibilityHint`，
  另接受 `accessibilityLabel`/`accessibilityHint` 别名；无 React
  `forwardRef`/`HTMLAttributes` 全量透传，额外支持 `class`/`className`/
  `style`/`displayClassName`/`inputClassName`。
- **无触感/声效**：Tone 保存时调用 `triggerToneHaptic("selection")` 与
  `triggerToneSound("confirm")`；NSH 版本未触发触感或声音（可由应用自行
  接入）。
- **保存 spinner**：Tone 复用 `ToneSpinner`（role presentation/aria-hidden）；
  NSH 用 look 内的 12pt 旋转环 View，避免在保存按钮内嵌套额外 progressbar
  语义。
