---
title: 划词悬浮工具栏
description: ToneSelectionToolbar —— Tone UI 的视口钳制浮层玻璃划词操作条，适配到 NSH（`nsh/base` 的 `Input` 与 `Button`、`nsh` `Overlay`、`View` + `signal`）：可选宿主 View 报告选中文本与其盒子；当修剪后的选区达到 `minLength` 且拖拽结束时，浮动玻璃胶囊（`ToneGlass` floating 层级、`md` 10pt 圆角、4pt 内边距、2pt 间距、交互高光）经 `Overlay`（`placement="top"`、`align="center"`、`offset` 默认 10、`margin` 12，上方无空间时翻到下方）锚定在选区盒上方；动作为 28pt 高按钮（6pt 圆角、10pt 内边距、13pt/500 标签、可选图标、可选 `ToneKbd` 快捷键、`dividerBefore` 1×16pt 分隔线、destructive 用 `danger-ink`/`danger-soft`、禁用降至 0.45）；带 `inlineInput` 的动作把胶囊形变为行内输入模式（28pt 返回 `arrow-left`、可选 `accent-ink` 图标、28pt 无边框 `Input` 宽 200/240pt、28pt 主色 Apply/Send 按钮配 `corner-down-left` 图标；Enter 以修剪后的输入加选区文本提交，Esc 退回，外按关闭）；进退 `opacity 0 / scale 0.96 / translateY ±5pt→∓4pt`，snappy 弹簧 240ms 进、110ms 退，内行切换 75ms 退，reduced 120ms，instant 直切。
order: 150
group: core
---

# 划词悬浮工具栏

`ToneSelectionToolbar` 是 Tone 的**视口钳制浮层玻璃划词操作条**（目录名 Selection Toolbar 划词悬浮工具栏，导出 `ToneSelectionToolbar`，注册项 `fluid`，源模块 `fluid.tsx` 还含 `ToneFluidTray` 与 `ToneDynamicPill`）。Tone 监听 DOM `selectionchange` / `mouseup` / `keyup`，把 `Range` 矩形快照为虚拟元素，通过 `useToneVirtualFloating`（flip + shift，12pt 边距）在其上方悬浮浮层玻璃胶囊，承载动作按钮，并可形变为行内输入（`inlineInput`，如 AI 改写或批注提示）。在 NSH 上，`looks/selection-toolbar.ts` 承载选区门控、文案、动效规格、行内输入几何与样式；`ui/selection-toolbar.tsx` 组合可选中宿主 `View`（`onSelectionChange`）、锚定选区盒的 NSH `Overlay`、`ToneGlass`、`Button`/`Input`（`nsh/base`）、`ToneButton`、`ToneKbd`、`ToneIcon` 与 `signal`。为此条目新增两个 Lucide 图标：`arrow-left` 与 `corner-down-left`（子集现为 62 个）。

`looks/selection-toolbar.ts` 导出类型、常量、纯函数与 `selectionToolbarLook`；`ui/selection-toolbar.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根包裹（`testID`） | 相对定位容器，容纳可选中宿主与（显示时的）浮层；附加 `class` / `className` |
| 可选中宿主（`-host`） | 仅传入 `children` 时：`View`，`selectable={!disabled}`、`onSelectionChange`、满宽；报告 `text`、`bounds`、`pageBounds`、`dragging` |
| Overlay | `anchor` = 选区 `pageBounds`（或 `bounds`）；`placement="top"`、`align="center"`、`offset`（默认 10）、`margin` 12、退出时 `closing`、`onCancel`（Esc）、`onPressOutside`、`onPosition`（翻边时切换进退位移方向） |
| 工具条外框（`-bar`） | `role="toolbar"`、`aria-label`「Text selection actions」/「文本选区快捷操作」；z `tone-z-popover`（60）；进退变换 `translateY(±5px) scale(0.96)`，退出 `translateY(∓4px) scale(0.96)`；透明度 0→1；进入用 `spring(520, 38, 0.9)` 240ms，退出 110ms exit 曲线 |
| 玻璃胶囊（`-glass`） | `ToneGlass` `tier="floating"`、`rounded="md"`（10pt 圆角）、`interactive`（完整动效下高光 + 按压缩放）：`popover` 底（`#ffffffff` / `#1d1d20ff`）、1pt `tone-border`（`#e8e8ebff`）或深色 `tone-border-strong`（`#3f3f44ff`）、popover 阴影，**布局行**：4pt 内边距、2pt 间距、居中；附加 `style` 最后合并 |
| 动作行（`-actions`） | 行、2pt 间距；进入自 `scale(0.97)` snappy 弹簧；退出至 `scale(0.97)` + 透明度 0，75ms `out` 曲线 |
| 动作按钮（`-action-${id}`） | `Button`（`role="button"`、`accessibilityLabel` = 标签、`disabled` 状态）：高 28pt、`radii.sm`（6）圆角、水平内边距 10pt、间距 6pt、13pt/500 单行墨色标签；可选前置图标（调用方节点，`shrink-0`）；可选 `ToneKbd` `size="sm"` 快捷键（18pt、起始外边距 2pt）；悬停 `hover` 底（destructive 为 `danger-soft`）、文字墨色（destructive 为 `danger-ink`）；过渡 110ms `out`；聚焦环；禁用动作降至 0.45 并拒绝按压 |
| 分隔线（`-divider-${id}`） | `dividerBefore` 时：1pt × 16pt `tone-border` 条、水平外边距 2pt、对无障碍隐藏 |
| 行内输入行（`-input-row`） | 当前动作带 `inlineInput` 时显示：行、6pt 间距、末尾内边距 2pt；进入自 `scale(0.96)` snappy 弹簧，退出 75ms `out` |
| 返回按钮（`-input-back`） | 28×28pt `Button`、`radii.sm` 圆角、透明底 → 悬停 `hover`，13pt `arrow-left` `tone-text-muted` → 悬停墨色，聚焦环，标签「Back to actions」/「返回操作条」 |
| 输入图标（`-input-icon`） | 动作带图标时：收缩包裹槽，`tone-accent-ink` |
| 行内字段（`-input`） | `nsh/base` `Input`：高 28pt、宽 ≥ 640pt 时 240pt 否则 200pt、水平内边距 4pt、13pt（窄窗 16pt）墨色、`faint` 占位符、`tone-control-accent` 光标、透明底、无边框、聚焦环（`focusStyle`）、`autoFocus`、`submitBehavior="submit"`；无障碍名 = 占位符 |
| 提交（`-submit`） | 主色 `ToneButton`（`size="sm"`，桌面高 28pt、内边距 10pt、间距 6pt、不收缩）配 13pt/600 `on-primary` 标签与 11pt `corner-down-left` 图标；标签 = `submitLabel ??` 发送 / Apply；修剪后输入为空时禁用 |

## 逻辑、文案与行为

- **常量**：`SELECTION_TOOLBAR_DEFAULT_OFFSET = 10`、`SELECTION_TOOLBAR_MARGIN = 12`、`SELECTION_TOOLBAR_PAD = 4`、`SELECTION_TOOLBAR_GAP = 2`、`SELECTION_TOOLBAR_ACTION_H = 28`、`SELECTION_TOOLBAR_ACTION_PAD_X = 10`、`SELECTION_TOOLBAR_ACTION_GAP = 6`、`SELECTION_TOOLBAR_DIVIDER_W = 1`、`SELECTION_TOOLBAR_DIVIDER_H = 16`、`SELECTION_TOOLBAR_DIVIDER_MX = 2`、`SELECTION_TOOLBAR_INPUT_BTN = 28`、`SELECTION_TOOLBAR_INPUT_ICON = 13`、`SELECTION_TOOLBAR_INPUT_H = 28`、`SELECTION_TOOLBAR_INPUT_W = 200`、`SELECTION_TOOLBAR_INPUT_W_WIDE = 240`、`SELECTION_TOOLBAR_INPUT_NARROW = 640`、`SELECTION_TOOLBAR_INPUT_PAD_X = 4`、`SELECTION_TOOLBAR_INPUT_GAP = 6`、`SELECTION_TOOLBAR_SUBMIT_H = 28`、`SELECTION_TOOLBAR_SUBMIT_PAD_X = 10`、`SELECTION_TOOLBAR_SUBMIT_ICON = 11`、`SELECTION_TOOLBAR_ENTER_SCALE = 0.96`、`SELECTION_TOOLBAR_ENTER_TRAVEL = 5`、`SELECTION_TOOLBAR_EXIT_TRAVEL = 4`、`SELECTION_TOOLBAR_ACTIONS_SCALE = 0.97`、`SELECTION_TOOLBAR_INPUT_SCALE = 0.96`、`SELECTION_TOOLBAR_SNAPPY_MS = 240`、`SELECTION_TOOLBAR_EXIT_MS = 110`、`SELECTION_TOOLBAR_INNER_EXIT_MS = 75`、`SELECTION_TOOLBAR_REDUCED_MS = 120`、`SELECTION_TOOLBAR_SNAPPY_SPRING`（520/38/0.9）。
- **选区门控**（`selectionMeetsMinLength`、`acceptSelectionText`、`resolveSelectionMinLength`、`resolveSelectionOffset`、`shouldShowSelectionToolbar`）：修剪后的文本须达到 `minLength`（默认 1）；`resolveSelectionMinLength` 保留有限非负数，否则 1；`resolveSelectionOffset` 保留有限非负数，否则 10。启用、文本通过、未 `dragging` 且已知盒子（或处于行内输入模式）时显示。`resolveSelectionCanSubmit(input)` 为修剪后非空。
- **文案**（`resolveSelectionToolbarCopy`）：`zh*` → 工具条名「文本选区快捷操作」、返回「返回操作条」、回退提交「发送」、占位符「输入{label}指令...」；否则为英文文案。
- **动效**（`resolveSelectionMotion`、`resolveSelectionToolbarTravel`、`resolveSelectionInputWidth`、`selectionToolbarLook().barMotionStyle/actionsRowMotionStyle/inputRowMotionStyle`）：完整——工具条 240ms snappy 进入自 `scale 0.96` 与 `translateY(+5)`（在选区上方，向下朝选区移动）或 `translateY(−5)`（下方），退出 110ms 至 `∓4pt`；行进入自 `scale 0.97` / `0.96` snappy 弹簧，退出 75ms `out` 曲线。减弱：120ms 仅透明度无变换。瞬时：直切。已可见工具条的首次渲染即静止态。
- **动作按压**：禁用动作无反应。带 `inlineInput` 时胶囊形变为输入模式（清空输入与组合态）；否则先 `action.onSelect(text)` 再 `onAction(id, text)`；启用 `clearOnAction` 时清除宿主选区（`host.clearSelection()`）并隐藏工具条，否则保持锚定在当前选区。
- **行内提交**（`handleSubmitInlineInput`）：忽略 IME 组合态与空修剪值；依次执行 `inlineInput.onSubmit(trimmed, text)`、`action.onSelect(text)`、`onAction(id, text)`，随后回到动作行并清空选区状态（`clearOnAction` 时清除宿主选区）。
- **键盘 / 关闭**：字段中 Enter 提交；字段中 Esc（输入模式下用 `keymap.bind("escape", …, { when: "always", forFocus: true })` 绑定）由输入模式退回动作行并保留同一锚点；工具条级 Esc（Overlay `onCancel`）或输入模式下外按（`onPressOutside`）离开输入模式并清空选区状态。动作是可聚焦 `Button`（Enter / Space 按压）。
- **NSH 差异**：没有 DOM 选区或 range 矩形——组件自带可选中宿主包裹（`children`）或接受外部 `selection` 快照 `{ text, pageBounds, dragging }`；`containerRef` 仅为兼容接受；不监听 `window.getSelection` / `mouseup` / `keyup`，也不做 `raf` 合并（NSH `onSelectionChange` 随选区变化触发，`dragging` 抑制拖拽中显示）；工具条 `Button` 按压无法 `preventDefault` 浏览器清空选区，因此空选区事件在 150ms 宽限后生效、动作按压会取消该宽限；外按处理由 `Overlay` `onPressOutside` 取代（两种模式都关闭）；内行切换只对进入行做动画（无退出幽灵行）；`TonePortal` 改为 `Overlay`；不实现触觉 / 音效；`clearOnAction` 经宿主 `ViewRef.clearSelection()` 清除；`class` / `className` / `testID` / `style` / `selection` 为 NSH 新增。

## 无障碍

- 工具条外框为 `toolbar` 角色，名「Text selection actions」/「文本选区快捷操作」；每个动作为 `Button`（`role="button"`），以可见标签命名并暴露禁用状态；快捷键芯片为纯文本；分隔线对无障碍隐藏（`accessibilityElementsHidden`）。
- 行内输入模式下字段为 `Input`，以占位符命名（「New title」「Ask about this...」「Rename...」），返回按钮名「Back to actions」/「返回操作条」，提交按钮名 `submitLabel`（默认「Apply」/「发送」）并在输入为空时禁用。
- 可选中宿主让原生选区手势工作；工具条为 `Overlay`，`onPressOutside` / `onCancel` 提供外按与 Esc 关闭。动作、返回按钮、字段与提交按钮均绘聚焦环。

## API —— `ToneSelectionToolbar`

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

### testID 后缀

- 根包裹：裸 `testID`。
- 可选中宿主（传入 `children` 时）：`-host`。
- 工具条：`-bar`（外框，`role="toolbar"`）、`-glass`（ToneGlass 胶囊）、`-actions`、`-action-${id}`、`-divider-${id}`（`dividerBefore` 时）、`-shortcut-${id}`（有 `shortcut` 时）。
- 行内输入模式：`-input-row`、`-input-back`、`-input-icon`（动作带图标时）、`-input`、`-submit`。

## Look 导出与纯函数

`packages/tone/src/looks/selection-toolbar.ts`：

- 类型：`ToneSelectionToolbarPlacement`、`FluidSelectionInlineInputCopy`、`FluidSelectionMotionSpec`、`FluidSelectionLookOptions`。
- 常量：`SELECTION_TOOLBAR_*`（见上）。
- 函数：`resolveSelectionToolbarCopy`、`selectionMeetsMinLength`、`acceptSelectionText`、`resolveSelectionMinLength`、`resolveSelectionOffset`、`shouldShowSelectionToolbar`、`resolveSelectionMotion`、`resolveSelectionToolbarTravel`、`resolveSelectionInputWidth`、`resolveSelectionCanSubmit`、`selectionToolbarLook(options)`（响应式 `placement`、`copy`、`dark`、`motion`、`barStyle`、`actionsRowStyle`、`inputRowStyle`、`actionButtonStyle(destructive, disabled)`、`actionHoverStyle(destructive, disabled)`、`actionLabelStyle(destructive)`、`actionIconTint(destructive)`、`shortcutStyle`、`dividerStyle`、`backButtonStyle(hovered)`、`backIconTint(hovered)`、`inputIconSlotStyle`、`inputIconTint`、`inputStyle(windowWidth)`、`inputFocusStyle`、`submitButtonStyle`、`submitTextStyle`、`submitIconTint`、`focusVisibleStyle`、`barMotionStyle(phase, placement)`、`actionsRowMotionStyle(phase)`、`inputRowMotionStyle(phase)`、`overlayChildStyle`、`safeAreaBottom`、`rtl`）。
- `packages/tone/src/ui/selection-toolbar.tsx` 另导出 `ToneSelectionToolbar`、`ToneSelectionToolbarProps`、`ToneSelectionAction`、`ToneSelectionInlineInput`、`ToneSelectionSnapshot`、`ToneSelectionBox`、`SelectionToolbar` / `SelectionToolbarProps` 别名与默认导出，并重导出上述常量、函数与类型。
