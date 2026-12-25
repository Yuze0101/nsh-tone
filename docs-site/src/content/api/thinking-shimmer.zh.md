---
title: Thinking Shimmer 思考微光文案
description: ToneThinkingShimmer — Tone UI 的行内推理/加载状态文案（bucket B：View (animate-pulse) + Text）：14pt/500 muted 单行截断标签加可选 13pt muted 等宽数字已用时长 `N.Ns`，6pt 间距居中行，非减弱动效下以 `animate-pulse` 脉动，置于礼貌（polite）`role="status"` 实时区域；负数/非有限时长隐藏，文本本地化安全，双语文档，深色 muted token。
order: 94
group: core
---

# Thinking Shimmer 思考微光文案

`ToneThinkingShimmer` 是 Tone 的推理/生成阶段行内微光状态文案，在 NSH 上由纯
**View + Text** 构成（不依赖 base 组件；bucket B `View (animate-pulse)`）。
渲染 14pt/500 muted 单行截断标签；提供有效 `elapsedSec` 时在其右侧以 6pt
间距显示 13pt muted 等宽数字时长（`N.Ns`）。根为行内状态行（居中、随容器
延展）并设置 `role="status"` 与 `accessibilityLiveRegion="polite"`。

**动效**：非减弱动效时根节点带 Tailwind `animate-pulse`（不透明度 1 ↔ 0.5），
`reduceMotion()` 开启时省略。Tone 用 1.8s 的 muted → ink → muted 渐变扫光
裁剪到文字；NSH 的差异见「与 Tone 的差异」。

**标签**：14pt/500（`text.caption`）、行高 21、muted ink（`tone-text-muted`），
单行省略；`flexShrink: 1` 与 `minWidth: 0` 让长标签截断而时长仍可读。

**已用时长**：`elapsedSec` 为有限数且 ≥ 0 时格式化为 `${elapsedSec.toFixed(1)}s`
（如 `2.4` → `"2.4s"`、`0` → `"0.0s"`、`12` → `"12.0s"`）。负数、`NaN`、
`Infinity` 与 `undefined` 会完全隐藏时长节点。时长为 13pt/400
（`text.sm`）、行高 19.5、muted ink、等宽数字（`fontVariant: ["tabular-nums"]`），
不收缩。

```tsx
import { ToneThinkingShimmer } from "nsh-tone";

function Thinking() {
  return (
    <ToneThinkingShimmer
      text="Analyzing context and design tokens..."
      elapsedSec={2.4}
    />
  );
}
```

## API — ToneThinkingShimmer

`ToneThinkingShimmer`（默认导出；别名 `ThinkingShimmer`、
`ThinkingShimmerProps`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `text` | `string` | 必填 | 推理/生成期间显示的微光状态标签 |
| `elapsedSec` | `number` | — | 已用秒数，渲染为 `N.Ns`；负数/非有限值隐藏 |
| `class` / `className` | `string` | — | 根附加类（追加在 `animate-pulse` 之后） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到行内行的根样式（NSH 新增） |
| `accessibilityLabel` | `string \| null` | — | 状态区域的无障碍名称覆盖（NSH 新增） |
| `testID` | `string` | — | 根 `testID`；后缀 `-label` 与 `-elapsed` |

测试 id 后缀：`-label` 为微光文案，`-elapsed` 为时长文案。

## Look 导出（`looks/thinking-shimmer.ts`）

- 类型：`ThinkingShimmerLookOptions { style?: Live<ViewStyle | undefined> }`。
- 纯函数：`formatThinkingElapsed(elapsedSec?: number): string | null` ——
  有限且 `>= 0` → `${elapsedSec.toFixed(1)}s`，否则 `null`。
- `thinkingShimmerLook(options)` 返回：
  - `rootStyle` —— 行、alignItems center、gap 6、minWidth 0、合并 `style`；
  - `labelStyle` —— caption 14pt/500、行高 21、`tone-text-muted`、
    `numberOfLines: 1`、`textOverflow: "ellipsis"`、`flexShrink: 1`、
    `minWidth: 0`；
  - `elapsedStyle` —— sm 13pt/400、行高 19.5、`tone-text-muted`、
    `fontVariant: ["tabular-nums"]`、`numberOfLines: 1`、`flexShrink: 0`。

## 行为与无障碍

- **状态区域**：根为 `role="status"` + `accessibilityLiveRegion="polite"`；
  未覆盖标签时无障碍名称由标签与时长组合（如 `"Analyzing context and design
  tokens... 2.4s"`）。`accessibilityLabel` 替换名称而不改变可见文案。
- **响应式**：`text`、`elapsedSec`、`class`/`className` 与 `style` 通过响应式
  绑定读取，更新文案或时长会在原位更新文本与无障碍名称；深浅色切换会更新
  muted token。
- **截断**：在受限容器中行保持宽度，标签收缩到剩余空间（保持单行 21pt）且
  时长保留自身宽度；行高始终 21pt。
- **减弱动效**：`reduceMotion()` 时省略 `animate-pulse`，保留静态 muted 文案。
- **主题**：两段文本均响应式读取 `tone-text-muted`：浅色 `#505056ff`，深色
  `#b4b4baff`。

## 实测（900pt 桌面、linux、浅色，列宽 420pt）

- 主行（`text="Analyzing context and design tokens..."`、`elapsedSec=2.4`）：
  根 420×21 x=20,y=62；标签 293×21 x=20,y=62；时长 29×19 x=319,y=63（标签后
  6pt，垂直居中）。
- 排版：标签 14pt/500、行高 21、`#505056ff`；时长 13pt/400、行高 19.5、
  `#505056ff`。
- 无时长（`text="Thinking…"`）：根 420×21 x=20,y=97；无 `-elapsed` 节点。
  `elapsedSec=0` 渲染 `0.0s`；`-3`、`NaN`、`Infinity` 均隐藏。
- 中文标签「正在检索组件契约与对比度指标…」配 `elapsedSec=1.25` 渲染时长
  `1.3s`；带 `accessibilityLabel="Agent is thinking"` 的实例角色为
  `status`，label 与 name 均为 `Agent is thinking`。
- 240pt 容器内的长标签配 `elapsedSec=12.34`：根 240×21 x=20,y=342；标签
  198×21 x=20,y=342（单行）；时长 36×19 x=224,y=343（`12.3s`），末端与
  260pt 容器边缘齐平。
- 额外样式（`paddingLeft: 10`、`marginTop: 6`）在 420pt 列中：根 420×21
  x=20,y=383；标签 108×21 x=30,y=383；时长 29×19 x=144,y=384（`3.0s`）。
- 响应式切换为 `"Checking component contracts and contrast ratios…"` /
  `12.0s`：根 420×21 x=20,y=62；标签 378×21 x=20,y=62；时长 36×19
  x=404,y=63；再切为 `"Thinking"` / `0.4s`。无障碍名称跟随新文案与时长。
- 深色：标签与时长颜色 `#b4b4baff`；切回浅色恢复 `#505056ff`。

## 与 Tone 的差异

- **动效与颜色**：Tone 的 `.tone-shimmer-text` 使用 105deg
  `muted → ink → muted` `linear-gradient` + `background-clip: text`、220%
  背景尺寸与 1.8s 无限背景位置扫光。NSH 支持静态 `backgroundClip: "text"`
  但无法动画背景位置，因此标签保持 muted token 并以 `animate-pulse`
  （1 ↔ 0.5）脉动，与 NSH `ToneToolTrace`、`ToneChatMessage` 适配中的运行中
  微光一致；`reduceMotion()` 时关闭脉动。
- **元素与布局**：以 `View` 行 + 两个 `Text` 代替 `span.inline-flex`；子项以
  6pt 间距居中，在列中随容器延展、在行中随内容定宽，标签通过
  `numberOfLines: 1` + 省略 + `flexShrink: 1` 截断，`alignSelf` 交给父容器。
- **属性与导出**：保留 Tone 的 `text`、`elapsedSec`、`className`（`class` 为
  别名）；NSH 新增 `style`、`accessibilityLabel`、`testID`。不透传
  `data-slot`/HTML `data-*`，无 `key` 属性；导出别名 `ThinkingShimmer`、
  `ThinkingShimmerProps`。
- **时长**：与 Tone 相同的 `toFixed(1)s` 格式与有限/非负守卫；以纯 `Text`
  （不经过 `ToneText`）加等宽数字样式渲染。
