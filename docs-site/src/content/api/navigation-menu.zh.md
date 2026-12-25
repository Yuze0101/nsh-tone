---
title: 顶部导航菜单
description: ToneNavigationMenu —— Tone UI 的顶部导航菜单（C 类：MenuBar/Sheet）：`role="navigation"` 横向列表，32pt 高触发项 / 链接（12pt 水平内边距、4pt 间距、md 10pt 圆角、14pt medium secondary 标签，悬停/打开转 ink），共享悬停药丸以 NSH `sharedElement` + Tone snappy 弹簧（520/38/0.9）在项间移动；面板触发项以 13pt faint 的 ChevronDown 在 160ms 内旋转 180° 并在打开时填充 `tone-bg-selected`；每个面板锚定一个 NSH `HoverCard`（openDelay 60ms / closeDelay 160ms），面板为 floating 玻璃表面（lg 16pt 圆角、1pt 边、8pt 内边距、滚动高度上限 min(360, 视口高−96)），内容为 280pt 单列或 460pt 两列（640pt 断点或 `columns=2` / 超过 3 个链接）链接网格：16pt muted 图标 + 14pt medium ink 标题 + 可选徽章（12pt muted、`subtle` 填充、6px×2pt 内边距、6pt 圆角、1pt `tone-border`）+ 14pt muted 描述（1.625 行高）；弹层 180ms out 曲线入场（底侧 −4pt/0.95，顶/左/右 ±4pt/0.96）、110ms exit 曲线退场，内容 180ms 淡入 + 220ms 从 ±14pt 方向位移；减弱动效 120ms 仅淡入淡出、瞬时 0ms；键盘 Left/Right/Home/End 移动顶层焦点并按需切换面板、Up/Down/Home/End 在链接间移动、触发器 ArrowDown/Up 打开并聚焦首/尾链接、Escape 关闭并归还焦点、Tab 关闭面板；中英文无障碍名称（`主导航`/`Main navigation`）。
order: 109
group: core
---

# 顶部导航菜单

`ToneNavigationMenu` 是 Tone 的**顶部导航菜单**：一个 `role="navigation"` 地标内的横向列表，顶层项可以是普通链接/按钮，也可以是带下拉面板的触发器。触发器与链接共享一枚会滑动的悬停药丸背景；面板是指向触发器的浮动玻璃卡片，内含一列或两列链接网格，或调用方提供的自定义 TSX 内容。面板在桌面由指针停留打开、移入面板保持、移到另一个触发器即时切换、离开或外部按压 / Escape 关闭；点击触发按钮可切换面板。

Tone 的实现基于 Base UI `NavigationMenu`（Root / List / Item / Trigger / Content / Viewport / Portal / Positioner）与 `motion/react` 的 `layoutId` 悬停药丸。NSH 没有 DOM portal、`ResizeObserver` 或共享 layout 动画：组件以 NSH `Scroll` 承载横向导航根（`role="navigation"`）与列表行，每个面板触发项包裹 `nsh/base` `HoverCard`（原生指针停留 / 离开延迟、锚定定位、外部按压与 Escape 取消），悬停药丸使用 NSH `sharedElement` / `sharedTransition` 在项间移动，面板内容方向切换用 `createMotion` 通道，安全 href 渲染 `nsh/base` `Link`，其余渲染 `Button`。

## 布局与几何

| 元素 | 取值 |
|---|---|
| 根（`role="navigation"`） | 横向 `Scroll`（`scrollbar={false}`、`bounces={false}`），`position: relative`、`maxWidth 100%`、`minWidth 0`、`alignSelf: flex-start`，高度由内容决定；无障碍名称 `aria-label` / `ariaLabel` / `accessibilityLabel` 优先，否则按语言 `主导航` / `Main navigation` |
| 列表行（`role="list"`） | 横向、居中、间距 `NAVIGATION_MENU_ITEM_GAP = 4pt`；指针离开整行清除悬停药丸 |
| 顶层项 | 每项 `position: relative; flexShrink: 0`；面板项外包一层 `triggerWrap`（`HoverCard` 锚定与指针监听所在），内为触发器 `Button`；普通项直接为 `Link`（安全且非 `#` 的 href）或 `Button` |
| 顶层触发器 / 链接 | 高 `controlHSm`（默认 32pt；触控端以 hit-slop 补足 44pt）、水平内边距 12pt、`md` 10pt 圆角（`borderCurve: continuous`）、透明填充；打开时背景 `tone-bg-selected`；按下 `scale 0.98`；键盘焦点双环 `focusRing()`；过渡 `pressTransition`（transform / background-color / color 等 110ms out） |
| 顶层标签 | 14pt / 500，初始 `tone-ink-secondary`，悬停或打开转 `tone-ink`（110ms 颜色过渡），单行不换行；触发项右侧 4pt 间距接 13pt `chevron-down`（`tone-ink` 不作用，tint `tone-ink-faint`、1.5 线宽、`absoluteStrokeWidth`），面板打开时 160ms 旋转 180° |
| 悬停药丸 | 绝对填满触发项 / 链接（`inset 0`、`zIndex 0`），`md` 10pt 圆角，背景 `tone-bg-hover`，`pointerEvents: none`，内容层 `zIndex 1`；完整动效时以 `sharedElement` 键 + `sharedTransition` 弹簧 `{ type: "spring", stiffness: 520, damping: 38, mass: 0.9 }` 在项间移动；减弱 / 瞬时模式不挂共享元素而直接出现 |
| 面板宿主 | `HoverCard`：`openDelay 60ms`、`closeDelay 160ms`、`placement = side`（默认 `bottom`）、`align`（默认 `start`）、`offset = sideOffset`（默认 8pt）、`margin = NAVIGATION_MENU_COLLISION_PADDING 12pt`；浮层最大宽度 `max(0, 视口宽 − 16pt)` |
| 面板表面 | `glassSurfaceLook("floating")`（玻璃填充 + 玻璃边 + 背景模糊 + 浮动阴影），覆盖为 `lg` 16pt 圆角、`borderCurve: continuous`、1pt 边框、`maxWidth = 视口宽 − 16pt` |
| 滚动体 | 垂直 `Scroll`（`scrollbar={false}`、`bounces={false}`），最大高度 `min(360, 视口高 − 96pt)`（下限 0）；链接面板宽度 = 网格宽 + 上下左右各 8pt 内容内边距 |
| 链接网格 | 宽：`min(wide ? 460 : 280, 视口宽 − 32pt)`；`wide = columns === 2 或 links.length > 3`；列数：`wide && 视口宽 >= 640` 时为 2 列 `repeat(2, minmax(0, 1fr))`，否则 1 列；间距 4pt；两列时每列 `(网格宽 − 4) / 2` |
| 链接行 | 横向 `alignItems: flex-start`、间距 10pt、内边距 10pt、宽度 100%、同心圆角 `min(lg, max(lg − 8, sm))`（默认 8pt）、透明填充；悬停 `tone-bg-hover`（110ms 颜色过渡）；键盘焦点双环 `focusRing()`；不缩放 |
| 链接图标 | 可选，16pt（字符串按 `ToneIconName` 渲染 ToneIcon，或传入 JSX），顶部外边距 2pt，`flexShrink 0`，tint `tone-ink-muted` |
| 链接文本列 | `flexGrow/Shrink 1`、`minWidth 0`、间距 2pt；标题行横向居中、间距 6pt、`minWidth 0`；标题 14pt / 500 `tone-ink`、单行截断；徽章 `flexShrink 0`、横向居中、`sm` 6pt 圆角、1pt `tone-border` 边、`tone-bg-subtle` 填充、左右 6pt / 上下 2pt 内边距、文字 12pt / 500 `tone-ink-muted`（行高 `12×1.35`）；描述 14pt `tone-ink-muted`、行高 `14×1.625 = 22.75pt` |
| 自定义内容 | `content` 存在时原样渲染在 8pt 内容内边距中（不套链接网格，面板宽度由内容决定） |

## 打开、切换与关闭

- **指针停留打开**：`HoverCard` 在指针进入触发器包装后经过 `openDelay = 60ms` 触发 `onOpenChange({ open: true, reason: "hover" })`，组件写入当前打开项。
- **即时切换**：已有面板打开时，指针进入另一个面板触发器立即切换（reason `"hover"`），旧面板退出、新面板入场；从触发器移入面板由 `HoverCard` 保持；离开触发器与面板 `closeDelay = 160ms` 后关闭。
- **点击切换**：触发按钮 `onPress` 在打开 / 关闭间切换（reason `"triggerPress"`）；面板关闭后焦点由按钮保持。
- **普通项**：顶层安全 href（非 `#`）渲染 `Link`（`openWith="system"`、按下调用 `onSelect`）；否则渲染 `Button`（按下调用 `onSelect`），不产生面板打开回调。指针悬停普通项只移动悬停药丸；若此时有面板打开则关闭它（reason `"hover"`）。
- **面板链接**：安全 href 渲染 `Link`，否则渲染 `Button`；按下先调用 `link.onSelect`，随后关闭面板（reason `"select"`）并在面板退场后把焦点归还触发器；`href="#"` 按按钮处理。自定义内容内的按钮不会自动关闭面板（由内容自身或外部按压 / Escape 关闭）。
- **外部按压 / Escape**：由 `HoverCard` 原生取消（reason `"pressOutside"` / `"cancel"`）；Escape 关闭后组件在 `onClose` 回调中把焦点归还该面板触发器。受控 `openItemId` 时组件同样上报 `onOpenChange`，但以父级传入的值为准。
- **切换方向**：从项 A 打开项 B 时记录 `activationDirection`（B 在 A 右侧为 `"right"`，左侧为 `"left"`，从关闭打开则为 `"none"`），供新面板内容方向位移使用。

## 键盘与焦点

- 顶层项均可 Tab 聚焦（无 roving tabindex：NSH 的 `focusable={false}` 会阻止程序化聚焦，因此所有顶层项都是 Tab 停靠点）。
- 焦点在顶层项时：
  - `ArrowLeft` / `ArrowRight`：在同级项间循环移动焦点；`Home` / `End`：首 / 尾项。若当前有面板打开，焦点移到新的面板项时同步切换打开项（reason `"focus"`），移到无面板项时关闭面板。
  - `ArrowDown` / `ArrowUp`：若该项有面板则打开它（尚未打开时 reason `"focus"`），随后等待面板挂载并把焦点移入首个 / 最后一个链接；无面板项不处理。
  - `Enter` / `Space`：由 `Button` / `Link` 原生命令触发 `onPress`（打开切换或选中）。
  - `Escape`：关闭当前面板（reason `"cancel"`）并把焦点归还触发项；`Tab`：关闭打开的面板并让原生 Tab 继续移动焦点。
- 焦点在面板内容时（面板内容拦截键盘，事件不再冒泡触发顶层导航）：
  - 面板链接间 `ArrowDown` / `ArrowUp` 循环移动焦点，`Home` / `End` 到首 / 尾链接；`Enter` / `Space` 由链接 / 按钮自身触发选择。
  - `Escape`：关闭面板并归还焦点到触发器。
  - `Tab`：在首链接按 `Shift+Tab` 或在尾链接按 `Tab` 时关闭面板并先把焦点放回触发器，让默认 Tab 顺序继续；面板内部其余 Tab 正常在链接间移动。
- 焦点归还：关闭面板后若需要归还（Escape / 选择链接），组件记录 `pendingRefocus`，在 `HoverCard` 的 `onClose`（退场完成）后调用触发器的 `focus()`，避免焦点随弹出内容卸载而丢失。
- 打开面板后的程序化聚焦采用 16ms 起、最多 4 次重试的定时器等待惰性挂载的链接引用，避免与刚完成的 `ArrowRight` 焦点请求竞争。

## 动效

| 阶段 | 行为 |
|---|---|
| 面板进入（完整动效） | 位置样式过渡属性 `opacity, transform`，180ms `cubic-bezier(0.23, 1, 0.32, 1)`；起始状态 `opacity 0` + 按 `side` 的位移/缩放：`bottom` → `translateY(-4px) scale(0.95)`，`top` → `translateY(4px) scale(0.96)`，`left` → `translateX(4px) scale(0.96)`，`right` → `translateX(-4px) scale(0.96)` |
| 面板退场（完整动效） | 同一终态变换 + `opacity 0`，110ms `cubic-bezier(0.4, 0, 1, 1)`；退场完成后触发 `onClose` |
| 内容方向切换（完整动效） | 新面板内容经 `createMotion` 从 `opacity 0` 淡入 180ms（out 曲线），同时从 `+14pt`（向右切换 / `"right"`）或 `-14pt`（`"left"`）位移到 0，220ms（out 曲线）；从关闭打开无位移 |
| 减弱动效 | 面板仅 `opacity` 120ms 淡入 / 淡出（无缩放位移）；内容直接处于静止终态；悬停药丸不使用共享元素移动 |
| 瞬时模式 | 过渡时长 0ms，面板与内容立即到达终态 |
| 其它 | 顶层标签 / 触发器颜色 110ms；ChevronDown 旋转 160ms；悬停药丸共享元素弹簧 520 / 38 / 0.9；按压缩放 0.98 |

`createMotion()` 通道提供内容透明度与 `translateX`；`Easing.bezier` 使用 Tone motion schema 的 out 曲线点。

## 无障碍与本地化

- 根为 `role="navigation"` 地标，默认名称按语言为 `主导航` / `Main navigation`；内部行 `role="list"`；顶层触发器 `Button` 带 `accessibilityLabel`、`expanded` 与 `hasPopup`，普通链接为 `link` 角色、按钮为 `button` 角色；面板链接网格为 `role="list"`。
- 触发器、普通项与面板链接均有键盘焦点双环（`focusRing()`）；按压缩放与禁用态由基础组件提供。
- `locale` 以 `zh` 开头时默认名称与 `resolveNavigationMenuLabel` 为中文，否则英文；缺省读取 NSH `locale()`。
- 弹出面板是模态无关的浮层，不劫持背景；外部按压与 Escape 关闭；触发项与链接均支持触控 44pt hit-slop。

## API — ToneNavigationMenu

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneNavigationMenuItem>` | — | 顶层导航项与下拉分组 |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 面板相对触发器的方向（空间不足由 HoverCard 翻转） |
| `align` | `"start" \| "center" \| "end"` | `"start"` | 沿该方向的对齐 |
| `sideOffset` | `number` | `8` | 触发器与面板的间距（pt） |
| `ariaLabel` | `string` | 本地化默认 | 导航地标无障碍名称（Tone 属性） |
| `"aria-label"` | `string` | — | `ariaLabel` 的 Tone 原始写法，优先级更高 |
| `accessibilityLabel` | `string` | — | NSH 别名 |
| `locale` | `string` | NSH `locale()` | 名称语言（`zh*` 中文） |
| `className` / `class` | `string` | — | 追加到根 Scroll 的类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 覆盖根的额外样式（NSH 扩展） |
| `testID` | `string` | — | 根测试 ID；派生 ID 见下 |
| `defaultOpenItemId` | `string \| null` | `null` | 非受控初始打开项（NSH 扩展，便于固定演示/截图） |
| `openItemId` | `string \| null` | — | 受控打开项（NSH 扩展）；提供时由父级决定打开项 |
| `onOpenChange` | `(e: { itemId: string; open: boolean; reason: OpenChangeReason }) => void` | — | 面板打开/关闭回调（NSH 扩展）；`reason` 为 `"hover"` / `"triggerPress"` / `"pressOutside"` / `"cancel"` / `"select"` / `"focus"` 等 |

`ToneNavigationMenuItem`：

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `string` | 稳定标识，用于打开状态与焦点归还 |
| `label` | `string` | 顶层可见文本与无障碍名称 |
| `href` | `string` | 可选安全链接；安全且非 `#` 时渲染 `Link`，否则渲染 `Button`；无 `links` / `content` 时为普通顶层项 |
| `onSelect` | `() => void` | 顶层普通项按下回调 |
| `links` | `ReadonlyArray<ToneNavigationLinkItem>` | 下拉链接网格；与 `content` 二选一（`content` 优先） |
| `content` | `JSX.Element` | 自定义面板内容（原样渲染，8pt 内边距） |
| `columns` | `1 \| 2` | 指定两列宽网格（`2` 时生效；或 `links.length > 3` 时自动） |

`ToneNavigationLinkItem`：

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `string` | 可选标识 |
| `title` | `string` | 标题文本；也是链接 / 按钮的无障碍名称 |
| `href` | `string` | 可选安全链接（`Link`，`openWith="system"`），否则为 `Button` |
| `description` | `string` | 可选描述（14pt muted、1.625 行高） |
| `icon` | `JSX.Element \| ToneIconName` | 可选图标；字符串按 ToneIcon 16pt 渲染，或任意 JSX |
| `badge` | `string` | 可选徽章文本 |
| `onSelect` | `() => void` | 选择回调（链接按下或按钮按下时调用，随后面板关闭） |

别名：`ToneNavigationMenu`（默认导出同名）、`NavigationMenu`、`ToneNavigationMenuItem` / `NavigationMenuItem`、`ToneNavigationLinkItem` / `NavigationLinkItem`、`ToneNavigationMenuProps` / `NavigationMenuProps`、`ToneNavigationMenuSide` / `NavigationMenuSide`、`ToneNavigationMenuAlign` / `NavigationMenuAlign`。

## testIDs

| 后缀（以 `testID` 为前缀） | 元素 |
|---|---|
| （`testID` 本身） | 根横向 `Scroll`（`role="navigation"`） |
| `-list` | 横向列表行（`role="list"`） |
| `-item-${index}` | 第 `index` 个顶层项外层视图 |
| `-trigger-wrap-${index}` | 面板触发项的 `HoverCard` 触发包装（仅面板项） |
| `-trigger-${index}` | 面板触发按钮；`-label-${index}` 文本；`-chevron-${index}` 13pt 图标容器 |
| `-link-${index}` | 无面板的 `Link` 或 `Button`；`-label-${index}` 文本 |
| `-hover` | 共享悬停药丸（同一时刻仅一个） |
| `-panel-scroll-${index}` | 面板内垂直 `Scroll` |
| `-panel-${index}` | 面板内容视图（8pt 内边距，键盘监听所在） |
| `-panel-body-${index}` | 方向切换动效包装（`createMotion` 透明/位移） |
| `-panel-custom-${index}` | 自定义内容容器（仅 `content`） |
| `-panel-grid-${index}` | 链接网格（`role="list"`） |
| `-panel-item-${index}-${linkIndex}` | 网格单元包装 |
| `-panel-link-${index}-${linkIndex}` | 链接行 `Link` / `Button`；`-panel-link-icon-`、`-panel-link-title-`、`-panel-link-badge-`、`-panel-link-desc-` 同后缀形式 |

## look 导出与纯函数

`packages/tone/src/looks/navigation-menu.ts`：

- 常量：`NAVIGATION_MENU_OPEN_DELAY 60`、`NAVIGATION_MENU_CLOSE_DELAY 160`、`NAVIGATION_MENU_SIDE_OFFSET 8`、`NAVIGATION_MENU_COLLISION_PADDING 12`、`NAVIGATION_MENU_ITEM_GAP 4`、`NAVIGATION_MENU_ITEM_PX 12`、`NAVIGATION_MENU_CHEVRON_SIZE 13`、`NAVIGATION_MENU_CHEVRON_ROTATE_MS 160`、`NAVIGATION_MENU_POPUP_OPACITY_MS 160`、`NAVIGATION_MENU_POPUP_TRANSFORM_MS 180`、`NAVIGATION_MENU_POPUP_EXIT_MS 110`、`NAVIGATION_MENU_REDUCED_MS 120`、`NAVIGATION_MENU_CONTENT_OPACITY_MS 180`、`NAVIGATION_MENU_CONTENT_SHIFT_MS 220`、`NAVIGATION_MENU_CONTENT_OFFSET 14`、`NAVIGATION_MENU_PANEL_PADDING 8`、`NAVIGATION_MENU_NARROW_GRID_WIDTH 280`、`NAVIGATION_MENU_WIDE_GRID_WIDTH 460`、`NAVIGATION_MENU_GRID_GAP 4`、`NAVIGATION_MENU_TWO_COLUMN_BREAKPOINT 640`、`NAVIGATION_MENU_MAX_PANEL_HEIGHT 360`、`NAVIGATION_MENU_HEIGHT_MARGIN 96`、`NAVIGATION_MENU_VIEWPORT_LESS 32`、`NAVIGATION_MENU_POPUP_LESS 16`、`NAVIGATION_MENU_LINK_GAP 10`、`NAVIGATION_MENU_LINK_PAD 10`、`NAVIGATION_MENU_LINK_ICON 16`、`NAVIGATION_MENU_LINK_ICON_TOP 2`、`NAVIGATION_MENU_TITLE_GAP 6`、`NAVIGATION_MENU_BADGE_PAD_X 6`、`NAVIGATION_MENU_BADGE_PAD_Y 2`、`NAVIGATION_MENU_DESCRIPTION_LEADING 1.625`、`NAVIGATION_MENU_HOVER_SPRING`。
- 纯函数：`resolveNavigationMenuLabel`、`isNavigationMenuWide`、`resolveNavigationMenuGridWidth`、`resolveNavigationMenuColumns`、`resolveNavigationMenuPanelWidth`、`resolveNavigationMenuMaxWidth`、`resolveNavigationMenuMaxHeight`、`resolveNavigationMenuPopupTransform`。
- `navigationMenuLook(options?)` 返回 `axis`、`rootStyle`、`rowStyle`、`itemStyle`、`triggerWrapStyle`、`triggerStyle(open)`、`triggerActiveStyle`、`focusVisibleStyle`、`hitSlop`、`triggerContentStyle`、`labelStyle(open, hovered)`、`chevronStyle(open)`、`chevronTint`、`hoverPillStyle`、`pillMotion`、`sharedSpring`、`popupStyle(side, viewportWidth)`、`popupStartingStyle(side)`、`popupEndingStyle(side)`、`scrollStyle(viewportHeight, panelWidth?)`、`contentStyle(panelWidth?)`、`gridStyle(wide, viewportWidth)`、`gridItemStyle`、`linkRowStyle`、`linkRowHoverStyle`、`linkRowFocusVisibleStyle`、`linkIconStyle`、`linkIconTint`、`linkBodyStyle`、`linkTitleRowStyle`、`linkTitleStyle`、`linkBadgeStyle`、`linkBadgeTextStyle`、`linkDescriptionStyle`、`motion`。

## 实测结果

- `tests/components/navigation-menu.test.tsx` 4/4 通过：纯函数/常量（标签、宽/窄网格与列数、面板宽度、最大宽/高、四方向变换）；渲染与交互（导航/列表/项角色、32pt 触发器、标签颜色、默认打开中文顶置菜单的对齐与 Escape 取消、普通链接悬停药丸与恢复、悬停触发器打开并显示 `selected` 与悬停药丸、476/460/228 两列面板几何、图标/标题/徽章/描述样式与间距、切换触发器关闭旧面板并打开 296/280 单列面板、链接角色与选择关闭、自定义内容面板 236pt、纯按钮项、受控 `openItemId` 与悬停切换/离开关闭/点击切换）；深色 + 减弱动效（悬停 `#ffffff11`、选中 `#ffffff1a`、ink `#fafafaff`、muted `#b4b4baff`、badge `#121213ff` 与边框 `#262629ff`）；键盘（Tab 进入、Enter 打开、Escape 取消并归还焦点、Enter 重开、右箭头切换、ArrowDown 进首链接、End 到末链接并选中、ArrowUp 打开并聚焦末链接、面板内 Escape、Home 移动与 Tab 关闭面板）。
- 亮色断言：hover `#09090b0a`、selected `#09090b0f`、secondary `#323236ff`、ink `#09090bff`、muted `#505056ff`、badge 背景 `#fafafaff` / 边框 `#e8e8ebff` / 圆角 `[6,6,6,6]`、描述行高 `22.75`。
- 截图：`docs/screenshots/navigation-menu/{light,dark}.png`（760×330，web 目标，`locale="en"`，`defaultOpenItemId="system"`）显示打开的两列玻璃面板、选中触发器与链接网格；画廊新增 Navigation Menu 卡片（新起一行，位于 Signature Pad / Tour 行下方）。
- 画廊高度更新：headless 20475 → 20682（footer y 20428 → 20635）；web 19601 → 19810（footer y 19559 → 19768）；画廊双色 1100×19810 重拍并裁切底部目检；`gallery/App.test.tsx` 新增 Navigation Menu demo 打开两面板并回报选中项用例。look-guard 3/3、audit 436 文件 0 违规。

## 与 Tone 的差异

- **实现基座**：Tone 使用 Base UI `NavigationMenu` 的单一共享 Portal / Positioner / Viewport 与 `motion/react` `layoutId`；NSH 为每个面板触发项各挂一个 `nsh/base` `HoverCard`，面板各自锚定并定位（`margin 12pt`、`maxWidth = 视口宽 − 16pt`），没有跨面板共享的尺寸过渡 Viewport；切换面板时旧面板以 110ms 退场、新面板同时入场。
- **方向内容切换**：Tone 在同一共享 Viewport 中让旧内容与新内容按 `activationDirection` 交叉淡出 / 淡入位移；NSH 只在新面板挂载时让新内容做方向淡入（180ms 透明 + 220ms ±14pt 位移到 0），旧面板跟随整体弹层退场。
- **悬停药丸**：Tone 用 `motion.span layoutId` 在项间做 spring 布局动画；NSH 用 `sharedElement` + `sharedTransition`（snappy `{520,38,0.9}`）实现同等的跨项滑动，减弱 / 瞬时模式关闭共享动画，药丸直接出现。由于 NSH 按 view 配对共享元素，药丸是项内绝对填充视图（而非独立测量层）。
- **焦点与 Tab 次序**：Tone / Base UI 的 NavigationMenu 使用 roving tabindex（单一 Tab 停靠）；NSH 的 `focusable={false}` 会阻止 `.focus()`，因此所有顶层项都是 Tab 停靠点，另以 Left/Right/Home/End 提供 roving 式移动。面板打开后焦点靠程序化 `.focus()` 进入链接，关闭时依靠 `HoverCard.onClose` 归还焦点（`HoverCard` 本身不管理焦点）。
- **指针延迟**：Tone Base UI 默认 hover 延迟与跳过延迟由库内部处理（约 50ms 级）；NSH 直接使用 `HoverCard` 的 `openDelay 60ms` / `closeDelay 160ms`，并额外在指针进入另一触发器时即时切换。
- **菜单键位**：Tone/Base UI 的键盘行为由组件内部实现；NSH 在列表行与面板内容上以 `onKeyDown` 实现顶层与面板导航（并通过 `panelFocusIndex` 阻止面板按键冒泡到顶层导航），Escape 由 `HoverCard` 原生取消与 `onClose` 焦点归还配合完成。
- **动效时长**：NSH 弹层过渡只接受单一 `transitionDuration`，因此透明度与变换共用 180ms（Tone 为 opacity 160ms / transform 180ms）；退场两者共用 110ms。减弱动效 120ms 仅 fade；内容位移在减弱 / 瞬时模式取消。Tone 的 `.tone-nav-popup` 还声明了 `--popup-width/--popup-height` 变量但无实际尺寸过渡，NSH 直接按内容宽度布局。
- **面板表面**：Tone 通过 `tone-glass-floating` 类与 Tailwind 边框；NSH 直接展开 `glassSurfaceLook("floating")` 并覆盖 `lg` 圆角与 1pt 边框，背景模糊/渐变来自主题 finishes。
- **自定义内容与扩展**：Tone 的 `content` 通常放入 `NavigationMenu.Link` 以便选中自动关闭；NSH `content` 为普通 JSX，面板不会自动关闭。NSH 额外提供 `testID`、`style`、`class`、`accessibilityLabel`、`defaultOpenItemId`、受控 `openItemId` 与 `onOpenChange`，链接 `icon` 额外接受 `ToneIconName` 字符串（16pt ToneIcon），安全 href 复用 `sanitizeBreadcrumbHref` 规则（剥离控制字符，允许 `#`、`?`、相对/根路径与 http/https/mailto/tel，其余丢弃；`#` 仅作按钮）。
- **无 DOM 细节**：没有 `data-popup-open` / `data-activation-direction` 属性、没有 `ResizeObserver`，弹层位置与方向由 HoverCard 定位器和 `windowSize()` 响应式宽度驱动；触发器高度在触控端不放大，而用 hit-slop 达到 44pt。
