---
title: Filter Bar 条件筛选条
description: "ToneFilterBar — Tone UI 的条件筛选条，基于 NSH `View`、`Text`、`Scroll`、`ToneButton`、`ToneInput`、`TonePopover`、`ToneSegmentedControl` 与 `ToneIcon`（B 类组合件，目录名 \"Filter Bar\" 条件筛选条）：可选已保存视图条（「视图」标签、sm 分段控件含「全部」与各视图及其规则数、幽灵删除按钮、保存视图弹层）位于 28pt `radii.md` 规则芯片行之上（subtle 字段段、可循环运算符段、180pt 上限取值触发器、`x` 移除段），多规则时前置等宽 `且 AND` / `或 OR` 切换；`添加筛选` 弹层（属性芯片、运算符芯片、文本 / 单选 / 多选 / 区间取值编辑器与主色添加按钮）与逐芯片行内编辑弹层；规则、逻辑、已保存视图与当前视图均可受控或非受控，中英文案。"
order: 162
group: form
---

# Filter Bar 条件筛选条

`ToneFilterBar` 是 Tone 的**条件筛选条**（目录名 "Filter Bar" 条件筛选条，导出 `ToneFilterBar`，registry 条目类型 `pattern`，源模块 `patterns.tsx`）：在可换行的结构化规则芯片行之上放置已保存视图条，提供 `添加筛选` 弹层、芯片取值行内编辑、运算符循环、且 / 或组合与保存视图的创建 / 选择 / 删除。在 NSH 上，`looks/filter-bar.ts` 提供常量、编解码、运算符与文案解析及 `filterBarLook`；`ui/filter-bar.tsx` 用 `View`、`Text`、`Scroll`、`ToneButton`、`ToneInput`、`TonePopover`、`ToneSegmentedControl`、`ToneIcon` 与 signal 组合实现。

`looks/filter-bar.ts` 导出类型、辅助函数与 `filterBarLook`；`ui/filter-bar.tsx` 渲染组件并重新导出这些内容。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 根（`testID`） | `View`（`role="group"`）：纵向，`alignItems: "stretch"`，间距 10pt，`minWidth: 0`；`accessibilityLabel` 命名；`style` 最后合并 |
| 视图条（`-views-strip`） | 横向 `Scroll`（`scrollbar={false}`），内含 `-views-row`（横向排列、间距 6pt、纵向内边距 2pt）：`-views-label`（13pt muted、不收缩、末尾 4pt 内边距）、`sm` `ToneSegmentedControl`（`-views`：`All` 与各已保存视图 `label count`）、幽灵 `icon-sm` 删除 `ToneButton`（`-delete-view`，当前视图 `deletable` 或提供 `onDeleteView` 时显示）以及保存视图幽灵 `sm` 按钮（`-save-trigger`，`icon="save"`，高 28pt，横向内边距 8pt），包裹于 `TonePopover`（`-save-popover`，宽 240pt，内边距 12pt，间距 10pt） |
| 芯片行（`-chips`） | 横向排列，可换行，居中，间距 6pt |
| 逻辑切换（`-logic`、`-logic-text`） | 规则多于一条且 `logic` 受控或提供 `onLogicChange` 时显示：高 28pt，`radii.md` 圆角，1pt `tone-border`，`subtle` 填充，横向内边距 8pt；等宽 13pt/600 secondary（悬停转 ink）；`accessibilityLabel` 为 `AND` / `OR`（`且 AND` / `或 OR`） |
| 规则芯片（`-rule-<id>`） | 横向，高 28pt，`radii.md` 圆角，1pt `tone-border`，`tone-bg-surface` 填充，`shadowXs`，`overflow: "hidden"` |
| 字段段（`-rule-<id>-field-box`、`-field`） | `subtle` 填充，1pt `tone-border-subtle` 结束分隔线，横向内边距 8pt，13pt/500 `tone-ink-secondary` 单行标签（未知字段回退为 `fieldId`） |
| 运算符段（`-rule-<id>-operator`、`-operator-text`） | 横向内边距 8pt，1pt `tone-border-subtle` 结束分隔线，13pt `tone-ink-muted`（悬停转 ink，`tone-bg-hover` 底色）；按压在该字段运算符列表中循环，切到 `is_empty` 时清空取值 |
| 取值段（`-rule-<id>-value`、`-value-text`） | 可按压 `View`（`role="button"`、可聚焦），打开 `-edit` 弹层（`is_empty` 时隐藏）：横向，间距 6pt，横向内边距 8pt，`maxWidth: 180`，13pt/500 `tone-ink` 单行省略；取值命中选项且带 `dotColor` 时前置 6pt 圆点；空值显示 `…` |
| 移除段（`-rule-<id>-remove`） | 满高可按压 `View`，横向内边距 6pt，1pt `tone-border-subtle` 起始分隔线，11pt `x` 图标着 `tone-ink-faint`（悬停转 ink，`tone-bg-hover` 底色）；读屏名称 `Remove filter`（`移除筛选条件`） |
| 添加筛选（`-add-filter`） | 次级 `sm` `ToneButton`（`icon="filter"`，标签 `Add filter` / `添加筛选`），包裹于 `TonePopover`（`-add-popover`：宽 292pt，内边距 12pt，间距 12pt） |
| 添加弹层主体（`-add-body`） | 间距 12pt：**属性** 区（`属性` / `Field`，13pt/500 muted 标题）为可换行字段芯片 `-add-field-<fieldId>`（`role="button"`、`accessibilityState.pressed`；激活 `selected` 填充 + `tone-border-strong`，空闲 `surface` + `tone-border`，内边距 8×4pt，`radii.sm`）；**运算符** 区（`运算符` / `Operator`）为按字段默认运算符生成的 `-add-op-<op>` 芯片；**值** 区（`值` / `Value`）——`is_empty` 显示主色满宽 `-add-empty`（`Add empty rule`，`icon="plus"`）；`between` 显示两个 1fr 网格输入 `-add-from` / `-add-to`（占位 `From` / `To`，两列网格间距 6pt）与满宽 `-add-range`（`Add range`，`icon="plus"`，两端有值才可用）；`in` 且有选项时显示 `Scroll`（`-add-options`，`maxHeight: 160`）内 `role="option"` 行 `-add-option-<value>`（多选，`accessibilityState.selected`）与满宽 `-add-apply`（`Apply (N)` / `添加 (N)`，0 项时禁用）；其它带选项字段显示单选选项列表，按压行即提交规则；无选项字段显示 `-add-input`（`ToneInput`）与 `-add-submit`（主色 `sm` `icon="plus"`，Enter 提交；IME 组字中不提交） |
| 行内编辑弹层（`-rule-<id>-edit`） | `TonePopover`（`minWidth: 184`，内边距 8pt，间距 8pt；`align="start"`，偏移 8pt），主体 `-rule-<id>-edit-body`：`in` + 选项 → 多选 `role="option"` 行 `-edit-option-<value>`（切换；取值以 `encodeFilterMulti` 重新编码；结果为空时忽略）；其它选项字段 → 单选行（`-edit-option-<value>`，当前值带勾选，按压即更新并关闭）；`between` 且无选项 → 网格输入 `-edit-min` / `-edit-max`（占位 `Min` / `Max`）与满宽 `-edit-apply`（`Apply range`，两端有值才可用）；文本字段 → `-edit-input`（占位取字段 `placeholder` 否则 `Edit value...`）与主色 `icon="check"` `-edit-apply`（读屏名称 `Apply`，空值禁用，Enter 应用） |

## 逻辑与行为

- **常量**：`FILTER_BAR_CHIP_HEIGHT = 28`、`FILTER_BAR_ADD_POPOVER_WIDTH = 292`、`FILTER_BAR_EDIT_POPOVER_MIN_WIDTH = 184`、`FILTER_BAR_SAVE_POPOVER_WIDTH = 240`、`FILTER_BAR_CHIP_VALUE_MAX_WIDTH = 180`、`FILTER_BAR_OPTION_LIST_MAX_HEIGHT = 160`、`FILTER_BAR_TOUCH_TARGET = 44`、`FILTER_BAR_ALL_VIEWS_VALUE = "__tone_all_views__"`、`FILTER_BAR_OPERATORS`。
- **编解码**：`encodeFilterMulti(values)` 以 `,` 连接，除非任一值含 `,`、`\` 或以 `[` 开头（此时写 JSON）；`decodeFilterMulti(raw)` 读取 JSON 数组，否则按逗号拆分（`""` → `[]`）。`encodeFilterBetween(lo, hi)` 写 `lo..hi`，除非任一端含 `..` 或以 `[` 开头（此时 JSON）；`decodeFilterBetween(raw)` 返回 `[lo, hi]`（`"solo"` → `["solo", ""]`）。
- **运算符**：`getDefaultOperatorsForField(field)` 优先使用显式 `operators`；否则按类型 —— `number` / `date`：`is, gt, lt, between, is_empty`；`multi-select`：`in, is, is_not, is_empty`；`select`：`is, is_not, in, is_empty`；`boolean`：`is`；带选项文本：`is, is_not, in, is_empty`；纯文本：`contains, not_contains, is, is_not, is_empty`。`nextFilterOperator(current, field)` 在该列表内循环（回绕）。`filterOperatorLabel(op, locale)` → `is, is not, contains, not contains, >, <, between, in, is empty` / `等于, 不等于, 包含, 不包含, 大于, 小于, 介于, 任一, 为空`。
- **展示值**：`filterRuleDisplayValue(rule, field)` → `is_empty` 为 `""`；`between` 为 `lo – hi`；`in` 为选项标签以 `, ` 连接（最多两项，之后 ` +N`）；其余为匹配的选项标签或原始值。芯片在空值时显示 `…`。
- **键盘提示**：`filterInputKeyboardType(field)` → `number` 字段为 `"numbers-and-punctuation"`，其余为 `"default"`。
- **文案**：`resolveFilterLabels(locale)` 返回全部文案（zh `zh*` / en）：`视图` / `Views`、`已保存视图` / `Saved views`、`全部` / `All`、`删除视图 <label>` / `Delete view <label>`、`保存当前视图` / `Save view`、`保存为新视图` / `Save current filters`、`输入视图名称...` / `View name...`、`取消` / `Cancel`、`保存` / `Save`、`且 AND` / `AND`、`或 OR` / `OR`、`移除筛选条件` / `Remove filter`、`添加筛选` / `Add filter`、各区标题、`起点` / `From`、`终点` / `To`、`最小` / `Min`、`最大` / `Max`、`添加为空条件` / `Add empty rule`、`应用区间` / `Add range`、`添加 (N)` / `Apply (N)`、`更新区间` / `Apply range`、`应用` / `Apply`、`编辑值...` / `Edit value...`、`输入筛选值...` / `Enter value...`、`清空筛选` / `Clear all`。
- **受控 / 非受控**：`rules` 优先于内部列表（非受控时每次变更都会更新）；`onChange(next)` 在添加、循环运算符、行内编辑、移除、清空以及选择已保存视图时触发（选择视图将列表设为其规则，`All` 为 `[]`）。`logic` 优先于内部默认 `"and"`；切换仅在规则多于一条且 `logic` 受控或提供 `onLogicChange` 时出现（因此非受控条在未提供回调时保持 `and`）。`activeViewId` 优先于内部 id；`onSelectView(view | null)` 报告选择与删除当前视图。未受控规则时选择视图替换内部规则；未受控 id 时选择视图设置内部 id；任何经 `updateRules` 的规则编辑（添加 / 循环 / 编辑 / 移除 / 清空）都会清空内部当前视图。删除视图调用 `onDeleteView(id)` 或移除本地视图；删除当前视图清空选择并调用 `onSelectView(null)`，但已应用的规则保留。
- **保存视图**：`allowSaveView` 为真且至少有一条规则时显示 `保存视图` 弹层；名称为空时 `保存` 禁用；确认时调用 `onCreateView(label, 克隆规则)`，否则追加本地视图（`deletable: true`）、选中并调用 `onSelectView(created)`；弹层关闭且名称清空。
- **添加弹层**：选择字段会把草稿运算符重置为该字段首个默认运算符，草稿取值重置为首个选项值（若有），最大值与多选项清空；`in` 多选累积后经 `-add-apply` 提交；单选按压即提交；`between` 需要两端；文本需要非空去空格值；提交后关闭弹层并清空草稿取值（字段 / 运算符保持当前选择）。生成的规则 id 为 `f-<实例>-<序号>`（每个挂载条确定性生成）。
- **行内编辑**：打开某芯片取值弹层会将其设为正在编辑的规则并填充草稿（`between` 填充两端，否则原始值）；选项按压原地更新规则取值；多选列表至少保留一项；文本应用会去空格并忽略空草稿；关闭时清空编辑中的规则。
- **NSH 差异**：弹层使用 `TonePopover`（非 Radix）；选项行与芯片段为可聚焦 `View`，以 `role="option"` / `role="button"` 与 `accessibilityState`（`selected` / `pressed`）表达状态，而非 HTML `button` / `aria-label`；芯片不随 `motion`（`AnimatePresence` 布局）挂载卸载，直接显现与消失；已保存视图分段控件使用 `ToneSegmentedControl` 与纯字符串标签（`label count`，计数不做 mute 色），而非 JSX 标签子节点；生成的规则 id 与本地视图 id 按实例确定性生成（非时间随机）；名称 / 取值输入框的 Enter 走 `ToneInput.onSubmit`（IME 组字安全）；触屏下限使用 `hitSlop` / `minHeight: 44` 而非 `.tone-touch-target::after`；`locale` 回退 NSH `locale()`；`accessibilityLabel`、`class` / `className`、`testID`、`style` 为 NSH 增补；Tone 触感 / 音效不属于库内能力。

## 无障碍

- 根为 `role="group"`，由 `accessibilityLabel` 命名。
- 视图条为 `ToneSegmentedControl`（`role="radiogroup"`，名称 `已保存视图` / `Saved views`，`role="radio"` 项带 `checked`）；`delete-view` 是名称为 `删除视图 <label>` 的按钮；`save-trigger` 是带 `expanded` 的按钮。
- 逻辑切换为 `role="button"`，名称 `AND` / `OR`（`且 AND` / `或 OR`）；芯片运算符与取值触发器为 `role="button"`（运算符以本地化运算符名称命名；取值触发器以文本命名）；移除段为名称为 `移除筛选条件` / `Remove filter` 的按钮。
- 添加弹层字段与运算符芯片为 `role="button"` 且带 `accessibilityState.pressed`；选项行为 `role="listbox"`（名称 `值` / `Value`）内的 `role="option"`，带 `accessibilityState.selected`；输入框以占位文案为名；Escape 或外部按压关闭任一弹层。

## API — `ToneFilterBar`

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

### testID 后缀

- `-views-strip`、`-views-row`、`-views-label`、`-views`（分段控件；项 `-views-item-<value>` 及其 `-views-item-<value>-label`）与 `-delete-view`；
- `-save-popover`、`-save-trigger`、`-save-name`、`-save-cancel`、`-save-confirm`；
- `-chips`、`-logic` 及其 `-logic-text`，每条规则 `-rule-<id>` 含 `-rule-<id>-field-box` / `-field`、`-operator` / `-operator-text`、`-value` / `-value-text`、`-remove`，以及 `-rule-<id>-edit` 含 `-edit-body`、`-edit-options`、`-edit-option-<value>`、`-edit-min`、`-edit-max`、`-edit-input`、`-edit-apply`；
- `-add-filter`、`-add-popover`、`-add-body`、`-add-field-<fieldId>`、`-add-op-<op>`、`-add-empty`、`-add-from`、`-add-to`、`-add-range`、`-add-options`、`-add-option-<value>`、`-add-apply`、`-add-input`、`-add-submit`；
- `-clear`。

## Look 导出与纯函数

`packages/tone/src/looks/filter-bar.ts`：

- 类型：`ToneFilterOperator`、`ToneFilterFieldType`、`ToneFilterFieldOption`、`ToneFilterFieldDef`、`ToneFilterRule`、`ToneSavedView`、`ToneFilterLogic`、`ToneFilterBarLabels`、`FilterBarLookOptions`、`FilterBarLook`。
- 常量：`FILTER_BAR_*`（见上）。
- 函数：`filterOperatorLabel`、`encodeFilterMulti`、`decodeFilterMulti`、`encodeFilterBetween`、`decodeFilterBetween`、`getDefaultOperatorsForField`、`nextFilterOperator`、`filterRuleDisplayValue`、`filterInputKeyboardType`、`resolveFilterLabels`、`filterBarLook(options)`。
- Look 成员：响应式 `labels`、`rootStyle`，视图条样式（`viewsScrollStyle`、`viewsRowStyle`、`viewsLabelStyle`、`saveButtonStyle`、`deleteButtonStyle`、`savePopoverStyle`、`saveBodyStyle`、`saveTitleStyle`、`saveActionsStyle`），芯片行（`chipsRowStyle`、`logicButtonStyle`、`logicHoverStyle`、`logicTextStyle(hovered)`、`focusStyle`、`touchHitSlop`），芯片段（`chipStyle`、`chipFieldStyle`、`chipFieldTextStyle`、`chipOperatorStyle`、`chipOperatorHoverStyle`、`chipOperatorTextStyle(hovered)`、`chipValueStyle`、`chipValueHoverStyle`、`chipValueTextStyle`、`chipDotStyle(color)`、`chipRemoveStyle`、`chipRemoveHoverStyle`、`chipRemoveIconTint(hovered)`），弹层主体（`addPopoverStyle`、`addBodyStyle`、`sectionStyle`、`sectionTitleStyle`、`optionWrapStyle`、`optionChipStyle(active)`、`optionChipHoverStyle(active)`、`optionChipTextStyle(active, hovered)`、`optionListStyle`、`optionListContentStyle`、`optionRowStyle`、`optionRowHoverStyle`、`optionRowLeadingStyle`、`optionRowTextStyle`、`optionCheckTint`、`inputRowStyle`、`inputFlexStyle`、`betweenStackStyle`、`betweenGridStyle`、`gridCellStyle`、`editPopoverStyle`、`editBodyStyle`、`editListStyle(multi)`、`editBetweenStackStyle`）。
- `packages/tone/src/ui/filter-bar.tsx` 额外导出 `ToneFilterBar`、`ToneFilterBarProps`，别名 `FilterBar` / `FilterBarProps` 与默认导出，并重新导出上述常量、函数与类型。

## 验证

- 组件测试 `tests/components/filter-bar.test.tsx`（7 个 NSH 测试）：基础（常量、多选 / 区间编解码含 JSON 转义、按字段类型的默认运算符、运算符循环、运算符文案、展示值、键盘提示、中英文案、look 样式——根、芯片、字段、取值上限与省略、移除规则、等宽逻辑、弹层、选项列表 / 芯片 / 行、圆点）；芯片 / 运算符循环 / 逻辑切换 / 移除 / 清空 / 视图条（group 角色与名称、布局、28pt subtle 逻辑切换与 6pt 到 ink 的等宽文本、芯片边框与圆角、字段 / 运算符 / 取值文案与圆点、三枚芯片同一行、视图标签与含计数的分段项、视图条位于芯片之上间距 10pt、AND ↔ OR 日志、运算符循环 `is → is not → in → is_empty → is` 且 `is_empty` 隐藏取值、`…` 回显、移除规则、清空全部隐藏逻辑 / 清空 / 保存）；已保存视图（选择 Open 与 P0 加载规则并勾选分段、当前视图出现 `删除视图 <label>` 删除按钮、删除当前视图清空选择但保留规则并从视图条移除、`全部` 清空规则、非受控条本地保存且名称为空时确认禁用、本地视图追加并选中带计数、非受控条添加弹层按选项提交规则并使用确定性 `f-2-1` id）；深色 token（surface 芯片、subtle 字段、文字、添加弹层纸面）；添加弹层（字段 / 运算符芯片与 pressed 状态、激活与空闲芯片填充、292pt 纸面、选项行、切换字段重置、`in` 多选列表与 `Apply (N)`、区间与禁用应用、文本提交、`is_empty` 添加为空规则、Escape 关闭）；行内编辑（单选按压关闭、`in` 多选切换与 `+1` 溢出、区间预填与清空、文本应用 / Enter、Escape）；中文语言（视图 / 状态 / 等于 / 介于 / 且 AND / 或 OR / 已保存视图 / 全部 / 添加筛选 / 清空筛选 / 保存当前视图 / 移除筛选条件、添加弹层区标题与运算符芯片、`添加 (N)`、`应用区间`）。
- 截图：`docs/screenshots/filter-bar/light.png`、`dark.png`（800×460）。
- 演示：`gallery/src/demos/filter-bar.tsx`（"发布看板筛选"：状态 / 优先级 / 标题 / 分数 / 标签字段，`Open` / `P0` 已保存视图加实时保存与删除，芯片运算符循环与行内编辑，且 / 或切换，添加弹层，语言切换，查询快照与状态 / 最近操作行；前缀 `demo-flt-`），卡片位于 `gallery/App.tsx`；`gallery/App.test.tsx` 中三条聚焦测试（视图 / 芯片 / 运算符循环 / 添加弹层 / 逻辑；保存 / 删除 / 中文；深色 token）；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×41900）。
- 文档：`docs-site/src/content/api/filter-bar.{zh,en}.md`。
