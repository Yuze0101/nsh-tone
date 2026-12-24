---
title: Breadcrumb 面包屑
description: ToneBreadcrumb — Tone UI 的路径导航（bucket B：View + Link/Button）：role="navigation" 地标、13/14pt 换行路径、13pt 细线 chevron（RTL 镜像）、安全 href 过滤（sanitizeBreadcrumbHref）、base Link / Button / 静态文本 / 当前页 aria-current、4/2pt 悬停按压焦点环交互、图标 75% 强度、45% 禁用、maxItems≥3 折叠中间项为 24pt 省略号 + ToneDropdownMenu 菜单（onNavigate / onClick / openUrl）；全部颜色来自 tone-* token。
order: 78
group: core
---

# Breadcrumb 面包屑

`ToneBreadcrumb` 是 Tone 的路径导航，在 NSH 上以 **View + `nsh/base` Link /
Button + ToneDropdownMenu** 组合实现。根节点是 `role="navigation"` 地标（默认
名称 `Breadcrumb` / `面包屑导航`，可由 `ariaLabel` / `accessibilityLabel` 覆盖），
内部是一条 4pt 间距、可换行的水平路径：相邻条目之间是 13pt 的 `chevron-right`
分隔符（`tone-ink-faint`，RTL 语言下水平镜像；`separator` 可替换为自定义节点）。

条目按 Tone 的优先级渲染：

- 最后一个条目是当前页：非交互 View，`accessibilityState.current = "page"`，
  13pt/500 `tone-ink`（md 为 14pt），单行截断并限制最大宽度 `min(240, 60vw)`。
- 其余条目若 `href` 通过安全过滤，则使用 `nsh/base` `Link`（`role="link"`）：仅
  允许 `#hash`、`?query`、`./`、`../`、非 `//` 的根路径，以及 `http` / `https`
  / `mailto` / `tel`；`javascript:`、`data:`、`//host` 等被拒绝。`onClick` 仍会
  在按压时调用。
- 没有可用 `href` 但提供 `onClick` 的条目使用 `nsh/base` `Button`（`role="button"`）。
- 既无 `href` 也无 `onClick` 的条目是静态文本（`tone-ink-secondary`，无内边距与
  悬停）。

交互条目为 4pt 水平 / 2pt 垂直内边距、6pt 圆角、400 字重的行：默认
`tone-ink-secondary`，悬停背景 `tone-bg-hover` 且文字升到 `tone-ink`，按压
`tone-bg-active`，键盘焦点双环，触控目标通过 hitSlop 补足 44pt；`disabled`
（NSH 扩展）降到 45% 并拒绝按压。可选 `icon` 支持内置图标名或任意 JSX，包在
75% 强度的收缩容器中（14pt / md 15pt）。

**折叠**：当 `maxItems` 为 ≥3 的数字且 `items.length > maxItems` 时保留首项、
把中间项收起为一个 24×24 的三点省略号触发钮（`role="button"`，名称
`More breadcrumbs` / `更多路径`），并保留最后 `maxItems − 2` 项。点击省略号打开
`ToneDropdownMenu`（`presentation="auto"`：桌面锚定弹层、触摸底部 Sheet），
隐藏项按原顺序成为菜单行（可带图标）；选择时优先调用该条的 `onClick`，否则
对其安全 `href` 调用 `onNavigate(href, item)`，未提供 `onNavigate` 时调用 NSH
`openUrl(href)`。与 Tone 一致，`onNavigate` 仅用于折叠中间项。

```tsx
import { ToneBreadcrumb } from "nsh-tone";

function Trail() {
  return (
    <ToneBreadcrumb
      items={[
        { label: "Workspace", href: "#workspace", icon: "folder" },
        { label: "Components", href: "/components", onClick: () => {} },
        { label: "Guides" },
        { label: "Button" },
      ]}
    />
  );
}
```

## 类型

```ts
export type ToneBreadcrumbSize = "sm" | "md";

export interface ToneBreadcrumbItem {
  label: string;
  href?: string;
  icon?: ToneIconName | JSX.Element;
  onClick?: () => void;
  /** NSH 扩展：禁用交互条目（45%，拒绝按压）。 */
  disabled?: boolean;
}
```

## API — ToneBreadcrumb

`ToneBreadcrumb`（别名 `Breadcrumb`、`BreadcrumbProps`；默认导出），同时导出
`sanitizeBreadcrumbHref(raw)`：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneBreadcrumbItem>` | — | 从根到当前页的路径条目（传函数时响应式更新） |
| `maxItems` | `number` | — | 当 ≥3 且 `items.length > maxItems` 时把中间项折叠进省略号菜单：首项 + 省略号 + 最后 `maxItems − 2` 项 |
| `separator` | `JSX.Element` | 13pt `chevron-right` | 自定义分隔节点（替换默认 chevron） |
| `size` | `"sm" \| "md"` | `"sm"` | 13pt（行高 18）/ 14pt（行高 20）；分隔符仍 13pt |
| `onNavigate` | `(href: string, item: ToneBreadcrumbItem) => void` | — | 折叠菜单中带安全 `href` 的隐藏项被选中时调用（避免外部打开） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 内置文案与方向：`zh*` → `面包屑导航` / `更多路径`；RTL 基础语言（ar、he、fa、ur 等）镜像 chevron |
| `ariaLabel` | `string` | `Breadcrumb` / `面包屑导航` | 导航地标读屏名覆盖（优先） |
| `accessibilityLabel` | `string \| null` | — | NSH 别名（`ariaLabel` 未设时生效） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根地标样式之上 |
| `class` / `className` | `string` | — | 根地标附加类名 |
| `testID` | `string` | — | 根为 `testID`；条目 `${testID}-item-${index}`、当前页 `-current`、交互条目 `-link-${index}`、静态条目 `-text-${index}`、标签 `-label-${index}`、分隔符 `-separator-${index}` / `-separator-ellipsis`、省略号 `-ellipsis`、菜单 `-menu`（行 `-menu-crumb-${n}`） |

## Look 导出（`looks/breadcrumb.ts`）

- `ToneBreadcrumbSize`、`BreadcrumbLookOptions { size?, rtl?, style? }`
- `breadcrumbLook(options)` 返回：`size`、`rootStyle`（`width: "fit-content"`、
  `maxWidth: "100%"`、合并 `style`）、`listStyle`（行、换行、居中、gap 4）、
  `itemRowStyle`（行、gap 4）、`currentStyle` / `currentLabelStyle`（13/14pt、
  行高 18/20、500、`tone-ink`、`maxWidth = min(240, 60vw)`、单行）、
  `staticStyle` / `staticLabelStyle`（400、`tone-ink-secondary`）、`linkStyle`
  （4/2pt 内边距、`radii.sm` 6pt 圆角、透明底、micro 颜色过渡）、`linkLabelStyle`
  （400、`tone-ink-secondary`）、`linkHoverLabelStyle`（`tone-ink`）、
  `linkHoverStyle`（`tone-bg-hover`）、`linkActiveStyle`（`tone-bg-active`）、
  `linkFocusVisibleStyle`（双环焦点）、`linkDisabledStyle`（0.45）、`hitSlop`
  （触控补足 44pt）、`iconStyle`（0.75 强度收缩容器）、`iconSize`（14/15）、
  `separatorStyle`（收缩；RTL 时 `scaleX(-1)`）、`separatorTint`
  （`tone-ink-faint`）、`separatorSize`（13）、`ellipsisStyle`（24×24、`radii.sm`、
  gap 2）、`ellipsisHoverStyle` / `ellipsisActiveStyle` /
  `ellipsisFocusVisibleStyle`、`ellipsisDotStyle`（3×3 圆点、`tone-ink-secondary`）、
  `ellipsisHitSlop`（触控 44pt）。

## 行为、键盘与无障碍

- **地标与语义**：根 View `role="navigation"` + 读屏名；交互条目由 base `Link`
  / `Button` 提供 `role="link"` / `role="button"`、Enter/Space 激活与自身按压
  语义，`accessibilityLabel` 为条目 `label`（图标+文字仍读完整名称）；当前页
  View 设 `accessibilityState={{ current: "page" }}`。
- **安全链接**：`sanitizeBreadcrumbHref` 去除控制字符并 trim；接受 `#`、`?`、
  `./`、`../`、单斜杠根路径及 `http:` / `https:` / `mailto:` / `tel:`；其余
  一律返回 `undefined`，条目回退到 `onClick` Button 或静态文本。
- **打开方式**：可见条目使用 `Link openWith="system"`——外部 URL 交给 NSH
  `openUrl`，路径/锚点由平台报告（Web 渲染为带 `href` 的链接）；应用路由可同时
  提供 `onClick` 或使用折叠菜单的 `onNavigate`。
- **折叠菜单**：省略号触发钮由 base `Menu` 接管按压（不另挂 `onPress`）；
  `ToneDropdownMenu` 提供上下移动、typeahead、Enter 选择、Escape/外部点击关闭
  与自动 popover / sheet 呈现；菜单行 `testID` 为 `${testID}-menu-crumb-${n}`，
  选择后菜单关闭并执行回调。
- **图标**：内置图标名使用 ToneIcon（14/15pt，默认 ink），自定义 JSX 原样渲染；
  两者都在 75% 强度容器内。折叠菜单行图标同样支持内置名或 JSX（ToneDropdownMenu
  及 ContextMenu / Menubar 的 `icon` 已扩展为 `ToneIconName | JSX.Element`）。
- **RTL**：`locale`（或 NSH `locale()`）为基础 RTL 语言时，默认 chevron 用
  `transform: scaleX(-1)` 镜像；自定义 `separator` 不自动镜像。
- **禁用**：`item.disabled` 时交互条目 45% 且按压被拒绝
  （`ERR_NSH_TEST_DISABLED`）；隐藏项禁用时菜单行同样不可选。
- **窄屏**：路径在可用宽度内自动换行；当前页标签最大宽度 `min(240, 60vw)` 并
  单行截断。

## 测量（900pt 桌面、平台 linux、浅色）

- 基础路径（Workspace 图标+href、Components 自定义 JSX 图标+href、Guides 静态、
  Button 当前页）：根宽 <860；交互条目高 22（sm：13pt、行高 18 + 上下 2pt 内边距）、
  md 高 24（14pt、行高 20）；标签 13pt/400 `tone-ink-secondary` `#323236ff`，当前页
  13pt/500 `tone-ink` `#09090bff`，md 标签 14pt/行高 20。
- 分隔符 13×13，`tone-ink-faint`；RTL locale（`ar`）路径正常渲染并保留分隔符
  （transform 不在 `viewStyle` 暴露）。
- 交互条目悬停：背景 `#09090b0a`（`tone-bg-hover`），标签 `#323236ff` →
  `#09090bff`；离开后恢复。按压链接触发 `onClick`（`workspace` / `components`）。
- 安全 href：`javascript:alert(1)` 与 `//evil.com` 渲染为按钮（`role="button"`）
  并可触发 `onClick`；`https://example.com` 渲染为链接（`role="link"`）。
- 自定义分隔符替换默认 chevron：默认分隔符 testID 不存在，路径文本包含 `/`。
- 标题覆盖：`ariaLabel="You are here"` 生效并压过 `accessibilityLabel`。
- 禁用条目 opacity 0.45，链接与按钮按压均抛 `ERR_NSH_TEST_DISABLED`。
- 折叠（6 项、`maxItems=4`）：显示 item 0 + 省略号行 + item 4、5；隐藏项
  1–3 不在 DOM。省略号 24×24、`role="button"`、名称 `More breadcrumbs`（中文
  `更多路径`）、三个 3pt 圆点；菜单行 `Docs` / `Guides` / `API` 依次出现：
  选 Guides 触发 `onNavigate("/guides", Guides)` 并关闭；选 Docs 触发 `onClick`；
  选 API 触发 `onNavigate("https://example.com/api", API)`。`maxItems=3` 的 4 项
  折叠为首项 + 省略号 + 末项；`maxItems=2` 永不折叠。
- 窄屏（390pt）：根宽 ≤358；长路径换行（末个交互条目落到首个之下）；当前页
  标签宽 ≤234（60vw）、高 18、`current="page"`。
- 深色：链接 `#d4d4d8ff`、当前页 `#fafafaff`；悬停背景 `#ffffff11`、悬停标签
  `#fafafaff`；切回浅色立即恢复 `#323236ff` / `#09090bff`。

## 与 Tone 的差异

- **无 `renderLink`**：Tone 可注入 SPA 路由链接渲染器；NSH 没有 CSS 类体系，
  可见条目直接用 base `Link`（外部 URL 走系统打开，Web 渲染 `href`），应用路由
  用 `onClick`；折叠菜单仍用 `onNavigate`（与 Tone 相同的触发范围）。
- **原生路径打开**：Tone 对折叠隐藏项回退 `window.location.assign(href)`；NSH
  回退 `openUrl(href)`（无浏览器页面跳转，只有系统 URL 打开）。可见相对路径在
  原生端仅被报告，不自动导航；Web 的 base `Link` 仍带 `href`。
- **省略号图标**：41 图标子集没有 `MoreHorizontal`，省略号改为三个 3pt 圆点
  （24×24 按钮，gap 2、`tone-ink-secondary`），不是 Lucide 图标；菜单行 JSX 图标
  依赖 `icon` 类型扩展。
- **RTL**：Tone 用 `.tone-rtl-flip` 类由文档方向驱动；NSH Tone 按 `locale` /
  NSH `locale()` 的基础 RTL 语言集合判断，对默认 chevron 应用
  `transform: scaleX(-1)`，自定义 `separator` 不镜像。
- **禁用条目**：Tone 无 `disabled`；NSH 扩展 `item.disabled`（45% + 拒绝按压
   + 隐藏菜单行禁用）。
- **图标接受形式**：Tone 仅 `ReactNode`；NSH 接受内置图标名（自动 ToneIcon 14/15）
  或任意 JSX。
- **其它**：新增 `ariaLabel` / `accessibilityLabel`、`style`、`class` /
  `className`、完整 `testID` 派生与 `sanitizeBreadcrumbHref` 导出；无 ref 转发、
  无 `title`、无 `data-*`；当前页始终非交互（与 Tone 相同，即使给了 `href` /
  `onClick`）。
