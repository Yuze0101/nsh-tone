---
title: Morph Card 形变卡片
description: ToneMorphCard — Tone UI 的共享元素形变卡片（bucket C：View/Text + NSH Dialog + sharedBounds + LayoutAnimation 弹簧）：`.tone-card` 触发卡（14pt 标题、13pt 等宽 tabular meta、14pt muted 摘要、可选角标）展开为居中悬浮对话框（popover 纸面、22pt 连续圆角、shadowPopover，16pt 视口留白，最大宽 384/448/512/576）；全动效下经 Dialog 根内两阶段 sharedBounds 克隆（320/34/1 gentle 弹簧，370ms 落定）滑移并交叉淡化内容；源/目标宽高比差异超过 1.25× 自动切换 clip/scale 防拉伸（0.96→1 / 0.97 退出）；scrim 180/120ms、详情上移 6pt + 40ms stagger；减弱动效 120ms 淡入淡出、瞬时直切；role dialog、焦点陷阱与归还、Esc/返回/遮罩/关闭钮关闭、受控 open、RTL、深浅色 token。
order: 103
group: core
---

# Morph Card 形变卡片

`ToneMorphCard` 是 Tone 的共享元素形变卡片：一张 `.tone-card` 触发卡
点击后展开为居中的悬浮对话框。NSH 上用 **View/Text + `nsh/base`
`Dialog` + `sharedBounds` 弹簧**实现（bucket C）。

**触发卡**：`.tone-card` 表面——`tone-bg-card`、1pt `tone-border`、16pt
（`radii.lg`）连续圆角、`cardP` 内边距（20pt）、`shadowCard`、`text-start`。
头栏横排两端对齐（间距 8pt、顶部对齐）：左侧信息栈（间距 2pt）为标题
（14pt `caption` / 600 / `tone-ink`、行高 22.68、单行截断）与可选 meta
（13pt `sm` / 400 / `tone-text-muted`、等宽字体、tabular 数字、行高 21.06、
单行截断），右侧为可选角标。头栏下方 10pt 为摘要（14pt / 400 / muted、
行高 22.68；字符串经样式化 `Text`，JSX 原样渲染）。触发卡整体是
`role="button"`、可聚焦，`accessibilityState = { hasPopup: true, expanded:
false }`，无障碍名称由标题、meta、角标与摘要文本合成；悬停加深边框为
`tone-border-hover` 并换 `shadowSm`（160ms 过渡），完整动效下按压缩放
0.99，焦点显示双环（`shadowCard` + `focusRing()`）。

**对话框**：NSH `Dialog`（`animation="none"`、`role="dialog"`、名称取自
`title` 或 `accessibilityLabel`、`autoFocus={false}`）承载全窗口层
（16pt 视口留白、内容居中）。后方是 `tone-scrim` 遮罩（浅色
`rgba(9,9,11,0.24)`、深色 `rgba(0,0,0,0.58)`），按遮罩关闭；面板为悬浮纸面
——`tone-bg-popover`、1pt `tone-border`、22pt（`radii.xl`）连续圆角、
`shadowPopover`、`width: 100%` 与 `maxWidth`（sm 384 / md 448 / lg 512 / xl
576，默认 md）、裁剪内容、视口窄时由 16pt 留白收窄。面板头栏 24pt
左右、20pt 上、16pt 下内边距、间距 12pt、底部 1pt `tone-border` 细线：左侧
信息栈（间距 2pt）为标题（15pt `base` / 600 / ink、行高 24.3、不截断）与
同级 meta（13pt 等宽 muted）；右侧操作簇（间距 8pt）为角标与 28×28pt
ghost `icon-sm` 关闭按钮（6pt 圆角、14pt `x` 字形、1.5 绝对线宽、悬停
`tone-bg-hover`、按压 0.98、焦点环，名称「关闭」/ "Close"，任意 `zh*`
读中文）。详情区 24pt 左右、16pt 上下内边距，正文 14pt / 400 / secondary、
行高 22.68（字符串样式化，JSX 原样渲染）。点击面板空白处不会关闭对话框。

```tsx
import { signal } from "nsh";
import { ToneMorphCard } from "nsh-tone";

function AuditCards() {
  const open = signal(false);
  return (
    <ToneMorphCard
      id="token-audit"
      title="Design token audit"
      meta="Updated today"
      summary="Unified optical tokens and keyboard polish across every surface."
      detail="All semantic colour, radius, shadow and motion parameters derive from a single schema."
      open={open()}
      onOpenChange={open.set}
    />
  );
}
```

## API — ToneMorphCard

`ToneMorphCard`（默认导出；别名 `MorphCard`，props 类型
`ToneMorphCardProps` / `MorphCardProps`，内容类型 `ToneMorphCardContent` /
`MorphCardContent`，宽度类型 `ToneMorphCardMaxWidth` / `MorphCardMaxWidth`，
模式类型 `ToneMorphCardMode` / `MorphCardMode`，阶段类型
`ToneMorphCardPhase` / `MorphCardPhase`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `id` | `string` | — | 本卡片共享边界键（组件实例内自动加作用域前缀） |
| `title` | `string` | — | 触发卡与对话框标题；对话框无障碍名称（除非 `accessibilityLabel`） |
| `meta` | `string` | — | 标题下 13pt 等宽 tabular muted 元数据 |
| `summary` | `string \| JSX.Element` | — | 触发卡摘要；字符串样式化，JSX 原样渲染 |
| `detail` | `string \| JSX.Element` | — | 展开对话框正文；字符串样式化，JSX 原样渲染 |
| `badge` | `string \| JSX.Element` | — | 头栏右侧角标（卡片与对话框均显示）；字符串样式化为 13pt/500 secondary |
| `open` | `Live<boolean \| undefined>` | — | 受控打开状态；不传时组件自管 |
| `onOpenChange` | `(open: boolean) => void` | — | 触发卡打开或关闭请求（关闭钮/遮罩/Esc/返回）时回调；受控外部改 `open` 不触发 |
| `maxWidth` | `Live<"sm" \| "md" \| "lg" \| "xl" \| undefined>` | `"md"` | 对话框面板最大宽度 384/448/512/576pt |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 关闭文案（任意 `zh*` →「关闭」，否则 "Close"）与 RTL 语言推断 |
| `rtl` | `Live<boolean \| undefined>` | 由 `locale` 推断 | 强制 RTL 方向与头栏镜像（NSH 新增） |
| `className` / `class` | `string` | — | 根包装附加类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根包装样式（NSH 新增；常用于设宽度） |
| `accessibilityLabel` | `string \| null` | — | 覆盖触发卡与对话框的无障碍名称 |
| `testID` | `string` | — | 根/触发卡 testID；后缀见下 |

`maxWidth`、`locale`、`rtl`、`style` 与 `open` 接受值或响应式 getter
（`Live<T>`）。

testID 后缀：`-root`（外层包装）、`-dialog`（Dialog 宿主）、`-layer`、
`-backdrop`、`-source`（布局模式源克隆）、`-panel`、`-panel-header`、
`-panel-title`、`-panel-meta`、`-panel-badge`、`-panel-actions`、`-close`、
`-detail`；触发卡本身即 `testID`，其内部为 `-header`、`-title`、`-meta`、
`-badge`、`-summary`。

## Look 导出（`looks/morph-card.ts`）

- **类型**：`ToneMorphCardMaxWidth`（`"sm" | "md" | "lg" | "xl"`）、
  `ToneMorphCardMode`（`"layout" | "clip"`）、`ToneMorphCardPhase`
  （`"closed" | "pre" | "open" | "closing"`）、`MorphCardRect { x, y, width,
  height }`、`ToneMorphCardLookOptions { maxWidth?, locale?, rtl?, style? }`。
- **常量**：`MORPH_CARD_WIDTH_PX = { sm: 384, md: 448, lg: 512, xl: 576 }`、
  `MORPH_CARD_MAX_ASPECT_DELTA = 1.25`、`MORPH_CARD_SCRIM_PADDING = 16`、
  `MORPH_CARD_MIN_VIEWPORT_WIDTH = 320`、`MORPH_CARD_MAX_HEIGHT_RATIO =
  0.72`、`MORPH_CARD_MIN_TARGET_HEIGHT = 320`、`MORPH_CARD_TARGET_GROWTH =
  1.45`、`MORPH_CARD_MIN_SOURCE_WIDTH = 80` /
  `MORPH_CARD_MIN_SOURCE_HEIGHT = 40`、`MORPH_CARD_CLIP_ENTER_SCALE = 0.96`、
  `MORPH_CARD_CLIP_EXIT_SCALE = 0.97`、`MORPH_CARD_DETAIL_ENTER_OFFSET = 6`、
  `MORPH_CARD_DETAIL_EXIT_OFFSET = 4`、`MORPH_CARD_STAGGER_MS = 40`、
  `MORPH_CARD_ENTER_PHASE_MS = 16`、`MORPH_CARD_GENTLE_SPRING = { type:
  "spring", stiffness: 320, damping: 34, mass: 1 }`、
  `MORPH_CARD_SPRING_SETTLE_MS = 370`、`MORPH_CARD_EXIT_MS = 120`、
  `MORPH_CARD_REDUCED_MS = 120`、`MORPH_CARD_PRESS_SCALE = 0.99`。
- **纯函数**：
  - `resolveMorphCardMaxWidth(maxWidth?)` —— 合法四档原样返回，否则 `"md"`。
  - `resolveMorphCardWidth(maxWidth?)` —— 对应 384/448/512/576。
  - `resolveMorphCardCloseLabel(locale?)` —— 任意 `zh*` →「关闭」，其余
    "Close"。
  - `resolveMorphCardMode(sourceWidth, sourceHeight, viewportWidth,
    viewportHeight, maxWidth?)` —— 源小于 80×40 或非有限 → `"layout"`；
    否则按 `targetW = min(max(320, viewportWidth − 32), widthPx)`、
    `targetH = min(viewportHeight × 0.72, max(sourceHeight × 1.45, 320))`
    估算目标比例，源/目标宽高比任一方差超过 1.25× → `"clip"`，否则
    `"layout"`。
- **`morphCardLook(options)`** 暴露 getter/方法：`maxWidth`、`maxWidthPx`、
  `isZh`、`rtl`、`isRtl`、`closeLabel`、`motionState`、`reduced`、`instant`、
  `sharedMotion`、`rootStyle`、`cardStyle`、`placeholderStyle`、
  `triggerHoverStyle`、`triggerActiveStyle`、`triggerFocusVisibleStyle`、
  `cardHeaderStyle`、`infoStackStyle`、`titleStyle`、`metaStyle`、
  `summaryStyle`、`summaryWrapStyle`、`trailingStyle`、`badgeTextStyle`、
  `dialogStyle`、`layerStyle`、`scrimStyle`、`scrimMotionStyle(phase)`、
  `panelStyle`、`panelMotionStyle(phase, shared)`、`panelHeaderStyle`、
  `panelTitleStyle`、`panelMetaStyle`、`panelTrailingStyle`、`detailStyle`、
  `detailTextStyle`、`detailMotionStyle(phase, shared)`、`sourceStyle(rect)`、
  `closeButtonStyle`、`closeHoverStyle`、`closeActiveStyle`、
  `closeFocusVisibleStyle`、`closeHitSlop`、`closeGlyphSize`、
  `closeGlyphTint`。

## 行为与无障碍

- **两阶段 sharedBounds 展开**（完整动效、且宽高比守卫选 `layout`）：
  1. 触发卡按压调用 `onOpenChange(true)`，测量触发卡窗口矩形
     （`ViewRef.measure()` 的 `pagePosition` 与 `bounds.size`）并计算模式。
  2. `pre` 阶段：`Dialog` 打开（`animation="none"`、`autoFocus={false}`），
     全窗口层先渲染不可访问的**源克隆**卡片，绝对定位在触发卡矩形上，
     带 `sharedBounds` 键与 `MORPH_CARD_GENTLE_SPRING`；原触发卡变为
     `opacity: 0; pointerEvents: none` 的占位保留布局高度并从无障碍树隐藏。
  3. 下一帧（`MORPH_CARD_ENTER_PHASE_MS = 16ms`）进入 `open` 阶段：源克隆
     换成面板 View，携带同一 `sharedBounds` 键与弹簧。NSH 在同一个
     Dialog 布局根内配对两个 View：边界从卡片矩形滑到居中面板，圆角从
     16pt 过渡到 22pt，旧/新内容交叉淡化；`open` 时把焦点移到关闭钮。
  4. 布局模式关闭：`open` → `closing` 阶段在 `Dialog` 内把面板换成位于
     触发卡矩形的源克隆（同一 `sharedBounds` 键反向配对）；遮罩 120ms
     淡出；等待 gentle 弹簧落定 370ms 后置 `closed` 卸载 Dialog，触发卡
     重新可见。
- **防拉伸守卫（clip 模式）**：源/目标宽高比差异超过 1.25× 时（例如
  480×120 宽条卡或 360×600 窄视口下的 260×188 卡）不挂 `sharedBounds`。
  面板淡入并从 0.96 缩放到 1（220ms `out`），详情内容自下方 6pt 上移并
  延迟 40ms（160ms `out`）；关闭时面板淡出并缩到 0.97（110ms `exit`）、
  详情下移 4pt 退出；遮罩 180ms `out` 淡入、120ms `exit` 淡出；120ms 后
  卸载。未复刻 `clip-path: inset()` 的圆角裁切过渡，只保留缩放/透明度。
- **受控 `open`**：`open` 变为 true 时同样测量并播放展开（包括外部按钮
  设置，且不调用 `onOpenChange`）；外部或内部使其变为 false 时播放收起。
  触发卡打开或关闭钮/遮罩/Esc/返回请求关闭都调用 `onOpenChange`；关闭后
  仅在 `open` 实际为 false 时卸载。
- **减弱/瞬时动效**：减弱动效下不创建源克隆也不滑移，面板在目标位置以
  120ms 透明度淡入/淡出，关闭无克隆；瞬时动效直接显示/卸载（0ms）。
- **关闭途径**：关闭钮、遮罩按压、Escape 与 Android 返回（`Dialog`
  `onCancel`）。`Dialog` 的 `closeOnEscape` / `closeOnBackdropPress` /
  `closeOnSwipe` 均设为 false，避免原生提前隐藏面板，收起动画由本组件
  按阶段驱动；`role="dialog"` 与名称由 `Dialog` 提供。面板与遮罩为
  `accessible={false}` 且遮罩从无障碍树隐藏；面板自身吞掉按压避免穿透
  到遮罩。
- **焦点**：打开后在面板出现时把焦点移到关闭钮（键盘焦点环可见）；NSH
  Dialog 提供模态焦点陷阱（Tab 仅在对话框内循环）与关闭后的焦点归还
  （触发卡）。关闭期间触发卡占位不可聚焦/不可访问，卸载后恢复
  `role="button"`、`focusable`、`accessibilityState { hasPopup: true,
  expanded: false }` 与完整名称。
- **RTL**：`locale` 属 RTL 基础语言（ar/he/iw/fa/ur/ps/sd/ug/yi）或显式
  `rtl` 时，卡片/面板 `direction: rtl`；头栏主序镜像（关闭钮位于左侧、
  信息栈靠右）、文本起始对齐。
- **深浅色 token**：触发卡 `#ffffffff` → `#171719ff`、边框 `#e8e8ebff` →
  `#262629ff`、卡片阴影 `#09090b09/#09090b06` → `#00000052`；面板
  `#ffffffff` → `#1d1d20ff`、边框同上、阴影
  `#09090b0d/#09090b1c` → `#0000008f/#00000057`；遮罩
  `rgba(9,9,11,0.24)`（`#09090b3d`）→ `rgba(0,0,0,0.58)`（`#00000094`）；
  ink `#09090bff` → `#fafafaff`；secondary `#323236ff` → `#d4d4d8ff`；
  muted `#505056ff` → `#b4b4baff`；悬停边框 `#717176ff`。

## 实测（1000×900 桌面指针视口）

- **触发卡**：基本卡 260×188 于 (20,65)；内容从 (41,86) 起，头栏 218×46
  （标题 183×22、meta 183×22、角标 27×14 于 x232、摘要 218×90 于 y142）；
  圆角 16pt、1pt 边框、`shadowCard` 两层（`#09090b09`、`#09090b06`）；标题
  14/600 行高 22.68 ink，meta 13/400 行高 21.06 等宽 muted，摘要 14/400
  行高 22.68 muted。悬停边框 `#717176ff`、`shadowSm`（y4 blur10 spread−3
  `#09090b0f`）；键盘焦点 5 层阴影（`shadowCard` + 白 2pt / ink 4pt /
  ink 18% 6pt 焦点环）。中文卡 260×143 于 x300（摘要 218×45）；RTL 卡
  260×166 于 x580（摘要 218×68）；受控卡 280×166 于 (20,269)（角标字符串
  22×21）；宽条卡 480×120 于 (320,269)；xl 卡 240×189 于 (300,451)；
  JSX 槽卡 260×129 于 (20,451)。
- **md 展开**：面板 448×186 居中于 (276,357)，22pt 圆角，
  `shadowPopover`（y2 blur6 spread−1 `#09090b0d`、y12 blur28 spread−8
  `#09090b1c`）；头栏 446×84 于 (277,358)，标题 323×24 于 (301,378)
  15/600 行高 24.3，meta 323×21 于 (301,404) 13/400 行高 21.06 等宽，
  关闭钮 28×28 于 (671,378) 6pt 圆角，角标 JSX 保留；详情 446×100 于
  (277,442)，正文 14/400 行高 22.68 secondary `#323236ff`。遮罩满窗口
  `#09090b3d`。点击面板本体不关闭；按关闭钮记录 `basic:true|basic:false`，
  立即在触发卡矩形出现反向克隆 `-source`（20,65,260×188，面板卸载），
  约 370ms 后 Dialog 卸载、触发卡恢复 opacity 1 与无障碍按钮。
- **clip 守卫**：宽条卡展开面板 448×144 于 (276,378)；Esc 关闭时无
  `-source` 克隆（面板就地退出）；遮罩按压关闭记录
  `wide:true|wide:false|wide:true|wide:false`。中文 sm 卡面板 384×164 于
  (308,368)，关闭钮名称「关闭」，Esc 收起。
- **受控 / 宽度 / RTL / JSX**：外部按压打开受控卡不写日志；lg 面板
  512×164 于 (244,368)（角标字符串 22×21 于 x673 y393）；按关闭钮记录
  `controlled:false` 并随父级 `open=false` 收起。xl 面板 576×164 于
  (212,368)（头栏 574）。RTL 面板 448×142 于 (276,379)：关闭钮在左侧
  (301,400)，标题块在右侧 (341,400,358 宽)。JSX 摘要/详情文本原样渲染。
- **键盘**：Tab×2（scheme → 基本卡）出现 5 层焦点环；Enter 打开，关闭钮
  自动聚焦（3 层环：白 2pt / ink 4pt / ink 18% 6pt），空格关闭并记录
  `basic:false`；焦点归还触发卡，Enter 再次打开；Tab 保持焦点在对话框内
  的关闭钮；Escape 关闭并归还焦点；整个打开期间触发卡无障碍节点为 null。
- **减弱动效**：打开无 `-source` 克隆、面板直接居中出现并淡入到 opacity 1
  （遮罩 opacity 1），Esc 关闭无克隆并卸载。
- **深色**：触发卡 `#171719ff`、边框 `#262629ff`、阴影单层 `#00000052`；
  面板 `#1d1d20ff`、边框 `#262629ff`、阴影 `#0000008f/#00000057`；遮罩
  `#00000094`；标题 `#fafafaff`、meta `#b4b4baff`、详情 `#d4d4d8ff`；
  圆角 16/22pt 不变。

## 与 Tone 的差异

- **无 motion/react 的 `layoutId` / `LayoutGroup` / `AnimatePresence`**：
  Tone 用 `motion.div layoutId` 在同一 DOM 树内 morph（含每个标题/meta 的
  `layout="position"` 键）并用 `AnimatePresence` 处理退出；NSH 共享元素
  只在同一布局根内配对，而 `nsh/base` `Dialog` 是独立布局根，无法跨根
  配对。本实现因此在 Dialog 内先用一帧不可见的源克隆卡片（定位在触发卡
  测量矩形上）再换为面板，以 `sharedBounds` + gentle 弹簧完成边界/圆角
  过渡与内容交叉淡化（标题不单独做 position 位移动画）。遮罩与详情的
  透明度过渡用样式过渡实现，未使用 `AnimatePresence` 的退出保持（延时
  卸载替代）。源克隆与面板在同一 Dialog 根内，且原生 `Dialog` 的焦点
  陷阱/归还/模态语义得以保留。
- **无 clip-path 动画**：Tone 的 clip 守卫用 `clipPath: inset(6% 4% …)`
  配合缩放；NSH 动画透明度与缩放（0.96→1、0.97 退出）与详情位移/延迟，
  不插值 `clip-path`。`sharedBounds` 的角半径插值与内容交叉淡化仍由平台
  处理。
- **无 `data-tone-morph-mode` DOM 属性**：NSH 不写任意 `data-*`；模式选择
  逻辑以纯函数 `resolveMorphCardMode` 导出并决定是否创建源克隆（布局
  模式关闭时有 `-source` 克隆，clip 模式无）。受控外部打开也会重新运行
  宽高比守卫（Tone 仅触发按钮点击时运行）。
- **无 React Portal / `useDialogA11y` / DOM ref**：由 `nsh/base` `Dialog`
  提供模态层、`role="dialog"`、名称、焦点陷阱、焦点归还与
  Escape/Android 返回的 `onCancel`；不转发 DOM ref、rest 属性或
  `aria-*`。`closeOnEscape/closeOnBackdropPress/closeOnSwipe` 关闭，以便
  自管反向 morph 后再卸载。背景通过 Dialog 模态与触发卡
  `accessibilityElementsHidden` / `importantForAccessibility=
  "no-hide-descendants"` 隐藏（不手动给兄弟节点写 `inert`）。
- **Props / 导出**：保留 Tone 的 `id`、`title`、`meta`、`summary`、
  `detail`、`badge`、`open`、`onOpenChange`、`maxWidth`、`locale`、
  `className`，NSH 新增 `rtl`、`class`、`style`、`testID`、
  `accessibilityLabel` 与 `Live` 响应式 `open`/`maxWidth`/`locale`/`rtl`/
  `style`；别名导出 `MorphCard`、`MorphCardProps`、
  `MorphCardMaxWidth`、`MorphCardMode`、`MorphCardPhase`。
- **Locale / RTL**：Tone 仅 `"zh"`/`"zh-tw"` 为中文；NSH 将所有 `zh*` 视为
  中文（`isChineseLocale`）并把 RTL 基础语言（或显式 `rtl`）映射为方向
  与头栏镜像。
- **JSX `summary`/`detail`/`badge`**：Tone 的 JSX 节点继承 Tailwind 文本
  样式；NSH 把 JSX 原样放入对应容器（`summary`/`detail` 不自动套用 14pt
  字号与颜色，`badge` 不自动居中），需调用方自行用样式化 `Text`；字符串
  仍由组件按上述字号、颜色与行高样式化。
- **关闭按钮**：使用 `nsh/base` `Button` + ghost `icon-sm` look 构建
  （28×28pt 指针、6pt 圆角、14pt `x` 字形、3 层焦点环），行为与 ToneButton
  ghost icon-sm 一致，并可直接 `ref.focus()` 接收初始焦点；触发卡支持
  原生 Space/Enter 打开（Tone 手动处理 keyDown）。
- **初始打开**：`open` 初始为 true 时直接以面板状态挂载（无入场 morph），
  与 Tone 初始 `portalActive` 一致；外部受控打开播放完整入场。
