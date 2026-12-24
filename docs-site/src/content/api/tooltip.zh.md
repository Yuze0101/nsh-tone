---
title: Tooltip 文字提示
description: ToneTooltip — Tone UI 文字提示在 nsh/base Tooltip 上的实现：包裹触发元素、悬停延迟/键盘聚焦即显、label + shortcut 快捷键提示或富内容、placement/align/offset/margin/delay、受控/非受控开关、Tone 纸面气泡与无障碍语义。
order: 13
group: core
---

# Tooltip 文字提示

`ToneTooltip` 在触发器外包一层收缩视图，并把 `nsh/base` `Tooltip` 挂到该视图的 `tooltip` 属性上
（NSH 的提示必须附着在元素本身）：指针在触发器上停留 `delay` 后或键盘焦点移入时立即显示，
指针离开/按压或焦点离开时隐藏；触摸屏默认不自动显示，可通过 `open` 由应用控制。

- **气泡**：`tooltipLook`（`tone-bg-popover` 纸面、1px `tone-border` 描边、`radii.sm` 6pt 圆角、
  `padding` 横 8 纵 4、`gap: 8`、`elevation.shadowMd`）；`rich` 时变为纵向布局、内边距 10。
- **内容**：默认渲染 `label`（`tooltipText`：`text.xs`、`popover-foreground`）与可选 `shortcut`
  （`tooltipNote`：`text.xs`、`tone-ink-muted`）；`content` 可传入任意富内容（标题/多行说明）。
- **定位**：`placement`（默认 `top`，空间不足自动翻到对侧）、`align`（默认 `center`）、
  `offset`（默认 6）、`margin`（默认 8）；`onPosition` 由基座提供（不在此封装）。
- **动效**：气泡 120ms `opacity` 淡入/淡出（`cubic-bezier(0.23, 1, 0.32, 1)`），起始/结束样式
  `opacity: 0`。
- **包装视图**：默认 `alignSelf: "flex-start"` 收缩包裹触发器，可用 `wrapperStyle` 调整
  （例如让触发器撑满宽度）。

## 用法

```tsx
import { ToneButton, ToneTooltip } from "nsh-tone";

<ToneTooltip label="Copy link" shortcut="⌘K" delay={400}>
  <ToneButton size="sm" variant="secondary" label="Copy" />
</ToneTooltip>

<ToneTooltip
  placement="right"
  rich
  content={
    <View style={{ gap: 2 }}>
      <Text style={{ fontSize: 13 }}>Shipped yesterday</Text>
      <Text style={{ fontSize: 12 }}>Arriving Friday</Text>
    </View>
  }
>
  <ToneButton variant="ghost" label="Order 1024" />
</ToneTooltip>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | 必填 | 触发元素（按钮、图标等），提示包裹在其外层视图上 |
| `label` | `string` | — | 气泡文本（未提供 `content` 时使用） |
| `content` | `JSX.Element` | — | 自定义气泡内容，替代 `label`/`shortcut` |
| `shortcut` | `string` | — | label 后的快捷键提示（如 `⌘K`） |
| `open` | `boolean` | — | 受控显示；未给时由基座管理 |
| `defaultOpen` | `boolean` | `false` | 非受控初始显示 |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | 首选方向（自动翻面） |
| `align` | `"start" \| "center" \| "end"` | `"center"` | 沿该边对齐 |
| `offset` | `number` | `6` | 触发器与气泡间距 |
| `margin` | `number` | `8` | 与安全区边缘的距离 |
| `delay` | `number` | `500` | 指针停留毫秒数；键盘聚焦立即显示；`Infinity` 仅由 `open` 控制 |
| `disabled` | `boolean` | `false` | 禁用提示（悬停/聚焦均不显示；`open` 仍可强制显示） |
| `rich` | `boolean` | `false` | 纵向富内容布局（`tooltipLook({ rich: true })`） |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 悬停/聚焦开关事件（reason 为 `hover` 或 `focus`） |
| `onOpen` / `onClose` | `() => void` | — | 显示 / 消失（含应用主动关闭） |
| `testID` | `string` | — | 触发器包装 `${testID}-trigger`；气泡 `${testID}`；label 文本 `${testID}-label` |
| `wrapperStyle` | `ViewStyle` | `{ alignSelf: "flex-start" }` | 触发器包装样式 |
| `style` / `class` | 样式 / 类名 | — | 气泡追加样式（覆盖 `tooltipLook`）/ 类名 |

## 状态与 Token

| 元素 | Token / 样式 |
|---|---|
| 气泡 | `tone-bg-popover`、1px `tone-border`、`radii.sm`（6pt）、`borderCurve: continuous`、`paddingHorizontal: 8`、`paddingVertical: 4`、`gap: 8`、`elevation.shadowMd` |
| 富内容气泡 | `flexDirection: column`、`paddingVertical: 10` |
| Label | `tooltipText`：`text.xs`、`popover-foreground`（= `tone-ink`） |
| Shortcut | `tooltipNote`：`text.xs`、`tone-ink-muted` |
| 动效 | 120ms `opacity`，`cubic-bezier(0.23, 1, 0.32, 1)` |

- 气泡样式在 JSX 内通过 `bubbleStyle()` 求值，主题切换后即时重着色。
- 触发器包装默认收缩包裹（`alignSelf: "flex-start"`），避免整行都触发提示。

## 无障碍

- 基座 `Tooltip` 为纯提示：不接收指针、不拦截按压，触发器的点击/按下行为不受影响。
- 键盘焦点移到触发器上时提示立即显示（无需等待 `delay`），焦点离开即隐藏；对桌面/Web 与大多数
  平台适用（macOS/iOS 非终端由系统让提示仅跟随指针）。空格/回车等按键照常作用于触发器。
- 气泡文本可被读屏读取；`shortcut` 作为独立说明文本呈现；`disabled` 时不显示任何提示。
- 触摸屏默认不自动弹提示（避免遮挡），由应用通过 `open` 控制显示。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/tooltip.test.tsx`（3 个 NSH 测试，桌面 `platform: "linux"`）：
  - 悬停：初始不显示；悬停 `Copy` 后出现 `id:tip-copy`，含 `Copy link` 与 `⌘C`，气泡
    `#ffffffff` 底 / `#e8e8ebff` 边 / 圆角 `[6,6,6,6]`，位于触发器上方；`Delete` 的
    `placement="bottom"` `offset=10` 气泡在触发器下方满足间距；`Order` 的富内容显示两行
    （`Shipped yesterday` / `Arriving Friday`）；禁用提示悬停 250ms 后仍不显示；
  - 焦点与受控：Tab 聚焦 `Copy` 立即显示，Tab 移到 `Delete` 后 `Copy` 气泡退出、`Delete` 显示；
    `toggle-pin` 按钮由应用 `open` 固定显示/关闭；受控悬停上报 `pin true hover` 与 `pin false hover`；
  - 主题切换：light 气泡 `#ffffffff`、文本 `#09090bff`；切换深色后悬停同一触发器气泡变为
    `#1d1d20ff` 底 / `#262629ff` 边 / `#fafafaff` 文本。
- 截图：`docs/screenshots/tooltip/light.png`、`dark.png`（760×220）。
- 演示：`gallery/src/demos/tooltip.tsx`（Overlays & Menus 区段：`Hover · ⌘K` 触发器 + `Pin tooltip`）。
