---
title: 玻璃胶囊
description: ToneGlassPill —— Tone UI 的浮动玻璃胶囊，适配为 NSH View（`nsh/base` View + `signal`）：`tier="floating"`、胶囊圆角与可选交互高光 / 按压反馈的 `ToneGlass`，包裹一行横向内容（8pt 间距、14×6pt 内边距），含可选前置图标槽（14pt 图标）、单行 15pt/500 墨色标签与可选后置徽标——字符串与数字渲染为 `tone-accent-soft` 底的胶囊芯片，`tone-accent-ink` 文字 12pt/500 `tone-text-xs`、6×2pt 内边距、9999 圆角；其它节点按原样渲染；`selected` 在表面外加 1pt `tone-accent` 描边；`media` / `clarity` / `tier` / `glintMode` 透传给玻璃表面。
order: 145
group: core
---

# 玻璃胶囊

`ToneGlassPill` 是 Tone 的**浮动玻璃胶囊**（目录名 Glass Pill 玻璃胶囊，导出 `ToneGlassPill`，注册项 `glass`）。Tone 以 `ToneGlass` 实现，固定 `tier="floating"` 与 `rounded="pill"` 及 `inline-flex items-center gap-2 px-3.5 py-1.5`：可选前置 `icon` 槽、标签、可选后置 `badge`（字符串或数字渲染为防收缩的胶囊，`tone-accent-soft` 底、`tone-accent-ink` 字、`--tone-text-xs` / 中等字重 / 6×2pt 内边距 / 胶囊圆角；其它节点按原样渲染）。演示在光学舞台之上放三枚交互胶囊——带 `layers` 图标的 `Optics Layer`、带 `search` 图标与 `ToneKbd` 快捷键徽标（自定义节点）的 `Quick Search`、带 `tone-success-ink` 的 `zap` 图标与字符串徽标的 `Live Sync`——以 1pt `tone-accent` 描边标示选中胶囊。在 NSH 上，`looks/glass-pill.ts` 组合 `glassLook` 与胶囊行、图标槽、标签、徽标芯片和描边辅助；`ui/glass-pill.tsx` 渲染 `View`（`nsh/base`），用 `signal` 驱动高光 / 按压状态（桶 B：View）。此条目未新增图标（子集仍为 59；演示使用 `layers`、`search` 与 `zap`）。

`looks/glass-pill.ts` 导出类型、常量、纯函数与 `glassPillLook`；`ui/glass-pill.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根胶囊 | 浮动玻璃表面（`popover` 底、1pt `tone-border` / 深色 `tone-border-strong`、popover 阴影、`rounded="pill"` 9999 连续圆角、1pt 边框、裁剪），`flexDirection: row`、`alignItems: center`、`alignSelf: flex-start`、8pt 间距、14×6pt 内边距；23pt 标签行加 1pt 边框使胶囊高 37pt，14pt 图标不改变高度，12pt 徽标文字高 16pt |
| 选中描边 | `selected` 在玻璃阴影后追加 `0 0 0 1px tone-accent`（`glassPillRingShadow(shadow, accent)`）；浅色强调色 `#09090b`，深色 `#fafafa` |
| 聚焦环 | `focusVisibleStyle`：Tone 双环聚焦阴影（`focusRing()`） |
| 前置图标槽（`-icon`） | 行布局（两轴居中、`flexShrink: 0`，对无障碍隐藏）；演示中为 14pt 图标（`layers` / `search` 用墨色，`zap` 用 `tone-success-ink`） |
| 标签（`-label`） | 单行；字符串子节点渲染为 `Text`，`uiFontSize`（15pt）/ 500 / 23pt 行高，`tone-ink`；自定义节点包在可收缩行中（`flexShrink: 1`） |
| 普通徽标（`-badge`、`-badge-text`） | 字符串与数字：行内芯片（`flexShrink: 0`、`alignSelf: center`、9999 圆角、6×2pt 内边距、`tone-accent-soft` 底：浅色 `#f4f4f5` / 深色 `rgba(250,250,250,0.1)`），`Text` 为 `text.xs`（12pt）/ 500 / 12pt 行高、`tone-accent-ink`（浅色 `#09090b` / 深色 `#fafafa`） |
| 自定义徽标（`-badge`） | 其它节点置于收缩包裹的行槽（`flexShrink: 0`、居中），例如 flat `ToneKbd` 快捷键 |
| 交互式（`interactive`） | `ToneGlass` 按压反馈：悬停高光 0.55（hover / both 模式）、按压光晕 1 与 0.98 按压缩放（按下 90ms / 释放 230ms），静止高光层 `-glint` 透明度 0；减弱 / 瞬时动效下两者均关闭 |
| media 透传 | `media` + 可选 `clarity` 渲染磨砂 media 胶囊（regular `blur(16pt) saturate(145%)`；`clear` 12pt/135%、`frosted` 22pt/155%、`tinted` 26pt/140%），无背景滤镜平台回退为实底 popover；`tier="bar"` 切换为实底铬条纸面但保留胶囊圆角 |
| 附加样式 | `style` 在根上最后合并 |

## 逻辑、辅助与行为

- **常量**（`GLASS_PILL_PAD_X = 14`、`GLASS_PILL_PAD_Y = 6`、`GLASS_PILL_GAP = 8`、`GLASS_PILL_BADGE_PAD_X = 6`、`GLASS_PILL_BADGE_PAD_Y = 2`、`GLASS_PILL_BADGE_RADIUS = 9999`、`GLASS_PILL_BADGE_FONT_SIZE = 12`、`GLASS_PILL_BADGE_FONT_WEIGHT = 500`、`GLASS_PILL_RING_WIDTH = 1`）。
- **徽标形态**（`isGlassPillBadgeText`）：仅当 `typeof badge === "string" || typeof badge === "number"` 为真（含 `0` 与 `""`）；`null` / `undefined` 不渲染；其它值（节点、布尔、对象）作为自定义节点。
- **描边组合**（`glassPillRingShadow(shadow, accent)`）：在已有阴影字符串后追加 `, 0 0 0 1px accent`，无阴影时返回 `0 0 0 1px accent`。
- **Look**（`glassPillLook(options)`）：组合 `glassLook({ tier: 默认 floating, media, rounded: pill, interactive, glintMode, clarity })`，暴露 `glass`、`rootStyle(pressed)`（追加行 / 居中 / 起始对齐 / 8pt 间距 / 14×6pt 内边距与选中描边）、`focusVisibleStyle()`、`iconSlotStyle()`、`labelStyle()`、`badgeStyle()`、`badgeTextStyle()`、`badgeSlotStyle()`、`accent`、`ink`、`dark`。
- **组件**：`ToneGlassPill` 与 `ToneGlass` 一样跟踪悬停 / 按压 / 高光坐标 / 尺寸信号；`onMouseEnter` / `onMouseMove`（`pointerType === "mouse"`）在模式允许时升起悬停高光，`onMouseLeave` 两者皆清，`onPressDown` / `onPressUp` 驱动按压光晕与缩放，Enter / Space 在聚焦时居中按压（忽略 `repeat`），`onBlur` 复位。`onPress` 或 `as="button"` 使根成为可聚焦 `button`；否则为普通 `View`，其标签与徽标文字按顺序朗读。显式 `accessibilityLabel` 作为按钮名称。
- **差异说明**：胶囊渲染 `View` 根与真实渐变高光层 `View`（`-glint`），而非 `::after` + `--tone-glint-*` 自定义属性；键盘聚焦用 `focusVisibleStyle` + `focusRing()`；悬停跟踪仅限鼠标指针（无 `(hover: hover)` 媒体查询）；`selected` 描边为 box-shadow 层，而非 Tailwind `ring-1` 工具类包裹；`class` / `className` / `testID` / `style` / `onPress` / `accessibilityLabel` / `as` / `selected` 为 NSH 新增；`tier` / `media` / `clarity` / `glintMode` 透传给玻璃表面（Tone 的 `ToneGlassPill` 只接受 `interactive`、`icon`、`badge`，其余透传 `ToneGlass`）；不适用 `data-tone-*` 属性与 HTML 属性透传。

## 无障碍

- 可按胶囊（`onPress` 或 `as="button"`）为可聚焦 `button`，名称优先取 `accessibilityLabel`，否则为标签加徽标文字（如 `Live Sync New`）；不可按胶囊为普通视图，文本按顺序朗读（图标槽对无障碍隐藏，图标不会被朗读）。
- 高光层对无障碍隐藏且不接收指针事件。
- 键盘 Enter / Space 在聚焦的交互胶囊上触发居中按压反馈与按压回调。

## API —— `ToneGlassPill`

| 属性 | 类型 | 说明 |
|---|---|---|
| `interactive` | `boolean = false` | 启用按压高光与 0.98 按压缩放（仅完整动效） |
| `icon` | `JSX.Element \| JSX.Element[]` | 前置图标槽（演示中为 14pt 图标或状态圆点） |
| `badge` | `string \| number \| JSX.Element \| JSX.Element[]` | 后置徽标：字符串/数字渲染为强调柔和底胶囊芯片；其它节点按原样渲染 |
| `children` | `string \| JSX.Element \| JSX.Element[]` | 标签内容 |
| `selected` | `boolean = false` | 在胶囊外加 1pt `tone-accent` 描边 |
| `tier` | `"floating" \| "bar" = "floating"` | 透传给玻璃表面的浮层层级 |
| `media` | `boolean = false` | 照片之上的磨砂 media 玻璃 |
| `clarity` | `"clear" \| "frosted" \| "tinted"` | media 玻璃清晰度预设 |
| `glintMode` | `"press" \| "hover" \| "both" = "press"` | 高光触发模式 |
| `as` | `ToneGlassAs = "div"` | `button` 使根成为可聚焦按钮 |
| `onPress` | `() => void` | 按压回调 |
| `accessibilityLabel` | `string \| null` | 无障碍名称 |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；`-glint`、`-icon`、`-label`、`-badge`、`-badge-text` 后缀 |
| `style` | `ViewStyle` | 最后合并的根附加样式 |

### testID 后缀

- 根胶囊：裸 `testID`。
- 高光层（仅 `interactive`）：`-glint`。
- 前置图标槽（设置 `icon` 时）：`-icon`。
- 标签：`-label`（字符串子节点渲染 `Text`；节点子节点渲染收缩包裹的 `View`）。
- 徽标（设置 `badge` 时）：`-badge`；普通字符串/数字徽标另加 `-badge-text`（芯片内 `Text`）。

## Look 导出与纯函数

`packages/tone/src/looks/glass-pill.ts`：

- 类型：`GlassPillLookOptions`。
- 常量：`GLASS_PILL_PAD_X`、`GLASS_PILL_PAD_Y`、`GLASS_PILL_GAP`、`GLASS_PILL_BADGE_PAD_X`、`GLASS_PILL_BADGE_PAD_Y`、`GLASS_PILL_BADGE_RADIUS`、`GLASS_PILL_BADGE_FONT_SIZE`、`GLASS_PILL_BADGE_FONT_WEIGHT`、`GLASS_PILL_RING_WIDTH`。
- 函数：`isGlassPillBadgeText`、`glassPillRingShadow`、`glassPillLook(options)`。
- `packages/tone/src/ui/glass-pill.tsx` 另导出 `ToneGlassPill`、`ToneGlassPillProps`、`GlassPill` / `GlassPillProps` 别名、`ToneGlassClarity` 与默认导出，并重导出上述常量、函数与类型。
