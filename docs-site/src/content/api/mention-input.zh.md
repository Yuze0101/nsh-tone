---
title: 提及输入框
description: ToneMentionInput —— 基于 NSH `nsh/base` Input 与 `Overlay` 的 Tone 光标锚定提及/自动补全输入框（C 类：Input + Popover）：检测光标前的 `@`、`#`、`/` 或自定义触发符（需位于词边界），按 label / value / description / keywords 过滤静态候选池或调用动态 `getItems(trigger, query)`，并在输入光标的 `onCaretMove` 页面坐标处弹出浮动玻璃候选卡（272pt 宽、lg 圆角、34pt 头部、列表最高 224pt / 最低 88pt、触控选项行至少 44pt）。指针按压或上下方向键 + Enter/Tab 替换当前 token，恢复光标并上报选择结果；Escape / 外部按压关闭；IME 组合输入期间关闭并暂停检测；单行 Enter 提交，多行 Enter 换行、Cmd/Ctrl+Enter 提交；接入 ToneForm/Field 上下文并通过 ToneCollapse 展示 danger-ink 行内错误。
order: 106
group: core
---

# 提及输入框

`ToneMentionInput` 是 Tone 的**光标锚定提及/自动补全输入框**：在光标前的词边界输入 `@`、`#`、`/`（或自定义触发符）后，在光标位置弹出浮动玻璃候选列表。候选项来自静态 `items` 池（按触发符以及 label、value、description、keywords 过滤），或由动态 `getItems(trigger, query)` 返回；选中后替换当前 `trigger + query` 片段，在插入文本后恢复光标，并上报 `ToneMentionSelection`。组件接入 Tone 的 Field/Fieldset/Form 上下文，行内错误通过 `ToneCollapse` 呈现。

NSH 没有 DOM portal 或隐藏镜像测量。输入框是 `nsh/base` `Input`（`role="combobox"`），弹层是 NSH `Overlay`，直接锚定到输入光标由 `onCaretMove` 上报的 `pageBounds`；弹层动效使用 `createMotion()` 通道与 `Easing.bezier`（C 类：Input + Popover）。

## 布局与几何

| 元素 | 取值 |
|---|---|
| 输入字号 | 触控指针（`axis.pointer`）16pt，否则 `sm` 13 / `md` 14 / `lg` 15 |
| 单行输入高度 | `sm` 32 / `md` 36 / `lg` 42（来自 `inputLook`） |
| 多行输入 | `rows`（默认 3）→ 最小高度 `ceil(rows × 字号 × 1.45 + 16)`，上下内边距 8pt，左右 12 / 14pt，原生自适应增高 |
| 输入框圆角/边缘 | `md` 10pt 圆角，内凹 `tone-input` 槽 + `inputTrough`，聚焦环 `tone-control-accent` |
| 弹层宽度 | `min(272, max(0, viewportWidth − 16))`；拿不到视口宽度时为 272 |
| 弹层 | `glassSurfaceLook("floating")`，1pt 边框，`lg` 16pt 圆角，裁剪（`overflow: hidden`） |
| 弹层定位 | 锚定光标边界，`placement="bottom"`、`align="start"`，偏移 6pt，边距 8pt；另一侧有空间时 NSH `Overlay` 自动翻转 |
| 弹层头部 | 最小高度 34pt，内边距 10 / 6pt，底部 1pt `tone-border-subtle` 细线 |
| 列表 | `maxHeight = resolveMentionPopupListHeight(availableHeight)`：取 88..224pt 减去 34pt 头部；内边距 4pt，行间距 2pt；不显示滚动条 |
| 选项行 | 内边距 8 / 6pt，`md` 圆角，间距 8pt；触控指针（`axis.pointer`）最小高度 44pt |
| 错误行 | 顶部间距 4pt，12pt 告警图标，13pt medium danger-ink 文本 |

## 触发检测与候选

- **触发检测**（`detectMentionTriggerMatch`）：从光标位置（钳制在文本范围内）向前扫描到空白字符（`" "`、`"\n"`、`"\r"`、`"\t"`）。遇到已配置的触发符时，其前一个字符必须不存在或属于边界字符：`" "`、`"\n"`、`"\r"`、`"\t"`、`(`、`[`、`{`、`（`、`，`、`、`、`。`、`；`、`：`、`「`、`『`。非法边界会终止扫描并返回 `null`。匹配结构为 `{ trigger, query: text.slice(triggerIndex + 1, caret), start: triggerIndex, end: caret }`。
- **静态候选池**（`items`，默认 `[]`）：行的 `trigger` 缺省或等于当前触发符；将查询去空白并忽略大小写后匹配 `label`、`value`、`description` 或任一 `keywords` 项；结果上限为 `maxSuggestions`（默认 8）。空查询返回所有与触发符兼容的行。
- **动态提供者**（`getItems(trigger, query)`）：优先于 `items`，返回结果直接使用并按 `maxSuggestions` 截断。它在渲染/响应式求值时调用，因此应当只是对其输入参数的纯读取。
- **空态**：有触发符但无匹配时仍打开卡片，显示 `emptyLabel`（默认 `"No matches"` / `"无匹配建议"`）。
- **分组**：行的 `group` 与上一行不同时，在该组首行前渲染分组标题（13pt medium muted、上下左右 8pt 内边距前留 6pt 上间距）。
- **当前行**：初始为索引 0；每当触发符、查询或 token 起点变化时重置为 0。`ArrowDown` / `ArrowUp` 循环移动并跳过禁用行；当前行使用 `tone-hover` 填充（`tone-surface` hover token）且 `accessibilityState.selected = true`。禁用行 `opacity: 0.45`、`cursor: "not-allowed"`，向辅助技术报告 `disabled` 且拒绝按压。

## 选择、键盘与 IME 行为

- **插入**：对匹配 `m` 选中行 `item` 时，计算 `insertedText = formatInsert?.(item, m.trigger) ?? `${m.trigger}${item.value ?? item.label} ``，替换 `text.slice(m.start, m.end)`，光标置于 `m.start + insertedText.length`。随后调用 `onChange(next)`（或更新非受控值），关闭弹层，聚焦输入框，并在下一轮调用 `inputRef.setSelection(caret, caret)`。`onSelectMention` 收到 `{ item, trigger, query, insertedText, start: m.start, end: caret }`。
- **指针**：按压行即应用；悬停（`onMouseEnter`）将未禁用行设为当前行。弹层外按压通过 `Overlay` 的 `onPressOutside` 关闭。
- **键盘（`nsh/keymap`，`when: "always"`，`forFocus: true`）**：输入框聚焦且卡片打开时，`Escape` 关闭卡片；列表有候选时，`ArrowDown` / `ArrowUp` 移动当前行，`Enter` / `Tab` / `Shift+Tab` 应用当前行（并消费按键，避免焦点移动）。没有候选时，`Tab` 保持正常焦点切换。
- **提交**：单行（`multiline={false}`）使用 `submitBehavior="submit"`：弹层关闭时 Enter 调用 `onSubmit(current)` 且不会失焦；弹层打开时 Enter 绑定会消费按键。多行时 Enter 插入换行（`submitBehavior="newline"`），`Cmd/Ctrl+Enter`（聚焦时 `keymap` 的 `"mod+enter"`）在弹层打开时应用当前行，否则调用 `onSubmit(current)`。
- **IME 组合输入**：`onCompositionChange` 设置组合输入守卫，关闭卡片并暂停触发检测；组合结束后基于当前文本与光标恢复检测。组合期间 Enter/Submit 不会触发。
- **禁用/只读**：两者都清除弹层、忽略变更并抑制弹层；禁用状态会同时向 Input 传入 `disabled` 与 `readonly`，使辅助技术/测试驱动无法编辑。

## 弹层动效

卡片在打开时挂载，退出动画结束后卸载；退出期间保留上次匹配，避免卡片在动画中途变空。

| 模式 | 进入 | 退出 |
|---|---|---|
| 完整 | `opacity 0, scale 0.96, translateY ±5`（位于下方时 −5，位于上方时 +5）→ `1, 1, 0`，使用 Tone snappy 弹簧 `{ stiffness: 520, damping: 38, mass: 0.9 }` | 110ms（`TONE_DURATIONS.micro`）Tone 退出曲线至 `opacity 0, scale 0.97, translateY ∓3`，随后卸载 |
| 减弱 | 透明度 120ms ease-out 0→1；无缩放/位移 | 透明度 120ms ease-out 1→0，随后卸载 |
| 即时 | 通道直接设值 | 立即卸载 |

`popRun` 计数器在退出期间重新打开时丢弃过期的退出完成回调。方向（`placement`）来自 `Overlay` 的 `onPosition`（`placement: "top" | "bottom" | "left" | "right"`，默认 bottom）。

## 无障碍与表单集成

- Input 具有 `role="combobox"` 与 `accessibilityState={{ invalid, disabled, expanded: popupOpen, hasPopup: true }}`，`expanded` 跟随弹层实时状态。列表框为 `role="listbox"`，标签为本地化的 `"Mention suggestions"` / `"提及建议列表"`；行是 `role="option"`，`accessibilityState={{ selected, disabled }}`。
- **无障碍名称**：显式 `accessibilityLabel` / `ariaLabel` / `aria-label` 优先；设置了 `aria-labelledby` 或外层 field 自带标签时，输入框名称交由该标签（`undefined`）；否则 NSH 将本地化 placeholder 作为兜底名称（Tone 保持 `aria-label` 不设）。
- **描述**：将行内错误消息、field 错误、`aria-describedby`、field 描述、`accessibilityDescription` 中非空且去重后的项以空格拼接为 `accessibilityDescription`。
- **Field / Fieldset / Form**：`ToneFieldContext` 提供 `controlId`（作为输入框原生 id）、`name`、disabled、invalid、required、错误消息与描述；`ToneFieldsetContext` 提供组禁用；`ToneFormContext` 提供 `errorFor(name)` 以及通过 `useToneFormValue(resolvedName, () => current())` 注册值。
- **错误**：`error` 接受字符串消息或 `true`；`false` 抑制继承的表单错误显示。仅当存在错误消息且 field 自身未展示错误（`!field.errorMessage()`）时展示行内错误行；它渲染在 `ToneCollapse`（`unmountOnExit`，testID `-error-collapse`）中，行为 `role="alert"`，退出期间保留最后一条消息。`hasError` 综合显式 `error`、表单错误、field invalid 与 `aria-invalid`。
- `required` / `aria-required` 为对齐而接受；NSH 输入框没有 required 无障碍状态。
- `locale` 对 `zh*` 使用中文默认文案，否则英文；未提供时回落到 NSH 当前语言。

## API —— ToneMentionInput

`ToneMentionInput`（别名 `MentionInput`，默认导出；props 类型 `ToneMentionInputProps` / `MentionInputProps`；条目/选择类型 `ToneMentionItem`、`ToneMentionSelection`、`ToneMentionTrigger`）：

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

`ToneMentionItem`：`{ id, label, value?, trigger?, description?, group?, meta?, icon?: JSX.Element | ToneIconName, avatar?: JSX.Element, keywords?, disabled? }`。`ToneMentionSelection`：`{ item, trigger, query, insertedText, start, end }`。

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

## testIDs

- `testID` —— Input 本身。
- `${testID}-wrap` —— 外层包装 View。
- `${testID}-popup` —— 带动效的玻璃卡片（位于 `Overlay` 内）。
- `${testID}-header`、`-header-glyph`、`-header-label`、`-header-hint` —— 卡片头部、触发字符、查询/标题以及 `"↑↓ · ↵"` 提示。
- `${testID}-listbox` —— 可滚动 `role="listbox"`；`-empty` 空态。
- `${testID}-option-${safeId(item.id)}` —— 选项行；后缀 `-label`、`-desc`、`-meta`、`-icon`、`-avatar`。
- `${testID}-group-${index}` —— 分组标题（该组首行在列表中的索引）。
- `${testID}-error-collapse` —— ToneCollapse 根；`${testID}-error` alert 行；`${testID}-error-text` 错误文本。

## look 导出与纯函数

`packages/tone/src/looks/mention-input.ts` 导出：

- 类型 `ToneMentionTrigger`、`MentionFilterItem`（供辅助函数使用的结构化条目切片）、`MentionActiveMatch`、`MentionInputLookOptions`；重新导出 `ToneFieldSize`。
- 常量：`MENTION_INPUT_TRIGGERS`（`["@", "#", "/"]`）、`MENTION_INPUT_DEFAULT_ROWS`（3）、`MENTION_INPUT_MAX_SUGGESTIONS`（8）、`MENTION_INPUT_POPUP_WIDTH`（272）、`MENTION_INPUT_POPUP_VIEWPORT_GAP`（16）、`MENTION_INPUT_POPUP_OFFSET`（6）、`MENTION_INPUT_POPUP_MARGIN`（8）、`MENTION_INPUT_POPUP_MAX_LIST_HEIGHT`（224）、`MENTION_INPUT_POPUP_MIN_LIST_HEIGHT`（88）、`MENTION_INPUT_POPUP_HEADER_HEIGHT`（34）、`MENTION_INPUT_POPUP_ENTER_SCALE`（0.96）、`MENTION_INPUT_POPUP_EXIT_SCALE`（0.97）、`MENTION_INPUT_POPUP_TRAVEL`（5）、`MENTION_INPUT_POPUP_EXIT_TRAVEL`（3）、`MENTION_INPUT_POPUP_EXIT_MS`（110）、`MENTION_INPUT_POPUP_REDUCED_MS`（120）、`MENTION_INPUT_POPUP_SPRING`（`{ stiffness: 520, damping: 38, mass: 0.9 }`）、`MENTION_INPUT_OPTION_MIN_HEIGHT_TOUCH`（44）。
- 纯函数：`isMentionBoundary(prev)`；`detectMentionTriggerMatch(text, caret, triggers)`；`filterMentionItems(items, trigger, query, maxSuggestions?)`；`capMentionItems(items, maxSuggestions?)`；`formatMentionInsertText(item, trigger, formatInsert?)`；`nextMentionCaret(prev, next, oldCaret)`；`applyMentionText(text, match, insertedText)` → `{ value, caret }`；`nextMentionActiveIndex(currentIndex, items, delta)`；`safeMentionActiveIndex(currentIndex, length)`；`resolveMentionEmptyLabel(locale?, emptyLabel?)`；`resolveMentionPlaceholder(locale?, placeholder?)`；`resolveMentionHeaderLabel(query, locale?)`；`resolveMentionListboxLabel(locale?)`；`resolveMentionPopupListHeight(availableHeight)`；`resolveMentionPopupWidth(viewportWidth)`；`mentionInputErrorTextStyle()`。
- `mentionInputLook(options?)` 返回 `{ axis, wrapperStyle, inputStyle, hoverStyle, focusStyle, disabledStyle, iconTint, popupStyle(width), headerStyle, headerLeftStyle, triggerGlyphStyle, headerLabelStyle, headerHintStyle, listScrollStyle(maxHeight), listContentStyle, emptyWrapStyle, emptyTextStyle, groupHeaderStyle, optionStyle(highlighted, disabled), optionLeftStyle, optionIconStyle, optionAvatarStyle, optionBodyStyle, optionLabelStyle, optionDescriptionStyle, optionMetaStyle, errorRowStyle, errorTextStyle, errorIconTint, popupMotion, exitEasingPoints, outEasingPoints }`。

## 实测

- 组件测试 `tests/components/mention-input.test.tsx` 5/5（入口 `tests/components/entries/mention-input.tsx`，1000×1100，`platform: "linux"`）：
  - 纯辅助/常量：边界集合；起始/空格后/中文标点/换行/非法边界下的触发检测、最近触发符与光标钳制；按触发符/label/value/description/关键词/上限过滤静态候选；动态截断；默认/自定义插入格式；编辑中的光标跟踪；应用/替换并钳制；当前索引循环/跳过禁用/全部禁用/空列表；弹层高度 88..224 与宽度 272/234/84；中英文标签与占位文案。
  - 渲染/状态：受控/非受控值；520pt 多行与 320pt 单行 32pt 布局；浅色输入槽 token；combobox 名称/展开状态；invalid field 边框 + 行内告警 `Name is required`、required 错误描述；disabled/readOnly 无障碍；zh placeholder 作为兜底无障碍名称；表单错误行内 `Fix mentions` 与 invalid 描述。
  - 指针/分组/弹层：卡片宽 272pt，含头部触发字符/标签/提示、`People` 与 `General` 分组标题、选项 icon/avatar/描述/meta；禁用选项按压被拒且列表保持打开；按压选中 `u1`（`hello @Lin Zhixia `，selection `@u1||@Lin Zhixia |6|18`）；空查询显示 `No matches` 且 Escape 关闭；查询 `li` 过滤；外部按压关闭且外部按钮仍触发；`#` 仅显示 Topics 与通配行并插入 `#edge-wal `。
  - 键盘/表单：ArrowDown 跳过禁用行到通配行，上下循环，Enter 选中 `Zhou Mingyuan`；`/` 下 Tab 选中 `deploy`；单行 Enter 提交 `draft`，弹层打开时 Enter 改为选中，再次 Enter 提交插入后的文本；多行 Cmd/Ctrl+Enter 在弹层打开时选中、关闭时提交；动态提供者返回 `result-%`，按压插入；自定义触发符 `!` 配合 `formatInsert` 插入 `[Boost] `；表单注册提交 `form:hi @Lin Zhixia `；readOnly 与 disabled 下键入不改变值。
  - IME/减弱动效/暗色：组合输入开始关闭弹层并暂停检测；组合结束在既有 `@` token 上恢复；键入 `li` 过滤到 `Lin Zhixia` 并选中；减弱动效下卡片打开/关闭；暗色输入使用 `#121213`/`#6d6d73` token，弹层使用浮动玻璃表面、16pt 圆角与 272pt 宽度。
- 截图：`gallery/src/shots/mention-input.tsx` 760×434（Web 裁剪 712×382，内容底部 409，固定高度 434；light/dark 通过 shot 测试键入 `@` 捕获，展示带人员行的光标锚定弹层；两张均已检查）。`gallery/src/demos/mention-input.tsx` 交互式输入器（清空按钮、受控值、选择/提交状态行）作为 Arc Slider 之后的新卡片加入；与 Arc Slider 共享一行，因此画廊高度不变（headless 20136 / Web 19273；页脚 y headless 20089 / Web 19231），画廊 light/dark 截图已重拍并检查底部。
- 门禁：look-guard 3/3；`node scripts/tone.mjs audit` 0 违规；strict 门禁 PASS（117/222）。

## 与 Tone 的差异

- **字段与弹层机制**：Tone 使用原生 `<textarea>` / `<input>` + DOM 镜像测量（`measureMentionCaretCoords`）与 `TonePortal` 固定定位；NSH 使用 `nsh/base` `Input` 的 `onCaretMove` 页面坐标与锚定光标的 `Overlay`，借用 NSH 的 placement/翻转/边距引擎，而非手写窗口计算与视口钳制。弹层未包裹 `useModalStack`/`zIndex`，由 NSH 的 overlay 层及其 Escape/外部按压契约取代。
- **动效**：Tone 将卡片挂载在 `AnimatePresence` 中，使用 `motion/react` snappy 弹簧进入、110ms 退出；NSH 用 `createMotion()` 的 opacity/scale/translateY 通道实现 Tone snappy 弹簧（`520/38/0.9`）、110ms 退出（减弱动效 120ms 淡出、即时模式直接切换），并用运行计数器取消过期退出。弹层挂载期间位于 `Overlay` 内，退出完成后卸载。
- **键盘与焦点**：Tone 在输入/DOM 上处理 keydown；NSH 在输入框聚焦且弹层打开时通过 `nsh/keymap` 绑定 `escape`、`down`、`up`、`enter`、`tab`、`shift+tab`、`mod+enter`（`when: "always"`、`forFocus: true`）。方向/Enter/Tab 仅在存在候选时绑定；提示内容与选中语义与 Tone 一致。
- **无子集自动滚动**：NSH 未对当前选项调用 `scrollIntoView`，因此键盘移动到可视列表区域之外时列表不会自动滚动（鼠标/触控滚动仍可用）。
- **触发字符**：内置 `@`、`#`、`/` 渲染为 12pt semibold 文本字符，而非 Lucide `AtSign`/`Hash`/`Slash` 图标（自定义触发符与 Tone 一样用文本）；头部标签/提示排版与颜色对齐。
- **IME**：NSH 监听 `onCompositionChange`；组合开始即关闭卡片并暂停检测，结束时基于当前文本与光标重新求值。Tone 的 `composingRef` 在组合期间阻断求值，但保留已有 match 状态。
- **无障碍**：`role="combobox"` 将 `aria-haspopup`/`aria-expanded` 映射为 `accessibilityState.hasPopup`/`expanded`；没有 DOM id 引用（`aria-controls`、`aria-activedescendant`），`required`/`aria-required` 无 NSH 状态槽位。输入框暴露 `accessibilityState.invalid`、`disabled`，列表框/选项具备 role 与选中状态。
- **触感与音效**：Tone 在插入时调用 `triggerToneHaptic("selection")` 与 `triggerToneSound("tick")`；NSH 没有触感/音效引擎，插入保持静音。
- **ref 与 DOM 属性**：Tone 将 ref 转发给输入框并透传 `data-*`/ARIA 属性；NSH 此处没有 forwardRef 等价物，不支持 `data-*`，改以 `class`/`style`/`wrapperStyle`/`inputStyle`、`testID` 后缀以及条目 `icon` 的 `ToneIconName` 字符串作为 NSH 增补。
- **图标类型**：条目 `icon` 与 Tone 一样接受 JSX，额外接受 `ToneIconName` 字符串并渲染为 14pt、muted 色调的 `ToneIcon`；`avatar` 为 JSX。
- **行内错误**：使用 `ToneCollapse`（`unmountOnExit`）而非 React presence 渲染；alert 行在退出期间保留最后一条消息。
