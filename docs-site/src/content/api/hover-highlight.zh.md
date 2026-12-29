---
title: Hover Highlight 滑移高亮
description: ToneHoverHighlight — Tone UI 的共享高亮列表（bucket C：View/Text + 内置 ToneIcon + NSH sharedElement）：垂直或水平 items，共享高亮底在悬停/聚焦项与 activeId 项之间弹簧滑移（选中态 tone-bg-selected、仅悬停 tone-bg-hover），14pt 标签（active 500 ink、悬停 ink、其余 400 secondary）、13pt muted meta、16pt 75% 图标，role listbox/menu/group（option selected / button current），方向键/Home/End 漫游与 RTL 交换、触屏 4.5pt hit slop，减弱/瞬时动效就地切换，深浅色 token。
order: 102
group: core
---

# Hover Highlight 滑移高亮

`ToneHoverHighlight` 是 Tone 的「悬停共享高亮」导航列表：垂直（默认）或
水平的一行行条目，一个位于内容下方的圆角高亮块跟随**悬停/聚焦**的条目，
离开后回到受控的 **active** 条目，并在条目之间以 NSH `sharedElement`
弹簧滑移（bucket C：View/Text + 内置 `ToneIcon` + `sharedElement`）。

**根**：垂直时全宽纵向列、间距 2pt；水平时为行内横排、`align-self:
flex-start`、垂直居中、间距 2pt。`direction` 由 RTL 决定。根自身**不带**
卡片底色、边框或内边距——外观由父容器卡片提供。

**条目**：相对定位横排，两端对齐、间距 10pt，左右内边距 10pt、上下 6pt，
10pt 连续圆角（`radius.md`）、`cursor: pointer`，颜色/背景/透明度
`micro`（110ms）过渡。一侧是内容簇（相对 `zIndex: 1`、间距 8pt、可收缩：
可选图标 + 标签），另一侧是可选的 meta：

- **图标**：内置图标名渲染为 16pt `ToneIcon`，或调用方传入的 JSX 原样渲染；
  包装 `opacity: 0.75`、不收缩、内容居中。着色随条目墨色切换（active/悬停
  为 `tone-ink`，其余 `tone-text-secondary`）。
- **标签**：字符串以样式化 `Text` 渲染——14pt（`caption`）、行高 22.68、
  单行截断、起始对齐；active 时 **500 `tone-ink`**，仅悬停/聚焦时 **400
  `tone-ink`**，其余 **400 `tone-text-secondary`**。JSX 标签放入
  `min-width: 0; flex-shrink: 1` 包装原样渲染。
- **meta**：字符串渲染为 13pt（`sm`）、行高 21.06、单行截断、
  `tone-text-muted`、不收缩、`zIndex: 1`；JSX meta 放入不收缩包装原样渲染。
  传函数 `(state) => meta` 时按行状态（`active` / `hovered` / `highlighted`）
  每次变化重新渲染，返回 `null` 时该行不渲染 meta 槽。

**共享高亮**：绝对定位铺满条目（inset 0）、`zIndex: 0`（在内容之下）、
10pt 连续圆角、`pointerEvents: none`、微过渡底色。当前高亮目标 =
`悬停/聚焦的 id ?? activeId`；目标条目为 active 时用 `tone-bg-selected`，
否则用 `tone-bg-hover`。完整动效下高亮 View 带 `sharedElement` 键与
`sharedTransition={HOVER_HIGHLIGHT_SPRING}`（`{ type: "spring", stiffness:
520, damping: 38, mass: 0.9 }`，Tone 的 snappy 弹簧），由 NSH 在条目间
原生滑移；减弱/瞬时动效时省略 `sharedElement`，高亮直接出现在目标条目。

```tsx
import { signal } from "nsh";
import { ToneHoverHighlight } from "nsh-tone";

function FolderNav() {
  const active = signal("inbox");
  return (
    <ToneHoverHighlight
      role="listbox"
      ariaLabel="Mail folders"
      activeId={active()}
      onSelect={(id) => active.set(id)}
      items={[
        { id: "inbox", label: "Inbox", meta: "12", icon: "bell" },
        { id: "sent", label: "Sent", meta: "4", icon: "send" },
        { id: "drafts", label: "Drafts", meta: "2", icon: "file-text" },
      ]}
    />
  );
}
```

## API — ToneHoverHighlight

`ToneHoverHighlight`（默认导出；别名 `HoverHighlight`，props 类型
`ToneHoverHighlightProps` / `HoverHighlightProps`，条目类型
`ToneHoverHighlightItem` / `HoverHighlightItem`，图标类型
`ToneHoverHighlightIcon` / `HoverHighlightIcon`，方向类型
`ToneHoverHighlightOrientation` / `HoverHighlightOrientation`，角色类型
`ToneHoverHighlightRole` / `HoverHighlightRole`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneHoverHighlightItem>` | — | 按显示顺序排列的条目 |
| `activeId` | `Live<string \| undefined>` | — | 受控 active 条目 id；无悬停/聚焦时高亮停在它上面 |
| `onSelect` | `(id: string) => void` | — | 按压条目时回调（不自行改写 activeId） |
| `orientation` | `Live<"vertical" \| "horizontal" \| undefined>` | `"vertical"` | 纵向列或行内横排 |
| `role` | `"listbox" \| "menu" \| "group"` | — | 角色；`listbox` 时条目为 `option` + selected，否则为 `button` 且 active 项为 `current` |
| `ariaLabel` / `aria-label` / `accessibilityLabel` | `string \| null` | — | 列表的无障碍名称（三种拼写依次取第一个存在值） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 未显式设置 `rtl` 时据此推断 RTL（基础语言：ar/he/iw/fa/ur/ps/sd/ug/yi） |
| `rtl` | `Live<boolean \| undefined>` | 由 `locale` 推断 | 强制 RTL 方向与水平键位镜像（NSH 新增） |
| `className` / `class` | `string` | — | 根附加类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根样式（NSH 新增） |
| `wrapRow` | `(item, row) => JSX.Element` | — | 每行可选包裹（如右键菜单 trigger）；默认原样返回行 |
| `testID` | `string` | — | 根 testID；后缀见下 |

`ToneHoverHighlightItem`：`{ id: string; label: string | JSX.Element;
meta?: string | JSX.Element | ((state: ToneHoverHighlightItemState) => string | JSX.Element | null);
icon?: ToneIconName | JSX.Element }`。

`orientation`、`rtl`、`locale`、`activeId`、`style` 接受值或响应式 getter
（`Live<T>`）。`items`、`role`、`onSelect` 与名称 props 为静态值。

testID 后缀：`-item-${id}`、`-item-${id}-icon`、`-item-${id}-label`、
`-item-${id}-meta`、`-highlight`。

## Look 导出（`looks/hover-highlight.ts`）

- **类型**：`ToneHoverHighlightOrientation`（`"vertical" | "horizontal"`）、
  `ToneHoverHighlightRole`（`"listbox" | "menu" | "group"`）、
  `HoverHighlightItemState { active?, hovered? }`、
  `HoverHighlightLookOptions { orientation?, rtl?, style? }`。
- **常量**：`HOVER_HIGHLIGHT_GAP = 2`、`HOVER_HIGHLIGHT_PADDING_X = 10`、
  `HOVER_HIGHLIGHT_PADDING_Y = 6`、`HOVER_HIGHLIGHT_ICON_LABEL_GAP = 8`、
  `HOVER_HIGHLIGHT_META_GAP = 10`、`HOVER_HIGHLIGHT_ICON_OPACITY = 0.75`、
  `HOVER_HIGHLIGHT_ICON_SIZE = 16`、`HOVER_HIGHLIGHT_SPRING = { type:
  "spring", stiffness: 520, damping: 38, mass: 0.9 }`。
- **纯函数**：
  - `resolveHoverHighlightOrientation(orientation?)` —— 仅 `"horizontal"`
    为水平，其余为 `"vertical"`。
  - `resolveHoverHighlightRole(role?)` —— 仅 `"listbox" / "menu" /
    "group"` 原样返回，其余 `undefined`。
  - `resolveHoverHighlightTargetId(hoveredId?, activeId?)` —— 悬停项优先，
    其次 active，均空为 `null`。
  - `resolveHoverHighlightNextIndex(key, index, count, orientation?, rtl?)`
    —— 返回下一索引或 `null`：纵向 Down/Up、横向 Right/Left（RTL 下
    Left/Right 互换）循环回绕；Home/End 跳两端；其他键、非法/空列表或
    越界索引返回 `null`。
- **`hoverHighlightLook(options)`** 暴露 getter/方法：`orientation`、
  `isRtl`、`highlightMotion`（`!axis.motion.state().reduced`）、
  `rootStyle`、`itemStyle(state?)`、`itemHitSlop`、
  `itemFocusVisibleStyle`、`contentStyle`、`iconStyle`、`iconSize`、
  `itemInk(state)`、`iconTint(state)`、`labelStyle(state)`、
  `labelWrapStyle`、`metaStyle`、`metaWrapStyle`、`highlightStyle(active)`。

## 行为与无障碍

- **悬停/聚焦**：条目 `onMouseEnter`/`onFocus` 设置悬停 id；根
  `onMouseLeave` 与条目 `onBlur` 在 id 匹配时清除。高亮目标即
  `hoveredId ?? activeId`。当 active 与悬停同一项时选中底优先
  （`tone-bg-selected`），仅悬停他项时为 `tone-bg-hover`。
- **选择**：按压条目调用 `onSelect(id)`；activeId 由调用方受控更新，更新后
  选中高亮与无障碍状态随之变化。
- **键盘**：条目聚焦时 `onKeyDown` 处理方向键/Home/End：纵向 Down/Up 上下
  移动并回绕（Left/Right 忽略）；水平 Left/Right 移动并回绕（RTL 下
  Left 为下一项、Right 为上一项；Up/Down 忽略）；Home/End 跳首尾；焦点通过
  `ViewRef.focus()` 移到目标条目（高亮随焦点滑移）。IME 组合输入忽略。空间
  与 Enter 由平台原生按压触发 `onSelect`。
- **指针**：条目可聚焦、光标为 pointer；无悬停时高亮停在 active。
- **RTL**：根 `direction: rtl`；水平条目镜像排列；键盘左右互换。可由
  `locale` 自动推断或 `rtl` 强制。
- **触屏**：`itemHitSlop` 以行文本高（`round(14 × 1.62) + 12 = 35pt`）计算
  hit slop，扩到 44pt 触控目标（扩展 4.5pt）；桌面指针平台不设。
- **对称无障碍**：
  - `role="listbox"`：根 `listbox`，条目 `option`，`accessibilityState.
    selected` 跟随 `activeId`；子节点名称由标签与 meta 组合（如
    "Inbox 12"、"Sent 4"、"Starred"）。
  - `role="menu"` / `"group"`：根对应 `menu`/`group`，条目 `button`，active
    项 `accessibilityState.current = true`，其余无 current；名称同为标签 +
    meta（如 "Profile Ctrl+P"、"Activity 3"）。
  - 根名称由 `ariaLabel` / `aria-label` / `accessibilityLabel` 提供；未提供
    时平台合成的 name 为空/文本组合。
  - 高亮 View 对辅助技术隐藏（`accessible={false}`、
    `accessibilityElementsHidden`、
    `importantForAccessibility="no-hide-descendants"`），不进入焦点顺序。
  - 条目有焦点可见双环（`focusVisibleStyle = focusRing()`）。
- **动效**：完整动效下高亮以 `sharedElement` 与 snappy 弹簧在条目间滑移；
  减弱/瞬时动效（`reducedMotion`）下就地出现，无滑移。Tone 的
  `AnimatePresence` 透明度淡入/淡出未复刻（高亮直接挂载/卸载）。
- **深浅色 token**：选中底 `rgba(9,9,11,0.06)`（`#09090b0f`）→
  `rgba(255,255,255,0.10)`（`#ffffff1a`）；悬停底 `rgba(9,9,11,0.04)`
  （`#09090b0a`）→ `rgba(255,255,255,0.065)`（`#ffffff11`）；ink
  `#09090bff` → `#fafafaff`；secondary `#323236ff` → `#d4d4d8ff`；muted
  `#505056ff` → `#b4b4baff`。

## 实测（1000×900 桌面指针视口，夹具列宽 240 / 360）

- **纵向 listbox**（240×218，x20 y61）：6 行 34/35pt、间距 2pt；首行图标
  16×16 于 (30,70)、标签 39×22 于 (54,67)、meta 15×21 于 (235,68)；星标行
  y171 高 35、标签 54×23；高亮在 active Inbox `{20,61,240,34}` 底色
  `#09090b0f`、条目与高亮圆角均 10pt、图标 opacity 0.75。标签：active
  14pt/500 行高 22.68 `#09090bff`；其余 14pt/400 行高 22.68 `#323236ff`；
  meta 13pt/400 行高 21.06 `#505056ff`。
- **menu**（240×139，x284 y61）：4 行（无图标），首行 34pt、标签 54×22 于
  (294,67)、meta 43×21 于 (471,68)；JSX 标签包装 108×17 于 (294,140)；
  末行 y165 高 35；无 activeId 时无高亮。无障碍：根 role menu、名称
  "Account menu"；子按钮名称 "Profile Ctrl+P"、"Preferences Ctrl+,"、
  "Help & support F1"、"Sign out"。
- **水平标签组**（340×34，x548 y61）：Overview 106×34、Activity 124×34 于
  x656、Settings 106×34 于 x782；高亮在 active Activity 于 (656,61,124,34)
  底色 `#09090b0f`；根 role group "View switcher"，Activity current true。
- **RTL 水平组**（`locale="ar"`，151×35 于 x548 y107）：One 44pt 于 x655
  （最右）、Two 44pt 于 x609、Three 59pt 于 x548；高亮在 active One
  `(655,107,44,35)`；三项无障碍名称 One/Two/Three，One current true。
- **交互**：悬停 Sent → 高亮 `(20,97,240,35)` 底色 `#09090b0a`，Sent 标签
  `#09090bff`/400（悬停 ink 不变粗），Inbox 仍 ink/500；悬停 Drafts 高亮
  y134；悬停列表外（scheme）高亮回到 Inbox y61 且恢复选中底；按压 Sent →
  active/log 更新、a11y selected 交换、高亮 `(20,97,240,35)` 选中底、Sent
  500 ink、Inbox 400 secondary。menu 悬停 Preferences 高亮 `(284,97,240,35)`
  悬停底、标签 ink；按压 Sign out 记录 `menu:signout`。tabs 悬停 Overview
  高亮 `(548,61,106,34)` 悬停底，Activity 仍 500；按压 Settings 记录
  `tabs:settings`。RTL 悬停 Two → 高亮 `(609,107,44,35)` 悬停底；按压记录
  `rtl:two`；悬停根外恢复 One `(655,107,44,35)` 选中底。
- **键盘（减弱动效）**：Tab 顺序 scheme → 6 列表项 → 4 菜单项 → 3 标签项 →
  3 RTL 项，焦点经过处高亮跟随且为悬停底。纵向：Left/Right 不动；Up/Down
  回绕；End → Trash、Home → Inbox；空格选中焦点项并更新 selected 与选中底；
  Down+Enter 选中 Drafts。RTL 水平：按 15 次 Tab 到达 One（高亮 x655）；
  Left → Two x609 → Three x548 → One x655（回绕）；Right → Three；Down 忽略；
  空格记录 `rtl:three`（受控 active 保持 One）。
- **深色**：选中底 `#ffffff1a`、悬停底 `#ffffff11`；ink `#fafafaff`；
  secondary `#d4d4d8ff`；meta `#b4b4baff`；圆角 10pt 不变。

## 与 Tone 的差异

- **无 motion/react / layoutId / AnimatePresence**：Tone 用
  `<motion.span layoutId>` 与 `AnimatePresence` 做共享布局动画、进入/退出
  透明度淡变；NSH 用 `sharedElement` + `sharedTransition`（同一弹簧参数
  520/38/0.9）让单个高亮 View 在条目间原生滑移，减弱/瞬时动效时去掉
  `sharedElement` 就地放置。未复刻透明度淡入/淡出与退出过渡。平台
  `sharedElement` 在滑移动画未落定期间连续快速 Tab 时可能跳过被覆盖的
  焦点项；减弱动效下无此现象，正常节奏按键与等待落定后顺序完整。
- **无 DOM / React forwardRef**：不转发 ref、不接受 DOM rest 属性、
  `data-*` 或任意 `aria-*`；提供 NSH 的 `testID`、`class`、`style` 与三种
  名称拼写。
- **角色与状态**：Tone 仅在 `role === "listbox"` 时给条目加 `option` +
  `aria-selected`，否则加 `button` 与 active 时 `aria-current="true"`；
  NSH 同样映射为 `option`/`button` 的 `accessibilityState.selected` 与
  `.current`，未额外传 `aria-orientation`。
- **图标**：Tone 的 `icon` 为调用方 ReactNode；NSH 额外允许直接传内置
  `ToneIconName` 字符串，以 16pt、75% 透明度渲染并跟随条目墨色；JSX
  原样渲染。
- **JSX label/meta**：Tone JSX 节点继承 Tailwind 文本样式；NSH 将 JSX 放入
  包装原样渲染，**不**自动套用 14pt/13pt 字体与颜色，调用方需自备样式化
  `Text`。
- **RTL**：Tone 从 `<html dir>` / 上下文感知；NSH 通过 `locale`（RTL 基础
  语言集合）自动推断，并新增显式 `rtl` 覆盖。
- **受控与响应式**：`activeId`、`orientation`、`rtl`、`locale`、`style`
  支持 `Live` 响应式值；active 变化即时反映到高亮与无障碍状态。
- **键盘**：Tone 自行处理 Space/Enter 于 `onKeyDown`；NSH 交给原生
  `button` 按压语义（Space/Enter 触发 `onPress`），`onKeyDown` 只负责
  方向键/Home/End 漫游并通过 `ViewRef.focus()` 移动焦点。
- **样式**：Tone 依赖 Tailwind 类与 CSS transition；NSH 在
  `hoverHighlightLook` 中解析 token、圆角、`micro` 过渡与 `focusRing()`；
  触屏 hit slop 以 35pt 行高计算（4.5pt 扩展）。
