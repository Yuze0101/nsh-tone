---
title: Tree Select 树形选择器
description: ToneTreeSelect — Tone UI 的可搜索层级单选/多选选择器在 NSH 上的实现（bucket B：View/Text 树 + Combobox 触发器 + nsh/base Popover / ToneSheet）：凹槽字段触发框（路径显示、多选芯片 +N、清除钮、旋转 chevron）、桌面 248pt 最小宽纸面弹层与触控底部 Sheet、内联搜索过滤并自动展开匹配分支、20/40pt chevron 槽、16pt 复选指示、徽标、选中/悬停/禁用态、多选底栏计数与清除、键盘方向键/Home/End/Right/Left/Enter/Space 与 disabled 跳过、ToneField/ToneFieldset/ToneForm 上下文；全部颜色来自 tone-* token。
order: 72
group: form
---

# Tree Select 树形选择器

`ToneTreeSelect` 是 Tone 的层级选择器，在 NSH 上以 **Tree + Combobox 组合** 自建：
触发器是 Tone 的实底凹槽字段框（sm 32 / md 36 / lg 42pt，10pt 圆角、1pt
`tone-border-control-soft` 边、`tone-bg-input` 底与 input trough，打开/聚焦时
`tone-control-accent` 边 + 3pt 光环，无效时 `tone-danger` 边 + 危险光环，禁用时
`tone-bg-disabled` 底 + `tone-ink-disabled` 墨色），显示单选标签（可选 `showPath`
完整祖先路径）或最多 `maxTagCount` 个多选芯片（超出折叠为 `+N` 徽标），带清除钮
与旋转 chevron。桌面（`platform.idiom === "desktop"`）用 `nsh/base` `Popover`
弹出纸面弹层（至少 248pt 宽、随触发框宽度、16pt 圆角、1pt `tone-border` 边、
popover 阴影，160ms opacity/scale 入场/退场）；触控端（非桌面 idiom 或
`forceMobileSheet`）用 `ToneSheet` 底部面板呈现同一棵树。

弹层内顶部是搜索行（桌面为底部分隔线，触控为凹槽字段井），输入即按 label 过滤；
命中节点保留全部子节点，命中子节点时保留其祖先，并在搜索期间自动展开所有分支。
下方 `role="tree"` 滚动区（桌面最多 240pt，触控最多 48vh 并夹取 220–480pt）渲染
`role="treeitem"` 行：每级缩进（指针 14pt / 触控 18pt），20pt（触控 40pt）chevron
槽（展开旋转 90°），叶子占位；单选选中行右侧 `check`，多选显示 16pt 复选指示
（`tone-accent-solid` 填充 + 加亮点 border/bevel），`selectable={false}` 分支仅展开
不选中且不显示复选框；可带 `badge` 与 14pt 图标（`ToneIconName` 或自定义元素）；
禁用节点 45% 不透明度、不可选/不可聚焦，但仍可用 chevron 展开；选中行
`tone-bg-selected`、悬停 `tone-bg-hover`、禁用 45%。多选底栏显示已选计数与
Clear。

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

## 类型

```ts
export type ToneTreeSelectSize = "sm" | "md" | "lg";

export interface ToneTreeSelectNode {
  value: string;
  label: string;
  icon?: ToneIconName | JSX.Element;
  badge?: string;
  disabled?: boolean;
  selectable?: boolean;
  children?: ReadonlyArray<ToneTreeSelectNode>;
}
```

## API — ToneTreeSelect

`ToneTreeSelect`（别名 `TreeSelect`、`TreeSelectProps`；默认导出）：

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

## Look 导出（`looks/tree-select.ts`）

- `treeSelectLook(options)`（`size`、`open`、`invalid`、`disabled`、`multiple`、
  `style` 均为 `Live`）：
  - 触发框：`rootStyle`（列、gap 6、minWidth 0）、`triggerStyle`（列内行、
    justify-between、gap 6；单选固定高度，多选 minHeight + 上下 4pt；左右 12pt；
    圆角 `radii.md`；1pt 边 `tone-border-control-soft` → 打开 `tone-control-accent`
    / 无效 `tone-danger`；底 `tone-bg-input`，禁用 `tone-bg-disabled`；阴影
    trough / input focus ring / danger focus ring）、`triggerHoverStyle`、
    `triggerFocusStyle`、`triggerContentStyle`（换行 chips + gap 4）、
    `valueTextStyle(placeholder)`（sm 13 / md 14 / lg 15，占位 `tone-ink-faint`，
    禁用 `tone-ink-disabled`）、`trailingStyle`、`triggerChevronStyle(open)`
    （14×14，旋转 180°，160ms transform）。
  - 多选：`chipStyle`（13pt/500 芯片、行 gap 4、左右 8/上下 2、6pt 圆角、1pt
    `tone-border`、`tone-bg-subtle` 底）、`chipTextStyle`（13pt/500/行高 18.2）、
    `chipRemoveStyle`（16pt 指针 / 24pt 触控）、`chipRemoveFocusVisibleStyle`、
    `chipRemoveDisabledStyle`、`chipRemoveHitSlop`（触控 4）、
    `overflowBadgeStyle` / `overflowBadgeTextStyle`（`+N` 12pt/500 muted）。
  - 清除：`clearButtonStyle`（16 / 24pt）、`clearHoverStyle`、
    `clearFocusVisibleStyle`、`clearHitSlop`（触控 6）。
  - 搜索：`searchRowStyle()`（桌面行 gap 8、左右 10/上下 8、底 1pt
    `tone-border-subtle`；触控凹槽字段井 1pt `tone-border-control-soft`、10pt
    圆角、`tone-bg-input`、trough）、`searchRowFocusWithinStyle()`（桌面底边
    accent；触控 accent 边 + input focus ring）、`searchInputStyle()`（无边框透明
    Input，指针 13pt 高 20 / 触控 16pt 高 22）、`searchClearStyle` /
    `searchClearHoverStyle` / `searchClearFocusVisibleStyle`（20×20）。
  - 树：`treeViewportStyle`（padding 4）、`treeScrollStyle(maxHeight)`、
    `treeListStyle`（列 gap 2）、`emptyStyle` / `emptyTextStyle`、
    `rowStyle(depth, selected, disabled, hovered, touch)`（宽度 100%、行 gap 4、
    缩进 `depth × (14|18) + 6`、右 8、`radii.md`、触控 minHeight 44；
    选中 `tone-bg-selected`、悬停 `tone-bg-hover`、禁用 opacity 0.45）、
    `rowFocusVisibleStyle`（`focusRing()`）、`chevronSlotStyle(touch, hot)`
    （20 / 40pt，悬停 `tone-bg-active`）、`rowChevronStyle(open)`（13×13 旋转
    90°）、`leafSpacerStyle`、`contentStyle(touch)`（行、space-between、gap 8、
    上下 6 / 触控 8 与 minHeight 44）、`contentMainStyle`（行 gap 8）、
    `nodeLabelStyle(selected, hovered, touch)`（指针 14pt / 触控 15pt，选中
    500 `tone-ink`，否则 400 `tone-ink-secondary`，悬停变 `tone-ink`）、
    `iconWrapStyle`（0.75 不透明度）、`indicatorStyle(selected)`（16×16、6pt
    圆角、1pt 边、选中 `tone-accent-solid` + bevel，否则 `tone-bg-surface` +
    `tone-border-control` + trough）、`rowTrailingStyle` / `badgeStyle` /
    `badgeTextStyle`（12pt/500 muted，`tone-bg-subtle` 底，6pt 圆角）。
  - 底栏与弹层：`footerStyle`（顶 1pt `tone-border`、左右 10/上下 6）、
    `footerCountStyle`（13pt muted 等宽）、`footerClearStyle` /
    `footerClearHoverStyle` / `footerClearFocusVisibleStyle` /
    `footerClearTextStyle`（13pt/500 `tone-ink-secondary`）、`popupStyle(width)`
    （`tone-bg-popover` 底、1pt `tone-border`、`radii.lg` 16 圆角 continuous、
    padding 0、minWidth 248、宽 `max(248, width)`、overflow hidden、
    `shadowPopover`、160ms opacity/transform 过渡）、`popupBodyStyle`（gap 4）。

## 行为、键盘与上下文

- **值**：单选 `onChange` 传字符串，清除传 `""`；多选 `onChange` 传数组（切换
  保留顺序：新选追加末尾，取消保留其余），清除传 `[]`。多选触发器芯片取节点
  `label`，超过 `maxTagCount` 显示 `+N`。单选 `showPath` 显示
  `pathLabels.join(pathSeparator)`。受控时由 `value` 决定显示，非受控时组件自持；
  不认识的 value 不显示标签但保留选中数组（与 Tone 一致）。
- **选择语义**：`selectable={false}` 的分支行不参与选择（`aria-selected` 省略、
  多选不显示指示），按下只切换展开；普通分支与非叶子可选中；单选选中后立即关闭
  弹层并返回焦点；多选保持打开并保留行焦点；点击 chip 移除按钮、清除钮、底栏
  Clear 均不触发打开弹层（最近可按压子视图消费按压）。
- **搜索**：输入即时过滤（大小写不敏感的子串匹配 `label`）；搜索期间所有命中
  路径自动展开，清空搜索后恢复手动展开状态；搜索框右侧在非空查询时出现清空按钮
  （20×20，`Clear search` / `清空搜索`）；空结果渲染居中 `No matching nodes` /
  `无匹配节点`。
- **打开/关闭呈现**：桌面 `nsh/base` `Popover`（`placement="bottom"`、
  `align="start"`、`offset=6`、`margin=8`、opacity + scale 0.96 过渡）；触控
  `ToneSheet`（`side="bottom"`、标题取 `mobileTitle ?? placeholder`、默认含关闭钮
  与把手，返回/Escape 关闭）。点击触发器切换；外部按压/Escape 关闭；关闭时清空
  查询、悬停与焦点态并解绑搜索 keymap。`open` 受控时所有变化通过
  `onOpenChange({ open, reason })` 回调。
- **键盘**：触发器聚焦时 `ArrowDown`/`ArrowUp` 打开弹层（关闭状态下）；打开后
  搜索框获得焦点（`searchable=false` 时聚焦选中行或首个可用行）。搜索框是原生
  Input，会保留方向键，因此搜索聚焦期间用 `keymap.bind("down", …, { when:
  "always", forFocus: true })` 将 Down 交给树；输入法组合期间忽略。树行同样支持
  `ArrowDown`/`ArrowUp`（跳过禁用行）、`Home`/`End`；`ArrowRight` 展开分支或进入
  首个可用子行；`ArrowLeft` 折叠分支或移至父行；`Enter`/`Space` 使用 NSH 原生
  按压激活（单选选中/多选切换/不可选分支展开），无需额外 keydown 处理；焦点移动
  后通过 `setTimeout(0)` 恢复行焦点（避免响应式重绘丢失焦点）。`disabled` 触发器、
  禁用节点不可聚焦，按压禁用触发器抛 `ERR_NSH_TEST_DISABLED`。
- **表单上下文**：读取 `ToneFormContext`、`ToneFieldContext`、`ToneFieldsetContext`：
  `name ?? field.name` 通过 `useToneFormValue` 向表单注册实时值（单选字符串或
  空字符串，多选数组）；错误解析优先级为显式非空 `error` → `error={false}` 抑制
  → 字段错误 → 表单 `errors[name]`；`invalid` 还包含 `invalid` 属性、字段无效与
  `aria-invalid`；`disabled` 合并 `props.disabled`、字段禁用与 fieldset 禁用；
  `required` 继承字段；`nativeID` 取 `id ?? field.controlId`；在 `ToneField` 内
  不渲染自身标签/说明，且当字段已显示错误行时不再重复渲染内联错误行；
  `accessibilityDescription` 依次取错误消息、`description`、字段说明、
  `aria-describedby`。

## 实测

- **浅色结构与样式（420 宽字段，linux 指针，900×1700）**：单选触发框
  420×36（x=20, y=42），背景 `#ffffffff`、边 `#8c8c91ff`、圆角 `[10,10,10,10]`、
  1pt 边、trough `{0,1,2,0,#09090b06}`；sm 200×32、lg 220×42；标签
  `Component *` 13pt/500 `#09090bff`，说明 12pt/400/行高 19.8 `#505056ff`；
  触发器读屏角色 `combobox`、名称 `Component`、值 `Primitives`、description
  `Pick a component`。错误字段边 `#ce2d32ff` + 3pt 光环 `#ce2d322e`；alert
  `Choose a node` 420×20，错误文字 12pt/400/19.8 `#bf2328ff`；禁用触发框
  `#09090b0a` 底、`#e8e8ebff` 边、opacity 1、`enabled=false`，按压抛
  `ERR_NSH_TEST_DISABLED`。多选触发框高 36，芯片 81×24（x=33），底 `#fafafaff`
  边 `#e8e8ebff` 圆角 6，移除钮 16×16（名称 `Remove Tokens`），清除钮 16×16；
  `testID` 读屏名称、多选值 `Tokens, Primitives`。中文 `locale="zh-CN"` 路径值
  `工程 / 前端`。
- **桌面弹层（420 宽触发框）**：点击打开后触发器 `expanded=true`、边
  `#09090bff`、3pt 光环 `#09090b29`；弹层内容 x=21 宽 418 高 201（y=85），
  搜索行 418×37、底边 1pt（聚焦 accent `#09090bff`），搜索 Input 377×20（x=52），
  树区域 x=25 宽 410 高 152。5 个顶层行：Core System 行 410×29（x=25）圆角 10、
  标签 14pt/400 `#323236ff`、chevron 槽 20×20（x=31）、层级 1、分支不可选无
  selected 状态。展开 Core：Tokens 行 410×30、层级 2、L0 徽标 12pt/500
  `#505056ff`、组宽 410；Primitives 行 `selected=true`、底 `#09090b0f`、标签
  14pt/500 `#09090bff`。搜索 `gam` 后树文本为 `Design / Gamma Child / Gamma`，
  Design `expanded=true`，清除搜索后恢复完整顶层行。展开 Design 后 Input 禁用
  行 opacity 0.45；点击 Button 后单选值 `Button`、弹层 `expanded=false` 并退场，
  清除钮 16×16 出现；按清除不打开弹层、值回到占位 `Select component`、
  `accessibilityValue` 为空。200 宽触发框（sm）弹层内容宽 246（弹层 248 最小宽）。
- **多选与底栏**：关闭状态点击芯片移除钮移除 Tokens，多选值 `primitives`，
  弹层不打开。打开后展开 Core：Tokens 复选指示未选（底 `#ffffffff`、边
  `#8c8c91ff`、圆角 6、trough `#09090b06`），Primitives 已选（底/边 `#09090bff`、
  bevel `#09090b17`）；Primitives 行 `selected=true`。再选 Button 与 Alpha 后值为
  `primitives,button,alpha`、触发芯片为 `PrimitivesButton+1`、底栏
  `3 selected` / `Clear`；底栏 Clear 清空为 `[]`、触发框回到占位 `Pick layers`、
  底栏消失、树保持打开；Escape 关闭。
- **键盘**：无搜索字段打开时聚焦选中行 Gamma；Up 跳过禁用的 Blocked 到 Alpha，
  再 Up 到 Design，Right 展开 Design（Button/Input/Gamma Child 出现）；Down 到
  Button，再 Down 跳过禁用 Input 到 Gamma Child，Space 单选选中并关闭（值
  `Gamma Child`）。重开聚焦 Gamma Child，Up×2 到 Design，Left 折叠，Right 展开，
  Home 到 Core System，Right 展开并进入 Tokens，End 到 Gamma，Space 选中；
  触发器 Down 在焦点回到触发器后重新打开。可搜索字段打开后（搜索框聚焦）Down
  进入首个可用行 Core System，Right 展开 Core，Down×2/Up 到 Tokens，Space 选中
  Tokens 并关闭。
- **触控 Sheet**：非桌面平台打开后出现 `role=dialog` 名称 `Select component`、
  标题 `Select component` 与 Close 按钮；行高 44、宽 858、chevron 槽 40×40；
  搜索行为凹槽字段井 866×40（圆角 10、1pt 边、底 `#ffffffff`、获得焦点时
  accent 边 + 3pt 光环 `#09090b29`），搜索 Input 819×22（x=51）。输入 `prim`
  后树为 `Core System / Primitives / L1`，选择 Primitives 关闭 Sheet 并更新
  值为 `Primitives`；再次打开后返回键关闭 Sheet，触发器 `expanded=false`。
- **深色 token**：触发框底 `#121213ff`、边 `#6d6d73ff`、trough
  `{0,1,1.5,0,#0000003d,inset}`；禁用底 `#ffffff0b`、边 `#262629ff`；芯片底
  `#121213ff`、边 `#262629ff`、文字 13pt/500/行高 18.2 `#fafafaff`；标签
  `#fafafaff`、说明 `#b4b4baff`；错误文字 12pt `#ff9592ff`、错误边
  `#cb3c41ff` + 光环 `#cb3c413d`；未选行标签 `#d4d4d8ff`，选中行底
  `#ffffff1a`、标签 14pt/500 `#fafafaff`；徽标 12pt/500 `#b4b4baff`；未选复选
  指示底 `#171719ff`、边 `#6d6d73ff`、inset trough；已选指示底/边 `#fafafaff`；
  底栏顶边 `#262629ff`、计数 13pt `#b4b4baff`、Clear 13pt/500 `#d4d4d8ff`；
  弹层遵循 `tone-bg-popover` / `tone-border` / `shadowPopover`。
- **表单集成**：在 `ToneForm`（`errors={{ component: "Pick from form" }}`）中的
  `ToneField name="component"` 内，触发器继承无效边 `#ce2d32ff` + 光环
  `#ce2d322e` 与 description `Pick from form`，页面 alert 只有 ToneField 一条
  （共 2 个 alert：字段 + 独立 Target）；选择 Alpha 后触发器值 `Alpha`；清空表单
  错误后边恢复 `#8c8c91ff`、description 变为字段说明 `Pick a form node`，提交
  表单得到 `{"component":"alpha"}`。

## 与 Tone 的差异

- **实现基础**：Tone 的 `ToneTreeSelect` 以原生 button/div 树 + Framer Motion +
  TonePortal/ToneGlassSurface/ToneSheet/ToneCollapse 构建；NSH 以 bucket B 自建：
  `View`/`Text` 行（`role="treeitem"`，`accessibilityLevel` 层级、
  `accessibilityState` 的 expanded/selected/disabled）+ `nsh/base` `Popover`
  （桌面）与 `ToneSheet`（触控），没有 DOM 按钮嵌套、玻璃表面材质、Framer
  Motion 进出动画（chips/清除钮即时出现，分组子行即时展开/折叠，无 ToneCollapse）。
- **弹层表面与尺寸**：Tone 用玻璃浮层（`tone-glass-floating` + 16pt 圆角）；
  NSH 用实底 `tone-bg-popover`、1pt `tone-border`、16pt 圆角与 `shadowPopover`，
  通过触发框 `onLayout` 宽度设置 `max(248, 触发框宽)`（Tone 用 matchWidth）；无
  视口 `max-w-[calc(100vw-16px)]` 计算，改由 Popover margin 8 约束；桌面滚动区
  240pt，触控为 48vh 夹取 220–480pt（Tone 为 48vh 无夹取）。
- **搜索行边框**：桌面 Tone 用 `tone-glass-border` 底边；NSH 用
  `tone-border-subtle`，聚焦时 `focusWithinStyle` 将底边切到
  `tone-control-accent`；触控搜索行沿用字段井 token（`tone-border-control-soft`、
  `tone-bg-input`、trough、聚焦 inputFocusRing）。
- **无隐藏表单输入与 DOM 属性**：Tone 在 `name` 存在时渲染隐藏 `<input>`（多选每
  值一个）；NSH 无 DOM 表单，`name` 通过 `useToneFormValue` 向 `ToneForm` 注册
  实时值（单选字符串 / 多选数组），未在表单内时仅作字段名；`id` 写入触发器
  `nativeID`（字段内取 `controlId`）；`aria-labelledby` 仅接受（名称解析为
  `accessibilityLabel` → `aria-label` → `label`），`aria-describedby` 在无错误/
  说明时映射为 `accessibilityDescription`，`aria-invalid` / `aria-required` 参与
  状态；`aria-selected` 在 `selectable=false` 分支省略（与 Tone 相同）。
- **键盘实现**：Tone 在 treeitem `onKeyDown` 中处理 Enter/Space 并
  `preventDefault`；NSH 依赖可聚焦可按压 `View` 的原生 Enter/Space 激活（避免与
  keydown 双触发），仅在行上处理方向键/Home/End/Right/Left；原生 Input 会保留
  方向键，故搜索框聚焦时用 `keymap.bind("down", …, { when: "always", forFocus:
  true, })` 进入树（IME 组合期间忽略），而非 input `onKeyDown`；右键/click 不
  聚焦（NSH 桌面语义），点击行由代码显式 `focus()` 并延迟恢复焦点。
- **触控判定与 Sheet**：Tone 用 `useToneIsMobile` 视口判定；NSH 用
  `platform.idiom !== "desktop"`（`mobileSheet=false` 关闭，`forceMobileSheet`
  强制）；Sheet 使用 `ToneSheet`（含关闭钮、grabber、标题作为 dialog 读屏名称）。
- **表单字段集成**：Tone 从 `ToneFieldContext` 继承 name/disabled/required/
  controlId/describedBy 并用 `useToneFormError`；NSH 通过自有
  `form-context`（`ToneFormContext` / `ToneFieldContext` / `ToneFieldsetContext`）
  实现对应语义：值注册、错误解析（显式 `error` 优先、`false` 抑制）、字段/fieldset
  禁用合并、必填继承、字段内抑制重复错误行；`label`/`description` 为 NSH 扩展
  （Tone 依赖外层 `ToneField`），在 `ToneField` 内隐藏。
- **无触感与音效**：Tone 在选中/展开/清除时触发 `triggerToneHaptic` 与
  `triggerToneSound("tick")`；NSH 不发声、无触感。
- **错误行**：沿用 NSH 既有 `fieldErrorStyle`（12pt/400/行高 19.8、`#bf2328ff` /
  `#ff9592ff`）与即时渲染，无 `ToneCollapse`/`lastErrorRef` 锁存；Tone 的
  `ToneTreeSelect` 错误行为 `pt-1 text-sm font-medium`；图标 `circle-alert` 12pt。
- **图标与节点**：Tone 的 `icon?: ReactNode`；NSH `icon?: ToneIconName |
  JSX.Element`（字符串自动渲染 14pt `ToneIcon` 并以 `tone-ink-muted` 着色，
  自定义元素包在 0.75 不透明度容器中）；行标签指针 14pt / 触控 15pt，行高指针
  29–30pt / 触控 44pt，与 Tone `text-caption`/`text-base` 对应。
- **NSH 扩展**：`onValueChange` 别名、`open`/`defaultOpen`/`onOpenChange` 受控
  弹层、`label`/`description`/`invalid`、`accessibilityLabel`/`Hint`/`aria-label`、
  `class`/`className`/`style`/`wrapperStyle`、`testID` 派生、`TreeSelect` /
  `TreeSelectProps` 别名与默认导出。
