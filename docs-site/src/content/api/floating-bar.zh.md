---
title: Floating Bar 悬浮操作条
description: ToneFloatingBar — Tone UI 的底部选择/操作坞在 NSH 上的实现（bucket B：View + LayoutAnimation）：floating 玻璃药丸、主色计数药丸 + 支持文案、包裹式操作行、24pt 幽灵清除钮、Enter/Exit 弹性运动、计数变更原生 LayoutAnimation、inline / fixed 底部居中停靠（安全区 + 软键盘）、可选 Escape 清除、全部颜色来自 tone-* token。
order: 77
group: core
---

# Floating Bar 悬浮操作条

`ToneFloatingBar` 是 Tone 的底部选择/操作坞，在 NSH 上以 **View +
`LayoutAnimation` + `keymap`** 组合实现。它是一枚 `floating` 玻璃药丸表面
（`glassSurfaceLook("floating")`：实底 `popover` 纸面——浅色 `#ffffff` /
深色 `#1d1d20`——1pt `tone-border` / `tone-border-strong` 边与两层 `shadowPopover`），
内含可选的主色计数药丸（20pt 高、最小 20pt 宽、12pt/600
等宽数字）、计数旁 13pt/500 的支持文案、调用方传入的操作按钮行，以及可选的
24pt 幽灵清除钮。条宽按内容收缩（`width: "fit-content"`），超过视口宽 −32pt
时自动换行，所有子项间距 8pt。

`position="inline"`（默认）随文档流放置，`position="fixed"` 通过 NSH 的
`Overlay` 原语停靠在窗口底部水平居中，底部偏移为
`max(bottomOffset + 安全区底部, 16 + 软键盘高度)`（默认 `bottomOffset = 20`），
层级由 `Overlay` 层管理（与 ToneToaster 相同的原语，不写 `position: fixed`）。打开时从下方 16pt、缩放 0.96、透明度 0 以 Tone
的 snappy 弹簧入场（`spring(520, 38, 0.9)`，约 240ms）；关闭时在 120ms 内
淡出、下移 10pt 并缩放到 0.97 后卸载。减少动态时只保留 120ms 透明度淡入淡出，
instant 模式立即完成；初始即 `open` 的实例以静止态渲染，只有后续开关才播放
过渡。计数变化通过 `LayoutAnimation.configureNext` 以物理弹簧（520/38/0.9）
动画计数药丸与整条的宽度变化（例如 9 → 10）。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneFloatingBar } from "nsh-tone";

function SelectionDock() {
  const count = signal(3);
  return (
    <ToneFloatingBar
      open={count() > 0}
      count={count()}
      label="selected"
      onClear={() => count.set(0)}
      dismissOnEscape
    >
      <ToneButton size="xs" variant="secondary" label="Archive" />
      <ToneButton size="xs" variant="ghost" label="Tag" />
    </ToneFloatingBar>
  );
}
```

## 类型

```ts
export type ToneFloatingBarPosition = "inline" | "fixed";
export type ToneFloatingBarPhase = "hidden" | "entering" | "shown" | "exiting";
export const FLOATING_BAR_FIXED: ToneFloatingBarPosition; // "fixed" 的运行时常量（避免 TONE-021 字面量）
```

## API — ToneFloatingBar

`ToneFloatingBar`（别名 `FloatingBar`、`FloatingBarProps`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 是否显示；false→true 入场、true→false 出场（初始即 true 静止显示，不播入场） |
| `count` | `number` | — | 选中项数量，显示在主色计数药丸中；未设置时整个计数组（含 `label`）隐藏；变化触发 LayoutAnimation 宽度动画 |
| `label` | `string` | — | 计数旁的状态文案（如 `selected` / `项已选`）；仅在有 `count` 时显示 |
| `onClear` | `() => void` | — | 设置后显示幽灵清除钮并在按压时调用；配合 `dismissOnEscape` 时 Escape 也调用（不自动改 `open`） |
| `dismissOnEscape` | `boolean` | `false` | 打开且提供 `onClear` 时绑定窗口级 Escape → `onClear`（默认关闭，避免非模态条劫持 Escape） |
| `ariaLabel` | `string` | `Floating action bar` / `浮动操作栏` | 区域读屏名覆盖 |
| `children` | `JSX.Element \| JSX.Element[]` | — | 计数组之后的操作按钮等内容，放在包裹式内容行中（gap 8、可换行） |
| `position` | `ToneFloatingBarPosition` | `"inline"` | 行内流或窗口底部居中固定停靠 |
| `bottomOffset` | `Live<number \| undefined>` | `20` | 固定停靠的基础底部偏移（pt）；实际底部 = `max(bottomOffset + 安全区底部, 16 + 软键盘高度)` |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 内置文案语言；`zh*` → 中文（`浮动操作栏` / `清除选择`） |
| `clearLabel` | `string` | `Clear selection` / `清除选择` | 清除钮读屏名覆盖 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到药丸表面样式之上（margin、width、背景等） |
| `class` / `className` | `string` | — | 药丸表面附加类名 |
| `testID` | `string` | — | 药丸本身为 `testID`；固定停靠包裹层 `-dock`、计数组 `-count`、计数药丸 `-count-pill`、数字 `-count-value`、文案 `-label`、操作行 `-content`、清除钮 `-clear` |

## Look 导出（`looks/floating-bar.ts`）

- `ToneFloatingBarPosition`、`ToneFloatingBarPhase`
- `FloatingBarLookOptions { position?, bottomOffset?, style? }`
- `floatingBarLook(options)` 返回：
  - `position`：解析后的 `"inline" | "fixed"`；`isFixed`：布尔值，UI 用来选择 `Overlay` 分支（不需要比较字符串字面量）；
  - `FLOATING_BAR_FIXED`：`"fixed"` 的运行时常量；
  - `enterDurationMs` / `exitDurationMs`：当前动态设置下的入场 / 出场时长（full：弹簧 240 / 退出 120；reduced：120 / 120；instant：0 / 0）；
  - `barStyle`：`glassSurfaceLook("floating")`（实底 popover 纸面、1pt 边、`shadowPopover`）+ `width: "fit-content"`、行向换行、居中对齐、gap 8、水平 12 / 垂直 6 内边距、1pt 边、9999 药丸圆角、`maxWidth = 窗口宽 − 32`、合并 `style`；
  - `dockStyle`：`Overlay` 层样式——`left/right/bottom: 0`、`alignItems: "center"`、`paddingBottom = max(bottomOffset + 安全区底部, 16 + 软键盘高度)`、水平 16 内边距、`pointerEvents: "box-none"`；
  - `countGroupStyle`（行、居中、gap 6、右内边距 4）、`countPillStyle`（高 20、minWidth 20、水平 6、9999 圆角、`tone-primary` 底）、`countTextStyle`（`text.xs` 12pt、600、`tone-ink-on-primary`、等宽数字）；
  - `labelStyle`（`text.sm` 13pt、500、`tone-ink`）、`contentStyle`（行、居中、可换行、gap 8）、`clearStyle`（24×24、最小宽 24、无水平内边距、9999 圆角）；
  - `motionStyle(phase)`：返回透明度 / 变换与过渡（`opacity, transform` + `toneSpringTimingFunction("snappy")`）；`entering` 为 0 + `translateY(16px) scale(0.96)`，`exiting` 为 0 + `translateY(10px) scale(0.97)` 且 120ms 退出曲线 `cubic-bezier(0.4, 0, 1, 1)`，`shown` 为 1 + `translateY(0px) scale(1)`；reduced 去掉变换、仅透明度 120ms `out` 曲线；instant 时长 0；`hidden` 为透明度 0。

## 行为、运动与无障碍

- **表面**：`glassSurfaceLook("floating")` 是 Tone 实底优先的 `.tone-glass-floating`
  纸面：`popover` 底（浅 `#ffffff` / 深 `#1d1d20`）、1pt `tone-border`（深色
  `tone-border-strong`）与 `shadowPopover`（浅色 `0 2px 6px -1px rgba(9,9,11,0.05),
  0 12px 28px -8px rgba(9,9,11,0.11)`；深色 `0 12px 32px -8px rgba(0,0,0,0.56),
  0 4px 10px -2px rgba(0,0,0,0.34)`），任何平台都不输出渐变填充与 `backdropFilter`；
  已冻结的 `tone-glass-floating-*` 模糊 token 不参与绘制。
- **计数与文案**：`count !== undefined` 时渲染计数组（主色药丸 + 可选 `label`）；
  数字使用 tabular-nums 避免宽度抖动。`count` 变化时在下一帧前
  `LayoutAnimation.configureNext`（update 为物理弹簧 520/38/0.9；create 160ms /
  delete 120ms 透明度 easeOut），`reduceMotion()` 为真时直接更新。计数从 9 变
  10 时药丸由 20pt 增宽到 26pt、整条同步增宽。
- **清除钮**：ToneButton `ghost` + `icon-sm` + `x` 图标，样式覆盖为 24×24 药丸
  圆角；保留按钮语义、悬停/按压缩放 0.98、焦点双环与触控 44pt 目标（基于
  icon-sm 32pt 控件加 hitSlop）。按压只调用 `onClear`，是否关闭由调用方决定。
- **运动**：入场先在 16ms 后从起始样式切到静止样式，由 NSH 样式过渡执行
  `spring(520, 38, 0.9)`（约 240ms 落定）；出场设置 `exiting` 样式，120ms 后
  卸载内容。减少动态模式（`ToneThemeScope motion="reduced"` 或系统
  `reduceMotion()`）只有 120ms 透明度淡入淡出；instant 立即切换。初始即打开
  的实例直接以 `shown` 静止渲染。
- **Escape**：仅当 `open && dismissOnEscape && onClear` 时才通过 `keymap.bind
  ("escape", ..., { when: "always", overFocused: true })` 绑定，打开状态变化时
  自动解绑/重绑；触发时只调用 `onClear`，不直接关闭条。
- **固定停靠**：`position="fixed"` 时把药丸放进 NSH `Overlay` 层（`-dock` 为
  该层 testID），水平居中、左右留 16pt、`pointerEvents: "box-none"` 让空白区域
  点击穿透；底部偏移为
  `max(bottomOffset + safeArea().bottom, 16 + keyboardFrame().height)`，因此
  底部安全区与弹出的软键盘都会把条抬起。层叠顺序由 `Overlay` 负责。
- **无障碍**：药丸为 `role="region"`，名称默认 `Floating action bar` /
  `浮动操作栏`（`ariaLabel` 覆盖）；清除钮为按钮并提供 `Clear selection` /
  `清除选择`（`clearLabel` 覆盖）；计数与文案作为普通文本读取。
- **本地化**：`locale` 未传时回退 NSH `locale()`，`zh*` 使用中文内置文案；显式
  `ariaLabel` / `clearLabel` 优先级最高。

## 测量（900pt 桌面、平台 linux、浅色）

- 基础行内条（count 3、`selected`、Archive + Tag、清除钮）：287×42，位于
  (20, 130)；表面底 `#ffffffff`、边 `#e8e8ebff`、圆角 9999；阴影两层
  （`0 2px 6px -1px #09090b0d`、`0 12px 28px -8px #09090b1c`）。
  计数药丸 20×20 位于 (33, 141)，底
  `#09090bff`、圆角 9999；数字 12pt/600 `#ffffffff`；文案 58×15（13pt/500
  `#09090bff`）位于 x=59；操作行 133×28 位于 x=129；清除钮 24×24 位于 x=270。
- 无计数条（仅 Retry）：88×42；计数组、文案与清除钮都不渲染。
- 中文条（count 2、`项已选`、归档）：159×42；区域名 `浮动操作栏`，清除钮名
  `清除选择`。
- 仅计数条（无 children）：高 38，宽 110 / 103。
- `style={{ marginLeft: 40 }}`：x 由 20 移到 60，证明覆盖合并生效。
- 固定停靠（count 5、`fixed`、Share、清除）：194×42，x=353（中心 450）、
  y=1538，底边 1580 = 1600 − 20；包裹层 900×42。`bottomOffset={44}`：99×34，
  y=1522，底边 1556 = 1600 − 44。
- 关闭→打开：出现后过渡到 `opacity = 1`；打开→关闭：先到 `opacity = 0`，约
  120ms 后 `shows` 变为 false。
- 计数 9 → 10：药丸宽 20 → 26，整条宽由 287 级增宽。
- 窄屏（390pt）：多操作条换行为 357×70，内容行 331×28 落到第二行；固定条
  127×42 位于 (132, 638)（中心 195.5、底边 680 = 700 − 20），包裹层 390×42。
- 深色：条底 `#1d1d20ff`、边 `#3f3f44ff`；计数药丸 `#fafafaff`；数字
  `#0a0a0bff`；文案 `#fafafaff`；切回浅色 token 实时恢复。

## 与 Tone 的差异

- **底部偏移属性**：Tone 接受 Tailwind 类 `bottomOffsetClassName`；NSH Tone
  不依赖类名定制布局，提供数值 `bottomOffset`（基础偏移，默认 20pt），并始终
  叠加安全区、尊重软键盘高度（`max(bottomOffset + safeBottom, 16 + keyboard)`）。
- **滚动数字**：Tone 计数使用 `@number-flow/react` 的 `ToneRollingNumber` 做
  逐位滚动；NSH Tone 此处以静态等宽数字显示，条目 `rolling-number`
  （`ToneRollingNumber`，C bucket，animated values）在注册表中单独实现；浮动条
  的计数变化改由 `LayoutAnimation` 平滑宽度。
- **初始入场**：Tone 的 `AnimatePresence` 对初始 `open` 也播放入场；NSH Tone
  初始即打开时直接静止显示（截图与首屏稳定），只有后续开/关播放过渡；出场时长
  与曲线一致（120ms 退出曲线）。
- **固定停靠与覆盖层**：Tone 用 `TonePortal` 把固定条挂到视口；NSH Tone
  使用 NSH `Overlay` 原语（与 `ToneToaster` 相同，根视图覆盖层、无需传送门，
  也避免 TONE-021 禁止的 `position: fixed`），层内水平居中并在底部留出
  `paddingBottom`，空白区域通过 `pointerEvents: "box-none"` 穿透。
- **Escape 栈**：Tone 通过 `useModalStack` 只在最顶层模态允许时处理 Escape；
  NSH Tone 在满足条件时绑定窗口级 `keymap` 的 Escape（`overFocused`），关闭时
  解绑；不查询其它模态栈，嵌套模态下可能同时响应，可按需用 `dismissOnEscape`
  关闭该行为。
- **玻璃表面**：Tone 以 `data-tone-glass-*` + `.tone-glass-floating` 类实现；
  NSH Tone 以 `glassSurfaceLook("floating")` 展开同一套实底优先配方（`popover`
  底、1pt `tone-border` / 深色 `tone-border-strong`、`shadowPopover`），不输出任何
  `data-*` 属性。表面本身即不透明纸面，无背景滤镜平台（Linux、终端、GPUI）渲染结果一致。
- **内容包裹**：Tone 的 `children` 直接参与外层 flex 换行；NSH Tone 把
  `children` 放进带 gap 8 的可换行内容行，外层间距仍为 8，视觉一致并多出
  `-content` 测试 ID。
- **其它**：无 ref 转发、无 `title`；新增 NSH 风格 `class`、`className`、
  `testID` 派生、`style` 合并、`ariaLabel` / `clearLabel` 覆盖与 `locale`
  回退 NSH `locale()`；`clearLabel` 仅覆盖清除钮文案，默认文案仍随 `locale`
  切换。
