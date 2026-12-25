---
title: 环形进度条
description: ToneProgressRing —— Tone UI 的环形进度（C 类：Canvas 弧线）：NSH 以 Canvas 绘制（不使用 SVG），四档光学尺寸 xs 16 / sm 24 / md 42 / lg 64pt（线宽 1.5 / 1.5 / 2 / 2.5pt，读数 12 / 12 / 13 / 14pt），九种色调（neutral / accent / info / success / warning / destructive / ai，以及 `completion` ≥75 success · 40–74 warning · <40 destructive 与 `usage` ≥90 destructive · 70–89 warning · <70 success）；确定进度在 440ms 内沿 drawer 曲线从 12 点方向滚动圆头弧线，不确定模式以 20% 色调铺满轨道并叠加 25% 四分之一弧线每 0.65s 旋转 360°；读数在 `xs`/`sm` 中位于环后内联（6pt 间距），在 `md`/`lg` 中居中叠于环上，600 字重 ink 等宽数字；减弱/瞬时动效直接跳到目标并静止轨道；`role="progressbar"`，min 0、max `safeMax`、`now` 为钳制值（不确定时省略），文本为中英文百分比 / 进行中（`Progress` / `进度`、`In progress` / `进行中`）。
order: 110
group: core
---

# 环形进度条

`ToneProgressRing` 是 Tone 的**环形进度指示器**：紧凑的圆环用于展示确定进度（`value` / `max`，默认 `0` / `100`）或不确定轨道，支持九种语义色调、`completion` / `usage` 语义阈值模式，以及可选的百分比或自定义读数。确定进度会从 12 点方向把激活弧线滚动到目标百分比；不确定模式以 20% 色调的完整轨道配 25% 四分之一弧线绕环旋转。小尺寸（`xs`、`sm`）把读数内联放在圆环之后，避免溢出；`md` / `lg` 把读数居中叠在圆环上。

Tone 使用内联 SVG 圆（`stroke-dasharray` / `stroke-dashoffset`、`.tone-spinner` 旋转）并以 `motion/react` 驱动，读数使用 `ToneRollingNumber`。NSH 没有 SVG，因此组件在 NSH `Canvas` 上用 `arc` / `stroke` 绘制轨道与激活弧线，并把 `createAnimatedValue` 插值（扫描终止角与轨道旋转角）直接绑定到 Canvas 参数由原生驱动动画，无需 JS 逐帧循环。样式全部来自 `looks/progress-ring.ts`。

## 布局与几何

| 元素 | 取值 |
|---|---|
| 根（`role="progressbar"`） | inline-flex 横向、居中、`flexShrink 0`、`alignSelf: flex-start`、`userSelect: none`；尺寸为 `xs`/`sm` 且有读数时 `gap 6pt`；额外 `style` 最后合并 |
| 环容器（`-ring`） | 相对定位 `px × px` 方框：`xs` 16、`sm` 24、`md` 42（默认）、`lg` 64pt，子项居中 |
| 画布（`-canvas`） | `px × px`，`pointerEvents: none`，无障碍隐藏（`accessible={false}`）；绘制时把 `px` 坐标系缩放至实际画布尺寸 |
| 线宽 | 提供 `strokeWidth` 时直接使用，否则取预设：`xs` 1.5、`sm` 1.5、`md` 2、`lg` 2.5pt；半径 `max(1, (px − stroke) / 2)`，让描边始终居中 |
| 轨道（确定） | 完整圆，线帽 `butt`，颜色 `tone-bg-muted`，`lineWidth = stroke` |
| 轨道（不确定） | 完整圆，线帽 `butt`，颜色为解析后色调色的 20% 透明度（`alphaOf(tone, 0.2)`，不是样式 opacity） |
| 激活弧（确定） | 圆头弧线从 `−π/2`（12 点）顺时针扫到 `−π/2 + 2π × pct/100`，颜色为解析后色调色；`pct <= 0` 时不绘制 |
| 激活弧（不确定） | 圆头四分之一弧 `−π/2 … 0`（跨度 `π/2`），绕圆心按轨道角旋转；减弱/瞬时动效时静止在 0°（右上象限） |
| 读数（`-readout`） | `xs`/`sm`：内联渲染在根行内、圆环之后；`md`/`lg`：`position: absolute` 四边贴合（`-overlay`）居中叠于环上，`pointerEvents: none`；所有读数 `600` 字重、`tone-ink`、`fontVariant: ["tabular-nums"]`、行高等于字号（`leading-none`） |
| 读数字号表 | `xs` 12pt、`sm` 12pt、`md` 13pt、`lg` 14pt（来自作用域度量的 `tone-text-xs` / `sm` / `caption`） |

## 进度解析与色调

- `safeMax = Number.isFinite(max) && max > 0 ? max : 100`；`clampedValue = Number.isFinite(value) ? min(safeMax, max(0, value)) : 0`；`pct = clampedValue / safeMax × 100`；`roundedPct = Math.round(pct)`。
- 色调按 `pct`（不是四舍五入后的百分比）解析：

| `tone` | 解析后的描边 |
|---|---|
| `neutral`（默认） | `tone-primary` |
| `accent` | `tone-accent` |
| `info` | `tone-info` |
| `success` | `tone-success` |
| `warning` | `tone-warning` |
| `destructive` | `tone-danger` |
| `ai` | `tone-primary` |
| `completion` | `>= 75%` success · `40–74%` warning · `< 40%` destructive |
| `usage` | `>= 90%` destructive · `70–89%` warning · `< 70%` success |

## 读数

- 内容优先级：`children`（只要定义即生效，包括 `null`）覆盖一切；否则仅当 `showValue` 为 `true` 且 `indeterminate` 为 `false` 时才有节点。有节点时优先 `formatValue(pct, clampedValue, safeMax)`，否则 `${roundedPct}%`。
- 字符串 / 数字节点渲染为带读数文字样式的 `Text`；JSX / 数组节点渲染在居中的包装 `View`（`-readout`）中，不注入文字样式，请自带文字样式。
- `formatValue` 返回 `null`/`undefined`（或 `children={null}`）时隐藏读数并去掉内联 6pt 间距。
- `indeterminate` 时忽略 `showValue`；`children` 仍会渲染（`md`/`lg` 居中、`xs`/`sm` 内联）。
- 默认读数（`65%`）是普通 `Text`：`ToneRollingNumber` 尚未重建，数字不会滚动；它保留同样的 600 字重 ink 等宽样式并暴露为 `-readout`。

## 动效

| 阶段 | 行为 |
|---|---|
| 确定进度入场 / 变化（完整动效） | 扫描动画值从 0 出发，在 `PROGRESS_RING_ROLL_MS = 440ms` 内沿 `PROGRESS_RING_DRAWER_EASING = [0.32, 0.72, 0, 1]`（Tone `roll` + `TONE_EASE_DRAWER`）缓动到目标百分比；`value` 变化时从当前扫描值重新瞄准 |
| 不确定（完整动效） | 旋转动画值在 `PROGRESS_RING_SPIN_MS = 650ms` 内以 `0 → 360` 度线性无限循环；四分之一弧线绕环顺时针旋转 |
| 减弱 / 瞬时动效 | 扫描值直接跳到目标（`sweep.set(pct)`），不滚动；轨道保持 0° 静止四分之一弧线（不旋转） |
| 色调 / token 变化 | Canvas 描边立即切换到新 token 颜色（Canvas 上没有 300ms 颜色过渡） |

`createAnimatedValue(0)` 插值为弧线角度（`[0,100] → [−π/2, 3π/2]`）与轨道弧度（`[0,360] → [0, 2π]`），直接传入 Canvas `arc` / `rotate`，由 NSH 原生驱动动画，无需 JS 每帧重绘。`effect` 响应 `indeterminate`、钳制百分比与 `motion.state()`（会把最近的 `ToneThemeScope` 模式与 NSH `reduceMotion()` 合并），变化或卸载时清理运行中的动画。

## 无障碍与语言

- 根节点 `role="progressbar"`、`accessible={true}`，读屏名称取 `accessibilityLabel` / `ariaLabel` / `"aria-label"` / `label`，否则按语言默认 `Progress`（英文）或 `进度`（`zh*`）。
- `accessibilityValue`：`{ min: 0, max: safeMax }`，加 `now: clampedValue`（不确定时省略）与 `text`：`${roundedPct}%`，不确定时为 `In progress`（英文）/ `进行中`（`zh*`）。即使未开启 `showValue` 也会提供文本。
- `accessibilityDescription` 透传到根节点描述；Canvas 对辅助技术隐藏；圆环不可交互（无焦点与按键处理）。

## API —— ToneProgressRing

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `number` | `0` | 当前进度；钳制到 `[0, max]`；`indeterminate` 时忽略 |
| `max` | `number` | `100` | 上限；非有限或 `<= 0` 时回退 100 |
| `indeterminate` | `boolean` | `false` | 持续轨道：20% 色调轨道 + 25% 旋转四分之一弧线 |
| `size` | `"xs" \| "sm" \| "md" \| "lg"` | `"md"` | 光学尺寸（16 / 24 / 42 / 64pt） |
| `tone` | `ToneProgressRingTone` | `"neutral"` | `neutral`、`accent`、`info`、`success`、`warning`、`destructive`、`ai`、`completion`、`usage` |
| `strokeWidth` | `number` | 预设线宽 | 显式描边宽度（pt） |
| `showValue` | `boolean` | `false` | 显示百分比读数（不确定时忽略） |
| `formatValue` | `(pct, value, max) => JSX.Element \| JSX.Element[] \| string \| number \| null \| undefined` | — | 开启 `showValue` 时的自定义读数 |
| `label` | `string` | 本地化默认 | 无障碍名称回退（`Progress` / `进度`） |
| `children` | `JSX.Element \| JSX.Element[] \| string \| number \| null` | — | 自定义读数 / 中心内容，覆盖 `showValue` 与 `formatValue` |
| `locale` | `string` | NSH `locale()` | 默认名称与数值文本语言（`zh*` 中文） |
| `trackClassName` | `string` | — | Tone API 兼容属性；接受但 Canvas 轨道没有可套用的 SVG 元素 |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string` | — | 读屏名称覆盖（NSH 别名，优先于 `label`） |
| `accessibilityDescription` | `string \| null` | — | 读屏描述补充 |
| `className` / `class` | `string` | — | 根节点额外 class（两者都给时 `className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 额外根样式，最后合并 |
| `testID` | `string` | — | 根节点 testID；派生后缀见下表 |

别名：`ToneProgressRing`（同时为默认导出）、`ProgressRing`、`ToneProgressRingSize` / `ProgressRingSize`、`ToneProgressRingTone` / `ProgressRingTone`、`ToneProgressRingProps` / `ProgressRingProps`。

## testID

| 后缀（前缀为 `testID`） | 元素 |
|---|---|
| （`testID` 本身） | 根视图（`role="progressbar"`） |
| `-ring` | `px × px` 相对定位环容器 |
| `-canvas` | 绘制轨道与激活弧线的 Canvas |
| `-overlay` | 绝对居中的读数层（仅 `md` / `lg` 且有读数时） |
| `-readout` | 读数 `Text`（字符串/数字节点）或包装 `View`（JSX/数组节点），有读数时存在 |

## look 导出与纯函数

`packages/tone/src/looks/progress-ring.ts`：

- 常量：`PROGRESS_RING_METRICS`、`PROGRESS_RING_STROKE_MAP`、`PROGRESS_RING_TRACK_TOKEN`、`PROGRESS_RING_INDETERMINATE_TRACK_ALPHA 0.2`、`PROGRESS_RING_INDETERMINATE_OFFSET_RATIO 0.75`、`PROGRESS_RING_INDETERMINATE_ARC_RATIO 0.25`、`PROGRESS_RING_ROLL_MS 440`、`PROGRESS_RING_SPIN_MS 650`、`PROGRESS_RING_INLINE_GAP 6`、`PROGRESS_RING_START_ANGLE −π/2`、`PROGRESS_RING_END_ANGLE 3π/2`、`PROGRESS_RING_ORBIT_ANGLE π/2`、`PROGRESS_RING_DRAWER_EASING [0.32, 0.72, 0, 1]`。
- 纯函数：`resolveProgressRingSize`、`progressRingMetric`、`resolveProgressRingStroke`、`progressRingRadius`、`progressRingCircumference`、`resolveProgressRingProgress`、`resolveProgressRingTone`、`progressRingStrokeToken`、`progressRingTargetOffset`、`resolveProgressRingLabel`、`resolveProgressRingValueText`、`progressRingReadoutText`、`progressRingPalette`、`drawProgressRing`。
- `progressRingLook(options?)` 返回 `size`、`metric`、`px`、`stroke`、`indeterminate`、`progress`、`tone`、`strokeToken`、`palette`、`isSmall`、`radius`、`circumference`、`draw(cx, width, height, { sweepAngle, spinRadians })`、`rootStyle`、`ringStyle`、`canvasStyle`、`overlayStyle`、`readoutWrapStyle`、`readoutStyle`。

## 测量

- `tests/components/progress-ring.test.tsx` 3/3 通过：纯函数（尺寸预设与线宽、半径下限、周长、目标偏移、进度钳制含非有限值与非正 max、completion/usage 阈值、描边 token 映射、本地化名称与数值文本、角度/缓动/时长）；渲染（progressbar 角色 / 名称 / 数值文本，覆盖默认、中文、覆盖名称、确定、不确定与钳制场景；16/24/42/64pt 环与画布尺寸；内联读数间距与垂直居中；`md`/`lg` 居中叠层对齐；12/12/13/14pt 600 ink 读数；无值、不确定与空格式时隐藏读数；自定义格式化、字符串 / JSX children 与自定义 max；响应式 bump 65 → 90 → 钳制 100、重置 0；减弱/瞬时读数）；暗色读数颜色 `#fafafaff` → 亮色 `#09090bff` 并保持实时更新。
- 亮色断言：读数颜色 `#09090bff`、默认 ink `#09090bff`、读数 600 字重、行高 12 / 14、overlay 与环边界一致（42×42）、间距 6pt。
- 截图：`docs/screenshots/progress-ring/{light,dark}.png`（760×440，web 目标）展示尺寸预设、不确定轨道、自定义格式化、completion/usage 阈值与七种解析色调，卡片下方为三张动效/读数说明卡。画廊新增 Progress Ring 卡片（与 Navigation Menu 卡片配对），包含 usage/completion 环、轨道、小尺寸色调环以及预设/推进按钮。
- 画廊高度更新：无头 20682 → 20836（footer y 20635 → 20789）；web 19810 → 19956（footer y 19768 → 19914）；画廊 light/dark 1100×19956 已重拍并裁剪底部检查；`gallery/App.test.tsx` 新增 Progress Ring 演示测试（预设、推进、钳制 70 → 85 → 100、无障碍数值）。look-guard 3/3，audit 438 文件 0 违规。

## 与 Tone 的差异

- **渲染**：Tone 用内联 `<svg>` 圆与 `stroke-dasharray` / `stroke-dashoffset`；NSH 无 SVG，因此在 `Canvas` 上用 `arc` / `stroke` 绘制轨道与弧线，几何一致（描边居中、`px × px`、`-π/2` 起点、激活圆头、轨道平头）。`trackClassName` 为 API 兼容而接受，但无法作用到 Canvas 子形状。
- **动画驱动**：Tone 以 `motion.circle` 动画 `strokeDashoffset` 并用 CSS `.tone-spinner` 旋转；NSH 用 `createAnimatedValue` 插值绑定 Canvas 弧线终止角与旋转角，由原生 Canvas 直接动画，无 JS 逐帧循环。完整动效下首次挂载从 0% 滚动到目标；减弱与瞬时都直接跳到目标（Tone 的 reduced 覆盖也是瞬时），不确定轨道静止。
- **描边颜色过渡**：Tone 在色调变化时对 `stroke` 做 `var(--tone-dur-sheet)`（300ms）过渡；Canvas 重绘立即使用新 token。
- **读数数字**：Tone 默认读数为 `ToneRollingNumber`（数字滚动）；NSH 在 `rolling-number` 组件落地前渲染静态等宽 `Text`（`${roundedPct}%`，600 ink）。`formatValue` / `children` 覆盖行为同 Tone。
- **自定义 JSX 读数**：Tone 通过包装 `<span>` 继承读数字体；NSH 把 JSX/数组节点放进居中 `View`，不注入文字样式（字符串/数字节点获得读数 `Text` 样式）。
- **ARIA 映射**：Tone 在 `div` 上设置 `aria-valuemin` / `aria-valuemax` / `aria-valuenow` / `aria-valuetext`；NSH 映射为 `role="progressbar"` 加 `accessibilityValue`（`min`、`max`、不确定时省略 `now`、`text`）。Canvas 对无障碍隐藏，根节点不可交互。
- **新增**：NSH 别名（`accessibilityLabel`、`ariaLabel`、`accessibilityDescription`、`className` / `class`，两者都给时 `className` 优先）、导出 look 常量 / 纯函数与 `drawProgressRing`，以及 `-ring` / `-canvas` / `-overlay` / `-readout` testID。
