---
title: 渐进模糊
description: ToneProgressiveBlur —— Tone UI 的可选滚动边缘羽化层，适配为 NSH View（`nsh/base` View）：纵向边缘（`top` / `bottom`）渲染 Tone 的四层阶梯雾化（绝对填充 View，`backdropFilter` 模糊 0.5 / 1.5 / 4+135% / 8+150%，方向遮罩不透明至 75/50/30/14%、渐隐于 100/82/62/44%）；横向边缘（`left` / `right`）渲染单条着色带（宽 = `height`，表面色 78% → 透明渐变、不透明 → 透明遮罩，`subtle` 4pt 或 `regular` / `strong` 8pt 背景模糊）；`intensity="subtle"` 将整层降为 0.72 不透明度；默认 `edge="top"` / `height=56` / `intensity="regular"`；无背景滤镜平台（Linux、终端、GPUI）去掉切片并改为同方向表面色洗色（82% → 52% 处 42% → 透明，默认 `tone-bg` 或 `color` 属性）。
order: 146
group: core
---

# 渐进模糊

`ToneProgressiveBlur` 是 Tone 的**可选滚动边缘羽化辅助层**（目录名 Progressive Blur 渐进模糊，导出 `ToneProgressiveBlur`，注册项 `glass`；源码注释：*strictly an opt-in scroll-edge feathering helper, not default UI glass*）。把它作为 `position: relative` 且裁剪的滚动容器的最后一个子节点挂载，它位于内容之上，在某一贴边处把内容渐隐。在 NSH 上，`looks/progressive-blur.ts` 承载方向 / 强度归一化、切片表、遮罩、着色 / 洗色渐变与样式；`ui/progressive-blur.tsx` 渲染一个 `View` 根与最多四个切片 `View`（桶 A：View）。项目缺口实测已确认渐进模糊可由多层 `backdropFilter` + `maskImage` 组合实现、无背景滤镜平台用洗色回退，无需 fork 改动。此条目未新增图标（子集仍为 59）。

`looks/progressive-blur.ts` 导出类型、常量、纯函数与 `progressiveBlurLook`；`ui/progressive-blur.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根带（纵向） | `position: absolute`、`left: 0`、`right: 0`、`top: 0`（`top`）或 `bottom: 0`（`bottom`）、高度来自属性（默认 56，或百分比字符串）、`zIndex: 10`、`opacity` 1（regular / strong）或 0.72（subtle）、`pointerEvents: "none"`、`userSelect: "none"`、`overflow: "hidden"`；无背景滤镜平台的根另带回退 `backgroundImage` 洗色 |
| 纵向切片（`-slice-0` … `-slice-3`） | 四个绝对填充 View（`left / right / top / bottom 0`、`pointerEvents: "none"`），仅在支持背景滤镜的平台渲染。切片 0：`blur(0.5pt) saturate(100%)`，遮罩 `linear-gradient(<dir>, black 0%, black 75%, transparent 100%)`；切片 1：`blur(1.5pt) saturate(100%)`，black 50% → transparent 82%；切片 2：`blur(4pt) saturate(135%)`，black 30% → transparent 62%；切片 3：`blur(8pt) saturate(150%)`，black 14% → transparent 44% |
| 方向 | `<dir>` 为 `to bottom`（top）、`to top`（bottom）、`to right`（left）、`to left`（right） |
| 洗色回退（纵向、无背景滤镜） | 根上 `linear-gradient(<dir>, surface@0.82 0%, surface@0.42 52%, surface@0 transparent 100%)`（默认 `tone-bg`，可用 `color` 覆盖）；不渲染切片子节点 |
| 根带（横向） | `position: absolute`、`left: 0`（`left`）或 `right: 0`（`right`）、`top: 0`、`bottom: 0`、宽度来自属性（默认 56）、`zIndex: tone-z-sticky`（20）、`opacity` 0.72（subtle）/ 1、`pointerEvents: "none"`、`userSelect: "none"`、`backgroundImage` 为 `linear-gradient(<dir>, surface@0.78 0%, transparent 100%)`（默认 `tone-bg`，可用 `color` 覆盖）、`maskImage` 为 `linear-gradient(<dir>, black 0%, transparent 100%)`，支持背景滤镜平台另加 `backdropFilter: blur(4pt) saturate(100%)`（subtle）或 `blur(8pt) saturate(100%)`（regular / strong） |
| 无障碍 | 根与切片对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`）；该带不含文本且永不拦截指针 |

## 逻辑与行为

- **常量**：`PROGRESSIVE_BLUR_EDGES`（`top / bottom / left / right`）、`PROGRESSIVE_BLUR_INTENSITIES`（`subtle / regular / strong`）、`PROGRESSIVE_BLUR_DEFAULT_EDGE = "top"`、`PROGRESSIVE_BLUR_DEFAULT_INTENSITY = "regular"`、`PROGRESSIVE_BLUR_DEFAULT_HEIGHT = 56`、`PROGRESSIVE_BLUR_SUBTLE_OPACITY = 0.72`、`PROGRESSIVE_BLUR_VERTICAL_Z = 10`、`PROGRESSIVE_BLUR_SLICES`、`PROGRESSIVE_BLUR_HORIZONTAL_BLUR = { subtle: 4, regular: 8, strong: 8 }`、`PROGRESSIVE_BLUR_HORIZONTAL_TINT_ALPHA = 0.78`、`PROGRESSIVE_BLUR_FALLBACK_STOPS = [{0, 0.82}, {52, 0.42}, {100, 0}]`。
- **归一化**：`resolveProgressiveBlurEdge`（未知 → `top`）、`resolveProgressiveBlurIntensity`（未知 → `regular`）、`resolveProgressiveBlurHeight`（正有限数字按 pt、`N%` 字符串透传、其余 → 56）、`isVerticalProgressiveBlurEdge`、`progressiveBlurDirection`、`progressiveBlurOpacity`。
- **切片与遮罩**：`progressiveBlurSliceFilter(slice)` 返回 `toneBackdropFilter(blurPx, saturate)`（如 `blur(4pt) saturate(135%)`）；`progressiveBlurSliceMask(edge, slice)` 构造方向遮罩；`progressiveBlurLook().sliceStyle(index)` 将越界索引钳到表两端。
- **横向带与回退**：`progressiveBlurHorizontalTint(edge, bg?)`（78% 表面色 → 透明，默认 `tone-bg`）、`progressiveBlurHorizontalMask(edge)`、`progressiveBlurFallbackWash(edge, bg?)`（82% → 52% 处 42% → 透明，默认 `tone-bg`）与 `progressiveBlurUsesSlices()`（与 `glassBackdropSupported()` 一致：Linux、终端与 GPUI 为假）。
- **Look**（`progressiveBlurLook(options)`）：解析 `edge`、`intensity`、`height`、`color`（洗色 / 着色底色，默认 `tone-bg`）、`vertical`、`backdropSupported`、`mode`（`"slices"` 纵向 + 背景滤镜、`"wash"` 纵向回退、`"band"` 横向）、`sliceCount`（切片时 4，否则 0）、`opacity`、`rootStyle()`、`sliceStyle(index)`；附加 `style` 最后合并。
- **组件**：`ToneProgressiveBlur` 以 `look.rootStyle()` 渲染根 `View`，并在 `sliceCount > 0` 时渲染四个同级切片 `View`（`-slice-0` … `-slice-3`）。`edge` / `intensity` / `height` 通过闭包响应；无状态与事件。
- **与目录元数据的偏差**：Tone 目录属性表写默认 `edge="bottom"`、`height=64`，而 `glass.tsx` 模块源码默认 `edge="top"`、`height=56`；此处实现模块源码取值。
- **差异说明**：切片是由 look 设置样式的子 `View`（绝对填充 + `backdropFilter` + `maskImage`），而非 `.tone-edge-blur-slice` CSS 类子元素（单 div 的 `::before` / `::after` 双层变体与 `:has(> .tone-edge-blur-slice)` 覆盖无需实现）；`-webkit-mask-image` 前缀由 NSH 在 Web 输出；不处理 `data-tone-progressive-blur` / `data-tone-surface="solid"` / `prefers-reduced-transparency` / `prefers-contrast` 属性（由平台回退决定切片或洗色；带始终为装饰层）；横向带的模糊经 `toneBackdropFilter(... saturate(100%))`（TONE-023 要求滤镜经 finishes）；`class` / `className` / `testID` / `style` 为 NSH 新增。同模块的 `ToneScrollHeader` 为独立注册条目（`scroll-header`）。

## 无障碍

- 该带纯属装饰：根与切片对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），不暴露角色或标签，不接收指针事件，不可聚焦；其下内容保留自身的无障碍树与文本。

## API —— `ToneProgressiveBlur`

| 属性 | 类型 | 说明 |
|---|---|---|
| `edge` | `"top" \| "bottom" \| "left" \| "right" = "top"` | 羽化贴边方向（模块源码默认；目录写 `bottom`） |
| `intensity` | `"subtle" \| "regular" \| "strong" = "regular"` | `subtle` 降至 0.72 不透明度（横向 4pt）；`regular` / `strong` 保持 1（横向 8pt；纵向四层切片三者相同） |
| `height` | `number \| string = 56` | 渐变带厚度：正数 pt 或 `N%` 字符串；非法值回退 56 |
| `color` | `string` | 渐变带背后的表面色（洗色回退与横向着色），默认 `tone-bg` |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；切片渲染时加 `-slice-0` … `-slice-3` |
| `style` | `ViewStyle` | 最后合并的根附加样式 |

### testID 后缀

- 根带：裸 `testID`。
- 纵向切片（仅平台支持背景滤镜且方向为 `top` / `bottom` 时）：`-slice-0`、`-slice-1`、`-slice-2`、`-slice-3`。

## Look 导出与纯函数

`packages/tone/src/looks/progressive-blur.ts`：

- 类型：`ToneProgressiveBlurEdge`、`ToneProgressiveBlurIntensity`、`ProgressiveBlurLookOptions`、`ProgressiveBlurSlice`。
- 常量：`PROGRESSIVE_BLUR_EDGES`、`PROGRESSIVE_BLUR_INTENSITIES`、`PROGRESSIVE_BLUR_DEFAULT_EDGE`、`PROGRESSIVE_BLUR_DEFAULT_INTENSITY`、`PROGRESSIVE_BLUR_DEFAULT_HEIGHT`、`PROGRESSIVE_BLUR_SUBTLE_OPACITY`、`PROGRESSIVE_BLUR_VERTICAL_Z`、`PROGRESSIVE_BLUR_SLICES`、`PROGRESSIVE_BLUR_HORIZONTAL_BLUR`、`PROGRESSIVE_BLUR_HORIZONTAL_TINT_ALPHA`、`PROGRESSIVE_BLUR_FALLBACK_STOPS`。
- 函数：`resolveProgressiveBlurEdge`、`resolveProgressiveBlurIntensity`、`resolveProgressiveBlurHeight`、`isVerticalProgressiveBlurEdge`、`progressiveBlurDirection`、`progressiveBlurOpacity`、`progressiveBlurSliceFilter`、`progressiveBlurSliceMask`、`progressiveBlurHorizontalTint`、`progressiveBlurHorizontalMask`、`progressiveBlurFallbackWash`、`progressiveBlurUsesSlices`、`progressiveBlurLook(options)`（响应式 `edge`、`intensity`、`height`、`color`、`vertical`、`backdropSupported`、`mode`、`sliceCount`、`opacity`、`rootStyle()`、`sliceStyle(index)`）。
- `packages/tone/src/ui/progressive-blur.tsx` 另导出 `ToneProgressiveBlur`、`ToneProgressiveBlurProps`、`ProgressiveBlur` / `ProgressiveBlurProps` 别名与默认导出，并重导出上述常量、函数与类型。
