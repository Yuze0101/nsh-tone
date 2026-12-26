---
title: 底部操作表
description: "ToneActionSheet —— Tone UI 的底部操作表，适配到 NSH `nsh/base` `Sheet` 与 `Button`（桶 A）：位于 `popover` 纸面上的底部面板（1pt 顶部 `tone-border` / 深色 `tone-border-strong` 边、`radii.xl` 22pt 顶部连续圆角、`shadowPopover`、最宽 672pt、最高窗口 85%），含 36×4pt `tone-border-strong` 抓取药丸、可选标题栏（15pt/600 ink 标题、14pt muted 描述、幽灵 `x` 关闭按钮、1pt `tone-border` 底分隔线）与可滚动主体：操作组（1pt `tone-border`、`radii.lg` 16pt 连续圆角、`surface` 底、裁剪）内为全宽最小 48pt 的操作按钮——16×12pt 内距、10pt 间距、16pt 图标与 15pt/500 标签（ink，`destructive` 时 `tone-danger-ink`）、行间 1pt `tone-border-subtle` 分隔线、悬停 `tone-hover`、按下 `tone-active`、禁用降至 0.45 且不响应按压——以及 Cancel 按钮（次级纸面：`surface`、1pt `tone-border-strong`、`shadowXs`、`radii.md` 10pt 圆角、最小高 46pt、15pt/600 ink 标签「取消 / Cancel」）。非 `contained` 时是模态 `nsh/base` `Sheet`（`side=\"bottom\"`、居中、672pt 封顶）：原生滑入/淡入动效、`tone-scrim` 遮罩、焦点陷阱/归还、Escape/返回/遮罩关闭与 dialog 语义；`contained` 时填充最近的定位祖先（位于 `tone-z-dock` 40 的 `absolute` 层 + `tone-scrim` 遮罩）：面板自 100%（不透明度 0.92 → 1）以 300ms drawer 曲线滑入，退出至 100%（0.85）用 220ms `exitSpatial`，遮罩 220ms `out` 淡入、110ms `exit` 淡出后卸载；减弱动效仅 120ms 不透明度淡入淡出，瞬时直接切换；Escape（经 NSH `keymap`）与遮罩按压调用 `onClose`。选择可用操作时先 `onClose()` 再 `onSelect()`。"
order: 156
group: core
---

# 底部操作表

`ToneActionSheet` 是 Tone 的**底部操作表**（目录名 Action Sheet 底部操作表，导出 `ToneActionSheet`，注册项 `mobile`，源模块 `mobile.tsx`）。Tone 将内容放入 `ToneSheet side="bottom"`（`contained` 时在最近 `relative` 祖先内），主体为 `space-y-2.5` 列：`divide-y` + `tone-radius-lg` + `border` + `surface` 的操作组，内含 `<button>` 行（最小高 48pt、居中、`gap-2.5`、`px-4 py-3`、`font-medium`、15pt 基础字号、`--tone-ink` / 破坏性 `--tone-danger-ink`、悬停 `hover`、按下 `active`、禁用 40% 与 `cursor-not-allowed`、可选 16pt 前置图标、`truncate` 标签），以及 `ToneButton variant="secondary" size="lg"` 全宽 Cancel（最小高 46pt、`font-semibold`）；破坏性操作触发警告触感后关闭并执行。在 NSH 上，`looks/action-sheet.ts` 承载常量、文案/底边距/动效解析器与 `actionSheetLook`；`ui/action-sheet.tsx` 组合 `View`、`Scroll`、`nsh/base` 的 `Sheet` 与 `Button`、`ToneButton`、`ToneIcon` 与 `signal`。为演示中的「归档」操作新增 Lucide `archive` 图标（子集现为 68）。

`looks/action-sheet.ts` 导出类型、常量、辅助函数与 `actionSheetLook`；`ui/action-sheet.tsx` 渲染组件并重导出它们。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 值 |
|---|---|
| 面板纸面（模态在 `-root`，`contained` 在 `-panel`） | `popover` 底（浅 `#ffffffff` / 深 `#1d1d20ff`）、1pt 顶部边（浅 `tone-border` `#e8e8ebff` / 深 `tone-border-strong` `#3f3f44ff`）、`radii.xl` 22pt 仅顶部连续圆角、`shadowPopover`（浅 `0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c`；深 `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057`）、`overflow: hidden`、高度上限 `contained` 86% / 浮动 85%、浮动时 `maxWidth: 672`；`contained` 层内默认 `width: "100%"` |
| `contained` 层（裸 `testID`） | `position: absolute` 填满相对祖先（`left/right/top/bottom: 0`）、`zIndex: tone-z-dock`（40）、`flexDirection: row`、`alignItems: flex-end`、`justifyContent: center` |
| `contained` 遮罩（`-backdrop`） | 绝对填充、`tone-scrim`（浅 `#09090b3d` / 深 `#00000094`）、`backdropStyle` 可追加；按压调用 `onClose`；对无障碍隐藏 |
| `contained` 面板（`-panel`） | `role="dialog"`，读屏名 = 非空 `title`，否则 `操作表` / `Action sheet`；随阶段应用滑入/退出 motion 样式；内部为 `-handle-area`（36 宽、上 10 / 下 4 内距、`alignSelf: center`，含 `-handle` 36×4pt 药丸、9999 圆角、`tone-border-strong` 底）与主体列 `-root` |
| 模态 `Sheet` | `nsh/base` `Sheet`（`side="bottom"`、`autoFocus={false}`、`closeOnEscape`、`closeOnBackdropPress`、`closeOnSwipe={false}`）：弹出层 `popupStyle` 为 `maxWidth: 672`、`width: "100%"`、`marginHorizontal: "auto"`、列向、`flexShrink: 1`（无底色）；纸面位于 `-root`（`modalPaperStyle`，与上表一致，浮动 85% 上限）；基座抓取条 `grabber` 使用 `handleAreaStyle` 与 `handleStyle` 药丸，读屏名 `操作表手柄` / `Action sheet handle`；遮罩 `tone-scrim`；`onOpenChange` 关闭时调用 `onClose`；dialog 名称同上 |
| 主体列（`-root`） | `position: relative`（模态时位于弹出层内）、列向、`flexShrink: 1`、`minHeight: 0`、`overflow: hidden` |
| 标题栏（`-header`，有 title 或 description 时） | 行、顶部对齐、`justifyContent: space-between`、12pt 间距、不收缩、1pt 底部边 `tone-border`、左右 20pt、上 8pt / 下 12pt；`-header-copy`（`flexGrow: 1`、`flexShrink: 1`、`minWidth: 0`、2pt 间距）；`-title` 基础 15pt / 600 ink、`letterSpacing −0.015em`（−0.225pt）、单行省略；`-description` 14pt caption muted（`#505056ff` / `#b4b4baff`）、行高 1.75 倍；`-close` 幽灵 `icon-sm` `x` 按钮，读屏名 `关闭操作表` / `Close action sheet` |
| 无标题栏时的关闭按钮（`-close-slot` / `-close`） | `-close-slot` 绝对定位于顶部末端 `12pt`（`end: 12, top: 12, zIndex: 20`），内含同一幽灵 `x` 按钮 |
| 滚动主体（`-body`） | `Scroll`（隐藏滚动条、`bounces={false}`），收缩于高度上限内（`-body` 视口 `flexShrink: 1, minHeight: 0`）；内容 10pt 间距、起始内距 20pt、末端内距有标题栏 20pt / 无标题栏 56pt、上 16pt、下 `max(16, 安全区底, 键盘高度)` |
| 操作组（`-group`） | `overflow: hidden`、`radii.lg` 16pt 连续圆角、1pt `tone-border`、`surface` 底（浅 `#ffffffff` / 深 `#171719ff`） |
| 操作行（`-action-<id>`） | `Button`：全宽、行向居中、10pt 间距、最小高 48pt、16×12pt 内距、透明底、内容 `-action-content`（行向居中、10pt 间距、`maxWidth: 100%`）；第 2 行起顶部 1pt `tone-border-subtle` 分隔线（浅 `#09090b0e` / 深 `#ffffff0f`）；可用行悬停 `tone-hover`、按下 `tone-active`，`background-color, color` 110ms `out` 过渡；禁用行 `opacity: 0.45` 且无悬停/按压填充并拒绝按压；`-action-<id>-icon` 16×16 槽：内置 Lucide 名渲染 16pt `ToneIcon`（1.5 描边、绝对描边、ink / 破坏性 `tone-danger-ink`），自定义节点原样渲染；`-action-<id>-label` 基础 15pt / 500、ink 或 `tone-danger-ink`（浅 `#bf2328ff` / 深 `#ff9592ff`）、单行省略、可收缩 |
| Cancel 按钮（`-cancel`，标签 `-cancel-label`） | 次级纸面按钮：全宽、行向居中、最小高 46pt、左右 20pt、`radii.md` 10pt 连续圆角、1pt `tone-border-strong`、`surface` 底、`shadowXs`；悬停 `tone-hover`，按下 `tone-active` + `scale: 0.98`；标签基础 15pt / 600 ink、居中、单行；读屏名 = 解析后的 Cancel 文案 |
| 聚焦环 | 操作行与 Cancel 的 `focusVisibleStyle` 为 `focusRing()` |

## 逻辑与行为

- **常量**：`ACTION_SHEET_GAP = 10`、`MAX_WIDTH = 672`、`ACTION_MIN_HEIGHT = 48`、`ACTION_PAD_X = 16`、`ACTION_PAD_Y = 12`、`ACTION_GAP = 10`、`ICON_SIZE = 16`、`DISABLED_OPACITY = 0.45`、`CANCEL_MIN_HEIGHT = 46`、`CANCEL_PAD_X = 20`、`PRESS_SCALE = 0.98`、`TRANSITION_MS = 110`、`PANEL_PAD_X = 20`、`BODY_PAD_TOP = 16`、`BODY_MIN_PAD_BOTTOM = 16`、`BODY_CLOSE_END_PAD = 56`、`HEADER_PAD_TOP = 8`、`HEADER_PAD_BOTTOM = 12`、`HEADER_GAP = 12`、`HEADER_COPY_GAP = 2`、`CLOSE_INSET = 12`、`HANDLE_W = 36`、`HANDLE_H = 4`、`HANDLE_RADIUS = 9999`、`HANDLE_PAD_TOP = 10`、`HANDLE_PAD_BOTTOM = 4`、`HANDLE_PAD_X = 32`、`CONTAINED_MAX_HEIGHT = "86%"`、`FLOATING_MAX_HEIGHT = "85%"`、`HEADING_TRACKING = -0.015`、`DESCRIPTION_LEADING = 1.75`。
- **文案解析**：`resolveActionSheetCancelLabel(cancelLabel, locale)`（显式值即使为空也优先，否则 `zh*` → 取消 / `Cancel`）、`resolveActionSheetCloseLabel(locale)`（关闭操作表 / Close action sheet）、`resolveActionSheetHandleLabel(locale)`（操作表手柄 / Action sheet handle）、`resolveActionSheetLabel(title, locale)`（非空 title 优先，否则 操作表 / Action sheet）。
- **底边距**：`actionSheetBodyPaddingBottom(safeBottom, keyboardHeight)` = `max(16, 安全区底, 键盘高度)`（非有限值忽略）；`ui` 每次求值读取 NSH `safeArea().bottom` 与 `keyboardFrame()?.height`。
- **动效**：`resolveActionSheetMotion(state)` 返回 `{ reduced, instant, enterMs, exitMs, backdropEnterMs, backdropExitMs }`：正常 `300 / 220 / 220 / 110`（`tone-dur-sheet`、`tone-dur-surface`、`tone-dur-surface`、`tone-dur-micro`）；减弱 `120` 全部；瞬时 `0` 全部。
- **Look**（`actionSheetLook(options)`）：响应式 `contained`、`hasHeader`、`title`、`description`、`cancelLabel`、`closeLabel`、`handleLabel`、`dialogLabel`、`layerStyle`、`backdropStyle`、`sheetBackdropStyle`、`panelStyle`、`modalPanelStyle`、`modalPaperStyle`、`motion`、`exitDurationMs`、`panelMotionStyle(phase)`、`backdropMotionStyle(phase)`、`rootStyle`、`handleAreaStyle`、`handleStyle`、`headerStyle`、`headerCopyStyle`、`titleStyle`、`descriptionStyle`、`closeSlotStyle`、`bodyScrollStyle`、`bodyContentStyle`、`groupStyle`、`actionStyle(state)`、`actionHoverStyle(state)`、`actionActiveStyle(state)`、`actionContentStyle`、`actionIconStyle`、`actionIconTint(state)`、`actionLabelStyle(state)`、`cancelStyle`、`cancelHoverStyle`、`cancelActiveStyle`、`cancelTextStyle`、`focusVisibleStyle`；额外 `style` 合并在面板/纸面最末，`backdropStyle` 追加在遮罩之上。
- **`contained` 阶段机**：挂载时 `entering`（首帧后 16ms 进入 `shown`；瞬时 0ms），关闭时先 `exiting`，经 `exitDurationMs` 后卸载并置 `hidden`。`hidden` 返回 `{ opacity: 0 }`；进入为 `translateY(100%)` + 不透明度 0.92、`opacity, transform`、300ms `cubic-bezier(0.32, 0.72, 0, 1)`；`shown` 为 `opacity: 1`、`translateY(0%)`；退出为 `translateY(100%)` + 不透明度 0.85、220ms `cubic-bezier(0.55, 0, 1, 0.45)`；减弱动效只过渡 `opacity`（120ms `out`）；瞬时 `opacity` 0ms 线性。遮罩进入 `opacity: 0` → 1（220ms `out`）、退出 → 0（110ms `exit`）；减弱 120ms `out`；瞬时 0ms。
- **交互**：选择可用操作调用 `onClose()` 然后 `onSelect()`（在 `untracked` 中避免重复触发）；禁用操作拒绝按压（测试抛 `ERR_NSH_TEST_DISABLED`），不关闭也不记录。Cancel、标题栏或无标题栏的关闭按钮、模态的 Escape/返回/遮罩按压，以及 `contained` 的遮罩按压/Escape（`keymap.bind("escape", …, { when: "always", overFocused: true })`，仅在挂载期间绑定）均调用 `onClose`。模态 `autoFocus={false}` 不由 sheet 抢占焦点。
- **NSH 偏差**：操作行与 Cancel 为 `nsh/base` `Button`（自带按压/键盘激活/禁用语义），悬停与按下填充由 `hoverStyle`/`activeStyle` 提供而非 CSS `:hover`/`:active`；禁用 0.45（审计下限）而非 Tone 的 40%；不播放破坏性操作的警告触感（库不导入 `nsh/mobile`，TONE-024）；`contained` 模式为 `View` 绝对层 + `tone-scrim` 遮罩自绘（Tone 复用内联 ToneSheet 的 `AnimatePresence` + `motion.div` 拖拽），无向下拖拽关闭；模态 `Sheet` 由基座 `nsh/base` `Sheet` 承担滑入/淡入、拖拽下滑（本组件关闭 `closeOnSwipe`）、焦点陷阱与 dialog 角色；无 `data-tone-glass-*` 属性；`class` / `className` / `testID` / `style` / `backdropStyle` / `locale` 为 NSH 新增。

## 无障碍

- 模态与 `contained` 面板均为 `dialog`，读屏名为非空 `title`（无标题时为 `操作表` / `Action sheet`）；模态基座保持焦点在面板内并在关闭时归还，`contained` 不设遮罩角色且背景对读屏隐藏。
- 每个操作行是 `button`，读屏名 = 标签文本；禁用行报告 `disabled`；破坏性行的可读名与普通行相同。
- Cancel 是 `button`，读屏名 = Cancel 文案（取消 / Cancel 或 `cancelLabel`）；关闭按钮名为 `关闭操作表` / `Close action sheet`；模态抓取条为 `adjustable`，名为 `操作表手柄` / `Action sheet handle`。
- 操作行与 Cancel 带聚焦环；模态基座支持 Tab 在面板内循环，Escape/返回关闭。

## API —— `ToneActionSheet`

| 属性 | 类型 | 说明 |
|---|---|---|
| `open` | `boolean` | 受控显示状态 |
| `onClose` | `() => void` | 请求关闭：Cancel、关闭按钮、Escape/返回、遮罩按压，或已选中某个操作 |
| `title` | `string` | 标题栏标题；非空时亦为 dialog 读屏名 |
| `description` | `string` | 标题下的说明 |
| `actions` | `ReadonlyArray<ToneActionSheetItem>` | 操作列表：`id`、`label`、可选 `icon`（内置 Lucide 名或节点）、`destructive`、`disabled`、`onSelect` |
| `cancelLabel` | `string` | Cancel 标签（默认 取消 / Cancel） |
| `contained` | `boolean = false` | 渲染于最近的定位祖先内（绝对层 + `tone-scrim`）而非模态 `Sheet` |
| `locale` | `string` | 内置文案语言（`zh*` → 中文） |
| `class` / `className` | `string` | 追加类（模态弹出层） |
| `testID` | `string` | 面板测试 ID；后缀见下 |
| `style` | `ViewStyle` | 追加于面板纸面（`contained`）或 `-root` 纸面（模态）最末 |
| `backdropStyle` | `ViewStyle` | 追加于 `tone-scrim` 遮罩之上 |

### testID 后缀

- `contained`：裸 `testID` = 绝对层；`-backdrop` 遮罩；`-panel` 面板；`-handle-area` / `-handle` 抓取区与药丸；`-root` 主体列；`-header` / `-header-copy` / `-title` / `-description`；`-close-slot`（无标题栏）与 `-close`；`-body`；`-group`；`-action-<id>` / `-action-<id>-icon` / `-action-<id>-label`；`-cancel` / `-cancel-label`。
- 模态：`testID` 传给基座 `Sheet`（其结果根未暴露可寻址 ID）；内容后缀有 `-root`（纸面）、`-header`、`-header-copy`、`-title`、`-description`、`-close-slot`、`-close`、`-body`、`-group`、`-action-<id>`、`-action-<id>-icon`、`-action-<id>-label`、`-cancel`、`-cancel-label`。

## Look 导出与纯辅助函数

`packages/tone/src/looks/action-sheet.ts`：

- 类型：`ActionSheetPhase`、`ActionSheetItemState`、`ActionSheetMotionSpec`、`ActionSheetLookOptions`、`ActionSheetLook`。
- 常量：`ACTION_SHEET_*`（见上）。
- 函数：`resolveActionSheetCancelLabel`、`resolveActionSheetCloseLabel`、`resolveActionSheetHandleLabel`、`resolveActionSheetLabel`、`actionSheetBodyPaddingBottom`、`resolveActionSheetMotion`、`actionSheetLook(options)`。
- `packages/tone/src/ui/action-sheet.tsx` 另导出 `ToneActionSheet`、`ToneActionSheetProps`、`ToneActionSheetItem`、`ActionSheet` / `ActionSheetProps` / `ActionSheetItem` 别名与默认导出，并重导出上述常量、函数与类型。

## 图标子集

为演示中的「归档」操作新增 Lucide `archive`（lucide-static 1.96.0）；`theme/icons/lucide/` 与生成文件重建后为 68 个图标 / 42 个原生键。组件内部使用 `x`（关闭）与 `copy`、`archive`、`trash`、`lock`、`send`、`download`、`globe`、`check`（演示）等既有图标。

## 验证

- 组件测试 `tests/components/action-sheet.test.tsx`（5 个 NSH 测试）：基础常量/文案/底边距/动效/全部 look 样式；`contained` 浅色几何（340×440 相对容器内 338×438 层、底部对齐面板、顶部 1pt 边与 `popover` 纸面、`radii.xl` 顶部圆角、36×4 药丸、标题栏 8/12 与 1pt 底线、操作组 298 宽、48pt 行与分隔线、禁用 0.45、`danger-ink`、Cancel 46pt 与 `radii.md`/`shadowXs`）；`contained` 交互（选操作先关后回调、禁用拒绝、悬停填充、Cancel/关闭/遮罩/Escape 关闭、中文文案）；模态（居中 672 封顶、dialog 与抓取条名、行几何、Escape/Cancel/选操作关闭、无标题栏浮动关闭按钮与 56pt 末端内距、自定义 `cancelLabel`）；深色令牌与减弱动效。
- 截图：`docs/screenshots/action-sheet/light.png`、`dark.png`（800×578）。
- 演示：`gallery/src/demos/action-sheet.tsx`（文件卡片舞台 340×380：背景网格带、文件信息、Actions 与 Open as modal sheet 触发、最近操作状态；`demo-acts-` 前缀）与 `gallery/App.test.tsx` 两条交互测试；`docs/screenshots/gallery/{light,dark}.png`（1100×40100）。
- 文档：`docs-site/src/content/api/action-sheet.{zh,en}.md`。
