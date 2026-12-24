---
title: Preset Tile 预设卡片
description: TonePresetTile + TonePresetTileGroup — Tone UI 触感圆角预设卡片，基于 NSH Button / Radio + RadioGroup + looks/preset-tile.ts：72pt 最小居中图标/14pt/500 标题/可选 13pt 等宽尾注、16pt 圆角与 1pt 边、选中态表面叠加层与 shadowXs、neutral/accent/warm 图标色调、空闲悬停表面/边/墨色、2–4 列等宽网格与 roving 方向键、禁用 45%、zh/en 默认读屏名；全部颜色来自 tone-* token。
order: 68
group: form
---

# Preset Tile 预设卡片

`TonePresetTile` 是用于场景、模式与快捷配置网格的触感方圆预设卡片：
最小高 72pt，图标 + 14pt/500 标题 + 可选 13pt 等宽数字尾注垂直居中，
16pt 圆角、1pt 边框、10pt 横 / 12pt 纵内边距。选中（`active`）时以
`tone-border-strong` 边框和 `tone-bg-subtle` 底色托起一层绝对定位的
`tone-bg-surface` + `shadowXs` 叠加层，图标按 `tone` 着色：
`neutral` → `tone-ink`、`accent` → `tone-accent`、`warm` →
`tone-spectrum-warm`；空闲时图标为 `tone-ink-muted`，悬停变为
`tone-bg-surface` 底、`tone-border-hover` 边与 `tone-ink` 图标/标题。
`TonePresetTileGroup` 把选项排成 2 / 3 / 4 列等宽网格（8pt 间距），
在 `nsh/base` `RadioGroup` + `Radio` 之上提供 `radiogroup` 语义、单一
Tab 停止点与方向键 roving 焦点（自动跳过禁用项并首尾回绕），默认读屏
名称为 `Presets` / `预设`。

```tsx
import { signal } from "nsh";
import { TonePresetTileGroup, type TonePresetTileOption } from "nsh-tone";

const ROOMS: TonePresetTileOption[] = [
  { value: "morning", label: "Morning", icon: "sun-moon" },
  { value: "focus", label: "Focus", icon: "zap" },
  { value: "lounge", label: "Lounge", icon: "heart" },
  { value: "dusk", label: "Dusk", icon: "clock" },
];

function RoomPresets() {
  const room = signal("morning");
  return (
    <TonePresetTileGroup
      ariaLabel="Room presets"
      options={ROOMS}
      value={room()}
      onValueChange={(next) => room.set(next)}
      columns={4}
      tone="warm"
    />
  );
}
```

## API — TonePresetTile

`TonePresetTile`（别名 `PresetTile`、`PresetTileProps`；同时是默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` | 内置 Lucide 图标名 \| `JSX.Element` | — | 前置图标：图标名按 16pt 由 `ToneIcon` 渲染并跟随 tone / 状态着色；自定义 JSX 原样渲染 |
| `label` | `string` | — | 可见标题（14pt/500、单行居中、超长截断） |
| `meta` | `string` | — | 标题下的次级尾注（13pt、等宽数字、单行） |
| `active` | `Live<boolean \| undefined>` | `false` | 选中态：强边、表面叠加层、着色图标；独立使用时映射为 `pressed` 读屏状态，分组内映射为 `checked` |
| `tone` | `Live<"neutral" \| "accent" \| "warm" \| undefined>` | `"neutral"` | 仅作用于选中态图标的色调提示：`tone-ink` / `tone-accent` / `tone-spectrum-warm` |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用：45% 透明、无按压/悬停反馈、按压抛出 `ERR_NSH_TEST_DISABLED` |
| `role` | `"button" \| "radio"` | `"button"` | `button`（独立 toggle 按钮，基于 `nsh/base` `Button`）或 `radio`（分组内，基于 `nsh/base` `Radio`，由 `RadioGroup` 提供 roving 焦点） |
| `haptic` | `boolean` | `true` | 接受以对齐 Tone API；NSH 无触感引擎，无效果 |
| `sound` | `boolean` | `false` | 接受以对齐 Tone API；NSH 无 Tone 音效引擎，无效果 |
| `accessibilityLabel` | `string \| null` | `label` | 读屏名称 |
| `onPress` | `() => void` | — | 按压回调（NSH 命名） |
| `onClick` | `() => void` | — | 按压回调（Tone 命名别名，两者都会被调用） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到卡片根节点（布局、宽度、flex） |
| `class` / `className` | `string` | — | 根节点类名（`className` 优先） |
| `testID` | `string` | — | 根 testID；叠加层 `${testID}-overlay`、图标容器 `-icon`、标题 `-label`、尾注 `-meta` |

## API — TonePresetTileGroup

`TonePresetTileGroup`（别名 `PresetTileGroup`、`PresetTileGroupProps`）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` | `ReadonlyArray<TonePresetTileOption<T>>` | — | 选项列表：`{ value, label, icon, meta?, disabled?, testID? }` |
| `value` | `Live<T>` | — | 受控选中值 |
| `onValueChange` | `(value: T) => void` | — | 选择变化回调（点击未选中卡片或方向键移动到未选中卡片） |
| `columns` | `Live<2 \| 3 \| 4 \| undefined>` | `4` | 列数：按行分块，每格 `flexGrow 1` / `flexBasis 0`；最后一行不足时补占位格保持同列宽 |
| `tone` | `Live<"neutral" \| "accent" \| "warm" \| undefined>` | `"neutral"` | 传递给所有卡片的选中图标色调 |
| `haptic` / `sound` | `boolean` | `true` / `false` | 接受以对齐 Tone API；NSH 无触感/音效，无效果 |
| `ariaLabel` / `aria-label` / `accessibilityLabel` | `string \| null` | — | `radiogroup` 读屏名称；未提供时按 `locale` 取 `Presets` / `预设` |
| `locale` | `Live<string \| undefined>` | `"en"` | 默认读屏名称语言（`zh*` 使用"预设"） |
| `class` / `className` | `string` | — | 网格类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到 `RadioGroup` 根节点（宽度、外边距） |
| `testID` | `string` | — | `RadioGroup` testID；选项默认 `${testID}-item-${value}`（非字母数字转为 `_`） |

## Look 导出（`looks/preset-tile.ts`，同时从根入口导出）

- `PresetTileTone`（`"neutral" | "accent" | "warm"`）。
- `presetTileLook({ active?, disabled?, hovered?, tone?, grow?, pulse?,
  style? })`：`style`（`position: relative`、最小高 72、`overflow: hidden`、
  列居中 gap 6、padding 10/12、`radii.lg` 16、1pt 边、`tone-border` +
  `tone-bg-subtle`、过渡；`grow` 时 `flexGrow 1`）、`checkedStyle`
  （`tone-border-strong` + `tone-bg-subtle`）、`hoverStyle`（仅空闲可用：
  `tone-border-hover` + `tone-bg-surface`）、`activeStyle`（scale 0.99）、
  `focusVisibleStyle`（`focusRing()`）、`disabledStyle`（opacity 0.45）、
  `overlayStyle`（绝对定位填满、16pt 圆角、`tone-bg-surface` + `shadowXs`、
  opacity 选中 1 / 空闲 0；全动效时选中 scale 1 / 空闲 0.95 并使用
  `tactile` 弹簧进入与 120ms exit 退出，reduced 仅 opacity 120ms，
  instant 0ms）、`motionReduced`、`iconStyle`（`pulse` 缩放 +
  220ms out 过渡）、`iconTint`（选中按 tone、悬停 `tone-ink`、其余
  `tone-ink-muted`）、`labelStyle`（14pt/500、行高 17.08、单行、居中，
  选中/悬停 `tone-ink`，其余 `tone-ink-secondary`）、`metaStyle`
  （13pt/等宽数字、`tone-ink-muted`、单行）。
- `presetTileGroupLook()`：`gridStyle`（满宽列 gap 8）、`rowStyle`
  （行、stretch、gap 8）、`cellStyle`（`flexGrow 1` / `flexBasis 0` /
  minWidth 0 列）、`class`（触控端点选禁用选区）。

## 行为与实测

- **结构与无障碍（浅色 900 宽，860 内容宽）**：`pt-room` 为
  `role="radiogroup"`、读屏名 `Presets`（4 个子 `radio`：Morning /
  Focus / Lounge / Dusk，初始 Morning `checked`）；`pt-plan` 使用
  `locale="zh-CN"` 时读屏名为"预设"，子项 Calm / Balance（`disabled`）/
  Boost；`pt-scene` 显式 `ariaLabel="Quick scenes"` 覆盖默认名称。
  独立卡片为 `role="button"`，选中报告 `pressed: "true"`，未选中
  `"false"`，禁用报告 `disabled` 且 `enabled` 为 false。
- **卡片几何与层叠**：4 列网格四张卡片宽 209、高 72，x 分别为
  20/237/454/671（间距 8，右缘 880）；2 列网格宽 426（x 20/454），
  第二行 Boost 同样 426 宽、位于 Calm 下方 gap 8；3 列网格宽
  281/282/281，x 20/309/599，同一 y。卡片圆角 `[16,16,16,16]`、边框宽
  `[1,1,1,1]`；选中卡片叠加层位于卡片内缩 1pt（207×70），圆角 16。
- **浅色 token**：选中卡片底 `#fafafaff`、边 `#d4d4d8ff`，叠加层
  `#ffffffff`、opacity 1、阴影 `{ x: 0, y: 1, blur: 2, spread: 0,
  color: "#09090b0a" }`；空闲卡片底 `#fafafaff`、边 `#e8e8ebff`、叠加层
  opacity 0；禁用卡片/选项 opacity 约 0.45。选中标题 14pt/500/
  `#09090bff`（行高 17.08），空闲标题 `#323236ff`；尾注 13pt/
  `#505056ff`。图标 16×16；色调预览：选中 neutral/accent `#09090bff`、
  warm `#da702cff`，空闲 `#505056ff`，悬停 `#09090bff`。
- **悬停**：悬停空闲卡片边框变为 `#717176ff`、底色 `#ffffffff`、标题与
  图标变为 `#09090bff`；移到禁用卡片或其他控件后恢复 `#e8e8ebff` 与
  `#323236ff`；选中卡片悬停保持 `#d4d4d8ff` 强边。
- **交互**：按 Focus 后状态行变为 `Room focus · log start | focus`，
  Focus 获得 `checked`、强边与叠加层 opacity 1，Morning 叠加层回到 0、
  边回到 `#e8e8ebff`、标题回到 `#323236ff`；按 Dusk 继续追加日志。
  分组与独立卡片按禁用项均抛出 `ERR_NSH_TEST_DISABLED`，独立禁用计数
  保持 0；独立 `pt-solo` 在 `pressed false ↔ true` 间切换，叠加层
  opacity 0 ↔ 1、边框 `#e8e8ebff ↔ #d4d4d8ff`。
- **键盘 roving**：首次 Tab 进入第一个分组当前选中项 Morning；
  ArrowRight → Focus，再 ArrowRight → Lounge，ArrowLeft 回到 Focus。
  再 Tab 进入计划组（Calm），ArrowRight 跳过禁用的 Balance 直达 Boost，
  ArrowDown 首尾回绕到 Calm。再 Tab 进入场景组（Reading），ArrowLeft
  回绕到 Coding。每个方向键都会触发 `onValueChange` 并更新镜像与日志。
- **深色 token**：选中卡片底 `#121213ff`、边 `#3f3f44ff`；空闲底
  `#121213ff`、边 `#262629ff`；叠加层 `#171719ff`、阴影
  `{ x: 0, y: 1, blur: 2, spread: 0, color: "#00000047" }`；禁用卡片
  底 `#121213ff`、opacity 0.45；选中标题 `#fafafaff`、空闲标题
  `#d4d4d8ff`、尾注 `#b4b4baff`；色调预览：选中 neutral/accent
  `#fafafaff`、warm `#da702cff`，空闲 `#b4b4baff`，悬停 `#fafafaff`；
  深色悬停空闲卡片边框 `#86868dff`、底 `#171719ff`、标题 `#fafafaff`。

## 与 Tone 的差异

- **共享布局动画**：Tone 使用 Framer Motion `layoutId`（由
  `TonePresetTileGroupContext` 提供）在卡片间滑动同一选中叠加层，并用
  `AnimatePresence` 做进入/退出；NSH 没有共享布局元素动画，每张卡片
  常驻一个叠加层 `View`，通过 opacity 与 scale 过渡表现选中/取消
  （全动效：选中 `tactile` 弹簧 290ms、取消 120ms exit；reduced：仅
  opacity 120ms；instant：0ms），不产生跨卡片位移。
- **图标脉冲**：Tone 在 `active` 于挂载后发生变化且全动效时，让图标
  缩放关键帧 `[0.88, 1.1, 1]` 弹一次；NSH 用短定时器近似
  `0.88 → 1.1 → 1` 并对图标容器加 transform 过渡，reduced/instant 下
  不触发。无共享布局弹簧与跨卡片位移。
- **叠加层阴影 token**：Tone 使用 `--tone-control-thumb-shadow`
  （light `0 1px 2px rgba(9,9,11,.09), 0 .5px 1px rgba(9,9,11,.05)`）；
  该阴影未进入 NSH 主题 schema，NSH 使用 `finishes.elevation.shadowXs`
  （light `0 1px 2px rgba(9,9,11,.04)`、dark `0 1px 2px rgba(0,0,0,.28)`），
  因此叠加层阴影更轻。
- **网格与响应式**：Tone 用 CSS Grid 与 Tailwind 容器断点（3 列：
  默认 1 列、`@xs` 3 列；4 列：默认 2 列、`@md` 4 列）；NSH 按
  `columns` 显式分块为等宽行（`flexGrow 1` / `flexBasis 0`），末行
  补空占位格保持列宽，不随容器宽度改变列数。
- **内容类型与图标**：Tone 的 `icon` / `label` / `meta` 接受任意
  `ReactNode`；NSH 的 `icon` 支持内置 Lucide 图标名（16pt，
  `ToneIconName`）或自定义 `JSX.Element`，`label` / `meta` 为字符串。
- **基础组件与键盘**：Tone 分组用原生 `<button role="radio">` 并自行
  实现方向键、Home / End 与 RTL 判断；NSH 分组基于 `nsh/base`
  `RadioGroup` + `Radio`，由基座提供单一 Tab 停止点、双向方向键、跳过
  禁用项、首尾回绕与平台 RTL 处理，但不支持 Home / End。独立卡片基于
  `nsh/base` `Button`，报告 `pressed` 状态而非 `aria-pressed` DOM 属性；
  分组内已选中的卡片再次按压不会触发 `onValueChange`（基座 `Radio` 仅
  在未选中时报告 `Change(true)`），而 Tone 的 `onClick` 仍会调用。
- **触感与音效**：Tone 在按压、选择与方向键切换时触发 `selection`
  触感与可选的 `tick` 音效；NSH 无触感与 Tone 音效引擎，`haptic` /
  `sound` 仅接受以对齐 API，不产生效果。
- **NSH 扩展**：选项 `testID`（默认 `${group testID}-item-${value}`）、
  组件 `accessibilityLabel`、独立卡片 `onPress`（与 `onClick` 并用）、
  `style` / `class` / `className`、`locale` 驱动默认"预设"，以及
  `value` / `columns` / `tone` / `active` 等的 `Live` 响应式属性；卡片
  子节点暴露 `-overlay` / `-icon` / `-label` / `-meta` testID 便于测试。
