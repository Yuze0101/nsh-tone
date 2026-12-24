---
title: Segmented Control 分段控制器
description: ToneSegmentedControl — Tone UI 的胶囊分段切换器在 NSH 上的实现（bucket B：role=radiogroup + role=radio + 共享元素胶囊）：floating（默认，透明宿主 + 实心纸面激活胶囊）与 track（control-track 凹槽 + inputTrough 阴影）两种变体、sm/md/lg 三档（32/36/42pt）、图标 + 字符串标签、隐藏粗体占位防跳动、指针/触控内边距、44pt 触控命中扩展、45% 禁用、双环焦点、fullWidth 等分、横向溢出滚动 + 原生 12pt 渐隐边、方向键/Home/End 循环跳过禁用并选中聚焦、Space/Enter 选中、中英文分组读屏名；全部颜色来自 tone-* token。
order: 75
group: core
---

# Segmented Control 分段控制器

`ToneSegmentedControl` 是 Tone 的胶囊分段切换器，在 NSH 上以
**`role="radiogroup"` 宿主 + `role="radio"` 分段 + 共享元素激活胶囊** 自建。
它保留 Tone API 的两类外观：`floating`（默认）宿主透明、行内上下 2pt 留白，
激活分段内嵌一枚实心纸面胶囊（`tone-bg-elevated`、1pt `tone-border` /
深色 `tone-border-strong`、`shadowXs`、胶囊圆角）；`track` 使用
`tone-control-track` 凹槽（浅色 `rgba(9,9,11,0.055)`、深色
`rgba(255,255,255,0.08)`）、`inputTrough` 阴影与 4pt 四边内边距。三档尺寸的
分段高 32 / 36 / 42pt、字号 13 / 14 / 15pt、图标 14 / 15 / 16pt、图文 gap 6；
指针平台水平内边距 12 / 16 / 20pt，触控平台收紧为 10 / 12 / 16pt 并为高度
不足 44pt 的分段补上下 hitSlop。激活标签 600 墨色，非激活 500
`tone-ink-secondary`，悬停分段 `tone-bg-hover` 底且标签升至墨色；禁用的单个选项
45% 且不可聚焦，整组 `disabled` 在根节点统一 45% 且读屏报告 disabled。键盘聚焦
使用 Tone 双环焦点（2pt 背景切边 + 4pt accent + 6pt 18%/22% 光环）。

分段在一行内按顺序排列（sm gap 2、md/lg gap 4），每个选项订阅同一
`value`（受控）或内部信号（非受控，默认第一个选项）；`fullWidth` 时分段
`flex: 1` 等分整行。标签用单列 grid 叠放一份不可见、`fontWeight: 600` 的同文案
占位，使 500 ↔ 600 切换不改变行宽、不推挤相邻分段。选中变化时激活胶囊作为
NSH 共享元素（`sharedElement` + `SEGMENTED_PILL_SPRING` 物理弹簧 380/39）
从旧分段滑到新分段；`reduceMotion()` 或 scope 的 reduced/instant 动效模式会
直接在新分段就位。横向溢出时宿主是 `nsh` `Scroll`（`horizontal`、
`scrollbar={false}`、`bounces={false}`、`fadingEdgeLength={12}`），约束父宽并
在仍有内容的一侧显示 12pt 原生渐隐；键盘移动用 `ViewRef.reveal({ horizontal:
"nearest", animated: false })` 保证目标分段可见。

```tsx
import { signal } from "nsh";
import { ToneSegmentedControl, type ToneSegmentedOption } from "nsh-tone";

const VIEWS: ReadonlyArray<ToneSegmentedOption> = [
  { value: "day", label: "Day", icon: "sun-moon" },
  { value: "week", label: "Week", icon: "calendar" },
  { value: "month", label: "Month", icon: "clock" },
];

function PeriodPicker() {
  const view = signal("week");
  return (
    <ToneSegmentedControl
      options={VIEWS}
      value={view()}
      onChange={(next) => view.set(next)}
    />
  );
}
```

## 类型

```ts
export interface ToneSegmentedOption<T extends string = string> {
  value: T;
  label: string;
  icon?: ToneIconName | JSX.Element;
  disabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
}
```

## API — ToneSegmentedControl

`ToneSegmentedControl<T extends string = string>`（别名 `SegmentedControl`、
`SegmentedOption`、`SegmentedControlProps`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `options` | `ReadonlyArray<ToneSegmentedOption<T>>` | — | 按顺序声明的分段；`label` 为字符串（另作默认读屏名），`icon` 可为内置 Tone 图标名或自定义 JSX 节点 |
| `value` | `T` | — | 受控选中值 |
| `defaultValue` | `T` | 第一个选项 | 非受控初始值 |
| `onChange` | `(value: T) => void` | — | 选中值变化时以新值调用（与 Tone 一致，不是事件对象） |
| `onValueChange` | `(value: T) => void` | — | `onChange` 的同签名别名（NSH 扩展） |
| `size` | `Live<"sm" \| "md" \| "lg" \| undefined>` | `"sm"` | 分段高度/字号/图标/内边距档位（32/36/42pt） |
| `variant` | `Live<"floating" \| "track" \| undefined>` | `"floating"` | 透明宿主 + 纸面胶囊，或 `tone-control-track` 凹槽 |
| `fullWidth` | `Live<boolean \| undefined>` | `false` | 分段 `flex: 1` 等分整行并占满父宽（`width: 100%`） |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用全部分段；根节点 45% 不透明度并报告 disabled |
| `haptic` | `boolean` | `true` | 为 Tone API 对齐保留；NSH 无内置触觉引擎，不产生效果 |
| `sound` | `boolean` | `true` | 为 Tone API 对齐保留；NSH 无内置 Tone 声音引擎，不产生效果 |
| `ariaLabel` | `string \| null` | — | 分组读屏名覆盖（Tone 属性） |
| `"aria-label"` | `string \| null` | — | 分组读屏名覆盖（Tone HTML 写法，优先级最高） |
| `accessibilityLabel` | `string \| null` | — | 分组读屏名覆盖（NSH 写法） |
| `locale` | `Live<string \| undefined>` | `"en"` | 默认分组读屏名语言：`zh*` → `分段控制`，否则 `Segmented control` |
| `testID` | `string` | — | 根测试 ID；分段 `${testID}-item-${value}`（可用 `option.testID` 覆盖）、标签 `${itemId}-label`、胶囊 `${testID}-pill` |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到宿主根样式的额外样式（margin、width 等） |
| `class` / `className` | `string` | — | 追加到宿主的类名 |

`ToneSegmentedOption` 字段：`value` 稳定值；`label` 可见字符串标签；`icon` 可选
内置图标名或任意 JSX；`disabled` 使该分段 45% 且跳过聚焦/选择；`accessibilityLabel`
覆盖读屏名（默认 `label`）；`testID` 覆盖该分段测试 ID。

## Look 导出（`looks/segmented-control.ts`）

- `ToneSegmentedSize = "sm" | "md" | "lg"`、`ToneSegmentedVariant = "floating" | "track"`
- `SegmentedControlLookOptions { size?, variant?, fullWidth?, disabled?, style? }`
- `SegmentedItemState { active, disabled, rootDisabled?, hovered? }`
- `SEGMENTED_PILL_SPRING = { type: "spring", stiffness: 380, damping: 39 }`
- `segmentedControlLook(options)` 返回：
  - `rootStyle`：宿主 `Scroll`（maxWidth 100%、`alignSelf` 全宽 stretch / 否则
    flex-start、`flexGrow` 全宽 1 / 否则 0、胶囊圆角、track 底
    `tone-control-track` + `inputTrough` 阴影或透明、禁用 45%、合并 `style`）。
  - `rowStyle`：横向行、居中、gap sm 2 / md/lg 4、垂直内边距 track 4 / floating 2、
    track 水平内边距 4、fullWidth 时 width 100%。
  - `itemStyle(state)`：relative 行、居中、gap 6、高度 32/36/42、水平内边距
    指针 12/16/20 或触控 10/12/16、胶囊圆角、flexShrink/flexGrow（fullWidth 时
    flexBasis 0 + minWidth 0）、单选项禁用时 opacity 0.45、背景/透明度/阴影过渡
    （micro 110ms）。
  - `itemHoverStyle(state)`：可用的非激活分段 → `tone-bg-hover`。
  - `itemFocusVisibleStyle`：`focusRing()` 双环。
  - `pillStyle`：绝对铺满、zIndex 0、胶囊圆角、1pt 边（浅色 `tone-border` /
    深色 `tone-border-strong`）、`tone-bg-elevated` 底、`shadowXs`、
    `pointerEvents: "none"`。
  - `pillMotion`：非 reduced/instant 时为 true（启用共享元素弹簧）。
  - `contentStyle`（relative、zIndex 1、row、gap 6）、`labelStackStyle`
    （单列 grid）、`labelSizerStyle()`（600 粗体、opacity 0、不可选）、
    `labelStyle(state)`（13/14/15pt、激活 600 / 非激活 500、激活/悬停/启用非激活
    墨色、其余 `tone-ink-secondary`、color 过渡）、`iconSize()`（14/15/16）、
    `iconTint(state)`、`iconWrapStyle`、`hitSlop`（触控下上下
    `(44 - height) / 2`）。

## 行为、键盘与无障碍

- **选择**：点击可用分段选中它并聚焦；再次点击当前值不触发回调。受控时只调用
  `onChange` / `onValueChange`，非受控先更新内部信号；禁用组拒绝一切选择。
- **Roving tab stop**：同一时刻只有激活分段可 Tab 聚焦（`focusable` 为真）；若
  没有任何可用激活项（例如受控值不在选项里或全部禁用），第一个可用分段成为
  Tab 停靠点；禁用的分段不进入 Tab 序且不可聚焦。
- **键盘**：聚焦分段上按 `ArrowRight` / `ArrowDown` 向前、`ArrowLeft` /
  `ArrowUp` 向后，`Home` / `End` 跳到首/尾可用分段；按可用选项列表环绕并跳过
  禁用项；移动时同时选中并聚焦目标，再用 `reveal({ horizontal: "nearest",
  animated: false })` 让溢出滚动容器把目标滚入视野。`Space` / `Enter` 选中当前
  聚焦分段（已是激活值时无操作）。`disabled` 组或全部选项禁用时不处理移动键。
- **鼠标悬停**：非激活且可用的分段显示 `tone-bg-hover` 底，标签与图标升到墨色；
  激活或禁用分段不显示悬停底。
- **读屏**：宿主 `role="radiogroup"`、`accessibilityLabel`（默认 `Segmented
  control` / `分段控制`）、`accessibilityState.disabled`；每个选项
  `role="radio"`、`accessibilityState.checked` 与 `disabled`、
  `accessibilityLabel`（`option.accessibilityLabel ?? label`）。隐藏的粗体占位
  `Text` 标记 `accessible={false}` 与 `accessibilityElementsHidden`，不进入读屏。
- **溢出**：宿主横向滚动且 `fadingEdgeLength={12}`，在还有内容的边缘原生渐隐；
  `bounces={false}` 关闭回弹；`fullWidth` 时分段等分可用宽度。

## 测量（900pt 桌面、平台 linux、浅色）

- 默认 `sg-default`（floating sm，3 个带图标选项）：根高 36（32 + 上下 2），
  激活胶囊与激活分段同 x/y/宽/高；胶囊底 `#ffffffff`、边 `#e8e8ebff`、圆角
  9999、`shadowXs` `0 1px 2px #09090b0a`；激活标签 600 `#09090bff`、非激活
  500 `#323236ff`、字号 13。
- 尺寸：sm 根高 36 / 分段 32 / 字 13；md 根高 40 / 分段 36 / 字 14；lg 根高
  46 / 分段 42 / 字 15；分段宽随标签与内边距增长（lg Month > sm Day）。
- `sg-track`（track md）：根高 44、底 `#09090b0e`、`boxShadow` 为 inputTrough、
  圆角 9999；首分段位于根内 (4, 4)，高 36，相邻分段间隔 4pt。
- `sg-full`（floating sm fullWidth 宽 300）：根宽 300，三分段等宽（误差 < 1.5pt）
  无水平留白，首分段贴根左缘、末分段右缘齐根右缘。
- `sg-disabled`：根 opacity 0.45、读屏 disabled true、分段 disabled true，按压
  抛出 `ERR_NSH_TEST_DISABLED`。全选项禁用组根 opacity 1，激活项仍标记
  `checked=true` 且各项 opacity 0.45。
- `sg-zh`：分组读屏名 `分段控制`，选项标签为 `日` / `周` / `月`。
- 深色：根底 `#0a0a0bff`；floating 宿主仍透明；胶囊底 `#222225ff`、边
  `#3f3f44ff`；激活标签 `#fafafaff`、非激活 `#d4d4d8ff`；track 底
  `#ffffff14`；悬停底 `#ffffff11`、悬停标签 `#fafafaff`。
- 键盘焦点（浅色）：新聚焦分段 `boxShadow` 3 层——`spread 2 #ffffffff`、
  `spread 4 #09090bff`、`spread 6 #09090b2e`。
- 溢出：约束父宽 180 时根宽保持 180（内容行宽 460 不撑开父级）；滚轮可横向
  滚动；`End` 选中 Billing 并把它滚入视野（无裁剪），`Home` 回到 Overview 并
  贴齐根左缘。

## 与 Tone 的差异

- **指针拖动胶囊未复刻**：Tone `useToneLiquidPill` 在按下后可拖动液滴胶囊并
  提供标签近距放大与点击抑制；NSH 版以激活分段内的共享元素胶囊 + 物理弹簧完成
  选择切换的位移，不做按下拖拽/近距透镜，鼠标悬停由 `tone-bg-hover` + 墨色标签
  表达。共享元素动画在 reduced/instant 动效模式下直接就位。
- **标签仅支持字符串**：Tone 的 `label: React.ReactNode` 收窄为 `string`（以
  便 600 粗体占位与默认读屏名一致）；图标仍可传内置图标名或任意 JSX 节点。
- **溢出渐隐实现**：Tone 用 CSS `mask-image` 12px 渐变；NSH 版使用
  `Scroll` 的原生 `fadingEdgeLength={12}`，只在仍有内容的一侧渐隐。键盘滚动
  用 `reveal(nearest, animated: false)` 并选中目标分段。
- **haptic / sound 为空操作**：属性保留以对齐 Tone API，NSH Tone 不内置触觉与
  声音引擎。
- **RTL 与方向键**：不读取 DOM `direction`；始终 `ArrowRight`/`ArrowDown`
  向后、`ArrowLeft`/`ArrowUp` 向前（NSH 未暴露计算方向）。
