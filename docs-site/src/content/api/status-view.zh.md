---
title: Status View 状态页
description: ToneStatusView — Tone UI 的无边框状态/空状态面板（bucket B：View/Text + Button）：6 种预设（empty/404/403/500/offline/rate-limited），96×64 Canvas 主题 token 线稿插画、compact 36×36 图标模式、中英预设文案、等宽代码、15pt/600 标题、14pt/400 弱化描述、可复制 Trace ID 胶囊（剪贴板 + 1.5s 勾选）、次/主操作按钮、alert/region/status 角色、深色 token 与窄屏折行。
order: 84
group: core
---

# Status View 状态页

`ToneStatusView` 是 Tone 的无边框状态/空状态面板（`.tone-status-view` /
`.tone-empty-well` 卡片），在 NSH 上以 **View/Text + Canvas + ToneButton**
实现。根为通栏居中纵向列，`tone-bg-subtle` 纸面、16pt continuous 圆角
（`radii.lg`）、无边框，内边距左右 24 / 上下 40（`compact` 时 16/24）。子元素
之间不设 gap，各自带 Tone 的外边距。

**插画**：默认渲染 NSH `Canvas` 上的 96×64 建筑线稿（下方 12pt），按预设选择：
`empty` → 叠放卡片、`404` → 叠放纸张 + 问号、`403` → 带锁与危险点的卡片、
`500` → 断开的连接 + 危险叉、`offline` → 带斜线的信号 + 警告点、
`rate-limited` → 虚线框 + 警告时钟。所有描边/填充在绘制时读取主题 token，
浅/深色与主题切换会自动重绘。`illustration` 可指定其它变体（如 404 用
`illustration="offline"`）；`illustration={false}` 或 `compact` 则改为 36×36
居中盒（下方 10pt）中的 22pt 弱化色图标：`empty` → `file-text`、`404` →
`search`、`403` → `lock`、`500` → `triangle-alert`、`offline` → `plug`、
`rate-limited` → `clock`（取自内置 Lucide 子集；Tone 原为
`Inbox`/`FileQuestion`/`ShieldAlert`/`AlertTriangle`/`WifiOff`/`Clock`）。

**代码、标题与描述**：

- **代码**：等宽 13pt/500 弱化色（`tone-ink-muted`）、表格数字、下方 4pt。
  默认：`404`、`403`、`500`、`OFFLINE`、`429`；`empty` 未传 `code` 时省略；
  `code=""` 隐藏。
- **标题**：15pt/600（`text-base`）、行高 `1.5 × base`（默认 22.5）、标题字距
  `−0.015em`（默认 −0.225）、ink 色。
- **描述**：14pt/400 弱化色（`tone-ink-muted`）、行高 `caption × leadingBody`
  （默认 22.68，对应 Tone `leading-relaxed`）、上边距 6pt、居中、`maxWidth: 384`
  且 `width: "100%"`，窄屏时收缩到面板内容宽度；`description=""` 隐藏。

**预设文案**（`locale` 默认取 NSH `locale()`，`zh*` → 中文）：

| `status` | 代码 | 插画 | 英文标题 / 描述 | 中文标题 / 描述 | 紧凑图标 |
|---|---|---|---|---|---|
| `empty` | — | `empty` | No records yet · Create your first item or adjust filters to see results. | 暂无记录 · 创建第一条条目或调整筛选条件以查看内容。 | `file-text` |
| `404` | `404` | `not-found` | Resource not found · Verify the path or return to your workspace overview. | 页面不存在或已被移除 · 请核对访问路径，或返回工作区首页继续。 | `search` |
| `403` | `403` | `forbidden` | Access restricted · Your role does not include access to this resource. | 无权访问该资源 · 当前账号缺少所需工作区权限，请联系管理员授权。 | `lock` |
| `500` | `500` | `error` | Internal service error · Something went wrong on our side. Retry or share the Trace ID. | 服务响应异常 · 请求未能正常完成，可携带 Trace ID 重试或排查日志。 | `triangle-alert` |
| `offline` | `OFFLINE` | `offline` | You are offline · Check your connection. Local edits will sync once back online. | 网络连接已断开 · 检查本地网络或代理配置，连接恢复后将自动同步。 | `plug` |
| `rate-limited` | `429` | `rate-limited` | Rate limit exceeded · Wait a moment before retrying or review your workspace quota. | 请求频率已达上限 · 请稍候数秒后重试，或升级工作区并发配额。 | `clock` |

**Trace ID**：传入 `traceId` 时，下方 12pt 渲染 secondary `ToneButton`
`size="xs"`，位于上限 `min(100%, 320px)` 的槽内（宽屏最多 320pt、居中）。内容
为 6pt 间距行：弱化等宽 12pt 的 `trace:`、ink 等宽 12pt/500 表格数字的值（单行
省略号截断）、12pt `copy` 图标（弱化）；`Clipboard.writeText` 成功后图标切换为
`check`（ink）并保持 1500ms，读屏名从 `Copy trace ID: <id>` 变为
`Trace ID copied: <id>`（中文 `复制 Trace ID：<id>` → `已复制 Trace ID：<id>`），
与计时器一起复位。再次按压会重置 1.5s 窗口；写入失败保持原状；卸载时清理计时器。

**操作区**：存在 `primaryAction` 或 `secondaryAction` 时，渲染上边距 16pt、
可换行、居中的 gap 8 行；先渲染次操作（`ToneButton` secondary `sm`），后渲染主
操作（`ToneButton` primary `sm`）。`primaryAction.icon` 可为内置 Lucide 名（以
14pt 主色 on 色图标渲染在标签前）或 JSX；无图标时直接使用 `label`。操作描述符
为 `{ label, onClick, icon? }`（与 Tone 同形）。

**角色与无障碍**：默认角色：`500`、`403`、`offline`、`rate-limited` → `alert`；
`404` → `region`（默认用标题作为 `accessibilityLabel`，可覆盖）；`empty` →
`status`。可用 `role="alert" | "region" | "status" | "none"` 覆盖。插画与紧凑
图标盒对读屏隐藏；未显式指定 `accessibilityLabel` 时，可读名由可见的
代码/标题/描述/trace/操作拼合。

```tsx
import { ToneStatusView } from "nsh-tone";

function ErrorPage() {
  return (
    <ToneStatusView
      status="500"
      traceId="req_94f2a8c"
      primaryAction={{ label: "Retry", icon: "refresh-cw", onClick: () => location.reload() }}
      secondaryAction={{ label: "Back home", onClick: () => navigate("/") }}
    />
  );
}
```

## 类型

```ts
export type ToneStatusKind = "empty" | "404" | "403" | "500" | "offline" | "rate-limited";
export type ToneStatusRole = "alert" | "region" | "status" | "none";
export type ToneStatusIllustration =
  | "empty"
  | "not-found"
  | "forbidden"
  | "error"
  | "offline"
  | "rate-limited";

export interface ToneStatusAction {
  label: string;
  onClick: () => void;
  icon?: ToneIconName | JSX.Element;
}
```

## API — ToneStatusView

`ToneStatusView`（别名 `StatusView`、`StatusViewProps`、`StatusKind`、
`ToneStatusKind`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `status` | `ToneStatusKind` | 必填 | 预设异常/空状态类型 |
| `title` | `string` | 预设 | 覆盖本地化预设标题 |
| `description` | `string` | 预设 | 覆盖描述；`""` 隐藏 |
| `code` | `string` | 预设 | 覆盖代码徽标（empty 默认省略）；`""` 隐藏 |
| `traceId` | `string` | — | 渲染可复制的等宽 trace 胶囊 |
| `illustration` | `ToneStatusIllustration \| false` | 预设（compact 时为 null） | 覆盖插画，或 `false` 用紧凑图标 |
| `primaryAction` | `ToneStatusAction` | — | 主操作（填充按钮，在次操作之后） |
| `secondaryAction` | `ToneStatusAction` | — | 次操作（凸起按钮，忽略 `icon`） |
| `compact` | `boolean` | `false` | 16/24 内边距并用图标盒替代插画 |
| `role` | `ToneStatusRole` | 按 status | 覆盖可访问性角色 |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 预设文案与 trace 读屏名语言（`zh*`） |
| `accessibilityLabel` | `string \| null` | region 时为标题 | 可读名覆盖 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根面板样式 |
| `class` / `className` | `string` | — | 根附加类名 |
| `testID` | `string` | — | 根为 `testID`；插画 `-illustration`（`-illustration-wrap`）、紧凑图标 `-icon`、代码 `-code`、标题 `-title`、描述 `-description`、trace 槽 `-trace-wrap`、按钮 `-trace`（`-trace-label`、`-trace-value`、`-trace-icon`）、操作区 `-actions`、`-primary`、`-secondary` |

## Look 导出（`looks/status-view.ts`、`looks/status-illustration.ts`）

- `StatusViewLookOptions { compact?, style? }`；`statusViewLook(options)` 返回：
  `compact`；`rootStyle`（宽 100%、居中列、16/24 或 24/40 内边距、无边框、
  `radii.lg` continuous 圆角、`tone-bg-subtle`、合并 `style`）；
  `illustrationWrapStyle`（下 12pt、居中）；`illustrationStyle`（96×64）；
  `iconWrapStyle`（36×36 居中、下 10pt）；`iconSize`（22）；`iconTint`
  （`tone-ink-secondary`）；`codeStyle`（等宽 13/500、行高 19.5、表格数字、
  弱化色、下 4pt）；`titleStyle`（15/600、行高 22.5、字距 −0.225、ink、居中）；
  `descriptionStyle`（14/400、行高 `caption×leadingBody`、弱化色、上 6pt、
  `maxWidth: 384`、宽 100%、居中）；`traceWrapStyle`（上 12pt、宽 100%、上限
  320、居中）；`traceButtonStyle`（`maxWidth: 100%`）；`traceRowStyle`（行、
  gap 6、可收缩、`minWidth: 0`）；`traceLabelStyle`（等宽 12、弱化色）；
  `traceValueStyle`（等宽 12/500、表格数字、ink、单行省略、可收缩）；
  `traceIconSize`（12）；`traceIconTint(copied)`（弱化 / ink）；
  `actionsStyle`（可换行居中行、上 16pt、gap 8）；`primaryRowStyle`、
  `primaryGlyphSize`（14）、`primaryGlyphTint`、`primaryLabelStyle`（sm primary
  按钮标签样式）。
- `looks/status-illustration.ts`（内部，不重导出）：`drawStatusIllustration(cx,
  variant)` 在 96×64 坐标系用 `Path2D` 与主题 token 绘制六幅线稿；导出
  `StatusIllustrationVariant` 与 96×64 尺寸常量。

## 行为与无障碍

- **主题响应绘制**：`Canvas` 的 `draw` 内读取 `toneColor(...)`，主题切换时状态
  插画与所有 Canvas 图标自动重绘。
- **Trace 复制**：使用 `Clipboard.writeText`；解析为 `"failed"` 或 reject 时
  胶囊保持原状；再次按压重置计时器；卸载时 `cleanup` 清理。
- **隐藏块**：`description=""` 移除描述；`code=""` 或 `status="empty"` 未传
  `code` 移除代码徽标；面板高度随之重排。
- **角色**：`500`/`403`/`offline`/`rate-limited` → `alert`；`404` → 以标题命名
  的 `region`；`empty` → `status`；`role="none"` 无 role；显式
  `accessibilityLabel` 优先。
- **窄屏**：358pt 面板保持左右 24pt 内边距（内容 310pt），描述占满内容宽度
  （384pt 上限仅在宽卡片生效），trace 胶囊填满 310pt 槽并以省略号截断值。
- **操作换行**：两按钮超宽时操作行居中并换行（`flexWrap: "wrap"`、gap 8）。
- **键盘与焦点**：两个操作按钮与 trace 胶囊都是 `ToneButton`（Tab、
  Enter/Space、焦点环、触控经 ToneButton 补足 44pt hitSlop）。

## 测量（900pt 桌面、平台 linux、浅色；窄屏 390×700）

- 560pt 宽预设面板：`empty` 高 274（无代码）、`404` 297、`403` 298、`500`
  337（trace + Retry）、`offline` 297、`rate-limited` 298；根底 `#fafafaff`、
  圆角 `[16,16,16,16]`、无边框宽度。
- 404 几何：插画 96×64、x=252、y=434；代码 22×19、x=289、y=510；标题
  149×23、x=226、y=533；描述 384×45、x=108、y=562；操作区 161×28、x=220、
  y=623（次操作宽 91，主操作宽 62）。
- 排版：代码等宽 13pt/500、行高 19.5、`#505056ff`；标题 15pt/600、行高 22.5、
  字距 −0.225、`#09090bff`；描述 14pt/400、行高 22.68、`#505056ff`。
- 角色/名称：empty `status` 名 `No records yet Create your first item or
  adjust filters to see results. Retry`；404 `region` 名 `Resource not found`；
  403/500/offline/rate-limited `alert`；名称拼合代码 + 标题 + 描述（+ `trace:
  <id>` + 按钮名）。
- Trace：槽 320×28、x=140；按钮 163×28、标签 40×14、值 73×14、图标 12×12；
  按压写入剪贴板 `req_94f2a8c`，读屏名切到 `Trace ID copied: req_94f2a8c`，
  1.5s 后回到 `Copy trace ID: req_94f2a8c`。中文 `复制 Trace ID：trace_zh_123`
  → `已复制 Trace ID：trace_zh_123`。
- 自定义内容：`sv-custom` 高 314，代码 `HTTP 404`，标题 `Page moved`，region
  名 `Page moved`，带 `refresh-cw` 主操作 82×28；empty 带 `plus` 主操作
  125×28；逐个按压记录 `action <name>`。
- 紧凑/覆盖：`sv-compact` 高 191，36×36 图标盒（无插画）、代码 `403`；
  `illustration={false}` 保持 md 内边距（高 200）并用 36×36 盒；自定义
  `illustration="offline"` 渲染 96×64（高 253）；`description=""` 高 202；
  `code=""` 高 207；empty 显式 `code="CUSTOM"` 43×20；`role="status"` 覆盖
  500；`role="none"` 无 role；`accessibilityLabel="Library empty"` 命名。
- 深色：根底 `#121213ff`、标题 `#fafafaff`、描述与代码 `#b4b4baff`；切回恢复
  `#fafafaff` / `#09090bff` / `#505056ff`。
- 窄屏（390pt）：面板 x=16、宽 358、高 337；插画 x=147、y=56；代码 x=184、
  y=132；标题 182×22、x=104、y=156；描述 310×45、x=40、y=184；trace 槽
  310×28、x=40、y=241，按钮 310×28、标签 40×15、x=53、值 220×15、x=99
  （截断）、图标 12×12、x=325；操作区 238×28、x=76、y=285（次操作 91、主操作
  139）。中文 404 面板 358×315、trace 156×28、x=117；紧凑 offline 面板
  358×191。

## 与 Tone 的差异

- **Canvas 插画**：Tone 用内联 `<svg>` 与 `var(--tone-*)` 填充/描边；NSH Tone 用
  Canvas 2D + `Path2D` 按同一 96×64 几何绘制，并在绘制时读取主题 token
  （无 SVG DOM）。
- **紧凑图标子集**：内置 Lucide 子集没有 `Inbox`、`FileQuestion`、`ShieldAlert`
  与 `WifiOff`；紧凑模式改用 `file-text`、`search`、`lock`、`triangle-alert`、
  `plug` 与 `clock`。
- **排版**：Tone 继承全局行高；NSH Tone 写入实测值（代码 `sm×1.5`、标题
  `base×1.5` 且字距 `−0.015em`、描述 `caption×leadingBody`）。
- **语言判断**：`zh*` 前缀检测，与 NSH Tone 其它组件一致。
- **Trace 状态读屏名**：复制态时读屏名切换为 `Trace ID copied: …` /
  `已复制 Trace ID：…`（Tone 仅保留静态 `title`）。
- **容器与属性**：不支持 HTML 属性透传（无 `...rest`、`ref`、`data-*`），改为
  显式 `accessibilityLabel`、`style`（Live）、`class`/`className`、`testID`
  派生；无内联 `fontFamily`（等宽用 mono 字体栈，无衬线走 NSH）；无 `key`
  prop；`primaryAction.icon` 接受 `ToneIconName | JSX`（名称以 14pt on 色绘制）。
