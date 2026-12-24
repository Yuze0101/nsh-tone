---
title: Skeleton 骨架屏
description: ToneSkeleton — Tone UI 加载占位，基于普通 View：带微光渐层的静音色脉冲块、多行文本（末行缩短）、rect / rounded / circle 形状、自定义尺寸与圆角、减弱动效下移除脉冲，并可选暴露 busy progressbar 角色。
order: 26
group: feedback
---

# Skeleton 骨架屏

`ToneSkeleton` 是画在普通 `View` 上的加载占位（无基座 Skeleton；bucket B 组合），外观来自
`looks/skeleton.ts`：

- **块体**：填充 `tone-bg-muted`，叠加 105° 线性渐变微光，峰值色
  `tone-skeleton-shimmer`（浅色 `rgba(255, 255, 255, 0.55)` / 深色
  `rgba(255, 255, 255, 0.06)`）；`flexShrink: 0`。
- **形状（`variant`）**：`text`（默认）、`rect`、`rounded`、`circle`。文本条高度为 `height`
  （或 `lineHeight`，默认 12pt）；`rect` / `rounded` 默认高 48pt；`circle` 为 `size`
  （默认 40pt）正方形。
- **文本行**：`lines` 1–12（默认 1；夹取并取整）。多行时根为列布局、间距 `gap`（默认 8pt），
  末行宽度占 60%（数值 `width` 取 `width × 0.6`，其余为 `"60%"`），其余行铺满；`lines={1}`
  时文本条直接作为根。
- **宽度与圆角**：`width` 默认铺满（`"100%"`），可传点数或百分比；圆形忽略 `width` 使用
  `size`。圆角默认 text/rect 用 `radii.sm`（6pt）、`rounded` 用 `radii.md`（10pt）、
  `circle` 用 `size / 2`；可用点数或 `sm` / `md` / `lg` / `pill`（9999）覆盖。
- **动效**：`animation` 为 `pulse`（默认）或 `none`。`pulse` 给每个块加 Tailwind
  `animate-pulse`（不透明度降到一半再恢复），`reduceMotion()` 开启时省略。

## 用法

```tsx
import { ToneSkeleton } from "nsh-tone";

<ToneSkeleton />
<ToneSkeleton lines={3} />
<ToneSkeleton variant="circle" size={40} />
<ToneSkeleton variant="rounded" width={240} height={96} />
<ToneSkeleton width={120} height={12} radius="pill" animation="none" />
<ToneSkeleton lines={2} accessibilityLabel="Loading inbox" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `"text" \| "rect" \| "rounded" \| "circle"` | `"text"` | 占位形状 |
| `lines` | `number` | `1` | 文本行数，夹取到 1–12；其它形状忽略 |
| `size` | `number` | `40` | 圆形直径点数 |
| `width` | `number \| "${number}%" \| "auto"` | `"100%"` | 条宽度；多行末行数值宽度缩为 60% |
| `height` | `number` | 文本 12 / rect 与 rounded 48 | 块高度；文本用作行高 |
| `lineHeight` | `number` | `12` | 未设 `height` 时的文本行高 |
| `gap` | `number` | `8` | 文本行间距 |
| `radius` | `number \| "sm" \| "md" \| "lg" \| "pill"` | 随形状 | 圆角覆盖 |
| `animation` | `"pulse" \| "none"` | `"pulse"` | 减弱动效时移除脉冲 |
| `accessibilityLabel` | `string \| null` | — | 将组暴露为 busy `progressbar`；否则装饰性 |
| `testID` | `string` | — | 根标识；多行文本子项为 `-line-0…n` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 填充 | `tone-bg-muted`（浅色 `rgba(9, 9, 11, 0.045)` / 深色 `rgba(255, 255, 255, 0.075)`） |
| 微光 | `linear-gradient(105deg, transparent 32%, tone-skeleton-shimmer 50%, transparent 68%)` |
| 圆角 | text/rect `radii.sm`（6pt）、rounded `radii.md`（10pt）、circle `size / 2` |
| 动效 | 每块 `animate-pulse`，`reduceMotion()` 时省略 |
| 多行文本根 | 列布局、`gap` 8pt、`alignSelf: stretch` |

- 块体在 JSX 中读取主题 token，外观切换时填充与微光即时重着色（深色 `tone-bg-muted` 为
  `rgba(255, 255, 255, 0.075)`）。
- 非正或非有限数值回退默认值（`size` 40、`gap` 8、`lineHeight` 12、`height` 48）；`lines`
  夹取到 1–12。

## 无障碍

- 默认装饰性：根 `accessible={false}`（无角色、非 busy），读屏跳过占位块。
- 传入 `accessibilityLabel` 时根变为可访问、`role="progressbar"`、
  `accessibilityState={{ busy: true }}`，名称为该标签；多行文本的角色在组容器上而非单条上。
- 块不接收按压、不获取焦点。
- 减弱动效下移除 `animate-pulse`，块保持静态。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/skeleton.test.tsx`（2 个 NSH 测试，桌面 `platform: "linux"`）：
  - 形状与 token：默认文本 `#09090b0b`、圆角 `[6,6,6,6]`、高 12；三行高 52 且末行宽
    180/300；自定义 `height={10}` + `gap={6}` 高 58 且末行 144/240；`lines={0}` 夹到 1；
    rect 180×48 圆角 6；rounded 120×32 圆角 10；circle 40×40 圆角 20；circle `size={24}`
    圆角 12；pill 圆角 9999；`lines={99}` 夹到 12（高 140）；装饰性根无角色且
    `busy: false`；带标签根为 `progressbar`、名称 "Loading inbox"、`busy: true`；
  - 主题切换：文本、圆形与行块切换到深色 `#ffffff13`。
- 截图：`docs/screenshots/skeleton/light.png`、`dark.png`（760×290；文本行、头像行、
  rect/rounded、pill 与圆形梯度）。
- 演示：`gallery/src/demos/skeleton.tsx`（Status & Icons 卡片）；gallery 测试检查多行演示。
