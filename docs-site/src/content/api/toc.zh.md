---
title: Table of Contents 文档目录
description: ToneToc — Tone UI 的文档目录（bucket B：View + Scroll + scrollValue 思路）：显式 items、10 + depth×12 缩进、13pt/400 行（触摸 14pt / 44pt）、active/hover 浮层与 sharedElement 弹簧指示器、徽章药丸、desktop 隐藏滚动条 Scroll + 滚动监听（offsets + 响应式 scrollY + scrollRef 跳转）、窄屏 sticky 玻璃触发条 + ToneSheet 触摸目录、中文/英文文案、RTL、深色 token。
order: 81
group: core
---

# Table of Contents 文档目录

`ToneToc` 是 Tone 的页内目录（ScrollSpy outline），在 NSH 上以 **View/Text +
`nsh/base` Button + NSH `Scroll`** 实现。根为 `role="navigation"` 地标（读屏名
默认取解析后的标题 `On this page` / `本页目录`，可被 `ariaLabel` /
`accessibilityLabel` 覆盖；标题为 `null` 时回退 `Table of contents` /
`页内目录`）。**NSH 没有 DOM 标题扫描**，因此 `items` 必须显式传入；`items`
为空数组时组件不渲染任何内容。

**桌面目录**：可选标题行（12pt `menu` 图标 + 13pt/500 `tone-ink-muted` 文本，
行高 18；左右 10pt、下 8pt；`title={null}` 隐藏），下方是隐藏滚动条的纵向
`Scroll`（`scrollbar={false}`、`bounces={false}`，`flexGrow: 0`、`flexShrink: 1`
以适应受限高度），内含 2pt 间距的行列（`role="list"`）。

每一行是 base `Button`，`role="link"`；`activeId` 命中时带
`accessibilityState.current = "location"`。行样式：

- `position: relative`、宽度 100%、两端对齐、gap 8、10pt 圆角、continuous 曲线、
  透明底；`paddingStart: 10 + depth × 12`、`paddingEnd: 10`、
  `paddingVertical: 6`（触控 8），触控行 `minHeight: 44`。行高随内容为 30pt
  （无徽章）或 32pt（徽章行高 20）。
- 标签 13pt/400 `tone-ink-secondary`（行高 18），激活 500 `tone-ink`，非激活悬停升色到
  `tone-ink`（字重仍 400）；单行截断（`numberOfLines: 1`）。触控行标签为
  14pt/400（行高 20），激活 500。
- 可选徽章：6pt 圆角药丸、`tone-bg-subtle` 底、6/2pt 内边距、12pt/500 等宽
  `tone-ink-muted`（行高 16，高 20），位于尾部；空字符串不渲染。
- 激活行绘制绝对定位的 `tone-bg-selected` 指示器（10pt 圆角、continuous、
  `pointerEvents: "none"`），通过 NSH `sharedElement` + `sharedTransition`
  （`TOC_INDICATOR_SPRING`：`{ type: "spring", stiffness: 520, damping: 38,
  mass: 0.9 }`）在行间移动；桌面与触控列表使用不同共享键
  （`toc-<instance>-d-indicator` / `-m-indicator`）。减少动态 / instant 时原位
  挂载。非激活行悬停时该行底直接填 `tone-bg-hover` 且标签升 `tone-ink`
  （110ms out 颜色过渡）。

**深度解析**：`resolveTocItemDepth` 优先使用有限数值 `depth`（向下取整并夹在
0..3）；否则用 `level − minLevel`（`minLevel` 为所有带 `level` 条目的最小值，
没有则 2），同样夹在 0..3；都没有则 0。`paddingStart = 10 + depth × 12`；
RTL 语言在根设置 `direction: rtl`，逻辑 `paddingStart` 自动镜像到右侧。

**滚动监听与跳转（NSH 适配）**：Tone 通过 DOM `IntersectionObserver` 监听标题；
NSH 没有 DOM/IntersectionObserver，`scrollValue` 也只是 UI 线程动画值（只能异步
`getValue()`，没有 JS 订阅）。因此 ToneToc 提供显式滚动监听接口：

- `offsets?: ReadonlyArray<number>`：与 `items` 按索引对齐的内容 Y 偏移（pt，
  例如由内容区各节 `onLayout`/常量给出）；
- `scrollY?: number`：内容 `Scroll` 当前滚动偏移的响应式值（由内容 Scroll 的
  `onScroll={(e) => y.set(e.offset.y)}` 写入）；
- `scrollRef?: ScrollRef`：内容 `Scroll` 的 ref。

当 `scrollY` 与 `offsets` 都存在时，效果在 `scrollY` / `offsets` / `items` /
`scrollOffset` 变化时计算激活项：**按列表顺序最后一个满足 `offset ≤ scrollY +
scrollOffset` 的条目**（否则首项）；若与当前激活不同且不是最近已上报值，则更新
内部状态（非受控）并调用 `onActiveChange(id)`。`scrollOffset` 默认 80，同时是
滚动监听阈值与跳转偏移：按压条目（包括触摸目录）会先 `setActive` /
`onActiveChange`、调用 `onItemClick(item)`（触摸时并关闭 sheet），随后若
`scrollRef` 与该项 `offset` 都是有限数，则 `scrollRef.scrollTo({ y:
max(0, offset − scrollOffset), animated: !reduced })`（完整动态才平滑，减少动态 /
instant 立即跳转）。点击与监听使用同一阈值，因此点击后目标节正好落在视口
`scrollOffset` 处并保持激活。内容 Scroll 仍可绑定 `scrollValue={animated}` 做
原生滚动联动样式（gallery demo 即如此），但它不驱动 TOC 状态。

**受控与非受控**：未传 `activeId` 时组件拥有内部激活状态；`onActiveChange`
在点击、滚动监听或条目列表变更导致回退时调用（通过 `lastReported` 去重，已
上报的 id 不会重复通知；受控时点击不会修改显示，需应用更新 `activeId`，外部
更新后 `lastReported` 同步；条目变化导致非受控激活项失效时回退首项且不触发
`onActiveChange`）。`onItemClick` 每次点击都调用并传入原始条目对象。

**窄屏 / 移动端**：当 `forceMobileTrigger` 为 true，或 `mobileTrigger !== false`
且 `windowSize().width < 768` 时，根切换为 `position: "sticky"` 的导航地标：
`top: max(8, safeArea.top)`、`zIndex: tone-z-sticky (20)`、根 `direction` 与
用户 `style`。内部为浮层纸面 base `Button`（`glassSurfaceLook("floating")`：
10pt 圆角、1pt `tone-border` 边与实底 `popover` 纸面、`shadowPopover`；`width: 100%`、
`minHeight: 44`、左右 14pt / 上下 8pt、gap 8、双环焦点；`expanded` 反映 sheet
开关）。按钮内容：左侧 14pt `menu` 图标（`tone-ink-muted`）+ 13pt/500 标题
（`tone-ink-muted`；`title={null}` 时显示 `目录` / `Contents`）+ 隐藏读屏的 `/`
（13pt `tone-border-strong`）+ 13pt/500 激活节标题（`tone-ink`、单行截断）；
右侧 14pt `chevron-down`（`tone-ink-muted`），打开时在 160ms out 过渡内旋转
180°。按压打开底部 `ToneSheet`：标题为解析后的标题或回退 `本页目录` /
`On this page`，关闭按钮文案随语言（`关闭` / `Close`），内容为隐藏滚动条
`Scroll`（`maxHeight: max(200, windowSize.height × 0.5)`）包触摸行列表
（`role="list"`、44pt 行、14pt/20 标签、`paddingStart: 10 + depth × 12`、
`paddingEnd: 10`、上下 8pt、10pt 圆角、激活 `tone-bg-selected` 浮层 + 500 ink、
非激活 400 secondary、悬停 `tone-bg-hover` + ink）。点击条目关闭 sheet、清除
悬停并（有 `scrollRef`+`offsets` 时）滚动内容；Escape / 背板按压 / 关闭按钮
经 `ToneSheet` 关闭；布局回到桌面时自动关闭。

**中文文案**：`locale`（`Live`，默认 NSH `locale()`）以 `zh*` 开头时，默认标题为
`本页目录`、`title={null}` 时触发条为 `目录`、地标回退为 `页内目录`、关闭按钮为
`关闭`。英文默认 `On this page` / `Contents` / `Table of contents` / `Close`。
注意 NSH `locale()` 会随系统/浏览器语言变化（例如中文环境 web 上默认显示中文），
需要固定英文时显式传 `locale="en"`。

```tsx
import { signal, type ScrollRef } from "nsh";
import { Scroll } from "nsh";
import { ToneToc, type ToneTocItem } from "nsh-tone";

function DocsPage() {
  const active = signal("overview");
  const scrollY = signal(0);
  const scrollRef = signal<ScrollRef | null>(null);
  const items: ToneTocItem[] = [
    { id: "overview", title: "Overview", depth: 0 },
    { id: "auth", title: "Authentication", depth: 1 },
    { id: "limits", title: "Rate Limits", depth: 1, badge: "v2" },
  ];
  return (
    <View style={{ flexDirection: "row", gap: 16 }}>
      <Scroll
        ref={(node: ScrollRef) => scrollRef.set(node)}
        onScroll={(e) => scrollY.set(e.offset.y)}
        style={{ flex: 1 }}
      >
        {/* sections… */}
      </Scroll>
      <ToneToc
        items={items}
        offsets={[0, 300, 620]}
        scrollY={scrollY()}
        scrollRef={scrollRef()}
        activeId={active()}
        onActiveChange={active.set}
        locale="en"
      />
    </View>
  );
}
```

## 类型

```ts
export interface ToneTocItem {
  id: string;
  title: string;
  /** 嵌套深度，0 起始 */
  depth?: number;
  /** 标题级别（1..6）；depth 省略时按 level − minLevel 换算 */
  level?: number;
  badge?: string;
}
```

## API — ToneToc

`ToneToc`（别名 `Toc`、`TocProps`；`ToneTocItem` 别名 `TocItem`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTocItem>` | — | 显式目录条目；空数组时不渲染 |
| `activeId` | `string` | — | 受控激活节 id；省略则内部维护 |
| `onActiveChange` | `(id: string) => void` | — | 激活节变化（点击、滚动监听、回退）时回调；去重 |
| `onItemClick` | `(item: ToneTocItem) => void` | — | 每次点击条目（桌面或触摸）回调原条目 |
| `title` | `string \| null` | `On this page` / `本页目录` | 标题与地标默认名；`null` 隐藏桌面标题并改用 `Contents`/`目录` 触发条与 `Table of contents`/`页内目录` 地标名 |
| `offsets` | `ReadonlyArray<number>` | — | 与 `items` 对齐的内容 Y 偏移；启用滚动监听（配 `scrollY`）与自动跳转（配 `scrollRef`） |
| `scrollY` | `number` | — | 响应式内容滚动偏移；与 `offsets` 共同驱动 ScrollSpy |
| `scrollRef` | `ScrollRef \| null` | — | 内容 `Scroll` ref；点击条目时滚动到 `offset − scrollOffset` |
| `scrollOffset` | `number` | `80` | 滚动监听阈值与跳转预留偏移 |
| `mobileTrigger` | `boolean` | `true` | 窄窗口（`width < 768`）自动切到 sticky 触发条 + 底部 sheet |
| `forceMobileTrigger` | `boolean` | `false` | 忽略视口宽度强制使用移动布局 |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 文案语言（`zh*` → 中文）与 RTL 方向判断 |
| `ariaLabel` | `string` | — | 导航地标读屏名（优先于标题与 `accessibilityLabel`） |
| `accessibilityLabel` | `string \| null` | — | NSH 别名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根地标样式 |
| `class` / `className` | `string` | — | 根地标附加类名 |
| `testID` | `string` | — | 根为 `testID`；桌面：`-header`、`-title`、`-scroll`、`-list`、`-item-${id}`（`-label`、`-badge`、`-badge-text`）、`-indicator`；移动：`-trigger`（`-trigger-title`、`-trigger-separator`、`-trigger-active`、`-trigger-chevron`）、`-sheet`（ToneSheet 内容 `${testID}-sheet-content`、标题 `-sheet-title`、关闭 `-sheet-close`）、`-sheet-scroll`、`-sheet-list`；触摸行沿用 `-item-${id}`（桌面与移动互斥渲染） |

## Look 导出（`looks/toc.ts`）

- `TocLookOptions { rtl?, style? }`、`TocRowState { touch, active?, hovered?, depth? }`、`TocLabelState { touch, active?, hovered? }`、`TOC_INDICATOR_SPRING = { type: "spring", stiffness: 520, damping: 38, mass: 0.9 }`
- `tocLook(options)` 返回：`rtl`；`rootStyle(mobile)`（桌面列 `minWidth: 0`；移动 sticky `top: max(8, safeArea.top)` + `zIndex: tone-z-sticky` + 合并 `style`；均含 `direction`）；`headerStyle`（row 居中 gap 6、10pt 水平、下 8pt）、`headerIconSize`（12）、`headerIconTint`（muted）、`headerTextStyle`（13pt/500、行高 18、muted）；`listScrollStyle`（`flexGrow: 0`、`flexShrink: 1`、`minHeight: 0`）、`sheetListScrollStyle`（同前 + `maxHeight: max(200, 窗口高一半)`）、`listStyle`（列 gap 2）；`rowStyle(state)`（30/32pt 桌面行或 44pt 触控行、`paddingStart: 10 + depth×12`、`paddingEnd: 10`、6/8pt 垂直、10pt 圆角 continuous、透明或 `tone-bg-hover`、micro 颜色过渡）；`rowFocusVisibleStyle`（双环焦点）；`labelWrapStyle`（相对 zIndex 1、可收缩、minWidth 0）；`labelStyle(state)`（13pt/14pt、行高 18/20、激活 500 / 其余 400、active/hover ink、单行截断、可收缩）；`indicatorMotion`（非 reduced）；`indicatorStyle`（绝对 inset-0、zIndex 0、10pt 圆角 continuous、`tone-bg-selected`、pointerEvents none）；`badgeStyle`（相对 zIndex 1、6pt 圆角、`tone-bg-subtle`、6/2pt）；`badgeTextStyle`（12pt/500、行高 16、muted、等宽）；`mobileTriggerStyle`（玻璃底 + 10pt 圆角 + 1pt 边 + 14/8pt 内边距 + 44pt minHeight + gap 8）、`mobileTriggerFocusVisibleStyle`；`mobileLeadingStyle`、`mobileIconSize`（14）/`mobileIconTint`、`mobileTitleStyle`（13pt/500、行高 18、muted、不收缩）、`mobileSeparatorStyle`（13pt、行高 18、`tone-border-strong`）、`mobileActiveTitleStyle`（13pt/500、行高 18、ink、单行截断、可收缩）；`mobileChevronWrapStyle(open)`（14pt 盒、0°/180°、160ms out 过渡）、`mobileChevronSize`（14）/`mobileChevronTint`；`scrollAnimated`（非 reduced/instant）。

## 行为与无障碍

- **结构**：桌面根 `role="navigation"` → 可选标题行 → 隐藏滚动条 `Scroll` →
  `role="list"` 行列表 → 每行 base `Button` `role="link"`（激活
  `accessibilityState.current = "location"`），名称由可见标题与徽章文本拼成
  （如 `Rate Limits v2`、`快速概览 v2`）。指示器对读屏隐藏。
- **点击与跳转**：点击先更新激活并回调 `onActiveChange`，再回调 `onItemClick`，
  触摸时关闭 sheet，最后用 `scrollRef.scrollTo` 跳到 `offset − scrollOffset`
  （无 `scrollRef` 或无该项偏移时不自动滚动，应用可在 `onItemClick` 自行处理）。
  受控模式下点击不改变显示，仅上报回调；外部 `activeId` 更新后立即反映。
- **滚动监听**：自适应阈值 `scrollY + scrollOffset`，按条目顺序取最后一个越过
  阈值的节；未越过任何节时取首项。仅 `scrollY`/`offsets`/`items`/`scrollOffset`
  变化触发重算（不会因外部 `activeId` 改变而用旧滚动位置反向覆盖）；
  `lastReported` 去重避免受控应用忽略回调时重复通知。
- **触摸目录**：触发条 44pt 高，展开 `expanded: true`；`ToneSheet` 底部面板标题
  与关闭按钮本地化；触摸行 44pt 高、14pt 字；点击后关闭 sheet 并清除悬停；
  Escape / 背板 / 关闭按钮关闭；布局从移动切回桌面时自动关闭。
- **RTL**：基础 RTL 语言设置根 `direction: rtl`，逻辑 `paddingStart` 自动镜像；
  分隔符与图标不翻转（水平镜像由布局方向处理）。验收中 RTL 深缩进行右缘与行
  右缘相差 `paddingStart`。
- **键盘与焦点**：base `Button` 提供 Tab 焦点、Enter/Space 激活、双环焦点
  （`focusRing()`）；`ToneSheet` 提供对话框焦点与 Escape；桌面列表 `Scroll`
  可滚动长目录（触屏/滚轮）。
- **窄屏**：`width < 768` 自动切换；`mobileTrigger={false}` 保持桌面目录；
  sticky 触发条在滚动时停在 `top: max(8, safeArea.top)`。

## 测量（900pt 桌面、平台 linux、浅色；窄屏 390×700）

- 桌面基础（200pt 宽，4 项 Overview depth0 / Authentication depth1 / Rate Limits
  depth1 badge v2 / Webhooks depth0）：根 `navigation` 名 `On this page`；标题行
  200×18（y=98），列表 y=124；行高 30 / 30 / 32 / 30，10pt 圆角；标签 x=30
  （depth0）与 42（depth1）；激活标签 13pt/500、行高 18、`#09090bff`，非激活
  13pt/400、`#323236ff`；指示器 200×30、`#09090b0f`、圆角 10 与激活行同 y。
  徽章 26×20、`#fafafaff`、圆角 6，文本 12pt/500、行高 16、`#505056ff`；行读屏
  名 `Overview`（current location）、`Authentication`、`Rate Limits v2`、`Webhooks`。
- 悬停 Rate Limits 行底 `#09090b0a`、标签 `#09090b0ff`；移出后底透明、标签恢复
  `#323236ff`。
- 内容 Scroll 360×240（y=327）；Authentication 节初始 y=628。按压
  Authentication → 状态 `y 220 · active auth · active auth · click auth
  Authentication`（300−80=220），该节顶落到视口顶 +80（y=408，±1 取整）；指示器
  移到 y=156（与行同 y）；Authentication 变 500 `#09090b0ff`，Overview 回 400
  `#323236ff`；`current="location"` 转移。滚轮 +250 → y=470 仍 auth（阈值 550）；
  再 +200 → y=670，active 变 limits（阈值 750 ≥ 620），指示器移到 limits 行，
  limits 标签 500 ink；按压 Webhooks → y=860（940−80），active webhooks，指示器
  对齐该行，Webhooks 节顶落到视口 +80（y=408，±1）。
- 深度换算：levels [3,4,5,3] → 标签 x 470 / 482 / 494 / 470（行 x=460），Tokens
  行带 `new` 徽章高 32；混合条目 alpha(depth0) x=690、beta(level3, minLevel3)
  x=690、gamma(level4) x=702、delta(depth3 覆盖 level4) x=726。
- Mixed：`title={null}` 不渲染 `-header`/`-title`；`ariaLabel="Section map"` 生效；
  点击 gamma 后 Simple log `mixed gamma`、gamma current location、指示器 y 对齐。
- 受控：`activeId` 由外部 `overview` 控制时点击 Authentication 记录
  `pick auth · ask auth`（`onItemClick` 与 `onActiveChange` 均触发），但显示仍为
  Overview；外部改为 limits 后 limits `current="location"`、指示器移动。
- RTL（`locale="ar"` + `title="محتويات"`）：地标名 `محتويات`；首行标签右缘 =
  行右缘 − 10，depth1 标签右缘 = 行右缘 − 22。
- 空 `items`：`toc-empty` 不渲染，其他组件不受影响。
- 强制移动触发条（220pt 宽）：高 44；纸面底 `#ffffffff`、圆角 10、边 `1`
  `#e8e8ebff`、popover 阴影；标题 13pt/500 行高 18 `#505056ff`；分隔符 `/`
  `#d4d4d8ff`；激活标题 13pt/500 `#09090b0ff`；按钮读屏名
  `On this page Overview`、`expanded: false`。按压后 sheet 出现（dialog 名
  `On this page`、标题 `On this page`、关闭按钮 `Close`），触发条
  `expanded: true`；sheet 列表 866×182，4 行均 44pt 高、10pt 圆角；激活触摸
  标签 14pt/500 行高 20 `#09090b0ff`，非激活 14pt/400 `#323236ff`；悬停收 limits
  `#09090b0a` + 标签 ink；触摸指示器 866×44 `#09090b0f`。
- 触摸选择 Rate Limits → 状态 `mobile limits · click limits`，sheet 隐藏，触发条
  读屏名 `On this page Rate Limits`、`expanded: false`，激活标题文本 `Rate Limits`
  `#09090b0ff`；再次打开时 limits `current="location"` 且指示器对齐该行；
  Escape 关闭后触发条 `expanded: false`。
- 中文移动：触发条名 `本页目录 快速概览`，触发标题 `本页目录`；sheet 标题
  `本页目录`，关闭按钮 `关闭`；Escape 关闭。中文桌面：地标/标题 `本页目录`，
  概览读屏名 `快速概览 v2`（current location），点击事件回调后激活转移。
- 深色：指示器 `#ffffff1a`；激活标签 `#fafafaff`（500），非激活 `#d4d4d8ff`，
  标题 `#b4b4baff`；徽章底 `#121213ff`、文字 `#b4b4baff`；触发条底 `#1d1d20ff`、
  边 `#3f3f44ff`；触发标题 `#b4b4baff`、激活标题 `#fafafaff`；悬停行
  `#ffffff11`；切回浅色恢复指示器 `#09090b0f`、激活标签 `#09090b0ff`、标题
  `#505056ff`、徽章底 `#fafafaff`。
- 窄屏（390×700）：自动切到移动触发条（x=16、y=16、358×44），桌面列表不渲染；
  `mobileTrigger={false}` 的 `toc-narrow-plain` 仍渲染桌面列表（alpha 行高 30）。
  打开 sheet：列表宽 356、行高 44、标签高 20（14pt/500 `#09090b0ff`）。点击
  Rate Limits → 页面 Scroll 跳到 1272−80=1192，状态 `y 1192 · active limits ·
  click limits`，sheet 关闭，触发条名 `On this page Rate Limits`、激活标题
  `Rate Limits`，Rate Limits 节顶 y=80，触发条 sticky 到 y=8；滚轮 +500 → y=1692
  仍 active limits（阈值 1772），触发条保持 y=8；页面视口高 700。

## 与 Tone 的差异

- **无 DOM 自动扫描 / IntersectionObserver**：Tone 在省略 `items` 时用
  `querySelectorAll("h2,h3,h4")` + `MutationObserver` 自动扫描标题并生成 slug/id，
  并用 `IntersectionObserver`（`rootMargin`）做 ScrollSpy；NSH Tone 没有 DOM，必须
  显式传 `items`，并删去 `containerRef`、`selector`、`rootMargin`；ScrollSpy
  改为显式 `offsets` + 响应式 `scrollY`，阈值为 `scrollY + scrollOffset`（Tone
  fallback 用 `scrollOffset + 32`，Click 跳转仍为 `offset − scrollOffset`，两者
  在 NSH 版保持精确一致）。跳转在提供 `scrollRef` + `offsets` 时通过
  `ScrollRef.scrollTo` 完成，否则由应用的 `onItemClick` 处理（Tone 直接操作
  `window.scrollTo` / 容器 `scrollTo`）。
- **`scrollValue` 的边界**：NSH `scrollValue` 是 UI 线程动画值，只能绑定原生样式
  或通过异步 `getValue()` 读取，没有 JS 订阅回调；因此滚动监听状态来自内容
  `Scroll` 的 `onScroll` → 响应式 `scrollY`，`scrollValue` 可继续绑定在内容
  Scroll 上做原生滚动联动（demo 中已绑定）。分析文档里「toc 滚动监听用
  `scrollValue`」在 JS 状态层不可行，已在本条决策记录中说明。
- **动画实现**：指示器使用 `sharedElement` + `sharedTransition`
  （`TOC_INDICATOR_SPRING`，与 Tone `TONE_SPRING_SNAPPY` 同参数），桌面与触控
  列表用不同键；减少动态 / instant 原位挂载。Tone 用 `LayoutGroup` + `motion`
  `layoutId` + `resolveToneTransition`。悬停底色由行样式（`hoveredId` 信号）直接
  切换而非 CSS `hover:`，过渡为 110ms out。
- **图标**：内置 41 个 Lucide 子集没有 `List`，标题与触发条改用 `menu`（12pt /
  14pt、1.5 绝对描边）；箭头 `chevron-down` 14pt。视觉位置与尺寸一致。
- **移动端**：Tone 用 `useToneIsMobile()` + `ToneSheet`（`side="bottom"`）；NSH
  Tone 用 `windowSize().width < 768`（与 locale-switcher 的 mobileSheet 约定
  一致），`ToneSheet` 标题与关闭文案手动本地化（`关闭`/`Close`），没有
  `triggerToneHaptic` 触觉反馈；sticky 使用 NSH `position: "sticky"` +
  `top: max(8, safeArea.top)` + `zIndex: tone-z-sticky`（Tone 为 CSS sticky
  类）。
- **容器结构**：桌面列表与 sheet 列表都包在隐藏滚动条 `Scroll`
  （`scrollbar={false}`、`bounces={false}`）中，长目录可在受限高度内滚动（sheet
  最高为窗口一半）；Tone 是裸 `<ol>`，不处理列表自身滚动。
- **无障碍差异**：行用 base `Button` + `role="link"` +
  `accessibilityState.current = "location"`（Tone 为 `<a href="#id"
  aria-current="location">` 并 `preventDefault`）；列表为 `role="list"`；移动
  触发条用 base `Button` 的 `expanded`（`aria-expanded`），sheet 为
  `ToneSheet` dialog（标题作读屏名）；无 `data-slot`，改用稳定 `testID`；
  指示器对读屏隐藏。
- **其它**：中文判断为 `zh*` 前缀（Tone 仅 `zh`/`zh-tw`）；新增
  `ariaLabel`/`accessibilityLabel`、`locale`（`Live`）、`style`/`class`/
  `className`、`forceMobileTrigger`、`offsets`/`scrollY`/`scrollRef`、完整
  `testID` 派生；`badge` 仅字符串且空串隐藏；无 ref 转发、无 `key` prop；
  无 hover 触觉。
