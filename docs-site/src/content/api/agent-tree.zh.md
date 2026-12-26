---
title: 多智能体执行树
description: ToneAgentTree —— Tone UI 的多智能体执行树，适配到 NSH View、`nsh/base` Button、ToneIcon、ToneSpinner、ToneCopyButton 与 `nsh` Scroll：22pt 圆角 `surface` 面板（1pt `tone-border`、12pt 内边距），顶部为带分隔线的头部（无衬线 14pt/600 标题与等宽 tabular `Total N.NNs` 总耗时），下方为递归节点列表。每行包含缩进的 20pt 分支开关（12pt 箭头以微动效旋转 90°）、无抖动的状态图标（运行中 spinner、完成 check、错误 circle-x、排队 clock）、可选中的智能体名称（14pt/500，单行省略）、可选等宽角色徽章与 token 数，以及 208pt 瀑布耗时按钮（8pt 胶囊轨道、绝对定位状态色条与 48pt tabular 耗时）。选中带输入 / 输出 / 错误负载的节点会展开缩进的 subtle JSON 检查器，含 `复制 JSON` 按钮与限高可滚动的输入 / 输出框；分支默认展开所有有子节点的节点；选中支持受控 / 非受控。
order: 135
group: core
---

# 多智能体执行树

`ToneAgentTree` 是 Tone 的**多智能体执行树**：嵌套的智能体运行以缩进列表呈现，带状态图标、角色徽章、token 计数、瀑布耗时条与逐节点 JSON 检查器。Tone 使用 React 状态、`ToneCollapse`、动画瀑布条与 Tailwind 网格类实现；在 NSH 上，look 层承载所有纯树遍历 / 耗时 / 格式化 / 序列化逻辑、文案与令牌样式，`ui/agent-tree.tsx` 组合 `View`、`Text`、`Button`（`nsh/base`）、`ToneIcon`、`ToneSpinner`、`ToneCopyButton` 与 `Scroll`。

`looks/agent-tree.ts` 导出类型、常量、纯函数与 `agentTreeLook`；`ui/agent-tree.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根面板 | 全宽纵向：`surface` 底色（浅色 `#ffffff` / 深色 `#171719`），1pt `tone-border` 边框，`radii.xl`（22）圆角，12pt 内边距，`style` 最后合并 |
| 头部 | 横向（居中、两端对齐、8pt 间距），左右 10pt、下 8pt 内边距，下外边距 8pt，底部 1pt `tone-border-subtle` 分隔线；左侧无衬线 14pt/600 `tone-ink` 标题（行高 21），右侧等宽 13pt/19.5 tabular `tone-text-faint` `总耗时 N.NNs` |
| 节点列表 | 纵向，2pt 间距；每个节点外壳为 4pt 间距的纵向容器 |
| 节点行 | 可换行横向（居中、两端对齐、行间距 6pt、列间距 8pt），10×8pt 内边距，16pt 圆角，透明或 `selected` 底色，微动效 `background-color` 过渡；悬停为 `hover` 底色（选中时保持 `selected`） |
| 行左侧 | 横向（居中、6pt 间距），`flexGrow: 1`、`flexShrink: 1`、`flexBasis: 180`、`minWidth: 0`，左内边距 `depth × 18` |
| 分支开关 | 20×20pt 居中按钮，6pt 圆角，透明底色，悬停 `muted` 底色，聚焦环；12pt `chevron-right` 图标展开时旋转 90°，带微动效 `transform` 过渡，悬停时着 `tone-ink`，否则 `tone-text-muted`；叶子节点渲染同尺寸 20×20pt 占位 |
| 选中按钮 | 横向（居中、8pt 间距），`flexGrow: 1`、`minWidth: 0`、透明、聚焦环；12×12pt 状态图标容器 + 无衬线 14pt/500/21 `tone-ink` 单行省略名称 + 可选等宽 13pt/19.5 `tone-text-muted` 角色徽章（`subtle` 底色、1pt `tone-border`、6pt 圆角、6×2pt 内边距）+ 可选等宽 13pt/19.5 tabular `tone-text-faint` token 数（`N tok`，按 locale 分组） |
| 状态图标 | 12×12pt 容器（对无障碍隐藏）：`running` → `ToneSpinner` 12pt，`done` → `check` `ToneIcon` 着 `tone-text-secondary`，`error` → `circle-x` 着 `tone-danger`，`queued` / 未知 → `clock` 着 `tone-text-faint`（线宽 1.5，绝对线宽） |
| 耗时按钮 | 横向（居中、10pt 间距），固定宽 208pt，`flexShrink: 0`，透明，聚焦环；8pt 高胶囊轨道（`flexGrow: 1`、9999 圆角、overflow hidden、`muted` 底色），内部绝对定位胶囊条（`left: leftPct%`、`width: widthPct%`）+ 48pt 右对齐等宽 13pt/19.5 tabular `tone-text-muted` 耗时 |
| 条颜色 | `error` → `tone-danger`，`running` → `tone-chart-4`（橙），根节点深度 0 → `tone-chart-1`，更深节点 → 中性 600 条令牌（浅色 `#52525b` / 深色 `#a1a1aa`） |
| 子节点 | 纵向，4pt 间距，仅在分支展开且节点有子节点时渲染 |
| 检查器外壳 | 左内边距 `min(48, depth × 18 + 24)` |
| 检查器面板 | 纵向，8pt 间距，上下外边距 4pt，16pt 圆角，`subtle` 底色（浅色 `#fafafa` / 深色 subtle），12pt 内边距，`minWidth: 0`；头部横向（居中、两端对齐、8pt 间距），含无衬线 13pt/600/19.5 `tone-text-muted` 标题 + sm `ToneCopyButton`（`复制 JSON`）；斜向换行网格（8pt 间距、`flex-start`），每列基准宽 240pt，列内 4pt 间距，含无衬线 13pt/500/19.5 `tone-text-faint` 标签 + 限高 144pt 的纵向 `Scroll`（10pt 圆角、`surface` 底色），内部嵌套横向 `Scroll` 与等宽 13pt/19.5 `tone-text-secondary` 单行 JSON 文本（8pt 内边距）；错误为等宽 13pt/19.5 `tone-danger-ink` 文本，`tone-danger-soft` 底色，10pt 圆角，10×6pt 内边距 |

## 耗时、序列化、展开与选中逻辑

- **树遍历**（`collectAgentTreeMaxEndMs`、`collectAgentTreeDefaultExpanded`、`resolveAgentTreeTotalMs`）：`collectAgentTreeMaxEndMs` 递归取全树 `startMs + durationMs` 最大值，下限为 `1`。`collectAgentTreeDefaultExpanded` 按先序返回所有至少有一个子节点的节点 id。`resolveAgentTreeTotalMs` 在 `totalDurationMs` 为正有限数时直接采用，否则回退到计算最大值（因此 `0`、负数或非有限值都回退）。`formatAgentTreeTotalLabel` 生成 `${total} ${formatAgentTreeTotalDuration(ms)}` → `Total 1.40s` / `总耗时 1.40s`。
- **耗时 / token 格式化**（`formatAgentTreeDuration`、`formatAgentTreeTotalDuration`、`formatAgentTreeTokens`）：节点耗时 ≥ 1000ms 渲染 `(ms / 1000).toFixed(1)s`（`1.0s`、`1.4s`、`2.5s`），否则 `${ms}ms`；头部总耗时始终用 `(ms / 1000).toFixed(2)s`（`1.40s`、`0.00s`）。Token 数使用 `formatToneNumber(value, { locale })` 加 ` tok`，因此 `2450` → `2,450 tok`，`1234`（中文）→ `1,234 tok`。
- **瀑布几何**（`computeAgentTreeBar`）：`denom = totalMs > 0 && Number.isFinite(totalMs) ? totalMs : 1`；`leftPct = min(96, (startMs / denom) × 100)`；`widthPct = max(3, min(100 − leftPct, (durationMs / denom) × 100))`。因此条不会溢出轨道且最小宽度 3%；为零或非有限的刻度回退为 `denom = 1`。
- **状态与条颜色**（`resolveAgentTreeStatusIcon`、`resolveAgentTreeBarColorToken`）：running → `spinner`，done → `check`，error → `circle-x`，queued 或缺失 / 未知 → `clock`。条令牌优先级：`error` → `tone-danger`，`running` → `tone-chart-4`，深度 0 → `tone-chart-1`，更深节点 → 中性 600 条令牌。
- **缩进**（`computeAgentTreeIndent`、`computeAgentTreeInspectorIndent`）：行左内边距 `depth × 18`；检查器左内边距 `min(48, depth × 18 + 24)`（深度 0 为 24，深度 1 为 42，深度 2 起封顶 48）。
- **展开**：`expanded` 为组件状态，初始由 `defaultExpandedIds` 或 `collectAgentTreeDefaultExpanded(nodes)` 设定；开关将节点 id 加入或移出集合。切换展开不改变选中，也不调用 `onSelectNode`；折叠后子节点（含其检查器）卸载。没有折叠动画（未复刻 Tone 的 `ToneCollapse`）。
- **选中**（`resolveAgentTreeSelectedId`）：受控 `selectedNodeId` 非 `undefined` 时优先（`null` 表示无选中），否则使用内部状态（初始 `null`）。再次按下已选中节点的选中按钮或耗时按钮会取消选中；按下其它节点会选中。仅当省略 `selectedNodeId` 时写入内部状态；始终调用 `onSelectNode(next)`（被切换的节点或 `null`）。选中节点的 id 本身保留，仅因折叠而不再挂载。
- **负载与检查器**（`agentTreeNodeHasPayload`、`agentTreeInspectorPayload`）：当 `input !== undefined`、`output !== undefined` 或 `error` 为非空字符串时节点有负载。检查器仅对已选中且有负载的节点渲染：当 `input` 或 `output` 任一有定义时渲染网格，各列显示 `safeAgentTreeJsonStringify(value)` 拆分的行；`error` 为真值时渲染错误框。`agentTreeInspectorPayload` 打包 `{ input, output, error }` 供 `复制 JSON` 按钮使用。
- **安全 JSON**（`safeAgentTreeJsonStringify(value, maxChars = 64000)`）：复刻 Tone 的序列化器 —— 2 空格缩进的 `JSON.stringify`，`BigInt` 序列化为 `"123n"`，经 `WeakSet` 将重复或循环对象引用替换为 `"[Circular]"`，顶层 `undefined`（或函数）→ `"undefined"`；超过 `maxChars` 的输出截断为前 `maxChars` 字符并追加 `\n… [truncated N chars]`；序列化抛错时回退 `String(value)`（同样限长，后缀 `\n… [truncated]`），若 `String` 也抛错 → `"[Unserializable payload]"`。
- **读屏标签**（`agentTreeNodeAriaLabel`）：`${name}` + 可选 ` ${role}` + 可选 ` ${formatAgentTreeTokens(tokens, locale)}`，例如 `docs-coordinator planner 2,450 tok`；无角色且无 token 的节点仅读名称。
- **文案**（`resolveAgentTreeCopy`）：`zh*` → 标题 `Multi-Agent 执行树`、总耗时标签 `总耗时`、`展开分支` / `收起分支`、`输入 / 输出检查器`、`复制 JSON` / `已复制`、`输入` / `输出`；否则 `Multi-Agent Execution Tree`、`Total`、`Expand branch` / `Collapse branch`、`Input / Output Inspector`、`Copy JSON` / `Copied`、`Input` / `Output`。`locale` 默认取 NSH `locale()`。
- **偏差**：分支与检查器折叠为瞬时切换（无 `ToneCollapse` 高度 / 不透明度动画）；瀑布条按最终几何直接渲染（无 `scaleX` 展开动画）；开关箭头使用微动效 CSS transform 过渡而非 Tone 的弹簧；角色与 token 徽章始终显示（不做响应式断点隐藏）；输入 / 输出检查器网格为 240pt 基准列的可换行 flex 行，而非 Tailwind `sm:grid-cols-2`；状态 spinner 为隐藏 12×12pt 容器内的 12pt `ToneSpinner`；触觉与音效触发为空操作；`className` / `class` / `testID` / `style` 为 NSH 新增；不适用 `data-slot` 与任意 HTML 属性。

## 无障碍

- 每个分支开关是 `Button`（`role="button"`），标签随状态为 `Collapse branch` / `Expand branch`（`收起分支` / `展开分支`），带聚焦环；叶子节点渲染非交互占位。
- 选中按钮与耗时按钮均为 `Button`（`role="button"`），可访问标签分别为 `agentTreeNodeAriaLabel(node, locale)` 与格式化耗时（`620ms`、`1.4s`）；两者都切换选中并带聚焦环。
- 状态图标为隐藏装饰（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`）；状态通过图标视觉呈现，瀑布条颜色作为冗余提示。
- 检查器的 `复制 JSON` 控件为 sm `ToneCopyButton`（`role="button"`，标签 `复制 JSON` / `Copy JSON`，复制后提示 `已复制` / `Copied`）；JSON 行在可滚动盒内按阅读顺序为独立单行 `Text`；错误文本为普通可读文本。

## API —— `ToneAgentTree`

| Prop | 类型 | 说明 |
|---|---|---|
| `nodes` | `ReadonlyArray<ToneAgentTreeNode>` | 树的根节点 |
| `totalDurationMs` | `number` | 显式瀑布刻度；默认取最深的 `startMs + durationMs`（下限 1；非正 / 非有限值回退） |
| `defaultExpandedIds` | `ReadonlyArray<string>` | 初始展开的分支 id；默认展开所有有子节点的节点 |
| `selectedNodeId` | `string \| null` | 受控选中节点 id（`null` 表示无选中） |
| `onSelectNode` | `(node: ToneAgentTreeNode \| null) => void` | 每次选中 / 取消选中（含耗时按钮点击）时调用 |
| `locale` | `string` | 文案与数字 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根节点附加 class |
| `testID` | `string` | 根 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根样式，最后合并 |

`ToneAgentTreeNode`：`{ id: string; name: string; role?: string; status: "queued" | "running" | "done" | "error"; startMs: number; durationMs: number; tokens?: number; input?: unknown; output?: unknown; error?: string; children?: ToneAgentTreeNode[] }`。

### testID 后缀

根槽位：`-header`、`-title`、`-total`、`-nodes`。每个节点直接使用节点 `id`：

- `-node-${id}`、`-row-${id}`、`-left-${id}`、`-toggle-${id}`（仅分支节点）、`-toggle-icon-${id}`、`-toggle-spacer-${id}`（仅叶子节点）、`-select-${id}`、`-status-icon-${id}`、`-name-${id}`、`-role-${id}`（设置 role 时）、`-tokens-${id}`（tokens 有定义时）、`-timing-${id}`、`-track-${id}`、`-bar-${id}`、`-duration-${id}`、`-children-${id}`（展开且有子节点时）。
- 检查器，仅在选中且带负载时：`-inspector-wrap-${id}`、`-inspector-${id}`、`-inspector-head-${id}`、`-inspector-title-${id}`、`-inspector-copy-${id}`、`-inspector-grid-${id}`（input 或 output 有定义时）。
- 输入 / 输出列，对应值有定义时：`-input-${id}`、`-input-label-${id}`、`-input-box-${id}`、`-input-code-${id}` 以及对应的 `-output-…`；`error` 为真值时 `-error-${id}`。

## Look 导出与纯函数

`packages/tone/src/looks/agent-tree.ts`：

- 类型：`ToneAgentTreeNodeStatus`、`ToneAgentTreeStatusIcon`、`ToneAgentTreeNode`、`ToneAgentTreeBarPlacement`、`ToneAgentTreeCopy`、`AgentTreeLookOptions`。
- 常量：`AGENT_TREE_MAX_INDENT_DEPTH_PX = 18`、`AGENT_TREE_INSPECTOR_INDENT_BASE = 24`、`AGENT_TREE_INSPECTOR_INDENT_MAX = 48`、`AGENT_TREE_BAR_MAX_LEFT_PCT = 96`、`AGENT_TREE_BAR_MIN_WIDTH_PCT = 3`、`AGENT_TREE_BAR_TRACK_HEIGHT = 8`、`AGENT_TREE_BAR_WIDTH = 208`、`AGENT_TREE_BAR_GAP = 10`、`AGENT_TREE_DURATION_WIDTH = 48`、`AGENT_TREE_ROW_PAD_X = 10`、`AGENT_TREE_ROW_PAD_Y = 8`、`AGENT_TREE_ROW_GAP = 6`、`AGENT_TREE_ROW_COLUMN_GAP = 8`、`AGENT_TREE_LEFT_BASIS = 180`、`AGENT_TREE_LEFT_GAP = 6`、`AGENT_TREE_NAME_GAP = 8`、`AGENT_TREE_NODE_GAP = 4`、`AGENT_TREE_NODES_GAP = 2`、`AGENT_TREE_ROOT_PAD = 12`、`AGENT_TREE_HEADER_PAD_X = 10`、`AGENT_TREE_HEADER_PAD_BOTTOM = 8`、`AGENT_TREE_HEADER_MARGIN_BOTTOM = 8`、`AGENT_TREE_HEADER_GAP = 8`、`AGENT_TREE_TOGGLE_SIZE = 20`、`AGENT_TREE_TOGGLE_ICON_SIZE = 12`、`AGENT_TREE_STATUS_ICON_SIZE = 12`、`AGENT_TREE_ROLE_PAD_X = 6`、`AGENT_TREE_ROLE_PAD_Y = 2`、`AGENT_TREE_INSPECTOR_PAD = 12`、`AGENT_TREE_INSPECTOR_GAP = 8`、`AGENT_TREE_INSPECTOR_MARGIN_Y = 4`、`AGENT_TREE_INSPECTOR_BLOCK_GAP = 4`、`AGENT_TREE_INSPECTOR_COLS_GAP = 8`、`AGENT_TREE_INSPECTOR_COL_BASIS = 240`、`AGENT_TREE_INSPECTOR_CODE_PAD = 8`、`AGENT_TREE_INSPECTOR_CODE_MAX_HEIGHT = 144`、`AGENT_TREE_ERROR_PAD_X = 10`、`AGENT_TREE_ERROR_PAD_Y = 6`、`AGENT_TREE_JSON_MAX_CHARS = 64_000`。
- 纯函数：`resolveAgentTreeCopy`、`collectAgentTreeMaxEndMs`、`collectAgentTreeDefaultExpanded`、`resolveAgentTreeTotalMs`、`formatAgentTreeDuration`、`formatAgentTreeTotalDuration`、`formatAgentTreeTotalLabel`、`formatAgentTreeTokens`、`resolveAgentTreeStatusIcon`、`resolveAgentTreeBarColorToken`、`computeAgentTreeBar`、`agentTreeNodeHasPayload`、`computeAgentTreeIndent`、`computeAgentTreeInspectorIndent`、`resolveAgentTreeSelectedId`、`agentTreeNodeAriaLabel`、`safeAgentTreeJsonStringify`、`agentTreeInspectorPayload`、`agentTreeLook(options)`（响应式 `rootStyle`、`headerStyle`、`titleStyle`、`totalStyle`、`nodesStyle`、`nodeWrapStyle`、`rowStyle(selected)`、`rowHoverStyle(selected)`、`leftStyle(depth)`、`toggleStyle`、`toggleHoverStyle`、`toggleFocusVisibleStyle`、`toggleIconStyle(expanded)`、`toggleIconTint(hovered)`、`toggleSpacerStyle`、`nameButtonStyle`、`nameButtonFocusVisibleStyle`、`statusIconWrapStyle`、`nameStyle`、`roleStyle`、`tokensStyle`、`timingButtonStyle`、`timingFocusVisibleStyle`、`trackStyle`、`barStyle(status, depth, startMs, durationMs, totalMs)`、`durationStyle`、`childrenStyle`、`inspectorWrapStyle(depth)`、`inspectorPanelStyle`、`inspectorHeaderStyle`、`inspectorTitleStyle`、`inspectorGridStyle`、`inspectorColStyle`、`inspectorLabelStyle`、`jsonScrollStyle`、`jsonLinesStyle`、`jsonLineStyle`、`errorStyle`、`ink`、`secondaryInk`、`mutedInk`、`faintInk`、`dangerInk`）。
- `packages/tone/src/ui/agent-tree.tsx` 额外导出 `ToneAgentTree`、`ToneAgentTreeProps`、`AgentTree` / `AgentTreeProps` 别名，并重导出上述常量、函数与类型。
