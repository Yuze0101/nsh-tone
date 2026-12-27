---
title: Desktop Titlebar 桌面端标题栏
description: "ToneDesktopTitlebar — Tone UI 的桌面窗口标题栏，基于 NSH `View`、`Text`、`nsh/base` `Button`、`ToneIcon` 与 `ToneKbd`（B 类组合件，目录名 \"Desktop Titlebar\" 桌面端标题栏）：38pt（`tone-titlebar-h`）的 `tone-glass-bar` 玻璃栏（`tone-bg` 纸面、1pt `tone-rail` 底边、栏发丝阴影、裁剪、不可选字、聚焦时透明度 1 / 失焦 0.75、`role=\"toolbar\"`），内含三个簇。左簇（`-left-cluster`）：`macos` 下是 78pt 原生红绿灯占位（`-traffic-lights`，对无障碍隐藏）或三个 12pt 模拟圆点（`-dot-close`、`-dot-minimize`、`-dot-zoom`；聚焦时 danger / warning / success，失焦时 muted；1pt `tone-border` 描边）；可选的 `left` 节点（`-left`）；标题块（`-title-block`，`-title` 13pt/600 墨色、`-subtitle` 13pt muted，窗口宽 ≥ `sm` 640pt 时显示副标题）。中簇：给出 `searchPlaceholder` 时显示 26pt 高的命令搜索触发器（`-search`，120–300pt 伸缩、`radii.sm` 连续圆角、1pt `tone-border`、`tone-bg-subtle` 填充、12pt `search` 图标着 `tone-ink-faint`、13pt `tone-ink-muted` 占位文案、`sm` 起显示无边框 `ToneKbd` 快捷键芯片 `-search-shortcut` 默认 `⌘K`；悬停 `tone-border-hover` + 墨色；按下调用 `onSearchClick`）。右簇（`-right-cluster`）：可选的 `right` 节点（`-right`），以及 `windows` 下经 1pt `tone-border-subtle` 起始分隔线分组的窗口控制组（`-controls`）——三个 24×28pt 按钮（`-minimize`、`-maximize`、`-close`；`minus` 12pt、`square` 10pt、`x` 12pt 图形，静止 `tone-ink-muted`，悬停 `tone-bg-hover` + 墨色，关闭按钮悬停 `tone-danger-solid` + `on-danger`），名称为 最小化 / 最大化 / 关闭（zh）或 `Minimize` / `Maximize` / `Close`（en）。`platform=\"none\"` 两者都不绘制。`viewportWidth`（驱动 `sm` 断点，默认 `windowSize().width`）、`locale`、`class`/`className`、`testID` 与 `style` 为 NSH 增补。"
order: 159
group: core
---

# 桌面端标题栏 Desktop Titlebar

`ToneDesktopTitlebar` 是 Tone 的**桌面窗口标题栏**（目录名 "Desktop Titlebar" 桌面端标题栏，导出 `ToneDesktopTitlebar`，registry 条目 `mobile`，源模块 `mobile.tsx`）。Tone 渲染一个横跨窗口顶部的 `div`（`tone-glass-bar`），带 `data-tauri-drag-region` / `WebkitAppRegion: drag` 拖动区、macOS 红绿灯（原生占位或对辅助技术隐藏的模拟红黄绿圆点）、放置返回控件与标题/副标题的左簇（副标题与搜索快捷键在 `sm` 断点以下隐藏）、居中的命令搜索触发按钮（带 `kbd` 快捷键芯片），以及 Windows 下的窗口控制组（最小化 / 最大化 / 关闭）。在 NSH 中，`looks/desktop-titlebar.ts` 存放常量、纯解析函数与 `desktopTitlebarLook`；`ui/desktop-titlebar.tsx` 用 `View`、`Text`、`nsh/base` `Button`、`ToneIcon` 与 `ToneKbd` 加 `signal` 组合。

`looks/desktop-titlebar.ts` 导出类型、常量、辅助函数与 `desktopTitlebarLook`；`ui/desktop-titlebar.tsx` 渲染组件并重新导出它们。两者均从 `nsh-tone`（以及 looks/ui 桶）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 栏（裸 `testID`） | `role="toolbar"`、`width: "100%"`、`height: 38`（`tone-titlebar-h`）、行居中、`justifyContent: "space-between"`、12pt 间距、12pt 水平内边距、1pt `tone-rail` 底边（浅 `#09090b11` / 深 `#ffffff14`）、`tone-bg` 填充（`#ffffffff` / `#0a0a0bff`）、`toneFinishes().glass.barShadow` 发丝阴影、`overflow: "hidden"`、`userSelect: "none"`、聚焦 `opacity: 1` / 失焦 `0.75`；额外 `style` 最后合并 |
| 左簇（`-left-cluster`） | 行居中、8pt 间距、`minWidth: 0`、`flexShrink: 1` |
| macOS 原生红绿灯占位（`-traffic-lights`） | 仅 `macos` 且 `nativeTrafficLights`（默认）时：78pt（`tone-traffic-lights-w`）宽、满栏高、`alignSelf: "stretch"`、`flexShrink: 0`；对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility: "no-hide-descendants"`） |
| macOS 模拟圆点（`-dots`） | 仅 `macos` 且不用原生红绿灯时：78pt 宽、行居中、8pt 间距、4pt 起始内边距；三个 12pt 圆（`-dot-close`、`-dot-minimize`、`-dot-zoom`），1pt `tone-border` 描边（`#e8e8ebff` / `#262629ff`），聚焦时填充 `tone-danger` / `tone-warning` / `tone-success`（浅 `#ce2d32ff` / `#b87700ff` / `#1a7e64ff`，深 `#cb3c41ff` / `#ffc53dff` / `#237f66ff`），失焦时 `tone-bg-muted`（`#09090b0b` / `#ffffff13`）；对无障碍隐藏 |
| 可选左节点（`-left`） | 行居中、4pt 间距、`flexShrink: 0`；给出 `left` 时渲染 |
| 标题块（`-title-block`） | 基线对齐行、8pt 间距、`minWidth: 0`、`flexShrink: 1`；`-title` 13pt/600 `tone-ink` 单行省略；`-subtitle` 13pt/400 `tone-ink-muted` 省略，仅窗口宽 ≥ `sm` 640pt 时布局 |
| 居中搜索触发器（`-search`） | 仅 `searchPlaceholder` 非空时：`Button`、`flexGrow: 1`、`flexShrink: 1`、`flexBasis: 0`、`minWidth: 120`、`maxWidth: 300`、`height: 26`、行、`justifyContent: "space-between"`、6pt 间距、12pt 水平内边距、`radii.sm`（6pt）连续圆角、1pt `tone-border`、`tone-bg-subtle` 填充（`#fafafaff` / `#121213ff`）、无障碍名称 = 占位文案；悬停边框 `tone-border-hover`（`#717176ff` / `#86868dff`）；焦点环 `focusRing()` |
| 搜索前导行 | 行居中、6pt 间距、`minWidth: 0`、`flexShrink: 1`、拉伸到按钮高度：12pt `search` 图标着 `tone-ink-faint`（`#64646bff` / `#94949bff`）与 `-search-text` 13pt/400（静止 muted，悬停 `tone-ink`） |
| 搜索快捷键（`-search-shortcut`） | `ToneKbd variant="plain" size="md"`（无键帽外框；faint 12pt/500），`flexShrink: 0`，文案取 `searchShortcut`（默认 `⌘K`），低于 `sm` 或快捷键文案为空时隐藏 |
| 右簇（`-right-cluster`） | 行居中、6pt 间距、`flexShrink: 0` |
| 可选右节点（`-right`） | 与 `-left` 同一行样式；给出 `right` 时渲染 |
| Windows 控制组（`-controls`） | 仅 `windows` 时：4pt 起始外边距、6pt 起始内边距、1pt `tone-border-subtle` 起始分隔线（`#09090b0e` / `#ffffff0f`）、行居中；三个 `Button` `-minimize`、`-maximize`、`-close`，各 28×24pt 居中、`radii.sm` 连续圆角，悬停填充 `tone-bg-hover`（关闭：`tone-danger-solid` `#ce2d32ff` / `#c6292eff`），图形 `minus` 12pt、`square` 10pt、`x` 12pt 静止 `tone-ink-muted`，悬停变 `tone-ink`（关闭：`on-danger` `#ffffffff`）；焦点环 `focusRing()` |

## 逻辑与行为

- **常量**：`TITLEBAR_HEIGHT = 38`、`TITLEBAR_TRAFFIC_LIGHTS_WIDTH = 78`、`TITLEBAR_DOT_SIZE = 12`、`TITLEBAR_DOT_GAP = 8`、`TITLEBAR_DOT_PAD_START = 4`、`TITLEBAR_DOT_BORDER = 1`、`TITLEBAR_PAD_X = 12`、`TITLEBAR_GAP = 12`、`TITLEBAR_BORDER_BOTTOM = 1`、`TITLEBAR_LEFT_GAP = 8`、`TITLEBAR_LEFT_NODE_GAP = 4`、`TITLEBAR_TITLE_GAP = 8`、`TITLEBAR_RIGHT_GAP = 6`、`TITLEBAR_CONTROLS_MARGIN_START = 4`、`TITLEBAR_CONTROLS_PAD_START = 6`、`TITLEBAR_CONTROL_HEIGHT = 24`、`TITLEBAR_CONTROL_WIDTH = 28`、`TITLEBAR_MINIMIZE_ICON_SIZE = 12`、`TITLEBAR_MAXIMIZE_ICON_SIZE = 10`、`TITLEBAR_CLOSE_ICON_SIZE = 12`、`TITLEBAR_SEARCH_HEIGHT = 26`、`TITLEBAR_SEARCH_MAX_WIDTH = 300`、`TITLEBAR_SEARCH_MIN_WIDTH = 120`、`TITLEBAR_SEARCH_PAD_X = 12`、`TITLEBAR_SEARCH_INNER_GAP = 6`、`TITLEBAR_SEARCH_ICON_SIZE = 12`、`TITLEBAR_FONT_SIZE = 13`、`TITLEBAR_TITLE_WEIGHT = 600`、`TITLEBAR_MEDIUM_WEIGHT = 500`、`TITLEBAR_UNFOCUSED_OPACITY = 0.75`、`TITLEBAR_SM_BREAKPOINT = 640`、`TITLEBAR_TRANSITION_MS = 160`（`TONE_DURATIONS.control`）、`TITLEBAR_DEFAULT_SHORTCUT = "⌘K"`。
- **平台**：`resolveTitlebarPlatform(platform)` → `"windows"` / `"none"` 原样返回，其它（含 `undefined`）一律 `"macos"`。`macos` 在左侧绘制红绿灯占位或模拟圆点；`windows` 在右侧绘制控制组；`none` 两者都不绘制。
- **文案**：`resolveDesktopTitlebarLabels(locale)` → `zh*` 为 `最小化` / `最大化` / `关闭`，其余为 `Minimize` / `Maximize` / `Close`，用作三个 Windows 控制按钮的可访问名称；`locale` 未设时取 NSH `locale()`。
- **聚焦**：`titlebarFocusOpacity(focused)` → 1 或 0.75；`focused={false}` 时整栏变暗，模拟圆点（显示时）从 danger / warning / success 切换为 `tone-bg-muted`。`titlebarDotColor(index, focused)` 解析填充色。
- **响应式 `sm`**：`titlebarShowsWide(viewportWidth)` → 有限宽度 `>= 640` 时为 true，用于控制副标题与搜索快捷键芯片（`look.showSubtitle`、`look.showShortcut`）。`viewportWidth` 未传时取渲染时的 `windowSize().width`。
- **搜索触发器**：仅当 `searchPlaceholder` 非空时渲染。悬停状态（`onMouseEnter` / `onMouseLeave`）把边框切到 `tone-border-hover`、文案切到 `tone-ink`（图标保持 faint、无边框快捷键芯片保持 faint 墨色）；按下调用 `onSearchClick`。按钮的无障碍名称是占位文案。
- **窗口控制**：按下最小化 / 最大化 / 关闭分别调用 `onMinimize` / `onMaximize` / `onClose`。各按钮独立记录悬停状态以切换图形着色（`ToneIcon` 的 `tint` 是普通 prop，因此用悬停 / 非悬停两个响应式分支渲染图标），`Button` 的 `hoverStyle` 负责切换填充。
- **NSH 差异**：窗口拖动区（`data-tauri-drag-region`、`WebkitAppRegion`）在 NSH 中没有对应物——栏是普通 `View`，由嵌入的桌面窗口自行决定拖动区；`sm:` 断点由 `viewportWidth` 属性或 `windowSize().width` 驱动，而非 CSS 媒体查询；`viewportWidth` / `locale` / `class` / `className` / `testID` / `style` 为 NSH 增补；为搜索快捷键芯片新增了无键帽外框的 `ToneKbd` `"plain"` 变体；深色下的 `tone-bg-hover` 经 NSH token 解析。

## 无障碍

- 栏是 `role="toolbar"` 容器；其按钮作为子节点暴露，`search` 触发器以 `searchPlaceholder` 命名；Windows 控制按钮以本地化标签命名（`Minimize` / `Maximize` / `Close` 或 `最小化` / `最大化` / `关闭`）。
- 原生红绿灯占位与模拟圆点对无障碍树隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`）：它们是系统拥有的窗口装饰或纯装饰元素。
- 标题 / 副标题是普通文本；可选的 `left` 与 `right` 节点由调用方传入的无障碍控件决定（例如 `ToneButton`）。

## API — `ToneDesktopTitlebar`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `string` | 窗口 / 文档标题（13pt 半粗墨色，省略） |
| `subtitle` | `string` | 标题后的可选副标题（13pt muted，省略；低于 640pt 隐藏） |
| `left` | `JSX.Element \| JSX.Element[]` | 左簇中红绿灯之后的可选节点（4pt 间距） |
| `searchPlaceholder` | `string` | 命令搜索占位文案；设置时显示居中搜索触发器并以其命名 |
| `searchShortcut` | `string = "⌘K"` | 无边框快捷键芯片文案（低于 640pt 或为空时隐藏） |
| `onSearchClick` | `() => void` | 搜索触发器被按下 |
| `right` | `JSX.Element \| JSX.Element[]` | 右簇中窗口控制之前可选节点 |
| `platform` | `"macos" \| "windows" \| "none" = "macos"` | `macos`：红绿灯；`windows`：窗口控制；`none`：都不绘制 |
| `nativeTrafficLights` | `boolean = true` | macOS 下保留 78pt 原生占位（默认），而非绘制模拟圆点 |
| `onMinimize` / `onMaximize` / `onClose` | `() => void` | Windows 控制回调 |
| `focused` | `boolean = true` | 窗口聚焦：为 false 时栏降至 0.75 并灰化模拟圆点 |
| `locale` | `string` | 窗口控制名称语言（`zh*` → 中文）；未设时取 NSH `locale()` |
| `viewportWidth` | `number` | 640pt `sm` 断点所用窗口宽度（NSH 增补；默认 `windowSize().width`） |
| `class` / `className` | `string` | 栏额外类名 |
| `testID` | `string` | 栏 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的栏额外样式 |

### testID 后缀

- `-left-cluster`；`-traffic-lights` 原生占位；`-dots` 模拟圆点行（`-dot-close`、`-dot-minimize`、`-dot-zoom`）；`-left` 可选节点包裹层；`-title-block`（含 `-title` 与 `-subtitle`）；`-search` 触发器（含 `-search-text` 与 `-search-shortcut`）；`-right-cluster`；`-right` 可选节点包裹层；`-controls` Windows 控制组（含 `-minimize`、`-maximize`、`-close`，各自带 `-icon` 子节点）。

## Look 导出与纯函数

`packages/tone/src/looks/desktop-titlebar.ts`：

- 类型：`DesktopTitlebarPlatform`、`DesktopTitlebarLookOptions`、`DesktopTitlebarLabels`、`DesktopTitlebarLook`。
- 常量：`TITLEBAR_*`（见上）。
- 函数：`resolveTitlebarPlatform`、`resolveDesktopTitlebarLabels`、`titlebarFocusOpacity`、`titlebarShowsWide`、`titlebarDotColor`、`desktopTitlebarLook(options)`。
- Look 成员：响应式 `platform`、`nativeTrafficLights`、`focused`、`wide`、`labels`、`height`、`barStyle`、`leftClusterStyle`、`nativeLightsStyle`、`simulatedLightsStyle`、`dotStyle(index)`、`leftNodeStyle`、`titleBlockStyle`、`titleStyle`、`subtitleStyle`、`showSubtitle`、`showShortcut`、`searchStyle`、`searchHoverStyle`、`searchTextStyle(hovered)`、`searchLeadingStyle`、`searchIconTint`、`searchShortcutStyle`、`rightClusterStyle`、`controlsGroupStyle`、`controlStyle`、`controlHoverStyle(close)`、`controlTint(close, hovered)`、`controlFocusStyle`、`searchFocusStyle`。
- `packages/tone/src/ui/desktop-titlebar.tsx` 额外导出 `ToneDesktopTitlebar`、`ToneDesktopTitlebarProps`、别名 `DesktopTitlebar` / `DesktopTitlebarProps` 与默认导出，并重新导出上述常量、函数与类型。

## 验证

- 组件测试 `tests/components/desktop-titlebar.test.tsx`（4 个 NSH 测试）：常量 / 平台与语言解析 / 聚焦透明度 / `sm` 断点 / 圆点着色 / 各平台、聚焦、宽度、语言与额外样式下的全部 look 样式；浅色静态布局（macOS 原生占位、模拟圆点在 [13, 231, 78, 12] 且每个圆 12×12、标题块、Back / Share 节点、300×26 搜索含快捷键芯片、Windows 控制组 91pt 宽含 28×24 按钮与 10/12pt 图形、`none` 与裸卡片、500pt 窄栏隐藏副标题与快捷键）；交互（悬停搜索边框 + 墨色文案、按下日志、左右节点按下、模拟圆点卡片搜索、聚焦切换降为 0.75 且圆点 muted、zh 控制名称、平台循环 macos → windows → none → macos、Windows 控制按下与悬停填充、标题切换、移除搜索、原生切换为圆点、窄宽度断点）；深色 token（栏、底边、阴影、标题/副标题、搜索表面/边框/muted 文案/快捷键、悬停边框 + 墨色、深色圆点填充与描边、控制组分隔线、关闭按钮悬停 danger-solid、非 danger 最小化悬停）。`tests/components/kbd.test.tsx` 增补无外框 `ToneKbd` `plain` 变体（无键帽外框，faint 墨色）。
- 截图：`docs/screenshots/desktop-titlebar/light.png`、`dark.png`（800×400），通过 `initialSearch` 在已触发搜索状态捕获。
- 演示：`gallery/src/demos/desktop-titlebar.tsx`（700 宽 Tone Studio 编辑器窗口卡片：macOS 玻璃栏含 Back / Share 节点、标题块 "Tone Studio" / "main"、命令搜索触发器 ⌘P、168pt 编辑区含可选择的 `modules/` 文件、平台 / 原生红绿灯 / 聚焦 / 语言切换；前缀 `demo-dt-`；`viewportWidth={700}`），`gallery/App.test.tsx` 中两条交互测试；`docs/screenshots/gallery/{light,dark}.png`（1100×40600）。
- 文档：`docs-site/src/content/api/desktop-titlebar.{zh,en}.md`。
