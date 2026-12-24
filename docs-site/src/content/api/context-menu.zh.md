---
title: Context Menu 右键菜单
description: ToneContextMenu — Tone UI 右键/长按菜单，基于 nsh/base ContextMenu + looks/context-menu.ts：光标处锚定的 192pt 最小宽纸面菜单（16pt 圆角、6pt 内边距、360pt 高度上限的滚动行区）、声明式 items（图标/快捷键/复选/单选/禁用/危险/分组）、受控/非受控与触屏底部 sheet 呈现。
order: 46
group: core
---

# Context Menu 右键菜单

`ToneContextMenu` 是 Tone 的上下文菜单：包装 `nsh/base` `ContextMenu`，
按 Tone 的右键菜单规格通过 `looks/context-menu.ts` 的 `contextMenuLook`
绘制弹出纸面卡片——`tone-bg-popover` 底、1px `tone-border` 边、`radii.lg`
**16pt** 圆角、**6pt** 内边距、**最小宽 192pt**（Tone `min-w-[192px] p-1.5
rounded-[var(--tone-radius-lg)]`）、`shadowPopover` 阴影，行内容放在高度上限
**360pt**（Tone `max-h-[min(360px,…)]`）的 `Scroll(scrollbar={false})` 中。
桌面上在指针位置弹出（`offset` 默认 4、`margin` 默认 8，自动保持在可用
空间内）；触屏上基座按 `presentation` 打开底部 sheet（使用
`menuSheetLook` 顶部圆角纸面 + `tone-scrim` 遮罩）；也可显式强制
`presentation="popover"` 或 `"sheet"`。

- **触发**：`trigger` 是菜单所属元素：桌面副键（右键/双指点击）在指针处打开
  （`reason: "contextMenu"`）；触屏长按（`reason: "longPress"`）打开
  （`presentation="auto"` 时手机/紧凑宽度为底部 sheet）；触屏以外的平台支持
  Shift+F10 / Menu 键与读屏的“显示菜单”动作，焦点落到首个可用项并在关闭后
  归还触发器；应用把受控 `open` 设为 `true` 时菜单在触发器下方以键盘方式
  打开并聚焦首个可用项。`disabled` 时副键/长按均无效。
- **声明式 items**：复用 `ToneMenuItem`（与 `ToneDropdownMenu` 同一套行模型与
  look）：普通动作（`icon` 前置图标、`shortcut` 右侧快捷键、`destructive`
  危险墨色与图标、`disabled` 禁用降低透明度）、`checkbox` / `radio` 可选项
  （勾选/圆点指示器，`role` 为 `menuitemcheckbox` / `menuitemradio`，
  `keepOpen` 保持菜单打开）、`separator` 分隔线与 `label` 分组标题。每行高
  30pt（桌面）、6pt 圆角、8pt 左右内边距，悬停/键盘聚焦使用 `tone-bg-hover`，
  按下 `tone-bg-active`。选择普通行或单选行后菜单关闭并上报
  `reason: "select"`；`keepOpen` 行保持打开并实时更新 `checked`。
- **交互与回调**：选择先调用行的 `onSelect` 再调用组件的 `onSelect(item)`；
  `onOpenChange({ open, reason })`（`contextMenu` / `longPress` /
  `pressOutside` / `backdropPress` / `select` / `cancel`）、`onOpen`、
  `onClose`、`onCancel`（未选择而尝试关闭）、`onPosition`（弹出侧边、边界与
  可用空间）透传基座；`closeOnPressOutside` 默认 true，设为 false 时桌面
  外部副键继续传递并可移向新指针位置（基座语义）。
- **呈现与样式**：`maxHeight` 设置正文高度上限（默认 360）；`style` 追加到
  弹出卡片（sheet 呈现时追加到 sheet 纸面之上不影响）；`bodyStyle` 追加到
  滚动正文；`backdropStyle` 追加到 `tone-scrim` 遮罩；160ms opacity +
  `scale(0.96)` 进入/退出动效；主题切换时样式实时重读 token。

## 用法

```tsx
import { signal, Text, View } from "nsh";
import { ToneContextMenu, type ToneMenuItem } from "nsh-tone";

const sidebar = signal(true);
const items = (): ToneMenuItem[] => [
  { id: "open", label: "Open", icon: "folder", shortcut: "⌘O", onSelect: () => openFile() },
  { id: "duplicate", label: "Duplicate", icon: "copy", shortcut: "⌘D", onSelect: () => duplicate() },
  { id: "paste", label: "Paste", icon: "copy", shortcut: "⌘V", disabled: true },
  { type: "separator" },
  { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: () => sidebar.set(!sidebar()) },
  { type: "separator" },
  { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => remove() },
];

<ToneContextMenu
  testID="file-menu"
  items={items()}
  onOpenChange={(e) => console.log(e.open, e.reason)}
  onPosition={(e) => console.log(e.placement)}
  trigger={
    <View testID="file-row" role="button" style={{ padding: 10 }}>
      <Text>Report.md</Text>
    </View>
  }
/>;

// 受控打开（键盘/按钮触发同样在触发器下方打开首项聚焦）、固定 200pt 上限、强制 sheet
<ToneContextMenu
  open={menu()}
  maxHeight={200}
  presentation="sheet"
  items={items()}
  onOpenChange={(e) => menu.set(e.open)}
  trigger={<View>{rowContent}</View>}
/>;
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `trigger` | `JSX.Element` | — | 菜单所属元素：副键（桌面）、长按（触屏）或 Shift+F10/Menu 键打开；保留自身角色与按压。 |
| `items` | `ReadonlyArray<ToneMenuItem>` | — | 菜单行：动作、复选/单选、分隔线与分组标题，按顺序排列。 |
| `open` | `boolean` | — | 受控可见性；未给时由基座维护内部状态。 |
| `disabled` | `boolean` | `false` | 不显示菜单：副键与长按均无效。 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 桌面/常规宽度平板弹出、手机/紧凑宽度底部 sheet；可强制其一。 |
| `offset` | `number` | `4` | 弹出时与指针的间距（pt）。 |
| `margin` | `number` | `8` | 与安全区边缘保持的距离（pt）。 |
| `closeOnPressOutside` | `boolean` | `true` | 弹出时点击外部关闭；false 时基座保持打开并传递外部副键。 |
| `maxHeight` | `number` | `360` | 正文滚动区高度上限（pt）。 |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 打开/关闭与原因；受控时在回调中同步 `open`。 |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 退场后移除。 |
| `onCancel` | `() => void` | — | 用户未选择而尝试关闭（Escape/返回、外部按压/遮罩）。 |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | 弹出位置确定后的侧边、边界与可用空间。 |
| `onSelect` | `(item: ToneMenuItem) => void` | — | 任意行被选择（在其自身 `onSelect` 之后）。 |
| `testID` | `string` | — | 根标识；行 `${testID}-${item.id}`、分隔线 `${testID}-separator-${index}`、正文 `${testID}-body`。 |
| `style` | `Live<ViewStyle>` | — | 追加到弹出卡片（`contextMenuLook` 之上）。 |
| `bodyStyle` | `ViewStyle` | — | 追加到正文滚动区样式。 |
| `class` | `string` | — | 弹出卡片类名。 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim`（sheet 呈现）。 |

导出：`ToneContextMenu`（默认导出同名）、`ToneContextMenuProps`、
`ToneContextMenuPresentation`，并复用 `dropdown-menu` 导出的 `ToneMenuItem` /
`ToneMenuItemKind`。look：`looks/context-menu.ts` 的
`contextMenuLook({ style })` 返回 popup 卡片样式；
`contextMenuBodyStyle(maxHeight)` 返回正文滚动上限样式；
`contextMenuContentStyle()` 返回行容器 `gap: 1`，均已从 `nsh-tone` 导出。

## 状态与 Token（实测）

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 弹出卡片（`role:menu`） | `tone-bg-popover` → `#ffffffff`、1px `tone-border` → `#e8e8ebff`、16pt 圆角、`shadowPopover` | `#1d1d20ff` / `#262629ff` |
| 普通行文字 | `tone-ink` `#09090bff` | `#fafafaff` |
| 危险行文字（Delete） | `tone-danger-ink` `#bf2328ff` | `#ff9592ff` |
| 禁用行文字（Paste） | `tone-ink-disabled` `#a1a1aaff` | `#52525bff` |
| 行高亮（hover/键盘 focus） | `tone-bg-hover`；按下 `tone-bg-active` | 同 token 深色值 |
| 分隔线 | `tone-rail` 1pt | 同 token 深色值 |
| sheet 呈现（触屏） | `menuSheetLook` 顶部 16pt 圆角纸面 + `tone-scrim` 遮罩 | 同 token 深色值 |

实测（800×600 桌面 Linux）：右键 `Report.md` 行后 `role:menu` 卡片背景
`#ffffffff`、圆角 `[16,16,16,16]`、四边 1pt `#e8e8ebff`、带阴影；正文
`-body` 宽 **178pt**（192pt 最小宽 − 12pt 内边距 − 2pt 边框）、10 行菜单高
263pt ≤ 360pt；普通行 178×**30pt**、圆角 `[6,6,6,6]`；分隔线高 1pt；右侧
快捷键使用等宽数字的弱化墨色。`maxHeight={140}` 的 18 行菜单正文高度在
120–140pt 之间，滚轮 `y=100` 后首行上移；受控 `open=true` 时菜单位于触发器
下方（`menu.x ≥ trigger.x`、`menu.y ≥ trigger.y + trigger.height`）。触屏
390×760 长按后以底部 sheet 打开（首项位于 y>300）并能选择关闭。

## 无障碍与键盘

- 弹出菜单以 `role="menu"` 呈现，行角色为 `menuitem` /
  `menuitemcheckbox` / `menuitemradio`；禁用行通过 `disabled` 标记且不可选择
  （实测 `Paste` 禁用、`Show sidebar` 为 `menuitemcheckbox` 且选中、
  `Name`/`Date modified` 为 `menuitemradio`）。选择、Escape、外部按压/遮罩
  均关闭菜单并上报原因（`select` / `cancel` / `pressOutside` /
  `backdropPress`）；受控模式下由 `onOpenChange` 驱动应用状态。
- 键盘：桌面右键打开时焦点留在指针路径，Down/Home 聚焦首个可用项，Up/End
  聚焦最后一个；Shift+F10 / Menu 键或应用设置 `open=true` 打开时焦点直接
  落到首个可用项并在关闭后归还触发器；Escape/返回取消；字母数字 typeahead
  与方向键移动焦点、PageUp/PageDown 翻页均来自基座。实测 Escape 记录
  `false:cancel`，外部/遮罩关闭等也走 `onCancel`。
- 触屏：长按 400ms（测试 `longPress` 500ms）打开底部 sheet，按住移动 10pt
  取消；sheet 以 `role="menu"` 行呈现，选中行后关闭；`presentation="sheet"`
  在桌面强制呈现 sheet 时副键同样能打开并选择/取消（实测 `true:contextMenu`
  与 `false:cancel`）。
- 触发器保留自身角色与按压；关闭后焦点归还触发器（基座行为）。

## 审计与验证

- 组件测试：`tests/components/context-menu.test.tsx` **4/4**（入口
  `tests/components/entries/context-menu.tsx`，浅/深 800×600 桌面 Linux +
  触屏 390×760）：右键打开菜单的文本/角色/禁用/复选/单选/分隔线、行
  几何与颜色、`role:menu` 纸面 token；选择 Open 关闭并记录
  `pick:open|picked:open` / `false:select`；危险 Delete 选择；`Show sidebar`
  keep-open 切为未选中且菜单仍开、单选 `Date modified` 关闭；Escape 取消；
  禁用目标不打开；受控菜单右键→Escape、按钮打开时位于触发器下方且选择
  Share 关闭并记录 `false:select`；强制 sheet 的右键打开/选择/取消；长正文
  `maxHeight={140}` 高度 ≤140 且滚轮上移汇报行、浅/深/实时换肤 token 切换；
  触屏长按长按打开 sheet（`true:longPress`）并选择 Open 关闭。
- 画廊：`gallery/src/demos/context-menu.tsx` 位于 **Overlays & Menus 卡片**
  （DropdownDemo 之后）：预览卡状态行 `demo-context-status` + `Report.md`
  文件行触发器（图标行 + “Right-click or hold”）；菜单含 Open/Duplicate
  快捷键、Show sidebar 复选（keep-open）、Delete 危险行；`gallery/App.test.tsx`
  **3/3** 通过（触屏长按打开 → `Context menu open` → 按 Show sidebar →
  `Sidebar hidden` 且菜单保持打开 → 按 Delete 关闭 → `Deleted Report.md`）。
  画廊 headless 高度 6000→**6150**，Web 截图 1100×5750→**1100×5900**（页脚
  完整可见）。
- 截图：`docs/screenshots/context-menu/{light,dark}.png`（760×400）：受控打开
  的菜单浮于 `Report.md` 行下方（192pt 宽、16pt 圆角、hairline 边、阴影），
  含图标、⌘O/⌘D 快捷键、Show sidebar 勾选与分隔线、红色 Delete；深浅色均
  目视复查；`docs/screenshots/gallery/{light,dark}.png` 重拍并检查页脚。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **183 文件 0 违规**
  （0 MUST · 0 SHOULD）；look/UI/demo/shot 无颜色字面量。全量 harness
  `node scripts/run-tests.ts` **ALL PASS 17/17**。
