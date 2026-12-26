---
title: 滑动确认
description: ToneSlideToConfirm —— Tone UI 的触感滑动确认控件，适配到 NSH View（`View` + `PanResponder` + `AnimatedValue`）：胶囊轨道（`radii.pill` 圆角、1pt `tone-border`、`subtle` 底、裁剪、`role="adjustable"`、最宽 340pt），含居中 13/14/15pt 500 muted 提示、跟随滑块的 `accent-soft` 填充，以及圆形表面滑块（`tone-border-strong` 边、`shadowSm` → 拖动时 `shadowMd` 与 1.04 缩放、激活或成功时强调色边与强调色图标）；尺寸 `md` 44/36/4、`lg` 52/44/4、`xl`/`hero` 64/54/5；拖动时以 4pt 橡皮筋阻力跟随指针，越过 82% 进入激活，释放时 ≥ 82% 或 ≥ 55% 且 > 650pt/s 的甩动即确认；`onConfirm` 进行中时滑块以 snappy 弹簧（520/38/0.9）弹至终点、标签显示 `pendingLabel`（确认中… / Confirming…）、数值 100，成功后图标换为 18pt `check`、标签 `successLabel`（已确认 / Confirmed）并在 1.5s 后以 gentle 弹簧（320/34/1）复位，被拒绝的 Promise 以 fluid 弹簧（420/34/0.85）弹回起点；键盘 Enter / Space / End 直接确认，前进方向键步进 `max(12, 25% 行程)`（越过 82% 即确认），后退方向键 / Home 复位；`adjustable` 朗读 `value N%` 并提供 increment / decrement 动作；RTL 镜像行程。
order: 152
group: core
---

# 滑动确认

`ToneSlideToConfirm` 是 Tone 的**触感滑动确认控件**（目录名 Slide to Confirm 滑动确认，导出 `ToneSlideToConfirm`，注册项 `glass`，源模块 `glass.tsx`）。Tone 以 `<div role="slider">` 轨道、DOM pointer capture、requestAnimationFrame 弹簧积分器与 `aria-valuenow` 更新实现；演示把它包在发布确认里（`Slide to confirm deploy` → `Deploying…` → `Live in production`，800ms Promise）。在 NSH 上，`looks/slide-to-confirm.ts` 承载尺寸预设、几何（最大行程、橡皮筋）、确认阈值、键盘步进、标签漂移 / 透明度、文案、方向与样式；`ui/slide-to-confirm.tsx` 组合 `View` + `PanResponder` + `AnimatedValue` 平移 / 弹簧通道 + `ToneIcon` + `signal`（桶 A：View）。无需新增图标（`chevron-right` 与 `check` 已在子集中；仍为 63 个）。

`looks/slide-to-confirm.ts` 导出类型、常量、纯函数与 `slideToConfirmLook`；`ui/slide-to-confirm.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 轨道根（`testID`） | `role="adjustable"`，非禁用时可聚焦；`position: relative`、行居中、`width: 100%` 上限 `maxWidth: 340`、`alignSelf: center`、高度按尺寸（`md` 44、`lg` 52、`xl` / `hero` 64）、`radii.pill` 9999 连续圆角、1pt `tone-border` 边（浅色 `#e8e8ebff` / 深色 `#262629ff`；激活 → `tone-border-strong` `#d4d4d8ff`）、`subtle` 底（浅色 `#fafafaff` / 深色 `#121213`）、`overflow: hidden`、`userSelect: "none"`、`border-color` 过渡 160ms `out`；禁用降至 0.45；附加 `style` 最后合并 |
| 填充层（`-fill`） | `fill`（默认 true）时：纵向内缩绝对定位、`left: 0`、`width: 100%`、胶囊圆角、`tone-accent-soft` 底（浅色 `#f4f4f5` / 深色 `rgba(250,250,250,0.1)`）、`pointerEvents: "none"`、对无障碍隐藏；平移 `x + thumb + pad×2 − width`（LTR），使右缘跟随滑块，RTL 镜像 |
| 提示标签（`-label`） | 位于填充层之上的满宽相对行内居中，按尺寸 13 / 14 / 15pt、500 中等、`tone-text-muted`；空闲拖动时透明度降至下限 0.18（`1 − progress × 1.05`）并向拖动方向漂移最多 6pt（RTL 镜像）；pending / success 保持完全不透明。文本 = `pendingLabel`（pending）→ `successLabel`（success）→ `children` ?? `label` |
| 滑块（`-thumb`） | 绝对定位于起始内边距（`pad`：4 或 5pt）、垂直居中、直径按尺寸（36 / 44 / 54pt）、surface 底（`#ffffffff` / `#171719`）、1pt `tone-border-strong` 边（`#d4d4d8ff` / `#3f3f44ff`）、`shadowSm` → 拖动时 `shadowMd`、墨色图标；激活或成功 → `tone-accent` 边与图标；非减弱动效下拖动缩放 1.04；平移绑定动画值；`border-color, box-shadow` 过渡 160ms；对无障碍隐藏；附加 `thumbStyle` 最后合并 |
| 滑块图标（`-thumb-glyph`） | 16pt `chevron-right`（`strokeWidth 1.5` absolute），RTL 下 `scaleX(-1)` 镜像；成功时换为 18pt `check`（`tone-accent`） |
| 无障碍 | `role="adjustable"`，`accessibilityLabel` = 显式 `ariaLabel` → 字符串 `label` → 字符串 `children` → 滑动确认 / Slide to confirm；`accessibilityValue { min: 0, max: 100, now, text: "N%" }`（空闲时 N = 进度，pending / success 为 100）；`accessibilityState.disabled`；空闲且启用时 `accessibilityActions` increment / decrement（increment 步进并在越过 82% 时确认，decrement 复位）；聚焦环（`boxShadow: focusRing()`） |

## 逻辑与行为

- **常量**：`SLIDE_TO_CONFIRM_SIZES`（`md` {trackH 44, thumb 36, pad 4, text 13}、`lg` {52, 44, 4, 14}、`xl` / `hero` {64, 54, 5, 15}）、`SLIDE_TO_CONFIRM_DEFAULT_SIZE = "md"`、`SLIDE_TO_CONFIRM_MAX_WIDTH = 340`、`SLIDE_TO_CONFIRM_OVERSHOOT_MAX = 4`、`SLIDE_TO_CONFIRM_OVERSHOOT_FACTOR = 0.14`、`SLIDE_TO_CONFIRM_ARM_PROGRESS = 0.82`、`SLIDE_TO_CONFIRM_FLICK_PROGRESS = 0.55`、`SLIDE_TO_CONFIRM_FLICK_VELOCITY = 650`、`SLIDE_TO_CONFIRM_KEY_STEP_MIN = 12`、`SLIDE_TO_CONFIRM_KEY_STEP_RATIO = 0.25`、`SLIDE_TO_CONFIRM_RESET_MS = 1500`、`SLIDE_TO_CONFIRM_DRAG_SCALE = 1.04`、`SLIDE_TO_CONFIRM_LABEL_DRIFT = 6`、`SLIDE_TO_CONFIRM_LABEL_OPACITY_FLOOR = 0.18`、`SLIDE_TO_CONFIRM_LABEL_FADE = 1.05`、`SLIDE_TO_CONFIRM_TRANSITION_MS = 160`、`SLIDE_TO_CONFIRM_SNAPPY_SPRING`（520/38/0.9）、`SLIDE_TO_CONFIRM_GENTLE_SPRING`（320/34/1）、`SLIDE_TO_CONFIRM_FLUID_SPRING`（420/34/0.85）、`SLIDE_TO_CONFIRM_THUMB_ICON = 16`、`SLIDE_TO_CONFIRM_CHECK_ICON = 18`。
- **几何**：`resolveSlideSize`（未知 → md）、`resolveSlideDimensions`、`resolveSlideMaxTravel(width, dims)` = `max(1, width − thumb − pad×2)`、`resolveSlideProgress(x, maxTravel)` 钳制 0–1、`applySlideRubberBand(rawX, maxTravel)`（两端超出部分按 0.14 计且最多 4pt）。
- **确认与激活**：`shouldSlideConfirm(cancelled, progress, velocity)` = 未取消且（`progress ≥ 0.82` 或 甩动 `progress ≥ 0.55` 且 `velocity > 650`）；`isSlideArmed(dragging, progress)` = 拖动中且 `progress ≥ 0.82`。
- **键盘**：`slideKeyStep(maxTravel)` = `max(12, 25% 行程)`；`nextSlideKeyOffset(x, maxTravel)` 钳制到行程。Enter / Space / End 立即确认；前进方向键（ArrowRight；RTL 为 ArrowLeft）步进并在达到 ≥ 82% 时确认；后退方向键 / Home 复位到 0。
- **标签**：`slideLabelOpacity(progress)` = `max(0.18, 1 − progress × 1.05)`（空闲拖动时）；`slideLabelDrift(progress, rtl)` = `progress × 6`（RTL 为负）。
- **文案与方向**：`resolveSlideDirection(locale)`（RTL 前缀 → `"rtl"`）、`resolveSlideCopy(locale)`（`zh*` → 确认中… / 已确认 / 滑动确认；否则为英文）、`resolveSlideAriaLabel(ariaLabel, label, children, locale)`。
- **状态机**：`idle` → 拖动（橡皮筋 `x` 由动画值驱动；82% 激活）→ 释放：低于阈值不确认，以 fluid 弹簧（420/34/0.85）弹回起点；可确认时执行 `onConfirm` → `pending`（数值 100、`pendingLabel`、滑块以 snappy 弹簧 520/38/0.9 弹至终点）→ 解析成功：`success`（`check` 图标、`successLabel`），1.5s 后回到 `idle` 并以 gentle 弹簧（320/34/1）弹回；被拒绝：回到 `idle` 并以 fluid 弹簧弹回。减弱 / 瞬时动效直接跳变无弹簧。
- **差异说明**：轨道为带 `adjustable` 角色的 `View`，而非 `<div role="slider">`（NSH 角色枚举无 slider）；拖动用 NSH `PanResponder`（`onPanResponderGrant` / `Move` / `Release` / `Terminate`，触摸响应者），而非 DOM pointer 事件加 `setPointerCapture`；弹簧回位与 pending 行程用 NSH `AnimatedValue.spring`（滑块 / 填充平移绑定动画值），而非 requestAnimationFrame 积分器；键盘处理在聚焦 `View` 的 `onKeyDown` 上运行；不构建 `data-tone-slide-*` 属性与 CSS 光标；`class` / `className` / `testID` / `style` / `thumbStyle` 为 NSH 新增。

## 无障碍

- 轨道为 `adjustable` 控件，名称取 `ariaLabel` → 字符串 `label` / `children` →「Slide to confirm」/「滑动确认」；数值朗读为 `N%`（0–100，pending / success 时为 100），并暴露禁用状态与聚焦环。
- 空闲且启用时提供 increment / decrement 无障碍动作；increment 推进一个键盘步进并在越过 82% 时确认，decrement 复位。
- 填充层与滑块（含图标）对无障碍隐藏；提示文本为可见文本，按顺序朗读。键盘 Enter / Space / End 确认，前进方向键步进（越过 82% 确认），后退方向键 / Home 复位。

## API —— `ToneSlideToConfirm`

| 属性 | 类型 | 说明 |
|---|---|---|
| `children` | `string \| JSX.Element \| JSX.Element[]` | 轨道提示标签（`label` 的替代）；字符串形式同时作为控件名称 |
| `label` | `string \| JSX.Element` | 轨道提示标签（`children` 的替代） |
| `onConfirm` | `() => void \| Promise<unknown>` | 滑块到达终点（或甩动 / 键盘确认）时调用的同步或异步确认回调 |
| `pendingLabel` | `string \| JSX.Element` | `onConfirm` 进行中时的标签（默认 确认中… / Confirming…） |
| `successLabel` | `string \| JSX.Element` | 成功复位前的标签（默认 已确认 / Confirmed） |
| `ariaLabel` | `string` | 覆盖字符串 `label` / `children` 的朗读名称 |
| `locale` | `string` | 默认文案与方向语言（`zh*` → 中文；RTL 前缀镜像行程） |
| `size` | `"md" \| "lg" \| "xl" \| "hero" = "md"` | 轨道高度 / 滑块 / 内边距预设 |
| `fill` | `boolean = true` | 在滑块后绘制 `accent-soft` 填充 |
| `disabled` | `boolean = false` | 降至 0.45、不可聚焦、忽略拖动与键盘 |
| `class` / `className` | `string` | 追加到轨道的额外类 |
| `testID` | `string` | 轨道根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的轨道附加样式 |
| `thumbStyle` | `ViewStyle` | 最后合并的滑块附加样式 |

### testID 后缀

- 轨道：裸 `testID`；填充：`-fill`（`fill` 时）；标签：`-label`；滑块：`-thumb`；图标：`-thumb-glyph`。

## Look 导出与纯函数

`packages/tone/src/looks/slide-to-confirm.ts`：

- 类型：`ToneSlideToConfirmSize`、`ToneSlideToConfirmStatus`、`ToneSlideToConfirmDirection`、`SlideToConfirmDimensions`、`SlideToConfirmSpring`、`SlideToConfirmLookOptions`。
- 常量：`SLIDE_TO_CONFIRM_*`（见上）。
- 函数：`resolveSlideSize`、`resolveSlideDimensions`、`resolveSlideMaxTravel`、`resolveSlideProgress`、`applySlideRubberBand`、`shouldSlideConfirm`、`isSlideArmed`、`slideKeyStep`、`nextSlideKeyOffset`、`slideLabelOpacity`、`slideLabelDrift`、`resolveSlideDirection`、`resolveSlideCopy`、`resolveSlideAriaLabel`、`resolveSlideHomeSpring`、`slideToConfirmLook(options)`（响应式 `size`、`dimensions`、`fill`、`disabled`、`armed`、`dragging`、`status`、`rtl`、`progress`、`trackStyle`、`fillBaseStyle`、`fillOffset(progress, width)`、`labelStyle(progress, dragging)`、`thumbSize`、`thumbPad`、`thumbStyle()`、`thumbGlyphTint()`、`thumbScale`、`focusVisibleStyle`、`labelInset`）。
- `packages/tone/src/ui/slide-to-confirm.tsx` 另导出 `ToneSlideToConfirm`、`ToneSlideToConfirmProps`、`SlideToConfirm` / `SlideToConfirmProps` 别名与默认导出，并重导出上述常量、函数与类型。
