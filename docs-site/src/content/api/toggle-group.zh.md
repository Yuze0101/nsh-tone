---
title: Toggle Group 切换按钮组
description: ToneToggleGroup — Tone UI 切换按钮组，基于 nsh/base ToggleGroup + ToneToggle + looks/toggle.ts：single/collapsible/multiple 选择、受控与非受控值、items 声明式、ghost 凹槽轨/outline 行、水平/垂直、sm/md/lg、整组与单项禁用、toolbar 语义与方向键。
order: 30
group: core
---

# Toggle Group 切换按钮组

`ToneToggleGroup` 在 `nsh/base` `ToggleGroup` 上排列一组 `ToneToggle`，轨道外观来自
`looks/toggle.ts` 的 `toggleGroupLook`：

- **选择模式**：`type="single"`（默认）至多一个按钮按下，按当前已选按钮不取消也不触发回调；
  加 `collapsible` 后再次按压当前按钮清空为 `""`。`type="multiple"` 值为字符串数组，可任意
  增删，允许清空为空数组。
- **值**：非受控用 `defaultValue`（默认无选中；多选默认 `[]`），受控用 `value`（单选为字符串，
  多选为字符串数组）。`onChange({ value })` 与 `onValueChange(value)` 同时触发，值类型与
  `type` 一致。受控但父级不更新时，按压仍发出回调但选中态保持不变。
- **items**：按顺序声明 `{ value, label?, icon?, accessibilityLabel?, disabled?, testID? }`；
  每项渲染一个 `ToneToggle`，`ariaLabel` 缺省取 `label`（纯图标必须显式提供）。默认项 testID 为
  `${testID}-item-${value}`。
- **外观**：`variant="ghost"`（默认）把按钮放进 `tone-bg-muted` 凹槽药丸，带 `tone-border`
  1px 边、10pt 圆角、3pt 内边距与 2pt 间距；`variant="outline"` 去掉轨道，按钮以 4pt 间距排成
  行，每项保留自身纸面与边线。`variant`、`size` 透传给每个 `ToneToggle`（`sm`/`md`/`lg`，
  指针 28/32/38pt、触摸 32/36/42pt）。
- **方向与禁用**：`orientation="horizontal"`（默认，行，居中）或 `"vertical"`（列，拉伸）。
  `disabled` 禁用整组（所有按钮 45% 不透明并拒绝按压）；单项 `disabled` 只禁用该项。

## 用法

```tsx
import { signal } from "nsh";
import { ToneToggleGroup } from "nsh-tone";

const align = signal("center");
const format = signal<string[]>(["bold"]);

<ToneToggleGroup
  accessibilityLabel="Text alignment"
  value={align()}
  onChange={({ value }) => align.set(value as string)}
  items={[
    { value: "left", label: "Left" },
    { value: "center", label: "Center" },
    { value: "right", label: "Right" },
    { value: "justify", label: "Justify", disabled: true },
  ]}
/>

<ToneToggleGroup
  type="multiple"
  value={format()}
  onChange={({ value }) => format.set(value as string[])}
  items={[
    { value: "bold", label: "Bold" },
    { value: "italic", label: "Italic" },
    { value: "underline", label: "Underline" },
  ]}
/>

<ToneToggleGroup
  variant="outline"
  collapsible
  defaultValue="bold"
  items={[
    { value: "bold", label: "Bold" },
    { value: "italic", label: "Italic" },
  ]}
/>

<ToneToggleGroup
  variant="outline"
  orientation="vertical"
  items={[
    { value: "bookmark", icon: "bookmark", accessibilityLabel: "Bookmark" },
    { value: "lock", icon: "lock", accessibilityLabel: "Lock" },
  ]}
/>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneToggleGroupItem>` | 必填 | 按顺序渲染的切换按钮 |
| `type` | `"single" \| "multiple"` | `"single"` | 单选（字符串值）或多选（数组值） |
| `value` | `string \| readonly string[]` | — | 受控值；省略即非受控 |
| `defaultValue` | `string \| readonly string[]` | 无选中 | 非受控初始值 |
| `onChange` | `(event: { value: string \| string[] }) => void` | — | 选择变化事件 |
| `onValueChange` | `(value: string \| string[]) => void` | — | Tone 风格回调，与 `onChange` 都调用 |
| `collapsible` | `boolean` | `false` | 仅单选：按压已选项清空为 `""` |
| `variant` | `Live<"ghost" \| "outline">` | `"ghost"` | `ghost` 带凹槽轨道；`outline` 纯行 |
| `size` | `Live<"sm" \| "md" \| "lg">` | `"md"` | 透传给所有按钮 |
| `orientation` | `Live<"horizontal" \| "vertical">` | `"horizontal"` | 方向，同时决定方向键轴 |
| `disabled` | `Live<boolean>` | `false` | 禁用整组 |
| `accessibilityLabel` | `string \| null` | — | 组读屏名（如 "Text alignment"） |
| `testID` | `string` | — | 根标识；项默认 `${testID}-item-${value}` |
| `style` / `class` | 样式 / 类名 | — | 追加到轨道 |

`ToneToggleGroupItem`：`value`（必填）、`label`、`icon`（`ToneIconName`）、`accessibilityLabel`、
`disabled`、`testID`。

## 状态与 Token

| 状态 | Ghost 组（默认） | Outline 组 | 按钮墨色 |
|---|---|---|---|
| 组轨道 | `tone-bg-muted` + `tone-border`、圆角 10pt、内边距 3pt、间距 2pt | 透明、无内边距、间距 4pt | — |
| 按钮关 | 透明 | `tone-bg-surface` + `tone-border-strong` + `shadowXs` | `tone-ink-muted` |
| 按钮开 | `tone-bg-selected` | `tone-bg-selected` + `tone-border-hover` | `tone-ink` |
| 悬停/按压/焦点 | 沿用 `ToneToggle`（`tone-bg-hover` / `tone-bg-active` + 缩放 0.98 / 双环焦点） | 同左 | — |
| 禁用 | 整组或单项 45% 不透明并拒绝按压 | 同左 | — |

- 浅色 token：轨道 `tone-bg-muted` `#09090b0b`、`tone-border` `#e8e8ebff`；选中
  `#09090b0f`；outline `#ffffffff` / `#d4d4d8ff` / `#717176ff`；ink `#09090bff` / muted
  `#505056ff`。
- 深色 token：轨道 `#ffffff13`、`tone-border` `#262629ff`；选中 `#ffffff1a`；outline
  `#171719ff` / `#3f3f44ff` / `#86868dff`；ink `#fafafaff` / muted `#b4b4baff`。
- 轨道尺寸：触摸下 md 按钮 36pt → 组高 44pt（36 + 3×2 内边距 + 1×2 边框）；垂直三项
  120pt（36×3 + 2×2 间距 + 3×2 内边距 + 1×2 边框）。

## 无障碍

- 根使用 `nsh/base` `ToggleGroup` 的 **toolbar** 角色并以 `accessibilityLabel` 命名；内部
  按钮保留 `ToneToggle` 的 button 角色、pressed 状态与名称，读屏把整组作为一个工具栏播报。
- 方向键在组内移动焦点（水平/垂直由 `orientation` 决定），整组只有一个 Tab 停留点；按压用
  Space/Return/点击/触摸，与单个 `ToneToggle` 一致。
- 单选组按压已选项（未开 `collapsible`）既不改值也不触发回调；受控值不变时按压只发事件，
  单选组仍显示父级给定的选中项。
- 禁用整组时每个按钮都报告 disabled、45% 不透明且测试按压抛 `ERR_NSH_TEST_DISABLED`；
  禁用单项只影响该项。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（`looks/toggle.ts` 新增
  `toggleGroupLook` 只用 token）。
- 组件测试：`tests/components/toggle-group.test.tsx`（2 个 NSH 测试）：
  - 浅色/触摸：根 toolbar 角色与 `accessibilityLabel` "Text alignment"、子项顺序
    Left/Center/Right/Justify；轨道背景 `#09090b0b`、边框 `#e8e8ebff`、圆角 10、组高 44、
    md 按钮高 36；单选默认 Center、按压 Right 迁移选中并触发 `right|v:right`、再按已选不发
    事件、禁用项 Justify 抛 `ERR_NSH_TEST_DISABLED`；outline `collapsible` 按 Bold 清空为
    `""`、按 Italic 选中 `italic`、轨道无背景；多选依次增删得到
    `["bold","italic"]`/`["bold","italic","underline"]`/`["italic","underline"]`/`["underline"]`；
    受控组随父信号迁移 Day→Week→Month；固定受控组按压 Two 发事件但 One 保持选中；整组禁用
    45% 且拒绝按压；纯图标 outline 项方形命中、名称 Bookmark/Favorite、可切换选中；触摸尺寸
    sm 32 / lg 42、轨道高于按钮、水平项 x 递增、垂直项 y 递增；
  - 深色/指针：桌面高度 sm 28 / lg 38、图标 32×32；深色轨道 `#ffffff13`、选中
    `#ffffff1a`、ink `#fafafaff` / muted `#b4b4baff`、outline `#171719ff` / `#3f3f44ff`；
    按压 Left 选中填充 `#ffffff1a`；多选按 Italic 得到 `["bold","italic"]`；禁用 45%。
- 截图：`docs/screenshots/toggle-group/light.png`、`dark.png`（760×190；ghost 单选/多选/禁用
  组与 outline 图标/可清空/尺寸行）。
- 演示：`gallery/src/demos/toggle-group.tsx`（Buttons 卡片；受控对齐单选、格式多选、outline
  图标组、可清空强调组与实时状态文字）；gallery 测试断言 `demo-tg-align` 的 Center 选中、
  按压 Right 后状态为 `Align right · Format bold+italic · Emphasis bold · Pinned none`，
  按压书签后 `Pinned bookmark`。
