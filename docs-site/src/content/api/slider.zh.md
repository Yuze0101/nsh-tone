---
title: Slider 滑块
description: ToneSlider — Tone UI 滑块在 nsh/base Slider 上的实现：6pt 胶囊轨道、28/44pt 触摸区、accent/primary/danger 填充、18pt 哑光拨钮（hover/focus/dragging 类）、单值/双柄区间、label/格式化数值/刻度 marks、错误与禁用态。
order: 7
group: core
---

# Slider 滑块

`ToneSlider` 把 `nsh/base` `Slider`（轨道按压/拖拽、方向键步进、角色与数值读屏、单值/区间）包装为
Tone 滑块：

- **轨道**：6pt 高胶囊 rail（`tone-switch-track` + `inputTrough`），外层触控区桌面 28pt / 触摸 44pt；
  垂直方向 6pt 宽 × 配置长度（默认 168pt）。
- **填充（range）**：`tone-accent`（accent 色调）、`tone-primary`（primary 色调）或 `tone-danger-solid`
  （invalid/error），3pt 圆角，110ms `background-color` 过渡。
- **拨钮**：18pt 圆形、`tone-neutral-0` 填充、1pt 边（`border-tone-border-control`，类上 hover
  `tone-border-hover`、focus-visible `tone-control-accent`）、`shadow-xs`、`data-dragging` 时
  `scale 1.15`，230ms 过渡。
- **区间**：`value` 为 `[number, number]` 时渲染双拨钮，读屏分别命名 `${label} min` / `${label} max`。

## 用法

```tsx
import { signal } from "nsh";
import { ToneSlider } from "nsh-tone";

const volume = signal(40);
<ToneSlider label="音量" description="主输出" min={0} max={100} step={5}
  value={volume()} onChange={(e) => volume.set(e.value as number)} />

const price = signal<[number, number]>([20, 70]);
<ToneSlider label="价格区间" min={0} max={100} step={10} value={price()}
  formatValue={(v) => `$${v}`}
  onChange={(e) => { if (Array.isArray(e.value)) price.set([e.value[0] ?? 0, e.value[1] ?? 100]); }} />

<ToneSlider label="Primary" tone="primary" value={60} marks={[0, 50, 100]} />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` / `defaultValue` | `number \| [number, number]` | — | 受控值 / 非受控初值（区间用二元组）；未受控时组件内部 signal 同步用于数值显示 |
| `onChange` | `(e: { value: SliderValue }) => void` | — | 与 `nsh/base` 相同：拖动/按键变化时持续触发 |
| `onValueChange` | `(value: ToneSliderValue) => void` | — | 便捷回调 |
| `onChangeEnd` | `(e: { value: SliderValue }) => void` | — | 指针抬起/按键结束 |
| `onValueCommitted` | `(value: ToneSliderValue) => void` | — | 便捷提交回调 |
| `min` / `max` / `step` | `number` | `0 / 100 / 1` | 值域与步长（从 min 起算，max 总可达） |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 方向（垂直需配合 `length`） |
| `length` | `number` | `168` | 垂直轨道长度（pt） |
| `tone` | `"accent" \| "primary"` | `"accent"` | 填充色（invalid 时强制 danger） |
| `label` | `string` | — | 字段标签（`fieldLabelStyle`） |
| `description` | `string` | — | 轨道下说明（`fieldDescriptionStyle`） |
| `error` | `string \| boolean \| null` | — | 错误文案或 invalid 标志；填充变 danger-solid，错误行显示 alert |
| `invalid` | `boolean` | `false` | 独立无效标记 |
| `disabled` | `boolean` | `false` | 禁用：根 45% 不透明度，不可拖动/按键，读屏 disabled |
| `showValue` | `boolean` | `true` | 头部显示格式化当前值（区间显示 `a – b`，tabular-nums） |
| `formatValue` | `(value: number) => string` | `String(v)` | 数值格式化（显示与无障碍值） |
| `marks` | `(number \| { value, label? })[]` | — | 水平轨道下的刻度标签（按百分比绝对定位并自动对齐首尾） |
| `accessibilityLabel` / `startAccessibilityLabel` | `string \| null` | `label` / `${label} min` | 读屏名称：单值/区间末端使用前者，区间起点使用后者 |
| `testID` | `string` | — | Slider 根标识；值文本为 `${testID}-value` |
| `style` / `wrapperStyle` / `class` | 样式 | — | 根 / 外层 / 类 |

## 状态与 Token

| 状态 | 轨道 / 填充 / 拨钮 |
|---|---|
| 静止 | rail `tone-switch-track` + trough；range `tone-accent`（primary `tone-primary`）；thumb `tone-neutral-0` + 边 `tone-border-control` + `shadow-xs` |
| 无效 / error | range `tone-danger-solid`；错误行 `role="alert"` + `circle-alert` + `tone-danger-ink` |
| 禁用 | 根 `opacity: 0.45`，不可交互，读屏 disabled |
| 拨钮指针悬停 | 边 `tone-border-hover`（类） |
| 拨钮键盘焦点 | 边 `tone-control-accent`（类） |
| 拖动中 | `data-dragging:scale-[1.15]`（类）+ 230ms 过渡（跟随 motion 轴） |

- 头部行：label 与数值左右分布（垂直为上下居中）。`showValue` 关闭且无 label 时不渲染头部。
- 读数：受控 `value` 或内部 signal；`onChange` 先同步内部值再回调，保证非受控滑块的数值文本实时变化。
- 轨道触控区高 28pt（指针）/44pt（触摸），轨道本身 6pt，居中绘制。

## 无障碍

- `nsh/base` `Slider` 为每个拨钮提供 `adjustable` 角色、min/max/now、键盘方向键/Home/End/Page 步进与读屏增减动作。
- `accessibilityLabel` 默认取 `label`；区间起点/终点自动命名 `${label} min` / `${label} max`（可由 `startAccessibilityLabel`/`accessibilityLabel` 覆盖）。
- `invalid` / `disabled` 由基座上报；错误行 `role="alert"`。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（扫描 `src/ui` / `src/looks`）。
- 组件测试：`tests/components/slider.test.tsx`（3 个 NSH 测试）：
  - light：标签/说明/数值文本（`40`、`$20 – $70`）、marks 标签（Low/Mid/High）、错误文案、禁用不可用、
    look 预览色值（indicator `#89898eff` + 圆角 3、range accent/primary `#09090bff`、danger `#ce2d32ff`、
    thumb `#ffffffff` 18×18）、垂直轨道高度 ≥120；
  - 交互：读屏树 `adjustable` 角色与值（Volume 40、Price range min 20、max 70、Locked disabled、alert
    "Out of range"）；拖拽单一拨钮 40→60（步进 5 对齐、数值文本同步）、非受控拖拽 50→29（内部值
    与显示同步）、区间末拨钮 70→80、禁用拨钮按压 `ERR_NSH_TEST_DISABLED` 且值不变；
  - dark：indicator `#707076ff`、accent range `#fafafaff`、thumb `#ffffffff`。
- 截图：`docs/screenshots/slider/light.png`、`dark.png`（760×620，含可见拨钮）。
- 演示：`gallery/src/demos/slider.tsx`（gallery Tabs · Progress · Slider 区段）。
