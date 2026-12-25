---
title: Approval Card 操作审批卡
description: ToneApprovalCard — Tone UI 的代理操作审批卡（bucket B：View/Text + Button + Collapsible + Checkbox + Input）：20pt 内边距 raised 卡片、风险等级驱动的边/环/混色底（medium 强边、high danger 边、critical danger 边 + 1pt danger-border 环 + 45% danger-soft 混色底）、盾牌图标 + 15/600 标题 + 风险/已批准/已拒绝徽章、等宽 scope 行、分隔 subtle 参数表（待审批可编辑参数为 sm 等宽右对齐输入）、会话内始终允许复选框、必填暂缓原因面板（校验 alert）与暂缓/允许执行操作行（critical 为 destructive 审批钮），返回 pending 重置内部状态，中英文案与深色 token。
order: 92
group: core
---

# Approval Card 操作审批卡

`ToneApprovalCard` 是 Tone 的代理操作审批卡，在 NSH 上由 **View/Text +
Button + `nsh/base` Collapsible + ToneCheckbox + ToneInput + ToneBadge +
ToneIcon** 组成。根为 `cardStyle(...)` 的 raised 卡片表面：`tone-bg-card`
底、1pt 边、16pt continuous 圆角、`shadowCard`、20pt 内边距；边/底/阴影过渡
160ms（`tone-dur-control`）。

**风险等级**（`riskLevel`；仅 `pending` 时改变边）：

| `riskLevel` | 卡片边 / 底 / 环 | 徽章 | 头部盾牌着色 | 徽章图标 |
|---|---|---|---|---|
| 未设 / `low` | 默认卡片边（`tone-border`） | neutral「低风险 / Low risk」 | secondary | low：`shield-check` |
| `medium` | 边 `tone-border-strong` | warning「中风险 / Medium risk」 | `tone-warning` | 无 |
| `high` | 边 `tone-danger-border` | danger「高风险 / High risk」 | `tone-danger` | 无 |
| `critical` | 边 `tone-danger`、额外 1pt `tone-danger-border` 环（box-shadow 叠加在 `shadowCard` 后）、底 `tone-danger-soft` 45% 与 `tone-bg-card` 55% 混色 | danger「高危操作 / Critical」 | `tone-danger` | `triangle-alert` |

头部盾牌为 16pt：high/critical（alert）用 `triangle-alert`，其余用
`shield-check`；`status === "rejected"` 时着色为 muted，approved 时仍按风险
着色。`status !== "pending"` 时边恢复默认卡片边。

**头部**（换行行 space-between gap 8）：左侧组（grow/shrink、minWidth 0、gap 8）
为 16×16 图标 + 15pt/600 ink 单行截断 `title`；右侧组（不收缩、gap 10）为可选
风险徽章与可选状态徽章：approved → success「已批准 / Approved」（`check`），
rejected → neutral「已拒绝 / Declined」（`circle-x`）。

**Scope**（`scope` 非空）：`marginTop: 12`、纵列 gap 4；每行等宽
13pt/400 secondary、行高 19.5、单行截断，内容前缀 `· `。

**参数表**（`parameters` 非空）：`marginTop: 12`、10pt 圆角、`tone-bg-subtle`
底、裁切；行间 1pt `tone-border-subtle` 上分隔线（首行无）。每行换行行
space-between gap 8、12/8pt 内边距（横向/纵向）：左侧可换行键值组 gap 6 为
等宽 13pt/500 secondary `key` 与可选 13pt/400 muted `description`；右侧在
`editable && status === "pending" && onParameterChange` 时为 `ToneInput` sm
（等宽、右对齐；最小宽 140、增长、≥640pt 时最大宽 240，窄屏换行后占满行宽），
否则为等宽 13pt/500 ink 等宽数字单行截断 `value`。行结构（key/description/
editable）与取值解耦：父组件按新数组回写值时只更新输入 `value` 绑定，不重建
行，因此连续输入保持焦点。

**会话复选框**：`status === "pending"` 且 `allowSessionToggle` 或提供
`onApproveAlways` 时显示，包装 `paddingTop: 14`；`ToneCheckbox` 标签为
`alwaysApproveLabel`，默认「本次会话内始终允许同类操作 / Always allow for
this session」。勾选后点击允许执行会调用 `onApproveAlways`（未提供时回退
`onApprove`），否则调用 `onApprove`。

**暂缓原因面板**：`status === "pending" && rejecting && requireRejectReason`
时显示，包装 `paddingTop: 12`；内层 10pt 圆角 `tone-bg-subtle` 行、10pt 内边距、
gap 8：窗口 <640pt 为纵列，≥640pt 为行居中。包含 `ToneInput` sm（无障碍标签
「暂缓或拒绝原因 / Reason for declining」，占位 `rejectReasonPlaceholder ??`
本地化默认，`invalid` 反映校验错误；**Enter 提交**经 `onSubmit` 且 IME 组合
期间不触发）与右对齐按钮组（取消 ghost sm、确认暂缓 destructive sm，后者在
原因为空白时禁用）。必填且空白时在下方 6pt 显示 13pt `tone-danger-ink`
`role="alert"` 文案「请填写暂缓原因后再提交 / Please enter a reason before
declining.」。提交时裁剪原因并调用 `onReject(trimmed || undefined)`，清空并
关闭面板；取消清空并关闭。

**操作行**：`status === "pending" && !rejecting` 时显示，`paddingTop: 14`、
换行行、尾部对齐、gap 8：暂缓 secondary sm（`rejectLabel ??` 暂缓 / Decline；
`requireRejectReason` 为真时打开拒绝面板，否则直接 `onReject()`）；允许执行
primary sm（`riskLevel === "critical"` 时 destructive）带 `check` 图标、标签
`approveLabel ??` 允许执行 / Approve。

**状态重置**：`status` 由非 `pending` 回到 `pending` 时重置会话复选框、
rejecting、拒绝原因与校验错误（`effect` 监听）。三个区域（会话/拒绝/操作）由
`Collapsible reveal` 包裹。

```tsx
import { ToneApprovalCard } from "nsh-tone";

function Approval() {
  return (
    <ToneApprovalCard
      title="Run shell command"
      riskLevel="high"
      scope={["shell.exec", "workspace: acme-prod"]}
      parameters={[{ key: "command", value: "tone migrate --apply", editable: true, description: "Migration command" }]}
      onParameterChange={(key, value) => console.log(key, value)}
      allowSessionToggle
      requireRejectReason
      onApprove={() => console.log("approved")}
      onApproveAlways={() => console.log("always")}
      onReject={(reason) => console.log("declined", reason)}
    />
  );
}
```

## 类型

```ts
export type ToneApprovalRiskLevel = "low" | "medium" | "high" | "critical";
export type ToneApprovalStatus = "pending" | "approved" | "rejected";

export interface ToneApprovalParameter {
  key: string;
  value: string;
  editable?: boolean;
  description?: string;
}
```

## API — ToneApprovalCard

`ToneApprovalCard`（默认导出；别名 `ApprovalCard`、`ApprovalCardProps`、
`ApprovalParameter`、`ApprovalRiskLevel`、`ApprovalStatus`）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string` | 必填 | 操作标题（15pt/600，单行截断） |
| `scope` | `ReadonlyArray<string>` | `[]` | scope 行（等宽 13pt secondary） |
| `riskLevel` | `ToneApprovalRiskLevel` | — | 风险等级驱动边/环/混色底/徽章/图标与审批钮变体 |
| `parameters` | `ReadonlyArray<ToneApprovalParameter>` | `[]` | 参数行（key/value/editable/description） |
| `onParameterChange` | `(key: string, value: string) => void` | — | 待审批可编辑参数输入回调 |
| `status` | `ToneApprovalStatus` | `"pending"` | 生命周期；回到 pending 重置内部状态 |
| `onApprove` | `() => void` | — | 允许执行 |
| `onApproveAlways` | `() => void` | — | 勾选会话复选框时允许执行（同时使复选框显示） |
| `onReject` | `(reason?: string) => void` | — | 暂缓；要求原因时收到裁剪后的原因 |
| `allowSessionToggle` | `boolean` | `false` | 无 `onApproveAlways` 也显示会话复选框 |
| `alwaysApproveLabel` | `string` | 本地化 | 会话复选框标签覆盖 |
| `requireRejectReason` | `boolean` | `false` | 暂缓先打开必填原因面板 |
| `rejectReasonPlaceholder` | `string` | 本地化 | 原因输入占位覆盖 |
| `approveLabel` / `rejectLabel` | `string` | 允许执行 / 暂缓 | 操作按钮标签覆盖 |
| `locale` | `string` | NSH `locale()` | `zh*` 前缀 → 中文文案 |
| `accessibilityLabel` | `string \| null` | — | 根无障碍标签覆盖（NSH 新增） |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到卡片表面样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

测试 id 后缀：`-body`、`-header`（`-header-left`、`-icon`、`-title`、
`-header-right`、`-risk`、`-status`）、`-scope`（行 `-scope-${index}`）、
`-params`（行 `-param-${key}`：`-left`、`-key`、`-description`、`-input` 或
`-value`）、`-session`（`-session-checkbox`）、`-reject`（`-reject-row`、
`-reject-input`、`-reject-buttons`、`-reject-cancel`、`-reject-confirm`、
`-reject-error`）、`-actions`（`-decline`、`-approve`）。

## Look 导出（`looks/approval-card.ts`）

- 类型：`ToneApprovalRiskLevel`、`ToneApprovalStatus`、
  `ApprovalCardLookOptions { riskLevel?, status?, style? }`。
- 纯函数：`approvalRiskBadgeTone(level?)`（low/未设 → neutral、medium →
  warning、high/critical → danger）；`approvalRiskIsAlert(level?)`（high/
  critical）；`approvalRiskBorder(level?, status?)`（pending 时 medium →
  `tone-border-strong`、high → `tone-danger-border`、critical →
  `tone-danger`，其余 `null`）；`approvalRiskIconColor(level?, status?)`
  （rejected → muted；否则 medium warning、high/critical danger、其余
  secondary）。
- `approvalCardLook(options)` 返回：`cardStyle`（边/环/混色底 + 160ms 过渡 +
  合并 style）、`criticalBg`、`bodyStyle`、`headerStyle`、`headerLeftStyle`、
  `iconBoxStyle`、`titleStyle`、`headerRightStyle`、`headerIconTint`、
  `headerIcon`（`"shield-check" | "triangle-alert"`）、`riskBadgeTone`、
  `scopeStyle`、`scopeLineStyle`、`paramsStyle`、`paramRowStyle(first)`、
  `paramLeftStyle`、`paramKeyStyle`、`paramDescriptionStyle`、
  `paramValueStyle`、`paramInputWrapStyle`、`paramInputStyle`、
  `sessionWrapStyle`、`rejectWrapStyle`、`rejectRowStyle`、
  `rejectInputWrapStyle`、`rejectButtonsStyle`、`rejectErrorStyle`、
  `actionsRowStyle`。

## 行为与无障碍

- **状态**：父组件控制 `status`；approved/rejected 时不覆盖风险边、隐藏会话/
  拒绝/操作行并显示状态徽章；回到 pending 时通过 `effect` 重置会话勾选与拒绝
  面板状态。
- **参数输入**：`editable` 且 pending 且有 `onParameterChange` 时渲染受控 sm
  输入；行结果仅在 key/description/editable 结构变化时重建，取值通过响应式
  绑定读取当前 `parameters`，因此逐键回写新数组不会丢失焦点（已实测一次输入
  ` abc def` 完整保留）。
- **拒绝校验**：空白提交（Enter 或回车触发 `onSubmit`）不会调用 `onReject`，
  改为显示 `role="alert"` 错误文案；输入非空后立即清除；确认按钮在空白时
  禁用。
- **主题**：卡片边/环/混色底、徽章、图标着色、文本、参数表、复选框、输入、
  拒绝面板与按钮均响应式读取主题 token 并跟随深浅色。

## 实测（900pt 桌面、linux、浅色，列宽 860pt；窄屏 390pt）

- 主卡（high，pending）：根 860×316 x=20,y=62；底 `#ffffffff`、1pt 边
  `#f4d1d2ff`、16pt 圆角、双层阴影；主体 818×274 x=41,y=83；头部 818×23
  x=41,y=83；左侧组 732×23 x=41,y=83；图标 16×16 x=41,y=86；标题 141×23
  x=65,y=83；右侧组 78×22 x=781,y=83；风险徽章 78×22 x=781,y=83（底
  `#bf23281f`、边 `#f4d1d2ff`、胶囊 9999），无状态徽章。Scope 818×66
  x=41,y=118（三行 y=118/141/165，高 19/20/19）。参数表 818×85 x=41,y=196；
  command 行 818×48 y=196（左组 546×20 x=53,y=210、key 51×20 x=53,y=210、描述
  122×20 x=110,y=210、可编辑输入 240×32 x=607,y=204）；timeout 行 818×37
  y=244（key 51×20 x=53,y=253、描述 72×20 x=110,y=253、值 22×20 x=825,
  y=253）。会话包装 818×34 x=41,y=281（复选框 818×20 x=41,y=295）；操作行
  818×42 x=41,y=315；暂缓 77×28 x=677,y=329；允许执行 97×28 x=762,y=329。
- 排版：标题 15pt/600、行高 22.5、`#09090bff`；scope 等宽 13pt/400、行高
  19.5、`#323236ff`；参数 key 等宽 13pt/500、行高 19.5、`#323236ff`；描述
  13pt/400、行高 19.5、`#505056ff`；值等宽 13pt/500、行高 19.5、`#09090bff`。
- 低风险：根 860×161 x=20,y=392（边 `#e8e8ebff`）；图标 16×16 x=41,y=416；
  标题 157×22 x=65,y=413；徽章 89×22 x=770,y=413（`Low risk`）；操作行
  818×42 x=41,y=490（暂缓 77×28 x=677,y=504；允许执行 97×28 x=762,y=504）。
- 中风险：根 860×209 x=20,y=567（边 `#d4d4d8ff`）；图标 16×16 x=41,y=591；
  徽章 91×22 x=768,y=588（`Medium risk`）；replicas 行 818×35 x=41,y=678
  （key 58×19 x=53,y=686、描述 108×19 x=117,y=686、值 8×19 x=839,y=686）。
- 高危：根 860×209 x=20,y=790（底 `#fef9f9ff`、边 `#ce2d32ff`、第三层阴影
  spread 1 `#f4d1d2ff`）；图标 16×16 x=41,y=814；徽章 89×22 x=770,y=811
  （`Critical`）；confirm 行 818×35 x=41,y=901；暂缓 77×28 x=677,y=950；
  允许执行 97×28 x=762,y=950（destructive 底 `#ce2d32ff`、6pt 圆角）。
- 无风险：根 860×107 x=20,y=1013（默认边 `#e8e8ebff`）；图标 16×16
  x=41,y=1037；标题 141×23 x=65,y=1034；操作行 818×42 x=41,y=1057；无风险/
  状态徽章。
- 已批准：根 860×167 x=20,y=1134（边恢复 `#e8e8ebff`）；图标 16×16 x=41,
  y=1158；状态徽章 89×22 x=770,y=1155（底 `#156f571f`、边 `#cde8dbff`，
  名称 `Approved`）；操作/会话行隐藏；grace 行 818×36 x=41,y=1244 变为静态
  文本 `10s`。已拒绝：根 860×119 x=20,y=1315；图标 x=41,y=1339；状态徽章
  89×22 x=770,y=1336（`Declined`）。
- 中文：根 860×186 x=20,y=1448；标题「执行终端命令」50×23 x=65,y=1469；风险
  徽章 38×22 x=821,y=1469（`高风险`）；操作行 818×42 x=41,y=1571；暂缓
  41×28 x=735,y=1585（标签 `暂缓`）；允许执行 75×28 x=784,y=1585（标签
  `允许执行`）。
- 交互：参数输入连续输入 ` abc def` 后日志为
  `cmd tone migrate --apply abc def`（焦点保持）；勾选会话复选框再允许执行 →
  `always 1`，取消勾选再允许执行 → `approved 1`。暂缓打开面板：面板 818×64
  x=41,y=315；行 818×52 x=41,y=327；输入 638×32 x=51,y=337；按钮组 152×28
  x=697,y=339（取消 69×28 x=697；确认 77×28 x=772 禁用）；操作行隐藏。
  空白提交 → `role="alert"` 文案 818×19 x=41,y=385，确认仍禁用，不触发
  `onReject`；输入 `Too risky after 18:00` 后确认可用并清除错误，提交记录
  `rejected 1 · last Too risky after 18:00` 且操作行恢复。重新打开为空态，
  取消不计数。切 approved 后边恢复默认、徽章 `Approved`、操作/会话隐藏；切
  rejected → `Declined`；切回 pending 后边恢复 `#f4d1d2ff`、操作/会话恢复、
  会话复选框回到 `false`、拒绝面板隐藏。高危卡允许执行计入 `approved`。
  中文拒绝面板：输入标签「暂缓或拒绝原因」、取消/确认暂缓、空提交错误「请填写
  暂缓原因后再提交」、输入「稍后」确认记录 `rejected 2 · last 稍后`。
- 深色：主卡边 `#e5484d57`；低风险卡边 `#262629ff`；中风险边 `#3f3f44ff`；
  高危底 `#2c1a1c9f`、边 `#cb3c41ff`、第二层阴影 spread 1
  `#e5484d57`；已批准边 `#262629ff`；标题 `#fafafaff`；scope `#d4d4d8ff`；
  参数值 `#fafafaff`。切回浅色恢复 `#f4d1d2ff` / `#fef9f9ff` / `#09090bff`。
- 窄屏（390pt，高危含长标题与长 scope）：根 358×373 x=16,y=16（底
  `#fef9f9ff`、边 `#ce2d32ff`、三层阴影）；头部 316×53 x=37,y=37（左侧组
  316×23，图标 16×16 x=37,y=40，标题 292×23 x=61,y=37 单行截断；右侧组换到
  第二行 89×22 x=37,y=68）；scope 316×66 x=37,y=102（行 y=102/125/149，高
  19/20/19，单行截断）；参数表 316×112 x=37,y=180（command 行 316×76 y=180：
  左组 292×20 x=49,y=188、key 51×20 x=49,y=188、描述 122×20 x=106,y=188、
  输入换行到下方 292×32 x=49,y=216；timeout 行 316×36 y=256：左组 262×19
  x=49,y=265、值 22×19 x=319,y=265）；会话 316×34 x=37,y=292（复选框
  316×20 x=37,y=306）；操作行 316×42 x=37,y=326（暂缓 77×28 x=171,y=340；
  允许执行 97×28 x=256,y=340）。暂缓后根 358×431；拒绝面板 316×100 x=37,
  y=326（行 316×88 x=37,y=338；输入 296×32 x=47,y=348；按钮组 296×28
  x=47,y=388，取消 69×28 x=191，确认 77×28 x=266）；空提交错误 316×20
  x=37,y=432（`role="alert"`）。

## 与 Tone 的差异

- **图标**：内置 Lucide 子集无 `shield-alert`，头部 alert 盾牌与 critical
  徽章图标改用 `triangle-alert`（16pt / 徽章 14pt）；徽章图标经
  `ToneBadge icon` 渲染，尺寸为库内 md 14pt（Tone 内联 13pt）；`check`/
  `circle-x` 对应 Tone 的 Check/XCircle。
- **卡片表面**：以 `cardStyle(...)` + View 构建同等 raised 卡片（`tone-bg-card`、
  1pt 边、16pt continuous 圆角、`shadowCard`、20pt 内边距），不经过
  `ToneCard`；critical 的 CSS `color-mix(in srgb, danger-soft 45%, bg-card
  55%)` 在 look 内按 sRGB 预乘混合计算为 `rgba(...)`（深色 NSH 归一化为
  `#2c1a1c9f`），`ring-1` 作为 `shadowCard` 后的额外 1pt box-shadow 层。
- **拒绝输入**：使用 `ToneInput`，Enter 通过 IME 安全的 `onSubmit` 提交；
  `ToneInput` 不暴露按键事件与 ref，因此不支持 Escape 取消、不会在打开面板
  或校验失败时自动聚焦/回焦；校验错误以独立 `role="alert"` 文本呈现。
- **动效**：无状态徽章切换动画与会话/拒绝/操作面板的 Motion 进出场；面板用
  `Collapsible reveal` 原生布局弹簧（减弱动效时立即切换）。
- **参数行输入**：`wrapperClassName` 改为 `wrapperStyle`；输入等宽与右对齐用
  `style`（`fontFamily` + `textAlign: "right"`）；≥640pt 最大宽 240pt，窄屏
  换行占满行宽；行结构通过信号解耦，仅 key/description/editable 结构变化时
  重建行。
- **容器与属性**：Tone 仅接受既有 props 与 `className`；NSH 新增
  `accessibilityLabel`、`class`、`style`、`testID`，不透传 HTML
  rest/`ref`/`data-*`，无 `key` 属性；导出别名 `ApprovalCard` 等。
