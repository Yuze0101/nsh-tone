---
title: Button Group 按钮组
description: ToneButtonGroup — Tone UI 按钮组，基于 NSH View + context 与 looks/button-group.ts buttonGroupLook：attached 纸质宿主（tone-bg-card、1pt tone-border、10pt 圆角、4pt 内边距、shadowXs）、按钮间 1×16 hairline 分隔线（tone-border-strong，相邻激活按钮时 110ms 淡出）、垂直/水平朝向、非附着 gap 6 模式、group size/disabled 传播到 ToneButton、attached 变体与紧凑尺寸、dark 调色板实时切换。
order: 58
group: core
---

# Button Group 按钮组

`ToneButtonGroup` 把一组 `ToneButton` 排成一行或一列。默认
`attached`（附着）模式把所有按钮放进同一个抬升纸质宿主，并在按钮之间
插入细发丝分隔线；`attached={false}` 则不画宿主与分隔线，只按 6pt 间距
排列。组可以通过 `size` 与 `disabled` 把尺寸和禁用态传给内部没有自行
指定的 `ToneButton`。样式全部来自 `looks/button-group.ts` 的
`buttonGroupLook` 与 `looks/button.ts` 的 attached 分支（只用 `tone-*`
token，无颜色字面量），随 `setColorScheme` / `ToneThemeScope` 实时变化。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneButtonGroup } from "nsh-tone";

function RangePicker() {
  const range = signal("day");
  return (
    <ToneButtonGroup accessibilityLabel="View range">
      <ToneButton
        label="Day"
        variant="ghost"
        selected={range() === "day"}
        onPress={() => range.set("day")}
      />
      <ToneButton
        label="Week"
        variant="ghost"
        selected={range() === "week"}
        onPress={() => range.set("week")}
      />
      <ToneButton
        label="Month"
        variant="ghost"
        selected={range() === "month"}
        onPress={() => range.set("month")}
      />
    </ToneButtonGroup>
  );
}
```

## API

`ToneButtonGroup`（别名 `ButtonGroup`，同时默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 横向一行或纵向一列 |
| `attached` | `boolean` | `true` | 是否使用附着纸质宿主 + 分隔线 |
| `size` | `ToneButtonSize` | 未设置（子按钮默认 `md`） | 传给未自行设置 `size` 的子 `ToneButton`；子按钮自己的 `size` 优先 |
| `disabled` | `boolean` | `false` | 禁用组内全部 `ToneButton`（自身 `disabled` 或 `loading` 语义不变） |
| `children` | `JSX.Element` | — | 建议使用 `ToneButton`；分隔线激活检测依赖 `ToneButton` 通过 context 注册 |
| `class` / `className` | `string` | — | 追加到根 View 的类名（`class` 优先） |
| `style` | `ViewStyle` | — | 合并到宿主样式之上（例如 padding / margin / alignSelf） |
| `testID` | `string` | — | 根 View 测试 ID；分隔线自动派生 `${testID}-divider-${index}`（index 从 1 开始） |
| `accessibilityLabel` | `string \| null` | — | 根 View 的无障碍标签；根节点 `role="group"` |

同时导出上下文类型与对象：

- `ToneButtonGroupContext`：`context<ToneButtonGroupContextValue>`，值包含
  `attached()`、`orientation()`、`size()`、`disabled()` 与
  `register(entry: { active: () => boolean })`。`ToneButton` 读取该上下文；
  自定义子组件也可以消费或注册激活态。
- `ToneButtonGroupOrientation`。

`ToneButton` 的行为补充：

- 组内的 `size` 解析顺序：自身 `size` → 组 `size` → `"md"`。
- 组内 `disabled` 与自身 `disabled` 取或；组禁用时按钮 `opacity: 0.45`
  且拒绝按压（`ERR_NSH_TEST_DISABLED`），组宿主本身不降低透明度。
- `ToneButton` 向组注册 `active = selected() || variant() === "primary" || variant() === "accent"`；
  未传 `variant` 的裸 `ToneButton` 默认是 `primary`，在 attached 组中会按主按钮
  填充并视为激活（与 Tone 一致；做分段选择器请显式用 `ghost` / `secondary`）。

## Look 与样式

### 附着宿主（`attached` 默认）

`buttonGroupLook` 返回 `groupStyle` / `dividerStyle(orientation, hidden)`：

- 根：`position: "relative"`、`alignSelf: "flex-start"`（近似 inline-flex）、
  `overflow: "visible"`、`flexDirection` 随朝向（水平 `row`、垂直 `column`）、
  `alignItems` 水平 `center` / 垂直 `stretch`。
- 宿主外观：`padding: 4`、`borderWidth: 1`、`borderColor: tone-border`
  （浅 `#e8e8ebff`、深 `#262629ff`）、`borderRadius: radii.md`（10）、
  `borderCurve: "continuous"`、`backgroundColor: tone-bg-card`
  （浅 `#ffffffff`、深 `#171719ff`）、`boxShadow: shadowXs`
  （实测浅色单层 `{ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b0a" }`）。
- 实测默认（md）组高 42pt = 32pt 按钮 + 上下 4pt 内边距 + 2pt 边框；
  横向三个 ghost 按钮的组宽 204pt。组内边距/圆角/阴影与 Tone 的
  `rounded-[var(--tone-radius-md)] border border-[var(--tone-border)] bg-[var(--tone-bg-card)] p-1 shadow-[var(--tone-shadow-xs)]` 对应。
- `style` 最后合并：例如 `style={{ padding: 8 }}` 使宿主高 50pt。

### 分隔线

仅在 `attached` 模式下、相邻子项之间插入（N 个子项插入 N-1 条，索引
从 1 开始）：

- 横向组：`width: 1`、`height: 16`、`marginHorizontal: 2`
  （Tone `h-4 w-px mx-0.5`）。实测 `y` 居中、位于按钮之间。
- 纵向组：`height: 1`、`alignSelf: "stretch"`、`marginVertical: 2`、
  `marginHorizontal: 8`（Tone `h-px mx-2 my-0.5`）；实测宽度 = 内容宽
  （宿主宽 - 2 边框 - 8 内边距 - 16 外边距）。
- 颜色 `tone-border-strong`（浅 `#d4d4d8ff`、深 `#3f3f44ff`）；
  `flexShrink: 0`、`pointerEvents: "none"`、`accessibilityElementsHidden`。
- 激活隐藏：若前一个或当前子按钮为激活态，该分隔线 `opacity: 0`，否则
  `1`，并带 110ms `opacity` 过渡（Tone `duration-[var(--tone-dur-micro)]`）。
  分隔线仍占 1pt 布局宽度，只是视觉淡出。
- 激活检测通过 `ToneButtonGroupContext` 注册：组内容在 Provider 内先读取
  `children` 执行子按钮并收集注册项，再按子项数量插入分隔线。若子项不是
  `ToneButton`（或注册数量与子项数量不一致，例如混合普通 View / 条件渲染），
  分隔线退化为始终可见，不报错。按下/切换选中后，React 式响应式绑定会
  立即更新相邻分隔线的透明度（实测 Day→Week→Month 切换时 divider-1 /
  divider-2 随之 0/1 变化）。
- 非附着模式（`attached={false}`）不插入任何分隔线 View，也不渲染宿主
  边框/背景/阴影；根 View 仅 `flexDirection` + `alignItems`（水平
  `center` / 垂直 `stretch`）、`gap: 6`、`alignSelf: "flex-start"`、
  `overflow: "visible"`。

## attached 下的变体与尺寸

组内按钮走 `buttonLook` 的 attached 分支：1pt 透明边框、无 bevel/独立
阴影（由宿主承担），悬停/按压/选中使用组内表面色：

| variant | 静息 | 悬停 | 选中 / 按压 | 文字色 | 字重 |
|---|---|---|---|---|---|
| `primary` | `tone-primary` 实心 | `tone-primary-hover` | 选中 `tone-primary-active`；按压 `tone-primary-active` + scale 0.98 | `tone-ink-on-primary` | 600 |
| `accent` | `tone-accent-solid` 实心 | `tone-accent-solid-hover` | 选中/按压 `tone-accent-active`（按压 scale 0.98） | `tone-ink-on-accent` | 600 |
| `secondary` / `ghost` | 透明 | `tone-bg-hover`（选中时无悬停覆盖） | 选中 `tone-bg-selected`；按压 `tone-bg-active` + scale 0.98 | 未选中 `tone-ink-secondary`，选中 `tone-ink` | 500 |
| `destructive` | 透明 | `tone-danger-soft` | 选中/按压 `tone-danger-soft`（按压 scale 0.98） | `tone-danger-ink` | 500 |
| `link` | 透明，水平内边距 4 | 无 | 无 | `tone-accent-ink` | 500 |

实测浅色：`primary` 背景 `#09090bff`、边框 `#00000000`；`secondary`
背景透明/边框透明；`Delete` 文字 `#bf2328ff`、`Cancel` 文字 `#323236ff`；
选中 ghost `Day` 背景 `#09090b0f`、文字 `#09090bff`。深色：宿主
`#171719ff`、边框 `#262629ff`、分隔线 `#3f3f44ff`、primary `#fafafaff`、
文字 `#0a0a0bff`、secondary 文字 `#d4d4d8ff`、destructive `#ff9592ff`、
选中 ghost 背景 `#ffffff1a`。

### 尺寸梯度（attached）

attached 按钮在所有平台统一使用「触控控制高 - 4pt」，不区分 pointer/touch
（与 Tone attached 尺寸类一致）：

| size | 高度 | 水平内边距 | 字号 | 图标 | 圆角 | 内容 gap |
|---|---|---|---|---|---|---|
| `xs` / `icon-xs` | 28（controlHSm 32 - 4） | 10 | 13 | 12 | 6 | 4 |
| `sm` / `icon-sm` | 28（controlHSm 32 - 4） | 12 | 13 | 14 | 6 | 6 |
| `md` / `icon` | 32（controlHMd 36 - 4） | 14 | 14 | 15 | 6 | 6 |
| `lg` / `icon-lg` | 38（controlHLg 42 - 4） | 18 | 15 | 18 | 10 | 8 |

图标尺寸按钮为正方形（`minWidth = height`，无水平内边距）；link 的
水平内边距固定为 4。非附着模式保持原 `buttonLook` 规则（pointer 平台
高度再减 4：sm 28、md 32、lg 38；触控 sm 32、md 36、lg 38）。

## 与 Tone 的差异

- **无共享布局动画**：Tone 用 `motion` 的 `LayoutGroup` / `layoutId` 让
  激活胶囊与悬停高亮在按钮间滑动；NSH 版本是静态按钮 + `bg-selected`
  选中填充 + 110ms 分隔线透明度过渡，按压保留 90ms scale 反馈，无滑动
  thumb。
- **激活检测方式**：Tone 在 DOM 上检查 `aria-pressed` / `aria-selected` /
  `data-active` / `data-pressed` 或 variant；NSH 由 `ToneButton` 通过
  context 注册 `selected || primary || accent`，非 `ToneButton` 子项不参与。
- **玻璃胶囊近似**：Tone 激活 ghost/secondary 使用毛玻璃 pill
  （`tone-glass-pill-active-bg` + backdrop blur）；NSH 用扁平的
  `tone-bg-selected` 半透明填充，不启用背景模糊。
- **悬停文字色**：attached ghost/secondary 悬停只有背景 `tone-bg-hover`，
  文字颜色不随 hover 实时变为 `tone-ink`（选中时才变）；无跨按钮的
  `hoveredId` 清除逻辑。
- **无 DOM 数据属性**：不输出 `data-orientation` /
  `data-tone-button-group="attached"`；布局由 Flex 朝向表达，语义保留
  `role="group"` 与 `accessibilityLabel`。
- **样式合并与别名**：支持 `className` 别名与 `style` 覆盖宿主 look；
  `ToneButtonGroupContext` 导出供自定义子组件使用。
