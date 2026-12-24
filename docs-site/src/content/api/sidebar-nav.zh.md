---
title: Sidebar Nav 侧边导航
description: ToneSidebarNav — Tone UI 的侧边导航（bucket B：View + Scroll）：分组标签、14pt/500 行、10pt 圆角 active/hover 共享元素浮层、图标 + 徽章药丸 + 旋转箭头、可折叠子菜单（base Collapsible 原弹簧展开、激活子项自动展开父级）、折叠成 32pt 图标轨（ToneTooltip 右侧提示 + 右侧 TonePopover 飞出子菜单）、zh/RTL/深色 token。
order: 80
group: core
---

# Sidebar Nav 侧边导航

`ToneSidebarNav` 是 Tone 的纵向侧边导航，在 NSH 上以 **View/Text + `nsh/base`
Button + `Collapsible` + NSH `Scroll`** 实现。根为 `role="navigation"` 的隐藏滚动
条 `Scroll`（`scrollbar={false}`、`bounces={false}`，读屏名 `Sidebar navigation` /
`侧边导航`，`ariaLabel` / `accessibilityLabel` 可覆盖），内部 16pt 间距的分组列。

**分组与行**：每个分组标签（可选，折叠时隐藏）为 13pt/500 `tone-ink-muted`（行高
18），左右 10pt、下 4pt；分组内条目纵向间距 2pt。展开行是 33pt 高的 base
`Button`：左右 10pt、上下 6.5pt、10pt 圆角，透明底，内容两端对齐 gap 8：

- 左侧（`leadingStyle`，相对定位 `zIndex: 1`）：14pt 图标（`icon` 传内置
  Lucide 名称时渲染 14pt `ToneIcon`，激活 `tone-ink` / 其余 `tone-ink-muted`；
  也可传任意 JSX 原样渲染）+ 14pt/500 单行截断标签（行高 20；激活或悬停
  `tone-ink`，其余 `tone-ink-secondary`）。
- 右侧（`trailingStyle`）：可选徽章药丸（6pt 圆角、`tone-bg-subtle` 底、6/2pt
  内边距、12pt/500 等宽 `tone-ink-secondary` 文本）与可选 13pt 箭头（1.5 绝对描边，
  `tone-ink-faint`；展开时 LTR 转 90°，RTL 镜像后转 −90°，过渡为 240ms
  `springSnappyFallback`，减少动态时 120ms out）。

**激活与悬停浮层**：激活行绘制绝对定位的 `tone-bg-selected` 填充（10pt 圆角、
连续圆角曲线），悬停非激活行绘制 `tone-bg-hover` 填充；二者都通过
NSH `sharedElement` + `sharedTransition`（`SIDEBAR_NAV_SPRING`：`{ type:
"spring", stiffness: 520, damping: 38, mass: 0.9 }`）在行之间平滑移动，减少动态 /
instant 时原位挂载。

**父子项**：条目带非空 `children` 时成为可展开父项。展开模式下父行带
`expanded` 无障碍状态；按压父行只切换展开（不调用 `onSelect`），子菜单用
`nsh/base` `Collapsible`（`reveal` 原生弹簧高度）开出：`marginStart: 16`、
`marginTop: 2`、1pt `borderStart`（`tone-border`）、`paddingStart: 10`、子行
gap 2。子行为 27pt 高 base `Button`：左右 8pt、上下 4.5pt、10pt 圆角，13pt/500
单行截断标签（行高 18），右侧可选纯文本徽章（13pt 等宽 `tone-ink-muted`）。
激活子项为 `tone-bg-selected` 底 + `tone-ink` 标签，非激活为透明底 +
`tone-ink-secondary` 标签，悬停时 `tone-bg-hover` + `tone-ink`；按压调用
`onSelect(sub.id)`。当 `activeId` 落到某个子项时（包括由外部受控更新），父级
自动展开且父行显示激活浮层；手动折叠激活子项的父级会保持折叠，直到 `activeId`
再次变化才会重新自动展开。子项行带 `accessibilityState.current = "page"`。

**折叠轨**（`collapsed`）：分组标签、行标签、徽章、箭头和子菜单面板隐藏；
根宽度由容器决定，每行 32pt 高（`controlHMd - 4`）、水平居中，仅显示 14pt 图标。
行 `accessibilityLabel` 设为条目名，叶子仍保留 `current="page"`；触控平台给
32pt 行加 6pt hitSlop 补足 44pt。叶子包裹 `ToneTooltip`（右侧、`delay={280}`、
`wrapperStyle alignSelf: stretch`）。带子项的父行交给 `TonePopover`：右侧、
`align="start"`、`offset={10}`、宽 192pt、卡片内边距 6pt / gap 2pt，标题为
13pt/600 `tone-ink-muted`（8/4pt 内边距），子行 30pt 高（8/6pt 内边距、13pt/500、
10pt 圆角，激活 `tone-bg-selected` + ink，悬停 `tone-bg-hover` + ink，触控补足
44pt）；选择子项调用 `onSelect`、清除悬停并关闭飞出层；Escape / 外部按压关闭，
折叠父行始终显示激活浮层。展开时若飞出层打开会自动关闭。

```tsx
import { signal } from "nsh";
import { ToneSidebarNav } from "nsh-tone";

function Sidebar() {
  const active = signal("inbox");
  return (
    <ToneSidebarNav
      activeId={active()}
      onSelect={active.set}
      groups={[
        {
          label: "Workspace",
          items: [
            { id: "inbox", label: "Inbox", icon: "bell", badge: 4 },
            {
              id: "projects",
              label: "Projects",
              icon: "layers",
              children: [
                { id: "website", label: "Website" },
                { id: "mobile", label: "Mobile", badge: 2 },
              ],
            },
            { id: "settings", label: "Settings", icon: "settings" },
          ],
        },
      ]}
    />
  );
}
```

## 类型

```ts
export interface ToneSidebarNavSubItem {
  id: string;
  label: string;
  badge?: string | number;
}

export interface ToneSidebarNavItem {
  id: string;
  label: string;
  icon?: ToneIconName | JSX.Element;
  badge?: string | number;
  children?: ReadonlyArray<ToneSidebarNavSubItem>;
}

export interface ToneSidebarNavGroup {
  label?: string;
  items: ReadonlyArray<ToneSidebarNavItem>;
}
```

## API — ToneSidebarNav

`ToneSidebarNav`（别名 `SidebarNav`、`SidebarNavProps`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `groups` | `ReadonlyArray<ToneSidebarNavGroup>` | — | 分组定义（响应式）；`label` 折叠时隐藏 |
| `activeId` | `string` | — | 激活行或子项 id（响应式）；命中父项子项时父行也高亮 |
| `onSelect` | `(id: string) => void` | — | 选中叶子行、子项或飞出子项时回传 id；应用拥有 `activeId` |
| `collapsed` | `Live<boolean \| undefined>` | `false` | 折叠成图标轨（工具提示 + 飞出子菜单） |
| `ariaLabel` | `string` | `Sidebar navigation` / `侧边导航` | 导航地标读屏名（优先） |
| `accessibilityLabel` | `string \| null` | — | NSH 别名（`ariaLabel` 未设时生效） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 文案与方向语言；`zh*` → 中文地标名；RTL 基础语言（ar/he/fa/ur/…）设置根 `direction: rtl` 并镜像箭头 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根 `Scroll` 样式 |
| `class` / `className` | `string` | — | 根 `Scroll` 附加类名 |
| `testID` | `string` | — | 根为 `testID`；分组 `${testID}-groups`、`-group-${index}`、`-group-label-${index}`；条目 `${testID}-item-${id}`、`-label`、`-badge`、`-badge-text`、`-icon`、`-chevron`；浮层 `${testID}-active` / `-hover`；子菜单面板 `${testID}-sub-${parentId}`、子行 `${testID}-sub-${subId}`、`-label`、`-badge`；飞出层 `${testID}-flyout-${parentId}`、`-header`；工具提示 `${testID}-tooltip-${id}`（触发器 `-trigger`，气泡标签 `-label`） |

`ToneSidebarNavSubItem`、`ToneSidebarNavItem`、`ToneSidebarNavGroup` 同时以
`SidebarNavSubItem` / `SidebarNavItem` / `SidebarNavGroup` 别名导出。

## Look 导出（`looks/sidebar-nav.ts`）

- `SidebarNavLookOptions { collapsed?, rtl?, style? }`、`SidebarNavRowState { collapsed? }`、`SidebarNavTextState { active?, hovered? }`、`SidebarNavSubRowState { active?, hovered?, flyout? }`
- `SIDEBAR_NAV_SPRING = { type: "spring", stiffness: 520, damping: 38, mass: 0.9 }`
- `sidebarNavLook(options)` 返回：`collapsed`、`rtl`、`rootStyle`（根方向 + 列 + 合并 `style`）、`groupsStyle`（16pt gap、宽 100%）、`groupStyle`（gap 4）、`groupLabelWrapStyle`（10/4pt）、`groupLabelStyle`（13pt/500、行高 18、muted）、`itemsStyle`（gap 2）、`rowStyle(state)`（33pt 展开行 / 32pt 折叠方行，10pt 圆角，透明底，micro 颜色过渡）、`rowFocusVisibleStyle`（双环焦点）、`rowHitSlop(isCollapsed)`（折叠行补足 44pt）、`overlayMotion`（仅完整动态为 true）、`activeSurfaceStyle` / `hoverSurfaceStyle`（绝对 inset-0、10pt 圆角、continuous 曲线、`tone-bg-selected` / `tone-bg-hover`、`pointerEvents: "none"`）、`leadingStyle` / `trailingStyle`（相对 zIndex 1）、`iconWrapStyle`、`iconSize`（14）、`iconTint(active)`、`labelStyle(state)`（14pt/500、行高 20、单行截断、hover/active 升墨）、`badgeStyle` / `badgeTextStyle`（药丸 + 12pt/500 等宽）、`chevronStyle(open)`（14pt 盒，旋转 + RTL 镜像，240ms `springSnappyFallback`）、`chevronTint`、`chevronSize`（13）、`subPanelStyle`（16/2pt 缩进、1pt `borderStart`、10pt `paddingStart`、gap 2）、`flyoutStyle`（内边距 6 / gap 2）、`flyoutHeaderWrapStyle`（8/4pt）、`flyoutHeaderStyle`（13pt/600、行高 20、muted）、`subRowStyle(state)`（27/30pt 行、10pt 圆角、active/hover/透明底、micro 过渡）、`subRowFocusVisibleStyle`、`subRowHitSlop(flyout)`、`subLabelStyle(state)`（13pt/500、行高 18、单行截断）、`subBadgeStyle`（13pt 等宽 muted）。

## 行为与无障碍

- **受控选中**：`ToneSidebarNav` 不修改 `activeId`；点击叶子行、子项、飞出子项
  都只调用 `onSelect(id)`。点击带子项的父行（展开态）只切换展开，不触发
  `onSelect`。折叠态父行按压由 base `Popover` 触发器接管，打开或关闭飞出层。
- **自动展开**：初始与每次 `activeId` / `groups` 变化时，拥有激活子项的父项
  自动展开；手动折叠该父项不会被立刻重新展开，下一次 `activeId` / `groups`
  变化才会重新评估。子项点击后父项保持展开。
- **无障碍**：根 `role="navigation"` + 地标名；行与子行为 `role="button"`。
  展开叶子在 `activeId` 匹配时带 `accessibilityState.current = "page"`；父行
  通过 base `Button` 的 `expanded` 暴露 `aria-expanded`（折叠态父行由
  base `Popover` 触发器报告 `expanded` false/true）。折叠态行有显式
  `accessibilityLabel`（条目名），展开态由可见标签与徽章文本组成名称（如
  `Inbox 4`、`Billing Pro`）；自定义 JSX 图标中的文本也会进入名称（如
  `A Docs`）。激活与悬停浮层对读屏隐藏（`accessible={false}`、
  `accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`）。
  子菜单面板没有 id 字符串形式的 `aria-controls`（NSH `accessibilityControls`
  接受 `ViewRef`，不接字符串 id），展开状态由 `expanded` 表达。
- **键盘与焦点**：base `Button` 提供 Tab 焦点、Enter/Space 激活与双环焦点
  （`focusRing()`）；base `Popover` 提供 Escape 关闭；base `Collapsible` 原弹簧
  展开在减少动态下自动退化，content 关闭后卸载。
- **工具提示**：折叠叶子悬停约 280ms 后在右侧显示 `ToneTooltip`（默认 6pt 偏移、
  8pt 边距），移出隐藏；不拦截行按压。
- **触控**：折叠行与所有子行（展开面板与飞出层）带 `hitSlop` 把 32/27/30pt 目标
  扩到 44pt；展开主行保持 33pt 布局不加 slop。
- **主题与语言**：颜色全部来自 `tone-*` token；`locale` 的 `zh*` 切换地标名；
  RTL 基础语言在根设置 `direction: rtl`，逻辑缩进 / `borderStart` / `paddingStart`
  自动镜像，箭头以 `rotate(-90deg) scaleX(-1)`（展开）/ `scaleX(-1)`（收起）翻转。

## 测量（900pt 桌面、平台 linux、浅色）

- 展开基础（240pt 宽，Workspace 4 项 + Manage 2 项，Inbox 激活、Projects 有子项）：
  根 `role="navigation"` 名 `Sidebar navigation`；根宽 240、高 253；六行均高 33、
  10pt 圆角；Inbox 读屏名 `Inbox 4`、`current="page"`；Projects 名 `Projects`、
  `expanded: false`、无 `current`；Billing 名 `Billing Pro`。
- 激活浮层 `#09090b0f`、圆角 `[10,10,10,10]`，与 Inbox 行同 x/y；悬停成员行出现
  `#09090b0a` 浮层并与行同 y，标签由 `#323236ff` 升到 `#09090bff`，移出后浮层消失、
  标签恢复 `#323236ff`；悬停激活行不显示悬停浮层。
- 组标签 13pt/500、行高 18、`#505056ff`；行标签 14pt/500、行高 20，激活
  `#09090bff`、非激活 `#323236ff`；图标 14×14（位于行 x+10，标签 x=行 x+32）；
  徽章药丸 `#fafafaff`、圆角 6、高 20、宽 19，文本 12pt/500 `#323236ff`；项目
  箭头 14×14 位于徽章右侧。
- 按压 Members → `active members · log select members`，激活浮层移到 Members 行，
  Members `current="page"`、Inbox 无 `current`，标签颜色互换。
- 嵌套（Projects 含 Website / Mobile 2，初始 `activeId="mobile"`）：父行
  `expanded: true`、无 `current`；Mobile 子行名 `Mobile 2`、`current="page"`；
  父行激活浮层与父行同 y。子菜单面板 x = 父行 x+16、宽 224、高 56；子行 x =
  面板 x+11、宽 213、高 27。激活子行底 `#09090b0f`，非激活透明底，悬停
  `#09090b0a`；子标签 13pt/500、行高 18，激活 `#09090bff`、其余 `#323236ff`；
  子徽章 13pt `#505056ff`。按压父行 → `expanded: false`、日志保持 `none`、面板
  卸载；外部把 `activeId` 设为 Website 后面板重新展开、父行 `expanded: true`、
  Website `current="page"`、Mobile 无 `current`，底互换；按压 Website 记录
  `select website`；再次折叠父行后外部切到 Mobile 会重新展开。
- 折叠轨（60pt 宽）：根 60×216；Inbox 行 60×32，激活浮层 60×32 `#09090b0f`；
  组标签、行标签与徽章均不渲染；Inbox 读屏 `name/label` 均 `Inbox`、
  `current="page"`；Projects 读屏名 `Projects`，`expanded: false`（打开飞出层后
  `true`）。悬停成员行出现 60pt 宽 `#09090b0a` 浮层；280ms 后右侧工具提示出现，
  文本 `Members`，气泡 x = 根右缘 + 6，底 `#ffffffff`、边 `#e8e8ebff`、圆角 6。
  按压 Projects 打开飞出层：x = 根右缘 + 10、宽 192，标题 `Projects` 13pt/600
  `#505056ff`；子行高 30，非激活透明底，悬停 Website `#09090b0a` + 标签
  `#09090bff`。按压 Mobile → `active mobile · log select mobile`，飞出层关闭、
  Projects `expanded: false`，激活浮层移到 Projects 行（60×32）、父行无
  `current`；再次打开时 Mobile 子行底 `#09090b0f`、标签 `#09090bff`、
  `current="page"`，Website 透明；Escape 关闭飞出层。折叠叶子 Inbox / Members
  按压即选中并记录。
- 中文地标 `侧边导航`；RTL（`locale="ar"` + 显式 `ariaLabel="التنقل الجانبي"`）
  根名取 `ariaLabel`，Inbox 标签 x 大于徽章 x（内容镜像），激活浮层
  `#09090b0f`；自定义 JSX 图标 `A` 渲染且 Docs 行读屏名 `A Docs`、`current="page"`。
- 深色：根底 `#0a0a0bff`，激活浮层 `#ffffff1a`，激活标签 `#fafafaff`、非激活
  `#d4d4d8ff`、组标签 `#b4b4baff`，徽章底 `#121213ff`、文本 `#d4d4d8ff`，
  激活子行底 `#ffffff1a`、标签 `#fafafaff`；悬停浮层 `#ffffff11`；切回浅色
  恢复激活浮层 `#09090b0f`。
- 窄屏（390pt，根内边距 16 → 内容宽 358）：导航宽 358；超长 Inbox 标签保持单行
  高 20 且右缘不超过行右缘（行宽 358），读屏名保留完整文案；子菜单面板宽 342
  （358−16）、子行宽 331（再减 1pt 边与 10pt 内边距）；按压 Website 状态变为
  `active website`。

## 与 Tone 的差异

- **无 Framer Motion / LayoutGroup**：Tone 用 `motion` `layoutId` + `LayoutGroup`
  让激活与悬停浮层在行间做 spring 布局动画；NSH Tone 用 `sharedElement` +
  `sharedTransition`（`SIDEBAR_NAV_SPRING`）达成相同 spring 移动，减少动态 /
  instant 时原位挂载（无位移）。箭头旋转用 CSS `transform` 过渡 +
  `springSnappyFallback`（240ms，减少动态 120ms out），不是 Framer spring。
- **子菜单展开**：Tone 为 `ToneCollapse`（`unmountOnExit`）包 div；NSH Tone 用
  `nsh/base` `Collapsible` 的原生弹簧 `reveal`（减少动态自动关闭弹簧），关闭后
  卸载内容。子树外观（缩进、起始边框、间距、子行样式）保持一致。
- **首版布局/滚动**：Tone 根为裸 `<nav>`；NSH Tone 根为隐藏滚动条的纵向
  `Scroll`（`scrollbar={false}`、`bounces={false}`）包 16pt 分组列，便于在受限
  高度侧栏中滚动；未启用边缘渐隐。
- **悬停实现**：Tone 主行用 Framer 共享悬停浮层、子行用 CSS `hover:`；NSH Tone
  主行用信号驱动的共享浮层，子行也用同一信号写入（`hoveredId` 子键）得到确定
  的 `tone-bg-hover` + 升墨，过渡仍为 micro 颜色过渡。
- **折叠轨飞出层与提示**：Tone 用 `ToneTooltipProvider`（全局 280ms 延迟 /
  80ms 关闭延迟），折叠根整体包 provider；NSH Tone 给每个折叠叶子单独传
  `ToneTooltip delay={280}`（关闭延迟沿用 base Tooltip 默认），飞出层用
  `TonePopover`（右侧、`offset=10`、宽 192、内边距 6 / gap 2）受控开关。
- **无障碍差异**：Tone 给展开父行加 `aria-controls={subGroupId}`；NSH
  `accessibilityControls` 只接受 `ViewRef` 而不接字符串 id，因此省略
  `aria-controls`，保留 `expanded`。折叠父行的 `aria-expanded` 由 base
  `Popover` 自动附加（Tone 在该状态下未设）；子行没有 `data-slot`，改用稳定
  `testID`。子菜单面板、工具提示和飞出层的读屏/测试 id 更完整。
- **RTL**：Tone 用逻辑 class（`ms-4`、`border-s`、`ps-2.5`）加
  `tone-rtl-flip`；NSH Tone 在根设 `direction: rtl`，使用逻辑
  `marginStart` / `paddingStart` / `borderStart*` 并组合
  `rotate(-90deg) scaleX(-1)` 镜像箭头。
- **其它**：新增 `ariaLabel` / `accessibilityLabel`、`locale`（`Live`）、
  `style` / `class` / `className`、`collapsed` 可为响应式 `Live`、完整 `testID`
  派生；`icon` 接受 `ToneIconName` 或 JSX（Tone 仅 ReactNode）；`badge`
  接受 `string | number`（主行与子行）；无 ref 转发、无 `key` prop。
