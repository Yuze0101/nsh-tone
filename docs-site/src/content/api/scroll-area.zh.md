---
title: Scroll Area 滚动容器
description: ToneScrollArea — Tone UI 滚动容器，基于 nsh Scroll + nsh/base Scrollbar + looks/scroll.ts：plain/outline/raised/subtle 表面、圆角裁剪、内容内边距、Tone 覆盖式滚动条（tone-rail 轨道 + 6pt muted 药丸滑块）、垂直/水平滚动、scrolling/hover/always 模式与淡入淡出、原生滚轮/拖拽/吸附透传。
order: 32
group: core
---

# Scroll Area 滚动容器

`ToneScrollArea` 包装 `nsh` `Scroll` 与 `nsh/base` `Scrollbar`，外观来自
`looks/scroll.ts` 的 `scrollAreaLook`：

- **原生滚动**：滚动、惯性、回弹、吸附、双指缩放与滚动事件都由 `nsh` `Scroll` 原生负责；
  滚动条替换为 Tone 覆盖式 `Scrollbar`——12pt 宽 `tone-rail` 药丸轨道、内缩 4pt、圆角 6，
  内部 6pt 圆角滑块取 `tone-ink-muted` 55% 透明度，随内容比例伸缩、可拖动、点击轨道跳转。
- **表面变体**：`plain`（默认）透明无边框；`outline` 纸面 `tone-bg-surface` + 1px
  `tone-border`、10pt 圆角；`raised` 同 outline 加 `shadowXs`；`subtle` 凹槽纸面
  `tone-bg-subtle` + 1px `tone-border`、10pt 圆角。非 plain 表面带 `overflow: hidden` 裁剪圆角。
- **内边距**：`padding` 作用在随内容滚动的 content 视图上（默认 0），不随视口固定。
- **方向**：默认垂直；`horizontal` 改为水平滚动，轨道沿底边放置（高 12pt、左右内缩 4pt）。
- **显示模式**：`mode="scrolling"`（默认，滚动时出现并在 `idle` 后淡出）、`"hover"`（悬停
  在滚动条上或滚动时出现）或 `"always"`（常显）。`motion` 默认
  `TONE_SCROLLBAR_MOTION = { enter: 160, exit: 220, idle: 1200 }`，`reduceMotion()` 时进/出
  时间归零（即时显隐）。`minThumbLength` 默认 36pt。
- **透传**：`fadingEdgeLength`（边缘淡出）、`bounces`、`smoothWheel`、`pagingEnabled`、
  `snapToInterval`、`snapToOffsets`、`contentInset`、`contentOffset` 与 `onScroll`、
  `onScrollEnd`、`onScrollDragStart`、`onScrollDragEnd`、`onMomentumStart`、`onMomentumEnd`
  直接交给 `nsh` `Scroll`。
- **滚动条开关与标签**：`scrollbar={false}` 隐藏 Tone 滚动条（平台指示器也关闭，保持全平台
  一致外观）；`accessibilityLabel` 为滚动条读屏名称（如 "Inbox"）。

> 容器必须有界：给 `style` 传 `{ height: 180 }`、`{ width, height }` 或在弹性父容器里传
> `{ flex: 1 }`；无高度约束时视口高度会塌缩为 0。

## 用法

```tsx
import { signal, Text, View } from "nsh";
import { ToneScrollArea } from "nsh-tone";

const offset = signal(0);

<ToneScrollArea
  accessibilityLabel="Inbox"
  variant="outline"
  padding={8}
  mode="always"
  style={{ width: 220, height: 180 }}
  onScroll={(e) => offset.set(Math.round(e.offset.y))}
>
  {messages.map((m) => (
    <View style={{ paddingVertical: 6 }}>
      <Text>{m.from}</Text>
      <Text>{m.text}</Text>
    </View>
  ))}
</ToneScrollArea>

<ToneScrollArea accessibilityLabel="Build log" variant="subtle" scrollbar={false} style={{ height: 120 }}>
  <Text>{log}</Text>
</ToneScrollArea>

<ToneScrollArea accessibilityLabel="Recent files" horizontal variant="raised" padding={8} style={{ height: 96 }}>
  <View style={{ flexDirection: "row", gap: 8 }}>{cards}</View>
</ToneScrollArea>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | — | 滚动内容 |
| `variant` | `Live<"plain" \| "outline" \| "raised" \| "subtle">` | `"plain"` | 容器表面 |
| `padding` | `Live<number>` | `0` | 内容内边距（随内容滚动） |
| `horizontal` | `boolean` | `false` | 水平滚动（轨道沿底边） |
| `scrollbar` | `boolean` | `true` | 是否渲染 Tone 覆盖式滚动条 |
| `mode` | `"scrolling" \| "hover" \| "always"` | `"scrolling"` | 滚动条显示时机 |
| `motion` | `ScrollbarMotion` | `TONE_SCROLLBAR_MOTION` | 显隐时长与方式（reduceMotion 时即时） |
| `minThumbLength` | `number` | `36` | 滑块最短长度（pt） |
| `fadingEdgeLength` | `number \| { start?, end? }` | — | 内容边缘淡出长度 |
| `bounces` | `boolean` | `true`（基座） | 边缘回弹 |
| `smoothWheel` | `boolean` | `false`（基座） | 桌面平滑滚轮 |
| `pagingEnabled` | `boolean` | `false` | 按视口分页吸附 |
| `snapToInterval` / `snapToOffsets` | `number` / `number[]` | — | 吸附间隔 / 偏移 |
| `contentInset` / `contentOffset` | `Partial<Edges>` / `Partial<{x,y}>` | — | 内容留白 / 初始偏移 |
| `accessibilityLabel` | `string \| null` | — | 滚动条读屏名 |
| `testID` | `string` | — | 根标识；视口默认 `${testID}-viewport`、滚动条 `${testID}-bar` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名（尺寸与弹性） |
| `onScroll` / `onScrollEnd` / `onScrollDragStart` / `onScrollDragEnd` / `onMomentumStart` / `onMomentumEnd` | 回调 | — | 透传 `nsh` `Scroll` 事件 |

## 状态与 Token

| 项 | 规则 |
|---|---|
| `plain` | 透明、无边框、无阴影，仅定位上下文 |
| `outline` | `tone-bg-surface` + 1px `tone-border`，圆角 `radii.md` 10pt |
| `raised` | outline + `shadowXs` |
| `subtle` | `tone-bg-subtle` + 1px `tone-border`，圆角 10pt |
| 滚动条轨道 | 绝对定位，垂直：宽 12pt、上/下/右内缩 4pt；水平：高 12pt、左/右/下内缩 4pt；padding 3、圆角 6、`tone-rail` |
| 滚动条滑块 | 6pt 药丸（垂直宽 6 / 水平高 6），圆角 3，`tone-ink-muted` 55% alpha |

- 浅色 token：surface `#ffffffff`、border `#e8e8ebff`、subtle `#fafafaff`、`tone-rail`
  `#09090b11`（rgba 0.065 量化）。
- 深色 token：surface `#171719ff`、border `#262629ff`、subtle `#121213ff`、`tone-rail`
  `#ffffff14`（rgba 0.08 量化）。
- 布局实测：220×180 plain 根内视口同尺寸；8pt 内边距首行 x=根+8、y=根+8、宽 204；
  outline 200×160 带 1px 边框与 12pt 内边距时首行 x=根+13、宽 174，竖向滚动条
  x+宽=根右−1−4、y=根+1+4、高 150；水平 360×110 outline 轨道宽 350、高 12、底边内缩 1+4。

## 无障碍与交互

- 原生 `Scroll` 保持滚动语义与键盘/触摸滚动；`Scrollbar` 以 `accessibilityLabel` 命名
  （如 "Inbox"），四向拖动与点击轨道由 `nsh/base` 实现。
- 桌面支持滚轮（`app.wheel` 可测），触屏支持拖动与惯性；滚动事件携带 `{ offset,
  contentSize, size, zoomScale }`。
- 内容适配无障碍树；`scrollbar={false}` 时仅隐藏滚动条，不影响内容可读性与滚动。
- `reduceMotion()` 开启时默认 `motion` 的进/出时长置 0，滚动条即时显隐。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（新 `looks/scroll.ts` 只用 token）。
- 组件测试：`tests/components/scroll-area.test.tsx`（2 个 NSH 测试）：
  - 浅色/触摸：plain 根 220×180 透明无边框无阴影，视口同尺寸，8pt 内边距首行 (根+8,
    根+8) 宽 204、行距 28；覆盖滚动条宽 12、高 172、右边内缩 4、上边内缩 4，背景
    `#09090b11`、圆角 6、读屏名 "Rows"；outline 背景 `#ffffffff`、边 `#e8e8ebff`、圆角 10、
    无阴影，12pt 内边距首行 x=根+13、宽 174，滚动条内缩边框+4；raised 有 `shadowXs`；
    subtle `#fafafaff` 且 `scrollbar={false}` 时不存在 `-bar`；滚轮 y=120 后状态 `y:120`、
    事件含 `scroll:120`、首行上移 120 且 `clipped:true`；水平轨道高 12、宽 350、贴底内缩，
    滚轮 x=150 后 `x:150`、事件含 `x:150`、首列左移 150、y 不变；
  - 深色/live 切换：outline/raised `#171719ff`、边 `#262629ff`、subtle `#121213ff`、滚动条
    `#ffffff14`；滚轮 y=90 生效并悬停滚动条；切换亮色后 outline `#ffffffff`、subtle
    `#fafafaff`、滚动条 `#09090b11`、raised 边 `#e8e8ebff`；切回深色恢复，验证主题响应式。
- 截图：`docs/screenshots/scroll-area/light.png`、`dark.png`（760×260；outline 收件箱、
  subtle 构建日志、raised 水平卡片三栏，均 `mode="always"` 显示轨道与滑块）。
- 演示：`gallery/src/demos/scroll-area.tsx`（Buttons 卡片；outline 收件箱 + subtle 构建日志 +
  outline 水平最近文件 + 偏移状态行）；gallery 测试断言 `demo-scroll-inbox-bar` 名称 "Inbox"、
  初始 `Inbox 0 · Recent 0`、滚轮 y=96 与 x=120 后状态更新；gallery 高度调为 1100×3860。
