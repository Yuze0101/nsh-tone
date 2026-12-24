---
title: Tree View 树形目录
description: ToneTreeView — Tone UI 树形目录，基于 nsh View/Scroll + ToneCheckbox + ToneBadge + looks/tree-view.ts：10pt 圆角行、每级 14pt 缩进与 1pt 引导线、12pt 旋转箭头、14pt/400-500 标签、选中 bg-selected 垂直导航表面、文件树（等宽字体与 folder/file 图标）、可选多选复选框（自底向上叶节点真值、父子级联、混合态、排除禁用子树）、受控选择/展开/勾选、键盘（上下/Home/End/左右/Enter/Space/首字母 typeahead）与禁用 45%。
order: 51
group: core
---

# Tree View 树形目录

`ToneTreeView` 是 Tone 的树形目录：`role="tree"` 容器下按层级渲染
`role="treeitem"` 行（分支的子树在 `role="group"` 中）。每个分支行带 12pt
`chevron-right` 箭头（展开时旋转 90°），叶节点保留 12pt 占位以对齐标签；
行可带自定义图标、`renderIcon`、文件树 folder/file 图标、尾部 neutral 徽标，
并可选渲染多选复选框（`checkable`，自底向上叶节点真值、父子级联、混合态）。
外观来自 `looks/tree-view.ts` 的 `treeViewLook`，交互与复选框复用
`ToneCheckbox`、徽标复用 `ToneBadge`，滚动视口使用 NSH `Scroll`。

- **行外观**：行宽 100%、水平居中且两端对齐（`gap: 8`）、垂直内边距 **6pt**、
  右侧内边距 **10pt**、左侧 `depth * 14 + 8`（每级缩进 14pt）、
  `radii.md` **10pt** 圆角，透明底 + 背景色过渡。选中行（`selectedId`
  匹配）使用垂直导航激活表面：背景 `tone-bg-selected`（浅 `#09090b0f` /
  深 `#ffffff1a`）、标签 `tone-ink`（浅 `#09090bff` / 深 `#fafafaff`）/
  **500**；未选中行标签 `tone-ink-secondary`（浅 `#323236ff` / 深
  `#d4d4d8ff`）/ **400**；标签 `tone-text-caption` **14pt**、单行截断。
  悬停 `tone-bg-hover`（选中行无悬停填充）、按下 `tone-bg-active`、键盘
  焦点 `focusRing()` 双环、禁用行 `opacity: 0.45` 且拒绝按压/不可聚焦并
  从键盘导航与勾选级联中跳过。
- **行结构**：内容内层为水平行（`gap: 6`、`flexGrow: 1`、`minWidth: 0`），
  依次为箭头或 12pt 占位、可选复选框（`ToneCheckbox`，可访问名为节点
  `label`）、图标（`node.icon` 优先；否则 `renderIcon(node, { isBranch, isOpen })`；
  files 变体默认分支 `folder` / 叶子 `file-text`，14pt `tone-ink-muted`）、
  14pt 标签；右侧可选徽标（`ToneBadge tone="neutral" size="sm"`，紧凑
  内边距）。分支行下方展开 `role="group"`，左侧在 `depth * 14 + 13` 处带
  1pt `tone-border-subtle` 引导线（`top: 2`、`bottom: 6`）。
- **箭头**：分支 `chevron-right` 12pt `tone-ink-faint`，容器 12×12pt，
  展开 `rotate(90deg)`、收起 `rotate(0deg)`，200ms 变换过渡（遵守
  reduced/instant 动效轴）；叶子位 12×12pt 占位。分支判定：`kind === "folder"`
  或存在子节点。
- **变体**：`variant="default"` 无默认图标、无衬线标签；`variant="files"`
  标签使用等宽字体（`ui-monospace, SFMono-Regular, Menlo, Consolas,
  monospace`）与 folder/file 图标。未显式给 `variant` 时，任意节点带
  `kind`（`folder`/`file`）即自动采用 files；根可访问名默认 files →
  `"File tree"`，否则 `"Tree view"`（`accessibilityLabel` / `ariaLabel`
  可覆盖）。
- **选择与展开**：`selectedId` 受控（Tone 行为：组件不保存内部选择），
  按压行、Enter 或 Space 激活时调用 `onSelect(id)`；分支行同时翻转展开并
  调用 `onExpandedChange(ids)`（受控 `expandedIds` 优先，否则内部
  `signal` 从 `defaultExpanded` 起步）；受控模式由父组件更新后才变化。
  点击分支行按 Tone 顺序先展开/收起再上报 `onSelect`。叶子只上报选择。
- **多选（`checkable`）**：`checkedIds` 受控或内部 `defaultCheckedIds`。
  状态严格由**启用叶节点**推导：全部叶勾选 → 分支 `checked`；部分 →
  `indeterminate`（可访问 checked `"mixed"`）；无 → `unchecked`。勾选分支
  会级联全部启用叶；取消分支清除其启用叶；随后自底向上协调分支 id
  （`reconcileCheckedIds`）。禁用节点及其子树不参与（父分支只统计启用
  叶），禁用分支若没有启用叶则直接切换自身 id。仅以分支 id 初始化时，
  首次切换会把该分支展开为启用叶（`expandCheckedLeaves`）。回调
  `onCheckedChange(ids)` 给出协调后的 id 列表。
- **滚动**：默认当可见行超过 **120** 行、或 `virtualize` 为 true 时把行放入
  NSH `Scroll` 视口，`maxHeight` 默认 **360pt**；小树直接内联渲染。
- **与 Tone 的差异**：未使用基座 `Tree`，而是以 NSH `View`/`Scroll` 自建，
  以便完整实现 Tone 的勾选级联、Space 勾选、行点击与自定义行内容；因此
  没有行窗口化虚拟渲染（超过阈值只套用 `maxHeight` 滚动视口，全部可见行
  仍在树中）；NSH `View` 未暴露 ARIA `aria-posinset` / `aria-setsize`
  （已暴露 `role="treeitem"`、`accessibilityLevel`、`accessibilityState`
  的 expanded/selected/checked/disabled 与 `role="group"`）；所有可见且
  启用的行都是 Tab 焦点停靠点（没有单一 roving tabindex 与 `-1`
  行，使用逐行 `focusable`）；展开/折叠子树立即显示/移除（无 Tone 的
  collapse/presence 动效）；files 变体只有通用 folder/file 图标，没有按扩展名
  着色的文件类型图标或文件夹打开填充态；无 `locale` 属性（默认英文标签）；
  `maxHeight` 为 number；未暴露 `ref`/`className`（使用 `class`）。额外提供
  `accessibilityLabel`、`ariaLabel`、`testID`、`style`、`class`。
- **焦点保持**：状态变化会重建响应式行树，组件在展开/选择/勾选后以
  微任务恢复当前行的键盘焦点（实测点击行后可立即用 Arrow/Enter 继续）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneTreeView, type ToneTreeNode } from "nsh-tone";

const selected = signal("button.tsx");
const expanded = signal<string[]>(["src", "ui"]);
const files: ToneTreeNode[] = [
  {
    id: "src",
    label: "src",
    kind: "folder",
    children: [
      { id: "main.tsx", label: "main.tsx", kind: "file" },
      {
        id: "ui",
        label: "ui",
        kind: "folder",
        children: [{ id: "button.tsx", label: "button.tsx", kind: "file", badge: "Tone" }],
      },
    ],
  },
  { id: "README.md", label: "README.md", kind: "file" },
];

<ToneTreeView
  testID="files"
  nodes={files}
  accessibilityLabel="Project files"
  selectedId={selected()}
  expandedIds={expanded()}
  onSelect={(id) => selected.set(id)}
  onExpandedChange={(ids) => expanded.set(ids)}
/>;

// 多选权限树：受控勾选、默认展开两级、禁用 Admin 不参与级联
const checked = signal<string[]>(["docs"]);
<ToneTreeView
  nodes={permissions}
  checkable
  checkedIds={checked()}
  defaultExpanded={["workspace", "read"]}
  onCheckedChange={(ids) => checked.set(ids)}
/>;

// 自定义图标、renderIcon、徽标与大树的 360pt 滚动视口
<ToneTreeView
  nodes={nodes}
  renderIcon={(node, { isBranch, isOpen }) => <Text>{isBranch ? (isOpen ? "▼" : "▶") : "•"}</Text>}
  virtualize
  maxHeight={360}
  onSelect={(id) => console.log(id)}
/>;
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `nodes` | `ReadonlyArray<ToneTreeNode>` | — | 顶层节点：`id`、`label`、可选 `kind`（`"folder" \| "file"`）、`icon`、`badge`、`disabled`、`children`。 |
| `selectedId` | `string` | — | 选中节点 id（受控）；从 `onSelect` 更新。 |
| `onSelect` | `(id: string) => void` | — | 行被按压、Enter 或 Space 激活（分支行同时翻转展开）。 |
| `variant` | `"default" \| "files"` | 自动 | 默认无衬线树；files 等宽字体 + folder/file 图标；任意节点带 `kind` 时自动 files。 |
| `expandedIds` | `ReadonlyArray<string>` | — | 受控展开 id。 |
| `defaultExpanded` | `ReadonlyArray<string>` | `[]` | 未受控时的初始展开 id。 |
| `onExpandedChange` | `(ids: string[]) => void` | — | 展开 id 变化（按压、Enter/Space、Right/Left）。 |
| `checkable` | `boolean` | `false` | 渲染多选复选框，支持叶节点真值、级联与混合态。 |
| `checkedIds` | `ReadonlyArray<string>` | — | 受控勾选 id（分支由启用叶协调）。 |
| `defaultCheckedIds` | `ReadonlyArray<string>` | `[]` | 未受控时的初始勾选 id。 |
| `onCheckedChange` | `(ids: string[]) => void` | — | 勾选 id 变化（复选框、行 Space、级联）。 |
| `renderIcon` | `(node, { isBranch, isOpen }) => JSX.Element` | — | 节点无 `node.icon` 时的自定义图标渲染。 |
| `virtualize` | `boolean` | 可见行 >120 时 | 是否套用 `maxHeight` 滚动视口。 |
| `maxHeight` | `number` | `360` | 滚动视口最大高度。 |
| `accessibilityLabel` | `string \| null` | 见上 | 树的可访问名。 |
| `ariaLabel` | `string \| null` | — | `accessibilityLabel` 的 Tone 兼容别名（优先级更低）。 |
| `testID` | `string` | — | 根标识；行 `${testID}-row-${id}`、复选框 `${testID}-check-${id}`、标签 `${testID}-label-${id}`、徽标 `${testID}-badge-${id}`、箭头 `${testID}-chevron-${id}`、图标 `${testID}-icon-${id}`、分组 `${testID}-group-${id}`、滚动 `${testID}-scroll`。 |
| `style` | `Live<ViewStyle>` | — | 追加到根样式。 |
| `class` | `string` | — | 根类名。 |

导出：`ToneTreeView`（默认导出同名）、`ToneTreeViewProps`、`ToneTreeNode`、
`TreeViewVariant`。look：`looks/tree-view.ts` 的 `treeViewLook({ variant })`
返回 `rootStyle`、`scrollStyle(maxHeight)`、`rowStyle(depth, selected)`、
`rowHoverStyle(selected)`、`rowActiveStyle`、`rowFocusVisibleStyle`、
`rowDisabledStyle`、`rowClass`、`innerStyle`、`chevronStyle(open)`、
`leafSpacerStyle`、`iconWrapStyle`、`labelStyle(selected)`、`badgeStyle`、
`groupStyle`、`groupLineStyle(depth)`，全部已从 `nsh-tone` 导出。

## 状态与 Token（实测）

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 选中行背景 | `tone-bg-selected` `#09090b0f` | `#ffffff1a` |
| 选中标签 | `tone-ink` `#09090bff`，14pt/500 | `#fafafaff` |
| 未选中标签 | `tone-ink-secondary` `#323236ff`，14pt/400 | `#d4d4d8ff` |
| 行悬停 / 按下 / 焦点 | `tone-bg-hover` / `tone-bg-active` / `focusRing()` 双环 | 同 token 深色值 |
| 禁用行 / 禁用复选框 | `opacity: 0.45` | 同 |
| 箭头 | `tone-ink-faint`，12pt | 同 token 深色值 |
| 图标（files 变体） | `tone-ink-muted`，14pt | 同 token 深色值 |
| 分组引导线 | `tone-border-subtle` 1pt | 同 token 深色值 |
| 徽标 | `ToneBadge neutral sm` | 同 token 深色值 |

实测（900×2000 桌面 Linux，320pt 宽树）：根位于 `(20, 49)`、宽 320pt、高
208pt（3 级 org 树展开 7 行中的可见 6 行）；Engineering 行 `(20, 49)`
320×**30pt**（带 18pt 徽标），Platform 行 `(20, 79)` 320×29pt，Runtime 行
`(20, 108)` 320×28pt；行圆角 `[10,10,10,10]`，Runtime 选中背景
`#09090b0f`、标签 `#09090bff`/500，Engineering 标签 `#323236ff`/400。
标签左缘：Engineering `(46, 55)` → Platform `(60, 85)` → Runtime
`(74, 114)`，每级 14pt；箭头 `(28, 58)` 12×12pt（左内距 8pt），标签左缘为
根 x+8+12+6；徽标 `(303, 55)` 27×18pt（右内距 10pt）；子分组
`(20, 79)` 320×115pt。files 变体：folder 图标 `(46, 276)` 14×14pt，
`src` 标签 `(66, 275)`，子行 `main.tsx` 标签 `(80, 304)`（+14pt 缩进）。
勾选行 `(20, 462)` 320×32pt，复选框位于 `(74, 468)` 26×20pt。超过 120 行
的树滚动视口 `(20, 883)` 320×**360pt**，首行高 30pt；滚轮可滚动。
深色切换后选中背景 `#ffffff1a`、选中标签 `#fafafaff`、未选中标签
`#d4d4d8ff`，切回浅色恢复。

## 无障碍与键盘

- 根为 `role="tree"`，名称默认 `"File tree"`（files）或 `"Tree view"`，
  可用 `accessibilityLabel`/`ariaLabel` 覆盖（实测 `role:tree[Organisation]`
  与 `role:tree[File tree]`）。行是 `role="treeitem"`，`accessibilityLevel`
  为 `depth + 1`，`accessibilityState` 暴露 `expanded`（仅分支）、
  `selected`、`disabled` 与 `checked`（`checkable` 时 `true`/`false`/
  `"mixed"`）；分支子树保持 `role="group"`。行可访问名默认节点 `label`；
  复选框可访问名同为节点 `label`（`role="checkbox"`）。
- 禁用行 `disabled=true`、`focusable=false`、45% 不透明度，按压被拒绝
  （`ERR_NSH_TEST_DISABLED`）且不改变选择/日志。
- 键盘：Tab 在可见且启用的行间逐个停留（所有启用行 `focusable`）；行上
  `ArrowDown`/`ArrowUp` 在可见行间移动焦点并跳过禁用行（不循环），
  `Home`/`End` 到首/末个启用行，`ArrowRight` 展开折叠分支（已展开则聚焦
  首个启用子节点），`ArrowLeft` 收起已展开分支（否则聚焦父节点）；
  `Enter`/`Space` 对分支展开/收起并选择，对叶子选择；`Space` 在
  `checkable` 树中切换该行复选框而不选择行（通过 keydown 记录按键、在随后的
  press 中分流）；字母/数字执行 500ms 缓冲的 typeahead（单字符从下一行开始
  循环，多字符继续匹配当前前缀，跳过禁用行）。实测：点击 Design 后
  ArrowUp+Enter 选中 Product；ArrowLeft+Enter 选中并收起 Engineering；
  ArrowRight 展开、再 ArrowRight+Enter 选中 Platform；Home + `d` + Enter
  选中 Design；`End` 停在最后一个启用行 Design（跳过禁用的 Operations）。
- 指针/触屏：按压行选择并切换分支；按压复选框只切换勾选（不冒泡到行），
  混合态与级联状态立即重绘；复选框也可用键盘操作。访问演示与截图覆盖
  悬停/选中表面与深色切换。
- 焦点保持：选择/展开/勾选导致行树重建后，组件在微任务恢复当前行焦点，
  以便键盘操作连续进行。

## 审计与验证

- 组件测试：`tests/components/tree-view.test.tsx` **5/5**（入口
  `tests/components/entries/tree-view.tsx`，浅/深 900×2000 桌面 Linux）：
  1. org 树渲染/角色/层级/展开/选中/禁用、选中背景与圆角、标签 14pt/500 与
     400、行宽 320、箭头 12×12、每级 14pt 缩进、徽标文本、禁用行 45%；
     按压叶子选择、按压分支收起并选择（`Expanded: eng`、`Log: select
     platform`）、再按展开；禁用行拒绝按压且日志/选择不变。
  2. 键盘：点击 Design 后 ArrowUp+Enter 选 Product；ArrowLeft+Enter 选中并
     收起 Engineering；ArrowRight 展开、再 ArrowRight+Enter 选 Platform；
     Home + `d` + Enter 选 Design；End 停在 Design（跳过禁用 Ops）；Space
     激活行。
  3. files 变体自动识别与可访问名、等宽标签、folder/file 图标；按压文件夹
     选择并收起/再展开；自定义 `node.icon`（◆）、`renderIcon`（●）与徽标；
     130 行树套用 360pt 滚动视口且滚轮滚动。
  4. `checkable`：禁用 Admin 复选框/行禁用；勾 Docs 使 Read/Permissions
     变为 mixed；勾 Read 级联 docs+source 并协调 Read=true；勾 Write 完成
     Permissions=true（排除禁用 Admin）；取消 Permissions 清空启用叶；
     聚焦 Write 行按 Space 只切换其勾选（`checked write`）；非受控
     `defaultCheckedIds=["docs"]` 初始 Read/Permissions mixed，按压 Read /
     Permissions 分别级联并协调。
  5. 深色切换：选中背景/标签、未选中标签 token 变化并恢复。
- 画廊：`gallery/src/demos/tree-view.tsx` 位于 **Navigation 导航卡片**
  （PaginationDemo 与分隔线之后）：预览卡状态行 `demo-tree-status`
  （`Selected: button.tsx · 2 open`）、文件树 `demo-tree`（src/ui 展开、
  button.tsx 选中带 Tone 徽标）与权限勾选树 `demo-tree-check`（状态行
  `demo-tree-check-status`、初始 checked `docs`）；`gallery/App.test.tsx`
  **3/3** 通过（触屏：选 main.tsx → 状态更新；按压 src 收起并选 src →
  `Selected: src · 1 open`；按压 Read 复选框 → `Checked: docs,source,read`）。
  画廊 headless 高度 7100→**7500**，Web 截图 1100×6780→**1100×7050**
  （页脚完整可见）。
- 截图：`docs/screenshots/tree-view/{light,dark}.png`（760×700）：文件树含
  12pt 箭头、缩进引导线、folder/file 图标、等宽标签、选中 button.tsx
  行与 Tone 徽标；权限树含 Workspace/Read 混合态复选框、禁用 Admin 与
  Notifications；深浅色均已目视复查，`docs/screenshots/gallery/{light,dark}.png`
  重拍并检查页脚。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **203 文件 0 违规**
  （0 MUST · 0 SHOULD）；look/UI/demo/shot 无颜色字面量。全量 harness
  `node scripts/run-tests.ts` **ALL PASS 17/17**。
