---
title: Arc Slider 弧形滑块
description: ToneArcSlider — Tone UI 的触感弧形滑块，用 NSH Canvas 绘制 240×68 viewBox（bucket C：Canvas 绘制 + PanResponder 拖动）：底部微笑弧或顶部拱形弧（半径 148、扫角 76°）、外侧径向刻度（每 5 个及两端为主刻度）、完整轨道与按步长吸附的激活弧（primary / accent / 暖色渐变）、拖动时变为半透明玻璃的 18pt 滑块，以及可选的悬浮拖动提示气泡（tactile 500/30/0.8 弹簧入场，110ms 退场，减弱 120ms 淡出，瞬时不播放）。指针点击/拖动（2pt 激活阈）、键盘方向键 / PageUp / PageDown / Home / End、辅助技术 increment/decrement 与 accessibilityValue 均按 step 吸附；接入 ToneField/ToneForm 上下文，并把 slider 角色映射到 NSH adjustable。
order: 105
group: core
---

# Arc Slider 弧形滑块

`ToneArcSlider` 是 Tone 的**触感弧形滑块**：表盘是 240 × 68 的 viewBox，由
**NSH `Canvas`** 程序化绘制，包含外侧径向精度刻度、完整轨道、按步长吸附的
激活弧、沿弧线移动的 18pt 滑块，以及可选的悬浮拖动提示气泡。指针按下/拖动、
键盘步进与辅助技术操作都会通过 `onValueChange` 持续回报吸附后的数值；组件
接入 Tone 的字段/表单上下文，并以 NSH `"adjustable"` 角色暴露无障碍语义。

NSH 没有 SVG 树，因此几何图形（刻度与两段弧线，含暖色线性渐变）使用
Canvas 2D API（`cx.arc`、`moveTo/lineTo`、`createLinearGradient`）绘制，
指针拖动使用 `PanResponder`（`panActivation` 2pt），提示气泡动效使用
`createMotion()` 通道与 `Easing.bezier`（bucket C：Canvas + pan）。

## 几何

| 项 | 数值（viewBox 单位） |
|---|---|
| viewBox | 240 × 68（`ARC_SLIDER_VIEWBOX_WIDTH` / `HEIGHT`） |
| 圆心 x | 120（`ARC_SLIDER_CENTER_X`） |
| 弧半径 | 148（`ARC_SLIDER_RADIUS`） |
| 扫角 | 半扫 38° / 全扫 76°（`ARC_SLIDER_HALF_SWEEP_DEG` / `FULL_SWEEP_DEG`） |
| 底部弧（默认） | 圆心 y −102（`46 − 148`），角度 128° → 52°，中点 90°（y = 46） |
| 顶部弧 | 圆心 y 170（`22 + 148`），角度 −128° → −52°，中点 −90°（y = 22） |
| 默认宽度 / 线宽 | 240 pt / 5.5（`ARC_SLIDER_DEFAULT_WIDTH` / `STROKE_WIDTH`） |
| 刻度 | 内半径 + 9，外半径主刻度 + 15 / 次刻度 + 12.5 |
| 滑块 | 18 pt（`ARC_SLIDER_THUMB_SIZE`），用百分比 `left/top` 定位并 `translate(-50%, -50%)` |
| 图标槽 | 14 pt 图标（`ARC_SLIDER_ICON_SIZE`），上下 4 pt 内边距（`ICON_PADDING`），间距 8 pt |
| 提示气泡 | 滑块上方 14 pt（`TOOLTIP_OFFSET`），悬浮玻璃胶囊 |

- **比例 → 弧上点**：`t` 对应角度 `90 + 38 − t·76`（底部）或
  `−90 − 38 + t·76`（顶部）；`x = 120 + R·cos(角度)`，`y = cy + R·sin(角度)`。
- **点 → 比例**：布局盒先换算到 viewBox 单位；以圆心为原点的向量通过 `atan2`
  投影到 76° 扫角（位于圆心错误一侧的点饱和到 0 或 1）并夹紧。比例再映射到
  `min..max`（`max <= min` 时跨度为 100）并吸附。
- **数值吸附**：`min + Math.round((clamped − min) / step) · step`，夹紧到
  `min..max`，并按 step 的小数位数取整；step 非正时回退为 1。与 Tone 的
  `snapToStep` 一致（包含 JS 浮点舍入：`0.35` 配合 step `0.1` 吸附为 `0.3`）。
- **刻度**：`ticks <= 1` 不绘制；否则 `i = 0`、`ticks − 1` 以及每第 5 个为
  **主刻度**；当 `t <= ratio + 0.005` 时为 **激活**。主刻度线宽 1.15、alpha
  72%；次刻度线宽 0.9、alpha 42%。
- **弧线绘制**：完整轨道始终按整个扫角绘制；仅当 `ratio > 0.005` 时绘制激活
  弧，从起始角到比例角（底部 `start − ratio·76`，顶部 `start + ratio·76`）。
  所有描边为圆头，激活弧与完整轨道共用线宽。

## 调色板 — 仅主题 token

所有颜色来自主题 token，并在 Canvas 绘制里响应式读取，因此实时切换
scheme/主题会重绘弧线：

| 元素 | Token |
|---|---|
| 激活刻度 | `tone-text-faint` 72% alpha（`ARC_SLIDER_TICK_MAJOR_ALPHA`） |
| 未激活刻度 | `tone-border-strong` 42% alpha（`ARC_SLIDER_TICK_MINOR_ALPHA`） |
| 完整轨道 | `tone-switch-track`（无效态为 `tone-danger`） |
| 激活弧 — `primary`（默认） | `tone-primary` |
| 激活弧 — `accent` | `tone-control-accent` |
| 激活弧 — `warm` | `tone-spectrum-warm` 线性渐变，38% → 68% → 96% alpha（0% / 65% / 100%） |
| 滑块静止 | `tone-control-thumb` 填充、1pt `tone-control-thumb-border`、`shadowXs` |
| 滑块拖动中 | 有背景滤镜平台（macOS/iOS/Windows/Android/web）：半透明 `tone-bg-surface`（浅色）/ `tone-bg-elevated`（深色）78%、`tone-border-control`（浅色）/ `tone-border-hover`（深色）、`shadowSm`、2pt 背景模糊 + saturate 140 / 135；无背景滤镜平台（Linux、终端、GPUI）：实底 `tone-control-thumb` 镜头（Tone `[data-tone-surface="solid"]` 规则）、`tone-border-control` / `tone-border-hover`、`shadowSm`，无 `backdropFilter` |
| 两端图标 | `tone-text-muted` 着色（内置 `ToneIcon`） |
| 提示气泡 | `glassSurfaceLook("floating")`（实底 `popover` 纸面、1pt `tone-border` / 深色 `tone-border-strong`、`shadowPopover`）、`sm` 圆角、8 / 2pt 内边距、`tone-ink` 13pt / 600 等宽数字 |
| 禁用根 | `opacity: 0.45`、`cursor: "not-allowed"` |

滑块切换为拖动状态时颜色/边框/阴影经过 160ms 过渡（减弱/瞬时模式下由轴
过渡辅助自动关闭）。

## 指针、键盘与辅助技术行为

- **点击**：按下滑块立即按按下位置（相对滑块盒的局部 x/y）吸附数值，按下期间
  置为 dragging 并调用 `onValueChange`（即使数值未变，与 Tone 一致）；同一次
  点击随后到达的 `onPress` 会通过 `onPressDown` 设置的标志去重。
- **拖动**：`PanResponder` 配合 `panActivation={{ activeOffsetX: 2,
  activeOffsetY: 2 }}`，在 grant 与 move 时持续更新；release 或 terminate 结束
  dragging。当 `showDragTooltip` 开启且未禁用时，拖动会显示提示气泡。
- **禁用 / 只读**：两者都忽略指针、键盘与无障碍操作；禁用状态写入
  `accessibilityState.disabled`、移除 `increment`/`decrement` 动作并把根移出
  焦点顺序。`readOnly` 仍可聚焦但忽略所有编辑。
- **键盘**（在可聚焦根上；输入法组合期间忽略）：ArrowRight / ArrowUp 加
  `step`，ArrowLeft / ArrowDown 减 `step`，PageUp / PageDown 加/减
  `Math.max(step, span / 10)`，Home 到 `min`，End 到 `max`；每次变化都吸附并
  回报。焦点可见时绘制 Tone 焦点环。
- **辅助技术**：NSH 角色 `"adjustable"` 暴露
  `accessibilityValue={{ min, max, now, text }}`（`text` 为
  `formatValue(value)` 或 `String(value)`）与
  `accessibilityState={{ disabled, invalid }}`；标准 `increment` /
  `decrement` 动作按 `step` 步进（禁用/只读时省略）。
- **受控 / 非受控**：传入 `value` 时渲染吸附后的受控值；否则内部信号从
  `defaultValue ?? min` 开始。每次编辑都吸附并调用 `onValueChange(next)`。

## 拖动提示动效

提示气泡仅在拖动期间挂载，出入场由 `createMotion()` 的通道（`opacity`、
`scale`、`translateY`）驱动：

| 模式 | 入场 | 退场 |
|---|---|---|
| 完整 | 从 `opacity 0, scale 0.84, y 4` 以 tactile `{ stiffness: 500, damping: 30, mass: 0.8 }` 弹簧到 `1, 1, 0` | 110ms（`TONE_DURATIONS.micro`）按 Tone 退场曲线 timing 到 `opacity 0, scale 0.88, y 3`，随后卸载 |
| 减弱 | 仅 opacity 0→1，120ms ease-out，不位移缩放 | 仅 opacity 1→0，120ms ease-out，随后卸载 |
| 瞬时 | 直接置为终值 | 立即卸载 |

中途反向显示/隐藏通过运行计数取消挂起的卸载。减弱/瞬时由 NSH 动效状态
（`ToneThemeScope motion`、系统减弱动效）决定，规则与 Tone `resolveMotion`
一致。

## 表单与字段集成

- 读取 `ToneFieldContext` 的 disabled、invalid、错误消息、描述、`controlId`
  （未传 `id` 时作为根 native id）与 `name`；读取 `ToneFieldsetContext` 的
  分组禁用；读取 `ToneFormContext` 的值注册与字段错误
  （`form.errorFor(name)`）。
- `useToneFormValue(name, () => currentValue())` 以 `name`（或字段名）注册
  吸附后的值，`ToneForm` 提交时进入 `values`。NSH 没有隐藏 DOM `<input>`；
  `name` 仅作为表单上下文键。
- `error` 接受字符串（消息）或 `true`（仅无效标记）；`invalid` 与
  `aria-invalid` 是 NSH 别名。`hasError` 还会读取字段的无效状态，以及字段
  之外该名称的表单错误。`accessibilityValue.text` 优先使用 `formatValue`；
  描述依次取错误文本、`field.description()`、`aria-describedby`。
- 默认无障碍名称：优先 `aria-label` / `ariaLabel` / `accessibilityLabel`；
  设置了 `aria-labelledby` 或字段已有 label 时不定默认名；否则使用本地化
  默认值——`zh*` 为 `"弧形滑块"`，其它为 `"Arc slider"`。
- `haptic` 与 `sound` 仅为 Tone API 兼容而接受；NSH 没有触觉或声音引擎，
  因此不产生效果。

## API — ToneArcSlider

`ToneArcSlider`（别名 `ArcSlider`、默认导出；props 类型 `ToneArcSliderProps`
/ `ArcSliderProps`；相关类型 `ToneArcSliderArc`、`ToneArcSliderTone`、
`ToneArcSliderIcon`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `number` | — | 受控数值 |
| `defaultValue` | `number` | `min` | 非受控初始值 |
| `onValueChange` | `(value: number) => void` | — | 按下/拖动/键盘/辅助技术操作时以吸附值持续触发 |
| `min` / `max` | `number` | `0` / `100` | 数值范围 |
| `step` | `number` | `1` | 吸附步长（非正回退为 1） |
| `arc` | `"bottom" \| "top"` | `"bottom"` | 底部微笑弧或顶部拱形弧 |
| `tone` | `"primary" \| "accent" \| "warm"` | `"primary"` | 激活弧颜色 / 暖色渐变 |
| `ticks` | `number` | `21` | 外侧径向刻度数；`<= 1` 隐藏 |
| `startIcon` / `endIcon` | `ToneIconName \| JSX.Element` | — | 最小 / 最大端点的图标（NSH 字符串会解析为 `ToneIcon`） |
| `width` | `number` | `240` | 渲染宽度 pt；高度按 240:68 比例，最大 100% |
| `strokeWidth` | `number` | `5.5` | viewBox 单位的弧线宽 |
| `formatValue` | `(value: number) => string` | `String(value)` | `accessibilityValue.text` 与拖动提示的文字 |
| `showDragTooltip` | `boolean` | `false` | 拖动时显示悬浮数值气泡 |
| `disabled` | `boolean` | `false` | 变暗、不可交互、移出焦点与动作 |
| `readOnly` | `boolean` | `false` | 可聚焦但忽略所有编辑 |
| `error` | `string \| boolean \| null` | — | 错误消息（同时无效）或仅无效标记 |
| `invalid` | `boolean` | — | NSH 无效态样式/状态别名 |
| `haptic` / `sound` | `boolean` | — | 为兼容而接受；NSH 中为空操作 |
| `id` | `string` | 字段 `controlId` | 交互根 native id |
| `name` | `string` | 字段 `name` | 表单值键 |
| `locale` | `string` | 应用 locale | 选择 `zh*` 的本地化默认标签 |
| `aria-label` | `string` | — | 无障碍名称覆盖 |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | 无效状态覆盖 |
| `aria-labelledby` | `string` | 字段 label id | 设置时抑制默认标签 |
| `aria-describedby` | `string` | — | 额外描述 id/字符串兜底 |
| `accessibilityLabel` / `ariaLabel` | `string \| null` | — | NSH 版 `aria-label` |
| `accessibilityDescription` | `string \| null` | — | `aria-describedby` 之前的 NSH 描述兜底 |
| `className` / `class` | `string` | — | 外层行包装器类名 |
| `style` / `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 外层行包装器附加样式（按顺序合并） |
| `testID` | `string` | — | 根测试 id；后缀 `-canvas`、`-thumb`、`-tooltip`、`-tooltip-text`、`-start`、`-end` |

```tsx
import { signal } from "nsh";
import { ToneArcSlider } from "nsh-tone";

function Brightness() {
  const value = signal(68);
  return (
    <ToneArcSlider
      value={value()}
      onValueChange={(v) => value.set(v)}
      min={0}
      max={100}
      step={1}
      width={260}
      tone="warm"
      ticks={21}
      showDragTooltip
      startIcon="sun-moon"
      endIcon="zap"
      accessibilityLabel="Brightness"
      formatValue={(v) => `${v}%`}
    />
  );
}
```

## testIDs

- `${testID}` — 交互根（角色 `adjustable`、可聚焦、可按下）；禁用时透明度
  0.45。
- `${testID}-canvas` — 铺满根的 Canvas，不接收指针。
- `${testID}-thumb` — 位于弧上的 18pt 滑块 View。
- `${testID}-start` / `${testID}-end` — 两端图标包装器（对读屏隐藏；无图标
  时不渲染）。
- 拖动时的提示气泡：`${testID}-tooltip-anchor` →
  `${testID}-tooltip`（玻璃胶囊）→ `${testID}-tooltip-text`（格式化数值）。

## look 导出与纯函数

`packages/tone/src/looks/arc-slider.ts` 导出：

- 类型 `ToneArcSliderArc`、`ToneArcSliderTone`、`ArcSliderLookOptions`、
  `ArcSliderPoint`（`{ x, y, angleDeg, tangentDeg }`）、`ArcSliderTick`
  （`{ x1, y1, x2, y2, major, active }`）、`ArcSliderPalette`。
- 常量：`ARC_SLIDER_VIEWBOX_WIDTH` (240)、`ARC_SLIDER_VIEWBOX_HEIGHT` (68)、
  `ARC_SLIDER_CENTER_X` (120)、`ARC_SLIDER_RADIUS` (148)、
  `ARC_SLIDER_HALF_SWEEP_DEG` (38)、`ARC_SLIDER_FULL_SWEEP_DEG` (76)、
  `ARC_SLIDER_BOTTOM_CENTER_Y` (−102)、`ARC_SLIDER_TOP_CENTER_Y` (170)、
  `ARC_SLIDER_DEFAULT_WIDTH` (240)、`ARC_SLIDER_DEFAULT_STROKE_WIDTH` (5.5)、
  `ARC_SLIDER_DEFAULT_TICKS` (21)、`ARC_SLIDER_THUMB_SIZE` (18)、
  `ARC_SLIDER_TICK_INNER_OFFSET` (9)、`ARC_SLIDER_TICK_MAJOR_OUTER_OFFSET`
  (15)、`ARC_SLIDER_TICK_MINOR_OUTER_OFFSET` (12.5)、
  `ARC_SLIDER_TICK_MAJOR_WIDTH` (1.15)、`ARC_SLIDER_TICK_MINOR_WIDTH` (0.9)、
  `ARC_SLIDER_TICK_MAJOR_ALPHA` (0.72)、`ARC_SLIDER_TICK_MINOR_ALPHA` (0.42)、
  `ARC_SLIDER_MAJOR_TICK_EVERY` (5)、`ARC_SLIDER_ACTIVE_MIN_RATIO` (0.005)、
  `ARC_SLIDER_ICON_GAP` (8)、`ARC_SLIDER_ICON_PADDING` (4)、
  `ARC_SLIDER_ICON_SIZE` (14)、`ARC_SLIDER_TOOLTIP_OFFSET` (14)、
  `ARC_SLIDER_TOOLTIP_ENTER_SCALE` (0.84)、`ARC_SLIDER_TOOLTIP_ENTER_Y` (4)、
  `ARC_SLIDER_TOOLTIP_EXIT_SCALE` (0.88)、`ARC_SLIDER_TOOLTIP_EXIT_Y` (3)、
  `ARC_SLIDER_TOOLTIP_EXIT_MS` (110)、`ARC_SLIDER_TOOLTIP_REDUCED_MS` (120)、
  `ARC_SLIDER_TACTILE_SPRING` (`{ 500, 30, 0.8 }`)、
  `ARC_SLIDER_WARM_STOPS`（`0.38@0`、`0.68@0.65`、`0.96@1`）。
- `degToRad(deg)`；`snapArcSliderValue(raw, min, max, step)`；
  `resolveArcSliderArc(arc?)`；`resolveArcSliderTone(tone?)`；
  `resolveArcSliderDefaultLabel(locale?)`；
  `arcSliderPointOnArc(t, arc?, radius?)`；
  `arcSliderPointToRatio(vx, vy, arc?)`；
  `arcSliderValueFromPoint(vx, vy, arc, min, max, step)`；
  `arcSliderTicks(arc, ratio, ticks)`。
- `arcSliderLook(options?)` 返回 `{ axis, arc, tone, ticks, width,
  strokeWidth, wrapperStyle, rootStyle, focusVisibleStyle, iconWrapStyle,
  iconTint, canvasStyle, palette, thumbStyle(point, dragging),
  tooltipAnchorStyle(point), tooltipFrameStyle, tooltipStyle,
  tooltipTextStyle, draw(cx, widthPx, heightPx, ratio) }`。

## 测量与验证

- 组件测试 `tests/components/arc-slider.test.tsx` 5/5（入口
  `tests/components/entries/arc-slider.tsx`，1000×900，`platform: "linux"`）：
  - 纯辅助函数/常量：吸附/夹紧/小数步长、arc/tone 回退、中英默认标签、两种
    弧几何（端点、中点、切线）、点 → 比例饱和/投影、点 → 数值映射、刻度
    主次/激活/长度。
  - 布局/无障碍：默认 240×68 与宽 220 的顶部弧高 63pt；72% 滑块位于弧上
    对应点并使用浅色 token（`#ffffffff`、`#09090b14`）；两端图标槽分列滑块
    两侧且对读屏隐藏；`adjustable` 角色、标签/数值/描述、无效与禁用状态、
    readOnly 正常暴露。
  - 指针：按下中心映射 50%；`dragAndHold` +40pt 吸附 72 并显示提示 `72%`；
    拖动滑块切换填充/边框 token；松手卸载提示并恢复静止 token；顶部弧按下
    50 + 右拖 40pt 吸附 75（step 5）；暖色小数滑块按下 0.5 + 左拖 30pt 吸附
    0.3 并显示提示 `30%`；禁用与只读按下不写入日志；无效态按下仍映射中心
    50。
  - 键盘/表单：tab 焦点环、方向键 ±step、0..100 step 2 滑块
    PageUp/PageDown ±10、End/Home；tab 跳过禁用到只读且忽略按键；instant
    作用域内表单注册滑块按下 50，+20pt 拖动 60 且提示立即挂载、松手立即
    卸载，提交 `form:60`。
  - 减弱动效：提示以淡入淡出出现/消失（`72%`）；深色主题滑块 token
    `#27272aff` / `#ffffff24`，禁用透明度 0.45，拖动时边框切换 `#ffffff24` → `#86868dff`
    并恢复（仅在有背景滤镜平台叠加 78% 半透明镜头；linux 夹具保持滑块纸面）。
- 截图：`gallery/src/shots/arc-slider.tsx` 760×358（web trim 712×305，内容
  底 332，定高 358；light/dark 目检；Canvas 弧线、刻度、暖色渐变、滑块与
  状态均正确渲染）；`gallery/src/demos/arc-slider.tsx` 交互亮度表盘（tone/arc
  分段控制、Reset、拖动提示、状态行）作为新卡片加入 `gallery/App.tsx` 的
  Presence 之后（新起一行；画廊高度 headless 20136 / web 19273，footer y
  headless 20089 / web 19231）。
- 门禁：look-guard 3/3；`node scripts/tone.mjs audit` 0 违规；strict gate
  PASS（116/222）。

## 与 Tone 差异

- **渲染**：Tone 用内联 `<svg>` 的 `<line>`、`<path>` 与 `<linearGradient>`
  绘制刻度与弧线；NSH 版在 NSH `Canvas` 上用 2D 上下文（`arc`、
  `moveTo/lineTo`、`createLinearGradient`）程序化绘制相同几何，并响应式读取
  token 颜色。
- **提示定位**：Tone 用
  `translate(-50%, calc(-100% + 14px))` 锚定 motion span；NSH 版在百分比
  left/top 放零尺寸锚点，其上 14pt 的居中 frame 内放由 `createMotion()` 通道
  （`opacity`、`scale`、`translateY`）驱动的胶囊 View。
- **指针处理**：Tone 在根上使用 DOM pointer 事件；NSH 版组合
  `onPressDown` / `onPress` / `onPressUp` 与 `PanResponder` 及 2pt pan 激活，
  并在 `onPressDown` 与 `onPress` 之间去重点击。鼠标右键/触摸过滤遵循 NSH
  按下语义。
- **无障碍映射**：`role="slider"` 映射为 NSH `role="adjustable"`，配合
  `accessibilityValue={{ min, max, now, text }}` 与 increment/decrement
  `accessibilityActions`；无 DOM `aria-*` 属性，`aria-labelledby` 仅用于抑制
  默认标签（NSH 没有 id 引用关系）。
- **没有隐藏 input**：Tone 渲染 `<input type="hidden" name value>`；NSH 没有
  DOM input，因此 `name` 与字段/表单上下文通过 `useToneFormValue` 为
  `ToneForm` 提交注册数值。
- **触觉与声音**：`haptic` / `sound` 仅接受为空操作，因为 NSH 没有触觉或
  声音反馈引擎。
- **动效减弱**：Tone 通过 `useToneMotionMode` 与其过渡辅助解析；NSH 使用
  look 轴动效状态（`instant` / `reduced` / 完整）与 `TONE_EASINGS` 的
  out/exit 曲线，120ms 淡出使用 `ARC_SLIDER_TOOLTIP_REDUCED_MS`。
- **图标**：`startIcon` / `endIcon` 与 Tone 一样接受原始 JSX，同时额外接受
  NSH `ToneIconName` 字符串（渲染为 14pt、muted 着色的 `ToneIcon`）。
- **新增**：NSH 增加 `invalid`、`ariaLabel`、`accessibilityLabel`、
  `accessibilityDescription`、`class`、`style`、`wrapperStyle` 与 `testID`
  （含 canvas/thumb/tooltip/icon 后缀）。
