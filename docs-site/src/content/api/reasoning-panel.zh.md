---
title: 推理过程面板
description: ToneReasoningPanel —— Tone UI 的可折叠 AI 推理卡片，适配到 NSH View、`nsh/base` Button/Collapsible、ToneSpinner 与 ToneIcon：22pt 圆角 surface 卡片，全宽标题按钮（14/10pt 内边距、12pt 间距、44pt 触控最小高度、焦点环）在 `thinking` 时显示 14pt muted 旋转指示器与单行 14pt/500 等宽数字呼吸标签，从 `durationSec` 起每 100ms 跳动 `Reasoning · N.Ns`（中文 `深度推理中 · N.Ns`），在 `done` 时切换为 14pt muted 对勾与 `Thought for N.Ns`（中文 `已思考 N.N 秒`）；显式 `title` 覆盖耗时标签；标题按钮切换展开主体（1pt `tone-border-subtle` 上边线、360pt 最大高度纵向滚动、16/12pt 内边距、2pt `tone-border` 起始竖线、14pt 缩进、8pt 间距），内含两位数字编号步骤（`01.` 等宽数字 faint、14pt muted 1.625 行高文本、6pt 间距）与可选内容槽；非受控面板在进入 `thinking` 时自动展开，并在 `thinking` → `done` 后 240ms 自动收起。
order: 132
group: core
---

# 推理过程面板

`ToneReasoningPanel` 是 Tone 面向 AI 原生界面的**可折叠推理卡片**：一个可展开的标题行概括整次推理（思考中为实时耗时 + 旋转指示器，完成为对勾 + 固定耗时），下方展开逐步推理轨迹。Tone 用 React 状态/副作用、Motion 与 CSS 折叠实现；NSH 上 look 层承载文案、状态/耗时辅助函数与全部令牌样式，`ui/reasoning-panel.tsx` 组合 `nsh/base` `Button` + `Collapsible`、`ToneSpinner`、`ToneIcon`、`Scroll` 与 NSH `signal` / `effect` / `cleanup` 定时器。

`looks/reasoning-panel.ts` 导出文案、状态/时长/耗时/过渡解析函数与 `reasoningPanelLook`；`ui/reasoning-panel.tsx` 渲染卡片并再导出常量、纯函数与类型。导出自 `nsh-tone`（以及 looks/ui barrel）。

## 布局与令牌几何

| 部件 | 值 |
|---|---|
| 根卡片 | 全宽纵向布局，`minWidth: 0`，`radii.xl`（22）圆角，1pt `tone-border` 边框，`surface` 填充（浅色 `#ffffff` / 深色 `#171719`），`style` 最后合并 |
| 标题按钮 | `nsh/base` `Button` 行（space-between、居中、12pt 间距），14×10pt 内边距，透明填充，触控平台 `minHeight: 44`（指针平台不加），focus-visible 使用 `toneFocusShadow` 焦点环，`background-color` micro 过渡 |
| 标题左组 | 行布局，8pt 间距，`flexGrow/flexShrink: 1`，`minWidth: 0`；14×14 不收缩图标盒（思考中：`ToneSpinner` `sm` `muted` 包在无障碍隐藏容器内；完成：`ToneIcon` `check` 14pt、1.5 线宽、绝对线宽、`tone-text-muted` 着色） |
| 标题标签 | 14pt（`text.caption`）、500 字重、21pt 行高、`tabular-nums`，单行省略；思考中 `tone-text-muted`，完成 `tone-text-secondary`；思考中在未开启减弱动效时通过 `animate-pulse` 呼吸 |
| 箭头 | 14pt `chevron-down` 图标，`tone-text-faint` 着色，展开时在 0° / 180° 间以 micro `transform` 过渡旋转 |
| 展开面板 | 1pt `tone-border-subtle` 上边线；纵向 `Scroll` 最大 360pt；主体内边距 16×12pt |
| 内部竖线轨 | 纵向布局，8pt 间距，2pt `tone-border` 起始竖线，14pt 起始内边距，`minWidth: 0` |
| 步骤列表 | 纵向布局，6pt 间距；每行基线对齐：序号 `01.` 14pt 等宽数字 `tone-text-faint` 且右距 6pt，后接 14pt `tone-text-muted` 文本、1.625 宽松行高（取整 23pt） |
| 内容槽 | 字符串 → 14pt `tone-text-muted` 文本（同为 23pt 宽松行高）；JSX → 步骤下方的全宽纵向容器 |

## 状态、耗时与过渡逻辑

- **标题文案**（`resolveReasoningPanelCopy`）：英文默认 `Reasoning · N.Ns` / `Thought for N.Ns`；`zh*` → `深度推理中 · N.Ns` / `已思考 N.N 秒`（与 Tone 一致，思考中后缀仍为 `s`）。`locale` 默认取 NSH `locale()`；任意 `zh*` 标签都视为中文（相对 Tone 精确 `zh`/`zh-tw` 的 NSH 差异）。
- **标题覆盖**：显式 `title`（包括 `""`）原样显示；否则 `resolveReasoningPanelTitle` 回退到本地化耗时标签。
- **耗时时钟**：初始为 `resolveReasoningPanelDuration(durationSec)`（默认 0；负数/非有限值 → 0）。`status` 或 `durationSec` 每次变化时重置为基础时长；`thinking` 期间每 100ms 计算 `Math.max(0.1, (now − start) / 1000)`，其中 `start = now − durationSec × 1000`（`reasoningStartMs`、`reasoningElapsedAt`），以一位小数格式化（`formatReasoningSeconds`）。`done` 时标签固定为基础时长（`Thought for N.Ns`）。
- **展开状态**：非受控初始值为 `defaultOpen ?? (status === "thinking")`；受控 `open` 始终优先。非受控时标题按钮切换内部值，并始终调用 `onOpenChange(next)`。
- **自动过渡（仅非受控）**：`resolveReasoningPanelAutoTransition(prev, next)` 对任意非思考 → `thinking` 返回 `"open"`，对 `thinking` → `done` 返回 `"close"`（240ms 后执行；若状态再次变化或组件卸载则取消），其余为 `"none"`。自动过渡从不调用 `onOpenChange`；受控面板完全忽略自动过渡。
- **主体展开**：`nsh/base` `Collapsible` 开启 `reveal`，原生布局动画把主体高度从零弹性展开/收回，关闭动画结束前内容保持挂载；减弱动效下跳过弹性动画。
- **步骤与内容**：步骤数组非空时才渲染（`reasoningHasSteps`）；内容槽仅在为真值时渲染（`reasoningHasContent`）；两者皆无时展开面板仍显示带竖线轨的边框主体。步骤序号使用 `reasoningStepNumber(index)`（`01.`、`02.`……）。
- **差异**：Tone 的思考渐变扫光（`tone-shimmer-text`）改为 muted `animate-pulse` 文本（与 `ToneThinkingShimmer` 相同处理）；Motion 高度折叠与弹性箭头改为 `Collapsible` 原生 reveal 与 micro CSS transform 过渡；`className`/`class` 映射到根 View；组件新增可选 `testID`、`class`、`style`；不适用 `data-tone-*` 等 DOM 属性。

## 无障碍

- 标题是 `nsh/base` `Button`（`role="button"`），`expanded` 反映展开状态（ARIA `aria-expanded`），可访问名称取当前标题文本；focus-visible 显示 Tone 双环光晕。
- 思考中的旋转指示器对辅助技术隐藏（外层容器设置 `accessible={false}`、`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`）；标题标签为普通文本、不设 live region，避免 100ms 跳动反复打断读屏（与 Tone 一致）。
- 步骤为阅读顺序的普通视图/文本（序号在前、步骤在后），无额外角色；`Scroll` 区域是唯一可滚动区域（上限 360pt）。

## API —— `ToneReasoningPanel`

| 属性 | 类型 | 说明 |
|---|---|---|
| `status` | `"thinking" \| "done"` | `thinking` 实时跳动耗时 + 旋转指示器；`done` 固定对勾 + 基础时长 |
| `title` | `string` | 标题覆盖；省略则使用本地化耗时标签 |
| `durationSec` | `number = 0` | 基础耗时秒数；思考中实时增长；状态/时长变化时重置 |
| `steps` | `ReadonlyArray<string>` | 展开主体中的编号步骤（为空/省略时不渲染） |
| `content` | `JSX.Element \| string` | 步骤下方的可选内容（字符串或 JSX；假值时不渲染） |
| `defaultOpen` | `boolean` | 非受控初始展开（默认：思考中展开，完成收起） |
| `open` | `boolean` | 受控展开状态；切换只通过 `onOpenChange` 上报 |
| `onOpenChange` | `(open: boolean) => void` | 标题按钮切换面板时调用（自动过渡不调用） |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根节点额外类名 |
| `testID` | `string` | 根 testID；槽位后缀见下 |
| `style` | `ViewStyle` | 最后合并的根样式 |

### testID 后缀

`-header`（Button，含 `expanded`）、`-header-left`、`-spinner-wrap` + `-spinner`（思考中）、`-done-icon`（完成）、`-label`、`-chevron`、`-panel`、`-scroll`、`-body`、`-rail`、`-steps`（有步骤时）、`-step-<i>`、`-step-<i>-number`、`-step-<i>-text`、`-content-text`（字符串内容）或 `-content`（JSX 容器）。根节点直接使用 `testID`。

## Look 导出与纯函数

`packages/tone/src/looks/reasoning-panel.ts`：

- 类型：`ToneReasoningPanelStatus`、`ToneReasoningPanelAutoTransition`、`ToneReasoningPanelCopy`、`ReasoningPanelLookOptions`。
- 常量：`REASONING_PANEL_MAX_HEIGHT = 360`、`REASONING_PANEL_CLOSE_DELAY_MS = 240`、`REASONING_PANEL_TICK_MS = 100`、`REASONING_PANEL_MIN_ELAPSED = 0.1`、`REASONING_PANEL_HEADER_PAD_X = 14`、`REASONING_PANEL_HEADER_PAD_Y = 10`、`REASONING_PANEL_HEADER_GAP = 12`、`REASONING_PANEL_HEADER_ICON_GAP = 8`、`REASONING_PANEL_BODY_PAD_X = 16`、`REASONING_PANEL_BODY_PAD_Y = 12`、`REASONING_PANEL_RAIL_GAP = 8`、`REASONING_PANEL_RAIL_RULE = 2`、`REASONING_PANEL_RAIL_INDENT = 14`、`REASONING_PANEL_STEP_GAP = 6`、`REASONING_PANEL_STEP_NUMBER_GAP = 6`、`REASONING_PANEL_TOUCH_TARGET = 44`、`REASONING_PANEL_CAPTION_LEADING = 1.5`、`REASONING_PANEL_RELAXED_LEADING = 1.625`。
- 纯函数：`resolveReasoningPanelStatus`、`resolveReasoningPanelDuration`、`formatReasoningSeconds`、`isReasoningPanelZh`、`resolveReasoningPanelCopy`、`formatReasoningHeaderLabel`、`resolveReasoningPanelTitle`、`resolveReasoningPanelInitialOpen`、`resolveReasoningPanelOpen`、`resolveReasoningPanelAutoTransition`、`reasoningStartMs`、`reasoningElapsedAt`、`reasoningHasSteps`、`reasoningHasContent`、`reasoningStepNumber`、`reasoningPanelLook(options)`（响应式 `rootStyle`、`headerStyle`、`headerFocusVisibleStyle`、`headerLeftStyle`、`statusIconStyle`、`headerLabelStyle(status)`、`chevronStyle(open)`、`panelStyle`、`scrollStyle`、`bodyStyle`、`railStyle`、`stepsStyle`、`stepRowStyle`、`stepNumberStyle`、`stepTextStyle`、`contentStyle`、`contentTextStyle`、`mutedInk`、`faintInk`）。
- `packages/tone/src/ui/reasoning-panel.tsx` 另导出 `ToneReasoningPanel`、`ToneReasoningPanelProps`、`ReasoningPanel` / `ReasoningPanelProps` 别名，并再导出上述常量、纯函数与类型。
