---
title: App Shell 应用框架
description: "ToneAppShell — Tone UI 的标准应用框架，基于 NSH `View`、`Scroll`、`ToneSheet`、`ToneBottomTabBar`、`ToneIcon` 与 `ToneButton`（目录名 \"App Shell\" 应用框架，registry item `navigation`）：`tone-bg` 行布局，含可选桌面侧栏（`surface` 填充、1pt `tone-rail` 尾侧线、48pt 头部行、12pt 内边距滚动区、`subtle` 顶线页脚；240pt，折叠为 64pt），桌面主列（48pt 头部栏带 `subtle` 底线、居中内容井按 `maxWidth` 640/768/1024/1280pt 或 `full` 限宽、24pt 页面内边距）以及可选右侧检查器列（`surface` 填充、1pt `tone-border` 首侧线、48pt 头部带标题与 32pt 关闭按钮、16pt 内边距滚动区，关闭时宽度收为 0）；低于 768pt（或 `forceMobile`）切换为移动端布局：48pt 头部（菜单 / 返回、标题、副标题、右槽位）、侧栏进入左侧 `ToneSheet`、低于 1024pt 时检查器进入右侧 `ToneSheet`，可选 `ToneBottomTabBar`；zh / en 读屏文案与深色 token。"
order: 171
group: core
---

# App Shell 应用框架

`ToneAppShell` 是 Tone 的 **标准应用框架**（目录名 "App Shell" 应用框架，registry item `navigation`，Tone `shells.tsx` `ToneAppShell`）：整页骨架，含侧栏、顶部头部栏、居中主内容井、右侧检查器，以及移动端等价物（头部栏、侧栏抽屉 sheet、检查器 sheet、底部标签栏）。它是由 NSH 原语组合的模式：`looks/app-shell.ts` 提供常量、断点 / 宽度解析、zh / en 文案与 `appShellLook`；`ui/app-shell.tsx` 组合 `View`、`Scroll`、`ToneSheet`、`ToneBottomTabBar`、`ToneIcon` 与 signal。二者均从 `nsh-tone`（及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 根（`testID`） | `View` 行，`flex: 1`、`width: 100%`、`minWidth: 0`、`overflow: hidden`，`tone-bg` 填充；默认占满窗口高（`minHeight: windowSize().height`），`contained` 时改为 `height: 100%`（内部滚动）；额外 `style` 最后合并；`class` / `className` 作用于根 |
| 桌面侧栏（`-sidebar`） | 非移动端且给出 `sidebar` / `sidebarHeader` / `sidebarFooter` 之一时显示：宽度由 `resolveAppShellSidebarWidth` 解析（`sidebarWidth` 默认 240，`sidebarCollapsed` 时 64），`surface` 填充，1pt `tone-rail` 尾侧线，纵列。`-sidebar-header`：最小高 48pt，内边距 16 / 6pt，1pt `tone-border-subtle` 底线。`-sidebar-scroll`：`Scroll`，内边距 12pt。`-sidebar-footer`：内边距 12pt，1pt `tone-border-subtle` 顶线 |
| 主列（`-main-column`） | `flex: 1`、`minWidth: 0`，纵列（`contained` 时裁剪） |
| 桌面头部（`-header`） | `role="header"`，最小高 48pt，行，space-between，间距 8pt，左右内边距 16pt（无检查器触发器时 20pt），上下内边距 6pt，1pt `tone-border-subtle` 底线，`tone-bg` 填充；仅当给出 `header` 或存在 sheet 检查器触发器时渲染；当存在检查器且处于紧凑布局（< 1024pt）时，末尾是 44pt 检查器触发图标按钮（`sliders-horizontal`） |
| 主内容井（`-main`） | `flex: 1`、`width: 100%`、`alignSelf: center`，`maxWidth` 由 `resolveAppShellMaxWidth` 决定（`sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280，默认 `xl`；`full` 不限），默认页面内边距 24pt（移动端左右 16pt），`padded={false}` 时无内边距；`nativeID` = `mainId ?? tone-main-N`；应用 `mainClassName` |
| 桌面检查器（`-inspector`） | 非移动端、给出 `inspector` 且宽 ≥ 1024pt（或 `forceMobile={false}`）时显示：`role="region"`，`accessibilityLabel` = `inspectorTitle ?? "Inspector"`（`检查器`），`accessibilityState { expanded }`；打开时宽 `inspectorWidth`（默认 300，桌面默认打开），关闭时为 0；`surface` 填充，打开时 1pt `tone-border` 首侧线，裁剪纵列。`-inspector-header`：48pt 行，13pt / 600 墨色标题（`-inspector-title`），给出 `onInspectorClose` 时右侧 32pt 关闭按钮（`-inspector-close`，`x` 图标，`role="button"`）。`-inspector-scroll`：`Scroll`，内边距 16pt |
| 移动端头部（`-mobile-header`） | 移动端时显示：`role="header"`，最小高 48pt，行，间距 8pt，内边距 12 / 4pt，1pt `tone-border-subtle` 底线，`tone-bg` 填充。左槽位：`mobileHeaderLeft` 覆盖，或 44pt 返回按钮（`-back`，`arrow-left`，`onMobileBack`），或 44pt 菜单按钮（`-menu`，`menu`，打开侧栏 sheet；`accessibilityState { expanded }`）。中部：`mobileTitle`（`-mobile-title`，14pt / 600 墨色；缺省用 `header`）与 `mobileSubtitle`（`-mobile-subtitle`，13pt 弱化色）。右槽位：`mobileHeaderRight` 覆盖或检查器触发器（`-inspector-trigger`，`sliders-horizontal`，`accessibilityLabel` = `inspectorTitle ?? "Open inspector panel"`） |
| 侧栏 sheet（`-sidebar-sheet`） | 存在侧栏且 `mobileSidebarDrawer !== false` 时显示：左侧 `ToneSheet`（标题 `mobileSidebarTitle`），由 `mobileSidebarOpen` / `onMobileSidebarOpenChange` 或内部状态控制；主体含 `-sidebar-sheet-header` 与 `-sidebar-sheet-footer`（1pt `subtle` 线、10pt 内边距）包裹侧栏内容 |
| 检查器 sheet（`-inspector-sheet`） | 给出 `inspector` 且为紧凑布局（移动端，或宽 < 1024pt 且未 `forceMobile={false}`）时显示：右侧 `ToneSheet`，标题 `inspectorTitle`；由 `-inspector-trigger` 打开，关闭 sheet 时触发 `onInspectorClose` |
| 移动端标签（`-tabs`） | 移动端、`mobileTabs` 非空且给出 `onMobileTabChange` 时显示：`ToneBottomTabBar`，`activeId` = `activeMobileTabId ?? 首项`，`contained` 时 `position` 为 `sticky` 否则 `fixed`，透传 `locale` |
| 图标按钮 | 44pt 方形（`radii.md`、continuous、透明、hover `hover` 填充、聚焦环）；18pt `tone-ink` `ToneIcon`，`TONE_ICON_STROKE`（绝对描边宽度） |

## 逻辑与行为

- **常量**：`APP_SHELL_SIDEBAR_WIDTH = 240`、`APP_SHELL_SIDEBAR_COLLAPSED_WIDTH = 64`、`APP_SHELL_INSPECTOR_WIDTH = 300`、`APP_SHELL_MOBILE_BREAKPOINT = 768`、`APP_SHELL_COMPACT_INSPECTOR_BREAKPOINT = 1024`、`APP_SHELL_HEADER_MIN_HEIGHT = 48`、`APP_SHELL_HEADER_PAD_X = 16`、`APP_SHELL_HEADER_PAD_Y = 6`、`APP_SHELL_SIDEBAR_PAD = 12`、`APP_SHELL_INSPECTOR_PAD = 16`、`APP_SHELL_MAIN_PAD = 24`、`APP_SHELL_MAIN_PAD_MOBILE = 16`、`APP_SHELL_ICON_BUTTON_SIZE = 44`、`APP_SHELL_INSPECTOR_CLOSE_SIZE = 32`、`APP_SHELL_MAX_WIDTHS = { sm: 640, md: 768, lg: 1024, xl: 1280 }`。
- **断点**：`shouldUseAppShellMobile(forceMobile, windowWidth)` → 设置 `forceMobile` 时取之，否则宽 < 768 为移动端；`shouldUseAppShellSheetInspector(forceMobile, windowWidth)` → 设置 `forceMobile` 时取之，否则宽 < 1024 使用 sheet。`forceMobile={false}` 在窄窗中仍保持桌面框架（contained 演示用）。
- **宽度解析**：`resolveAppShellSidebarWidth(sidebarWidth, sidebarCollapsed)` 折叠时为 64，否则 `sidebarWidth` 有限且 > 0 时取之，否则 240。`resolveAppShellMaxWidth(maxWidth)` 对 `"full"` 返回 `undefined`，`sm`–`xl` 返回表值，默认 `xl`（1280）。
- **侧栏抽屉状态**：受控于 `mobileSidebarOpen` / `onMobileSidebarOpenChange`，否则内部 `signal(false)`；菜单按钮置为打开，sheet 的 `onOpenChange` 同步。
- **检查器状态**：桌面列除非 `inspectorOpen === false` 否则打开；紧凑 sheet 由触发器按下打开、关闭 sheet 时关闭并调用 `onInspectorClose`；`inspectorOpen` 受控时组件跟随属性并仍报告关闭。
- **主区域地标 id**：`mainId` 或自动生成的 `tone-main-N`（模块计数器）设在 `-main` 的 `nativeID`。
- **读屏文案**：`resolveAppShellLabels(locale)` 返回 `{ openMenu, openInspector, closeInspector, inspector, back }` 的 en 或 zh（`zh*` → `打开导航菜单`、`打开检查器面板`、`关闭检查器`、`检查器`、`返回`）；`locale` 缺省回退 NSH `locale()`。

## 无障碍

- 桌面头部与移动端头部为 `role="header"`；桌面检查器为 `role="region"`，由 `inspectorTitle` 或本地化 `Inspector` 命名并暴露 `expanded`；菜单与检查器触发图标按钮为 `role="button"`，带本地化标签与 `expanded` 状态；关闭按钮为 `role="button"`，带本地化 `Close inspector` 标签；主内容井携带 `nativeID` 地标（`mainId` / 自动 `tone-main-N`）。
- NSH 差异：无仅限 Web 的跳转正文链接；无 CSS view-transition 锚点类（`viewTransition` 为对齐接受并忽略）；桌面头部是普通 `tone-bg` 栏而非随滚动结晶的玻璃栏，因为框架主列不是窗口滚动容器；检查器触发图标用 `sliders-horizontal`（内置 Lucide 子集无 `panel-right`）；`contained`、`forceMobile`、`maxWidth`、`sidebarWidth`、`class` / `className`、`mainClassName`、`testID`、`style` 与 `Live` 形式的 `locale` 为 NSH 增补。

## API — `ToneAppShell`

| 属性 | 类型 | 说明 |
|---|---|---|
| `sidebar` | `JSX.Element \| JSX.Element[] \| string` | 侧栏内容（移动端降级为左侧 sheet） |
| `sidebarHeader` / `sidebarFooter` | `JSX.Element \| JSX.Element[] \| string` | 侧栏头部 / 页脚槽位（桌面与 sheet 共用） |
| `sidebarWidth` | `number = 240` | 桌面侧栏宽度 |
| `sidebarCollapsed` | `boolean` | 64pt 紧凑图标栏 |
| `mobileSidebarDrawer` | `boolean = true` | 移动端把侧栏暴露为左侧 sheet |
| `mobileSidebarOpen` / `onMobileSidebarOpenChange` | `boolean` / `(open: boolean) => void` | 受控移动端抽屉 |
| `mobileSidebarTitle` | `string` | sheet 标题 |
| `inspector` | `JSX.Element \| JSX.Element[] \| string` | 右侧检查器 / 详情面板 |
| `inspectorTitle` | `string` | 检查器头部标题（默认本地化 `Inspector`） |
| `inspectorWidth` | `number = 300` | 桌面检查器宽度 |
| `inspectorOpen` / `onInspectorClose` | `boolean` / `() => void` | 受控桌面打开状态；桌面关闭按钮与紧凑 sheet 的关闭处理 |
| `header` | `JSX.Element \| JSX.Element[] \| string` | 桌面头部内容（同时是移动端标题的回退） |
| `mobileTitle` / `mobileSubtitle` | `JSX.Element \| JSX.Element[] \| string` | 移动端头部标题 / 副标题 |
| `mobileHeaderLeft` / `mobileHeaderRight` | `JSX.Element \| JSX.Element[] \| string` | 覆盖移动端头部左 / 右槽位 |
| `onMobileBack` | `() => void` | 在移动端头部左槽位加返回按钮 |
| `mobileTabs` | `ReadonlyArray<ToneBottomTabItem>` | 移动端底部标签项 |
| `activeMobileTabId` | `string` | 当前标签 id（默认首项） |
| `onMobileTabChange` | `(id: string) => void` | 与 `mobileTabs` 同时给出才渲染标签栏 |
| `mainId` | `string` | 主区域地标的显式 `nativeID`（自动 `tone-main-N`） |
| `maxWidth` | `"sm" \| "md" \| "lg" \| "xl" \| "full" = "xl"` | 内容井最大宽度（640 / 768 / 1024 / 1280 / 不限） |
| `padded` | `boolean = true` | 默认 24pt（移动端左右 16pt）页面内边距 |
| `forceMobile` | `boolean` | 无视窗口宽度强制移动端 / 桌面布局 |
| `contained` | `boolean` | 填满父容器（`height: 100%`、内部滚动）而非占满窗口高 |
| `viewTransition` | `boolean` | 为对齐接受（忽略） |
| `locale` | `Live<string \| undefined>` | zh / en 读屏文案；缺省回退 NSH `locale()` |
| `class` / `className` | `string` | 根节点额外类名 |
| `mainClassName` | `string` | 主内容井额外类名 |
| `style` | `Live<ViewStyle \| undefined>` | 合并到根的额外样式 |
| `testID` | `string` | 根 id；后缀见下 |
| `children` | `JSX.Element \| JSX.Element[]` | 主内容 |

### testID 后缀

- `-sidebar`、`-sidebar-header`、`-sidebar-scroll`、`-sidebar-footer`、`-main-column`、`-header`、`-main`、`-inspector`、`-inspector-header`、`-inspector-title`、`-inspector-close`、`-inspector-scroll`、`-mobile-header`、`-mobile-title`、`-mobile-subtitle`、`-menu`、`-back`、`-inspector-trigger`、`-sidebar-sheet`、`-sidebar-sheet-header`、`-sidebar-sheet-footer`、`-inspector-sheet`、`-tabs`。

## Look 导出与纯函数

`packages/tone/src/looks/app-shell.ts`：

- 类型：`ToneAppShellMaxWidth`、`ToneAppShellLabels`、`AppShellLookOptions`、`Live`（再导出）。
- 常量：`APP_SHELL_*`（见上）。
- 函数：`resolveAppShellLabels(locale?)`、`resolveAppShellMaxWidth(maxWidth?)`、`resolveAppShellSidebarWidth(sidebarWidth, sidebarCollapsed)`、`shouldUseAppShellMobile(forceMobile, windowWidth?)`、`shouldUseAppShellSheetInspector(forceMobile, windowWidth?)`、`appShellLook({ sidebarWidth?, sidebarCollapsed?, inspectorWidth?, inspectorOpen?, maxWidth?, padded?, contained?, mobile?, style? })`。
- Look 成员：`axis`、`mobile`、`sidebarWidth`、`inspectorWidth`、`inspectorOpen`、`rootStyle`、`sidebarStyle`、`sidebarHeaderStyle`、`sidebarHeaderInnerStyle`、`sidebarScrollStyle`、`sidebarFooterStyle`、`mainColumnStyle`、`headerBarStyle(withTrigger)`、`headerContentStyle`、`mainStyle`、`inspectorStyle(open)`、`inspectorInnerStyle`、`inspectorHeaderStyle`、`inspectorTitleStyle`、`inspectorScrollStyle`、`mobileHeaderStyle`、`mobileTitleBlockStyle`、`mobileTitleStyle`、`mobileSubtitleStyle`、`mobileSlotStyle`、`iconButtonStyle`、`iconButtonHoverStyle`、`iconButtonFocusVisibleStyle`、`closeButtonStyle`、`closeButtonHoverStyle`、`closeButtonFocusVisibleStyle`、`sheetBodyStyle`、`sheetHeaderStyle`、`sheetSidebarStyle`、`sheetFooterStyle`、`sheetInspectorBodyStyle`、`shadowCard`。
- `packages/tone/src/ui/app-shell.tsx` 另导出 `ToneAppShell`、`ToneAppShellProps`、别名 `AppShell` / `AppShellProps`、默认导出，并再导出上述常量、函数与类型。

## 验证

- 组件测试 `tests/components/app-shell.test.tsx`（4 个 NSH 测试）：look 辅助函数（常量、断点、宽度、文案、样式）；桌面（侧栏、头部、主内容井、检查器开关）；移动端（头部、侧栏 sheet、检查器 sheet、标签栏与返回）；深色方案。
- 截图：`docs/screenshots/app-shell/light.png`、`dark.png`（800×460）；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×45660）。
- 演示：`gallery/src/demos/app-shell.tsx`（"App shell"：contained 框架，含侧栏导航、头部、主内容、检查器（Hide / Show 切换与关闭）、Run 操作日志；前缀 `demo-ash-`），画廊卡片在 `gallery/App.tsx`；聚焦测试在 `gallery/App.test.tsx`。
- 文档：`docs-site/src/content/api/app-shell.{zh,en}.md`。
