---
title: 浮层玻璃
description: "ToneGlass —— Tone UI 的实底优先浮层玻璃表面，适配为 NSH View（`nsh/base` View + `signal`）：`bar` 实底铬条纸面（`tone-bg`、1pt `tone-rail`、`barShadow`）、`floating` 实底 popover 纸面（`popover`、1pt `tone-border` / 深色 `tone-border-strong`、`shadowPopover`）、可选 `media` 磨砂玻璃（`tone-glass-media-bg` / `tone-glass-media-border` / media 阴影、`backdrop-filter: blur(16pt) saturate(145%)`、`clear` / `frosted` / `tinted` 清晰度预设、无背景滤镜平台回退为实底 popover）、none / md / lg / xl / pill 连续圆角阶梯，以及交互式中性光标高光（`tone-glass-glint` 170pt 径向光斑跟随指针、悬停透明度 0.55；`tone-glass-press-glow` 180pt 按压光晕、透明度 1；键盘 Enter / Space 居中于 50% / 50%）与 0.98 按压缩放（按下 90ms、释放 230ms），减弱与瞬时光效下两者均关闭。"
order: 144
group: core
---

# 浮层玻璃

`ToneGlass` 是 Tone 的**实底优先浮层玻璃原语**（目录名 Overlay Glass 浮层玻璃，导出 `ToneGlass`，源模块 `glass`）。Tone 设计宪法把玻璃视为**纸面优先**：`bar` 是清晰的实底铬条（`tone-bg` + 1pt `tone-rail` 边 + bar 细线阴影），不做假磨砂；`floating` 表面是实底 popover 纸面（`popover` + 1pt `tone-border`，深色为 `tone-border-strong`，popover 阴影）；只有直接压在照片、地图或视频之上的可选 `media` 表面才磨砂背后的内容（`backdrop-filter` 配校准色调与实底回退）。在 NSH 上，`looks/glass.ts` 承载层级、清晰度光学表、media 模糊档位、圆角阶梯、高光算法与样式辅助函数；`ui/glass.tsx` 用 `signal` 驱动高光 / 按压状态渲染一个 `View`（`nsh/base`，桶 B：View）。

`looks/glass.ts` 导出类型、常量、纯函数与 `glassLook`；`ui/glass.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。此条目无需新增图标（演示复用已有的 `layers` 图标，子集仍为 59 个）。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根表面 | `View`：`position: relative`、1pt 边框（`borderWidth: 1`）、`overflow: hidden`、按圆角预设的连续圆角，附加 `style` 最后合并 |
| `tier="bar"` | `tone-bg` 底、`tone-rail` 1pt 边（浅色 `#09090b11` / 深色 `#ffffff14`）、`finishes.glass.barShadow`（浅色 `0 1px 0 0 #09090b0a` / 深色 `0 1px 0 0 #ffffff0f`） |
| `tier="floating"`（默认） | `popover` 底（浅色 `#ffffffff` / 深色 `#1d1d20ff`）、`tone-border` 边（浅色 `#e8e8ebff`）或 `tone-border-strong`（深色 `#3f3f44ff`）、`finishes.elevation.shadowPopover`（浅色 `0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c`；深色 `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057`） |
| `media`（支持背景滤镜） | `toneGlassStyle("media", { clarity })`：`tone-glass-media-bg` 底（浅色 `rgba(255,255,255,0.66)` / 深色 `rgba(18,18,20,0.64)`）、`tone-glass-media-border` 边（浅色 `rgba(9,9,11,0.14)` / 深色 `rgba(255,255,255,0.22)`）、media 阴影、`backdropFilter: blur(16pt) saturate(145%)`（regular） |
| `media` 清晰度预设 | `clear`：`rgba(255,255,255,0.42)` 底 + `blur(12pt) saturate(135%)`；`frosted`：`rgba(255,255,255,0.70)` 底 + `blur(22pt) saturate(155%)`；`tinted`：`rgba(255,255,255,0.72)` 底 + `blur(26pt) saturate(140%)` |
| `media` 回退 | 不绘制背景滤镜的平台（`glassBackdropSupported()` 为假：Linux、终端、GPUI）：实底 `popover`、`tone-border` 边、popover 阴影，无 `backdropFilter`（对应 Tone 的 `@supports (backdrop-filter)` 回退） |
| 圆角阶梯 | `none` 0、`md` `radii.md`（10）、`lg` `radii.lg`（16）、`xl` `radii.xl`（22，默认）、`pill` 9999；圆角大于 0 时 `borderCurve: "continuous"` |
| 交互式按压 | 按住时 `scale: 0.98`（仅完整动效）；`transitionProperty: "transform, background-color, border-color, box-shadow"`，按下时长 90ms（`TONE_DURATIONS.pressIn`）用 `TONE_EASINGS.out`；释放 230ms（`TONE_DURATIONS.pressOut`）用按放回弹曲线 `(0.22, 1.04, 0.36, 1)`；瞬时光效为 0ms |
| 高光层 | 仅 `interactive` 时渲染：绝对填充 View（`pointerEvents: "none"`，对无障碍隐藏），`backgroundImage: radial-gradient(circle at X% Y%, glow 0%, transparent F%)`，`opacity` 0 / 0.55 / 1，`transitionProperty: "opacity"`、`transitionDuration: 220ms`（`TONE_DURATIONS.surface`，瞬时光效为 0ms）、`TONE_EASINGS.out` |
| 高光颜色 | 悬停：`tone-glass-glint`（浅色 `rgba(255,255,255,0.56)` / 深色 `rgba(255,255,255,0.12)`），半径令牌 170pt，渐隐 68%；按压：`tone-glass-press-glow`（浅色 `rgba(255,255,255,0.72)` / 深色 `rgba(255,255,255,0.16)`），半径令牌 180pt，渐隐 64%；键盘按压居中 50% / 50% |

## 逻辑、文案与行为

- **层级解析**（`resolveGlassTier`）：仅 `"bar"` 选择铬条纸面；其余（含 `undefined`）均为 `"floating"`。`media` 覆盖层级，改走磨砂 media 表面。
- **清晰度光学**（`resolveToneGlassOptics`、`TONE_GLASS_CLARITY_STOPS`）：移植 Tone 的 `resolveToneGlassOptics(frostInput)`。`frost` 钳制 0–100（非有限数 → 0）；`t = frost / 100`；`clarity` = clear（< 22）、regular（< 52）、frosted（< 80）、tinted（其余）；`blurPx = round(4 + t·24)`；`tintPercent = round(14 + t·72)`；`saturate = 1.65 + sin(t·π)·0.45`（保留两位）；`darkTintPercent = round(12 + t·68)`；`rimOpacity = 0.92 − t·0.36`；`barBlurPx = blurPx + 4`；`barTintPercent = min(94, tintPercent + 12)`；`sheenPercent = round(36 − t·22)`。档位表：clear 10（模糊 6、饱和 1.92）、regular 35（模糊 12、饱和 2.14）、frosted 68（模糊 20、饱和 1.95）、tinted 92（模糊 26、饱和 1.72 → 两位小数 1.76）。
- **media 光学**（`resolveGlassMediaOptics`、`GLASS_MEDIA_STOPS`、`GLASS_MEDIA_STOP_BLUR`）：未给 `clarity` 时为 regular `blur(16pt) saturate(145%)`；显式清晰度映射到上表 `GLASS_MEDIA_STOPS`。Tone 演示的档位表 `GLASS_MEDIA_STOP_BLUR` 为兼容性一并导出：`{ clear: 8, regular: 16, frosted: 22, solid: 0 }`。
- **背景滤镜支持**（`glassBackdropSupported`）：Linux、终端与 GPUI 为假，其余为真。为假时 media 玻璃渲染实底 popover 回退，`glassLook` 暴露 `backdropSupported` / `mediaBackdropFilter` 便于检查与测试。
- **圆角**（`resolveGlassRadius`）：把预设映射到实时圆角轴（`none` 0、`md` / `lg` / `xl`、`pill` 9999）。
- **高光模式**（`glassGlintAllowsHover`、`glassGlintAllowsPress`）：`press`（默认）仅按压；`hover` 仅在未按压时悬停高光；`both` 同时允许悬停高光（0.55）与按压光晕（1）。`interactive` 与减弱/瞬时动效统一门控（`look.motionActive`）。
- **高光坐标**（`resolveGlassGlintPoint`）：指针坐标占实测视图尺寸的百分比，钳制 0–100 并保留一位小数；缺失坐标、零尺寸或非有限尺寸均取 50% / 50%。视图尺寸由 `onLayout`（`e.bounds.size`）跟踪。
- **高光背景**（`glassGlintBackground`）：`radial-gradient(circle at ${x}% ${y}%, color 0%, transparent ${fade}%)`，颜色为 `tone-glass-glint`（悬停）或 `tone-glass-press-glow`（按压）；NSH 渐变解析器接受该圆心定位写法。
- **指针 / 键盘处理**（`ui/glass.tsx`）：`onMouseEnter` / `onMouseMove` 在 `pointerType === "mouse"` 时更新坐标并把悬停升至 0.55（`hover` / `both` 模式，且未按压）；`onMouseLeave` 清除悬停与按压；`onPressDown` 设定坐标并进入按压（0.98 缩放 + 按压光晕），`onPressUp` 释放；`onKeyDown` 对 Enter / Space 居中并进入按压（`repeat` 忽略），`onKeyUp` 释放，`onBlur` 两者皆清。提供 `onPress` 时按压结束后触发；`as="button"` 或任何 `onPress` 使根可聚焦并具备 `button` 角色。
- **宿主角色**（`resolveGlassRole`）：`header` → `header`，`nav` → `navigation`，`section` / `article` / `aside` / `footer` → `region`，`button` → `button`；`div`（默认）无角色，除非可按（则为 `button`）。
- **差异说明**：NSH 没有 HTML 宿主元素，`as` 映射为带对应无障碍角色的 `View` 而非 `<header>` / `<nav>` 元素；高光为裁剪根内真实渐变层 `View`（`-glint` 后缀），不是由 `--tone-glint-x` / `--tone-glint-y` / `--tone-glint-o` CSS 变量驱动的 `::after` 伪元素，并通过 NSH 指针 / 按键处理更新，而非 DOM 指针事件 + `requestAnimationFrame`；悬停跟踪仅对鼠标指针生效（无 `(hover: hover) and (pointer: fine)` 媒体查询；触摸与手写笔不升起高光）；按压缩放使用 NSH `transitionProperty` / `transitionDuration` + `scale`，而非 Tone 的 CSS transition；`clarity` 为显式属性而非祖先 `data-tone-glass-clarity` 属性；不构建 `data-tone-glass-*` / `data-tone-surface="solid"` 属性、元素 / 类选择器（演示 `.tone-glass-media-border`）与 `ToneGlassSurfaceProvider` / `ToneGlassTierContext` / `ToneGlassSwap` 上下文（直接传 tier / media / clarity；provider 留待后续 `glass-surface` 条目）；不探测 `prefers-reduced-transparency` / `prefers-contrast: more`（平台回退覆盖无背景滤镜的平台）；Tone 玻璃模块中的 `ToneGlassPill`、`ToneProgressiveBlur`、`ToneGlassReveal`、`ToneSpatialStage` / `ToneSpatialPin` 与 `ToneSlideToConfirm` 为独立注册条目；`class` / `className` / `testID` / `style` / `onPress` / `accessibilityLabel` 为 NSH 新增。

## 无障碍

- 根为普通 `View`；`as="header"` 朗读为 `header`，`as="nav"` 为 `navigation`，`as="section"` / `"article"` / `"aside"` / `"footer"` 为 `region`，可按根（`onPress` 或 `as="button"`）为可聚焦 `button`，以 `accessibilityLabel` 为名称（此时内部文本不再逐条朗读；玻璃胶囊建议显式提供标签）。
- 非交互玻璃不暴露角色，其子文本按顺序朗读。
- 高光层对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`）且不接收指针事件，不会拦截按压。
- 按压反馈仅视觉；键盘 Enter / Space 在聚焦的交互式或按钮玻璃上触发同样的居中按压光晕，并在提供 `onPress` 时调用按压回调。

## API —— `ToneGlass`

| 属性 | 类型 | 说明 |
|---|---|---|
| `tier` | `"floating" \| "bar" = "floating"` | 浮层层级：实底 popover 纸面或实底铬条纸面 |
| `media` | `boolean = false` | 可选磨砂 media 玻璃，用于照片 / 地图 / 视频之上（无背景滤镜平台回退为实底 popover） |
| `rounded` | `"none" \| "md" \| "lg" \| "xl" \| "pill" = "xl"` | 连续圆角预设 |
| `interactive` | `boolean = false` | 启用光标高光与 0.98 按压缩放（仅完整动效） |
| `glintMode` | `"press" \| "hover" \| "both" = "press"` | 触发高光的指针动作 |
| `clarity` | `"clear" \| "frosted" \| "tinted"` | media 玻璃清晰度预设；省略即 regular 16pt / 145% |
| `as` | `"div" \| "section" \| "aside" \| "header" \| "nav" \| "footer" \| "article" \| "button" = "div"` | 语义宿主映射为无障碍角色 |
| `onPress` | `() => void` | 按压回调；使根成为可聚焦按钮 |
| `accessibilityLabel` | `string \| null` | 表面无障碍名称（可按时建议提供） |
| `children` | `JSX.Element \| JSX.Element[]` | 裁剪表面内的内容 |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；交互式的 `-glint` 为高光层 |
| `style` | `ViewStyle` | 最后合并的根附加样式 |

### testID 后缀

- 根表面：裸 `testID`。
- 高光层（仅 `interactive`）：`-glint`。

## Look 导出与纯函数

`packages/tone/src/looks/glass.ts`：

- 类型：`ToneGlassTier`、`ToneGlassRadius`、`ToneGlassGlintMode`、`ToneGlassAs`、`ToneGlassOptics`、`GlassGlintState`、`GlassLookOptions`、`GlassSurfaceState`、`GlassMediaStop`。
- 常量：`GLASS_TIERS`、`GLASS_RADII`、`GLASS_GLINT_MODES`、`GLASS_PRESS_SCALE = 0.98`、`GLASS_GLINT_HOVER_OPACITY = 0.55`、`GLASS_GLINT_PRESS_OPACITY = 1`、`GLASS_GLINT_HOVER_RADIUS = 170`、`GLASS_GLINT_PRESS_RADIUS = 180`、`GLASS_GLINT_HOVER_FADE = 68`、`GLASS_GLINT_PRESS_FADE = 64`、`GLASS_GLINT_CENTER = 50`、`GLASS_BACKDROP_PROBE_BLUR = 1`、`GLASS_MEDIA_BLUR_PX = 16`、`GLASS_MEDIA_SATURATE = "145%"`、`GLASS_MEDIA_STOP_BLUR`、`GLASS_MEDIA_STOPS`、`TONE_GLASS_CLARITY_STOPS`。
- 纯函数：`resolveToneGlassOptics`、`resolveGlassTier`、`resolveGlassRadius`、`glassGlintAllowsHover`、`glassGlintAllowsPress`、`resolveGlassGlintPoint`、`glassBackdropSupported`、`resolveGlassMediaOptics`、`resolveGlassRole`、`glassGlintBackground`、`resolveGlassSurfaceStyle`、`glassLook(options)`（响应式 `tier`、`media`、`rounded`、`interactive`、`glintMode`、`motionActive`、`backdropSupported`、`rootStyle(pressed)`、`glintStyle(glint)`、`ink`、`mediaBackdropFilter`）。
- `packages/tone/src/ui/glass.tsx` 另导出 `ToneGlass`、`ToneGlassProps`、`Glass` / `GlassProps` 别名、`GlassClarity` 与默认导出，并重导出上述常量、函数与类型。
