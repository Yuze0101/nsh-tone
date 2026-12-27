---
title: Cascader 级联选择器
description: "ToneCascader — Tone UI 的 Finder 风格多列细线级联选择器，基于 NSH `View`、`Text`、`Scroll`、`nsh/base` `Popover` 与 `ToneSheet`（B 类组合件，目录名 \"Cascader\" 级联选择器，registry item `form`）：内凹 combobox 触发器（按 `separator` 拼接的完整路径或末级标签、浅色占位符、内联清除按钮、旋转箭头）打开桌面弹层——可横向滚动的 `role=listbox` 列行，列间以 1pt `tone-border-subtle` 细线分隔，列最小宽 164pt、最高 240pt，14pt 说明行带激活选中底色与中等字重、悬停底色、禁用 45% 透明度、右侧 13pt 箭头或提交叶子的墨色对勾——或在窄窗口（低于 768pt，或 `forceMobileSheet` 且 `mobileSheet` 开启）打开底部 `ToneSheet`，含 44pt 返回按钮、44pt `全部` / 面包屑按钮与 44pt 行高下钻列表；支持点击或悬停展开、`changeOnSelect` 提交中间级、受控 / 非受控值与打开状态、键盘列导航、中英文案与 ToneField / ToneForm 集成。"
order: 164
group: form
---

# Cascader 级联选择器

`ToneCascader` 是 Tone 的 **Finder 多列级联选择器**（目录名 "Cascader" 级联选择器，导出 `ToneCascader`，registry item `form`，源模块 `form`）：内凹字段触发器在指针桌面打开细线分隔的多列面板，在窄窗口 / 触控屏打开带渐进下钻面包屑的底部抽屉。`looks/cascader.ts` 提供常量、路径辅助函数（`resolveCascaderPathOptions`、`buildCascaderColumns`、`resolveCascaderMobileLevel`）、键盘目标辅助函数、本地化文案与 `cascaderLook`；`ui/cascader.tsx` 以信号组合 `View`、`Text`、`Scroll`、基础 `Popover`、`ToneSheet` 与 `ToneTransitionPanel`。二者均从 `nsh-tone`（及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 根节点（`testID`） | `View`（`flexDirection: "column"`、6pt 间距、`minWidth: 0`；`wrapperStyle` 最后合并）：可选可见 `-label`（13pt/500 墨色，必填时追加 ` *`；在 `ToneField` 内隐藏）、触发器、随后是 `-error` 警告行（`role="alert"`，6pt 间距，12pt `circle-alert` 为 `tone-danger-ink`，12pt/400 危险墨色）或 `-description` 说明行（12pt 弱化色；在 `ToneField` 内隐藏） |
| 触发器（`-trigger`） | 内凹字段（`role="combobox"`，可聚焦）：高度 sm 32 / md 36 / lg 42，横向，8pt 间距，`paddingHorizontal` 为 12（sm）/ 14，`radii.md` 连续圆角，1pt 描边（`tone-border-control-soft`；打开时为 `tone-control-accent` + `inputFocusRing`；无效时为 `tone-danger` + `dangerFocusRing`），填充 `tone-bg-input`（禁用时 `tone-bg-disabled`），`inputTrough` 阴影，空闲 `hoverStyle` 为 `tone-border-hover`。`accessibilityState` 为 `{ expanded, disabled, invalid, hasPopup }`，`accessibilityValue.text` 为显示文案；ArrowDown / ArrowUp 打开（抽屉触发器的 `onPress` 也可切换） |
| 触发器内容 | `-value` 文本位于弹性行内（截断，按尺寸 13 / 14 / 15pt，已提交路径为 `tone-ink`，占位符为 `tone-ink-faint`，禁用为 `tone-ink-disabled`）。右侧行（4pt 间距）：清除按钮 `-clear`（指针 16×16pt / 触控 24×24pt，`radii.sm`，11pt `x` 为 `tone-ink-faint`，悬停底色 `tone-bg-hover`；无障碍名 `Clear selection` / `清除选择`；`clearable`（默认 true）且已提交路径且未禁用时显示）与 `-chevron`（14pt 弱化色 `chevron-down`，打开时 160ms 内旋转 180°） |
| 桌面弹层 | 基础 `Popover`（`placement="bottom"`、`align="start"`、偏移 6pt、边距 8pt、弹层 0.96 缩放入退场）：填充 `tone-bg-popover`，1pt `tone-border`，`radii.lg` 连续圆角，`shadowPopover`，裁切，`maxWidth = max(160, 窗口宽 − 16)`。主体 `-panel` 内为横向 `Scroll`（`-columns-scroll`，宽度受 maxWidth 限制，`scrollbar={false}`），行内容为 `flexDirection: "row"`、`alignItems: "stretch"` |
| 桌面列（`-col-<i>`） | `Scroll`，`role="listbox"`，名称 `Level N options` / `第 N 级选项`，`scrollbar={false}`、`bounces={false}`、`minWidth: 164`、`maxHeight: 240`、4pt 内边距、2pt 行间距（`flexDirection: "column"`）；从第二列起带 1pt `tone-border-subtle` 的 `borderStartWidth` 分隔线 |
| 桌面选项（`-col-<i>-opt-<value>`） | `role="option"`，漫游 `focusable`（每列一个 Tab 停靠点：聚焦单元 → 激活段 → 首个可用项），占满整行，两端对齐，8pt 间距，10×6pt 内边距，`radii.md` 连续圆角，14pt 说明文字（`numberOfLines: 1`）。激活：`tone-bg-selected` 底色 + 500 墨色；空闲：400 `tone-ink-secondary`；悬停（空闲且可用）：`tone-bg-hover` 底色 + 墨色；禁用：0.45 透明度。右侧 13pt 槽位：分支显示浅色 `chevron-right` `-col-<i>-chevron-<value>`，已提交叶子显示墨色 `check` `-col-<i>-check-<value>`。左侧图标：内置 Tone 图标名（14pt 弱化色）或自定义元素，0.75 透明度 |
| 空列（`-col-<i>-empty`） | 横向 8pt / 纵向 20pt 内边距，居中 13pt `tone-ink-muted` 文案（`emptyLabel`） |
| 移动抽屉（`-sheet`） | `ToneSheet`（`side="bottom"`，标题为 `mobileTitle` 或占位符，关闭按钮，`-sheet-content` / `-sheet-title` / `-sheet-close`）：主体 `-sheet-body`（10pt 间距）。面包屑行 `-crumbs`（横向，6pt 间距，1pt `tone-border-subtle` 下边线，底部 8pt 内边距）：44×44pt 返回按钮 `-back`（`role="button"`，名称 `Back` / `返回上一级`，`radii.sm`，1pt `tone-border-control`，`surface` 填充，13pt 墨色 `arrow-left`，悬停 `tone-bg-hover`；下钻超过根级时显示）、横向 `Scroll` `-crumbs-scroll` 内含 `All` / `全部` `-crumb-all`（最小高 44pt，8×2pt 内边距，`radii.sm`，根级时 `accessibilityState.pressed`，根级 13pt/500 墨色否则弱化色，弱化时悬停底色）以及各面包屑 `-crumb-<value>`（最小高 44pt，8×2pt 内边距，13pt/500 墨色），之间以 11pt 浅色 `chevron-right` 分隔 |
| 移动列表（`-sheet-listbox`） | `Scroll`，`role="listbox"`，名称为抽屉标题，`accessibilityActiveDescendant` 指向激活选项，可聚焦，`scrollbar={false}`、`bounces={false}`，`maxHeight = clamp(220, 0.46 × 窗口高, 480)`，`radii.md` 连续圆角，2pt 行间距；外包按面包屑路径作 key 的 `ToneTransitionPanel`（`-sheet-panel`），使下钻 / 返回有方向滑动 |
| 移动选项（`-sheet-opt-<value>`） | `role="option"`，占满整行，`minHeight: 44`，两端对齐，10pt 间距，12×8pt 内边距，`radii.md` 连续圆角，15pt 文字（`numberOfLines: 1`），右侧 15pt 槽位：分支显示浅色 `chevron-right` `-sheet-chevron-<value>`，已选叶子显示墨色 `check` `-sheet-check-<value>`。已选：`tone-bg-selected` 底色 + 600 墨色；高亮（当前激活索引且可用）：悬停底色；空闲：400 墨色；禁用：0.45 透明度。空态 `-sheet-empty`：纵向 24pt 内边距，居中 13pt 弱化色 `emptyLabel` |

## 逻辑与行为

- **常量**：`CASCADER_MOBILE_BREAKPOINT = 768`、`CASCADER_COLUMN_MIN_WIDTH = 164`、`CASCADER_COLUMN_MAX_HEIGHT = 240`、`CASCADER_DESKTOP_ICON_SIZE = 13`、`CASCADER_MOBILE_ICON_SIZE = 15`、`CASCADER_SHEET_MAX_HEIGHT_FRACTION = 0.46`。
- **值模型**：`committedPath` 为受控 `value` 数组或内部路径（`defaultValue`，默认 `[]`）。`resolveCascaderPathOptions(options, path)` 沿路径返回匹配的选项对象（遇缺口停止）。`emitPath` 解析选项，非受控时更新内部路径，并调用 `onChange(path, selectedOptions)` 与 `onValueChange`。触发器显示按 `separator`（默认 `" / "`）拼接的标签（`showFullPath` 默认 true），否则仅显示末级标签；空路径以浅色显示 `placeholder`（默认 `Select...` / `请选择级联项...`）。
- **列构建**：`buildCascaderColumns(options, activePath)` 以根选项起始，只要激活段有子项就推入其子列。关闭时激活路径等于已提交路径；打开时把激活路径重置为已提交路径（显示已提交径路的列）并把下钻方向重置为正向。点击 / 按下选项把激活路径裁为 `[...activePath.slice(0, colIdx), value]`。叶子提交并关闭（焦点返回触发器）；分支只展开下一列，或在 `changeOnSelect` 时同时提交且面板保持打开。`expandTrigger="hover"` 在 `onMouseEnter` 展开分支而不提交；点击仍有效。内联 `-clear` 清除会把激活路径重置为根并发出 `[]`，不打开也不关闭面板。
- **移动下钻**：`resolveCascaderMobileLevel(options, activePath)` 返回当前列出的层级：无路径 → 根选项（`depth` 0，无面包屑）；路径最末项有子项 → 其子项（`depth = trail.length`，面包屑为完整路径）；最末项为叶子 → 父级选项（`depth = trail.length − 1`，面包屑为截至 `depth` 的路径），使同级仍可选。`Back` 把激活路径设为 `activePath.slice(0, depth − 1)`（方向 −1）；`All` 清空激活路径；面包屑 `i` 裁为 `activePath.slice(0, i + 1)`（目标在当前层之上时为反向）。任意面包屑操作后焦点移到列表。
- **移动激活项**：抽屉打开期间，激活索引为当前层已提交的选项（无则首个可用项）；ArrowDown / ArrowUp 在可用项间循环，Home / End 跳到首尾，Enter / Space 通过同一路径处理函数选中激活项（叶子提交并关闭，分支进入其子列并把激活索引重置为首个可用子项）。
- **桌面键盘**：打开后聚焦第 0 列首个可用选项（优先已提交的首段）。ArrowDown / ArrowUp 在同一列的可用项间循环；Home / End 跳到首个 / 末尾可用项；ArrowRight 展开该选项子项（激活路径裁到该列）并聚焦下一列首个可用子项；ArrowLeft 回到上一列的父选项（或其首个可用项）；Enter / Space 与键盘激活（`clickCount === 0`）选中该选项，若是分支则把焦点移入首个可用子项。Escape、外部按下、Android 返回（`cancel`）与叶子选中都会关闭弹层并把焦点还给触发器；触发器 ArrowDown / ArrowUp 可再次打开。
- **抽屉与桌面**：`shouldUseCascaderSheet({ forceMobileSheet, mobileSheet, windowWidth })` 对 `forceMobileSheet` 返回 true，`mobileSheet === false` 返回 false，否则 `windowWidth < 768` 时为 true。抽屉宽度、空态与触控尺寸随窗口高 / 宽响应。
- **抽屉尺寸**：列表 `maxHeight = max(220, min(480, round(窗口高 × 0.46)))`；面板宽度最多为 `窗口宽 − 16`。
- **表单上下文**：在 `ToneField` / `ToneFieldset` / `ToneForm` 内，选择器把 `committedPath.join("/")` 以 `name`（或字段名）注册到表单，继承 `disabled`、`required`、control id 与错误 / 描述；`error={false}` 抑制继承的表单错误；显式 `error` 字符串在 `ToneField` 不渲染时显示行内 `-error` 警告行。`invalid`、`aria-invalid` 与表单错误添加危险描边与光环。

## 无障碍

- 触发器为 `role="combobox"`，名称取 `accessibilityLabel` / `aria-label` / `label`，带 `accessibilityState { expanded, disabled, invalid, hasPopup }`、`accessibilityValue.text`（显示文案或 `""`）、`accessibilityHint` 与 `accessibilityDescription`（解析后的错误、描述、字段描述或 `aria-describedby`）。
- 每个桌面列为 `role="listbox"`，名称 `Level N options` / `第 N 级选项`；选项为 `role="option"`，`accessibilityLabel` 为其标签，`accessibilityState { selected, disabled, expanded? }`（分支暴露 `expanded`），漫游焦点（每列一个 Tab 停靠点）与上述键盘导航。分支箭头与叶子对勾仅为装饰。
- 移动列表为可聚焦的 `role="listbox"`，名称取抽屉标题，`accessibilityActiveDescendant` 追踪激活选项；选项为 `role="option"`（非 Tab 停靠点），带 `accessibilityState { selected, disabled }`。面包屑为 `role="button"`，使用本地化名称（`Back` / `返回上一级`、`All` / `全部`、各面包屑标签）。
- 行内错误行为 `role="alert"`，`accessibilityLabel` 为消息；抽屉对话框由标题命名，可用 Escape / 返回关闭。

## API — `ToneCascader`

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

### testID 后缀

- 触发器：`-trigger`、`-value`、`-clear`、`-chevron`、`-label`、`-error`、`-description`；
- 桌面：`-panel`（弹层主体）、`-columns-scroll`、`-col-<i>`（列表 `Scroll`）、`-col-<i>-empty`、`-col-<i>-opt-<value>`、`-col-<i>-chevron-<value>`、`-col-<i>-check-<value>`；
- 抽屉：`-sheet`、`-sheet-content`、`-sheet-title`、`-sheet-close`、`-sheet-body`、`-crumbs`、`-back`、`-crumbs-scroll`、`-crumb-all`、`-crumb-<value>`、`-sheet-panel`、`-sheet-listbox`、`-sheet-empty`、`-sheet-opt-<value>`、`-sheet-chevron-<value>`、`-sheet-check-<value>`。

`<value>` 为选项值中 `[a-zA-Z0-9_-]` 以外的字符替换为 `_` 后的结果。

## Look 导出与纯函数

`packages/tone/src/looks/cascader.ts`：

- 类型：`ToneCascaderSize`、`ToneCascaderExpandTrigger`、`CascaderOptionShape`、`CascaderLookOptions`、`ToneCascaderLabels`。
- 常量：`CASCADER_*`（见上）。
- 函数：`resolveCascaderLabels(locale?)`、`shouldUseCascaderSheet(options)`、`resolveCascaderPathOptions(options, path)`、`buildCascaderColumns(options, activePath)`、`resolveCascaderMobileLevel(options, activePath)`、`cascaderOptionIndex(options, value)`、`firstEnabledCascaderValue(options)`、`resolveCascaderColumnTarget(options, currentValue, key)`、`resolveCascaderColumnTabStop(options, focusedValue, activeValue)`、`cascaderLook(options)`。
- Look 成员：`axis`、`rootStyle`、`triggerHeight`、`triggerStyle`、`triggerHoverStyle`、`triggerFocusStyle`、`triggerValueStyle`、`valueTextStyle(placeholder)`、`trailingStyle`、`clearButtonStyle`、`clearHoverStyle`、`clearFocusVisibleStyle`、`clearHitSlop`、`triggerChevronStyle(open)`、`popupStyle(maxWidth)`、`popupBodyStyle`、`columnsScrollStyle(maxWidth)`、`columnsRowStyle`、`columnStyle(first)`、`columnContentStyle`、`optionStyle(active, disabledRow, hovered)`、`optionFocusVisibleStyle`、`optionMainStyle`、`optionLabelStyle(active, hovered, disabledRow)`、`iconWrapStyle`、`optionTrailingStyle`、`emptyStyle`、`emptyTextStyle`、`sheetBodyStyle`、`breadcrumbRowStyle`、`breadcrumbScrollStyle`、`breadcrumbContentStyle`、`backButtonStyle`、`backButtonHoverStyle`、`backButtonFocusVisibleStyle`、`crumbButtonStyle(active)`、`crumbButtonHoverStyle`、`crumbButtonFocusVisibleStyle`、`crumbTextStyle(active)`、`crumbSepStyle`、`sheetListboxStyle(maxHeight)`、`sheetOptionStyle(selected, highlighted, disabledRow)`、`sheetOptionFocusVisibleStyle`、`sheetOptionMainStyle`、`sheetOptionLabelStyle(selected, highlighted)`、`sheetEmptyStyle`、`errorRowStyle`。
- `packages/tone/src/ui/cascader.tsx` 另导出 `ToneCascader`、`ToneCascaderOption`、`ToneCascaderProps`，别名 `Cascader` / `CascaderOption` / `CascaderProps` 与默认导出，并再导出上述常量、辅助函数与类型。

## 验证

- 组件测试 `tests/components/cascader.test.tsx`（6 个 NSH 测试）：基础（常量、路径遍历、列构建、移动层级、排序 / 键盘目标 / Tab 停靠点、抽屉判定、中英文案、桌面与抽屉 look 样式）；浅色渲染（触发器、标签 / 描述 / 错误框、尺寸、禁用、空态、中文值、ToneForm 错误与值注册）；桌面弹层（面板与三列几何：164pt 列宽与 1pt 分隔线、列表与选项语义、激活 / 空闲 / 悬停 / 禁用样式、分支箭头与叶子对勾、点击分支再点叶子提交关闭并还原焦点、ArrowDown 重开、清除不关闭）；桌面键盘、`changeOnSelect`、悬停展开与受控打开（方向键 / Home / End / Right / Left / Space 流程、分支提交保持打开、悬停展开不提交、`onOpenChange` 原因 `triggerPress` / `cancel` / `pressOutside` / `select`）；底部抽屉（44pt 面包屑目标、面包屑、返回 / 全部 / 面包屑下钻、叶子提交、列表键盘高亮与 Enter、空态、`mobileTitle`、窄视口回退与 `mobileSheet={false}`、加宽恢复弹层）；中文文案、深色 token（触发器、禁用、错误、打开弹层的选中 / 空闲 / 悬停 / 分隔线）与 ToneForm 集成（提交值 `apac/sin/sin-01`、继承错误被清除）。
- 截图：`docs/screenshots/cascader/light.png`、`dark.png`（800×460）；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×43250）。
- 演示：`gallery/src/demos/cascader.tsx`（"区域选择"：受控部署区域与细线多列、changeOnSelect 选择器、悬停展开选择器、强制底部抽屉、区域与打开切换、状态与最近动作行；前缀 `demo-cas-`），画廊卡片在 `gallery/App.tsx`；`gallery/App.test.tsx` 两个聚焦测试（多列 / changeOnSelect / 悬停 / 区域；深色 token 与底部抽屉面包屑）。
- 文档：`docs-site/src/content/api/cascader.{zh,en}.md`。
