---
title: Tool Trace 工具调用轨迹
description: ToneToolTrace — Tone UI 的可折叠工具调用轨迹（bucket B：View/Text + Button/Collapsible + ToneSpinner + ToneIcon + ToneCodeBlock）：整宽触发行（终端图标、14/500 摘要或运行中脉动标签、旋转箭头）、8pt 起始缩进 1pt 竖线步骤面板、14×14 状态字形（running 旋转环 / pending 时钟 / cancelled 斜线 / error 圆叹 / done 勾选）、等宽工具名、单行截断 13pt 标签、等宽时间、展开输入/输出代码井（160pt 最大高度）与 diff 高亮代码块、中英文案、深色 token。
order: 91
group: core
---

# Tool Trace 工具调用轨迹

`ToneToolTrace` 是 Tone 的 AI 工具调用轨迹，在 NSH 上由 **View/Text +
`nsh/base` Button/Collapsible + ToneSpinner + ToneIcon + ToneCodeBlock** 组成。
根为整宽纵列。

**触发行**（`Button`，`expanded` 反映开合）：整宽、space-between、gap 8、
10pt 圆角（`radii.md`）、6/4pt 内边距、透明底；悬停 `tone-bg-hover`，键盘
焦点 `focusRing()`，非指针环境最小高 44pt；背景过渡 110ms。左侧为不收缩的
13pt 弱化终端图标（`terminal`）与：
- 若存在 `status === "running"` 的步骤：显示该步骤 `label` 的运行中微光文本
  （14pt/500 脉动，`role="status"`、`aria-live="polite"` 等效，减弱动效时
  关闭）；
- 否则显示 `title`，未提供时本地化为 `N steps` / `N 个步骤`（14pt/500
  secondary、行高 21、单行截断）。

右侧为 14pt 弱化 `chevron-down`，打开时旋转 180°（110ms transform 过渡）。

**步骤面板**（`Collapsible` reveal 展开）：`marginStart: 8`、`marginTop: 4`、
步骤间距 8pt、起始 1pt `tone-border` 竖线、`paddingStart: 16`。每个步骤为
纵列；行内左侧：14×14 状态盒、等宽 13pt/500 弱化 `tool`（不收缩）、13pt 单行
截断 `label`；右侧：可选等宽数字弱化 13pt 时长（`ms` 或一位小数 `s`）、有
`input` 或 `output` 时的 12pt `faint` 箭头（展开旋转 180°）。步骤间用显式
6pt 上外边距衔接展开面板与 diff（关闭的 Collapsible 不占间距）。

| `status` | 状态字形 | 着色 | 标签颜色 |
|---|---|---|---|
| `running` | `ToneSpinner` sm（14pt，2pt 环） | muted | 运行微光 13pt/500 脉动 |
| `pending` | `clock` 12pt | `tone-faint` | muted |
| `cancelled` | Canvas 斜线 12pt（1.5 绝对描边） | muted | muted |
| `error` | `circle-alert` 13pt | `tone-danger-ink` | secondary |
| `done`（默认） | `check` 13pt | `tone-success-ink` | secondary |

**IO 面板**：有 `input` 或 `output` 的步骤行变为整宽 `Button`（`expanded` 反映
该步骤展开，4/2pt 内边距、6pt 圆角、悬停 `tone-bg-hover`、焦点 `focusRing()`）；
无 IO 的行是无内边距的普通 View。展开后为 6pt 间距纵列、10pt 圆角、1pt
`tone-border-subtle`、`tone-bg-subtle`、8pt 内边距；每个块标签 12pt/500
弱化（`Input` / `Output`，中文 `输入` / `输出`，下边距 4pt），代码井为
`tone-bg-surface`、6pt 圆角、内边距 8pt、`Scroll` 最大高 160pt；代码为等宽
12pt/400 secondary、行高 18。字符串原样显示，其余值用 `traceJsonStringify(
value, { space: 2, maxChars: 8000 })`（BigInt → `Nn`、循环引用 →
`[Circular]`、超长追加 `\n… (truncated)`、异常回退 `String(value)`）。

**Diff**：`diff` 非空时始终显示（不依赖步骤展开）为 `ToneCodeBlock`：
`title={tool}`、`code` 为各 `line` 以换行拼接、`language="text"`、
`addedLines`/`removedLines` 标出 `kind === "add"` / `"del"` 的 1 基行号、
`showLineNumbers={false}`、`showWrapToggle={false}`、`highlight={false}`、
`style={{ marginTop: 6 }}`，保留复制按钮与标题栏。

**响应式**：`steps` 在响应式子槽内读取，状态从 running 变为 done 时触发摘要与
状态字形原地切换（微光 → `N steps`、旋转环 → 勾选）。

```tsx
import { ToneToolTrace } from "nsh-tone";

function Trace() {
  return (
    <ToneToolTrace
      title="Release pipeline"
      steps={[
        { id: "read", tool: "read_file", label: "Read handbook.md", status: "done", durationMs: 120, input: { path: "docs/handbook.md" }, output: "# Release 3.4.2" },
        { id: "write", tool: "write_file", label: "Write release notes", status: "error", durationMs: 480, output: { error: "EACCES" } },
        { id: "deploy", tool: "deploy", label: "Deploy to staging", status: "pending" },
      ]}
    />
  );
}
```

## 类型

```ts
export type ToneToolTraceStatus = "pending" | "running" | "done" | "error" | "cancelled";
export type ToneToolTraceDiffKind = "add" | "del" | "ctx";

export interface ToneToolTraceStep {
  id: string;
  tool: string;
  label: string;
  status: ToneToolTraceStatus;
  durationMs?: number;
  input?: unknown;
  output?: unknown;
  diff?: ReadonlyArray<{ kind: ToneToolTraceDiffKind; line: string }>;
}
```

## API — ToneToolTrace

`ToneToolTrace`（默认导出；别名 `ToolTrace`、`ToolTraceProps`、`ToolTraceStep`、
`ToolTraceStatus`）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `steps` | `ReadonlyArray<ToneToolTraceStep>` | 必填 | 步骤列表（响应式读取，顺序显示） |
| `title` | `string` | `N steps` / `N 个步骤` | 无运行中步骤时的摘要标题 |
| `defaultOpen` | `boolean` | `true` | 初始展开；非受控 |
| `locale` | `string` | NSH `locale()` | `zh*` 前缀 → 中文文案 |
| `accessibilityLabel` | `string \| null` | — | 根无障碍标签覆盖（NSH 新增） |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到根纵列样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

测试 id 后缀：`-trigger`（`-trigger-left`、`-trigger-icon`、`-trigger-title`、
`-trigger-shimmer`、`-trigger-chevron`）、`-steps`、`-step-${id}`（`-row`、
`-left`、`-status`、`-status-icon` / `-spinner`、`-tool`、`-label`、`-right`、
`-duration`、`-chevron`、`-io`，IO 内 `-input` / `-output` 及其 `-label`、
`-scroll`、`-code`、`-diff`）。

## Look 导出（`looks/tool-trace.ts`）

- 类型：`ToneToolTraceStatus`、`ToneToolTraceDiffKind`、
  `ToolTraceLookOptions { open?, style? }`。
- 纯函数：`formatTraceDuration(ms)`（非有限/负 → `0ms`，≥1000 → 一位小数 `s`，
  否则四舍五入 `ms`）；`traceJsonStringify(value, { space?, maxChars? })`。
- `toolTraceLook(options)` 返回：`rootStyle`、`triggerStyle`、
  `triggerHoverStyle`、`triggerFocusVisibleStyle`、`triggerLeftStyle`、
  `triggerIconBoxStyle`、`summaryStyle`、`triggerChevronStyle(open)`、
  `shimmerStyle(fontSize)`、`stepsStyle`、`stepWrapStyle`、`stepButtonStyle`、
  `stepButtonHoverStyle`、`stepButtonFocusVisibleStyle`、
  `stepStaticRowStyle`、`stepLeftStyle`、`statusBoxStyle`、`toolStyle`、
  `stepLabelStyle(status)`、`stepRightStyle`、`durationStyle`、
  `stepChevronStyle(expanded)`、`ioPanelStyle`、`ioBlockStyle`、
  `ioLabelStyle`、`ioPreStyle`、`ioPreInnerStyle`、`ioCodeStyle`；图标着色
  `mutedInk`、`faintInk`、`dangerInk`、`successInk`；`isOpen`。

## 行为与无障碍

- **披露语义**：触发行为 `Button`（`role="button"`，`expanded`），步骤行有 IO
  时也是带 `expanded` 的 `Button`；无 IO 的行是普通 View。触发行与步骤按钮
  均带键盘焦点环与悬停底色。
- **读屏**：根组合名按顺序包含摘要、每个步骤的工具/标签/时长、diff 文本与复制
  按钮；可用 `accessibilityLabel` 覆盖。运行中微光与运行中步骤标签为
  `role="status"` + polite live region，便于播报当前步骤。
- **展开**：触发行开合整块步骤面板；步骤行开合 IO 面板；均使用
  `nsh/base` `Collapsible`（`reveal` 原生布局弹簧，减弱动效时立即切换）。
  展开状态在步骤列表响应式更新时按 `id` 保留。
- **主题**：触发悬停、竖线、状态着色、文本、IO 面板/代码井与 diff 代码块均
  响应式读取主题 token 并跟随深浅色。

## 实测（900pt 桌面、linux、浅色，列宽 860pt）

- 主轨迹：根 860×367 x=20,y=64；触发行 860×29 x=20,y=64（10pt 圆角）；左侧组
  826×21 x=26,y=68；终端图标 13×13 x=26,y=72；标题 `6 steps` 54×21 x=47,
  y=68；箭头 14×14 x=860,y=72。步骤面板 852×334 x=28,y=97（起始边
  `#e8e8ebff`，1pt，仅左边）。首步 `read_file` 835×24 x=45,y=97（行
  835×24，左侧组 765×20 x=49,y=99、状态盒 14×14 x=49,y=102、工具名
  65×20 x=71,y=99、标签 115×20 x=144,y=99、右侧组 54×20 x=822,y=99、时长
  36×20 x=822,y=99、12pt 箭头 12×12 x=864,y=103）。第二步行 835×23
  x=45,y=129（工具名 65×19 x=71,y=131、时长 `1.4s` 29×19 x=829,y=131）。
  error 图标 13×13 x=50,y=165；pending 时钟 12×12 x=46,y=195；cancelled 斜线
  12×12 x=50,y=225（标签 101×20 x=165,y=221）。diff 代码块 835×155 x=45,
  y=276，文本 `apply_patch Copy ## Migrate − Run tone upgrade + Run tone migrate
  Done`。
- 排版：标题 14pt/500、行高 21、`#323236ff`；工具名等宽 13pt/500、行高 19.5、
  `#505056ff`；done/error 标签 13pt/400、行高 19.5、`#323236ff`；pending 与
  cancelled 标签 `#505056ff`；时长 13pt/400、行高 19.5、`#505056ff`。悬停
  触发行底色 `#09090b0a`。
- 运行中轨迹：根 860×80 x=20,y=449；触发行 860×29 y=449，标题隐藏，微光
  文本 216×21 x=47,y=453（`role="status"`，内容 `Searching docs for
  migration`），触发行无障碍名即该标签；lint 步骤 835×20 x=45,y=482（勾选
  13×13 x=46,y=485、时长 `210ms`）；运行步骤 835×19 x=45,y=510（状态盒/
  14pt 旋转环 14×14 x=45,y=512、工具名 79×19 x=67,y=510、微光标签
  201×19 x=154,y=510）。状态切到 done 后触发行摘要变 `2 steps`、旋转环变
  勾选、标签成为普通文本（无 `status` 角色）。
- 默认收起轨迹：根 860×29 x=20,y=547，标题 `Collapsed trace` 116×21 x=47,
  y=551，`expanded: false`，步骤不在树中；展开后根 860×53 y=547，步骤面板
  852×20 x=28,y=580，单步行 835×20 x=45,y=580，时长 `4ms`。
- 中文轨迹：根 860×57 x=20,y=594；标题 `1 个步骤` 39×21 x=47,y=598；根标签
  `工具调用`；展开步骤后 IO 标签为 `输入` / `输出`，输入 JSON
  `{\n  "path": "docs/release.md"\n}`，输出 `ok`；步骤按钮无障碍名
  `read_file 读取发布说明 12ms`。
- 展开 `read_file`：IO 面板 835×190 x=45,y=127（底 `#fafafaff`、边
  `#09090b0e`、10pt 圆角）；输入块 817×92 x=54,y=136（标签 817×18 y=136，
  12pt/500 行高 18 `#505056ff`；滚动井 817×70 x=54,y=158；代码 801×54
  x=62,y=166，等宽 12pt/400 行高 18 `#323236ff`）；输出块 817×74 x=54,
  y=234（代码 801×36 x=62,y=264）。输入 JSON
  `{\n  "path": "docs/handbook.md"\n}`，输出原文 `# Tone UI\nMigration
  guide`。再次点击后 IO 离开树，步骤回到 835×24。
- 展开 `sql.query`：IO 面板 835×200 x=45,y=158；输出块 817×182 x=54,y=167；
  滚动井 817×160 x=54,y=189（截断到 160pt）；代码 801×936 x=62,y=197 且
  `clipped: true`；输出文本 757 字符（含 `"workspace": "ws-1"` 与
  `"active": true`）。
- 深色：步骤面板左边 `#262629ff`；IO 面板底 `#121213ff`、边 `#ffffff0f`、
  10pt 圆角；工具名/时长/IO 标签 `#b4b4baff`；IO 代码 `#d4d4d8ff`；done 标签
  `#d4d4d8ff`；pending 标签 `#b4b4baff`；标题 `#d4d4d8ff`；切回浅色恢复
  `#e8e8ebff` / `#fafafaff` / `#09090b0e` / `#323236ff`。

## 与 Tone 的差异

- **动效**：Tone 用 Motion 做步骤交错入场（spring + stagger）、状态字形交叉淡入
  与箭头弹簧旋转；NSH 无这些动画，仅保留 110ms 底色/旋转过渡与
  `Collapsible` reveal 的原生布局弹簧（减弱动效时立即切换）。
- **运行微光**：独立 `ToneThinkingShimmer` 原子（`thinking-shimmer`）现已
  提供相同的脉动 muted 文案与可选时长；本组件在标签槽内保留本地
  `Text` + `animate-pulse`（1↔0.5，减弱动效时关闭）+ `role="status"` 微光
  以保持自身布局与测试 id，替代 Tone 的渐变文字扫光（NSH 支持静态
  `background-clip: text`，但不支持渐变背景位置动画）；文字颜色取
  `tone-muted`。
- **取消字形**：内置 Lucide 子集无 `slash`，`cancelled` 状态用 Canvas Path2D
  绘制 12pt 斜线（1.5 绝对描边）。
- **Spinner**：Tone `ToneSpinner size="xs"`（14pt）对应本库 `ToneSpinner
  size="sm"`（同为 14pt）。
- **勾选图标**：Tone 的 `ToneIconCheck active` 简化为 13pt `check` 图标
  `tone-success-ink` 着色。
- **IO 代码井溢流**：Tone `<pre>` 横向滚动不换行；NSH 单层纵向 `Scroll`
  （maxHeight 160）内 Text 默认换行，长行不在横轴滚动。
- **触发箭头悬停**：Tone 中触发行悬停时箭头从 muted 变 ink；NSH 保持
  muted。
- **间距**：步骤包裹列不使用 gap，改为 IO 面板与 diff 的显式 6pt 上外边距，
  避免关闭的 Collapsible 引入间隙。
- **容器与属性**：Tone 仅接受 `steps/title/defaultOpen/locale/className`；
  NSH 新增 `accessibilityLabel`、`class`、`style`、`testID`，不透传 HTML
  rest/`ref`/`data-*`，无 `key` 属性。
