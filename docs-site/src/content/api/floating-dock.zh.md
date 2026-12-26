---
title: 悬浮栏
description: "ToneFloatingDock —— Tone UI 的浮动玻璃胶囊坞，适配到 NSH `nsh/base` `Tabs`/`Tab`、`Input`、`Tooltip` 与 `Button`（桶 A）：`fit-content` 的换行行位于 `zIndex: tone-z-dock`（40），间距 6pt（640pt 宽起为 8pt），承载导航胶囊（`role=\"navigation\"`、`popover` 纸面、浅色 1pt `tone-border` / 深色 `tone-border-strong`、`shadowPopover`、9999 连续胶囊圆角、6pt 内距、4pt 间距、`overflow: visible`），其内 `role=\"tablist\"` 的 `Tabs` 行（2pt 间距）容纳最小 44pt 的标签（6pt 间距 / 纵向内距，有标签或 ≥640pt 时为 12pt 横向内距与 44pt 最小宽；<640pt 纯图标时为 6pt / 38pt）、胶囊圆角、可用非激活标签悬停 `tone-hover` 填充、禁用标签降至 0.45。标签含 16pt 图标（`-icon` 槽 16×16，激活 ink / 非激活 `tone-text-secondary`）、可选角标（`true` → 图标槽末端 −4 / 顶部 −2 的 6pt `tone-accent` 圆点；正数 → 末端 −8 / 顶部 −6 的最小 18pt `tone-accent-solid` 胶囊，`on-accent` 12pt/600 等宽文本，超过 99 为 `99+`）以及 `showLabels` 时的 13pt 单行标签（激活 600 ink / 非激活 500 secondary）。激活胶囊即 `Tabs` 指示器——实底纸面（浅色 `surface` / 深色 `elevated`、1pt `tone-border` / 深色 `tone-border-strong`、`shadowXs`）——以 snappy 弹簧原生滑行；`showLabels={false}` 时标签以 label 命名并附带 Tone 提示气泡（`popover`、1pt `tone-border`、6pt 圆角、8×4pt 内距、`shadowMd`、12pt popover-foreground 文本）。`searchable` 时停靠栏旁有变形搜索胶囊：`popover` 纸面、边框、popover 阴影、胶囊圆角、6pt 内距、最小高 56pt；44pt 内行关闭时宽 44（44pt 圆形 `search` 按钮、16pt ink 图标），打开时宽 220（按钮缩至 34pt 且图标 muted + 字段行 ≥186pt、4pt 间距：透明 Input 640pt 下 16pt 防缩放 / 以上 caption 14pt，ink 文本、`tone-text-faint` 占位符、accent 光标，加 44pt 圆形 `x` 关闭按钮 muted → 悬停 ink）；打开时聚焦输入并让字段行进入（透明度 0 + x −6pt → 1，gentle 弹簧 370ms；减弱 120ms；瞬时 0ms），Escape（为聚焦输入绑定）、关闭按钮或外部关闭会清空查询并以 110ms 退出（减弱 120ms；瞬时 0ms）后卸载；两按钮在完整动效下按压缩放 0.95。仅新 id 调用 `onChange(id)`；方向键 / Home / End roving 并选中（支持 RTL）。地标默认 `Floating navigation dock` / `悬浮导航栏`；占位符 `Search...` / `搜索...`；关闭名称 `Close search` / `关闭搜索`。"
order: 155
group: core
---

# 悬浮栏

`ToneFloatingDock` 是 Tone 的**浮动玻璃胶囊坞**（目录名 Floating Dock 悬浮栏，导出 `ToneFloatingDock`，注册项 `mobile`，源模块 `mobile.tsx`）。Tone 渲染换行的 `inline-flex` 行，内含 `<nav>` `tone-glass-floating` 胶囊（`rounded-pill`、`border`、`p-1.5`、`overflow-visible`）与 `role="tablist"` 的 `<button role="tab">` 项——每项带 `motion.span layoutId` 激活胶囊（`tone-glass-pill-active`）、悬停胶囊（`layoutId`）、角标与可选标签——以及独立的变形搜索胶囊（`tone-glass-floating`、`min-h-[56px]`、内部 `h-11` 裁剪行宽 44 / 220pt，含 `<Search>` 切换、位于动画 `motion.div` 字段行内的 `<input>` 与 `<X>` 关闭按钮）和可选尾部操作。其 `useTonePillScrub` 额外实现指针拖动扫过切换（速度拉伸的滑行胶囊与激活胶囊上的高光）。在 NSH 上，`looks/floating-dock.ts` 承载常量与文案/地标/占位符/角标/字号/动效解析器及 `floatingDockLook`；`ui/floating-dock.tsx` 组合 `View`、`nsh/base` `Tabs`/`Tab`（roving 键盘焦点、tab/tablist 角色及用作滑行激活胶囊的原生指示器）、`Input`、`Button`、`Tooltip`、`ToneIcon` 与 `signal`。无需新增图标（`search`、`x`、`house`、`compass`、`bell`、`square`、`zap`、`user`、`layers` 已在子集中；仍为 67）。

`looks/floating-dock.ts` 导出类型、常量、辅助函数与 `floatingDockLook`；`ui/floating-dock.tsx` 渲染组件并重导出它们。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 停靠行（`testID`） | `position: relative`、`zIndex: tone-z-dock`（40）、换行行居中、`gap: 6`（≥640pt 为 8）、`width: fit-content`、`maxWidth: 100%`；附加 `style` 最后合并 |
| 导航胶囊（`-nav`） | `role="navigation"`，名称取 `ariaLabel` ?? 悬浮导航栏 / Floating navigation dock；行居中、`gap: 4`、`maxWidth: 100%`、`padding: 6`、9999 连续胶囊圆角、1pt `tone-border`（浅色 `#e8e8ebff` / 深色 `#3f3f44ff`）、`popover` 底（浅色 `#ffffffff` / 深色 `#1d1d20ff`）、`shadowPopover`（浅色 `0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c`；深色 `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057`）、`overflow: visible`、`userSelect: "none"`；附加 `navStyle` 最后合并 |
| 标签列表（`-tabs`） | `nsh/base` `Tabs`，`orientation="horizontal"`，`indicatorStyle` 即激活胶囊，`direction` 随语言取 ltr / rtl；`position: relative`、`zIndex: 10`、行居中、`gap: 2`、`role="tablist"`（提供 `ariaLabel` 时以其命名） |
| 标签（`-tab-<id>`） | `nsh/base` `Tab`：行居中、`minHeight: 44`、`gap: 6`、`paddingVertical: 6`、`showLabels` 或视口 ≥640pt 时为 `paddingHorizontal: 12` 与 `minWidth: 44`，否则紧凑 `paddingHorizontal: 6` 与 `minWidth: 38`；连续胶囊圆角；禁用 → `opacity: 0.45`；可用非激活悬停 → `tone-hover` 填充（浅色 `#09090b0a`）；`background-color, color` 过渡 110ms `out`；聚焦环 `focusVisibleStyle` |
| 激活胶囊（Tabs 指示器，`-pill`） | 由 `Tabs` 放在选中标签上的实底纸面胶囊：绝对填充、胶囊圆角、`overflow: hidden`、1pt `tone-border`（深色 `tone-border-strong`）、浅色 `surface` 底（`#ffffffff`）/ 深色 `elevated` 底、`shadowXs`、`pointerEvents: "none"`、颜色过渡 110ms；随 `Tabs` 原生弹簧滑行 |
| 图标槽（`-icon`） | `zIndex: 20` 的 `16×16`pt、不收缩（角标锚点）；默认内置 `square` 图标 16pt；内置图标名按激活 `tone-ink` / 非激活 `tone-text-secondary` 着色；自定义节点原样渲染 |
| 标签文本（`-label`） | `showLabels`（默认 true）时存在：13pt（`toneText.sm`）、行高 16pt、`numberOfLines: 1`、`zIndex: 20`；激活 `tone-ink` 600，非激活 `tone-text-secondary` 500 |
| 角标圆点（`-tab-<id>-badge-dot`） | `badge === true`：图标槽逻辑 `end: -4`、`top: -2` 的 6pt 圆点，`tone-accent` 填充（浅色 ink / 深色 `#fafafa`）；对无障碍隐藏 |
| 计数角标（`-tab-<id>-badge`，文本 `-badge-text`） | 正数 `badge`：`end: -8`、`top: -6` 的高 18pt / 最小宽 18pt 胶囊，左右内距 4pt、胶囊圆角、`tone-accent-solid` 填充（浅色 ink / 深色 `#fafafa`）；文本 12pt/600 `on-accent` 等宽，超过 99 为 `99+`；`0`、负数或 `false` 不渲染 |
| 提示气泡（`-tab-<id>-tooltip`，文本 `-tooltip-label`） | 纯图标标签（`showLabels={false}`）：经 `Tab` 的 `tooltip` 属性挂载 NSH `Tooltip`（`placement: top`、`delay: 500`、`offset: 6`、`margin: 8`）；气泡 `popover` 纸面、1pt `tone-border`、`radii.sm`（6pt）连续圆角、行居中、`gap: 8`、8×4pt 内距、`shadowMd`；文本 12pt `popover-foreground` |
| 搜索胶囊（`-search`） | `searchable` 时：`popover` 纸面、1pt 边框、`shadowPopover`、胶囊圆角、`padding: 6`、`minHeight: 56`、`maxWidth: 100%`、`overflow: visible`；附加 `searchStyle` 最后合并 |
| 搜索内行（`-search-inner`） | `zIndex: 10`、行居中、`height: 44`、胶囊圆角、`overflow: hidden`，宽关闭 `44` / 打开 `220` |
| 搜索切换（`-search-toggle`） | `Button`：`height: 44`，宽关闭 `44`（圆形）/ 打开 `34`（胶囊形），居中；16pt `search` 图标关闭时 `tone-ink` / 打开时 `tone-text-muted`；悬停 `tone-hover` 填充、完整动效下按压 `scale: 0.95`、聚焦环；`expanded` = 打开；以占位符命名 |
| 字段行（`-search-fields`） | 仅搜索打开或退出期间挂载：`flexGrow: 1`、`flexShrink: 1`、`flexBasis: 0`、`minWidth: 186`、`maxWidth: 100%`、行居中、`gap: 4`、`paddingEnd: 2`；进入（透明度 0、`translateX(-6px)` → 透明度 1、`translateX(0)`）于 `spring(gentle)` 370ms（减弱：仅透明度 120ms ease-out；瞬时：0ms 切换）；退出（透明度 0、`translateX(-6px)`）110ms `cubic-bezier(0.4, 0, 1, 1)`（减弱 120ms；瞬时 0ms）后卸载 |
| 搜索输入（`-search-input`） | 透明 `Input`（无背景、边框、内距），`height: 44`、`flexGrow: 1`、`flexShrink: 1`、`flexBasis: 0`；视口 <640pt 为 16pt 防缩放字号、≥640pt 为 caption 14pt；`tone-ink` 文本、`tone-text-faint` 占位符、`tone-control-accent` 光标、聚焦环（`focusStyle`）；以占位符命名；`submitBehavior="submit"` |
| 关闭按钮（`-search-close`） | `Button`：44pt 圆形，`tone-text-muted` 13pt `x` 图标悬停转 ink 并配 `tone-hover` 填充；按压 `scale: 0.95`；聚焦环；名称 关闭搜索 / Close search |
| 尾部操作 | 原样渲染在导航（与搜索）胶囊之后（`trailingAction`） |

## 逻辑与行为

- **常量**：`FLOATING_DOCK_WRAP_GAP = 6`、`_WRAP_GAP_WIDE = 8`、`_NAV_GAP = 4`、`_NAV_PAD = 6`、`_BORDER_WIDTH = 1`、`_LIST_GAP = 2`、`_ITEM_MIN_HEIGHT = 44`、`_ITEM_GAP = 6`、`_ITEM_PAD_Y = 6`、`_ITEM_PAD_X = 12`、`_ITEM_PAD_X_COMPACT = 6`、`_ITEM_MIN_WIDTH = 44`、`_ITEM_MIN_WIDTH_COMPACT = 38`、`_LABEL_SIZE = 13`、`_LABEL_LINE_HEIGHT = 16`、`_LABEL_WEIGHT = 500`、`_LABEL_WEIGHT_ACTIVE = 600`、`_ICON_SLOT = 16`、`_ICON_SIZE = 16`、`_BADGE_DOT_SIZE = 6`、`_BADGE_DOT_END = -4`、`_BADGE_DOT_TOP = -2`、`_BADGE_HEIGHT = 18`、`_BADGE_MIN_WIDTH = 18`、`_BADGE_PAD_X = 4`、`_BADGE_END = -8`、`_BADGE_TOP = -6`、`_BADGE_FONT_SIZE = 12`、`_BADGE_FONT_WEIGHT = 600`、`_BADGE_MAX = 99`、`_DISABLED_OPACITY = 0.45`、`_WIDE_BREAKPOINT = 640`、`_PRESS_SCALE = 0.95`、`_TRANSITION_MS = 110`、`_RADIUS = 9999`、`_SEARCH_MIN_HEIGHT = 56`、`_SEARCH_PAD = 6`、`_SEARCH_INNER_H = 44`、`_SEARCH_CLOSED_W = 44`、`_SEARCH_OPEN_W = 220`、`_SEARCH_BTN_OPEN_W = 34`、`_SEARCH_BTN_H = 44`、`_SEARCH_FIELDS_MIN_W = 186`、`_SEARCH_FIELDS_GAP = 4`、`_SEARCH_FIELDS_PE = 2`、`_SEARCH_ICON = 16`、`_SEARCH_CLOSE_ICON = 13`、`_SEARCH_CLOSE_BTN = 44`、`_SEARCH_ZOOM_SAFE_FONT = 16`、`_SEARCH_FIELDS_TRAVEL = -6`、`_SEARCH_OPEN_MS = 370`、`_SEARCH_EXIT_MS = 110`、`_REDUCED_MS = 120`。
- **辅助函数**：`resolveFloatingDockWide(width)`（≥ 640）、`resolveFloatingDockLabel(ariaLabel, locale)`（非空显式值优先，`zh*` → 悬浮导航栏，否则 Floating navigation dock）、`resolveFloatingDockSearchPlaceholder(locale, placeholder)`（显式 `searchPlaceholder` 即使为空也优先，否则 搜索... / Search...）、`resolveFloatingDockCloseLabel(locale)`（关闭搜索 / Close search）、`resolveFloatingDockBadge(badge)`（`true` → `{kind: "dot"}`，有限正数向下取整后 > 0 → `{kind: "count", text}` 且超过 99 为 `99+`，否则 `{kind: "none"}`）、`resolveFloatingDockSearchFontSize(width, captionSize)`（640pt 下 16，以上 caption）、`resolveFloatingDockSearchMotion(state)`（`{reduced, instant, openMs, exitMs}`：正常 370/110、减弱 120/120、瞬时 0/0）。
- **Look**（`floatingDockLook(options)`）：响应式 `showLabels`、`wide`、`rtl`（RTL 语言）、`label`、`searchPlaceholder`、`closeSearchLabel`、`searchOpen`、`openMs`、`exitMs`、`wrapStyle`、`navStyle`、`listStyle`、`itemStyle(state)`、`itemHoverStyle(state)`、`pillStyle`、`iconSlotStyle`、`iconTint(state)`、`labelStyle(state)`、`badgeDotStyle`、`badgeCountStyle`、`badgeTextStyle`、`tooltipBubbleStyle`、`tooltipLabelStyle`、`searchCapsuleStyle`、`searchInnerStyle(open)`、`searchButtonStyle(open)`、`searchButtonHoverStyle`、`buttonActiveStyle`、`searchIconTint(open)`、`fieldsStyle`、`fieldsMotionStyle(phase)`、`inputStyle(windowWidth)`、`inputFocusStyle`、`closeButtonStyle(hovered)`、`closeIconTint(hovered)`、`focusVisibleStyle`。
- **选中**：按压标签或使用方向键 / Home / End 移动键盘焦点（NSH `Tabs` roving 焦点、自动激活、跳过禁用标签、支持 RTL）即选中；仅当 id 与 `activeId` 不同时调用 `onChange(id)`。禁用标签拒绝按压（`ERR_NSH_TEST_DISABLED`）、不可聚焦、朗读为禁用、降至 0.45 且不渲染内容。
- **搜索胶囊**：`searchOpen` 可受控或由停靠栏自行管理；切换按钮打开（字段挂载后聚焦输入）或重新聚焦。输入更新 `searchValue`（受控）或内部查询并调用 `onSearchChange(value)`。Escape——经 NSH `keymap` 为聚焦输入绑定——关闭按钮或外部关闭会清空查询并关闭；字段行打开时挂载（`entering` → 一帧后 `shown`），退出时长后卸载（`exiting` → `hidden`）。`onSearchOpenChange(open)` 在停靠栏驱动的开关时触发。
- **差异说明**：停靠栏为 `View` 行加 `nsh/base` `Tabs`/`Tab`，而非 `<nav><button role="tab">` 加 `motion.span layoutId` 胶囊，激活胶囊为 `Tabs` 的 `indicatorStyle`（原生指示器弹簧）而非 `layoutId` 胶囊；不复刻指针拖动扫过切换、速度拉伸的滑行胶囊、邻近标签放大镜与激活胶囊光标高光（改为按压 / 键盘选中；可用非激活标签显示 `tone-hover` 填充）；搜索字段以由 `entering` / `shown` / `exiting` 阶段驱动的 CSS 过渡（`opacity` + `translateX`）实现，而非 `motion.div` 与 `AnimatePresence`；关闭按钮为 `Button` 加 `x` 图标（悬停填充、经 `activeStyle` 的 0.95 按压缩放）；搜索输入的 `tone-input-focus` 轮廓为 NSH 聚焦环（`inputFocusStyle`）；纯图标提示通过 `Tab` 的 `tooltip` 属性直接挂载 NSH `Tooltip`（无 `ToneTooltipProvider` 包裹）；不播放选中触感（库不导入 `nsh/mobile`，遵守 TONE-024）；无 `data-tone-glass-*` 属性；禁用透明度 0.45（审计下限）而非 40%；`class` / `className` / `testID` / `style` / `navStyle` / `searchStyle` 为 NSH 新增。

## 无障碍

- 导航胶囊为 `navigation` 地标，名称取 `ariaLabel` 或 悬浮导航栏 / Floating navigation dock；其内 `tablist` 持有每项一个 `tab`，带选中与禁用状态。带标签的标签以其文本命名；纯图标标签带 `accessibilityLabel` = label 并附加相同文本的提示气泡。
- 数字角标文本并入标签名称（如 `12 Explore`）；布尔圆点对无障碍隐藏。
- 搜索切换为以占位符命名的 `button`，`expanded` 反映打开状态；关闭按钮为名称 关闭搜索 / Close search 的 `button`；输入以占位符命名。
- 标签、搜索切换、输入与关闭按钮带聚焦环；标签与圆形按钮均为 44pt。

## API —— `ToneFloatingDock`

| 属性 | 类型 | 说明 |
|---|---|---|
| `items` | `ReadonlyArray<ToneFloatingDockItem>` | 按顺序排列的标签：`id`、`label`、可选 `icon`（内置 Lucide 名称或节点）、`badge`（`number \| boolean`）、`disabled` |
| `activeId` | `string` | 受控选中标签 id |
| `onChange` | `(id: string) => void` | 选中新 id 时调用（重复按当前项不调用） |
| `searchable` | `boolean = false` | 在导航胶囊旁附带变形搜索胶囊 |
| `searchOpen` | `boolean` | 受控搜索打开状态；省略则由停靠栏自行管理 |
| `onSearchOpenChange` | `(open: boolean) => void` | 搜索胶囊打开或关闭时调用 |
| `searchValue` | `string` | 受控查询文本；否则停靠栏保留自身查询 |
| `onSearchChange` | `(value: string) => void` | 查询文本变化时调用（清空时为空串） |
| `searchPlaceholder` | `string` | 搜索占位符及切换/输入名称（默认 搜索... / Search...） |
| `showLabels` | `boolean = true` | 在图标旁显示 13pt 标签；`false` → 纯图标标签附提示 |
| `trailingAction` | `JSX.Element \| JSX.Element[]` | 渲染在胶囊之后 |
| `ariaLabel` | `string \| null` | 导航地标朗读名称（默认 悬浮导航栏 / Floating navigation dock） |
| `locale` | `string` | 内置文案语言与 RTL 镜像 |
| `class` / `className` | `string` | 追加到停靠行的额外类 |
| `testID` | `string` | 停靠行根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的停靠行附加样式 |
| `navStyle` | `ViewStyle` | 最后合并的导航胶囊附加样式 |
| `searchStyle` | `ViewStyle` | 最后合并的搜索胶囊附加样式 |

### testID 后缀

- 行：裸 `testID`；导航胶囊：`-nav`；标签列表：`-tabs`；标签：`-tab-<id>`；图标槽：`-tab-<id>-icon`；文本：`-tab-<id>-label`；圆点：`-tab-<id>-badge-dot`；计数：`-tab-<id>-badge`（文本 `-tab-<id>-badge-text`）；提示（纯图标标签）：`-tab-<id>-tooltip`（文本 `-tab-<id>-tooltip-label`）；搜索胶囊：`-search`；内行：`-search-inner`；切换：`-search-toggle`；字段行：`-search-fields`；输入：`-search-input`；关闭按钮：`-search-close`。

## Look 导出与纯函数

`packages/tone/src/looks/floating-dock.ts`：

- 类型：`FloatingDockItemState`、`FloatingDockBadgeState`、`FloatingDockSearchPhase`、`FloatingDockLookOptions`。
- 常量：`FLOATING_DOCK_*`（见上）。
- 函数：`resolveFloatingDockWide`、`resolveFloatingDockLabel`、`resolveFloatingDockSearchPlaceholder`、`resolveFloatingDockCloseLabel`、`resolveFloatingDockBadge`、`resolveFloatingDockSearchFontSize`、`resolveFloatingDockSearchMotion`、`floatingDockLook(options)`。
- `packages/tone/src/ui/floating-dock.tsx` 另导出 `ToneFloatingDock`、`ToneFloatingDockProps`、`ToneFloatingDockItem`、`FloatingDock` / `FloatingDockProps` 别名与默认导出，并重导出上述常量、函数与类型。
