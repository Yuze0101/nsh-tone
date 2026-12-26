---
title: 智能体编排图
description: ToneAgentGraph —— Tone UI 的多智能体并行 DAG 执行拓扑，适配到 NSH View、`nsh` Canvas / Scroll、`nsh/base` Button、ToneBadge、ToneCopyButton、ToneSpinner、ToneIcon 与 `signal`：`.tone-card` 纸面（16pt 连续圆角、1pt `tone-border`、`shadowCard`、裁剪），带分隔线的 subtle 工具条（14×10pt 内边距、8pt 间距）含 14pt muted `cpu` 图标、14pt/600 墨色标题（「Multi-Agent Execution DAG」/「Multi-Agent DAG 执行拓扑」）、等宽 13pt tabular muted `N nodes` / `N 节点` 徽章（6pt 圆角、6×2pt 内边距）与带边框缩放组（surface 底、10pt 圆角、2pt 内边距，24pt 减号 / 最小 44pt 百分比重置 / 24pt 加号按钮）；下方 `recessed` 画布（默认高 `clamp(220, 440, layout.height + 24)`）滚动一个按缩放比缩放（自左上 `scale(zoom)`，0.6–1.4）的舞台，Canvas 绘制 18pt 点阵网格与带 14pt 箭头的三次贝塞尔边（重试边 `tone-warning` 虚线、激活边 2pt `tone-accent`、其余 1.5pt `tone-border-strong` 实线），其上是中点标签胶囊（surface、1pt 边框、9pt 圆角、6×3pt 内边距、等宽 13pt muted）与绝对定位的 192×74 节点按钮（surface、`radii.lg` 16 圆角、1pt 边框、12×8pt 内边距、`shadowXs`/`shadowSm`；选中为强调色边、错误为 danger-border、悬停为 border-hover），含 12pt 状态图标、14pt/600 墨色名称、等宽 13pt muted 角色徽章（上限 68pt、6pt 圆角、6×2pt 内边距）、等宽 13pt tabular faint 耗时或状态 + `${compact} tok`，以及 7pt 连接圆点；可选静态 160×100 小地图；选中节点的检查器抽屉（subtle 底、1pt 顶线、14pt 内边距：名称、neutral 角色徽章、状态徽章、sm Copy JSON、28pt 关闭按钮；并排 Input / Output surface 代码井上限 144pt、两空格 JSON；danger-soft 等宽错误块）。
order: 143
group: core
---

# 智能体编排图

`ToneAgentGraph` 是 Tone 的**多智能体并行 DAG 执行拓扑**：卡片含标题/节点数/缩放工具条、按边自动分层的 DAG 画布（绘制带标签的关键路径与重试边）、点击节点可查看角色/状态与 JSON 入参/出参的检查器，以及可选的小地图预览。Tone 使用 React Flow（节点、边、点阵背景、小地图、视口缩放）、`ToneBadge`、`ToneCopyButton`、`ToneCollapse`、`ToneSpinner` 与 Lucide 图标实现；在 NSH 上，look 层承载拓扑分层、边视觉与几何、缩放、小地图、检查器 JSON 与样式辅助函数，`ui/agent-graph.tsx` 组合 `View`、`Text`、`Canvas`、`Scroll`、`Button`（`nsh/base`）、ToneBadge、ToneCopyButton、ToneSpinner、ToneIcon 与 `signal`。

`looks/agent-graph.ts` 导出类型、常量、纯函数与 `agentGraphLook`；`ui/agent-graph.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。为该模式向内置图标子集新增一个 Lucide 图标：`minus`（子集现为 59 个图标）。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根卡片 | `.tone-card` 纸面：`card` 底，1pt `tone-border`，`radii.lg`（16）连续圆角，`shadowCard`，裁剪，纵向，宽 100%；附加 `style` 最后合并 |
| 工具条 | 换行两端对齐行（居中、8pt 间距、14×10pt 内边距、1pt `tone-border` 底线、`subtle` 底）；左侧组（8pt 间距、可收缩）含 14×14pt 隐藏 `cpu` 容器（14pt `tone-text-muted`）、14pt/600/21 `tone-ink` 标题（单行省略）与等宽 13pt/19.5 tabular `tone-text-muted` 计数徽章（`muted` 底、`radii.sm` 6 圆角、6×2pt 内边距、不收缩） |
| 缩放组 | `role="group"`，标签「Graph zoom controls」/「拓扑缩放控制」：带边框行（surface 底、`radii.md` 10 圆角、2pt 内边距、2pt 间距），含 24×24pt 减号与加号按钮（`radii.sm` 6 圆角、透明底、悬停 `hover` 底、`tone-text-muted` 图标悬停变 ink、禁用透明度 0.35、聚焦环、触屏 10pt hitSlop）与 24pt 高、最小宽 44pt 的百分比重置按钮（等宽 13pt/19.5/500 tabular `tone-text-secondary` 悬停变 ink、`hover` 底、聚焦环） |
| 画布 | `recessed` 底、宽 100%、裁剪；高度取 `height` 属性或 `clamp(220, 440, layout.height + 24)`；内部嵌套纵向与横向 `Scroll`（隐藏滚动条）包裹按缩放尺寸 `layout.width × layout.height` 的视口，使宽图可横向滚动 |
| 舞台 | 绝对定位于视口左上角，尺寸为未缩放的布局尺寸，`transform: scale(zoom)`、原点 `top left` |
| 边图层 | 满尺寸 `Canvas`（对无障碍隐藏）：先画 18pt 间距 1pt `tone-border` 点阵，再从源节点右中到目标节点左中画三次贝塞尔边与 14pt 闭合箭头：重试边为 `tone-warning` 1.5pt 虚线 `(4,4)`；激活边（`critical`，或 `done` 源指向 `running` 目标）为 2pt `tone-accent` 实线；其余为 1.5pt `tone-border-strong` 实线 |
| 边标签 | 仅在设置 `label` 时：位于中点的绝对定位胶囊（按估算宽度 `round(长度 × 7.8 + 12)` 居中，高 26pt），`surface` 底、1pt `tone-border`、9 圆角、6×3pt 内边距、单行等宽 13pt/19.5 `tone-text-muted` 文本 |
| 节点按钮 | 绝对定位 192×74pt 按钮（surface 底、`radii.lg` 16 圆角、1pt 边框、12×8pt 内边距、纵向两端对齐、`shadowXs` / 选中时 `shadowSm`、微动效 `border-color, box-shadow` 过渡、聚焦环）：选中边框 `tone-accent`、`status === "error"` 边框 `tone-danger-border`、未选中悬停边框 `tone-border-hover`，否则 `tone-border` |
| 节点顶行 | 两端对齐行（8pt 间距）：可收缩左侧行（6pt 间距）含 12×12pt 隐藏状态图标容器（运行为 12pt muted 旋转指示器，完成为 12pt `tone-text-secondary` `check`，错误为 12pt `tone-danger` `circle-x`，其余为 12pt `tone-text-faint` `clock`；运行时图标 `tone-text-muted`）与 14pt/600/21 `tone-ink` 名称（单行省略）；可选等宽 13pt/19.5 `tone-text-muted` 角色徽章（`subtle` 底、`radii.sm` 6 圆角、6×2pt 内边距、上限 68pt、单行省略、不收缩） |
| 节点底行 | 两端对齐行（8pt 间距），等宽 13pt/19.5 tabular `tone-text-faint` 文本：格式化耗时（`420ms`、`1.46s`）或省略耗时时的原始状态，以及定义 `tokens` 时的 `${compact} tok` |
| 节点连接点 | 7×7pt 圆形（1.5pt `tone-border-strong` 环、`surface` 底），绝对定位于左右节点边缘外 ±3.5pt 的垂直中心（对无障碍隐藏） |
| 小地图 | 仅 `showMiniMap` 时：绝对定位 160×100pt 面板，距画布右下 8pt（`radii.md` 10 圆角、1pt `tone-border`、`surface` 底、不接收指针、对无障碍隐藏），内含按 8pt 内边距缩放、`tone-border-strong` 2pt 圆角的各节点矩形 |
| 检查器抽屉 | 仅选中节点时存在：顶部 1pt `tone-border` 分隔线、`subtle` 底、14pt 内边距、10pt 纵向间距。头部：换行两端对齐行，含 14pt/600 `tone-ink` 名称（省略）、neutral 角色 `ToneBadge`、状态 `ToneBadge`（neutral 排队 / accent 运行中 / success 完成 / danger 错误）、sm `ToneCopyButton`「Copy JSON」/「复制 JSON」与 28×28pt 关闭按钮（10 圆角、悬停 `hover` 底、`tone-text-muted` `x` 图标、聚焦环） |
| 检查器 IO | 仅定义 `input` 或 `output` 时：换行行（8pt 间距）内为可增可缩、基准 200pt 的块（4pt 内部间距）：13pt/19.5/500 `tone-text-faint` Input / Output 标签 + `surface` 代码井（`radii.md` 10、最高 144pt、8pt 内边距、等宽 13pt/19.5 `tone-text-secondary` 两空格 JSON，安全处理 BigInt/循环并限制 64k 字符） |
| 检查器错误 | 仅选中节点存在 `error` 时：1pt `tone-danger-border` 边、`tone-danger-soft` 底、`radii.md` 10、10×6pt 内边距、等宽 13pt/19.5 `tone-danger-ink` 文本 |

## 逻辑、文案与行为

- **文案**（`resolveAgentGraphCopy`）：`zh*` → 标题 `Multi-Agent DAG 执行拓扑`、节点单位 `节点`、缩放组标签 `拓扑缩放控制`、`缩小` / `放大` / `重置缩放` / `复制 JSON` / `已复制` / `关闭检查器` / `输入` / `输出`；其余为上述英文字符串。`locale` 默认取 NSH `locale()`。
- **标题、计数与标签**（`resolveAgentGraphTitle`、`formatAgentGraphNodeCount`、`formatAgentGraphTokens`、`resolveAgentGraphNodeSubtitle`、`agentGraphNodeAriaLabel`）：标题为属性或本地化默认值；计数为 `${count} nodes` / `${count} 节点`；token 为 `${compact} tok`；节点底行左侧文本为格式化耗时或原始状态；节点无障碍名称为 `名称[ 角色] — 状态[ 耗时][ N tok]`（如 `demo-author write — done 1.46s 12.4k tok`）。
- **状态色调**（`resolveAgentGraphStatusTone`）：queued → `neutral`、running → `accent`、done → `success`、error → `danger`。
- **布局**（`computeAgentGraphLayout`）：移植 Tone 的 `computeDagLayout` —— 分层时忽略重试边、自环与端点不存在的边；入度 0 的节点从 `layer ?? 0` 开始；BFS 为后继取 `max(当前值, 后继.layer ?? 当前层 + 1)`（在多前驱全部消解前持续取最大值）；非重试环中未访问的节点取 `layer ?? 0`，最后任何节点的显式 `layer` 始终优先。节点按 `max(0, layer)` 分列，每列相对最高列垂直居中；位置 `x = 24 + layer × (192 + 78)`、`y = 24 + 列偏移 + 行 × (74 + 22)`。布局宽 `max(360, 48 + 列数 × 192 + (列数 − 1) × 78)`、高 `max(150, 48 + 最高列高)`。五节点示例（`planner → author → {verify, critic} → fixer` 以及重试 `fixer → author`）得到宽 1050、高 218，`planner` (24, 72)、`author` (294, 72)、`verify` (564, 24)、`critic` (564, 120)、`fixer` (834, 72)。
- **边视觉**（`resolveAgentGraphEdgeKind`、`resolveAgentGraphEdgeVisual`）：重试（优先级最高）→ `tone-warning` 1.5pt 虚线；激活（`critical`，或源 `done` 且目标 `running`）→ `tone-accent` 2pt 实线；默认 → `tone-border-strong` 1.5pt 实线。
- **边几何**（`estimateAgentGraphLabelWidth`、`resolveAgentGraphEdgeGeometry`、`resolveAgentGraphEdges`）：从源右中 `(x + 192, y + 37)` 连到目标左中 `(x, y + 37)`；id 为 `edge.id ?? "${from}-${to}-${index}"`；标签胶囊以中点居中，宽 `round(标签长度 × 7.8 + 12)`、高 26（`y = round(midY − 13)`）；缺少端点的边被跳过。控制点水平外拉 `max(40, |dx| / 2)`（回边同样适用）。
- **画布绘制**（`drawAgentGraphCanvas`）：在 NSH `Canvas` 上绘制 18pt 点阵与所有边/箭头；依赖变化时重绘。
- **缩放**（`clampAgentGraphZoom`、`nextAgentGraphZoom`、`formatAgentGraphZoom`、`resolveAgentGraphCanvasHeight`）：初始缩放 `defaultZoom` 钳制到 0.6–1.4（非有限 → 1）；每次加减步进 ±0.15，保留两位小数并钳制；重置为 100%；百分比标签取整；到达边界时按钮禁用；画布高度优先取正值 `height` 属性，否则 `clamp(220, 440, layout.height + 24)`。
- **小地图矩形**（`resolveAgentGraphMiniMapRects`）：每个节点映射进面板（8pt 内边距），`x = pad + (node.x / layout.width) × (mapW − 2·pad)`，宽 `max(6, node.width / layout.width × (mapW − 2·pad))`（高度下限 4）。
- **选择与检查器**（`agentGraphInspectorPayload`、`agentGraphInspectorJson`）：点击节点切换选中（`next = selectedId === node.id ? null : node`）；非受控状态在组件内部，`selectedNodeId`（含 `null`）为受控；每次点击都触发 `onSelectNode(next)`。检查器按选中 id 从 `nodes` 读取节点；Copy JSON 负载为 `{ id, name, status, input, output, error }`（undefined 字段省略），两空格美化，安全处理 BigInt/循环并限制 64,000 字符。
- **偏差**：React Flow 画布改为隐藏滚动条的纵向/横向 `Scroll` 中按原生定位的舞台 —— 不支持拖拽平移、节点拖动（`draggable` 仅为兼容性接受并被忽略）、框选或双指/滚轮缩放；缩放仅由工具条按钮与重置控制；边动画为静态（重试虚线、激活实线）；边标签使用估算宽度而非实测标签盒；节点以完整原生 View 与真实字体渲染而非 React Flow 包装；可选小地图为静态 160×100 预览（不可平移/缩放、无遮罩）；检查器即时出现/消失（无 `ToneCollapse`）；错误徽章使用 `danger`（NSH `ToneBadgeTone` 无 `destructive`）；`className` / `class` / `testID` / `style` 为 NSH 新增；不适用 `data-slot`、`data-tone-agent-graph` 与任意 HTML 属性。

## 无障碍

- 缩放组是标签为「Graph zoom controls」/「拓扑缩放控制」的 `group`，按钮名为「Zoom out」/「Zoom in」（中文 缩小 / 放大），重置按钮名为 `Reset zoom (N%)` / `重置缩放 (N%)`；加减按钮在 60% / 140% 暴露禁用状态，三者均有聚焦环与 10pt 触屏 hitSlop。
- 每个节点是 `Button`（`role="button"`），显式无障碍名称为 `名称[ 角色] — 状态[ 耗时][ N tok]` 并带 `selected` 状态、聚焦环与悬停边框。状态图标、连接点、边画布与小地图对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），因此仅朗读节点文本与其标签。
- 边标签、节点名称、角色徽章、耗时与 token 数均为普通文本；边 `Canvas` 不可聚焦、不暴露给无障碍。
- 检查器的 Copy JSON 按钮带可见标签（`Copy JSON` / `复制 JSON` → `Copied` / `已复制`），关闭按钮标签为「Close inspector」/「关闭检查器」并带聚焦环，角色 / 状态 `ToneBadge` 朗读其文本；Input / Output 标签与 JSON 文本为按阅读顺序排列的普通文本；错误块文本作为普通文本朗读。

## API —— `ToneAgentGraph`

| 属性 | 类型 | 说明 |
|---|---|---|
| `nodes` | `ReadonlyArray<ToneAgentGraphNode>` | DAG 节点（`{ id, name, role?, status, layer?, durationMs?, tokens?, input?, output?, error? }`） |
| `edges` | `ReadonlyArray<ToneAgentGraphEdge>` | 有向边（`{ id?, from, to, label?, critical?, retry? }`） |
| `title` | `string` | 工具条标题；默认「Multi-Agent Execution DAG」/「Multi-Agent DAG 执行拓扑」 |
| `selectedNodeId` | `string \| null` | 受控选中节点 id（`null` 清除）；省略时内部维护选中 |
| `onSelectNode` | `(node: ToneAgentGraphNode \| null) => void` | 以切换后的节点调用，取消选中时为 `null` |
| `defaultZoom` | `number = 1` | 初始缩放，钳制 0.6–1.4（非有限 → 1） |
| `height` | `number` | 可选画布高度；默认 `clamp(220, 440, layout.height + 24)` |
| `draggable` | `boolean = true` | 仅为兼容性接受；原生舞台不拖动节点 |
| `showMiniMap` | `boolean = false` | 显示静态小地图预览 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根卡片附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根卡片附加样式，最后合并 |

### testID 后缀

- 根卡片：裸 `testID`。
- 工具条：`-toolbar`、`-toolbar-left`、`-icon`、`-title`、`-count`、`-zoom-group`、`-zoom-out`、`-zoom-reset`、`-zoom-value`、`-zoom-in`。
- 画布：`-canvas`、`-canvas-scroll`、`-canvas-hscroll`、`-viewport`、`-stage`、`-edges`（Canvas）、`-edge-label-${edgeId}` 与 `-edge-label-${edgeId}-text`（仅有标签的边）、`-minimap`、`-minimap-node-${nodeId}`（`showMiniMap` 时）。
- 每个节点：`-node-wrap-${id}`、`-node-${id}`（Button）、`-node-${id}-inner`、`-node-${id}-top`、`-node-${id}-left`、`-node-${id}-status`、`-node-${id}-name`、`-node-${id}-role`（设置时）、`-node-${id}-bottom`、`-node-${id}-meta`、`-node-${id}-tokens`（设置时）、`-node-${id}-handle-in`、`-node-${id}-handle-out`。
- 检查器（选中期间）：`-inspector`、`-inspector-header`、`-inspector-header-left`、`-inspector-name`、`-inspector-role`（有角色时）、`-inspector-status`、`-inspector-actions`、`-inspector-copy`、`-inspector-close`、`-inspector-io`、`-inspector-input-block`、`-inspector-input-label`、`-inspector-input-scroll`、`-inspector-input`、`-inspector-output-block`、`-inspector-output-label`、`-inspector-output-scroll`、`-inspector-output`（各侧仅在定义时渲染）、`-inspector-error`、`-inspector-error-text`（有错误时）。

## Look 导出与纯函数

`packages/tone/src/looks/agent-graph.ts`：

- 类型：`ToneAgentGraphNodeStatus`、`ToneAgentGraphEdgeKind`、`ToneAgentGraphBadgeTone`、`ToneAgentGraphNode`、`ToneAgentGraphEdge`、`ToneAgentGraphPosition`、`ToneAgentGraphLayout`、`ToneAgentGraphEdgeVisual`、`ToneAgentGraphEdgeGeometry`、`ToneAgentGraphMiniMapRect`、`ToneAgentGraphCopy`、`AgentGraphLookOptions`。
- 常量：`AGENT_GRAPH_NODE_W = 192`、`AGENT_GRAPH_NODE_H = 74`、`AGENT_GRAPH_COL_GAP = 78`、`AGENT_GRAPH_ROW_GAP = 22`、`AGENT_GRAPH_PAD_X = 24`、`AGENT_GRAPH_PAD_Y = 24`、`AGENT_GRAPH_MIN_WIDTH = 360`、`AGENT_GRAPH_MIN_HEIGHT = 150`、`AGENT_GRAPH_MIN_CANVAS_HEIGHT = 220`、`AGENT_GRAPH_MAX_CANVAS_HEIGHT = 440`、`AGENT_GRAPH_CANVAS_PAD = 24`、`AGENT_GRAPH_MIN_ZOOM = 0.6`、`AGENT_GRAPH_MAX_ZOOM = 1.4`、`AGENT_GRAPH_ZOOM_STEP = 0.15`、`AGENT_GRAPH_GRID_GAP = 18`、`AGENT_GRAPH_TOOLBAR_PAD_X = 14`、`AGENT_GRAPH_TOOLBAR_PAD_Y = 10`、`AGENT_GRAPH_TOOLBAR_GAP = 8`、`AGENT_GRAPH_ICON_SIZE = 14`、`AGENT_GRAPH_COUNT_PAD_X = 6`、`AGENT_GRAPH_COUNT_PAD_Y = 2`、`AGENT_GRAPH_ZOOM_GROUP_PAD = 2`、`AGENT_GRAPH_ZOOM_GAP = 2`、`AGENT_GRAPH_ZOOM_BUTTON = 24`、`AGENT_GRAPH_ZOOM_RESET_MIN_WIDTH = 44`、`AGENT_GRAPH_ZOOM_ICON = 12`、`AGENT_GRAPH_NODE_PAD_X = 12`、`AGENT_GRAPH_NODE_PAD_Y = 8`、`AGENT_GRAPH_NODE_GAP = 8`、`AGENT_GRAPH_NODE_TITLE_GAP = 6`、`AGENT_GRAPH_STATUS_ICON = 12`、`AGENT_GRAPH_SPINNER_SIZE = 12`、`AGENT_GRAPH_ROLE_MAX_WIDTH = 68`、`AGENT_GRAPH_ROLE_PAD_X = 6`、`AGENT_GRAPH_ROLE_PAD_Y = 2`、`AGENT_GRAPH_HANDLE_SIZE = 7`、`AGENT_GRAPH_HANDLE_BORDER = 1.5`、`AGENT_GRAPH_ARROW_SIZE = 14`、`AGENT_GRAPH_LABEL_PAD_X = 6`、`AGENT_GRAPH_LABEL_PAD_Y = 3`、`AGENT_GRAPH_LABEL_RADIUS = 9`、`AGENT_GRAPH_LABEL_HEIGHT = 26`、`AGENT_GRAPH_LABEL_CHAR_W = 7.8`、`AGENT_GRAPH_INSPECTOR_PAD = 14`、`AGENT_GRAPH_INSPECTOR_GAP = 10`、`AGENT_GRAPH_INSPECTOR_HEADER_GAP = 8`、`AGENT_GRAPH_INSPECTOR_ACTION_GAP = 6`、`AGENT_GRAPH_CLOSE_SIZE = 28`、`AGENT_GRAPH_CLOSE_ICON = 13`、`AGENT_GRAPH_IO_BLOCK_BASIS = 200`、`AGENT_GRAPH_IO_GAP = 8`、`AGENT_GRAPH_IO_BLOCK_GAP = 4`、`AGENT_GRAPH_IO_MAX_HEIGHT = 144`、`AGENT_GRAPH_IO_PAD = 8`、`AGENT_GRAPH_ERROR_PAD_X = 10`、`AGENT_GRAPH_ERROR_PAD_Y = 6`、`AGENT_GRAPH_MINIMAP_W = 160`、`AGENT_GRAPH_MINIMAP_H = 100`、`AGENT_GRAPH_MINIMAP_INSET = 8`、`AGENT_GRAPH_MINIMAP_PAD = 8`。
- 纯函数：`resolveAgentGraphCopy`、`resolveAgentGraphTitle`、`formatAgentGraphNodeCount`、`formatAgentGraphTokens`、`resolveAgentGraphNodeSubtitle`、`agentGraphNodeAriaLabel`、`resolveAgentGraphStatusTone`、`clampAgentGraphZoom`、`nextAgentGraphZoom`、`formatAgentGraphZoom`、`resolveAgentGraphCanvasHeight`、`computeAgentGraphLayout`、`resolveAgentGraphEdgeKind`、`resolveAgentGraphEdgeVisual`、`estimateAgentGraphLabelWidth`、`resolveAgentGraphEdgeGeometry`、`resolveAgentGraphEdges`、`resolveAgentGraphMiniMapRects`、`agentGraphInspectorPayload`、`agentGraphInspectorJson`、`drawAgentGraphCanvas`、`agentGraphLook(options)`（响应式 `rootStyle`、`toolbarStyle`、`toolbarLeftStyle`、`iconWrapStyle`、`iconTint`、`titleStyle`、`countChipStyle`、`zoomGroupStyle`、`zoomButtonStyle(hovered, disabled)`、`zoomResetStyle(hovered)`、`zoomFontStyle(hovered)`、`zoomFocusVisibleStyle`、`zoomIconTint(hovered)`、`zoomHitSlop`、`canvasStyle`、`stageStyle(zoom)`、`edgesCanvasStyle`、`edgeLabelStyle`、`edgeLabelTextStyle`、`nodePositionStyle(x, y)`、`nodeButtonStyle(selected, error, hovered)`、`nodeFocusVisibleStyle`、`nodeTopRowStyle`、`nodeTopLeftStyle`、`nodeStatusWrapStyle`、`nodeNameStyle`、`nodeRoleStyle`、`nodeBottomRowStyle`、`nodeMetaStyle`、`handleStyle`、`statusIconTint(status)`、`minimapStyle`、`minimapRectStyle(rect)`、`inspectorStyle`、`inspectorHeaderStyle`、`inspectorHeaderLeftStyle`、`inspectorNameStyle`、`inspectorActionsStyle`、`closeButtonStyle(hovered)`、`closeIconTint(hovered)`、`inspectorIoRowStyle`、`inspectorIoBlockStyle`、`inspectorIoLabelStyle`、`inspectorIoScrollStyle`、`inspectorIoTextStyle`、`inspectorErrorStyle`、`inspectorErrorTextStyle`、`ink`、`mutedInk`、`faintInk`）。
- `packages/tone/src/ui/agent-graph.tsx` 额外导出 `ToneAgentGraph`、`ToneAgentGraphProps`、`AgentGraph` / `AgentGraphProps` 别名与默认导出，并重导出上述常量、函数与类型。
