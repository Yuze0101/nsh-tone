---
title: 任务规划清单
description: ToneAgentPlanCard —— Tone UI 的智能体任务清单，适配到 NSH View、`nsh/base` Button、ToneIcon、ToneSpinner、ToneButton、ToneInput 与 `signal`：22pt 圆角 `surface` 面板（1pt `tone-border`、裁剪），头部（16×12pt 内边距、10pt 纵向间距、1pt 底分隔线）纵向排列两端对齐行 —— 14pt muted `layers` 图标、14pt/600 tabular 墨色标题（`Execution Plan` / `执行计划`）与不收缩等宽 13pt tabular muted `已完成 / 总数` 计数 —— 与 4pt 胶囊进度细轨（`muted` 底），内有自左缩放的 `tone-primary` 填充；8pt 内边距主体列出步骤行（1pt 边框、`radii.lg` 16 圆角、10×8pt 内边距、10pt 间距；`in_progress` 时 `subtle` 底与 `tone-border` 边，悬停 `hover` 底），裸露开关按钮内含 16pt 状态圆（顶距 2pt；完成时主色填充 + 10pt on-primary 对勾，执行中强调色环 + 12pt 旋转指示器，待办/跳过时 border-strong 环）、14pt/500 标题（完成或跳过时删除线 + faint）、可选 13pt/500 muted「执行中」标签与 14pt muted 详情；可编辑计划追加悬停显现的 20pt ghost 垃圾桶按钮（触屏 44pt 命中区）与 12×8pt `subtle` 添加行（1pt 顶线），内含可增长的 `ToneInput`（回车提交）与带 `plus` 图标的 sm secondary `ToneButton`。
order: 138
group: core
---

# 任务规划清单

`ToneAgentPlanCard` 是 Tone 的**智能体任务清单**：圆角面板含细线进度头部（`Execution Plan`、`已完成 / 总数`、主色填充）、状态行清单（完成对勾、执行中旋转指示器 + 「Running」标签、待办/跳过圆环、删除线标题、可选详情），以及 `editable` 时的尾部移除按钮与添加行（回车或 Add 按钮提交）。Tone 使用 React 状态、Framer Motion 进出场与布局动画、弹簧缩放进度填充、SVG 对勾路径动画、渐变微光「Running」标签与 Tailwind 工具类实现；在 NSH 上，look 层承载所有纯文案 / 进度 / 标签逻辑与令牌样式，`ui/agent-plan-card.tsx` 组合 `View`、`Text`、`Button`（`nsh/base`）、`ToneIcon`、`ToneSpinner`、`ToneButton`、`ToneInput` 与 `signal`。

`looks/agent-plan-card.ts` 导出类型、常量、纯函数与 `agentPlanCardLook`；`ui/agent-plan-card.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根面板 | `surface` 底色，1pt `tone-border` 边框，`radii.xl`（22）圆角，`overflow: hidden`；附加 `style` 最后合并 |
| 头部 | 16×12pt 内边距，行与进度轨间距 10pt，底部 1pt `tone-border` 分隔线 |
| 头部行 | 横向（居中、两端对齐、12pt 间距、`minWidth: 0`）：可收缩左侧组（8pt 间距）+ 不收缩计数 |
| 头部图标 | 14×14pt 不收缩容器（对无障碍隐藏），内含 14pt `tone-text-muted` `layers` 图标 |
| 标题 | 14pt/600/21 `tone-ink` 单行省略，可增可缩（`minWidth: 0`）；文本为 `title` 属性或 `Execution Plan` / `执行计划` |
| 计数 | 等宽 13pt/19.5 `tone-text-muted` tabular 不收缩 `已完成 / 总数`（如 `1 / 4`、`0 / 0`） |
| 进度细轨 | 4pt 高全宽胶囊轨道（9999 圆角、裁剪、`muted` 底），内含 `tone-primary` 填充层，自 `left center` 以 `scaleX(取整百分比 / 100)` 在 surface 动效时长内水平缩放；容器对无障碍隐藏 |
| 主体 | 8pt 内边距；行之间无间距 |
| 步骤行 | 横向（flex-start、两端对齐、10pt 间距），1pt 边框，`radii.lg`（16）圆角，10×8pt 内边距；`in_progress` 时 `subtle` 底与 `tone-border` 边，其余透明；悬停 `hover` 底；微动效 `background-color, border-color` 过渡 |
| 步骤开关 | 裸露 flex 按钮（横向、flex-start、10pt 间距、`flexGrow: 1`、`flexShrink: 1`、`minWidth: 0`、无内边距、透明、聚焦环），内含指示器 + 文本列 |
| 状态圆 | 16×16pt，顶距 2pt，圆形（半径 8），1pt 边框，不收缩，内容居中；`done`：`tone-primary` 填充与边框；`in_progress`：`tone-accent` 边框、透明填充；`pending` / `skipped`：`tone-border-strong` 边框、透明填充；微动效 `border-color, background-color` 过渡；对无障碍隐藏 |
| 状态图标 | `done`：10pt `check` 图标、2pt 线宽、`on-primary` 色；`in_progress`：12pt `ToneSpinner` `accent`（包裹并隐藏于无障碍）；其余无 |
| 步骤文本列 | 可增可缩纵向列（`minWidth: 0`）；标题行可换行、8pt 间距 |
| 步骤标题 | 14pt/500/21，常态 `tone-ink`，`done` 或 `skipped` 时 `tone-text-faint` 且 `text-decoration: line-through`；微动效 `color` 过渡 |
| 执行中标签 | 仅 `in_progress`：13pt/500/19.5 `tone-text-muted` `Running` / `执行中` |
| 步骤详情 | 仅设置 `detail` 时：14pt/21 `tone-text-muted`，顶距 2pt |
| 移除按钮 | 仅 `editable` 且设置 `onRemoveStep` 时：20pt ghost 按钮（12pt `trash` 图标 + 4pt 内边距、`radii.sm` 6 圆角、居中、不收缩），图标常态 `tone-text-faint`、悬停 `tone-ink`；悬停显现（指针设备上行或按钮悬停或按钮 focus-visible 前透明度 0；触屏 0.85），微动效 `background-color, opacity` 过渡，悬停 `hover` 底，聚焦环同时强制透明度 1，`hitSlopFor(20)`（触屏 44pt） |
| 添加行 | 仅 `editable` 且设置 `onAddStep` 时：横向（居中、8pt 间距），顶部 1pt `tone-border-subtle` 分隔线，`subtle` 底色，12×8pt 内边距；可增长 `ToneInput`（md，占位与无障碍标签 `Add a plan step and press Enter...` / `添加新执行步骤，回车确认...`）与 sm secondary `ToneButton`（13pt `plus` 图标，标签 `Add` / `添加`，草稿去空白为空时禁用） |

## 逻辑、文案与行为

- **文案**（`resolveAgentPlanCardCopy`）：`zh*` → `执行计划` / `执行中` / `待办` / `已完成` / `已跳过` / `添加新执行步骤，回车确认...` / `添加` / `移除步骤`；其余 `Execution Plan` / `Running` / `Pending` / `Done` / `Skipped` / `Add a plan step and press Enter...` / `Add` / `Remove step`。`locale` 默认取 NSH `locale()`。
- **标题**（`resolveAgentPlanCardTitle`）：`title` 有定义时原样返回（包括空字符串），否则返回本地化默认值 `Execution Plan` / `执行计划`。
- **进度**（`agentPlanDoneCount`、`resolveAgentPlanProgress`、`formatAgentPlanProgress`）：`done` 只统计状态为 `done` 的步骤（跳过、执行中、待办不计）；`pct` 为 `Math.round(done / total * 100)`，空列表为 `0`；头部标签为 `${done} / ${total}`。空计划仍渲染头部 `0 / 0` 与 8pt 内边距的空主体。
- **删除线状态**（`isAgentPlanStepStruck`）：`done` 与 `skipped` 均给标题加删除线并染 `tone-text-faint`；`pending` 与 `in_progress` 保持 `tone-ink`。
- **无障碍标签**（`resolveAgentPlanStepStatusLabel`、`resolveAgentPlanStepLabel`）：状态词（`Pending` / `Running` / `Done` / `Skipped`；中文 `待办` / `执行中` / `已完成` / `已跳过`）、冒号、步骤标题，有详情时再加 ` — ${detail}`；如 `Running: Verify cursor cap & reconnect debounce — Keeps at most 100 keyset rows and waits 90s before reconnecting.`。
- **切换**：每个步骤开关按钮始终可按，按下调用 `onToggleStep(step.id)`；卡片为受控组件，不自行改变步骤状态（由父级循环或更新 `steps`）。
- **可编辑控件**：移除按钮仅在 `editable` 且设置 `onRemoveStep` 时渲染，按下调用 `onRemoveStep(step.id)`；添加行仅在 `editable` 且设置 `onAddStep` 时渲染。提交时去除首尾空白，结果为空或缺少 `onAddStep` 则忽略；否则调用 `onAddStep(trimmed)` 并清空输入。`ToneInput` 回车与 Add 按钮共用此路径，且 `ToneInput` 的 IME 守卫阻止组合输入期间回车提交。
- **偏差**：行进出场与布局动画（`AnimatePresence mode="popLayout"`、y/透明度过渡）改为即时；`.tone-shimmer-text` 的 muted → ink 渐变微光「Running」标签改为静态 13pt/500 muted 标签；SVG 对勾路径动画改为 `ToneIcon` `check` 10pt、2pt 线宽、`on-primary` 色；Tone 的 `xs` 旋转指示器（12pt、2.5pt 线宽、`accent-ink` currentColor）映射为 `ToneSpinner` 12pt `accent`（12pt 环、2pt 线宽）；进度填充使用 surface 时长的 `transform: scaleX` 过渡（`transform-origin: left center`）而非 gentle 弹簧；移除按钮的悬停显现由行/按钮悬停信号加 focus-visible 透明度覆盖实现（指针设备默认透明度 0，触屏保持 0.85），触屏命中区 44pt；不适用 `group-hover` 与布局动画；`className` / `class` / `testID` / `style` 为 NSH 新增；不适用 `data-slot` 与任意 HTML 属性。

## 无障碍

- 头部为普通文本（标题与等宽 `已完成 / 总数` 计数按阅读顺序）；装饰性 `layers` 图标与进度轨道/填充对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），屏幕阅读器只朗读一次标题与数字分数。
- 每个步骤开关是 `Button`（`role="button"`），显式无障碍标签以本地化状态词开头，随后是标题与可选详情（见上）；带聚焦环。状态圆（对勾或旋转指示器）对无障碍隐藏，避免重复朗读。
- 移除按钮是带聚焦环的 `Button`，标签为 `Remove step` / `移除步骤`；指针设备上聚焦会强制其显现（透明度 1），触屏始终 0.85 透明度且命中区 44pt。
- 添加步骤的 `ToneInput` 以本地化占位文本作为无障碍标签；Add `ToneButton` 暴露可见本地化标签（`Add` / `添加`）与草稿为空时的禁用状态。
- 标题、执行中标签与详情为普通文本；删除线仅为视觉表现，其状态通过开关标签中的状态词告知屏幕阅读器。

## API —— `ToneAgentPlanCard`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `string` | 头部标题；默认 `Execution Plan` / `执行计划` |
| `steps` | `ReadonlyArray<ToneAgentPlanStep>` | 展示顺序的计划步骤（`{ id, title, detail?, status }`；状态 `pending \| in_progress \| done \| skipped`） |
| `onToggleStep` | `(id: string) => void` | 按下步骤行开关时调用 |
| `onAddStep` | `(title: string) => void` | 与 `editable` 一起启用添加行，接收去空白后的标题 |
| `onRemoveStep` | `(id: string) => void` | 与 `editable` 一起启用尾部移除按钮，接收被移除的 id |
| `editable` | `boolean = false` | 显示添加行（需 `onAddStep`）与移除按钮（需 `onRemoveStep`） |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根面板附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根面板附加样式，最后合并 |

`ToneAgentPlanStep`：`{ id: string; title: string; detail?: string; status: "pending" | "in_progress" | "done" | "skipped" }`。

### testID 后缀

- 根面板：裸 `testID`（无后缀）。
- 头部：`-header`、`-header-row`、`-header-left`、`-icon`、`-title`、`-progress`、`-progress-track`、`-progress-fill`。
- 主体：`-body`。
- 每步：`-step-${id}`（行 View）、`-step-${id}-toggle`（Button）、`-step-${id}-indicator`、`-step-${id}-spinner` 与 `-step-${id}-spinner-ring`（仅 `in_progress`；`ToneSpinner` testID）、`-step-${id}-text`、`-step-${id}-title-row`、`-step-${id}-title`、`-step-${id}-running`（仅 `in_progress`）、`-step-${id}-detail`（仅设置 `detail`）、`-step-${id}-remove`（仅 `editable` 且设置 `onRemoveStep`）。
- 添加行（仅 `editable` 且设置 `onAddStep`）：`-add-row`、`-input`（`ToneInput`；内部字段为 `-input-field`）、`-add`（`ToneButton`）。

## Look 导出与纯函数

`packages/tone/src/looks/agent-plan-card.ts`：

- 类型：`TonePlanStepStatus`、`ToneAgentPlanStep`、`ToneAgentPlanCardCopy`、`AgentPlanCardLookOptions`。
- 常量：`AGENT_PLAN_HEADER_PAD_X = 16`、`AGENT_PLAN_HEADER_PAD_Y = 12`、`AGENT_PLAN_HEADER_GAP = 10`、`AGENT_PLAN_HEADER_ROW_GAP = 12`、`AGENT_PLAN_HEADER_LEFT_GAP = 8`、`AGENT_PLAN_ICON_SIZE = 14`、`AGENT_PLAN_PROGRESS_HEIGHT = 4`、`AGENT_PLAN_BODY_PAD = 8`、`AGENT_PLAN_STEP_GAP = 10`、`AGENT_PLAN_STEP_PAD_X = 10`、`AGENT_PLAN_STEP_PAD_Y = 8`、`AGENT_PLAN_INDICATOR_SIZE = 16`、`AGENT_PLAN_INDICATOR_MARGIN_TOP = 2`、`AGENT_PLAN_CHECK_SIZE = 10`、`AGENT_PLAN_SPINNER_SIZE = 12`、`AGENT_PLAN_INDICATOR_GAP = 10`、`AGENT_PLAN_TITLE_GAP = 8`、`AGENT_PLAN_DETAIL_GAP = 2`、`AGENT_PLAN_REMOVE_ICON_SIZE = 12`、`AGENT_PLAN_REMOVE_PAD = 4`、`AGENT_PLAN_ADD_PAD_X = 12`、`AGENT_PLAN_ADD_PAD_Y = 8`、`AGENT_PLAN_ADD_GAP = 8`、`AGENT_PLAN_PLUS_SIZE = 13`、`AGENT_PLAN_REMOVE_TOUCH_OPACITY = 0.85`。
- 纯函数：`resolveAgentPlanCardCopy`、`resolveAgentPlanCardTitle`、`agentPlanDoneCount`、`resolveAgentPlanProgress`、`formatAgentPlanProgress`、`isAgentPlanStepStruck`、`resolveAgentPlanStepStatusLabel`、`resolveAgentPlanStepLabel`、`agentPlanCardLook(options)`（响应式 `rootStyle`、`headerStyle`、`headerRowStyle`、`headerLeftStyle`、`layersIconWrapStyle`、`layersIconTint`、`titleStyle`、`countStyle`、`trackStyle`、`fillStyle(pct)`、`bodyStyle`、`stepRowStyle(status, hovered?)`、`stepHoverStyle`、`stepToggleStyle`、`stepToggleFocusVisibleStyle`、`indicatorWrapStyle(status)`、`indicatorCheckTint`、`spinnerStyle`、`stepTextWrapStyle`、`stepTitleRowStyle`、`stepTitleStyle(status)`、`runningLabelStyle`、`stepDetailStyle`、`removeButtonStyle(revealed, hovered)`、`removeButtonHoverStyle`、`removeButtonFocusVisibleStyle`、`removeIconTint(hovered)`、`removeHitSlop`、`addRowStyle`、`addInputWrapperStyle`、`ink`、`mutedInk`、`faintInk`）。
- `packages/tone/src/ui/agent-plan-card.tsx` 额外导出 `ToneAgentPlanCard`、`ToneAgentPlanCardProps`、`AgentPlanCard` / `AgentPlanCardProps` 别名与默认导出，并重导出上述常量、函数与类型。
