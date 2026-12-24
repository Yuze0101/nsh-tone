---
title: Toolbar 工具栏
description: ToneToolbar / ToneToolbarGroup / ToneToolbarSeparator — Tone UI 工具栏，基于 nsh/base Toolbar + looks/toolbar.ts：raised/outline/ghost 变体、sm/md/lg 内边距与间距、水平/垂直、fullWidth/wrap、命名分组、细线分隔、toolbar 角色与单一 Tab 停留点方向键漫游、整组禁用。
order: 31
group: core
---

# Toolbar 工具栏

`ToneToolbar`、`ToneToolbarGroup`、`ToneToolbarSeparator` 包装 `nsh/base` 的 `Toolbar`、
`ToolbarGroup`、`ToolbarSeparator`，外观来自 `looks/toolbar.ts`：

- **基座语义**：`nsh/base` `Toolbar` 负责 toolbar 角色（由 `accessibilityLabel` 命名）与全部键盘
  行为——整条栏是 Tab 的一个停留点，方向键沿 `axis` 在任意深度的 Button、Toggle、Link
  （含分组内）间循环，Home/End 跳到首尾，Space/Return 按压聚焦项；`ToolbarGroup` 为具名
  `group` 角色，`ToolbarSeparator` 不是焦点停留点。
- **变体**：`raised`（默认）纸面 `tone-bg-surface` + 1px `tone-border` + `shadowXs`；
  `outline` 纸面 + 1px `tone-border-strong`、无阴影；`ghost` 无底色/边线/阴影，仅保留内边距与
  间距。三者均为 10pt 圆角（`radii.md`）。
- **尺寸**：`sm` / `md`（默认）/ `lg` 对应内边距 3 / 4 / 6pt、间距 2 / 4 / 6pt；分隔线竖线长
  16 / 20 / 24pt。工具栏本身不缩放子控件，请给内部按钮/切换按钮/按钮组传相同 `size`。
- **方向**：`orientation="horizontal"`（默认，行，居中对齐，左右方向键）或 `"vertical"`
  （列，拉伸对齐，上下方向键）；方向在创建时固定（同基座 `axis`）。`fullWidth` 在列父容器里
  拉伸到父宽；`wrap` 允许水平子项换行。
- **分组与分隔**：`ToneToolbarGroup` 排列一组相关控件（默认行、间距 2pt，可配 `gap`、
  `accessibilityLabel`、`disabled`；垂直工具栏里的分组请传 `orientation="vertical"`）；
  `ToneToolbarSeparator` 默认竖线（宽 1pt × 16/20/24pt，`tone-border`），垂直工具栏里的横线
  传 `orientation="horizontal"`（高 1pt、横向拉伸）。
- **禁用**：`disabled` 传给基座工具栏/分组，其内所有按钮与切换按钮自动报告 disabled、视觉
  45% 不透明并拒绝按压（不需要逐项再传 `disabled`）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneButton, ToneToggle, ToneToolbar, ToneToolbarGroup, ToneToolbarSeparator } from "nsh-tone";

const bold = signal(true);
const align = signal("left");

<ToneToolbar accessibilityLabel="Formatting">
  <ToneToolbarGroup accessibilityLabel="History">
    <ToneButton label="Undo" variant="ghost" size="sm" onPress={undo} />
    <ToneButton label="Redo" variant="ghost" size="sm" disabled />
  </ToneToolbarGroup>
  <ToneToolbarSeparator />
  <ToneToolbarGroup accessibilityLabel="Marks">
    <ToneToggle label="Bold" size="sm" pressed={() => bold()} onChange={(v) => bold.set(v)} />
    <ToneToggle label="Italic" size="sm" />
  </ToneToolbarGroup>
  <ToneToolbarSeparator />
  <ToneToolbarGroup accessibilityLabel="Alignment">
    <ToneToggle label="Left" size="sm" pressed={() => align() === "left"} onChange={(v) => v && align.set("left")} />
    <ToneToggle label="Center" size="sm" pressed={() => align() === "center"} onChange={(v) => v && align.set("center")} />
  </ToneToolbarGroup>
</ToneToolbar>

<ToneToolbar accessibilityLabel="Tools" orientation="vertical" size="sm" variant="outline">
  <ToneToolbarGroup accessibilityLabel="Drawing" orientation="vertical">
    <ToneToggle icon="bookmark" accessibilityLabel="Bookmark tool" size="sm" />
    <ToneToggle icon="lock" accessibilityLabel="Lock tool" size="sm" />
  </ToneToolbarGroup>
  <ToneToolbarSeparator orientation="horizontal" size="sm" />
  <ToneButton label="Clear" variant="ghost" size="sm" onPress={clear} />
</ToneToolbar>
```

## Props

### ToneToolbar

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | — | 栏内项目：按钮、切换按钮、切换按钮组、分组、分隔线及其他控件 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 方向与方向键轴，创建时固定 |
| `variant` | `Live<"raised" \| "outline" \| "ghost">` | `"raised"` | 栏表面 |
| `size` | `Live<"sm" \| "md" \| "lg">` | `"md"` | 内边距 3/4/6、间距 2/4/6 |
| `fullWidth` | `boolean` | `false` | `alignSelf: stretch`，在列父容器中撑满 |
| `wrap` | `boolean` | `false` | 水平栏允许换行 |
| `disabled` | `boolean` | `false` | 禁用栏内全部控件 |
| `accessibilityLabel` | `string \| null` | — | 栏读屏名（如 "Formatting"） |
| `testID` / `style` / `class` | — | — | 根标识 / 追加样式 / 追加类名 |

### ToneToolbarGroup

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | — | 组内控件 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 与所在工具栏方向一致 |
| `gap` | `Live<number>` | `2` | 控件间距（pt） |
| `disabled` | `boolean` | `false` | 禁用组内全部控件 |
| `accessibilityLabel` | `string \| null` | — | 组读屏名（如 "History"） |
| `testID` / `style` / `class` | — | — | 根标识 / 追加样式 / 追加类名 |

### ToneToolbarSeparator

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `orientation` | `Live<"vertical" \| "horizontal">` | `"vertical"` | 线方向：水平工具栏用竖线，垂直工具栏用横线 |
| `size` | `Live<"sm" \| "md" \| "lg">` | `"md"` | 竖线长 16 / 20 / 24pt |
| `testID` / `style` / `class` | — | — | 根标识 / 追加样式 / 追加类名 |

## 状态与 Token

| 项 | 规则 |
|---|---|
| `raised` | `tone-bg-surface` + 1px `tone-border` + `shadowXs`，圆角 `radii.md` 10pt |
| `outline` | `tone-bg-surface` + 1px `tone-border-strong`，无阴影，圆角 10pt |
| `ghost` | 透明、无边框、无阴影，仅 padding / gap |
| 分隔线 | `tone-border`，竖线 1×16/20/24pt，横线 1pt 拉伸，圆角 1pt |
| 禁用 | 子控件自动 45% 不透明并拒绝按压 |

- 浅色 token：surface `#ffffffff`、`tone-border` `#e8e8ebff`、`tone-border-strong`
  `#d4d4d8ff`、`shadowXs` `0 1px 2px #09090b0a`。
- 深色 token：surface `#171719ff`、`tone-border` `#262629ff`、`tone-border-strong`
  `#3f3f44ff`、`shadowXs` 同结构深色阴影。
- 尺寸实测（浅色触摸，sm 切换按钮高 32pt）：md 栏高 42pt（32 + 4×2 内边距 + 1×2 边框）；
  sm outline 栏高 40pt（32 + 3×2 + 2）；lg ghost 栏高 54pt（42 + 6×2）。指针下 md 栏 38pt
  （28 + 8 + 2）、sm outline 36pt（28 + 6 + 2）、lg ghost 50pt（38 + 12）。

## 无障碍与键盘

- `ToneToolbar` 根为 `toolbar` 角色、名称取 `accessibilityLabel`；`ToneToolbarGroup` 为
  `group` 角色并有自己的名称；`ToneToolbarSeparator` 不进入读屏树。
- 栏内 Button/Toggle 仍是各自 button 角色与 pressed/disabled 状态；整栏是一个 Tab 停留点。
- 桌面键盘（WAI-ARIA toolbar 模式）：
  - Tab / Shift+Tab 进入栏内上次离开的项目（首次为第一个未禁用项），一次 Tab 离开整栏；
  - 水平栏 Left/Right、垂直栏 Up/Down 移到前/后一项并跨分组，到首尾后循环；禁用项被跳过；
  - Home / End 移到首/尾项；Space / Return 按压当前聚焦项；
  - 另一对方向键留给栏内控件（如弹出层触发器）。
- 栏或分组 `disabled` 时，所有子控件报告 disabled、不进入焦点停留点、45% 不透明、
  按压抛 `ERR_NSH_TEST_DISABLED`。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（新 `looks/toolbar.ts` 只用 token 与
  finishes）。
- 组件测试：`tests/components/toolbar.test.tsx`（2 个 NSH 测试）：
  - 浅色/触摸：根 toolbar 角色与 "Formatting"、分组顺序 History/Marks/Alignment、Redo 禁用、
    Bold 按下；raised 背景 `#ffffffff` / 边 `#e8e8ebff` / 圆角 10 / 有阴影 / 栏高 42 / 按钮高
    32；竖线 `#e8e8ebff`、宽 1、md 长 20、sm 长 16 且位于 Underline 与 Left 之间；Undo 清空
    marks 并更新事件，Italic/Underline 打开，禁用 Redo 抛 `ERR_NSH_TEST_DISABLED`，对齐
    Center 单选并静默重复按压；sm outline 边 `#d4d4d8ff` 无阴影、高 40；lg ghost 无背景/边框/
    阴影、高 54、字号 15；整栏禁用时 Bold/Apply 均 disabled、45% 不透明、拒绝按压且无事件；
    垂直栏图标项纵向排列、等宽、横线宽等于分组宽且位于 Lock 与 Clear 之间，按 Lock 切换
    tool、Clear 清空；160pt 列内 fullWidth+wrap 栏宽 160 且 Gamma 换行；
  - 桌面 linux/深色：raised `#171719ff` / 边 `#262629ff` / 有阴影、指针高度 38/28，sm outline
    边 `#3f3f44ff` 高 36，lg ghost 高 50，分隔线 `#262629ff`，垂直栏边 `#262629ff`，按下填充
    `#ffffff1a`、ink `#fafafaff`，禁用 45%；Tab 进入首项 Undo → Right 跳过 Redo 到 Bold →
    Space 切换为 off；Right/Space 点亮 Italic 与 Underline；Home+Space 触发 Undo；End+Space
    选中 Center；三次 Tab 进入垂直工具栏，Down+Space 选 Lock、Down+Space 触发 Clear，事件序列
    完整；再点击 sm 切换按钮得到深色选中填充 `#ffffff1a`。
- 截图：`docs/screenshots/toolbar/light.png`、`dark.png`（760×200；raised 格式化栏、outline
  图标栏、ghost lg 栏）。
- 演示：`gallery/src/demos/toolbar.tsx`（Buttons 卡片；格式化栏、垂直工具面板、outline 栏与
  状态文字）；gallery 测试断言 toolbar 角色/名称，按压 Italic 后状态
  `Marks bold,italic · Align left · Tool bookmark`，按压 Lock 后
  `Marks bold,italic · Align left · Tool lock`。
