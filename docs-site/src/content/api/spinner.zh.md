---
title: Spinner 加载指示器
description: ToneSpinner — Tone UI 圆形加载指示器，基于普通 View：旋转圆环（22% 透明轨道 + 实色引导弧）、14/18/24pt 或显式直径、八种色调、右侧或下方标签与 busy progressbar 角色。
order: 25
group: feedback
---

# Spinner 加载指示器

`ToneSpinner` 是画在普通 `View` 上的圆形加载指示器（无基座 Spinner；bucket B 组合），外观来自
`looks/spinner.ts`：

- **圆环**：正方形直径（`borderRadius: diameter / 2`），边框宽
  `max(2, round(diameter / 8))`，轨道为 22% 色调（`alphaOf(tint, 0.22)`），`borderTopColor`
  为实色引导弧。除 `reduceMotion()` 开启外以 Tailwind `animate-spin` 旋转（开启时保持静态圆环）。
- **尺寸**：`sm` 14pt（2pt 边框）、`md` 18pt（2pt，默认）、`lg` 24pt（3pt），或显式 `size`
  点数（最小 8；非正/非有限回退 18；32 使用 4pt 边框）。
- **色调**：`primary`（`tone-ink`）、`accent`（`tone-accent-solid`）、`muted`
  （`tone-ink-muted`），语义色 `tone-success-ink`、`tone-warning-ink`、`tone-danger-ink`、
  `tone-info-ink`、`tone-ai-ink`。
- **标签**：可选文本位于圆环右侧（`labelPlacement="end"`，默认；行居中，≤14pt 环间距 6pt，
  否则 8pt）或下方（`"bottom"`；列居中，间距 6pt）。标签 500 字重、`tone-ink-muted`，字号按环
  直径 12pt（≤14）/ 13pt（≤20）/ 15pt（>20）。
- **布局**：根 `alignSelf: flex-start`；无标签时根即圆环占位。

## 用法

```tsx
import { ToneSpinner } from "nsh-tone";

<ToneSpinner label="Loading…" />
<ToneSpinner size="sm" />
<ToneSpinner size="lg" tone="accent" label="Syncing" />
<ToneSpinner size={32} tone="success" label="Saving" labelPlacement="bottom" />
<ToneSpinner tone="danger" label="Retrying" accessibilityLabel="Retrying upload" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg" \| number` | `"md"`（18） | 圆环直径点数 |
| `tone` | `ToneSpinnerTone` | `"primary"` | `primary` / `accent` / `muted` / `success` / `warning` / `danger` / `info` / `ai` |
| `label` | `string` | — | 位于圆环右侧或下方的可见文本 |
| `labelPlacement` | `"end" \| "bottom"` | `"end"` | 标签在右侧或下方 |
| `accessibilityLabel` | `string \| null` | `label` 或 `"Loading"` | progressbar 读屏名称 |
| `testID` | `string` | — | 根标识；圆环 `-ring`，标签 `-label` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 圆环 | `diameter × diameter`、`borderRadius: diameter / 2`、边框 `max(2, round(diameter / 8))` |
| 轨道 / 引导弧 | 边框 `alphaOf(tint, 0.22)`；`borderTopColor` 为 tint |
| 色调 | primary `tone-ink`；accent `tone-accent-solid`；muted `tone-ink-muted`；语义 `tone-<tone>-ink` |
| 旋转 | `animate-spin`（`reduceMotion()` 开启时省略） |
| 标签 | 500 字重 `tone-ink-muted`；按直径 12 / 13 / 15pt |
| 根 | `alignSelf: flex-start`；行间距 6/8 或列间距 6 |

- 圆环与标签在 JSX 内读取主题 token，外观切换时轨道、引导弧与标签即时重着色。

## 无障碍

- 根为 `progressbar` 且标记 `busy`（`accessibilityState.busy`），无数值（不确定进度），名称取
  `accessibilityLabel`，否则可见 `label`，否则 "Loading"。圆环为装饰。
- 不接收按压、不获取焦点。
- reduced-motion 下移除旋转动画；busy 角色仍向读屏传达进行中。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/spinner.test.tsx`（2 个 NSH 测试，桌面 `platform: "linux"`）：
  - 尺寸与布局：md 18×18 边框 `[2,2,2,2]`；sm 14×14；lg 24×24 边框 `[3,3,3,3]`；显式
    32×32 边框 `[4,4,4,4]`；标签字号 12 / 13 / 15pt、`#505056ff`、500；end 标签在环右侧且
    垂直居中，bottom 标签在环下方且根更高；无障碍：`progressbar`、名称 `Loading…`、
    `busy: true`；覆盖名称 `Fetching data`；无标签默认 `Loading`；light 圆环包含 success
    `#156f57ff`、danger `#bf2328ff`、AI `#524ec2ff`、muted `#505056ff`；
  - 主题切换：圆环含 `#fafafaff`（primary）、success `#1fd8a4ff`、danger `#ff9592ff`、
    AI `#b1a9ffff`；标签 `#b4b4baff`。
- 截图：`docs/screenshots/spinner/light.png`、`dark.png`（760×230；尺寸、八种色调、下方标签与
  无标签）。
- 演示：`gallery/src/demos/spinner.tsx`（Status & Icons 卡片）；gallery 测试检查小号圆环。
