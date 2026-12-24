---
title: Font Size Control 字号调节
description: ToneFontSizeControl — Tone UI 基准字号切换器，基于 NSH ToneToggleGroup（分段 13/14/15/16px）与 ToneButton 步进器（A- / Npx / A+ 胶囊，look 位于 looks/font-size-control.ts）：受控 size + onChange、自定义 steps、controlSize sm/md、禁用、中英读屏名与步进按钮标签、响应式 size/steps/locale、等宽 Npx 读数、搭配主题 fontSize。
order: 65
group: core
---

# Font Size Control 字号调节

`ToneFontSizeControl` 选择基准字号档位（默认 13 / 14 / 15 / 16px）并
通知应用，通常由应用绑定到本地 `ToneThemeScope fontSize` 或
`ToneThemeController.setFontSize`。Tone 提供两种形态：分段控制与紧凑步进
器（A- / `Npx` / A+）。NSH 的分段形态使用 `ToneToggleGroup`（与
`ToneDensityToggle` 相同的 `ToggleGroup` + `ToneToggle` ghost 轨道，因为
独立 `segmented-control` 仍在队列中）；步进器用 `ToneButton` ghost 图标
按钮围绕等宽读数，其胶囊容器、按钮尺寸、标签与读数样式位于
`looks/font-size-control.ts`。组件与 Tone 一样完全受控；`size`、
`steps`、`controlSize`、`disabled` 与 `locale` 支持实时值，`variant` 在
挂载时选定。

```tsx
import { signal } from "nsh";
import { ToneFontSizeControl, ToneThemeScope, type ToneFontSizeStep } from "nsh-tone";

function TextSettings(props: { children: JSX.Element }) {
  const size = signal<ToneFontSizeStep>(14);
  return (
    <ToneThemeScope fontSize={String(size()) as "14"}>
      <ToneFontSizeControl size={size()} onChange={(s) => size.set(s)} />
      {props.children}
    </ToneThemeScope>
  );
}
```

## API

`ToneFontSizeControl<T extends number = ToneFontSizeStep>`（别名
`FontSizeControl`、`ToneFontSizeControlProps` / `FontSizeControlProps`；
同时是默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `Live<T>` | — | 当前基准字号档位（px，受控） |
| `onChange` | `(size: T) => void` | — | 分段按压或步进器 A-/A+ 选择档位时回调 |
| `steps` | `Live<ReadonlyArray<T> \| undefined>` | `[13, 14, 15, 16]` | 可用档位顺序；标签为 `${step}px` |
| `controlSize` | `Live<"sm" \| "md" \| undefined>` | `"sm"` | 分段形态尺寸：`sm`（触控 32pt 开关）或 `md`（36pt） |
| `variant` | `"segmented" \| "stepper"` | `"segmented"` | `segmented` 渲染开关组轨道；`stepper` 渲染 A- / `Npx` / A+ 胶囊。挂载时选定（非响应式） |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用全部分段选项或两个步进按钮（按压抛出 `ERR_NSH_TEST_DISABLED`） |
| `ariaLabel` | `string \| null` | 本地化 | 读屏名称覆盖；默认 `UI font size`（英文）/ `界面字号`（中文） |
| `accessibilityLabel` | `string \| null` | — | `ariaLabel` 别名（NSH） |
| `locale` | `Live<string \| undefined>` | `"en"` | `zh*`（含 `zh-tw`）使用中文组名与步进按钮标签（`减小字号` / `增大字号`）；档位标签仍为 `${n}px` |
| `class` / `className` | `string` | — | 追加到根轨道 / 步进胶囊的类名（`className` 优先） |
| `testID` | `string` | — | 根 testID；分段选项 `${testID}-item-${step}`（如 `-item-15`），步进部件 `-dec`、`-value`、`-inc` |

类型与 look 导出（`looks/font-size-control.ts`，同时从根入口导出）：

- `ToneFontSizeStep` — `13 | 14 | 15 | 16`；`FONT_SIZE_STEPS` — 默认
  `[13, 14, 15, 16]` 元组。
- `fontSizeControlLook({ disabled?, style? })` →
  `{ stepperGroupStyle, stepperButtonStyle, stepperLabelStyle, stepperReadoutStyle }`：
  胶囊为 row、gap 4、padding 2、`radii.md`（10）、
  `borderCurve: "continuous"`、1pt `tone-border`、`tone-bg-subtle`；按钮
  28×28（`minWidth: 28`）；标签 12pt/600 `tone-ink-secondary`；读数
  `minWidth: 40`、居中、13pt/500 `tone-ink`、等宽数字。
- `FontSizeControlLookOptions`。

## 行为与实测

- **分段（默认）**：`sm` 轨道 218×40，背景 `#09090b0b`、圆角
  `[10,10,10,10]`、边 `#e8e8ebff`；选中 `15px` 开关 51×32。组为
  `toolbar`，名称 `UI font size`，`button` 子项标签 `13px`、`14px`、
  `15px`、`16px`，pressed 为 `false`、`false`、`true`、`false`。
- **受控按压与主题联动**：按 `14px` 发出 `14`，更新读数行、移动 pressed
  并让绑定的 `ToneThemeScope fontSize` 显示 `base 14 · ui 14`；再次按
  `14px` 不触发。外部受控更新（`Set 13`、`Set 16`）移动 pressed 与
  metrics（`base 13 · ui 13`，随后 `16px` 按下）。
- **分段尺寸与档位**：`controlSize="md"` 轨道 242×44、`14px` 开关
  57×36；`steps={[12, 14, 18]}` 轨道 165×40、标签 `12px`/`14px`/`18px`，
  按 `18px` 发出 `18`。`disabled` 将全部选项置禁用并拒绝按压
  （`ERR_NSH_TEST_DISABLED`，不写日志）。`ariaLabel="Reading size"` 替换
  组名。
- **步进器结构**：胶囊 110×34；A- 与 A+ 为 28×28 ghost 按钮，`Npx` 读数
  40×16（最小宽 40）。根为 `group`，名称 `UI font size`，`button` 子项
  标签 `Decrease font size` 与 `Increase font size`；可见文本 `A-`、
  `14px`、`A+`。`ariaLabel` / `accessibilityLabel` 覆盖组名。
- **步进器行为**：从 `14` 起 A- 发出 `13` 并禁用 A-（按禁用 A- 抛出
  `ERR_NSH_TEST_DISABLED` 且不写日志）；A+ 依次 `14 → 15 → 16`（日志
  `13 | 14 | 15 | 16`）并在末档禁用。禁用的步进器两个按钮均禁用且不写
  日志。`steps={[12, 16, 20]}`、`size={16}` 时 A- 发出 `12`、A+ 发出
  `16`。若 `size` 不在 `steps` 中（`15` 配 `[13, 14, 18]`），索引钳到
  `0`：A- 禁用、A+ 发出 `steps[1]`（`14`），与 Tone 一致。
- **语言**：`locale="zh"` 与 `locale="zh-tw"` 将分段组与步进器命名为
  `界面字号`，步进按钮标签 `减小字号` / `增大字号`；分段标签仍为
  `13px`…`16px`。实时切换 `locale` 会更新组名且保持已选档位，下一次按压
  正常回调。
- **步进器 token**：浅色 look 探针输出
  `13/500/#09090bff/40|12/600/#323236ff|28x28|4/2/#e8e8ebff/#fafafaff`
  （读数 字号/字重/颜色/最小宽 | 标签 字号/字重/颜色 | 按钮尺寸 |
  gap/padding/边框/背景）；`21px` 读数 span 实测字号 13、字重 500、
  颜色 `#09090bff`，组背景 `#fafafaff`、边 `#e8e8ebff`、圆角 10。深色
  探针输出 `13/500/#fafafaff/40|12/600/#d4d4d8ff|28x28|4/2/#262629ff/#121213ff`；
  读数 `#fafafaff`，组背景 `#121213ff`、边 `#262629ff`。
- **画廊联动**：demo 中分段与步进共享同一 size 信号；选择 `16px` 后状态
  `16px · 1 updates`、metrics `ui 16 · base 16`、样本字号 `15` → `16`、
  步进 A+ 禁用；按 A- 回到 `15px`。中文步进器独立执行 `14 → 13px`。

## 与 Tone 的差异

- **分段控制替代**：Tone 包装 `ToneSegmentedControl`（`role="radiogroup"`
  + `role="radio"`、浮动液态胶囊、触感/音效）。NSH 使用
  `ToneToggleGroup`——`tone-bg-muted` / `tone-border` 轨道上的
  `toolbar` + `Toggle` 按钮 pressed 状态——因为 `segmented-control` 仍是
  队列中的独立条目。单选、不可反选行为一致（按当前档位无操作）。
- **无液态胶囊与触感**：没有滑动滑块动画、没有 `triggerToneHaptic` /
  `triggerToneSound`、没有溢出滚动指示，也没有 `fullWidth` 与
  `variant="floating" | "track"` 属性（这些属于
  `ToneSegmentedControl`）。
- **步进器控件**：Tone 用 `ToneButton` ghost `icon-sm` 配 Tailwind
  `h-7 w-7 text-xs font-semibold` 与普通 `span` 读数；NSH 用 `ToneButton`
  ghost `icon-sm` + 自定义 `Text` 子项，配合 `fontSizeControlLook`
  （28×28 按钮覆盖、12pt/600 标签、40pt 最小宽等宽 13pt/500 读数、
  2pt 内边距 `tone-border` / `tone-bg-subtle` 胶囊）。`group` 角色与
  读屏标签一致（`Decrease font size` / `Increase font size`，中文
  `减小字号` / `增大字号`）。
- **语言**：`locale` 为实时字符串属性（`zh*` 前缀），而非 Tone 的
  `useToneLocale` 上下文；默认组名与步进组名响应式读取。
- **响应式属性**：`size`、`steps`、`controlSize`、`disabled`、`locale`
  为 `Live`；`variant` 为挂载时结构选择，切换 segmented/stepper 需重新
  挂载。Tone 通过 React 状态全部重渲染。
- **主题值**：NSH 主题 `ToneFontSize` 使用字符串档位（`"13"` …
  `"20"`），与 `ToneThemeScope fontSize` 搭配时请传入
  `String(size()) as ToneFontSize`；控件自身保持受控，不调用
  `ToneThemeController`。
- **NSH 补充**：支持任意数值档位列表的泛型 `T`、`accessibilityLabel`
  别名、`class` / `className`，以及分段 `${testID}-item-${step}` 与步进
  `-dec` / `-value` / `-inc` 子 testID。
