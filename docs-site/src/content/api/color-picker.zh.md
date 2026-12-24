---
title: Color Picker 颜色选择器
description: ToneColorPicker — Tone UI 颜色选择器，基于 nsh/base ColorPicker 部件族 + looks/color-picker.ts 与 pickerLook：色块触发字段、弹出纸面面板、饱和度/亮度区、色相与透明度滑条、通道与整色输入框、预设色板、可选吸管、hex/rgb/hsl/hsb/oklch 格式与受控/非受控颜色。
order: 41
group: core
---

# Color Picker 颜色选择器

`ToneColorPicker` 包装 `nsh/base` 的 `ColorPicker` 部件族（`ColorPicker`、`ColorArea`、
`ColorSlider`、`ColorField`、`ColorSwatch`、`ColorEyeDropper`），外观来自
`looks/color-picker.ts` 的 `colorPickerLook` 与 `pickerLook`。基座拥有全部颜色模型与
交互：任意 CSS 颜色读取（hex / rgb / hsl / hsb / oklch / 命名色）、按空间保留通道状态、
饱和度×亮度区、任意空间的色相/透明度滑条、整色或单通道文本输入、预设色板选择与
selected 状态、平台吸管、受控/自身颜色以及 `onChange`/`onChangeEnd({ value, formatted })`。
Tone 层提供：

- **触发字段**：复用 `pickerLook` 的凹槽拾取框（`tone-bg-input` 底 + 1px
  `tone-border-control` + 10pt 圆角 + `inputTrough` 阴影）；`size="sm" | "md" | "lg"`
  对应 **32 / 36 / 42pt** 高，文字 13 / 14 / 15pt `tone-ink`，色块预览 14 / 16 / 18pt
  （圆角 4pt、1px 边框、填充当前颜色，读屏隐藏）位于值文本左侧，值文本
  `flexGrow` 截断单行；右侧 `chevron-down` 14 / 16 / 18pt（`tone-ink-muted`，禁用
  `tone-ink-disabled`），打开时旋转 180°（160ms）。打开/键盘聚焦时边框
  `tone-control-accent` + 3pt `inputFocusRing`；hover `tone-border-hover`；`invalid`
  时 `tone-danger` 边框 + 3pt `dangerFocusRing`；`disabled` 整框 50% 不透明度、
  不可聚焦/按压。默认 `pickerLook` 水平内边距 12（sm）/14（md/lg），`paddingEnd`
  固定 12，因此 md 下色块在触发框 x+15 处（实测 16×16，值文本 x+39）。
- **可见值**：`value` 受控取应用值；`defaultValue` 缺省为
  `TONE_COLOR_PICKER_DEFAULT`（`"#000000"`，主题常量）。默认显示会裁掉不透明 hex 的
  `ff` 后缀并小写（`#123456ff` → `#123456`），其余原样；`formatValue` 可完全自定义。
  非受控时每次 `onChange` 保存基座的 `formatted` 作为显示（因此 `format="oklch"` /
  `"rgb"` 时显示所选格式），受控时显示应用传入的 `value`（建议在 `onChange` 回写
  `formatted` 以获得一致格式）。
- **弹出面板**：基座 `Popover` 锚定触发框下方 4pt、左对齐（`placement`/`align`/
  `offset`/`margin` 可调），入场/退场 160ms 淡入 + `scale(0.96)`；纸面卡片
  **288pt** 宽、padding 12、gap 10、1px `tone-border`、10pt 圆角、`tone-bg-popover`
  底、`shadowPopover`（浅色 2 层 `#09090b0d` + `#09090b1c`，深色 `#1d1d20ff`/
  `#262629ff` 配深色阴影）。内部 262pt 列：160pt 饱和度×亮度区、26pt 色相行、
  26pt 透明度行（`showAlpha !== false`）、32pt 整色行、24pt 预设行（有 `presets` 时）；
  含 alpha 与预设时整卡实测 **288×334pt**，无 alpha 无预设 288×264pt，含吸管无预设
  288×300pt。
- **饱和度×亮度区**：`ColorArea` 宽 100% / 高 160pt、8pt 圆角；渐变面板 8pt 圆角 +
  1px `tone-border` 细边；拇指 18×18pt 圆形（半径 9、2pt `tone-bg` 边框、
  `shadowSm` 阴影），`fillThumb` 以当前不透明颜色填充；焦点可见时 2pt accent
  轮廓。指针按压/拖拽、方向键（Shift 十倍步进）、Home/End 由基座处理。
- **色相与透明度行**：每行横排居中 gap 8；左侧字母标签 `H` / `A` 宽 10pt、11pt/600
  `tone-ink-muted`（浅色 `#505056ff` / 深色 `#b4b4baff`）；`ColorSlider` 填满
  （`height: 26`、水平内边距 10、轨道高 8pt 圆角 4、拇指同 18pt 圆形）；色相用
  `colorSpace="hsb"` `channel="hue"`，透明度用 `channel="alpha"` 并在轨道下绘
  4pt `tone-border` 棋盘格以透出半透明色。数值输入框 `ColorField` 46×26pt、6pt
  圆角、1px `tone-border-control`、`tone-bg-input` 底、12pt/500 右对齐 tabular，
  聚焦时 accent 边框 + `inputFocusRing`；读屏名 `"Hue value"` / `"Alpha value"`。
- **整色行**：预览块 32×32pt（8pt 圆角、1px 边框、当前颜色填充）、整色
  `ColorField`（填满剩余宽度，实测 222×32pt；8pt 圆角、1px 边框、`tone-bg-input`、
  13pt/500 tabular、`format` 指定写法和读取任意 CSS 形式），读屏名默认
  `${label ?? "Color"} value`；`showEyedropper` 时右侧追加 32×32pt `ColorEyeDropper`
  按钮（`eye` 图标、读屏名 `"Pick color on screen"`；平台无吸管时基座禁用，如 Linux
  实测 disabled）。
- **预设色板**：`presets: readonly string[]` 渲染为换行横排（gap 6、实测 24pt 高）；
  每色 24×24pt `ColorSwatch`（6pt 圆角、1px `tone-border-control`、棋盘格衬底透出
  透明色），读屏为以颜色 hex 命名的按钮并暴露 `selected`；当前颜色的色块使用
  2pt `tone-control-accent` 选中环，并显示 12pt `check` 勾选（`group-selected:`
  仅选中时不透明，实测选中 opacity 1 / 未选中 0）。按压预设即选色并触发
  `onChange` 与 `onChangeEnd`，**不关闭**弹层。
- **格式与颜色值**：`format` 默认 `"hex"`，支持 `"hex" | "rgb" | "hsl" | "hsb" |
  "oklch"`；基座 `onChange` 给出的 `value` 为规范化 `#rrggbbaa`（如
  `#ef4444ff`），`formatted` 按 `format` 输出（hex 不透明 `#ef4444`，
  半透明 `#0000ff80`，rgb 空格语法 `rgb(34 197 94)`，oklch 如
  `oklch(63.7% 0.208 25.3)`）。`value={null}` 视为未设并回退内部值；基座
  `ColorPicker` 始终持有合法颜色，无清除态。

## 用法

```tsx
import { signal } from "nsh";
import { ToneColorPicker } from "nsh-tone";

const accent = signal<string | null>("#3b82f6");
const tint = signal<string | null>("#14b8a6");
const PRESETS = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#8b5cf6"];

<ToneColorPicker
  label="Accent"
  required
  value={accent()}
  presets={PRESETS}
  onChange={({ formatted }) => accent.set(formatted)}
/>

<ToneColorPicker
  label="Highlight"
  format="rgb"
  description="RGB format"
  value={tint()}
  presets={PRESETS}
  onChange={({ formatted }) => tint.set(formatted)}
/>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string \| null` | — | 受控颜色（任意 CSS 形式）；`null` 视为未设并回退内部值 |
| `defaultValue` | `string` | `"#000000"` | 非受控初始颜色（`value` 未设时） |
| `format` | `"hex" \| "rgb" \| "hsl" \| "hsb" \| "oklch"` | `"hex"` | 面板整色输入框与 `onChange.formatted` 的写法 |
| `disabled` | `boolean` | `false` | 不打开、不聚焦、不响应；触发框 50% 不透明度、读屏 disabled |
| `label` | `string` | — | 字段标签（`required` 追加 ` *`）；读屏名回退 |
| `description` | `string` | — | 帮助文本；有错误消息时被错误行替换 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示错误行并标红；`true` 仅标红；`false`/`null` 正常 |
| `invalid` | `boolean` | `false` | 独立标红（不显示错误行） |
| `required` | `boolean` | `false` | 标签追加 ` *`（仅视觉） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 触发框 32/36/42pt；文字 13/14/15pt；色块与 chevron 14/16/18pt |
| `open` | `boolean \| null` | — | 受控弹层开关；配合 `onOpenChange` |
| `defaultOpen` | `boolean` | `false` | 非受控时初始打开 |
| `presets` | `readonly string[]` | — | 预设颜色色块，按压即选色（不关闭弹层） |
| `showAlpha` | `boolean` | `true` | 是否显示透明度滑条与透明度数值框 |
| `showEyedropper` | `boolean` | `false` | 是否在整色行显示平台吸管按钮（无吸管平台由基座禁用） |
| `formatValue` | `(value: string) => string` | 内置截断 | 自定义触发框可见文本 |
| `accessibilityLabel` | `string \| null` | `label`，再回退 `"Color"` | 触发框/面板读屏名基础 |
| `onChange` | `(event: { value: string; formatted: string }) => void` | — | 颜色改变（拖拽/滑条每一步、按键、通道输入、整色提交、预设） |
| `onChangeEnd` | `(event: { value: string; formatted: string }) => void` | — | 一次改变结束（抬指、按键、输入离开/提交、预设按压） |
| `onOpenChange` | `(event: { open: boolean; reason: OpenChangeReason }) => void` | — | 弹层开关请求及原因（`triggerPress`/`pressOutside`/`cancel` 等） |
| `onOpen` / `onClose` / `onCancel` | `() => void` | — | 弹层显示 / 消失 / 关闭尝试 |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 弹层相对触发框方向（空间不足翻转） |
| `align` | `"start" \| "center" \| "end"` | `"start"` | 沿该方向对齐 |
| `offset` | `number` | `4` | 触发框与弹层间距 |
| `margin` | `number` | `8` | 与安全区边缘距离 |
| `trigger` | `JSX.Element` | 内置触发字段 | 完全替换触发元素（不再应用 Tone 触发外观；基座 Popover 仍附加按压、expanded 状态；标签/错误框保留） |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 外层标签/字段/帮助包装样式 |
| `triggerStyle` | `Live<ViewStyle \| undefined>` | — | 合并到默认触发框样式（`style` 再覆盖） |
| `popupStyle` | `Live<ViewStyle \| undefined>` | — | 合并到弹层纸面卡片样式（宽度/内边距等） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到默认触发框（最后生效） |
| `class` | `string` | — | 追加到默认触发框的类 |
| `testID` | `string` | — | 根包装 id；默认 `${testID}-label`、`-trigger`、`-swatch`、`-value`、`-error`、`-description`、`-popup`、`-area`、`-hue`、`-hue-label`、`-hue-field`、`-alpha`、`-alpha-label`、`-alpha-field`、`-preview`、`-color-field`、`-presets`、`-preset-${i}`、`-preset-${i}-check`、`-eyedropper` |

## 状态与 Token（实测）

| 项 | 规则 / 浅色 / 深色 |
|---|---|
| 触发框 | `tone-bg-input` `#ffffffff` / `#121213ff`；1px `tone-border-control` `#8c8c91ff` / `#6d6d73ff`；圆角 10pt；`inputTrough` 阴影（深色 inset）；高 32/36/42pt |
| 打开 / 键盘聚焦触发框 | 边框 `tone-control-accent` `#09090bff` / `#fafafaff` + 3pt 光环 `#09090b29` / `#fafafa38`（2 层阴影） |
| 无效触发框 | 边框 `tone-danger` `#ce2d32ff` / `#cb3c41ff` + 3pt 危险光环 `#ce2d322e` / `#cb3c413d`（关闭或打开均 2 层） |
| 禁用 | 触发框 `opacity: 0.5`（`effectiveOpacity` 0.5），读屏 `disabled: true` |
| 触发文字 / 色块 | 值 `tone-ink` `#09090bff` / `#fafafaff`，13/14/15pt；色块 16pt（sm14/lg18）、圆角 4pt、1px `tone-border-control`、当前颜色填充（如 `#3b82f6ff`、半透明 `#00ff0080`） |
| 标签 / 描述 / 错误 | 标签 13pt/500 `#09090bff`（深色 `#fafafaff`）；描述 12pt/400 `#505056ff` / `#b4b4baff`（行高约 19.8）；错误行 `role="alert"`，`circle-alert` 12pt + 12pt `tone-danger-ink` `#bf2328ff` / `#ff9592ff` |
| 弹层纸面 | `tone-bg-popover` `#ffffffff` / `#1d1d20ff`；1px `tone-border` `#e8e8ebff` / `#262629ff`；圆角 10pt；padding 12、gap 10、宽 288pt；`shadowPopover`（浅色 2 层 `#09090b0d`/`#09090b1c`，深色 2 层 `#0000008f`/`#00000057`） |
| 饱和度×亮度区 | 262×160pt、圆角 8pt；面板 1px `tone-border`；拇指 18pt 圆、2pt `tone-bg` 边、`shadowSm` |
| 滑条与数值框 | 轨道高 8pt 圆角 4；拇指 18pt 圆、2pt `tone-bg` 边；字母标签 11pt/600 `#505056ff` / `#b4b4baff`；通道输入 46×26pt、圆角 6、`tone-border-control` 边、`tone-bg-input` 底（深色 `#121213ff`/`#6d6d73ff`）；整色输入 222×32pt、圆角 8 |
| 预设色块 | 24×24pt、圆角 6、1px `tone-border-control` `#8c8c91ff` / `#6d6d73ff`；选中 2pt `tone-control-accent` `#09090bff` / `#fafafaff` + 勾选图标（`tone-ink-on-primary`） |

## 无障碍与键盘

- 触发框为 `combobox`：名称取 `accessibilityLabel ?? label ?? "Color"`，值为可见当前
  颜色文本（如 `#3b82f6`、`#123456`、`rebeccapurple`），基座 Popover 附加
  `expanded` 与 `hasPopup`；禁用时节点 `disabled: true` 且按压抛
  `ERR_NSH_TEST_DISABLED`。面板根为 `role="group"`，名称 `${label ?? "Color"} picker`
  （实测 `"Accent picker"`）。
- 面板内：饱和度×亮度区与色相/透明度滑条均为 `adjustable`，分别以
  `"Saturation and brightness"`（值如 `#3b82f6` 带 min/max 0–100）、`"Hue"`（值
  `217`）、`"Alpha"`（值 `100`）朗读；通道/整色输入框为带名文本字段
  `"Hue value"`、`"Alpha value"`、`"Accent value"`（默认 `"Color value"`）；预设色
  按钮以其 hex 为名并暴露 `selected`；吸管按钮名 `"Pick color on screen"`，平台无
  吸管时 `disabled: true`。错误行为 `role="alert"`（未绑定为字段的 accessible
  description）。
- **触发框键盘（桌面实测，Linux 平台）**：Tab 顺序先到切换按钮再到触发框，
  `focus-visible` 显示强调边框 + 3pt 环；Enter、Space、ArrowDown（非重复）切换打开；
  Escape 关闭并把焦点留在触发框；关闭后再次按 Enter/Space/ArrowDown 均可重新打开
  （无双重切换）。在触屏平台基座 Popover 以透明遮罩接管外部按压：只关闭弹层、不再
  触发下层控件（gallery 默认触屏行为下以 Escape 关闭验证）。
- **面板键盘**：打开后 Tab 进入面板：先到饱和度×亮度拇指，ArrowRight 提升饱和度
  （实测 `#3b82f6` → `#3980f6`，报 `basic:#3980f6ff>#3980f6`）；再到色相滑条拇指，
  ArrowRight 色相 +1（`#3980f6` → `#397ef6`，报 `basic:#397ef6ff>#397ef6`）；之后为
  透明度拇指、三个输入框与预设按钮。基座滑条/区域支持 Shift+方向键十倍步进、
  Home/End 到端点，滑块读屏递增/递减动作。
- **输入框**：整色输入框在清空后输入 `#00ff00` 并提交（Enter 或失焦）才写入颜色；
  通道数值框按数字逐次生效（清空后输入 `240` 色相经中间色最终到 `#0000ff`；透明度
  输入 `50` 经 `#0000ff0d` 再到 `#0000ff80`，触发框显示 8 位 hex、色块背景
  `#0000ff80`）。
- **指针**：在色相滑条上拖拽 40pt 会连续触发多次 `onChange` 并在抬指后触发一次
  `onChangeEnd`（镜像日志同时增长，末值一致）；按压饱和度区也会更新颜色并触发
  `onChangeEnd`。预设、滑条与区域都不会自动关闭弹层；受控 `open` 下按压触发框记录
  `close:triggerPress`，Escape 记录 `close:cancel`，外部按压记录
  `close:pressOutside`（实测完整序列）。

## 审计与验证

- 组件测试：`tests/components/color-picker.test.tsx` 6/6（入口
  `tests/components/entries/color-picker.tsx`，浅色 1340×1200、桌面 Linux）：
  - 字段栈/尺寸/状态：文本覆盖标签、必填 `*`、描述、错误与占位/自定义文本；
  触发框 300×36 / 240×32 / 260×42；标签在框上、描述/错误在框下且错误替换无效
  字段描述；色块 16×16 在 x+15、值文字 14pt `#09090bff` 在 x+39；标签 13/500
  `#09090bff`、描述 12/400 `#505056ff`、错误 12pt `#bf2328ff` + `role="alert"`；
  触发框 `#ffffffff`/`#8c8c91ff`/10pt 圆角/1 层 trough；invalid 与 invalid 标志
  `#ce2d32ff` 边 + 2 层阴影含 `#ce2d322e`；禁用 opacity 0.5；combobox 名/值/
  expanded/disabled 与 `"Alarm color"`、`"rebeccapurple"`、`"Color"` 回退；自定义
  `trigger` 按钮高 28pt。
  - 弹出面板：点触发框后 expanded、强调边框 `#09090bff` + 3pt `#09090b29` 环；
  卡片 288×334（x/y 精确）；纸面 `#ffffffff`/`#e8e8ebff`/圆角 10/2 层阴影；几何
  逐项断言（区域 262×160、两滑条 190×26、通道框 46×26、预览 32×32、整色框
  222×32、预设行 262×24 与 24×24 色块）；H/A 标签 11/600 `#505056ff`；通道/整色
  输入井边框圆角；选中色块 2pt accent 边、未选中 1pt 边，勾选 opacity 1/0；面板
  group `"Accent picker"`；可调区域/滑条值 `#3b82f6`/`217`/`100`；字段读屏名。
  - 交互：按预设红触发 `basic:#ef4444ff>#ef4444` 与 `onChangeEnd`，触发值/色块/
  读屏值更新、弹层保持打开、选中环与勾选迁移；整色框清空输入 `#00ff00` 提交 →
  日志与触发值更新；色相数值框输入 `240` → `#0000ff`；透明度输入 `50` →
  `#0000ff80` 与半透明色块；色相滑条拖拽 40pt 产生多次 `onChange` 与一次
  `onChangeEnd`，末值与触发框一致。
  - 键盘：两次 Tab 后触发框 focus-visible（强调边 + 2 层阴影）；Enter 打开、
  Escape 关闭且焦点保留；Space 与 ArrowDown 均可重新打开；从触发框 Tab 进面板，
  第一站区域拇指 ArrowRight → `#3980f6`，第二站色相拇指 ArrowRight → `#397ef6`。
  - 格式/选项/自定义触发：`format="oklch"` 整色框初始 `oklch(68.5% 0.148 237.3)`，
  选红预设后触发文本与字段均变为 `oklch(63.7% 0.208 25.3)`（日志
  `format:#ef4444ff>oklch(63.7% 0.208 25.3)`），弹层保持；`showAlpha={false}` 面板
  高 264、无 alpha 节点、整色框 x 621 宽 222；`showEyedropper` 面板高 300、32×32
  吸管按钮 role button 在 Linux 禁用；自定义 `trigger` 按钮携带 expanded、打开面板、
  选绿预设更新日志、再次按压关闭（返回按钮 expanded false）。
  - 受控打开/无效/禁用/深色：受控 `open` 记录 `open:triggerPress`，选预设保持打开且
  不追加关闭事件，按压触发框 `close:triggerPress`、Escape `close:cancel`、外部按压
  `close:pressOutside`；无效触发框打开时保持 `#ce2d32ff` + 危险光环；禁用按压抛
  `ERR_NSH_TEST_DISABLED` 且不打开；切深色后弹层 `#1d1d20ff` / `#262629ff` / 2 层
  阴影，触发框 `#121213ff` 底 + 打开态 `#fafafaff` 边与 `#fafafa38` 环，H 标签
  `#b4b4baff`，值文字 `#fafafaff`，字段 `#121213ff`/`#6d6d73ff`，选中预设 2pt
  `#fafafaff` 边、未选中 `#6d6d73ff`，禁用仍 0.5、无效边 `#cb3c41ff` + 危险环
  `#cb3c413d`、错误文本 `#ff9592ff`。
- 守卫：look-guard 3/3（`looks/color-picker.ts` 仅 token/主题色/token 类，无字面量；
  `#000000` 默认色移入 `theme.ts` 的 `TONE_COLOR_PICKER_DEFAULT`）；`node scripts/tone.mjs
  audit` 163 文件 0 违规；`tests/look-guard.test.ts` 通过；全量 harness
  `node scripts/run-tests.ts` ALL PASS 17/17。
- 截图：`docs/screenshots/color-picker/{light,dark}.png`（760×520；左列 Accent
  字段打开 288×334 面板：渐变区域、H/A 滑条与数值框、预览 + hex 字段、预设色块与
  选中勾；右列 Highlight RGB 格式、Small/Large、Locked 禁用、Deadline 错误态；
  深浅色均已目视复查）。
- 演示：`gallery/src/demos/color-picker.tsx` 位于 Fields 卡片（TimePicker 与 Select
  之间，hint 更新为 `DatePicker · TimePicker · ColorPicker · Calendar · …`）：
  并排 Accent（受控 hex、预设、必填）与 Tint（受控 `format="rgb"`、预设）及状态行
  `Accent … · Tint …`；初始与预设色由 `toneColor("tone-info" | "tone-danger" |
  "tone-success" | "tone-warning" | "tone-ai")` 生成（不写字面色值，满足 TONE-015）。
  gallery 测试断言初始 `Accent #2563a8 · Tint #5b5bd6`、打开 Accent 选危险预设 →
  `Accent #ce2d32`、Escape 关闭，打开 Tint 选成功预设 → `Tint rgb(26 126 100)`、
  Escape 关闭。gallery headless
  高度 5160→5260，web 截图 1100×4860→4960，gallery light/dark 已重拍并复查页脚无裁切。
