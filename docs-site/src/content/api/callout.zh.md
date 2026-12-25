---
title: Callout 提示框
description: ToneCallout — Tone UI 知识库提示框（bucket B：View/Text）：6 种语义色调（neutral/info/success/warning/destructive/danger 别名/ai）+ variant 别名、与 Alert 共用的提示纸面（16pt continuous 圆角）、本地化默认标题（Note/Info/Tip/Warning/Critical/AI Note；备注/信息/提示/警告/严重/智能建议）、可选 JSX 标题或 title={null} 无标题行、14pt/600 字距标题 + 14pt/400 正文 + 13pt/500 弱化正体出处、可折叠标题触发钮与旋转箭头（Collapsible reveal、受控/非受控 open）、标题行 action 与 28×28 ghost 关闭钮、alert/status 角色与深色 token。
order: 85
group: core
---

# Callout 提示框

`ToneCallout` 是 Tone 的知识库提示框，复用与 Alert 相同的提示纸面
（`.tone-alert-surface`），在 NSH 上以 **View/Text + `nsh/base` Collapsible +
Button + ToneButton** 实现。根为通栏宽、1pt 边（`tone-border`，destructive 为
`tone-danger-border`）、16pt continuous 圆角（`radii.lg`）、`tone-bg-subtle`
底、左右 14 / 上下 10pt 内边距。色调（`tone`，省略时可用 `variant` 作为别名；
`danger` 解析为 `destructive`）仅在图标色与 destructive 的边/标题色上不同：

| tone | 图标 | 图标色 | 标题色 | 默认标题（en / zh） |
|---|---|---|---|---|
| `neutral` | `info` | `tone-ink-muted` | `tone-ink` | Note / 备注 |
| `info` | `info` | `tone-ink-secondary` | `tone-ink` | Info / 信息 |
| `success` | `circle-check` | `tone-ink-secondary` | `tone-ink` | Tip / 提示 |
| `warning` | `triangle-alert` | `tone-warning` | `tone-ink` | Warning / 警告 |
| `destructive`（`danger`） | `circle-alert` | `tone-danger` | `tone-danger-ink` | Critical / 严重 |
| `ai` | `cpu` | `tone-ink-secondary` | `tone-ink` | AI Note / 智能建议 |

**有标题布局**（默认，或 `title` 非 `null`）：gap 10 的顶部对齐标题行，左侧为
15×15pt 图标（读屏隐藏，所在列下移 2pt），右侧为内容列（`flexGrow/Shrink: 1`、
`minWidth: 0`）。内容列首行为 gap 8 的两端对齐行：

- **标题**：14pt/600、标题字距 `−0.015em`（默认 −0.21）、行高
  `caption × 1.5`（21）、ink 色（destructive 为 danger ink）、在标题槽内
  grow/shrink 占满；字符串套 Tone 样式，JSX 在弹性 wrapper 内原样渲染。
  `title={undefined}` 使用上表本地化标题；`title={null}` 切换为无标题布局。
- **可折叠触发钮**（`collapsible`）：标题变为无边 `nsh/base` Button，占满标题
  槽（flex 1、gap 8、padding 4/2 配 margin −4/−2、`radii.sm` 圆角、焦点环、
  `expanded` 状态、触控下最小高度 44pt），尾部 14pt 弱化 `chevron-down` 在展开
  时以 control 过渡旋转 180°。按压切换展开状态并调用 `onOpenChange(next)`；
  `open` 为受控，`defaultOpen`（默认 `true`）为非受控初始状态。
- **尾部**：`action` 槽后跟 28×28 ghost 关闭钮（`x` 14pt，读屏
  `Dismiss callout` / `关闭标注`），gap 4、不收缩。
- **正文**：位于标题行下方、上内边距 6pt（`pt-1.5`），14pt/400
  `tone-ink-secondary`、行高 `caption × leadingBody`（22.68）。字符串套
  Tone 样式，JSX 原样渲染。可折叠时正文位于 `nsh/base` `Collapsible`
  （`reveal`）中：收起时原生弹簧裁剪高度，收起完成后移除内容，再次展开恢复。
- **出处**（`cite`）：正文下方、上外边距 8pt —— 字符串渲染为 `— {cite}`，
  13pt/500 弱化色正体；JSX 出处以破折号前缀在居中行中渲染。

**无标题布局**（`title={null}`）：单个 gap 10 顶部对齐行，15pt 图标下移
`max(0, (1.375 × caption − 15) / 2)`（2.125pt），正文列占满剩余宽度；存在
`action` 或 `dismissible` 时尾部行跟在行尾。此布局没有折叠触发钮，
`collapsible` 不生效，正文始终渲染。

**关闭**：`dismissible` 时整个卡片包在 `nsh/base` `Collapsible`
（`open={!dismissed}`、`reveal`）中。按压关闭钮标记为已关闭并调用
`onDismiss()`，随后弹簧收起并卸载卡片。`dismissible` 可与 `collapsible` 叠加
（触发钮收起正文；关闭钮收起整张卡片）。

**角色与无障碍**：默认 `destructive`（及 `danger`）为 `alert`，其余色调**不设置
role**（Tone 使用 `note`，NSH 无此角色）。可用 `role="alert" | "status" | "none"`
覆盖；`accessibilityLabel` 覆盖可读名。折叠触发钮为 base Button 并暴露
`expanded`；图标盒对读屏隐藏。

```tsx
import { ToneCallout } from "nsh-tone";

function Docs() {
  return (
    <>
      <ToneCallout tone="info" title="Caching tip" collapsible>
        Pass ETag headers on polling endpoints to avoid transferring unchanged payloads.
      </ToneCallout>
      <ToneCallout tone="neutral" cite="Release Runbook · v2.4">
        Only measurable latency belongs in an SLO.
      </ToneCallout>
    </>
  );
}
```

## 类型

```ts
export type ToneCalloutTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "danger"
  | "ai";

export type ToneCalloutVariant = ToneCalloutTone;
export type ToneCalloutRole = "alert" | "status" | "none";
```

## API — ToneCallout

`ToneCallout`（别名 `Callout`、`CalloutProps`；`ToneCalloutTone` 别名
`CalloutTone`、`ToneCalloutVariant` 别名 `CalloutVariant`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `tone` | `ToneCalloutTone` | `"neutral"` | 语义色调；`danger` 解析为 `destructive` |
| `variant` | `ToneCalloutVariant` | — | `tone` 的别名，仅在省略 `tone` 时生效 |
| `title` | `string \| JSX.Element \| null` | 本地化色调标题 | 标题；`null` 隐藏标题行并使用无标题布局 |
| `icon` | `ToneIconName \| JSX.Element` | 按色调默认 | 前导图标；内置名 15pt 并按色调着色，JSX 原样 |
| `action` | `JSX.Element` | — | 标题行（或无标题行）尾部操作 |
| `cite` | `string \| JSX.Element` | — | 正文下方出处标注，渲染为 `— cite` |
| `children` | `string \| JSX.Element` | — | 正文；字符串套 14pt/400 secondary 样式，JSX 原样 |
| `collapsible` | `boolean` | `false` | 有标题布局下标题作为正文折叠触发钮 |
| `open` | `boolean` | — | 折叠模式下的受控展开状态 |
| `defaultOpen` | `boolean` | `true` | 非受控初始展开状态 |
| `onOpenChange` | `(open: boolean) => void` | — | 触发钮请求切换，参数为 next |
| `dismissible` | `boolean` | `false` | 显示 ghost 关闭钮并收起整张卡片 |
| `onDismiss` | `() => void` | — | 关闭钮按压（随后卡片收起） |
| `role` | `ToneCalloutRole` | destructive 为 alert | 覆盖可访问性角色 |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 标题与 `Dismiss callout` 文案语言（`zh*`） |
| `accessibilityLabel` | `string \| null` | — | 可读名覆盖 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到纸面样式 |
| `class` / `className` | `string` | — | 纸面附加类名 |
| `testID` | `string` | — | 根为 `testID`；图标 `-icon`、标题 `-title`、触发钮 `-trigger`（`-chevron`）、尾部 `-trailing`、关闭钮 `-dismiss`、正文包裹 `-body-wrap`、正文 `-body`、出处 `-cite` |

## Look 导出（`looks/callout.ts`）

- `ToneCalloutTone`、`ResolvedCalloutTone`（排除 `danger`）、`ToneCalloutVariant`、`CalloutLookOptions { tone?, style? }`（均 Live）
- `calloutLook(options)` 返回：`tone`（解析后）；`surfaceStyle`（宽 100%、
  纵向、1pt 语义边、`radii.lg` continuous 圆角、subtle 底、14/10pt 内边距、
  合并 `style`）；`headerRowStyle`（顶部对齐行、gap 10）；`headerIconColStyle`
  （`paddingTop: 2`）；`iconWrapStyle(withTitle)`（15×15 居中不收缩；无标题
  布局上边距 2.125）；`iconSize`（15）；`iconTint(tone?)`（neutral muted、
  warning `tone-warning`、destructive `tone-danger`、其余
  `tone-ink-secondary`）；`columnStyle`（纵向、grow/shrink 1、
  `minWidth: 0`）；`titleRowStyle`（横向居中、space-between、gap 8）；
  `triggerStyle`（横向、gap 8、grow/shrink 1、`minWidth: 0`、4/2pt 内边距、
  −4/−2pt 外边距、`radii.sm`、透明底、触控最小高度 44）；
  `triggerFocusVisibleStyle`（双环焦点）；`titleStyle(tone?)`（14/600、行高
  21、字距 −0.21、ink 或 danger ink、grow/shrink 1、`minWidth: 0`）；
  `titleWrapStyle`（JSX 标题 grow/shrink 1）；`chevronWrapStyle(open)`（14×14、
  rotate 0/180 配合 control 过渡）；`chevronSize`（14）/ `chevronTint`（muted）；
  `trailingStyle`（居中行、gap 4、不收缩）；`bodyWrapStyle`（`paddingTop: 6`）；
  `bodyTextStyle`（14/400、行高 `caption×leadingBody`、secondary）；
  `citeStyle`（13/500、行高 19.5、muted、上边距 8）；`citeRowStyle` /
  `citeDashStyle`（JSX 出处行；上边距 8；破折号）；`noTitleRowStyle`（顶部
  对齐行、gap 10、宽 100%）；`noTitleBodyStyle`（纵向、grow/shrink 1、
  `minWidth: 0`、互补上边距）。

## 行为与无障碍

- **色调解析**：`tone ?? variant ?? "neutral"`，`danger` → `destructive`；
  `look.tone` 返回解析后的值。
- **折叠**：仅带标题布局渲染触发钮。按压切换内部状态（受控时仅上报），更新
  触发钮 `expanded`、旋转箭头，并通过 `Collapsible` 原生 reveal 收起/展开正文
  （减少动态时立即显隐）。收起完成后正文从树中移除，标题保留。
- **关闭**：`dismissible` 把卡片包在 `Collapsible`（`open={!dismissed}`、
  `reveal`）中；弹簧收起后移除卡片；按压时触发 `onDismiss()`。关闭不会调用
  `onOpenChange`。
- **无 `note` 角色**：静态提示框省略 role（destructive 为 `alert`）；
  `role="none"` 在测试树中同样无 role。
- **窄屏**：标题在触发钮内或尾部操作旁收缩并换行；正文与出处占满内容宽度。
- **主题**：所有颜色来自 `tone-*` token；destructive 边/标题与全部文字随深浅色
  切换。

## 测量（900pt 桌面、平台 linux、浅色；窄屏 390×900）

- 纸面（560pt 宽）：底 `#fafafaff`、四边 1pt `#e8e8ebff`（destructive、danger
  与 variant 为 `#f4d1d2ff`）、圆角 `[16,16,16,16]`；高度：neutral 带出处 122、
  info 94、warning 71、destructive/danger/variant 72、ai 94。
- neutral 几何：图标 15×15、x=35、y=196；标题 x=60、y=194、505×21；正文包裹
  x=60、y=215、505×79；正文 x=60、y=221、505×46（2 行）；出处 x=60、y=275、
  505×19。
- 排版：标题 14pt/600、行高 21、字距 −0.21、`#09090bff`（destructive
  `#bf2328ff`）；正文 14pt/400、行高 22.68、`#323236ff`；出处 13pt/500、行高
  19.5、`#505056ff`、正体。
- 标题：Note / Info / Tip / Warning / Critical / Critical（danger）/ AI Note；
  variant 别名 → Critical；中文 备注、智能建议。
- 角色/名称：静态 neutral/info 无 role；destructive/danger/variant `alert`；
  名称拼合 标题 + 正文 + `— cite`；显式 `role="alert"` 覆盖、`role="none"`
  无 role、`accessibilityLabel="Design note"` 命名。
- 无标题：高 45（图标 15×15、x=35、y=952；正文包裹 x=60、y=950、505×23）；带
  出处高 72；带关闭钮高 50，关闭钮 28×28、x=537、y=1003。标题行操作：根高
  102、标题 435×21、x=60、y=1224，尾部/操作 62×28、x=503、y=1220；按压记录
  `action apply`。JSX：图标盒 15×15、操作 55×28、出处 19pt、记录 `action
  swap`；JSX 出处行 19pt；带标题关闭卡片高 79、关闭钮 28×28、x=537、y=1545、
  读屏 `Dismiss callout`，按压后卡片隐藏并记录 `dismiss dismissed`。
- 折叠：触发钮 513×25、x=56、y=1789（role button、名 `Collapsible callout`、
  expanded true），标题 483×21、x=60、y=1791，箭头 14×14、x=551、y=1795，
  正文包裹 505×29、x=60、y=1812，正文 505×23、y=1818，根高 72。收起：正文
  移除、根高 43、expanded false、记录 `collapse open false`；重开 71–72、记录
  `collapse open true`。初始收起：43 → 展开 71–72。受控：按压触发钮上报 `open
  false` 但正文保持显示、expanded 仍为 true；`open=false` 隐藏、`open=true`
  恢复；随后再按压触发钮上报 `open true` 但仍保持关闭。
- 深色：纸面底 `#121213ff`、边 `#262629ff`（destructive `#e5484d57`）、标题
  `#fafafaff`（destructive `#ff9592ff`）、正文 `#d4d4d8ff`、出处 `#b4b4baff`；
  切回恢复 `#fafafaff` / `#e8e8ebff` / `#09090bff` / `#323236ff` / `#505056ff`。
- 窄屏（390pt）：卡片 358×166、x=16、y=16；图标 15×15、x=31、y=29；标题
  179×42（2 行）、x=56、y=27；触发钮 209×46、x=52、y=25；箭头 14×14、
  x=243、y=41；尾部 94×28、x=265、y=34（操作 62 + gap 4 + 关闭钮 28）；正文
  包裹 303×102、x=56、y=69；正文 303×68、y=75；出处 303×20、y=151；无标题
  卡片 358×44、y=194，图标 x=31、y=207，正文包裹 303×22、x=56、y=205。
  触发钮收起正文与出处（卡片变矮）；关闭钮随后移除卡片。

## 与 Tone 的差异

- **无 `note` 角色**：Tone 静态提示框用 `role="note"`、destructive 用
  `role="alert"`；NSH 无 `note`，静态提示框省略 role，`role` 仅接受
  `"alert" | "status" | "none"`。
- **收起动画**：Tone 用 `ToneCollapse`；NSH 用 `nsh/base` `Collapsible`
  （`reveal` 原生弹簧、减少动态立即显隐），收起后移除正文。
- **类型**：`title` 接受 `string | JSX.Element | null`，`cite` 接受
  `string | JSX.Element`，`icon` 接受 `ToneIconName | JSX.Element`（JSX 原样
  不自动着色）；JSX 标题/正文不自动套用样式。
- **无触觉反馈**：Tone 折叠切换时触发 `triggerToneHaptic("selection")`；NSH
  Tone 不调用触觉。
- **容器与属性**：不支持 HTML 属性透传（无 `...rest`、`ref`、`data-*`），改为
  显式 `accessibilityLabel`、`style`（Live）、`class`/`className`、`testID`
  派生；无内联 `fontFamily`；无 `key` prop。
- **触控目标**：触发钮在非指针平台使用最小高度 44pt，替代 Tone 的
  `tone-touch-target` 工具类。
