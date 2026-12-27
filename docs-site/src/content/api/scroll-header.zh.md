---
title: 滚动吸顶玻璃栏
description: "ToneScrollHeader —— Tone UI 的滚动感知吸顶玻璃栏，适配为 NSH View（`nsh/base` View）：`header` 地标在静止时贴齐透明（透明底与透明底线；`borderedAtRest` 时显示 `tone-border-subtle` 底线），一旦 `scrollY > threshold`（默认 8，取自模块源码）即凝为实底铬条纸面（`tone-bg`、1pt `tone-rail` 底线、bar 细线阴影），`blur={false}` 时改为素面 `tone-bg` + 1pt `tone-border`；`sticky`（默认）以 `position: sticky`、`top: 0`、`zIndex: tone-z-header`（30）吸顶，最小高 48pt；`progressiveBlur` 在滚动时挂载两层顶部羽化（blur 2.5pt saturate 135% 遮罩至 45%；blur 10pt saturate 150% 自 28% 渐隐至 74%），无背景滤镜平台改为 `tone-bg` 洗色。"
order: 147
group: core
---

# 滚动吸顶玻璃栏

`ToneScrollHeader` 是 Tone 的**滚动感知吸顶玻璃栏**（目录名 Scroll Header 滚动吸顶玻璃栏，导出 `ToneScrollHeader`，注册项 `glass`）。Tone 把它渲染为 `<header>`：静止时贴齐、不可见，滚动后（`data-scrolled="true"`）转为实底 `.tone-glass-bar` 纸面，以 `--tone-dur-surface`（220ms，`out`）过渡背景 / 边框 / 阴影，并可挂载 `.tone-edge-blur-top`。在 NSH 上，`looks/scroll-header.ts` 承载阈值与滚动判定、两层羽化规格、遮罩、滤镜、表面令牌与样式；`ui/scroll-header.tsx` 渲染带 `role="header"` 的 `View` 与最多两层背景羽化（桶 A：View）。渐进羽化在无背景滤镜平台复用 `ToneProgressiveBlur` 的 `tone-bg` 洗色回退。此条目未新增图标（子集仍为 59）。

NSH 没有 DOM window 滚动事件，也没有可同步读取 `scrollTop` 的 HTML ref：请传入滚动 `Scroll` 的 `onScroll` 驱动的响应式 `scrollY`（与 `ToneToc` 相同惯例）。`scrollTarget`、`scrollTargetRef` 与 `scrollRef` 为兼容性接受。

`looks/scroll-header.ts` 导出类型、常量、纯函数与 `scrollHeaderLook`；`ui/scroll-header.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根吸顶栏 | 带 `role="header"` 的 `View`：`flexDirection: row`、`alignItems: center`、`width: 100%`、`flexShrink: 0`、`minHeight: 48`（`min-h-12`）、仅 1pt 底线，附加 `style` 最后合并；`transitionProperty: "background-color, border-color, box-shadow"`、时长 220ms（`TONE_DURATIONS.surface`）、`out` 缓动，受减弱 / 瞬时动效约束 |
| 定位 | `sticky`（默认）：`position: "sticky"`、`top: 0`、`zIndex: tone-z-header`（30）；`sticky={false}`：`position: "relative"` |
| 静止 | `backgroundColor: "transparent"`、`borderBottomColor: "transparent"`、无阴影 |
| 静止且 `borderedAtRest` | 底保持透明；`borderBottomColor: tone-border-subtle`（浅色 `#09090b0e` / 深色 `#ffffff0f`） |
| 已滚动且 `blur`（默认） | 铬条纸面：`tone-bg` 底（浅色 `#ffffffff` / 深色 `#0a0a0bff`）、`tone-rail` 底线（`#09090b11` / `#ffffff14`）、`finishes.glass.barShadow`（浅色 `0 1px 0 0 #09090b0a` / 深色 `0 1px 0 0 #ffffff0f`） |
| 已滚动且 `blur={false}` | `tone-bg` 底、`tone-border` 1pt 底线（颜色 `#e8e8ebff` / `#262629ff`）、无阴影 |
| 渐进羽化边缘（`-edge`，`progressiveBlur` 且已滚动时） | 绝对填充（`left / right / top / bottom 0`）、`pointerEvents: "none"`、`userSelect: "none"`、对无障碍隐藏。支持背景滤镜平台：两个切片 View（`-edge-slice-0`、`-edge-slice-1`）——层 0 `blur(2.5pt) saturate(135%)`，遮罩 `linear-gradient(to bottom, black 0%, black 45%, transparent 100%)`；层 1 `blur(10pt) saturate(150%)`，遮罩 `linear-gradient(to bottom, black 0%, tone-ink@0.72 28%, transparent 74%)`。无背景滤镜平台：不渲染切片，根带 `progressiveBlurFallbackWash("top")`（`tone-bg` 82% → 52% 处 42% → 透明） |

## 逻辑与行为

- **常量**：`SCROLL_HEADER_MIN_HEIGHT = 48`、`SCROLL_HEADER_DEFAULT_THRESHOLD = 8`（模块源码；目录属性表写 12）、`SCROLL_HEADER_RULE_WIDTH = 1`、`SCROLL_HEADER_TRANSITION_PROPERTY = "background-color, border-color, box-shadow"`、`SCROLL_HEADER_EDGE_LAYERS`（两层：`{ blurPx: 2.5, saturate: 135, solidPercent: 45, midAlpha: 1, midPercent: 45, fadePercent: 100 }` 与 `{ blurPx: 10, saturate: 150, solidPercent: 0, midAlpha: 0.72, midPercent: 28, fadePercent: 74 }`）。
- **阈值**（`resolveScrollHeaderThreshold`）：有限非负数透传，其余为 8。**滚动判定**（`isScrollHeaderScrolled(scrollY, threshold)`）：`scrollY > threshold`（恰好等于阈值仍在静止；非有限 → 假）。
- **羽化遮罩与滤镜**（`scrollHeaderEdgeMask(layer, alphaColor)`、`scrollHeaderEdgeFilter(layer)`）：层 0 输出两段 black → transparent 遮罩；层 1 经 `tone-ink@0.72`（28%）渐隐至 74% 透明；滤镜经 `toneBackdropFilter`（`blur(2.5pt) saturate(135%)`、`blur(10pt) saturate(150%)`）。
- **表面令牌**（`scrollSurfaceStyle(scrolled, blurred, borderedAtRest)`）：即上表；`scrollHeaderLook().surface()` 按当前响应式状态返回同一结果。
- **Look**（`scrollHeaderLook(options)`）：解析 `sticky`、`threshold`、`blur`、`progressiveBlur`、`borderedAtRest`、`scrollY`、`scrolled`、`edgeVisible`（`progressiveBlur && scrolled`）、`edgeSliceCount`（支持背景滤镜平台且可见时 2，否则 0）、`backdropSupported`、`rootStyle()`、`edgeStyle()`、`edgeSliceStyle(index)`（索引钳制）；附加 `style` 最后合并。
- **组件**：`ToneScrollHeader` 以 `look.rootStyle()` 渲染根 `View`（`role="header"`），在 `edgeVisible()` 时渲染 `-edge` View（对无障碍隐藏）及其切片（`edgeSliceCount > 0` 时），最后渲染 `children`。全部对属性响应式（`scrollY`、各布尔开关）；无内部状态或事件。
- **目录元数据偏差**：Tone 目录属性表写默认 `threshold` 12，而 `glass.tsx` 模块源码默认 8；此处实现模块源码取值并记入文档。
- **差异说明**：NSH 无 DOM window / 滚动目标滚动事件——`scrollY` 由 Scroll 的 `onScroll` 驱动（同 `ToneToc`），`scrollTarget` / `scrollTargetRef` / `scrollRef` 仅为兼容性接受；吸顶栏为带 `role="header"` 的 `View` 而非 `<header>`；羽化背景层为子 View（`-edge-slice-0/1`）而非 `.tone-edge-blur-top` 的 `::before` / `::after` 伪元素，无背景滤镜平台在 `-edge` 根上用洗色渐变；不处理 `data-scrolled` / `data-progressive-blur` / `data-tone-glass-edge` / `data-tone-surface="solid"` / `prefers-reduced-transparency` 属性；`class` / `className` / `testID` / `style` / `scrollY` / `scrollRef` 为 NSH 新增。

## 无障碍

- 根为 `header` 地标（`role="header"`）；子文本按顺序朗读（如 `Tone Studio`）。不可聚焦；除非子节点带文本，否则自身无标签。
- 羽化边缘根与切片对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），不接收指针事件。

## API —— `ToneScrollHeader`

| 属性 | 类型 | 说明 |
|---|---|---|
| `scrollY` | `number = 0` | 响应式内容滚动偏移（由滚动 `Scroll` 的 `onScroll` 传入）；`scrollY > threshold` 时凝为玻璃栏 |
| `scrollTarget` | `unknown` | 为兼容性接受；不用于检测 |
| `scrollTargetRef` | `unknown` | 为兼容性接受（`scrollTarget` 别名） |
| `scrollRef` | `ScrollRef \| null` | 为兼容性接受：发出 `scrollY` 的内容 `Scroll` ref（亦可用于程序化 `scrollTo`） |
| `sticky` | `boolean = true` | 吸顶到滚动视口顶部（`sticky`、top 0、z 30）；false 保持流内（`relative`） |
| `threshold` | `number = 8` | 凝为玻璃栏所需的滚动距离（模块源码默认；目录写 12） |
| `blur` | `boolean = true` | 滚动后使用实底玻璃纸面；false 使用素面 `tone-bg` + `tone-border` |
| `progressiveBlur` | `boolean = false` | 滚动时在栏上方挂载顶部羽化（两层背景层或洗色回退） |
| `borderedAtRest` | `boolean = false` | 静止时保留 `tone-border-subtle` 细底线 |
| `children` | `JSX.Element \| JSX.Element[] \| string` | 栏内容行 |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；羽化加 `-edge`、`-edge-slice-0`、`-edge-slice-1` |
| `style` | `ViewStyle` | 最后合并的根附加样式 |

### testID 后缀

- 根吸顶栏：裸 `testID`。
- 羽化边缘（仅在 `progressiveBlur` 且已滚动时）：`-edge`；支持背景滤镜平台另有 `-edge-slice-0` 与 `-edge-slice-1`。

## Look 导出与纯函数

`packages/tone/src/looks/scroll-header.ts`：

- 类型：`ScrollHeaderLookOptions`、`ScrollHeaderEdgeLayer`。
- 常量：`SCROLL_HEADER_MIN_HEIGHT`、`SCROLL_HEADER_DEFAULT_THRESHOLD`、`SCROLL_HEADER_RULE_WIDTH`、`SCROLL_HEADER_TRANSITION_PROPERTY`、`SCROLL_HEADER_EDGE_LAYERS`。
- 函数：`resolveScrollHeaderThreshold`、`isScrollHeaderScrolled`、`scrollHeaderEdgeMask`、`scrollHeaderEdgeFilter`、`scrollSurfaceStyle`、`scrollHeaderLook(options)`（响应式 `sticky`、`threshold`、`blur`、`progressiveBlur`、`borderedAtRest`、`scrollY`、`scrolled`、`edgeVisible`、`edgeSliceCount`、`backdropSupported`、`surface()`、`rootStyle()`、`edgeStyle()`、`edgeSliceStyle(index)`）。
- `packages/tone/src/ui/scroll-header.tsx` 另导出 `ToneScrollHeader`、`ToneScrollHeaderProps`、`ScrollHeader` / `ScrollHeaderProps` 别名与默认导出，并重导出上述常量、函数与类型。
