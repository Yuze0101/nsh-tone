---
title: Rating 评分
description: ToneRating — Tone UI 克制的星形/圆形评分组件，基于 NSH View + Canvas 路径绘制与 looks/rating.ts ratingLook：1.5pt 几何字形（空 32% 描边、满填充、左半裁切半星）、sm 16 / md 20 / lg 26 字号、指针 32pt / 触控 40pt 命中区、radiogroup + radio 语义与方向键/Home/End/数字键、指针半星、可清除复位、悬停预览、受控/非受控值、只读 image 角色、禁用 45% 变淡、危险描边 + alert 错误行、等宽 x / max 读数与分档标签、zh/en 标签。
order: 61
group: core
---

# Rating 评分

`ToneRating` 是 Tone 克制的评分组件：一行几何星形或圆形字形，可选等宽
`x / max` 读数与分档标签。Tone 使用 SVG 字形、CSS 动画与 React 表单状态；
NSH 版基于 `View` 按压目标 + `Canvas` 路径（`Path2D`）与
`looks/rating.ts` 的 `ratingLook` 重建。空字形以色调 32% 透明度描边，满
分填充，半分在裁切的左半区填充——`allowHalf` 一眼可辨。字形行是
`radiogroup` + `radio` 项（`readOnly` 时改为 `image`），支持指针半星、
悬停同时预览数值与分档、可清除复位、radiogroup 键盘导航以及显式只读 /
禁用 / 错误状态。全部使用 `tone-*` token（无颜色字面量），实时跟随
`setColorScheme` / `ToneThemeScope`。

```tsx
import { signal } from "nsh";
import { ToneRating } from "nsh-tone";

function ServiceSurvey() {
  const score = signal(3);
  return (
    <ToneRating
      value={score()}
      onChange={score.set}
      showValue
      allowHalf
      clearable
      labels={["Poor", "Fair", "Good", "Great", "Excellent"]}
    />
  );
}
```

## API

`ToneRating`（别名 `Rating`；`RatingProps` 为 `ToneRatingProps` 别名；同时
是默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `Live<number \| undefined>` | — | 受控分值（`0..max`）；非有限数归 `0`，其余夹到 `0..max` 并取整（`allowHalf` 时取到 `0.5` 步进） |
| `defaultValue` | `number` | `0` | 非受控初始分值；传响应式 getter 或不传值为受控模式 |
| `onChange` | `(value: number) => void` | — | 按下、键盘修改或清除（`0`）时以最终分值回调；结果与当前分值相同时不触发 |
| `max` | `number` | `5` | 字形数量；向下取整并夹到 `1..10`（`safeRatingMax`） |
| `allowHalf` | `boolean` | `false` | 允许 `0.5` 步进：指针按左半边、键盘方向键按 0.5 步、半填充字形 |
| `clearable` | `boolean` | `false` | 再次按下当前分值（或数字键 `0`、`Home`）复位为 `0` |
| `shape` | `"star" \| "circle"` | `"star"` | Canvas 绘制的几何字形 |
| `tone` | `"default" \| "accent" \| "warning"` | `"default"` | 字形墨色 token：`tone-ink`、`tone-accent` 或 `tone-warning` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 字形尺寸 `16 / 20 / 26`；按压目标 `max(指针 ? 32 : 40, 字形 + 8)` |
| `showValue` | `boolean` | `false` | 在字形旁显示等宽读数（`allowHalf` 时显示 `3.5`，否则 `3`，随后 `/ max`） |
| `labels` | `ReadonlyArray<string>` | — | 从分值 `1` 开始的分档标签（1 分对应 `labels[0]`）；当前分档（`labels[ceil(value) - 1]`）显示在读数旁及项标签内 |
| `readOnly` | `boolean` | `false` | 显示静态字形（无按压目标、无焦点）；组暴露 `role="image"` 与 `Rated x out of max`（或 `评分 x / max`）标签 |
| `disabled` | `boolean` | `false` | 组整体 45% 透明，radiogroup 与各项标记禁用并拒绝按压 |
| `required` | `boolean` | `false` | 为 Tone API 对齐保留；不应用原生 required 标记 |
| `name` | `string` | — | 为 Tone API 对齐保留；NSH 无隐藏表单字段 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示危险 alert 行并设为组描述；任意真值将组标记无效并绘制 1pt 危险描边 |
| `locale` | `string` | `"en"` | `zh*` 切换组标签（评分 / 评分 x / max）及无标签分档时的项标签（`x 分（共 max 分）`） |
| `id` | `string` | — | 根 native ID；错误行使用 `${id}-err` |
| `aria-label`、`accessibilityLabel` | `string \| null` | — | 组无障碍标签；覆盖默认 `Rating`/`评分` 与只读摘要 |
| `aria-labelledby` | `string` | — | 抑制默认组标签；NSH 组件视图无法跨引用兄弟标签 |
| `aria-describedby`、`accessibilityHint`、`accessibilityDescription` | `string \| null` | — | 组描述；错误消息优先 |
| `class` / `className` | `string` | — | 根列的类名（`class` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到根列（margin、flex、alignSelf、width） |
| `testID` | `string` | — | 根 testID；各部件为 `${testID}-group`、`-item-N`、`-value`、`-label`、`-error` |

Look / 辅助导出（`looks/rating.ts`，同时从根入口导出）：

- `RATING_SIZE_PX` — `{ sm: 16, md: 20, lg: 26 }`。
- `RATING_TONE_TOKEN` — `{ default: "tone-ink", accent: "tone-accent", warning: "tone-warning" }`。
- `safeRatingMax(max)` — 非有限数 → `5`，否则向下取整并夹到 `1..10`。
- `clampRatingScore(value, max, allowHalf)` — 非有限数 → `0`；夹到 `0..max`；半分取到 `0.5`，否则取整。
- `ratingLook({ size?, tone?, interactive?, disabled?, error?, labels?, style? })`：
  根列（`alignSelf: "flex-start"`、column、gap 4、`minWidth: 0`，最后
  合并 `style`）、行（row、居中、gap 10）、组（row、居中、gap 4、
  `radii.sm` 6、1pt 透明或 `tone-danger` 边、禁用 45% 透明）、字形尺寸/
  墨色、项方块（`max(指针 ? 32 : 40, px + 8)`、padding 4、`radii.sm`、
  居中、pointer/not-allowed 光标、按压过渡、指针悬停 scale `1.14` 与按下
  scale `0.92`（减少动效时关闭）、focus-visible `focusRing()`）、只读字形
  包裹（padding 2）、读数行（gap 10）内 13pt 等宽数值（600 ink）与
  `/ max`（400 muted）、标签包裹（`minWidth` ≈ 最长标签 × 0.56 × 字号，
  `minHeight` 1.35×）、13pt 500 muted 单行标签、错误行（row、居中、
  gap 6、maxWidth 100%）与 13pt 500 `tone-danger-ink` 文本。
- 类型 `ToneRatingSize`、`ToneRatingShape`、`ToneRatingTone`、
  `RatingLookOptions`。

### 字形绘制

每个字形是 `px × px` 的 NSH `Canvas`，在 24 单位空间内绘制
（`scale(px / 24)`，因此描边恒为 **1.5pt**，圆头圆角）：

- **星形**：`Path2D("M12 2.6l2.82 5.71 6.3.92-4.56 4.44 1.08 6.27L12 16.98l-5.64 2.96 1.08-6.27-4.56-4.44 6.3-.92L12 2.6z")`。
- **圆形**：以 `(12, 12)` 为圆心、半径 `8.5` 的圆弧。
- **空**：仅用 32% 透明度的色调描边（`alphaOf(tint, 0.32)`）。
- **满**：实心填充 + 色调描边。
- **半**：先描完整轮廓，再裁切到左半区（`rect(0, 0, 12, 24)`）并在内部填充色调。

## 行为与实测

- **radiogroup 语义**：可交互评分渲染 `radiogroup`（标签 `Rating`，
  `locale="zh"` 时为 `评分`），内含 `max` 个 `radio` 项。传 `labels` 时
  各项标签为 `1 / 5 (Poor)`…（半星选中项为 `2.5 / 5 (Good)`）；不传时
  为 `1 out of 5`（中文 `1 分（共 5 分）`）。选中态跟随当前值（匹配的满/
  半项 `checked` 为 `"true"`，其余 `"false"`）。按下第 3 项提交 `3`，更新
  受控值、读数（`3`）、分档（`Good`）与 `onChange` 日志（`basic:3`）；
  外部 `Set 5` 再次同步读数与分档。`max={3}` 渲染 3 项且标签为
  `1 / 3 (Bad)`；`max={10}` 渲染 10 项。
- **尺寸与布局**：默认触控项 40×40；5 项组宽 218×42（1pt 透明边 +
  5×40 + 4×4 gap），`cornerRadii` 为 `[6,6,6,6]`；有效态组边框为
  `#00000000`。指针平台下 sm/md 项为 32×32（字形 16/20 + 8），lg 为
  34×34（26 + 8）。只读 md 字形包裹实测 24×24（20 + 2×2）。
- **半星与清除（指针）**：`allowHalf` 下按第 3 项 `x = 4`（左半）提交
  `2.5`（`2.5 / 5 (Good)`，第 3 项选中）；按 `x = 28`（右半）提交 `3`
  （`3.0`）。`clearable` 下再次按当前分值清零为 `0`，再按同一项恢复为
  `2`（`clear:0`、`clear:2`）。
- **悬停预览**：指针平台悬停第 4 项时读数与标签实时预览 `4` / `Great`，
  不改变受控值（`Score 0`）也不触发 `onChange`；鼠标离开组后恢复 `0`
  且无标签。
- **键盘**：桌面平台下 Tab 聚焦第一项并显示焦点环（`boxShadow`）。
  `ArrowRight`/`ArrowUp` 递增 `1`（`allowHalf` 时 `0.5`）并把焦点移到新
  分值对应项；`ArrowLeft`/`ArrowDown` 递减（`clearable` 时下限 `0`，否则
  `step`）；`Home` 跳到下限，`End` 跳到 `max`；数字键 `1..max` 跳到该
  分档并聚焦，`0` 在 `clearable` 时清零。`Space`/`Enter` 通过原生按压
  （`clickCount === 0`）激活焦点项且只提交一次。半星导航读数为
  `2.5 → 3.0 → 2.5`；数字键 `4`、`0` 后再按 Space 只提交一次 `4`；
  随后 `ArrowDown` 到达 `3.5`。
- **只读 / 禁用 / 错误**：`readOnly` 渲染 `image` 组，标签为
  `Rated 3.5 out of 5`（中文 `评分 4.5 / 5`），仅紧凑字形包裹、无 radio
  子项。`disabled` 将组与各项置禁用、应用 45% 透明，按压抛出
  `ERR_NSH_TEST_DISABLED` 且不写日志。`error="Pick a rating"` 设置组
  描述，绘制危险边框（浅色 `#ce2d32ff`、深色 `#cb3c41ff`），渲染
  `role="alert"` 行（12pt `circle-alert` 图标 + `danger-ink` 13pt/500
  文本，浅色 `#bf2328ff`、深色 `#ff9592ff`）；布尔 `error` 仅绘制危险
  边。
- **主题**：浅色读数墨色 `#09090bff`，`/ max` 与标签 muted `#505056ff`；
  深色墨色 `#fafafaff`，muted `#b4b4baff`。只读数值在深色保持墨色。
  所有颜色来自 Tone token，`ToneThemeScope` 的字号、圆角、动效状态实时
  读取。

## 与 Tone 的差异

- **字形渲染**：Tone 用 SVG 星/圆图标与 CSS 动画；NSH 在 `Canvas` 上用
  `Path2D`、`arc`、裁切与填充/描边绘制相同几何形状。保留 1.5pt 圆头圆角
  描边，但无 SVG DOM 或 CSS 描边过渡。
- **动效**：不重现弹簧脉冲环、数字滚动、分档标签滑动与错误
  `AnimatePresence` 折叠——读数、标签与错误即时更新。悬停/按下字形
  scale（`1.14` / `0.92`）使用 NSH 状态样式，减少动效时关闭。
- **表单上下文**：未接入 `ToneFieldContext` / `useToneFormError`，请显式
  传入 `error`。`required` 与 `name` 仅为 API 对齐保留——无隐藏 input、
  `aria-required` 或原生表单提交。
- **错误环**：使用始终存在的 1pt 组边框（有效时透明、无效时
  `tone-danger`）代替 CSS `box-shadow` 环，避免布局跳动，但常驻 2pt
  布局占位。
- **RTL**：无方向检测；半星按压按 LTR 坐标读取项的左半边。
- **标签列宽**：Tone 通过 CSS grid 镜像列宽；NSH 以最长标签估算
  `minWidth`（`长度 × 0.56 × 字号`），标签不会挤动读数，但预留为启发式
  近似值。
- **roving tabIndex**：NSH `View` 的可聚焦性只能是布尔值，因此每个可
  交互项都是独立 Tab 停靠点（方向键以编程方式移动焦点）；键盘修改后
  通过项 ref 聚焦。
- **结构在挂载时确定**：`max` 与 `readOnly` 对应的项列表在组件挂载时
  选定；不支持运行时修改 `max`/`readOnly`（value、shape、tone、size、
  labels、error 与 style 为响应式）。
- **无触感/音效**：不触发 Tone 的 `triggerToneHaptic("selection")` 与
  `triggerToneSound("tick")`。
- **无障碍映射**：只读用 `role="image"` + 摘要标签替代；`aria-labelledby`
  仅抑制默认标签而非跨视图引用；`aria-describedby` /
  `accessibilityHint` / `accessibilityDescription` 映射为组描述。额外
  接受 `accessibility*` 与 `class`/`className` 别名。
