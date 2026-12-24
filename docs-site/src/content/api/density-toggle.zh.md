---
title: Density Toggle 密度切换
description: ToneDensityToggle — Tone UI 紧凑 / 标准 / 舒展密度切换器，基于 ToneToggleGroup（ToggleGroup + ToneToggle ghost 轨道）与主题密度类型：受控 density + onChange、showSpacious 默认、旧版 comfortable 锁存（显示为 default，选择 default 时回传 comfortable）、sm/md 尺寸、禁用、中英标签、界面密度组名、实时响应选项/语言、深色 token，可搭配 ToneThemeScope density 或 ToneThemeController.setDensity。
order: 64
group: core
---

# Density Toggle 密度切换

`ToneDensityToggle` 用于选择界面密度档位——紧凑 Compact、标准 Default 或
舒展 Spacious——并把选择交给应用（通常写入本地 `ToneThemeScope density`
或 `ToneThemeController.setDensity`）。Tone 包装 `ToneSegmentedControl`；
NSH 尚未实现独立的 segmented-control，因此该组件基于 `ToneToggleGroup`
（`nsh/base` `ToggleGroup` + `ToneToggle`，复用 `looks/toggle.ts` 的
ghost 内凹轨道样式），同时保留 Tone 的完整 API：受控 `density` +
`onChange`、`showSpacious`、旧版 `comfortable` 锁存（渲染为 `default`，
在旧版模式下选择 `default` 回传 `comfortable`）、`size` sm/md、
`disabled`、本地化标签与默认组名 “Interface density” / “界面密度”。所有
属性均可为响应式 `Live`，density 信号与 showSpacious/locale 信号会实时
更新选项、标签与按下状态。

```tsx
import { signal } from "nsh";
import { ToneDensityToggle, ToneThemeScope, type ToneDensity } from "nsh-tone";

function DensitySection(props: { children: JSX.Element }) {
  const density = signal<ToneDensity>("default");
  return (
    <ToneThemeScope density={density()}>
      <ToneDensityToggle density={density()} onChange={(d) => density.set(d)} />
      {props.children}
    </ToneThemeScope>
  );
}
```

## API

`ToneDensityToggle<T extends ToneDensityValue = ToneDensity>`（别名
`DensityToggle`、`ToneDensityToggleProps` / `DensityToggleProps`；同时是
默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `density` | `Live<T>` | — | 当前密度档位（受控）：`compact`、`default` 或 `spacious`；旧版 `comfortable` 渲染为 `default` 并锁存旧版模式 |
| `onChange` | `(density: T) => void` | — | 按下不同选项时以新值回调；旧版模式下选择 `default` 回传 `comfortable`。按下已激活选项不触发 |
| `showSpacious` | `Live<boolean \| undefined>` | 非旧版时 true | 是否包含 `spacious`；为 `false` 时选项顺序为 `Default`、`Compact`（与 Tone 一致）。默认 `!legacy` |
| `size` | `Live<"sm" \| "md" \| undefined>` | `"sm"` | 控件尺寸：`sm`（触控 32pt / 指针 28pt）或 `md`（触控 36pt / 指针 32pt） |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用所有选项；按压抛出 `ERR_NSH_TEST_DISABLED` 且不触发 `onChange` |
| `ariaLabel` | `string \| null` | 本地化 | 组读屏名称覆盖；默认 `Interface density`（英文）/ `界面密度`（中文） |
| `accessibilityLabel` | `string \| null` | — | `ariaLabel` 别名（NSH） |
| `locale` | `Live<string \| undefined>` | `"en"` | `zh*`（含 `zh-tw`）使用中文标签（`紧凑` / `标准` / `舒展`）与组名；其余为英文 |
| `class` / `className` | `string` | — | 追加到开关组轨道的类名（`className` 优先） |
| `testID` | `string` | — | 根 testID；选项默认为 `${testID}-item-${value}`（如 `-item-default`） |

类型：`ToneDensity`（`"compact" | "default" | "spacious"`，来自主题模块）与
`ToneDensityValue`（`ToneDensity | "comfortable"`）。

### 行为与实测

- **轨道与选项（浅色、触控）**：默认 `sm` 轨道 238×40，背景
  `#09090b0b`、圆角 `[10,10,10,10]`、1pt `#e8e8ebff` 边；选项 73×32
  （`Compact` 73、`Default` 73、`Spacious` 80），圆角 `[6,6,6,6]`、1pt
  透明边。选中项使用 `tone-bg-selected`（浅色 `#09090b0f`、深色
  `#ffffff1a`）；深色轨道背景 `#ffffff13`、边框 `#262629ff`。
- **语义**：组为 `toolbar`，标签 `Interface density`，包含三个顺序为
  `Compact`、`Default`、`Spacious` 的 `button` 子项，pressed 状态分别为
  `false`、`true`、`false`（当前档位为按下）。开关组为单选、不可反选。
- **受控按压**：按 `Compact` 触发一次 `compact`（日志 `compact`），按下
  状态从 `Default` 移到 `Compact`，受控值更新；再次按 `Compact` 不触发。
  外部把受控密度设为 `spacious` 时按下状态移到 `Spacious`。
- **showSpacious=false**：只渲染 `Default` 再 `Compact`（轨道 156×40），
  `Default` 按下；按 `Compact` 触发 `compact`。
- **尺寸与名称覆盖**：`size="md"` 轨道 260×44、选项 80×36；
  `ariaLabel="UI density"` 替换组名。
- **中文标签**：`locale="zh"` 与 `locale="zh-tw"` 均显示
  `紧凑`、`标准`、`舒展`，组名 `界面密度`；`zh` 下 `density="spacious"`
  按下 `舒展`。
- **响应式选项与标签**：实时切换 `showSpacious` 使选项从 3 个变为 2 个
  （`Default`、`Compact`），已选的 `Compact` 保持按下；实时切换
  `locale` 后组名变为 `界面密度`、标签变为 `标准`、`紧凑`，再次按压发出
  `default` 且不丢失受控选中。
- **禁用**：每个选项 `disabled: true`；按压抛出 `ERR_NSH_TEST_DISABLED`，
  值保持不变且不写日志。
- **旧版 `comfortable`**：初始 `comfortable` 选中 `Default`，默认只显示
  `Default` + `Compact`；按 `Compact` 发出 `compact`，之后按 `Default`
  再次发出 `comfortable`。`showSpacious={true}` 时显示三项，依次按
  Compact → Default → Spacious 发出 `compact`、`comfortable`、
  `spacious`。若 `density` 之后变为 `comfortable`，旧版模式锁存：
  `Spacious` 隐藏、`Default` 按下，先按 Compact 再按 Default 发出
  `compact`、`comfortable`。
- **主题联动**：控件与 Tone 一样为受控组件，本身不修改主题。画廊 demo 用
  density 信号驱动本地 `ToneThemeScope density`，预览卡片实时变化：
  compact `card p 14 · gap 8 · row py 6 · control 30`、default `card p 20 ·
  gap 12 · row py 10 · control 36`、spacious `card p 24 · gap 16 · row py 14
  · control 44`，实测卡片高度 compact 变矮、spacious 变高。

## 与 Tone 的差异

- **分段控制替代**：Tone 包装 `ToneSegmentedControl`（radiogroup/radio +
  浮动液态胶囊 + 触感/音效）。NSH 使用 `ToneToggleGroup`（`toolbar` +
  `Toggle` 按钮 pressed 状态，`tone-bg-muted` 轨道上的
  `tone-bg-selected` 填充），因为独立 `segmented-control` 条目仍在队列
  中。单选且不可反选的行为一致（按已激活项无操作）。
- **语义**：组为 `role="toolbar"`，子项为暴露 `pressed` 的 `button`，
  而非 `role="radiogroup"` + `role="radio"` + `aria-checked`；方向键
  导航来自 `ToggleGroup` 的工具栏键盘处理，而非分段控制的 radio 焦点环。
- **视觉与动效**：ghost 轨道使用主题 `tone-bg-muted` / `tone-border`，
  padding 3、gap 2，选中开关使用 `tone-bg-selected`；没有抬起的白色
  胶囊滑块、没有液态胶囊弹簧滑动、没有溢出滚动指示，也没有 `fullWidth`
  与 `variant="floating" | "track"` 属性（这些属于 `ToneSegmentedControl`）。
- **无触感/音效**：不触发 `triggerToneHaptic("selection")` 与
  `triggerToneSound("tick")`。
- **语言**：`locale` 为 Live 字符串属性（`zh*` 前缀选择中文），不再使用
  Tone 的 `useToneLocale` 上下文；变化时实时更新标签与默认组名。
- **旧版锁存**：曾出现 `comfortable` 的锁存用 signal + `effect` 实现而非
  React ref；语义保持一致（归一化为 `default`、未显式 `showSpacious` 时
  隐藏 `spacious`、把 `default` 映射回 `comfortable`）。NSH 主题密度类型
  只有 `compact` / `default` / `spacious`，使用 `comfortable` 时请把归一
  化后的值传给 `ToneThemeScope`。
- **NSH 补充**：`density` / `showSpacious` / `size` / `disabled` /
  `locale` 支持 `Live`；`accessibilityLabel` 为 `ariaLabel` 别名；
  `class` / `className` 与 `${testID}-item-${value}` 子 testID。共享的
  `ToneToggleGroup` 的 `accessibilityLabel` 也改为响应式读取，使本地化
  默认组名跟随 `locale` 变化。
