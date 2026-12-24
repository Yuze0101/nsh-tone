---
title: Banner 通栏公告
description: ToneBanner — Tone UI 的通栏公告条（bucket B：View/Text）：6 种语义色调（neutral/info/success/warning/destructive/danger 别名/ai）、default/accent/solid 三变体、sm/md 内边距、仅上下 1pt 边无圆角、15pt 图标 + 可换行的基线行（14pt/600 标题 + 14pt/400 正文）、尾部 action 与 28×28 ghost 关闭钮、sticky 吸顶、base Collapsible 弹簧收起、受控/非受控 open、role alert/region（无标题省略 role）、中文关闭文案、深色 token。
order: 83
group: core
---

# Banner 通栏公告

`ToneBanner` 是 Tone 的整页通栏公告条（`.tone-banner`），在 NSH 上以
**View/Text + `nsh/base` Collapsible + ToneButton** 实现。表面是一条通栏
横向条：上下各 1pt 边（左右无边框、`borderRadius: 0`）、左右 16pt 内边距、
上下 6pt（`sm`）或 10pt（`md`，默认）内边距；根节点可换行
（`flexWrap: "wrap"`），列 gap 16、行 gap 8，前导行与尾部操作区在空间足够时
保持同一行。

**前导行**：`flexGrow: 1`、`flexShrink: 1`、`flexBasis: 0`、`minWidth: 0`、
gap 10、垂直居中。左侧 15×15pt 图标盒（`flexShrink: 0`，读屏隐藏）：默认按
色调选用内置 Lucide 图标（`neutral`/`info` → `info`、`success` →
`circle-check`、`warning` → `triangle-alert`、`destructive` → `circle-alert`、
`ai` → `cpu`，15pt、1.5 绝对描边）；也可传 `icon` 为其它 `ToneIconName`
（同样按色调着色）或任意 JSX（原样渲染）。`solid` 填充下图标盒以 90% 不透明度
绘制。

**文字组**：可换行的基线行（`flexDirection: "row"`、`flexWrap: "wrap"`、
`alignItems: "baseline"`、列 gap 8、行 gap 2、`flexGrow: 1`、`flexShrink: 1`、
`minWidth: 0`）。标题与正文能塞进同一行时并排显示，放不下时正文整体换到下一
行；两个文本都设 `flexShrink: 1`、`minWidth: 0`、`maxWidth: "100%"`。

- **标题**：14pt/600（`caption`）、行高 `1.45 × caption`（默认 20.3）、
  `tone-ink`（`destructive` 用 `tone-danger-ink`）；字符串自动套用样式，JSX
  原样渲染。
- **正文**：14pt/400 `tone-ink-secondary`、行高 `1.375 × caption`（默认
  19.25，对应 Tone `leading-snug`）；字符串自动套用样式，JSX 原样渲染。

**色调**（`tone`）：`destructive` 为规范名，`danger` 作为向后兼容别名解析为
`destructive`。所有色调共用同一纸面，差异在图标色、危险边/标题色与各变体填充：

| tone | 默认图标 | 图标色 | `default` 边 / 底 | 标题色 | `accent` 边 / 底 | `solid` 底 / 墨色 |
|---|---|---|---|---|---|---|
| `neutral` | `info` | `tone-ink-muted` | `tone-border` / `tone-bg-subtle` | `tone-ink` | `tone-border-strong` / `tone-bg-recessed` | `tone-primary` / `tone-ink-on-primary` |
| `info` | `info` | `tone-ink-secondary` | `tone-border` / `tone-bg-subtle` | `tone-ink` | `tone-info-border` / `tone-info-soft` | `tone-primary` / `tone-ink-on-primary` |
| `success` | `circle-check` | `tone-ink-secondary` | `tone-border` / `tone-bg-subtle` | `tone-ink` | `tone-success-border` / `tone-success-soft` | `tone-primary` / `tone-ink-on-primary` |
| `warning` | `triangle-alert` | `tone-warning` | `tone-border` / `tone-bg-subtle` | `tone-ink` | `tone-warning-border` / `tone-warning-soft` | `tone-primary` / `tone-ink-on-primary` |
| `destructive`（`danger`） | `circle-alert` | `tone-danger` | `tone-danger-border` / `tone-bg-subtle` | `tone-danger-ink` | `tone-danger-border` / `tone-danger-soft` | `tone-danger-solid` / `tone-ink-on-danger` |
| `ai` | `cpu` | `tone-ink-secondary` | `tone-border` / `tone-bg-subtle` | `tone-ink` | `tone-border-strong` / `tone-bg-recessed` | `tone-primary` / `tone-ink-on-primary` |

**变体**（`variant`）：`default` 使用 subtle 纸面（`destructive` 边改为
`tone-danger-border`）；`accent` 使用上表语义浅底与语义边；`solid` 用
`tone-primary` 填充（`destructive` 为 `tone-danger-solid`）、透明边，标题与图标
取 on 色，正文 90% 不透明度。`size="sm"` 上下内边距 6pt（`md` 为 10pt）。

**尾部操作区**：存在 `action` 或 `dismissible` 时渲染 gap 8 的居中不收缩行：
先是应用传入的 `action`（撤销/详情等自定义 JSX），再是 `dismissible` 的 ghost
关闭钮 —— `ToneButton` `size="icon-sm"`（28×28、`x` 14pt 图标、点击区域在触控
上经 hitSlop 补足）、读屏名 `Dismiss banner` / `关闭横幅`（`zh*` locale）。
`solid` 填充下关闭钮改为 on 色的自定义 `x` 图标子节点以保持可读。按压关闭钮：
非受控把内部 `open` 置 false；若为受控则不修改显示；随后依次调用
`onOpenChange(false)` 与 `onDismiss()`。

**关闭动画与受控**：未开启 `dismissible` 且未传 `open` 时直接渲染表面。
`dismissible` 或提供了受控 `open` 时，表面包在通栏 wrapper（`-wrap`）内的
`nsh/base` `Collapsible`（`open` + `reveal`）中：收起时原生弹簧高度裁剪（减少
动态自动关闭弹簧），内容在收起完成后移除；再次展开保留内部状态。`open` 受控
优先，`defaultOpen`（默认 `true`）仅用于非受控初始状态。

**Sticky**：`sticky` 把横幅吸在其滚动容器顶部（`position: "sticky"`、
`top: 0`、`zIndex: tone-z-sticky` = 20）。可收起时 sticky 样式位于 `-wrap`
wrapper；否则合并进表面样式。

**角色与无障碍**：`role` 默认规则 —— `destructive` → `alert`；否则有标题时 →
`region`；无标题的静态横幅**不设置 role**（Tone 默认 `note`，但 NSH
`AccessibilityRole` 没有 `note`，因此省略）。字符串标题作为地标名
（`accessibilityLabel` 优先）；JSX 标题使用本地化回退名 `Announcement banner` /
`系统通知横幅`。可用 `role="alert" | "region" | "status" | "none"` 覆盖。图标盒
对读屏隐藏；关闭钮为 base Button（焦点、Enter/Space、焦点环由 ToneButton 提供）。

```tsx
import { ToneBanner, ToneButton } from "nsh-tone";

function Announcements() {
  return (
    <>
      <ToneBanner tone="info" title="Update available" dismissible onDismiss={() => undefined}>
        v3.4 runtime is live with automatic region failover.
      </ToneBanner>
      <ToneBanner
        tone="destructive"
        title="Sync paused"
        action={<ToneButton size="xs" variant="secondary" label="Undo" />}
      >
        handbook-v3 has unresolved conflicts; publishing paused.
      </ToneBanner>
      <ToneBanner tone="success" variant="accent" sticky title="Release live">
        All 46 handbook pages passed build checks.
      </ToneBanner>
    </>
  );
}
```

## 类型

```ts
export type ToneBannerTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "danger"
  | "ai";

export type ToneBannerVariant = "default" | "accent" | "solid";
export type ToneBannerSize = "sm" | "md";
export type ToneBannerRole = "alert" | "region" | "status" | "none";
```

## API — ToneBanner

`ToneBanner`（别名 `Banner`、`BannerProps`；`ToneBannerTone` 别名 `BannerTone`、
`ToneBannerVariant` 别名 `BannerVariant`、`ToneBannerSize` 别名 `BannerSize`；
默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `tone` | `ToneBannerTone` | `"neutral"` | 语义色调；`danger` 别名解析为 `destructive` |
| `variant` | `ToneBannerVariant` | `"default"` | `default` 纸面 / `accent` 语义浅底 / `solid` 实心条 |
| `size` | `ToneBannerSize` | `"md"` | `sm` 上下 6pt / `md` 上下 10pt |
| `title` | `string \| JSX.Element` | — | 标题；字符串套用 14pt/600 样式，JSX 原样 |
| `icon` | `ToneIconName \| JSX.Element` | 按色调默认 | 前导图标；内置名 15pt 并按色调着色，JSX 原样 |
| `children` | `string \| JSX.Element` | — | 正文；字符串套用 14pt/400 secondary 样式，JSX 原样 |
| `action` | `JSX.Element` | — | 尾部操作（撤销/详情等） |
| `dismissible` | `boolean` | `false` | 显示 ghost 关闭钮并启用收起动画 |
| `open` | `boolean` | — | 受控可见性；提供后即使未 dismissible 也走 Collapsible |
| `defaultOpen` | `boolean` | `true` | 非受控初始可见性 |
| `onOpenChange` | `(open: boolean) => void` | — | 关闭按钮触发，参数为 `false` |
| `onDismiss` | `() => void` | — | 关闭按钮按压后回调（在 `onOpenChange` 之后） |
| `sticky` | `boolean` | `false` | 吸顶于滚动容器顶部，层级 `tone-z-sticky` |
| `role` | `ToneBannerRole` | 按 tone/标题 | 覆盖可访问性角色（`alert` / `region` / `status` / `none`） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 关闭按钮文案与回退名语言（`zh*`） |
| `accessibilityLabel` | `string \| null` | — | 地标读屏名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到表面样式 |
| `class` / `className` | `string` | — | 表面附加类名 |
| `testID` | `string` | — | 根为 `testID`；图标 `-icon`、文字组 `-copy`、标题 `-title`、正文 `-body`、尾部 `-trailing`、关闭钮 `-dismiss`、收起 wrapper `-wrap` |

## Look 导出（`looks/banner.ts`）

- `ToneBannerTone`、`ResolvedBannerTone`（排除 `danger`）、`ToneBannerVariant`、`ToneBannerSize`、`BannerLookOptions { tone?, variant?, size?, style? }`（均 Live）
- `bannerLook(options)` 返回：`tone`/`variant`/`size`（解析后）；`rootStyle(sticky)`（收起 wrapper 的通栏宽 + sticky 抬升）；`surfaceStyle(collapsible, sticky)`（宽 100%、可换行 space-between 行、列 gap 16 / 行 gap 8、左右 16pt 上下 6/10pt 内边距、上下各 1pt 边、透明或语义边、变体填充、无圆角、非收起时合并 sticky、合并 `style`）；`leadingStyle`（grow/shrink 1、basis 0、`minWidth: 0`、gap 10、居中）；`iconWrapStyle`（15×15 居中、不收缩、solid 下 90% 不透明度）；`iconSize`（15）；`iconTint(tone?)`（solid 取 on 色；neutral muted、warning `tone-warning`、destructive `tone-danger`、其余 `tone-ink-secondary`）；`textGroupStyle`（可换行基线行、列 gap 8 / 行 gap 2、grow/shrink 1、`minWidth: 0`）；`titleStyle(tone?)`（`caption` 号、600、行高 `caption×1.45`、ink / danger ink / on 色）；`bodyTextStyle`（`caption` 号、400、行高 `caption×1.375`、secondary 或 on 色，solid 下 90%）；`trailingStyle`（居中行、gap 8、不收缩）；`dismissTint`（solid 取 on 色，其余 ink）。

## 行为与无障碍

- **色调别名**：`danger` 与 `destructive` 的边、标题色、图标色与各变体填充完全
  一致；`look.tone` 返回解析后的 `destructive`。
- **行内流式排版**：标题与正文共享基线行并作为 flex item 换行；前导行在尾部
  操作区旁收缩，正文在剩余宽度内折行（390pt 窄屏 → 文字宽 180pt）。
- **关闭流程**：非受控 `dismissible` 关闭后内部 `open` 为 false，收起完成后卸载；
  受控时不改变自身显示，仅上报 `onOpenChange(false)` 与 `onDismiss()`，由应用
  切换 `open`。`Collapsible` 的 `reveal` 在减少动态模式下立即显隐。
- **角色**：默认 destructive → `alert`；否则有标题 → `region`（字符串标题命名，
  JSX 标题用本地化回退名）；否则无 role；`role="none"` 无 role；
  `accessibilityLabel` 优先。
- **Sticky**：在 700pt 滚动视口实测未滚动 y=16，滚轮滚动后 y=0，后续内容从其
  下方滚过。
- **窄屏**：390 视口下宽 358pt（左右 16pt 内边距），尾部操作区保持 28pt 目标并
  右对齐于右内边距 16。
- **主题**：所有颜色来自 `tone-*` token；深浅色与全部 tone × variant 随主题切换
  （深色 `solid` 主填充切为 `#fafafaff`，danger-solid 切为 `#c6292eff`）。

## 测量（900pt 桌面、平台 linux、浅色；窄屏 390×700）

- 默认通栏条（560pt 宽）：neutral 底 `#fafafaff`、边 `#e8e8ebff`、边框宽度
  `[1, 0, 1, 0]`（仅上下）、x=20、高 42；info / success / warning / ai 同一
  纸面；destructive 与 danger 边 `#f4d1d2ff`、底 `#fafafaff`。`sm` 高 35；仅
  标题 42；仅正文 41。
- 几何（neutral）：图标盒 15×15、x=36（20+16）、y=99；文字组 x=61
  （20+16+15+10）、宽 503；标题高 20；正文在标题后 8pt、高 19。
- 排版：标题 14pt/600、行高 20.3、字距 0、`#09090bff`；destructive 标题
  `#bf2328ff`；正文 14pt/400、行高 19.25、`#323236ff`。
- 变体：accent neutral/ai `#f4f4f5ff`/`#d4d4d8ff`；accent info
  `#f2f6fbff`/`#d7e4f2ff`；accent success `#eef8f3ff`/`#cde8dbff`；accent
  warning `#fcf8e3ff`/`#eedfa4ff`；accent destructive
  `#fdf1f2ff`/`#f4d1d2ff`。solid neutral/info/success/warning/ai
  `#09090bff`、透明边 `#00000000`；solid destructive `#ce2d32ff`；solid 标题
  与正文 `#ffffffff`。
- 角色：neutral `region` 名 `Neutral`；destructive / danger `alert` 名
  `Destructive`；仅正文无 role、名由内容拼合；仅标题 `region`；JSX 标题
  `region` 名 `Announcement banner`（中文 → `系统通知横幅`）；
  `accessibilityLabel="Release notice"` 命名为 `Release notice`；显式
  `role="alert"` 覆盖；`role="none"` 无 role。
- 自定义内容：JSX 图标盒 15×15；JSX 标题/正文原样渲染；`action` 按钮 77×28；
  尾部宽等于 action 宽；按压 action 记录 `action details`；`icon="zap"` 图标盒
  15×15。
- 关闭：`bn-dismiss` 显示 → 关闭钮 28×28，右缘 = 条右缘 − 16（右内边距 16），
  垂直居中；读屏 `Dismiss banner`；按压后收起动画完成即 `shows=false`，记录
  `open false · dismissed`。受控：按压仍显示并记录 `open false · dismissed`；
  `open=false` 收起移除、`open=true` 重新展开。中文关闭钮读屏名 `关闭横幅`，
  按压可收起。solid 关闭钮保持 28×28 且可关闭。
- 深色：neutral/info/success/warning/ai 底 `#121213ff`、边 `#262629ff`；
  destructive 底 `#121213ff`、边 `#e5484d57`；accent neutral 底 `#0f0f10ff`、
  边 `#3f3f44ff`；accent info 底 `#0070cc29`、边 `#0090ff57`；solid neutral
  `#fafafaff`；solid destructive `#c6292eff`；标题 `#fafafaff`、destructive
  标题 `#ff9592ff`、正文 `#d4d4d8ff`；切回浅色恢复
  `#fafafaff`/`#e8e8ebff` 与 `#09090bff`。
- 窄屏（390pt）：条 x=16、宽 358、高 121；标题 x=57、宽 147、高 20；正文
  x=57、宽 180、高 77（4 行）；尾部 x=253、宽 105、高 28（action 69 + gap 8 +
  关闭钮 28），右缘 = 条右缘 − 16；accent success 底 `#eef8f3ff`、宽 358。
  sticky 横幅 wrapper 宽 358，滚动前 y=16 → `wheel(y: 300)` 后 y=0，后续横幅滚
  到 y<0。

## 与 Tone 的差异

- **无 `note` 角色**：Tone 对无标题静态横幅默认 `role="note"` 且允许任意 ARIA
  角色；NSH `AccessibilityRole` 没有 `note`，因此无标题静态横幅不设置 role，
  `role` 仅接受 `"alert" | "region" | "status" | "none"`。`destructive` 仍为
  `alert`，有标题时仍为具名 `region` 地标。
- **关闭动画**：Tone 用 `ToneCollapse open={isOpen} unmountOnExit`；NSH Tone 用
  `nsh/base` `Collapsible`（`reveal` 原生弹簧高度，减少动态自动退化），关闭完成
  后再卸载，无 presence 淡入淡出。
- **Solid 关闭钮着色**：Tone 用 `text-current hover:bg-current/15` 覆盖 ghost
  按钮；NSH Tone 给 solid 关闭钮传入 on 色的自定义 `x` 图标子节点，hover 仍用
  ghost 的 token。
- **排版**：Tone 用 `text-caption` 并继承 Tailwind 行高；NSH Tone 写入实测值：
  标题 `1.45 × caption`、正文 `1.375 × caption`（`leading-snug`）。
- **内容类型**：`icon` 为 `ToneIconName | JSX.Element`，`title`/`children` 为
  `string | JSX.Element`，`action` 为 JSX；JSX 标题/正文不自动套用样式。
- **容器与属性**：不支持 HTML 属性透传（无 `...rest`、`ref`、`data-*`），改为
  显式 `accessibilityLabel`、`style`（Live）、`class`/`className`、`testID`
  派生（`-icon`、`-copy`、`-title`、`-body`、`-trailing`、`-dismiss`、`-wrap`）；
  无内联 `fontFamily`；无 `key` prop；`defaultOpen` 仅在 dismissible 或受控时
  影响非受控初始状态。
