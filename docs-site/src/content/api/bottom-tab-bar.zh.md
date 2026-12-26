---
title: 底部标签栏
description: "ToneBottomTabBar —— Tone UI 的底部导航，适配到 NSH `nsh/base` `Tabs`/`Tab`（桶 A）：非交互外层（`pointer-events: none`）带 6pt 顶部内距、安全区侧边距 `max(12, 安全区左右)` 与底部内距 `max(10, 安全区底部)`——默认吸底（`zIndex: tone-z-dock` 40），`position=\"fixed\"` 经 NSH `Overlay` 停靠，`static` 为相对定位——居中放置浮动玻璃胶囊（`popover` 纸面、浅色 1pt `tone-border` / 深色 `tone-border-strong`、`shadowPopover`、9999 连续胶囊圆角、6pt 内距、`maxWidth: 380`、最小高 `tone-mobile-tabbar-h` 56pt、`overflow: visible` 容纳角标）。非 `static` 时胶囊之后有 `-edge` 底部羽化层（`tone-bg` 底洗 `to top 82% → 52% 处 42% → 透明`，支持背景模糊的平台另加四段阶梯切片 0.5 / 1.5 / 4+135% / 8+150%）。`role=\"navigation\"` 地标（`Main navigation` / `主导航` 或 `ariaLabel`）内，`role=\"tablist\"` 等分列网格（`repeat(N, minmax(0, 1fr))`、4pt 间距）容纳最小 44pt 的标签（胶囊圆角、4×4pt 内距、2pt 间距），含 20pt 图标盒（16pt 图标，激活 ink / 非激活 `tone-text-secondary`）、13pt 单行标签（激活 600 ink、非激活 500 secondary）与角标：`true` 在图标盒逻辑末端 −4pt、顶部 −2pt 绘制 6pt `tone-accent` 圆点；正数在末端 −10pt、顶部 −6pt 绘制最小 18pt 的 `tone-accent-solid` 胶囊，内含 `on-accent` 12pt/600 等宽数字（超过 99 显示 `99+`）。激活胶囊（`-pill`）即 Tabs 指示器——实底纸面（浅色 `surface` / 深色 `elevated`、1pt `tone-border` / 深色 `tone-border-strong`、`shadowXs`、胶囊圆角、在选中标签内绝对填充），由原生放在选中标签上并在完整动效下于标签之间以 snappy 弹簧（520/38/0.9）滑行。禁用标签降至 0.45（TONE-022 下限；Tone 为 40%）且拒绝按压；NSH `Tabs` roving 焦点以方向键 / Home / End 移动（支持 RTL）并自动激活选中；选中新标签时调用 `onChange(id)`。"
order: 154
group: core
---

# 底部标签栏

`ToneBottomTabBar` 是 Tone 的**底部标签栏**（目录名 Bottom Tab Bar 底部标签栏，导出 `ToneBottomTabBar`，注册项 `mobile`，源模块 `mobile.tsx`）。Tone 以 `pointer-events-none` 外层（`sticky`/`fixed` 贴底 0、`z-index: var(--tone-z-dock)`）加安全区内距与 `ToneEdgeBlurLayer edge="bottom"`（位于胶囊之后），承载 `<nav>` `tone-glass-floating` 胶囊（`rounded-pill`、`border`、`p-1.5`、`max-w-[380px]`、`min-h-[var(--tone-mobile-tabbar-h)]`），内部为 `role="tablist"` CSS 网格的 `<button role="tab">`；激活项带 `motion.span layoutId` 胶囊（`tone-glass-pill-active`），以 snappy 弹簧在标签间滑行。在 NSH 上，`looks/bottom-tab-bar.ts` 承载归一化与文案辅助、几何常量与 `bottomTabBarLook`；`ui/bottom-tab-bar.tsx` 组合 `View`、`nsh/base` 的 `Tabs`/`Tab`（roving 键盘焦点、tab/tablist 角色、选中状态，以及用作滑行激活胶囊的原生 Tabs 指示器）、`Overlay`（`fixed`）、`ToneIcon` 与边缘羽化辅助。为此导航组新增四个 Lucide 图标：`house`、`compass`、`message-square`、`user`（子集现为 67）。

`looks/bottom-tab-bar.ts` 导出类型、常量、辅助函数与 `bottomTabBarLook`；`ui/bottom-tab-bar.tsx` 渲染组件并重导出它们。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 外层包装（`testID`） | 非交互（`pointerEvents: "none"`）、行居中、`width: 100%`、`paddingTop: 6`、`paddingLeft/Right: max(12, 安全区左右)`、`paddingBottom: max(10, 安全区底部)`；`sticky`（默认）→ `position: sticky, bottom: 0, zIndex: tone-z-dock`（40）；`fixed` → 经 NSH `Overlay`（`left: 0, right: 0, bottom: 0`）渲染且包装为 `relative`（无 CSS fixed 定位，遵守 TONE-021）；`static` → `relative`、无 z-index、无羽化层；附加 `style` 最后合并 |
| 边缘羽化（`-edge`） | 仅 `position !== "static"`：包装内胶囊之后的绝对填充（`zIndex: 0`）、`pointerEvents: "none"`、`overflow: hidden`、对无障碍隐藏。支持背景模糊的平台：无底洗，四个 `-edge-slice-N` 子层带 `backdropFilter: progressiveBlurSliceFilter(slice)` 与 `maskImage: progressiveBlurSliceMask("bottom", slice)`（0.5 / 1.5 / 4+135% / 8+150%，遮罩 75/100、50/82、30/62、14/44）。无背景模糊的平台（Linux、终端、GPUI）：`tone-bg` 底洗 `linear-gradient(to top, 82% 0%, 42% 52%, transparent 100%)` 且无切片 |
| 胶囊导航（`-nav`） | `role="navigation"`，名称取 `ariaLabel` ?? 主导航 / Main navigation；`position: relative`、`zIndex: 1`、`pointerEvents: "auto"`、`width: 100%`、`maxWidth: 380`、`minHeight: tone-mobile-tabbar-h`（56pt）、`padding: 6`、9999 连续胶囊圆角、1pt `tone-border`（浅色 `#e8e8ebff` / 深色 `tone-border-strong` `#3f3f44ff`）、`popover` 底（浅色 `#ffffffff` / 深色 `#1d1d20ff`）、`shadowPopover`（浅色 `0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c`；深色 `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057`）、`overflow: visible` |
| 标签列表（`-tabs`） | `nsh/base` `Tabs`，`orientation="horizontal"`，`indicatorStyle` 即激活胶囊：`position: relative`、`zIndex: 10`、`display: grid`、`gridTemplateColumns: repeat(N, minmax(0, 1fr))`、`gap: 4`、`alignItems: stretch`、`direction` 随语言取 `ltr` / `rtl`；`role="tablist"` |
| 标签（`-tab-<id>`） | `nsh/base` `Tab`（`tab` 角色、选中/禁用状态、按压与键盘）：`position: relative`、列居中、`minHeight: 44`、`gap: 2`、`paddingHorizontal: 4`、`paddingVertical: 4`、连续胶囊圆角；禁用 → `opacity: 0.45`；聚焦环 `focusVisibleStyle` |
| 激活胶囊（Tabs 指示器，`-pill`） | 由 NSH `Tabs` 放在选中标签上的实底纸面胶囊：绝对填充、胶囊圆角、`overflow: hidden`、1pt `tone-border`（深色 `tone-border-strong`）、浅色 `surface` 底（`#ffffffff`）/ 深色 `elevated` 底、`shadowXs`（浅色 `0 1px 2px 0 #09090b0a` / 深色 `0 1px 2px 0 rgba(0,0,0,0.28)`）、`pointerEvents: "none"`、颜色过渡 110ms `out`；完整动效下在标签间以 snappy 弹簧（520/38/0.9）滑行，减弱动效直接移动 |
| 图标盒（`-icon`） | 顶部 `20×20`pt、`position: relative`（角标锚点）、居中、`overflow: visible`；默认 16pt `square` 图标；内置图标名按激活 `tone-ink` / 非激活 `tone-text-secondary` 着色；自定义节点原样渲染 |
| 标签文本（`-label`） | 13pt（`toneText.sm`）、行高 16pt、单行省略、居中；激活 `tone-ink` 600，非激活 `tone-text-secondary` 500 |
| 角标圆点（`-badge-dot`） | `badge === true`：图标盒逻辑 `end: -4`、`top: -2` 的 6pt 圆点，`tone-accent` 填充（浅色 ink / 深色近白） |
| 计数角标（`-badge`，文本 `-badge-text`） | 正数 `badge`：`end: -10`、`top: -6` 的高 18pt / 最小宽 18pt 胶囊，左右内距 4pt、胶囊圆角、`tone-accent-solid` 填充（浅色 ink / 深色近白）；文本 12pt/600 `on-accent` 等宽数字，超过 99 显示 `99+`；`0`、负数或 `false` 不渲染 |

## 逻辑与行为

- **常量**：`BOTTOM_TAB_BAR_FIXED`、`BOTTOM_TAB_BAR_DEFAULT_POSITION = "sticky"`、`BOTTOM_TAB_BAR_POSITIONS`、`BOTTOM_TAB_BAR_MAX_WIDTH = 380`、`BOTTOM_TAB_BAR_SPACE = 6`、`BOTTOM_TAB_BAR_PAD = 6`、`BOTTOM_TAB_BAR_GAP = 4`、`BOTTOM_TAB_BAR_ITEM_MIN_HEIGHT = 44`、`BOTTOM_TAB_BAR_ITEM_PAD_X = 4`、`BOTTOM_TAB_BAR_ITEM_PAD_Y = 4`、`BOTTOM_TAB_BAR_ITEM_GAP = 2`、`BOTTOM_TAB_BAR_ICON_BOX = 20`、`BOTTOM_TAB_BAR_ICON_SIZE = 16`、`BOTTOM_TAB_BAR_LABEL_SIZE = 13`、`BOTTOM_TAB_BAR_LABEL_LINE_HEIGHT = 16`、`BOTTOM_TAB_BAR_LABEL_WEIGHT = 500`、`BOTTOM_TAB_BAR_LABEL_WEIGHT_ACTIVE = 600`、`BOTTOM_TAB_BAR_BADGE_DOT_SIZE = 6`、`BOTTOM_TAB_BAR_BADGE_DOT_END = -4`、`BOTTOM_TAB_BAR_BADGE_DOT_TOP = -2`、`BOTTOM_TAB_BAR_BADGE_HEIGHT = 18`、`BOTTOM_TAB_BAR_BADGE_MIN_WIDTH = 18`、`BOTTOM_TAB_BAR_BADGE_PAD_X = 4`、`BOTTOM_TAB_BAR_BADGE_END = -10`、`BOTTOM_TAB_BAR_BADGE_TOP = -6`、`BOTTOM_TAB_BAR_BADGE_FONT_SIZE = 12`、`BOTTOM_TAB_BAR_BADGE_FONT_WEIGHT = 600`、`BOTTOM_TAB_BAR_BADGE_MAX = 99`、`BOTTOM_TAB_BAR_DISABLED_OPACITY = 0.45`、`BOTTOM_TAB_BAR_WRAP_PAD_TOP = 6`、`BOTTOM_TAB_BAR_WRAP_PAD_X = 12`、`BOTTOM_TAB_BAR_WRAP_PAD_BOTTOM = 10`、`BOTTOM_TAB_BAR_PILL_OPACITY = 1`、`BOTTOM_TAB_BAR_SPRING`（520/38/0.9）。
- **辅助函数**：`resolveBottomTabBarPosition`（未知 → `sticky`）、`resolveBottomTabBarLabel(ariaLabel, locale)`（非空显式值优先，`zh*` → 主导航，否则 Main navigation）、`resolveBottomTabBarDirection(locale)`（RTL 前缀 → `"rtl"`，否则 `"ltr"`）、`resolveBottomTabBarBadge(badge)`（`true` → `{kind: "dot"}`，有限正数向下取整后 > 0 → `{kind: "count", text}` 且超过 99 为 `99+`，否则 `{kind: "none"}`）、`bottomTabBarSidePadding(inset)` = `max(12, inset)`、`bottomTabBarBottomPadding(inset)` = `max(10, inset)`。
- **Look**（`bottomTabBarLook(options)`）：响应式 `position`、`rtl`、`label`、`showEdge`、`pillMotion`（仅完整动效）、`isFixed`、`wrapStyle`、`overlayStyle`、`edgeLayerStyle`、`edgeSliceStyle(index)`、`edgeSliceCount`（经 `glassBackdropSupported()`，支持背景模糊的平台为 4，否则 0）、`navStyle`、`listStyle`、`itemStyle(state)`、`pillStyle`、`iconBoxStyle`、`iconTint(state)`、`labelStyle(state)`、`badgeDotStyle`、`badgeCountStyle`、`badgeTextStyle`、`focusVisibleStyle`。
- **选中**：按压标签或使用方向键 / Home / End 移动键盘焦点（NSH `Tabs` roving 焦点、自动激活、跳过禁用标签、支持 RTL）即选中；仅当 id 与 `activeId` 不同时调用 `onChange(id)`。
- **禁用**：禁用标签拒绝按压（`ERR_NSH_TEST_DISABLED`）、不可聚焦、朗读为禁用并降至 0.45。
- **差异说明**：胶囊为 `role="navigation"` 的 `View`，内含 `nsh/base` `Tabs`/`Tab`，而非 `<nav><button role="tab">`；滑行激活胶囊为 `Tabs` 的 `indicatorStyle`（原生共享指示器弹簧），而非 `motion.span layoutId`；底部边缘羽化为真实 `-edge` 子层与四个 `-edge-slice-N` 子层，而非 `z-index: -1` 的 `.tone-edge-blur-bottom` span；`fixed` 经 NSH `Overlay` 停靠（无 CSS fixed 定位，遵守 TONE-021）；无 `data-tone-glass-*` 属性；不播放 Tone 的选中触感，因为库不导入 `nsh/mobile` 平台目标（TONE-024）——`haptic` / `sound` 为兼容属性，触感由宿主应用处理；禁用透明度为 0.45（审计下限）而非 Tone 的 40%；`persistViewTransition` 接受并忽略；自定义图标节点不自动着色；`class` / `className` / `testID` / `style` / `ariaLabel` / `locale` 为 NSH 新增。

## 无障碍

- 胶囊为 `navigation` 地标，名称取 `ariaLabel` 或 主导航 / Main navigation；其内 `tablist` 持有每项一个 `tab`，带选中与禁用状态。
- 标签名称即其自身文本（数字角标文本并入名称，如 `12 Inbox`；布尔圆点对无障碍隐藏）。焦点为 roving 单停靠点；方向键、Home、End 移动并选中。
- 边缘羽化层及切片对无障碍隐藏且不接指针事件；激活胶囊为指示器对无障碍隐藏。
- 标签带双环聚焦阴影且高度至少 44pt。

## API —— `ToneBottomTabBar`

| 属性 | 类型 | 说明 |
|---|---|---|
| `items` | `ReadonlyArray<ToneBottomTabItem>` | 按顺序排列的标签：`id`、`label`、可选 `icon`（内置 Lucide 名称或节点）、`badge`（`number \| boolean`）、`disabled` |
| `activeId` | `string` | 受控选中标签 id |
| `onChange` | `(id: string) => void` | 选中新 id 时调用（重复按当前项不调用） |
| `position` | `"sticky" \| "fixed" \| "static" = "sticky"` | 吸底 `z-index: tone-z-dock`；`fixed` 经 `Overlay` 停靠；`static` 相对定位且无羽化层 |
| `persistViewTransition` | `boolean = false` | 兼容属性；NSH 忽略 |
| `ariaLabel` | `string \| null` | 导航地标朗读名称（默认 主导航 / Main navigation） |
| `locale` | `string` | 默认地标名称语言（`zh*` → 主导航）与 RTL 镜像 |
| `haptic` | `boolean` | 兼容属性；库内无触感 |
| `sound` | `boolean` | 兼容属性；忽略 |
| `class` / `className` | `string` | 追加到外层的额外类 |
| `testID` | `string` | 外层根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的外层附加样式 |

### testID 后缀

- 外层：裸 `testID`；停靠层（仅 fixed）：`-overlay`；边缘羽化：`-edge`；切片（支持背景模糊的平台）：`-edge-slice-0` … `-edge-slice-3`；导航胶囊：`-nav`；标签列表：`-tabs`；标签：`-tab-<id>`；图标盒：`-tab-<id>-icon`；文本：`-tab-<id>-label`；圆点：`-tab-<id>-badge-dot`；计数：`-tab-<id>-badge`（文本 `-tab-<id>-badge-text`）。

## Look 导出与纯函数

`packages/tone/src/looks/bottom-tab-bar.ts`：

- 类型：`ToneBottomTabBarPosition`、`BottomTabBarBadgeState`、`BottomTabBarItemState`、`BottomTabBarLookOptions`。
- 常量：`BOTTOM_TAB_BAR_*`（见上）。
- 函数：`resolveBottomTabBarPosition`、`resolveBottomTabBarLabel`、`resolveBottomTabBarDirection`、`resolveBottomTabBarBadge`、`bottomTabBarSidePadding`、`bottomTabBarBottomPadding`、`bottomTabBarLook(options)`。
- `packages/tone/src/ui/bottom-tab-bar.tsx` 另导出 `ToneBottomTabBar`、`ToneBottomTabBarProps`、`ToneBottomTabItem`、`BottomTabBar` / `BottomTabBarProps` 别名与默认导出，并重导出上述常量、函数与类型。
