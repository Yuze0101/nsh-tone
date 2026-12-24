---
title: Menubar 应用菜单栏
description: ToneMenubar — Tone UI 桌面应用菜单栏，基于 nsh/base Menu + looks/menubar.ts + 共享菜单纸面：横向标题条（32pt/触屏 44pt 标题、13/500 标签、悬停与选中态）、每标题下拉 Tone 菜单（图标/快捷键/复选/单选/禁用/危险/分组、192pt 最小宽、16pt 圆角、288pt 上限滚动）、单开协调、悬停切换与方向键移动。
order: 48
group: core
---

# Menubar 应用菜单栏

`ToneMenubar` 是 Tone 的桌面应用菜单栏：接收 `menus: [{ id, label,
disabled?, items }]`，在一条透明的横向标题条中渲染每个菜单标题；每个标题是
基座 `Menu` 的触发器，弹出菜单复用 Tone 的菜单纸面与声明式
`ToneMenuItem` 行模型（与 `ToneDropdownMenu` / `ToneContextMenu` 相同）。
外观来自 `looks/menubar.ts` 的 `menubarLook`，弹出卡片复用
`looks/context-menu.ts` 的 `contextMenuLook` / `contextMenuBodyStyle` /
`contextMenuContentStyle`（触屏或手机弹出呈现复用 `menuSheetLook`）。

- **标题条**：`role="toolbar"` 的横向行（`gap: 2`、上下 `padding: 2`），默认
  可访问名 `Menubar`（`accessibilityLabel` 或 `ariaLabel` 可覆盖）。每个标题
  为 32pt 高（触屏 44pt）的按钮：12pt 水平内边距、`radii.md` **10pt** 圆角、
  13pt/500 标签，关闭时 `tone-ink-secondary`（浅 `#323236ff` / 深
  `#d4d4d8ff`）；悬停 `tone-bg-hover`、按下 `tone-bg-active`、打开时选中态
  `tone-bg-selected`（浅 `#09090b0f`）且标签转为 `tone-ink`（浅
  `#09090bff` / 深 `#fafafaff`）；禁用标题降低到 45% 不透明度且不可按；
  键盘焦点显示 Tone 双环 `focusRing()` 阴影。
- **单开协调**：同一时刻只开一个菜单。按压标题切换；已有菜单打开时鼠标移入
  另一标题会直接切到它（悬停切换不会额外上报 `onOpenChange`）；`disabled`
  或菜单自身 `disabled` 时标题不可打开。`defaultOpenMenuId` 可让某个菜单初始
  打开（演示/截图用），初始打开不上报 `onOpenChange`。每次基座菜单事件（打开
  `triggerPress`、选择 `select`、Escape/返回 `cancel`、外部按压
  `pressOutside`）以 `onOpenChange({ menuId, open, reason })` 上报。
- **菜单弹层**：基座 `Menu` 把弹层放在标题下方、左对齐：`side="bottom"`、
  `align="start"`、`offset: 6`、`margin: 8`；卡片为 Tone 上下文菜单纸面
  （`tone-bg-popover` 底、1px `tone-border`、16pt 圆角、6pt 内边距、最小宽
  192pt、`shadowPopover`），正文是高度上限 **360pt** 的
  `Scroll(scrollbar={false})`。行复用共享 look：普通动作（16pt 图标、13pt
  标签、右侧快捷键）、`checkbox`/`radio`（勾选/圆点指示器，`role` 为
  `menuitemcheckbox` / `menuitemradio`，`keepOpen` 保持菜单打开）、
  `separator`、`label` 分组标题、`disabled` 与 `destructive`。行高桌面
  **30pt**、6pt 圆角、8pt 水平内边距；悬停/键盘聚焦 `tone-bg-hover`，按下
  `tone-bg-active`；危险行 `tone-danger-ink`。选择非 `keepOpen` 行时先运行行
  `onSelect` 再运行组件 `onSelect(menu, item)`，随后立即以
  `reason: "select"` 关闭并上报。
- **触屏**：无桌面指针时基座 `Menu` 以底部 sheet 呈现（`menuSheetLook` 顶部
  16pt 圆角纸面 + `tone-scrim` 遮罩），按压标题打开、选择关闭；演示在手机
  尺寸画廊测试中覆盖该路径。
- **键盘与嵌套焦点**：标题条内 `ArrowLeft` / `ArrowRight` / `Home` / `End`
  在启用标题间移动焦点（循环，跳过禁用标题），Enter/Space/ArrowDown 由基座
  `Menu` 打开当前标题并聚焦首个可用项（基座键盘行为）；弹层内 Up/Down、
  PageUp/PageDown、typeahead、Return 选择与 Escape 取消由基座处理。与 Tone
  原实现相比：标题条未包 `nsh/base` `Toolbar`（改为自管 roving 焦点，
  `role="toolbar"`），每个标题仍是独立可聚焦按钮（Tab 可逐个经过），未实现
  Tone 的弹簧滑动悬停药丸（改为即时 token 背景过渡）与 `loopFocus` 开关
  （始终循环）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneMenubar, type ToneMenubarMenu } from "nsh-tone";

const sidebar = signal(true);
const menus = (): ToneMenubarMenu[] => [
  {
    id: "file",
    label: "File",
    items: [
      { id: "new", label: "New document", icon: "plus", shortcut: "⌘N", onSelect: () => create() },
      { id: "open", label: "Open…", icon: "folder", shortcut: "⌘O", onSelect: () => open() },
      { type: "separator" },
      { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: () => sidebar.set(!sidebar()) },
      { type: "separator" },
      { id: "export", label: "Export", icon: "download", disabled: true },
    ],
  },
  {
    id: "edit",
    label: "Edit",
    items: [
      { id: "find", label: "Find", icon: "search", shortcut: "⌘F", onSelect: () => find() },
      { id: "date", type: "radio", label: "Sort by date", checked: true, onSelect: () => sort() },
    ],
  },
  { id: "view", label: "View", disabled: true, items: [] },
];

<ToneMenubar
  testID="app-menubar"
  menus={menus()}
  ariaLabel="Application menu"
  onOpenChange={(e) => console.log(e.menuId, e.open, e.reason)}
  onSelect={(menu, item) => console.log("chose", menu.id, item.id)}
/>;

// 初始打开 File 菜单（演示/截图）
<ToneMenubar menus={menus()} defaultOpenMenuId="file" />;

// 整条菜单栏禁用
<ToneMenubar disabled menus={menus()} />;
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `menus` | `ReadonlyArray<ToneMenubarMenu>` | — | 菜单栏的菜单（从左到右）：`id`、`label`、可选 `disabled`、`items: ToneMenuItem[]`。 |
| `disabled` | `boolean` | `false` | 禁用全部标题并关闭已打开菜单。 |
| `defaultOpenMenuId` | `string \| null` | — | 初始打开的菜单 id（非受控；初始打开不上报 `onOpenChange`）。 |
| `accessibilityLabel` | `string \| null` | `"Menubar"` | 菜单栏条的可访问名。 |
| `ariaLabel` | `string \| null` | — | `accessibilityLabel` 的 Tone 兼容别名（优先级低于 `accessibilityLabel`）。 |
| `onOpenChange` | `(e: { menuId: string; open: boolean; reason: OpenChangeReason }) => void` | — | 某个菜单打开/关闭及基座原因（`triggerPress`、`select`、`cancel`、`pressOutside` 等）。 |
| `onSelect` | `(menu: ToneMenubarMenu, item: ToneMenuItem) => void` | — | 任意行被选择（在其自身 `onSelect` 之后）。 |
| `testID` | `string` | — | 条标识；标题 `${testID}-trigger-${menu.id}`、行 `${testID}-${menu.id}-${item.id}`、分隔线 `${testID}-${menu.id}-separator-${index}`、正文 `${testID}-${menu.id}-body`。 |
| `style` | `Live<ViewStyle>` | — | 追加到标题条样式（`menubarLook().barStyle` 之上）。 |
| `class` | `string` | — | 标题条类名。 |

导出：`ToneMenubar`（默认导出同名）、`ToneMenubarProps`、`ToneMenubarMenu`，
并复用 `dropdown-menu` 导出的 `ToneMenuItem` / `ToneMenuItemKind`。look：
`looks/menubar.ts` 的 `menubarLook()` 返回 `barStyle`、`triggerStyle`、
`triggerHoverStyle`、`triggerActiveStyle`、`triggerSelectedStyle`、
`triggerFocusVisibleStyle`、`triggerDisabledStyle`、`triggerClass`、
`labelClass`、`labelStyle`；弹出层复用 `contextMenuLook` /
`contextMenuBodyStyle` / `contextMenuContentStyle` 与 `menuSheetLook`、菜单行
look（`menuItemLook`/`menuItemLabel`/`menuItemNote`/`menuItemGlyph`/
`menuLabelStyle`/`menuSeparator`），全部已从 `nsh-tone` 导出。

## 状态与 Token（实测）

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 标题（关闭） | `tone-ink-secondary` `#323236ff`，13pt/500 | `#d4d4d8ff` |
| 标题（打开/选中） | `tone-ink` `#09090bff`，`tone-bg-selected` `#09090b0f` | `#fafafaff` / `tone-bg-selected` 深色值 |
| 标题悬停/按下 | `tone-bg-hover` / `tone-bg-active` | 同 token 深色值 |
| 标题禁用 | `opacity: 0.45` | 同 |
| 弹出卡片（`role:menu`） | `tone-bg-popover` `#ffffffff`、1px `tone-border` `#e8e8ebff`、16pt 圆角、`shadowPopover` | `#1d1d20ff` / `#262629ff` |
| 普通行文字 | `tone-ink` `#09090bff` | `#fafafaff` |
| 危险行文字 | `tone-danger-ink` `#bf2328ff` | `#ff9592ff` |
| 禁用行文字 | `tone-ink-disabled` `#a1a1aaff` | `#52525bff` |
| 行悬停/键盘聚焦/按下 | `tone-bg-hover` / `tone-bg-active` | 同 token 深色值 |
| 分隔线 | `tone-rail` 1pt | 同 token 深色值 |

实测（900×600 桌面 Linux）：File 标题 `(20, 54)` 宽 53pt、高 **32pt**、
圆角 `[10,10,10,10]`，打开时背景 `#09090b0f`；关闭的 Edit 标签
`#323236ff`、打开的 File 标签 `#09090bff`、13pt/500。弹层 `role:menu` 背景
`#ffffffff`、圆角 `[16,16,16,16]`、1px `#e8e8ebff`、带阴影；正文
`(27, 99)` 宽 **178pt**、高 174pt（5 行 + 2 分隔线，≤360），行 `(27, 99)`
178×**30pt**、圆角 `[6,6,6,6]`、文字色 `#09090bff`（Delete `#bf2328ff`、
Export `#a1a1aaff`）；行左缘为标题左缘 +7pt（1pt 边框 + 6pt 内边距），
行顶边为标题底边 +13pt（6pt 间距 + 7pt）。深色卡片
`#1d1d20ff`/边 `#262629ff`，New `#fafafaff`、Delete `#ff9592ff`、Export
`#52525bff`，File 标签 `#fafafaff`、Edit 标签 `#d4d4d8ff`。

## 无障碍与键盘

- 标题条为 `role="toolbar"`，名称默认 `Menubar`（`ariaLabel`/`accessibilityLabel`
  可改）；标题为 `button`，带 `hasPopup` 与 `expanded`（打开时为 `true`），
  禁用标题对读屏为禁用并拒绝按压（测试按压被禁用标题返回
  `ERR_NSH_TEST_DISABLED`；整栏 `disabled` 的 Window 菜单同样禁用）。弹层为
  `role="menu"`，行角色 `menuitem` / `menuitemcheckbox` / `menuitemradio`；
  禁用行 `disabled` 且按键跳过（Edit 菜单 Undo 禁用）。
- 键盘：Tab 进入标题条聚焦标题；`ArrowLeft`/`ArrowRight`/`Home`/`End` 在
  启用标题间移动焦点（循环、跳过禁用标题），Enter/Space 打开聚焦标题的菜单；
  打开后由基座 `Menu` 接管（Up/Down/PageUp/PageDown、typeahead、Return 选择、
  Escape 取消）。实测默认打开 File 后 Escape 记录 `file:false:cancel`；
  Tab+Enter 打开 File 记录 `file:true:triggerPress`，Escape 关闭后 Tab →
  ArrowRight → Enter 打开 Edit 并记录 `edit:true:triggerPress`；Edit 内
  Undo 禁用、Name/Date modified 为 `menuitemradio` 且选择后更新选中态。
- 鼠标：点击标题切换打开；已有菜单打开时悬停另一标题直接切换（实测 File
  打开时悬停 Edit 后仅显示 Edit 菜单，再悬停 Help 切到 Help）；无菜单打开时
  仅悬停不会打开。外部按压关闭菜单（`pressOutside`）且按压继续传给下方按钮
  （实测 Outside 计数）；Escape 取消（`cancel`）；选择普通/单选行上报
  `select` 并关闭，`keepOpen` 复选行保持打开并切换勾选（Show sidebar）。
- 触屏：基座把菜单呈现为底部 sheet（`menuSheetLook` + `tone-scrim`），按压
  标题打开、选择关闭；画廊手机尺寸测试覆盖 File → New document 路径。

## 审计与验证

- 组件测试：`tests/components/menubar.test.tsx` **4/4**（入口
  `tests/components/entries/menubar.tsx`，浅/深 900×600 桌面 Linux）：
  1. `defaultOpenMenuId="file"` 初始打开 File（`expanded=true`），角色/行文本/
     快捷键/禁用/复选/分隔线、弹层与行几何/token、标题几何/圆角/颜色、
     行对齐与间距；Show sidebar keep-open 切 `false` 保持打开；Delete 危险行
     关闭并上报 `file:false:select` / `pick:file/...` / `run:...`。
  2. Edit 按压打开（`edit:true:triggerPress`），Undo 禁用、radio 角色与选中、
     选择 Date modified 关闭并记录；重开显示新选中、Escape `edit:false:cancel`；
     外部按压 `edit:false:pressOutside` 且 Outside 按钮生效；View 标题禁用、
     按压拒绝；`disabled` 菜单栏 Window 标题禁用且 `role:toolbar[Window menu]`
     可访问。
  3. 悬停 File→Edit→Help 切换单开菜单；无菜单时悬停不打开；Tab+Enter 打开
     File、Escape 后 Tab+→+Enter 打开 Edit。
  4. 深色切换：弹层/行/标题/危险/禁用文字 token 与切回浅色。
- 画廊：`gallery/src/demos/menubar.tsx` 位于 **Overlays & Menus 卡片**
  （CommandDialogDemo 之后）：预览卡含状态行 `demo-menubar-status` 与
  File（New document/Open…/Show sidebar/Export 禁用）/ Edit（Find/Duplicate）
  / Help（Documentation）菜单栏；`gallery/App.test.tsx` **3/3** 通过（触屏
  按压 File 标题打开 → `File menu open` → 选择 New document 关闭 →
  `New document created`）。画廊 headless 高度 6300→**6450**，Web 截图
  1100×6050→**1100×6200**（页脚完整可见）。
- 截图：`docs/screenshots/menubar/{light,dark}.png`（760×420）：File 标题选中
  背景与偏黑标签，File 弹层在标题下方左对齐（192pt 宽、16pt 圆角、hairline
  边、阴影），含 New document/Open… 图标与快捷键、Show sidebar 勾选、分隔线
  与禁用 Export；深浅色均目视复查；`docs/screenshots/gallery/{light,dark}.png`
  重拍并检查页脚。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **191 文件 0 违规**
  （0 MUST · 0 SHOULD）；look/UI/demo/shot 无颜色字面量。全量 harness
  `node scripts/run-tests.ts` **ALL PASS 17/17**。
