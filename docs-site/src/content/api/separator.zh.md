---
title: Separator 分割线
description: ToneSeparator — Tone UI 分割线，基于普通 View：subtle/default/strong 三种粗细、可调厚度、居中标签两侧等宽线，以及随主题切换的 token。
order: 21
group: core
---

# Separator 分割线

`ToneSeparator` 是画在普通 `View` 上的细分隔线（`nsh/base` 无基座分割线；bucket B 组合），外观
来自 `looks/surface.ts`：

- **粗细权重**：`subtle` 用 `tone-border-subtle`，`default` 用 `tone-border`，`strong` 用
  `tone-border-strong`；线条圆角为 `thickness / 2`。
- **厚度**：`thickness` 点数，默认 1；非正或非有限值回退 1；`style` 在 look 之后合并，可覆盖
  高/宽。
- **水平（默认）**：独立线条（`alignSelf: "stretch"`、高 `thickness`）撑满容器宽度。提供
  `label` 时根变为居中行（`gap: 10`），两侧为等宽 `flexGrow` 线条，中间是 12pt、500、
  `tone-ink-muted` 标签（如 "or continue with"）。
- **垂直**：宽 `thickness`、`height: "100%"`、`alignSelf: "stretch"`，撑满有高度的行或固定高度
  容器（父容器无高度时高度为 0）。垂直时忽略 `label`。
- **无障碍**：NSH 的可访问角色里没有 separator，因此线条为装饰、无角色；`label` 按普通文本
  顺序朗读。需要表达分隔含义时可给 `accessibilityLabel`，将根合并为以该名称命名的单个可访问元素。

## 用法

```tsx
import { ToneSeparator } from "nsh-tone";

<ToneSeparator />

<ToneSeparator tone="strong" thickness={2} />

<ToneSeparator label="or continue with" />

<View style={{ flexDirection: "row", alignItems: "center", height: 64, gap: 12 }}>
  <Text>Left</Text>
  <ToneSeparator orientation="vertical" />
  <Text>Right</Text>
</View>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 水平撑满宽度；垂直撑满父高度 |
| `tone` | `"subtle" \| "default" \| "strong"` | `"default"` | 边框 token 权重 |
| `thickness` | `number` | `1` | 线条厚度点数（≤ 0 或非有限 → 1） |
| `label` | `string` | — | 仅水平：两侧线条间的居中标签 |
| `accessibilityLabel` | `string \| null` | — | 为读屏分组并命名该元素 |
| `testID` | `string` | — | 根标识；带标签时线条 `-line-start` / `-line-end`，标签 `-label` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式（在 look 后合并）/ 类名 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| subtle 线 | `tone-border-subtle`，圆角为厚度一半 |
| default 线 | `tone-border`（light `#e8e8ebff`、dark `#262629ff`） |
| strong 线 | `tone-border-strong`（light `#d4d4d8ff`、dark `#3f3f44ff`） |
| 带标签行 | 行、居中、`gap: 10`；线条 `flexGrow: 1` / `flexShrink: 1` |
| 标签 | `text.xs` 12pt、500、`tone-ink-muted`（`#505056ff` → `#b4b4baff`）、`flexShrink: 0` |
| 水平独立线 | 高 `thickness`、`alignSelf: stretch`、线条色 |
| 垂直独立线 | 宽 `thickness`、`height: "100%"`、`alignSelf: stretch` |

- 颜色与标签样式在 JSX 内读取，主题切换时线条与标签即时重着色。

## 无障碍

- 线条是没有文本与角色的装饰 View（NSH 角色集没有 separator），读屏会跳过。
- `label` 是普通 `Text`，按内容顺序朗读。
- 提供 `accessibilityLabel` 时根设 `accessible` 并带该名称，适用于分隔有业务含义区域的情况。
- 不可聚焦、不可按压。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/separator.test.tsx`（2 个 NSH 测试，桌面 `platform: "linux"`）：
  - 水平：default `#e8e8ebff`、300×1；subtle `#09090b0e`；strong `#d4d4d8ff`；
    `thickness={2}` 高 2；`style={{ height: 7 }}` 覆盖为 7；带标签行标签位于等宽前后线之间
    （前线在标签前结束、标签在后线前结束、两线宽度差 ≤ 1），标签 `#505056ff` 12pt 500，线条
    `#e8e8ebff` 1pt 与 subtle `#09090b0e` 2pt；垂直在 64pt 行内高 64、宽 1
    （`#e8e8ebff`），加粗垂直宽 3、色 `#d4d4d8ff`，24pt 容器内高 24，垂直 `label` 不渲染文本；
  - 主题切换：default → `#262629ff`、strong → `#3f3f44ff`、标签 → `#b4b4baff`、垂直 →
    `#262629ff`。
- 截图：`docs/screenshots/separator/light.png`、`dark.png`（760×240；subtle/default/strong、
  带标签行与垂直分割线）。
- 演示：`gallery/src/demos/separator.tsx`（Status & Icons 卡片）；gallery 测试检查 demo 线条与
  `or continue with 或`。
