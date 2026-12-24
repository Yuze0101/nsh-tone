---
title: Number Field 数字步进框
description: ToneNumberField — Tone UI 数字步进框，基于 nsh/base NumberInput + looks/number-field.ts：凹槽输入井、贴边 −/+ 步进按钮（指针 28/32/38、触摸 44pt）、controlsRight 右侧按钮列、prefix/suffix、sm/md/lg、居中/左/右对齐、label/description/error，保留原生步进、本地化数字输入、边界钳制与 spinbutton 无障碍语义。
order: 36
group: core
---

# Number Field 数字步进框

`ToneNumberField` 包装 `nsh/base` 的 `NumberInput`，外观来自 `looks/number-field.ts` 的
`numberFieldLook`。数字行为全部交给基座：受控/非受控值、`min`/`max`/`step`、本地化数字输入
（全角数字/符号/句号、减号 U+2212、小数逗号）、键盘步进（Up/Down、Page Up/Down 十步）、
按下按钮不夺焦点、失焦/回车时越界钳制，以及 `spinbutton` 角色/名称/数值与读屏
increment/decrement 动作。Tone 层提供：

- **凹槽输入井**：`tone-bg-input` 背景、1px `tone-border-control`、10pt 圆角（`radii.md`）、
  `elevation.inputTrough` 内阴影与颜色过渡；`overflow: hidden` 裁出圆角。悬停（未禁用且
  未出错）边框 `tone-border-hover`；输入框聚焦（focus-within）边框 `tone-control-accent` +
  3pt `inputFocusRing` 光晕；`error`/`invalid` 时边框 `tone-danger` 且聚焦用
  `dangerFocusRing`；禁用整体 50% 不透明度，只读保持正常外观（按钮仍由基座禁用）。
- **贴边步进按钮**：减号 `−` 在左、加号 `+` 在右（`controlsRight` 时改为右侧一列，`+` 在
  上、`−` 在下）。按钮与输入井同高、无接缝，宽度在指针端为 **28 / 32 / 38pt**
  （sm/md/lg），触摸端统一 **44pt** 命中宽度；符号字号 14 / 16 / 18pt、500 字重、
  `tone-ink-muted`。按钮使用 token 状态类：`enabled:hover:bg-tone-bg-hover`、
  `active:bg-tone-bg-active`、`disabled:opacity-45`、`transition-colors`，并在
  `reduceMotion()`/`motion-reduce` 下去除过渡。到达 `min`/`max` 或整框禁用/只读时对应按钮
  禁用并拒绝按压（测试抛 `ERR_NSH_TEST_DISABLED`）。
- **尺寸**：`size="sm" | "md" | "lg"` 对应高度 **32 / 36 / 42pt**（Tone `controlH*`），
  输入文字 13pt（lg 为 15pt `text.base`）、等宽数字 `tabular-nums`、默认居中，`align`
  可设 `"start" | "center" | "end"`。`size`/`align` 为响应式 look 读取。
- **prefix / suffix**：字符串会以 13pt 静音墨（`tone-ink-muted`）、左右 8pt 内边距呈现在
  输入框两侧（减号与输入之间、输入与加号之间；`controlsRight` 时在输入框与右侧按钮列
  之间）；传入 JSX 则原样渲染，由调用方自行样式化，可放交互元素（基座负责禁用态传播）。
- **标签与提示**：`label` 上方 13pt 中黑标签，`required` 追加 ` *`；`description` 在下方
  以 12pt 弱化文字显示；非空字符串 `error`（或 `error={true}` / `invalid`）标红输入井并
  显示带 `circle-alert` 图标的 `role="alert"` 错误行，同时隐藏 `description`；错误清空
  后恢复 `description`。
- **受控/非受控**：`value` + `onChange({ value })` 或 `defaultValue`；`value` 为
  `number | null`（`null`/空表示空输入框）。与基座一致，应用传入数字后即接管值，外部将
  `value` 改为 `null` 会清空输入框；`onChange` 在输入、步进、读屏动作、失焦钳制时报告
  字段读取到的数字（输入途中可暂时越界）。`onSubmit({ value })` 在回车时报告钳制后的值，
  `onFocus`/`onBlur` 透传；`onBlur` 前基座完成钳制。`controlsRight` 与基座一致在创建时
  读取一次，其余外观/状态 prop 可响应式变化。

## 用法

```tsx
import { signal } from "nsh";
import { ToneNumberField } from "nsh-tone";

const tickets = signal<number | null>(2);
const price = signal<number | null>(19.95);

<ToneNumberField
  label="Tickets"
  description="Up to 10 per order"
  required
  value={tickets()}
  min={1}
  max={10}
  step={1}
  onChange={({ value }) => tickets.set(value)}
/>

<ToneNumberField
  label="Price"
  prefix="$"
  suffix="USD"
  value={price()}
  min={0}
  max={1000}
  step={0.05}
  onChange={({ value }) => price.set(value)}
  onSubmit={({ value }) => save(value)}
/>

<ToneNumberField
  label="Temperature"
  suffix="°C"
  controlsRight
  placeholder="Not set"
  min={-20}
  max={40}
  step={0.5}
  onChange={({ value }) => console.log(value)}
/>

<ToneNumberField
  label="Quantity"
  description="Whole units only"
  error={quantity < 1 ? "Must be at least 1" : undefined}
  value={quantity}
  min={1}
  step={1}
  onChange={({ value }) => setQuantity(value)}
/>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `number \| null` | — | 受控值；数字或 `null`（空），配合 `onChange` |
| `defaultValue` | `number \| null` | — | 非受控初始值（默认空） |
| `min` / `max` | `number \| null` | — | 步进与提交钳制边界；`max < min` 时基座取 `min` |
| `step` | `number` | `1` | 单步增量（Page Up/Down 为 10 步）；非正/非有限值基座回退为 1 |
| `placeholder` | `string` | — | 空框占位文字，并作为无标签时的读屏名回退 |
| `label` | `string` | — | 上方可见标签；`required` 时可见文本追加 ` *` |
| `description` | `string` | — | 帮助行；存在错误消息时视觉上由错误行取代 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示错误行并标红；`true` 仅标红不显示文字；`false`/`null` 无错 |
| `invalid` | `boolean` | `false` | 独立标红（不显示错误行） |
| `required` | `boolean` | `false` | 标签追加 ` *`（仅视觉；基座无 required 状态） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 高度 32 / 36 / 42pt，符号 14 / 16 / 18pt |
| `align` | `"start" \| "center" \| "end"` | `"center"` | 输入文字对齐 |
| `controlsRight` | `boolean` | `false` | 加减按钮放入右侧一列（加在上、减在下）；创建时固定 |
| `prefix` / `suffix` | `string \| JSX.Element` | — | 输入框两侧内容；字符串自动使用静音墨样式，JSX 原样渲染 |
| `disabled` | `boolean` | `false` | 禁用输入与步进；整体 50% 不透明度，读屏报告 disabled |
| `readonly` | `boolean` | `false` | 只读：可选可复制但不可改/步进，按钮禁用，外观不变暗 |
| `onChange` | `(event: { value: number \| null }) => void` | — | 数字读数变化（输入、步进、读屏动作、失焦钳制） |
| `onSubmit` | `(event: { value: number \| null }) => void` | — | 回车：钳制到 `min`/`max` 后的值 |
| `onFocus` / `onBlur` | `() => void` | — | 字段获得/失去焦点（`onBlur` 在钳制后） |
| `accessibilityLabel` | `string \| null` | — | 读屏名称；缺省回退 `label`，再回退 `placeholder` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 追加到外层标签/输入/提示容器 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到输入井框架样式（可覆盖 look） |
| `class` | `string` | — | 追加到输入井框架的类 |
| `testID` | `string` | — | 字段/输入井标识（可 `app.value`/`app.type` 定位）；标签 `${testID}-label`、减号 `${testID}-decrement`、加号 `${testID}-increment`、错误行 `${testID}-error`、描述 `${testID}-description` |

## 状态与 Token（实测）

| 项 | 规则 / 浅色 / 深色 |
|---|---|
| 输入井 | `tone-bg-input` + 1px `tone-border-control` + `radii.md`(10) + `inputTrough` 内阴影；浅色 `#ffffffff` / 边 `#8c8c91ff`，深色 `#121213ff` / 边 `#6d6d73ff` |
| 悬停 | 边 `tone-border-hover`（浅色 `#717176ff`）；禁用/出错时不悬停 |
| 聚焦 | 边 `tone-control-accent` + 3pt `inputFocusRing`（浅色边 `#09090bff`、光晕 `#09090b29`） |
| 出错 / 出错聚焦 | 边 `tone-danger`（浅色 `#ce2d32ff`、深色 `#cb3c41ff`）+ `dangerFocusRing`；错误行图标/文字 `tone-danger-ink` |
| 禁用 / 只读 | 禁用 `opacity: 0.5`；只读保持 1（按钮禁用） |
| 步进符号 | `tone-ink-muted`（浅色 `#505056ff`、深色 `#b4b4baff`），500 字重，14 / 16 / 18pt，行高 = 字号 |
| 步进状态 | 悬停 `tone-bg-hover`、按压 `tone-bg-active`、到边界/禁用/只读 `opacity: 0.45`；`transition-colors`，减少动效时无过渡 |
| 前后缀 | 13pt、400 字重、`tone-ink-muted`，左右 8pt 内边距 |
| 步进宽度 | 指针 28 / 32 / 38pt（sm/md/lg），触摸 44pt；`controlsRight` 列同宽、上下各占半高 |

## 无障碍与键盘

- 内部原生输入为 `spinbutton`：读屏名取 `accessibilityLabel ?? label ?? placeholder`，数值与
  文本由基座提供，`disabled` 状态正确报告；标注 `*` 的 required 仅是视觉提示。
- 步进按钮对读屏隐藏（与浏览器原生 number 输入一致）；读屏通过 spinbutton 的
  increment/decrement 动作步进。按钮不进入 Tab 顺序，也不夺走输入焦点。
- 字段编辑时：**Up/Down** 单步、**Page Up/Page Down** 十步；**Home/End** 保留给文本光标；
  按钮点击/读屏动作与按键等效，到 `min`/`max` 时对应按钮禁用。输入接受全角数字/符号/
  句号、减号 U+2212 与小数逗号；失焦或回车时将越界值钳制回范围并触发 `onChange`。
- 错误行使用 `role="alert"`；当前未通过 `accessibilityDescribedBy` 把错误 View 绑定为
  字段描述（NSH 需要 ViewRef），读屏会在焦点字段时读取名称与值，并通过 alert 播报错误。

## 审计与验证

- 组件测试：`tests/components/number-field.test.tsx` 3/3（入口 `tests/components/entries/number-field.tsx`）：
  - 浅色触摸 1000×760：标签/提示文本（`Tickets *`、`Up to 10 per order`、`Must be positive`、`Whole units only` 等）与 `Price|−|$|USD|+|Temperature|°C|+|−` 顺序；`spinbutton` 名称/值（Tickets 2、Price 19.95、Disabled 5 且 disabled、Locked 7、Quantity 0）；高度 32/36/42、触摸 44pt 按钮中心与左右边距、`controlsRight` 上 + 下 − 同列贴右；浅色背景/边/圆角/内阴影，符号 16/500、sm 14、lg 18、前后缀 13pt `#505056ff`，禁用整体 opacity 0.5、只读 1；错误 `#ce2d32ff` + `role=alert` + 说明隐藏/恢复，`error={true}` 仅标红；切深色后边 `#6d6d73ff`、错误边 `#cb3c41ff`、符号/前后缀 `#b4b4baff`。
  - 交互：`−` 把 Tickets 2→1，到 min 后按钮禁用且按压抛 `ERR_NSH_TEST_DISABLED`，`+` 回 2；外部 `Set 42` → 42，聚焦（`basic:focus`）后 submit 钳制为 10（`changes` 以 `basic:1|basic:2|basic:10` 开头、`submits=basic:10`、到 max 后 `+` 禁用抛错），外部 `null` 清空；Price `+` 由 19.95 → 20.00（读数 20）、clear → null、输入 `2,5` → 2.5 后 `+` → 2.55、全角 `－１２。５` → -12.5 后 submit 钳制 0（`price:0`）；非受控 Free：clear 后输入 `1.25` 逐级报告 `free:null|free:1|free:1.2|free:1.25`，输入 `2,5` 显示 `2,5`、`+` 得 `3,0` 并报告 `free:2|free:2.5|free:3`；`controlsRight` 空值 `+` → 0.5、`−` → 0.0；Small 0→1、Large 10→20、外部 Price 5.5；禁用/只读打字报 `not editable` 且值不变，其步进按钮按压抛 `ERR_NSH_TEST_DISABLED`。
  - 桌面 linux/浅色 1000×760：指针按钮中心符合 28/32/38pt 宽（sm/md/lg）；空文本聚焦触发 `basic:focus`，边框 `#09090bff` + 3pt 光晕；Up/Down/Page Up/Page Down 依次 3→2→10→1；再输入 `9` 得越界 19，Tab 失焦钳制 10 并记录 `basic:focus|basic:blur`、边框回 `#8c8c91ff` 且光晕消失；悬停边框 `#717176ff`、禁用不悬停；出错字段聚焦为 `#ce2d32ff` + 3pt 危险光晕。
- 守卫：`node --test tests/look-guard.test.ts` 通过（新 look 仅取 token/finishes，无颜色字面量）；`node scripts/tone.mjs audit` 通过（gallery demo/shot ≥12pt 且使用 token/字体 helper）。
- 截图：`docs/screenshots/number-field/{light,dark}.png`（760×290；两行共 7 个字段：Tickets 必填+描述、Price `$`/`USD`、Temperature `°C`+`controlsRight`、Small、Large（start 对齐 + `Qty`）、Quantity 错误红框 + 错误行、Locked 禁用 50%）。
- 演示：`gallery/src/demos/number-field.tsx` 置于 Fields 卡片（Input 与 Select 之间，标题提示加 `NumberField`）；gallery 测试断言初始错误 `Must be at least 1`、`Tickets 2 · Price 19.95 · Temp empty · Qty 0`，依次按 Tickets/Price/Temp/Quantity 的 `+` 得 `Tickets 3 · Price 20 · Temp 0.5 · Qty 1`，错误消失并显示 `Whole units only`；gallery 测试高度调整为 headless 4460、web 截图 1100×4160。
