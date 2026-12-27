---
title: 移动端导航栏
description: "ToneMobileHeader —— Tone UI 的移动端导航栏，适配到 NSH View（`View` + `nsh/base` Button）：顶栏（`role=\"header\"`）使用实底栏纸面（`tone-bg` 底、栏细线阴影、可选 1pt `tone-rail` 底边）、最小高度 52pt（`tone-mobile-header-h`）、满宽、行居中且槽位间距 8pt、两侧安全区边距 `max(12, 安全区左右)`，默认吸顶（`zIndex: tone-z-header` 30），`sticky={false}` 为相对定位，`safeTop` 可选加顶部安全区内边距；内容之后有 `-edge` 顶部羽化层（`tone-bg` 渐变 82% → 52% 处 42% → 透明，加在支持背景模糊的平台上的四段阶梯背景切片 0.5 / 1.5 / 4+135% / 8+150%）；`onBack` 给出且未传 `left` 时渲染 `chevron-left` 返回按钮（44×44pt、`radii.md` 10pt 圆角、左右内边距 4pt、18pt 墨色图标且 RTL 镜像、悬停 `tone-hover` 填充、名称 返回 / Back）；标题块（15pt/600 墨色、−0.015em 字距、13pt muted 副标题、单行）在有前置槽位（或 `align=\"center\"`）时居中、否则左对齐，传入 `onTitleClick` 后成为最小 44pt 的按压按钮；居中布局两侧各保留 44pt 最小槽位。"
order: 153
group: core
---

# 移动端导航栏

`ToneMobileHeader` 是 Tone 的**移动端导航栏**（目录名 Mobile Header 移动端导航栏，导出 `ToneMobileHeader`，注册项 `mobile`，源模块 `mobile.tsx`）。Tone 用 `<header>` 加 `tone-glass-bar`、吸顶 `top: 0` 且 `z-index: var(--tone-z-header)`、`ToneEdgeBlurLayer`（四段阶梯背景切片叠加 `tone-bg` 渐变底洗、`z-index: -1`）、带 `ChevronLeft` 的左侧返回 `<button>`、居中或左对齐标题块（提供 `onTitleClick` 时可点击）以及尾部槽位实现。在 NSH 上，`looks/mobile-header.ts` 承载对齐 / 返回名称 / 侧边距 / 文案辅助、尺寸常量与 `mobileHeaderLook`（栏样式、边缘羽化层与切片样式、槽位、标题 / 副标题文本、标题按钮、返回按钮、聚焦环）；`ui/mobile-header.tsx` 组合 `View`、`Button`（`nsh/base`）、`ToneIcon` 与 `signal`（桶 A：View）。无需新增图标（`chevron-left` 已在子集中；仍为 63 个）。

`looks/mobile-header.ts` 导出类型、常量、辅助函数与 `mobileHeaderLook`；`ui/mobile-header.tsx` 渲染组件并重导出它们。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 栏根（`testID`） | `role="header"`；隔离 `zIndex: tone-z-header`（30）；行居中、`width: 100%`；最小高度 `tone-mobile-header-h`（52pt）；`gap: 8`；`paddingLeft/Right: max(12, 安全区左右)`；`safeTop` 追加 `paddingTop: 安全区顶部`；`tone-bg` 底（浅色 `#ffffffff` / 深色 `#0a0a0b`）；`finishes.glass.barShadow`（浅色 `0 1px 0 0 #09090b0a` / 深色 `0 1px 0 0 #ffffff0f`）；`bordered`（默认 true）加 1pt `tone-rail` 底边（浅色 `#09090b11` / 深色 `#ffffff14`）；`sticky`（默认 true）→ `position: sticky, top: 0`，否则 `relative`；附加 `style` 最后合并 |
| 边缘羽化（`-edge`） | 栏内绝对填充（top 0 / bottom 0、`zIndex: 0`，位于栏纸面之上、内容之下）、`pointerEvents: "none"`、`overflow: hidden`、对无障碍隐藏。支持背景模糊的平台：无底洗，四个 `-edge-slice-N` 子层，各为带 `backdropFilter: progressiveBlurSliceFilter(slice)` 与 `maskImage: progressiveBlurSliceMask("top", slice)` 的绝对填充。无背景模糊的平台（Linux、终端、GPUI）：`tone-bg` 渐变底洗（`82%` → `52%` 处 `42%` → 透明）且不渲染切片 |
| 左侧槽位（`-left`） | 返回按钮容器或自定义 `left` 节点：行、起始对齐、`flexShrink: 0`，居中布局时 `minWidth: 44`（左对齐时收缩包裹） |
| 返回按钮（`-back`） | 未传 `left` 且给出 `onBack` 时：`Button`，高 44pt、`minWidth: 44`、`radii.md`（10pt）圆角、`paddingHorizontal: 4`、`gap: 2`、`tone-ink` 图标、`background-color` 过渡 110ms `out`；悬停 → `tone-hover` 填充（浅色 `#09090b0a`，深色为 6.5% 墨色）；名称 = `backLabel` ?? 返回 / Back；图标 `-back-icon` 18pt `chevron-left`（`strokeWidth 1.5` absolute，RTL 下 `scaleX(-1)` 镜像） |
| 标题块（`-title-block`） | 增长中间列（`flexGrow: 1`、`flexShrink: 1`、`minWidth: 0`），居中布局 `alignItems: center` / 左对齐 `flex-start` |
| 标题（`-title`） | 15pt/600 `tone-ink`、行高 20pt、字距 `−0.015em`（15pt 时 −0.225pt）、单行；字符串 → `Text`，节点 → `View` 包裹。居中布局 `textAlign: center` |
| 副标题（`-subtitle`） | 13pt/400 `tone-text-muted`、行高 18pt、单行；字符串 → `Text`，节点 → `View` 包裹 |
| 标题按钮（`-title-button`） | 传入 `onTitleClick` 时：包围标题块的 `Button`，`minHeight: 44`、`maxWidth: 100%`、列居中、`radii.md` 圆角、`paddingHorizontal: 6`、`paddingVertical: 2`、悬停 → `tone-hover` 填充、`background-color` 过渡 110ms；与标题块对齐（居中或起始）；字符串标题作为名称 |
| 右侧槽位（`-right`） | 尾部行、`justifyContent: flex-end`、`gap: 4`、`flexShrink: 0`，居中布局时 `minWidth: 44`；居中布局无 `right` 节点时以空的 `-right-spacer` 占位，居中布局无前置槽位时以 `-left-spacer` 占位 |
| 聚焦 | 返回按钮与标题按钮的 `focusVisibleStyle` 双环聚焦阴影 |

## 逻辑与行为

- **常量**：`MOBILE_HEADER_DEFAULT_HEIGHT = 52`、`MOBILE_HEADER_GAP = 8`、`MOBILE_HEADER_SIDE_PAD = 12`、`MOBILE_HEADER_ICON_BUTTON = 44`、`MOBILE_HEADER_ICON_MIN_WIDTH = 44`、`MOBILE_HEADER_BACK_ICON = 18`、`MOBILE_HEADER_BACK_PAD_X = 4`、`MOBILE_HEADER_BACK_GAP = 2`、`MOBILE_HEADER_TITLE_GAP = 0`、`MOBILE_HEADER_RIGHT_GAP = 4`、`MOBILE_HEADER_TITLE_PAD_X = 6`、`MOBILE_HEADER_TITLE_PAD_Y = 2`、`MOBILE_HEADER_BORDER_WIDTH = 1`、`MOBILE_HEADER_HEADING_TRACKING = -0.015`、`MOBILE_HEADER_SLOTS_MIN = 44`。
- **辅助函数**：`resolveMobileHeaderAlign(align, hasLeft)`（显式优先；有前置槽位默认 `"center"`，否则 `"left"`）、`resolveMobileHeaderBackLabel(backLabel, locale)`（非空 `backLabel` → `zh*` 为返回，否则 Back）、`mobileHeaderSidePadding(inset)` = `max(12, inset)`（非有限值 → 12）。
- **Look**（`mobileHeaderLook(options)`）：响应式 `hasLeft`、`align`、`sticky`、`bordered`、`safeTop`、`rtl`（RTL 语言）、`minHeight`（`toneNum("tone-mobile-header-h")`）、`backLabel`、`rootStyle`、`edgeLayerStyle`、`edgeSliceStyle(index)`、`edgeSliceCount`（经 `glassBackdropSupported()`，支持背景模糊的平台为 4，否则 0）、`leftSlotStyle`、`titleBlockStyle`、`titleStyle`、`subtitleStyle`、`titleButtonStyle(hovered)`、`backButtonStyle(hovered)`、`backIconTint`、`rightSlotStyle`、`focusVisibleStyle`。
- **差异说明**：栏为带 `role="header"` 的 `View`（NSH 无 `<header>` 元素），不设 `data-tone-surface` / `data-tone-glass-*` 属性；边缘羽化为真实子层（`-edge` 内四个 `-edge-slice-N`，在 NSH 支持处以 `backdropFilter` / `maskImage` 绑定），而非 `z-index: -1` 的 `.tone-edge-blur-top` span；返回按钮与标题按钮为 `nsh/base` `Button`，悬停填充由 `onMouseEnter` / `onMouseLeave` 驱动而非 CSS `:hover`；`persistViewTransition` 为兼容属性并在 NSH 忽略（NSH 无 CSS view-transition 名称）；`safeTop` 使用平台安全区 `safeArea().top`；无 tone-glass 嵌套（`insideGlass`）对应物——栏恒为实底栏纸面；`class` / `className` / `testID` / `style` 为 NSH 新增。

## 无障碍

- 栏为 `header`；返回按钮为带名称的 `button`（`backLabel` → 返回 / Back），标题按钮为以字符串标题命名的 `button`，自定义 `left` / `right` 控件保留各自角色。
- 边缘羽化层及其切片对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`）且不接指针事件；返回图标容器仅含图标。
- 返回按钮与标题按钮带聚焦环，且高度均至少 44pt。

## API —— `ToneMobileHeader`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `string \| JSX.Element \| JSX.Element[]` | 导航栏标题 |
| `subtitle` | `string \| JSX.Element \| JSX.Element[]` | 标题下的可选副标题 |
| `left` | `JSX.Element \| JSX.Element[]` | 前置槽位；优先于 `onBack` |
| `right` | `JSX.Element \| JSX.Element[]` | 尾部操作槽位 |
| `onBack` | `() => void` | 未传 `left` 时渲染返回按钮 |
| `onTitleClick` | `() => void` | 使标题块成为可按压按钮 |
| `backLabel` | `string` | 返回按钮朗读名称（默认 返回 / Back） |
| `align` | `"center" \| "left"` | 默认：有前置槽位（left/back）为 `center`，否则 `left` |
| `sticky` | `boolean = true` | 吸顶 `top: 0`、`z-index: tone-z-header`；`false` → 相对定位 |
| `bordered` | `boolean = true` | 绘制 1pt `tone-rail` 底边 |
| `safeTop` | `boolean = false` | 加入顶部安全区内边距 |
| `persistViewTransition` | `boolean = false` | 兼容属性；NSH 忽略 |
| `locale` | `string` | 默认返回名称（`zh*` → 返回）与 RTL 镜像 |
| `class` / `className` | `string` | 追加到栏的额外类 |
| `testID` | `string` | 栏根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的根附加样式 |

### testID 后缀

- 栏：裸 `testID`；边缘羽化：`-edge`；切片（支持背景模糊的平台）：`-edge-slice-0` … `-edge-slice-3`；左侧槽位：`-left`；返回按钮：`-back`（图标：`-back-icon`）；标题块：`-title-block`；标题：`-title`（设置 `onTitleClick` 时位于标题按钮内）；标题按钮：`-title-button`；副标题：`-subtitle`；右侧槽位：`-right`；居中布局占位：`-left-spacer`、`-right-spacer`。

## Look 导出与纯函数

`packages/tone/src/looks/mobile-header.ts`：

- 类型：`ToneMobileHeaderAlign`、`MobileHeaderLookOptions`。
- 常量：`MOBILE_HEADER_*`（见上）。
- 函数：`resolveMobileHeaderAlign`、`resolveMobileHeaderBackLabel`、`mobileHeaderSidePadding`、`mobileHeaderLook(options)`。
- `packages/tone/src/ui/mobile-header.tsx` 另导出 `ToneMobileHeader`、`ToneMobileHeaderProps`、`MobileHeader` / `MobileHeaderProps` 别名与默认导出，并重导出上述常量、函数与类型。
