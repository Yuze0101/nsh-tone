---
title: Shortcut Sheet 快捷键速查表
description: "ToneShortcutProvider / useToneShortcut / useToneShortcutRegistry / ToneShortcutSheet — Tone UI 的键盘快捷键注册表与可搜索速查表，基于 NSH `context`、`signal`、`effect`、`keymap`、`ToneDialog`、`ToneInput` 与 `ToneKbd`（B 类组合件，目录名 \"Shortcut Sheet\" 快捷键速查表，registry item `patterns`）：Provider 以 NSH keymap 注册实时绑定（单键与双键和弦、Apple 上 `mod` 为 Command 其他平台为 Control、`allowInInput`、`enabled`），另有 448pt 对话框（标题 Keyboard Shortcuts / 键盘快捷键、头部关闭按钮）内含内凹搜索框（搜索图标、清除按钮）和最高 340pt 的可滚动分组列表——13pt/600 弱化色分组标题、14pt 墨色标签、右侧 22pt `ToneKbd` 键帽（和弦以本地化 `后` / `then` 连接）、空态、最后绑定的内置 `shift+?` / `mod+/` 开关、中英文案、`isMac` 键帽与无 Provider 的独立模式。"
order: 165
group: core
---

# Shortcut Sheet 快捷键速查表

`ToneShortcutProvider`、`useToneShortcut`、`useToneShortcutRegistry` 与 `ToneShortcutSheet` 是 Tone 的 **键盘快捷键注册表与速查表**（目录名 "Shortcut Sheet" 快捷键速查表，registry item `patterns`）：组件通过 `useToneShortcut` 注册快捷键，Provider 用 NSH `keymap` 绑定它们并持有共享的速查表打开状态，`ToneShortcutSheet` 在 `ToneDialog` 中渲染分组、可搜索的列表。`looks/shortcut-sheet.ts` 提供常量、键帽格式化器、keystroke 映射、条目解析、过滤与 `shortcutSheetLook`；`ui/shortcut-sheet.tsx` 以信号组合 context provider、`effect`、`keymap` 绑定、`ToneDialog`、`ToneInput`、`ToneKbd` 与 `Scroll`。二者均从 `nsh-tone`（及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| `ToneShortcutProvider` | 无视觉输出的 context provider。按插入顺序保存已注册绑定（同 id 重新注册原位替换），以版本信号在每次变化时重新绑定 NSH keymap，持有 `sheetOpen` 信号与 Apple 快捷键标志（`isMac` 属性或 `platform.os` 为 `macos` / `ios`）。内置开关或速查表关闭改变状态时触发 `onSheetOpenChange({ open })` |
| 速查表对话框（`testID`，`-card`） | `ToneDialog`（基尺寸 `size="md"`，卡片加宽到 `width` 默认 **448pt**，`maxWidth: "100%"`，填充 `tone-bg-popover`，1pt `tone-border`，`radii.lg` 16pt 连续圆角，阴影层级，`cardP` 20pt）：头部标题（`-title`，默认 "Keyboard Shortcuts" / `键盘快捷键`）与幽灵 `x` 关闭按钮（`-close`，读屏名取 `close`，默认 "Close" / `关闭`）；`closeOnEscape` / `closeOnBackdropPress` / `autoFocus` 透传（均默认 true） |
| 主体（`-body`） | `View`（`flexDirection: "column"`、16pt 间距、`minWidth: 0`；额外 `style` 最后合并）：搜索框，然后是列表 |
| 搜索框（`-search`） | `ToneInput`（md 尺寸，高 36pt，内凹 `tone-bg-input` 填充，10pt 连续圆角，1pt `tone-border-control-soft` / 聚焦光环，`inputTrough` 阴影）：前置 `search` 图标，`placeholder`（默认 "Filter shortcuts..." / `搜索快捷键或动作...`），`clearable` 内联清除按钮（`-search-clear`，读屏名取 `search` 标签，未显式给出时跟随 `placeholder` 覆写），`accessibilityLabel` = `labels().search`。输入即时过滤，大小写不敏感，匹配 `label`、`keys` 与 `group` |
| 列表（`-list`） | `Scroll`（`scrollbar={false}`、`bounces={false}`、`alignSelf: "stretch"`，`maxHeight` = `listMaxHeight` 默认 **340pt**）；内容列为 16pt 间距与 4pt `paddingEnd` |
| 分组（`-group-<i>`） | `View`（`flexDirection: "column"`、6pt 间距、`minWidth: 0`）：标题 `-group-<i>-heading`（13pt / 600 `tone-ink-muted` 墨色，`lineHeight` 为 13 × `leadingNormal` ≈ 21.45），下方行容器 `-rows-<i>`（`flexDirection: "column"`，`radii.lg` 16pt 连续圆角，填充 `tone-bg-subtle`，裁切） |
| 行（`-row-<id>`） | 占满整行 `View`（`flexDirection: "row"`、居中、两端对齐、12pt 间距、`paddingHorizontal: 12`、`paddingVertical: 8`，高 40pt）：14pt `tone-ink` 标签（`numberOfLines: 1`，可收缩）与右对齐键帽行 `-tokens-<id>`（4pt 间距、`flexShrink: 0`）。首行之后各行顶部带 1pt `tone-border-subtle` 的 `borderTopWidth` 分隔线 |
| 键帽（`-token-<id>-<i>`、`-then-<id>-<i>`） | 每个格式化 token 是一个 `ToneKbd`（`size="md"`，22pt 键帽，`tone-bg-card` 填充 / 深色 `#171719ff`，1pt `tone-border`，`shadowXs`，12pt/500 `tone-ink-secondary` 墨色），带 `-cap-0` testID；和弦各段之间为 13pt 弱化色 `then` / `后` 文本（`-then-<id>-<i>`，横向 2pt 内边距） |
| 空态（`-empty`） | 过滤无匹配时：纵向 24pt 内边距，居中 13pt `tone-ink-muted` 文本（`emptyLabel`，默认 "No matching shortcuts" / `未找到匹配的快捷键`） |

## 逻辑与行为

- **常量**：`SHORTCUT_SHEET_DIALOG_WIDTH = 448`、`SHORTCUT_SHEET_LIST_MAX_HEIGHT = 340`、`SHORTCUT_SHEET_CHORD_TIMEOUT_MS = 800`、`SHORTCUT_SHEET_TOGGLE_ID = "tone-sheet-toggle"`。
- **绑定语法**：`keys` 为 Tone 按键字符串——以空白分隔的按键段（和弦如 `"g c"`），每段为 `+` 连接的修饰键（`mod`、`meta`、`cmd`、`super`、`win`、`ctrl`、`control`、`shift`、`alt`、`option`、`opt`）与一个键（字母、数字、`?`、标点、`esc` / `escape`、`enter` / `return`、`space`、`tab`、`backspace`、`delete`、`insert`、方向键、`home`、`end`、`pageup`、`pagedown`、`f1`–`f24` 或显式别名）。`normalizeShortcutKeyToken` 将单个 token 小写（`" "` → `space`，`escape` → `esc`）；`shortcutStrokes` 按空白把 `keys` 拆成按键段（空 → `[]`）。别名（`cmd` / `meta` / `super` / `win`、`option` / `opt`、`ctrl` / `control`、`return` / `escape`、方向键名）在 `toNshKeystroke` 中解析。
- **键帽显示**：`formatToneShortcutTokens(keys, isMac)` 返回显示 token：`mod` → Apple 上 `⌘` 否则 `Ctrl`，`shift` → `⇧` / `Shift`，`alt` → `⌥` / `Alt`，`ctrl` → `Ctrl`，`esc` → `Esc`，`enter` → `↵`，其余 token 一律大写（`?`、`G`、`K`、`←`）；`normalizeShortcutKeyToken` 小写并把 `" "` 映射为 `space`、`escape` 映射为 `esc`。和弦在按键段之间插入字面量 `"then"` token，`ToneShortcutSheet` 将其渲染为本地化连接词（`then` / `后`）。`isMacPlatform(os)` 对 `macos` / `ios` 返回 true。
- **NSH keystroke**：`toNshKeystroke(stroke)` 把 Tone 按键段映射为 NSH `keymap` keystroke：`meta` / `cmd` / `super` / `win` → `mod`（Apple 平台为 Command，其他平台为 Control），`ctrl` → `ctrl`，`option` / `opt` → `alt`，`shift` 保持 `shift`，`?` → `shift+/`，`plus` → `=`，`minus` → `-`，命名键映射为 NSH 名（`escape`、`enter`、`space`、`tab`、`backspace`、`delete`、`insert`、`up`、`down`、`left`、`right`、`home`、`end`、`pageup`、`pagedown`、`f1`–`f24`），单字符保持自身。不属于命名键的多字符 token 返回 `null`（绑定仍列出但不绑定）。`keymap.bind` 调用外包 try/catch，平台保留或无法解析的 keystroke 仍可列出而不破坏注册表。
- **注册表**：`useToneShortcut(binding)` 在组件挂载期间于 `effect` 中注册，并在 `id`、`keys`、`label`、`group`、`enabled` 或 `allowInInput` 变化时重新注册（均为 `Live` 字段）；卸载时移除条目。条目保持插入顺序，同 id 重新注册原位替换。`useToneShortcutRegistry()` 返回响应式访问器（`shortcuts()`、`sheetOpen()`、`setSheetOpen(open)`、`isMac()`、`register`）；在 Provider 外返回空列表、关闭状态、空操作 setter 与平台的 Apple 标志。
- **绑定生命周期**：Provider 的单个 `effect` 读取版本信号，复制已注册绑定并重新绑定每个启用项，再登记 cleanup 在下次运行前或卸载时全部解绑。单键直接绑定。双键和弦先绑定第一段；触发时取消挂起和弦，通过 `keymap.bind` 绑定第二段并持续 `SHORTCUT_SHEET_CHORD_TIMEOUT_MS`（800ms），计时器到期解绑并清除挂起和弦。重复第一段会重启窗口；窗口外按第二段无效。禁用绑定在 `shortcuts()` 中列出但不绑定。
- **输入保护**：已注册绑定使用 `when: "notEditing"`，使裸字母与纯修饰键在聚焦输入框中正常输入；`allowInInput: true` 使用 `when: "always"`，编辑时也可触发。内置速查表开关同样使用 `notEditing`。
- **默认开关**：除非 `enableDefaultSheetShortcut={false}`，Provider 在同一 effect 中于注册表绑定之后绑定 `shift+/`（`?`）与 `mod+/`——NSH keymap 对同一 keystroke 以最新绑定优先，因此即便应用注册了 `shift+?` 也由开关获胜，它调用 `setSheetOpen(!sheetOpen())`（并通知 `onSheetOpenChange`）。
- **条目与分组**：`resolveShortcutSheetEntries(registered, extra, locale)` 合并已注册绑定（`group` 为空时回退为 "General" / `通用`）与 `extraShortcuts`（仅列出与搜索，不绑定，默认分组 "General" / `通用`），保持顺序；当没有同 id 条目时追加内置系统条目（id `tone-sheet-toggle`，`keys` 为 `shift+?`，标签 "Toggle shortcuts sheet" / `打开快捷键速查表`，分组 "System" / `系统`）。`filterShortcutGroups(entries, query)` 对 `label`、`keys`、`group` 大小写不敏感过滤，按顺序返回非空分组。
- **速查表状态**：`ToneShortcutSheet` 由 `open` 受控，否则跟随 Provider 的 `sheetOpen`，再否则用自身 `defaultOpen`。关闭（关闭按钮、Escape / 返回、背景按下或 `cancel` 原因）时优先调用 `onClose`，否则重置 Provider 的 `sheetOpen` 或内部状态，随后调用 `onOpenChange({ open: false, reason })`。速查表关闭时搜索词重置。无 Provider 的独立模式只渲染 `extraShortcuts` 与系统条目。
- **文案**：`resolveShortcutSheetLabels(locale, overrides)` 解析中（`zh*` 中文）/ 英文的标题、占位符、空态、关闭、搜索、连接词、通用、系统与开关标签；`locale` 默认为 NSH `locale()`。`title`、`placeholder`、`emptyLabel`、`closeLabel` 属性覆写文案；`search` 未显式给出时跟随 `placeholder` 覆写。`isMac` 覆写键帽风格（Provider 标志，否则 `platform.os`）。

## 无障碍

- 速查表为由标题命名的 `ToneDialog`，捕获并归还焦点，可用 Escape / Android 返回（除非 `closeOnEscape={false}`）与背景按下（除非 `closeOnBackdropPress={false}`）关闭；关闭按钮名为 `Close` / `关闭`（或 `closeLabel`）。
- 搜索框为带标签输入（`accessibilityLabel` = `search`，默认 "Filter shortcuts..." / `搜索快捷键或动作...`），清除按钮沿用同一标签前缀。
- 行为普通文本视图；键帽为以 token 为标签的 `ToneKbd`，和弦连接词渲染为本地化文本（`then` / `后`）。分组标题为文本节点；除对话框外不额外添加 ARIA 角色。

## API — `ToneShortcutProvider`、`useToneShortcut`、`useToneShortcutRegistry`、`ToneShortcutSheet`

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

### testID 后缀

- 对话框：`-card`、`-title`、`-close`、`-body`；
- 搜索：`-search`、`-search-field`、`-search-clear`；
- 列表：`-list`、`-empty`、`-group-<i>`、`-group-<i>-heading`、`-rows-<i>`、`-row-<id>`、`-tokens-<id>`、`-token-<id>-<i>`（`ToneKbd` 的 `-cap-0`）、`-then-<id>-<i>`。

`<id>` 为绑定 / 扩展条目的 id 中 `[a-zA-Z0-9_-]` 以外字符替换为 `_` 的结果；`<i>` 为零起的分组、token 或按键段索引。

## Look 导出与纯函数

`packages/tone/src/looks/shortcut-sheet.ts`：

- 类型：`ToneShortcutEvent`、`ToneShortcutBinding`、`ToneRegisteredShortcut`、`ToneShortcutExtra`、`ToneShortcutSheetEntry`、`ToneShortcutSheetLabels`、`ToneShortcutSheetLabelOverrides`、`ShortcutSheetLookOptions`。
- 常量：`SHORTCUT_SHEET_DIALOG_WIDTH`、`SHORTCUT_SHEET_LIST_MAX_HEIGHT`、`SHORTCUT_SHEET_CHORD_TIMEOUT_MS`、`SHORTCUT_SHEET_TOGGLE_ID`。
- 函数：`resolveShortcutSheetLabels(locale?, overrides?)`、`normalizeShortcutKeyToken(raw)`、`shortcutStrokes(keys)`、`formatToneShortcutTokens(keys, isMac)`、`isMacPlatform(os)`、`toNshKeystroke(stroke)`、`resolveShortcutSheetEntries(registered, extra, locale?)`、`filterShortcutGroups(entries, query)`、`shortcutSheetLook(options)`。
- Look 成员：`axis`、`cardStyle`、`bodyStyle`、`listScrollStyle`、`listContentStyle`、`groupsStyle`、`groupStyle`、`groupHeadingStyle`、`rowsStyle`、`rowStyle(separator)`、`rowLabelStyle`、`tokensStyle`、`thenStyle`、`emptyStyle`、`emptyTextStyle`。
- `packages/tone/src/ui/shortcut-sheet.tsx` 另导出 `ToneShortcutProvider`、`ToneShortcutProviderProps`、`useToneShortcut`、`useToneShortcutRegistry`、`ToneShortcutRegistry`、`ToneShortcutSheet`、`ToneShortcutSheetProps`，别名 `ShortcutSheet` / `ShortcutSheetProps` / `ShortcutSheetExtra` 与默认导出，并再导出上述常量、辅助函数与类型。

## 验证

- 组件测试 `tests/components/shortcut-sheet.test.tsx`（4 个 NSH 测试）：基础（常量、Apple / Control 键帽格式化、规范化、keystroke 映射含无法解析 token、中英文案与覆写、条目合并含原位替换与系统开关、大小写不敏感过滤、look 样式）；浅色渲染（448pt 对话框几何、标题 / 关闭、搜索框、分组标题与 subtle 列表 token、行几何与分隔线、22pt 键帽与 `then` 连接词、禁用绑定隐藏、按标签 / 分组 / 键过滤、空态、清除、Escape 经 Provider 关闭并记录 `onOpenChange`、重开后查询重置）；keymap 行为（注册数、`mod+k` 单键、裸 `t`、禁用 `mod+d` 忽略、`g c` 和弦、800ms 后和弦失效、`mod+shift+s`、`shift+?` / `mod+/` 开关优先于已注册的 `shift+?`、输入时 `mod+k` 被抑制、`allowInInput` 的 `mod+e` 在输入框中触发）；中文文案、自定义选项、`isMac` 键帽（`⌘`、`⇧`）、无 Provider 独立模式与深色 token（卡片、行、标签、标题、连接词、键帽填充与墨色）。
- 截图：`docs/screenshots/shortcut-sheet/light.png`、`dark.png`（800×600，通过 `initialOpen` 打开速查表）；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×43560）。
- 演示：`gallery/src/demos/shortcut-sheet.tsx`（"快捷键速查表"：Provider 注册 `mod+k`、`mod+b`、和弦 `g c`、裸 `t`，含摘要卡片、打开按钮、区域切换、状态与最近动作行；前缀 `demo-ss-`），画廊卡片在 `gallery/App.tsx`；`gallery/App.test.tsx` 两个聚焦测试（注册数、打开、分组行与扩展条目、即时过滤、关闭、`?` 开关、中文文案；深色卡片、行、标题与键帽 token）。
- 文档：`docs-site/src/content/api/shortcut-sheet.{zh,en}.md`。
