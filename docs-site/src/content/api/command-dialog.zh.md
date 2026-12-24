---
title: Command Dialog 命令面板
description: ToneCommandDialog — Tone UI 命令面板，基于 nsh/base Command + Dialog + looks/command-dialog.ts：512pt 浮动纸面卡片（22pt 圆角）、搜索头（图标/过滤输入/清除/ESC 关闭）、288pt 上限的分组命令列表（图标、快捷键、提示、勾选、禁用）、空态与「Move/Run + 计数」页脚，原生过滤、方向键/Return/Escape 键盘导航与受控/非受控开合。
order: 47
group: core
---

# Command Dialog 命令面板

`ToneCommandDialog` 是 Tone 的搜索优先命令面板：把 `nsh/base` `Command`
放进基座模态 `Dialog`，由 `looks/command-dialog.ts` 的 `commandDialogLook`
绘制 Tone 卡片——**512pt** 宽（Tone `max-w-lg`）、`radii.xl` **22pt** 圆角、
1px `tone-border` 边、`tone-bg-popover` 底、`shadowPopover` 阴影、
`overflow: hidden`，桌面距窗口顶 **96pt**（触屏 16pt）居中于 `tone-scrim`
遮罩之上。基座 `Command` 负责原生过滤、分组、虚拟化列表、键盘（↑↓ /
PageUp/PageDown / Return / Escape 先清查询再取消）、禁用跳过、typeahead
与 listbox 读屏角色；本组件负责搜索头、行内容、空态与页脚，并把它放进
模态对话框（焦点陷阱与归还、遮罩关闭）。

- **搜索头**：一行 `searchPrefix` 搜索图标（15pt `tone-ink-muted`）+ 撑满
  的搜索输入（桌面 14pt / 触屏 16pt，`tone-ink` 文字、`tone-ink-faint`
  占位符，受控查询实时过滤）+ `searchSuffix`：查询非空时出现幽灵清除按钮
  （`x`，读屏名 `Clear search`，点击清空查询与计数并同步 `onQueryChange`），
  以及常驻的幽灵 ESC 按钮（内含 `ToneKbd` "ESC"，读屏名
  `Close command palette`）。头部下方 1px `tone-border-subtle` 分隔线，
  最小高度实测 45pt。
- **命令列表**：`maxHeight` 固定 **288pt**（Tone `max-h-[18rem]`）的
  `Scroll` 列表，内边距 6pt；按 `group` 分组，组标题 13pt/500
  `tone-ink-muted`（`padding 4/10`），组间不画分隔线（分组间距即层级）。
  行高 **36pt**（触屏 44pt）、10pt 圆角、左右 12pt 内边距：可选前置
  `ToneIcon` 16pt 图标、13pt/500 `tone-ink` 标签、`hint`（mono 12pt
  `tone-ink-muted`，最大 180pt）、`shortcut` 键帽（`ToneKbd` sm 18pt，
  按传入文本原样显示，不绑定键位）、`checked` 时尾部勾选图标。悬停/键盘
  高亮使用 `tone-bg-hover` / `tone-bg-selected`，按下 `tone-bg-active`，
  禁用行 `opacity: 0.45` 且方向键与 Return 跳过、按压无效。
- **过滤与计数**：查询不区分大小写匹配标签、`keywords`（字符串或数组）、
  `hint` 与分组名（后两者并入基座 keywords）；无匹配时显示居中的空态
  `No matching commands`（上下 40pt），页脚计数为 0。页脚为 1px
  `tone-border-subtle` 顶边框行：左侧 `↑↓ Move` 与 `↵ Run` 键帽提示
  （13pt `tone-ink-muted`），右侧等宽数字 `${n} items` 实时显示匹配数。
- **交互与开合**：`open` 受控或内部状态（`defaultOpen`）；面板每次关闭时
  清空查询（含应用主动关闭）。选择行（Return 或按压）先调用行的
  `onSelect`，再调用组件的 `onSelect(item)`，然后以
  `onOpenChange({ open: false, reason: "select" })` 请求关闭（非受控时
  立即关闭）。Escape 在查询非空时由基座清空查询、保持打开；查询为空时
  调用 `onCancel` 并以 `reason: "cancel"` 关闭；头部 ESC 按钮直接以
  `cancel` 关闭并记录 `onCancel`。描边按压/`closeOnBackdropPress` 由基座
  `Dialog` 处理。`onOpen` / `onClose`（出现/退场后）透传基座。
- **可访问名**：调色板 `accessibilityLabel` 默认 `Command palette`，列表
  标签默认 `Commands`，搜索框标签默认 `searchAccessibilityLabel ??
  accessibilityLabel`；行是 `role="option"`（禁用 `aria-disabled`，选中
  行由基座播报）；搜索框自动聚焦（`autoFocus` 默认 true），打开即可输入。

## 用法

```tsx
import { signal } from "nsh";
import { ToneButton, ToneCommandDialog, type ToneCommandItem } from "nsh-tone";

const open = signal(false);
const items = (): ToneCommandItem[] => [
  { id: "go-inbox", label: "Go to Inbox", icon: "folder", shortcut: "⌘1", keywords: ["mail"], group: "Go to", onSelect: () => openInbox() },
  { id: "go-drafts", label: "Go to Drafts", icon: "file-text", shortcut: "⌘2", group: "Go to", onSelect: () => openDrafts() },
  { id: "new-message", label: "New Message", icon: "plus", shortcut: "⌘N", keywords: ["compose", "write"], group: "Commands", onSelect: () => compose() },
  { id: "star", label: "Star Conversation", icon: "heart", shortcut: "⌘⇧L", checked: true, group: "Commands", onSelect: () => star() },
  { id: "export", label: "Export Mailbox", icon: "download", disabled: true, group: "Commands" },
  { id: "theme-dark", label: "Dark Appearance", icon: "sun-moon", hint: "Theme", keywords: ["night"], group: "Commands", onSelect: () => setDark() },
];

<ToneButton label="Search commands" icon="search" onPress={() => open.set(true)} />
<ToneCommandDialog
  open={open()}
  items={items()}
  placeholder="Search commands…"
  onSelect={(item) => console.log("ran", item.id)}
  onQueryChange={(q) => console.log("query", q)}
  onOpenChange={(e) => {
    open.set(e.open);
    if (!e.open) console.log(e.reason);
  }}
/>;

// 非受控、固定 440pt 宽、禁止遮罩关闭
<ToneCommandDialog
  defaultOpen
  width={440}
  closeOnBackdropPress={false}
  items={items()}
  onCancel={() => console.log("dismissed")}
/>;
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` | `ReadonlyArray<ToneCommandItem>` | — | 命令列表（按顺序）：`id`、`label`、可选 `group`/`icon`/`hint`/`keywords`/`shortcut`/`disabled`/`checked`/`onSelect`。 |
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（初始 `defaultOpen`）。 |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开。 |
| `onSelect` | `(item: ToneCommandItem) => void` | — | 任意命令被选择（在其自身 `onSelect` 之后）。 |
| `onOpenChange` | `(e: { open: boolean; reason: DialogChangeReason \| "select" }) => void` | — | 关闭请求与原因（`select`、`cancel`、`backdropPress` 等）；受控时同步 `open`。 |
| `onCancel` | `() => void` | — | 用户未选择而尝试关闭（空查询 Escape、ESC 按钮、遮罩）。 |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 退场后移除。 |
| `onQueryChange` | `(query: string) => void` | — | 查询变化（输入、Escape 清空、清除按钮）。 |
| `placeholder` | `string` | `"Search commands…"` | 搜索框占位符。 |
| `accessibilityLabel` | `string` | `"Command palette"` | 面板与列表读屏名称；未设时面板为 `"Command palette"`、列表为 `"Commands"`。 |
| `searchAccessibilityLabel` | `string` | 同 `accessibilityLabel` | 搜索框读屏名称。 |
| `closeLabel` | `string` | `"Close command palette"` | 头部 ESC 按钮读屏名称。 |
| `emptyLabel` | `string` | `"No matching commands"` | 无匹配时的空态文案。 |
| `width` | `number` | `512` | 卡片宽度（pt，最大受遮罩 92% 限制）。 |
| `closeOnBackdropPress` | `boolean` | `true` | 点击遮罩关闭。 |
| `autoFocus` | `boolean` | `true` | 打开时搜索框自动聚焦。 |
| `testID` | `string` | — | 根标识；卡片 `${testID}-card`、命令 `${testID}-command`、清除 `${testID}-clear`、关闭 `${testID}-close`、页脚 `${testID}-footer`。 |
| `style` | `Live<ViewStyle>` | — | 追加到卡片样式（`commandDialogLook` 之上）。 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim` 遮罩。 |
| `class` | `string` | — | 卡片类名。 |

导出：`ToneCommandDialog`（默认导出同名）、`ToneCommandDialogProps`、
`ToneCommandItem`。look：`looks/command-dialog.ts` 的
`commandDialogLook({ width, style })` 返回 `cardStyle`、`overlayStyle`、
`searchBarStyle`、`searchStyle()`、`iconTint`、`listStyle`、`itemClass`、
`rowStyle`、`labelStyle`、`hintStyle`、`groupHeadingStyle`、
`separatorStyle`、`emptyStyle`、`emptyTextStyle`、`footerStyle`、
`footerHintStyle`、`footerCountStyle`，已从 `nsh-tone` 导出。

## 状态与 Token（实测）

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 卡片表面 | `tone-bg-popover` → `#ffffffff`、1px `tone-border` → `#e8e8ebff`、22pt 圆角、`shadowPopover` | `#1d1d20ff` / `#262629ff` |
| 搜索条/页脚分隔线 | `tone-border-subtle` 1pt | 同 token 深色值 |
| 行标签 | `tone-ink` `#09090bff` 13pt/500 | `#fafafaff` |
| 组标题 / hint / 页脚提示与计数 | `tone-ink-muted` `#505056ff` | `#b4b4baff` |
| 高亮行 | `tone-bg-selected`（键盘/指针高亮）；悬停 `tone-bg-hover`；按下 `tone-bg-active` | 同 token 深色值 |
| 禁用行 | `tone-ink` 内容 + 整体 `opacity: 0.45` | 同 token 深色值 |
| 遮罩 | `tone-scrim` | 同 token 深色值 |

实测（900×700 桌面 Linux）：卡片 **512×374pt** 位于 `(194, 96)`；四周 1px
`#e8e8ebff` 边、圆角 `[22, 22, 22, 22]`、带阴影、背景 `#ffffffff`；列表
`role:listbox[Commands]` 位于 `(195, 142)`、宽 510pt、高 **288pt** 并随
滚轮滚动（`y=120` 使首行上移/移出）；行 `(201, 172)`、宽 498pt、高
**36pt**；搜索输入 `(236, 111)` 宽 398pt、文字高 16pt；头部 ESC 按钮
`(644, 105)` **45×28pt**（右缘 689 = 卡片右边 − 1pt 边框 − 16pt 内边距，
高 28pt）；页脚 `y=430`、高 39pt、宽 510pt；搜索头高 45pt。深色卡片
`#1d1d20ff` / 边 `#262629ff`，行标签 `#fafafaff`，组标题/hint/页脚提示
`#b4b4baff`。

## 无障碍与键盘

- 面板以模态 `role="dialog"` 名称 `Command palette` 呈现（遮罩与焦点陷阱
  由基座 `Dialog` 管理，打开时搜索框聚焦、关闭后归还焦点）；列表
  `role="listbox"` 名称 `Commands`，行 `role="option"`，禁用行
  `aria-disabled` 且按键跳过。空态文案 `No matching commands` 在无匹配时
  显示，页脚计数同步为 `0 items`。
- 输入即原生过滤：`theme` 只剩 `Dark Appearance` / `Light Appearance` 且
  计数 `2 items`；清除按钮恢复全部命令与 `11 items`。↑↓ 移动高亮并跳过
  禁用项（`go to` 后按两次 ↓ 再 Return 运行 `Go to Archive`），Return 运行
  高亮项并关闭（`run:inbox` / `pick:go-inbox` / `false:select`），按压行
  同样选择并关闭（`Star Conversation`）。查询非空时 Escape 先清空查询
  保持打开；查询为空时 Escape 触发 `onCancel` 记录并关闭
  （`cancel-attempt`、`false:cancel`）；头部 ESC 按钮直接关闭并记录
  `false:cancel`。禁用项 `Export Mailbox` 上 Return 不运行、面板保持打开。
  每次关闭（选择/取消）后再次打开查询已清空（`Star Conversation` 可直接
  按压选中验证）。
- 行内快捷键键帽仅按传入显示文本原样呈现（Tone `shortcut` 为展示文案，
  本实现不绑定全局键位，也未实现 Tone 的 `Cmd/Ctrl+K` 全局监听）。

## 审计与验证

- 组件测试：`tests/components/command-dialog.test.tsx` **4/4**（入口
  `tests/components/entries/command-dialog.tsx`，浅/深 900×700 桌面 Linux，
  11 条命令 / 3 分组）：
  1. 打开后分组/命令/快捷键/提示/页脚提示与 `11 items` 可见，`Export
     Mailbox` 禁用；卡片 512×374 `(194,96)`、圆角 22、边框/阴影/背景
     token；列表 288pt、行 498×36 `(201,172)`、输入/ESC 按钮/页脚几何；
     滚轮 y=120 使首行上移或移出；Return 运行 `Go to Inbox` 并记录
     `run:inbox`、`pick:go-inbox`、`false:select`。
  2. 输入 `theme` 过滤到 2 项且计数 `2 items`、`query:theme`；按清除恢复
     11 项；输入 `zzz` 显示 `No matching commands` 与 `0 items`；Escape
     第一次清空查询仍开、第二次关闭记录 `cancel-attempt` 与
     `false:cancel`；禁用 `Export Mailbox` 上 Return 不运行；Escape 清查询
     后关闭。
  3. `go to` 过滤 4 项，↓↓ + Return 运行 `Go to Archive`；按压
     `Star Conversation` 选择关闭；头部 ESC 按钮以 `cancel` 关闭。
  4. 深色卡片 `#1d1d20ff`/边 `#262629ff`、标签 `#fafafaff`、组标题/hint/
     页脚提示 `#b4b4baff`。
- 画廊：`gallery/src/demos/command-dialog.tsx` 位于 **Overlays & Menus 卡片**
  （ContextMenuDemo 之后）：预览卡含状态行 `demo-command-status`、
  `Search commands` 按钮（icon search / trailing chevron）与 `⌘ K` 键帽
  提示；面板含 Go to / Commands 两组 6 项（快捷键、Star Conversation
  勾选、Export Mailbox 禁用、Dark Appearance 的 Theme hint），`gallery/App.test.tsx`
  **3/3** 通过（打开 → 输入 `theme` → 按压 `Dark Appearance` → 关闭并
  显示 `Dark appearance selected`；再次打开 → 按压 ESC 按钮 →
  `Command dismissed`）。画廊 headless 高度 6150→**6300**，Web 截图
  1100×5900→**1100×6050**（页脚完整可见）。
- 截图：`docs/screenshots/command-dialog/{light,dark}.png`（760×520）：调色板
  卡片位于遮罩上方（512pt 宽、22pt 圆角、hairline 边），搜索头含搜索图标、
  `Search commands…` 占位符与 ESC 键帽，列表展示 Go to / Commands 两组
  6 项、首行高亮、⌘1/⌘2/⌘N/⌘⇧L 快捷键、Theme hint、勾选与禁用行，页脚
  `↑↓ Move` / `↵ Run` 与 `6 items`；深浅色均目视复查；
  `docs/screenshots/gallery/{light,dark}.png` 重拍并检查页脚。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **187 文件 0 违规**
  （0 MUST · 0 SHOULD）；look/UI/demo/shot 无颜色字面量。全量 harness
  `node scripts/run-tests.ts` **ALL PASS 17/17**。
