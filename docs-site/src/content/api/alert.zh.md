---
title: Alert 提示条
description: ToneAlert — Tone UI 的内联提示条（bucket B：View/Text）：6 种语义色调（neutral/info/success/warning/destructive/danger 别名/ai）、3 种变体（default/outline/soft）、14/10pt 内边距 + 16pt continuous 圆角纸面、15pt 图标 + 14pt/600 标题 + 14pt/400 正文、可选 action 与 ghost 关闭钮（28×28）、base Collapsible 弹簧收起、受控/非受控 open、role alert/status（静态省略 role）、中文关闭文案、深色 token。
order: 82
group: core
---

# Alert 提示条

`ToneAlert` 是 Tone 的内联提示条（`.tone-alert-surface` 纸面），在 NSH 上以
**View/Text + `nsh/base` Collapsible + ToneButton** 实现。根为提示纸面
（`data-slot="alert"` 语义由 `role` 表达）：1pt 边、16pt continuous 圆角
（`radii.lg`）、`tone-bg-subtle` 底（`outline` 透明，`soft` 用语义浅底）、
左右 14pt / 上下 10pt 内边距、内容行与尾部操作区 gap 12。整体两端对齐；
同时有标题与正文时顶部对齐（`flex-start`），只有标题或只有正文时垂直居中。

**内容行**：与尾部 gap 10 的横向行（`flexGrow: 1`、`flexShrink: 1`、
`minWidth: 0`）。左侧 15×15pt 图标盒（`flexShrink: 0`，读屏隐藏）：默认按
色调选用内置 Lucide 图标（`neutral`/`info` → `info`、`success` →
`circle-check`、`warning` → `triangle-alert`、`destructive` → `circle-alert`、
`ai` → `cpu`，15pt、1.5 绝对描边）；也可传 `icon` 为其它 `ToneIconName`
（同样按色调着色）或任意 JSX（原样渲染，不自动着色）。多块提示（标题 + 正文）
时图标盒下移 `max(0, (1.375 × caption − 15) / 2)`（默认 caption 14 →
2.125pt），文字列上移同一个互补量（默认 0）。文字列为纵向 gap 2：

- **标题**：14pt/600（`tone-ink`；`destructive` 为 `tone-danger-ink`）、行高
  `1.5 × caption`（默认 21）、标题字距 `−0.015em`（默认 −0.21）；字符串自动
  套用样式，JSX 原样渲染。
- **正文**：14pt/400 `tone-ink-secondary`、行高 `caption × leadingBody`
  （默认 22.68，对应 Tone `leading-relaxed`）；字符串自动套用样式，JSX 原样
  渲染。

**色调**（`tone`）：`destructive` 为规范名，`danger` 作为向后兼容别名解析为
`destructive`。所有色调共用同一纸面，仅图标色、危险边/标题色和 `soft` 浅底
不同：

| tone | 默认图标 | 图标色 | 默认边 | 默认底 | 标题色 | `soft` 边 / 底 |
|---|---|---|---|---|---|---|
| `neutral` | `info` | `tone-ink-muted` | `tone-border` | `tone-bg-subtle` | `tone-ink` | `tone-border` / `tone-bg-subtle` |
| `info` | `info` | `tone-ink-secondary` | `tone-border` | `tone-bg-subtle` | `tone-ink` | `tone-info-border` / `tone-info-soft` |
| `success` | `circle-check` | `tone-ink-secondary` | `tone-border` | `tone-bg-subtle` | `tone-ink` | `tone-success-border` / `tone-success-soft` |
| `warning` | `triangle-alert` | `tone-warning` | `tone-border` | `tone-bg-subtle` | `tone-ink` | `tone-warning-border` / `tone-warning-soft` |
| `destructive`（`danger`） | `circle-alert` | `tone-danger` | `tone-danger-border` | `tone-bg-subtle` | `tone-danger-ink` | `tone-danger-border` / `tone-danger-soft` |
| `ai` | `cpu` | `tone-ink-secondary` | `tone-border` | `tone-bg-subtle` | `tone-ink` | `tone-border-strong` / `tone-bg-subtle` |

**变体**（`variant`）：`default` 使用 `tone-bg-subtle` 底（`destructive` 边为
`tone-danger-border`）；`outline` 透明底（`destructive` 仍为 danger 边，其余
`tone-border`）；`soft` 应用上表语义浅底与边（`neutral` 与 `ai` 保持 subtle
纸面，`ai` 用强边；`destructive` 为 `tone-danger-soft` + danger 边）。字体
大小为 `text-caption`（默认 14pt），随字号轴缩放。

**尾部操作区**：存在 `action` 或 `dismissible` 时渲染横向行（gap 6、
`flexShrink: 0`、顶部对齐于多块提示）：先是应用传入的 `action`（弹窗/撤销等
自定义 JSX），再是 `dismissible` 的 ghost 关闭钮 —— `ToneButton` `size="icon-sm"`
（28×28、`x` 14pt 图标、点击区域在触控上经 hitSlop 补足）、读屏名 `Dismiss` /
`关闭提示`（`zh*` locale）。按压关闭钮：非受控把内部 `open` 置 false；若为
受控则不修改显示；随后依次调用 `onOpenChange(false)` 与 `onDismiss()`。

**关闭动画与受控**：未开启 `dismissible` 且未传 `open` 时直接渲染提示纸面。
`dismissible` 或提供了受控 `open` 时，纸面包在 `nsh/base` `Collapsible`
（`open` + `reveal`）中：收起时原生弹簧高度裁剪（减少动态自动关闭弹簧），
内容在收起完成后从树中移除；再次展开保留内部状态。`open` 受控优先，
`defaultOpen`（默认 `true`）仅用于非受控初始状态；受控关闭/打开由应用更新
`open`。

**角色与无障碍**：`role` 默认规则 —— `destructive` → `alert`；否则 `live` →
`status`；其余静态提示**不设置 role**（Tone 默认 `note`，但 NSH
`AccessibilityRole` 没有 `note`，因此省略以保持初始加载安静）。可用
`role="alert" | "status" | "none"` 覆盖；`accessibilityLabel` 可覆盖提示的
可读名称（默认由标题 + 正文文本拼成）。图标盒对读屏隐藏；关闭钮为 base
Button（焦点、Enter/Space、焦点环由 ToneButton 提供）。

```tsx
import { ToneAlert, ToneButton } from "nsh-tone";

function Notices() {
  return (
    <>
      <ToneAlert tone="info" title="Heads up">
        Changes take effect after saving.
      </ToneAlert>
      <ToneAlert
        tone="destructive"
        title="Archived"
        action={<ToneButton size="xs" variant="secondary" label="Undo" />}
      >
        handbook-v3 archived; public links paused.
      </ToneAlert>
      <ToneAlert tone="warning" title="Quota" dismissible onDismiss={() => undefined}>
        Monthly export quota has reached 85%.
      </ToneAlert>
    </>
  );
}
```

## 类型

```ts
export type ToneAlertTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "danger"
  | "ai";

export type ToneAlertVariant = "default" | "outline" | "soft";
export type ToneAlertRole = "alert" | "status" | "none";
```

## API — ToneAlert

`ToneAlert`（别名 `Alert`、`AlertProps`；`ToneAlertTone` 别名 `AlertTone`、
`ToneAlertVariant` 别名 `AlertVariant`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `tone` | `ToneAlertTone` | `"neutral"` | 语义色调；`danger` 别名解析为 `destructive` |
| `variant` | `ToneAlertVariant` | `"default"` | `default` 纸面 / `outline` 透明 / `soft` 语义浅底 |
| `title` | `string \| JSX.Element` | — | 标题；字符串套用 14pt/600 样式，JSX 原样 |
| `icon` | `ToneIconName \| JSX.Element` | 按色调默认 | 前导图标；内置名 15pt 并按色调着色，JSX 原样 |
| `children` | `string \| JSX.Element` | — | 正文；字符串套用 14pt/400 secondary 样式，JSX 原样 |
| `action` | `JSX.Element` | — | 尾部操作（撤销/升级等） |
| `dismissible` | `boolean` | `false` | 显示 ghost 关闭钮并启用收起动画 |
| `open` | `boolean` | — | 受控可见性；提供后即使未 dismissible 也走 Collapsible |
| `defaultOpen` | `boolean` | `true` | 非受控初始可见性（仅 dismissible 或受控时生效） |
| `onOpenChange` | `(open: boolean) => void` | — | 关闭按钮触发，参数为 `false` |
| `onDismiss` | `() => void` | — | 关闭按钮按压后回调（在 `onOpenChange` 之后） |
| `live` | `boolean` | `false` | 非破坏性动态提示用 `role="status"` 播报 |
| `role` | `ToneAlertRole` | 按 tone/live | 覆盖可访问性角色（`alert` / `status` / `none`） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 关闭按钮文案语言（`zh*` → `关闭提示`） |
| `accessibilityLabel` | `string \| null` | — | 提示区域读屏名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到纸面样式 |
| `class` / `className` | `string` | — | 纸面附加类名 |
| `testID` | `string` | — | 根为 `testID`；图标 `-icon`、文字列 `-body-wrap`、标题 `-title`、正文 `-body`、尾部 `-trailing`、关闭钮 `-dismiss` |

## Look 导出（`looks/alert.ts`）

- `ToneAlertTone`、`ResolvedAlertTone`（排除 `danger`）、`ToneAlertVariant`、`AlertLookOptions { tone?, variant?, style? }`（均 Live）
- `alertLook(options)` 返回：`tone`（解析后）、`variant`；`surfaceStyle(multiline)`（宽 100%、两端对齐、多块顶对齐/单块居中、gap 12、14/10pt 内边距、1pt 语义边、`radii.lg` continuous 圆角、语义底/透明底、合并 style）；`rowStyle(multiline)`（横向、grow/shrink 1、`minWidth: 0`、gap 10、对齐）；`iconWrapStyle(multiline)`（15×15 居中、不收缩、多块下移 `(caption×1.375−15)/2`）；`iconSize`（15）；`iconTint(tone?)`（neutral muted、warning `tone-warning`、destructive `tone-danger`、其余 `tone-ink-secondary`）；`bodyWrapStyle(multiline)`（纵向 gap 2、grow/shrink 1、`minWidth: 0`、互补上边距）；`titleStyle(tone?)`（`caption` 号、600、行高 `caption×1.5`、字距 `−0.015×caption`、ink 或 destructive 的 `tone-danger-ink`）；`bodyTextStyle`（`caption` 号、400、行高 `caption×leadingBody`、`tone-ink-secondary`）；`trailingStyle`（横向居中、gap 6、不收缩）。

## 行为与无障碍

- **色调别名**：`danger` 与 `destructive` 的边、标题色、图标色、`soft` 浅底
  完全一致；`look.tone` 返回解析后的 `destructive`。
- **图标**：默认图标与自定义 `ToneIconName` 使用 15pt、1.5 绝对描边并按色调
  着色；JSX 图标原样渲染在 15×15 盒内（不自动着色，可自带样式/尺寸）。
- **多块布局**：`title` 与 `children` 同时存在（非空字符串/有效节点）时顶部
  对齐并偏移图标；单块时内容行居中对齐图标与文字。
- **关闭流程**：非受控 `dismissible` 关闭后内部 `open` 为 false，收起完成后卸载；
  受控时关闭钮不改变显示，仅上报 `onOpenChange(false)` 与 `onDismiss()`；应用
  将 `open` 置 false 后收起，置 true 后重新展开。`Collapsible` 的 `reveal` 在
  减少动态模式下退化为立即显隐。`dismissible={false}` 但传 `open` 时同样包在
  Collapsible 中（`open=false` 隐藏）。
- **角色**：默认 destructive → `alert`，否则 live → `status`，其余无 role；
  `role="none"` 也映射为无 role（NSH `AccessibilityRole` 的 `"none"` 在测试树中
  不产生 role 字段）。`accessibilityLabel` 优先于内容拼合名。
- **键盘与焦点**：关闭钮是 `ToneButton`（ghost icon-sm），提供 Enter/Space、
  Tab 焦点与双环焦点；无其他交互。
- **窄屏**：纸面宽度 100%，内容行可收缩，尾部操作区固定不缩；正文与标题自动
  换行（宽度 = 表面宽 − 边/padding − 尾部 − gap − 图标 − gap）。
- **主题**：所有颜色来自 `tone-*` token，深浅色与 6 个 tone × 3 个 variant 随
  主题切换；`soft` 语义 token 在深色下使用半透明叠色（见实测）。

## 测量（900pt 桌面、平台 linux、浅色；窄屏 390×700）

- 默认纸面（560pt 宽）：neutral 圆角 `[16,16,16,16]`、1pt 边
  `#e8e8ebff`、底 `#fafafaff`，x=20、高 67–68；info/success/warning/ai 同为
  neutral 纸面；destructive 与 danger 边 `#f4d1d2ff`、底 `#fafafaff`；warning
  边仍 `#e8e8ebff`。
- 几何（neutral）：图标盒 15×15、x=20+15=35、y=99；标题列 x=20+40=60、
  y=97、高 21；正文 y=120（标题下 23 = 21+2）、高 22；文字列（`-body-wrap`）
  x=60、高 45。仅标题：高 43、文字列高 21、图标下移居中；仅正文：高 45、
  文字列高 23、图标居中。
- 排版：标题 14pt/600、行高 21、字距 −0.21、`#09090bff`；destructive 标题
  `#bf2328ff`；正文 14pt/400、行高 22.68、`#323236ff`。
- 角色：neutral 无 role；destructive / danger `role="alert"`；live
  `role="status"`；显式 `role="alert"` 覆盖为 alert；`role="none"` 无 role；
  `accessibilityLabel="Storage notice"` 使名称为 `Storage notice`（默认名为
  标题 + 正文，如 `Destructive handbook-v3 archived; public links paused.`）。
- 自定义内容：JSX 图标盒 15×15；JSX 标题/正文原样渲染；`action` 按钮 55×28；
  尾部宽等于 action 宽；按压 `action` 记录 `action undo`；`icon="zap"` 图标盒
  15×15。
- 变体：outline neutral/ warning 透明底 + `#e8e8ebff` 边；outline destructive
  透明底 + `#f4d1d2ff` 边；soft neutral `#fafafaff`/`#e8e8ebff`；soft ai
  `#fafafaff`/`#d4d4d8ff`；soft info `#f2f6fbff`/`#d7e4f2ff`；soft success
  `#eef8f3ff`/`#cde8dbff`；soft warning `#fcf8e3ff`/`#eedfa4ff`；soft
  destructive `#fdf1f2ff`/`#f4d1d2ff`；圆角均 16。
- 关闭：`al-dismiss` 显示；关闭钮 28×28，x = 纸面右缘 − 15（右内边距 14 +
  边框 1）、y = 纸面 y + 11（上内边距 10 + 边框 1），读屏 `Dismiss`；按压后
  收起动画完成即 `shows= false`，记录 `open false · dismissed`。受控：
  按压关闭钮后仍显示、记录 `open false · dismissed`；应用置 `open=false` 后
  收起移除，置 true 后重新显示。中文关闭钮读屏名 `关闭提示`，按压可收起。
- 深色：neutral/info/success/warning/ai 底 `#121213ff`、边 `#262629ff`；
  destructive 底 `#121213ff`、边 `#e5484d57`；soft info
  `#0070cc29`/`#0090ff57`；soft success `#1b7f6529`/`#29a38357`；soft warning
  `#ffc53d26`/`#ffc53d52`；soft destructive `#cf2e3329`/`#e5484d57`；soft ai
  `#121213ff`/`#3f3f44ff`；outline neutral 透明底 + `#262629ff` 边；标题
  `#fafafaff`、destructive 标题 `#ff9592ff`、正文 `#d4d4d8ff`；切回浅色恢复
  `#fafafaff`/`#e8e8ebff` 纸面与 `#09090bff`/`#323236ff` 文本。
- 窄屏（390pt）：纸面 x=16、宽 358、高 246；标题 x=56、宽 180、高 63（3 行）；
  正文 x=56、宽 180、高 159（7 行）；尾部 x=248、宽 111、高 28（action 77 +
  gap 6 + 关闭钮 28），右缘 = 纸面右缘 − 15；soft success 底 `#eef8f3ff`、
  宽 358。

## 与 Tone 的差异

- **无 `note` 角色**：Tone 对静态非破坏性提示默认 `role="note"`，并允许
  `role` prop 传任意 ARIA 角色；NSH `AccessibilityRole` 不含 `note`，因此
  静态提示不设置 role（测试树无 `role` 字段），`role` prop 仅接受
  `"alert" | "status" | "none"`；`destructive` 仍为 `alert`，`live` 仍为
  `status`。
- **关闭动画**：Tone 用 `ToneCollapse open={isOpen} unmountOnExit`；NSH Tone 用
  `nsh/base` `Collapsible`（`reveal` 原生弹簧高度，减少动态自动退化为立即
  显隐），关闭完成后再卸载内容；没有 Framer motion 的 presence 淡入淡出。
- **图标与内容类型**：Tone 的 `icon`/`title`/`children`/`action` 为 ReactNode；
  NSH Tone 的 `icon` 接受 `ToneIconName | JSX.Element`（内置名 15pt 按色调
  着色，JSX 原样），`title`/`children` 接受 `string | JSX.Element`（字符串走
  Tone 样式，JSX 原样），`action` 为 JSX。JSX 标题/正文不再继承 Tone 的标题/
  正文文本样式，由调用方负责。
- **排版细节**：Tone 正文用 Tailwind `leading-relaxed`（1.625）、标题行高继承
  全局行高；NSH Tone 用主题 metrics：正文行高 `caption × leadingBody`（默认
  22.68 ≈ 1.62），标题行高 `caption × 1.5`（默认 21），字距 `−0.015em`（与
  Tone `--tone-tracking-heading` 默认一致）。
- **关闭按钮**：Tone 用 `ToneButton icon-sm` + `tone-overlay-close
  tone-touch-target`；NSH 用 `ToneButton variant="ghost" size="icon-sm"
  icon="x"`（28×28，触控 hitSlop 由 ToneButton 提供），读屏名 `Dismiss` /
  `关闭提示`（中文判断为 `zh*` 前缀，Tone 为 `zh`/`zh-tw`）。
- **容器与属性**：NSH 不支持 HTML 属性透传（无 `...rest`、`ref`、`data-*`），
  改为显式 `accessibilityLabel`、`style`（Live）、`class`/`className`、
  `testID` 派生（`-icon`、`-body-wrap`、`-title`、`-body`、`-trailing`、
  `-dismiss`）；无 `fontFamily` 内联（由 NSH 主题字体处理）。
- **其它**：`danger` 别名与 `destructive` 完全等价；`soft`/`outline` 映射与
  Tone 相同（neutral/ai 保持 subtle 纸面，AI 用强边）；无 `key` prop；无触觉
  反馈；`defaultOpen` 仅在 dismissible 或受控时生效（与 Tone 相同）。
