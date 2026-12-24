---
title: Time Picker 时间选择器
description: ToneTimePicker — Tone UI 时间选择器，基于 nsh/base TimeField + looks/time-picker.ts：凹槽时间井、clock 图标、sm/md/lg 32/36/42pt、片段主色焦点药丸、h23/h12、分钟/秒精度、label/description/error/invalid/required、受控/非受控值、min/max 与键盘步进。
order: 40
group: core
---

# Time Picker 时间选择器

`ToneTimePicker` 包装 `nsh/base` 的 `TimeField`，外观来自 `looks/time-picker.ts`
的 `timePickerLook`。基座拥有全部时间编辑行为：逐片段编辑（时 / 分 / 秒 / AM-PM）、
两位数字输入、Up/Down 步进与回绕、`min`/`max` 夹取、Left/Right/Tab/Shift+Tab
片段切换、`a`/`p` 设 12 小时制时段、Backspace/Delete 重置片段、隐藏原生文本输入
（移动端数字键盘）、受控 `value` 或自带 `defaultValue`（默认 `"00:00"`）、
`precision="minute" | "second"` 与 `hourCycle="h23" | "h12"`。`onChange({ value })`
回传 24 小时制 `"HH:MM"`（秒精度 `"HH:MM:SS"`）。Tone 层提供：

- **凹槽时间井**：高度 `size` sm / md / lg 对应 **32 / 36 / 42pt**，水平内边距
  10 / 12 / 12pt，横排居中 `gap: 8`，1px `tone-border-control` 边框、10pt 圆角
  （`radii.md`，continuous 曲线）、`tone-bg-input` 底、`inputTrough` 内阴影。
  悬停边框 `tone-border-hover`；片段聚焦或选中时整井边框变 `tone-control-accent`
  并叠加 3pt `inputFocusRing`（与 trough 共 2 层阴影）；`invalid` 时边框
  `tone-danger` + 3pt `dangerFocusRing`（危险态聚焦仍保持危险边框与光环）；
  `disabled` 整井 50% 不透明度。
- **前置图标**：默认 `clock` 时钟图标（`leadingIcon` 可换任意 `ToneIconName`，
  传 `null` 隐藏），尺寸随 `size` 为 14 / 16 / 18pt，颜色 `tone-ink-muted`
  （无效时 `tone-danger`，禁用时 `tone-ink-disabled`）。图标与时间片段间留 8pt。
- **片段**：`TimeField` 的每段外层 View 使用 `segmentClass`（`group`、圆角
  `rounded-sm`、居中、`focus:bg-tone-primary`、`disabled:opacity-45`）与
  `segmentStyle`（最小宽度 sm/md/lg 18/22/24pt、高 26pt、水平内边距 3pt），
  分隔冒号 `:` 用 `separatorStyle`（与片段同字号字重、`tone-ink-muted`）。
  默认 `renderSegment` 绘制带 class `text-tone-ink group-focus:text-tone-ink-on-primary`
  的 `Text`，显式字号 **13 / 14 / 15pt**、字重 500、行高 **18 / 18 / 20pt**、
  居中、`tabular-nums`，读屏/测试 id 为 `${testID}-segment-${segment}`
  （`hour` / `minute` / `second` / `period`）。选中聚焦片段显示主色药丸与
  `tone-ink-on-primary` 文字。
- **字段框**：可选 `label`（13pt/500 `tone-ink`，`required` 追加 ` *`）、
  `description`（12pt/400 `tone-ink-muted`）、`error`/`invalid`（错误行含 12pt
  `circle-alert` 图标 + 12pt `tone-danger-ink` 文本，`role="alert"`；有错误消息时
  替换 description；`error={true}`/`invalid` 仅标红）。外层堆叠间距 6pt。
- **时间语义**：受控 `value` 或非受控 `defaultValue` 由基座管理；`value` 为 `null`
  时回退到字段自身值（未传 `defaultValue` 时为 `"00:00"`）——基座 `TimeField`
  始终持有一个合法时间，没有空值/清除状态，因此本组件不提供 `clearable`。
  `precision="second"` 追加秒片段；`hourCycle="h12"` 追加 AM/PM 片段并以 12 小时
  显示小时（内部值与 `onChange` 仍为 24 小时制）；`min`/`max` 透传基座用于步进
  与输入夹取。
- **自定义片段**：`renderSegment` 可完全替换默认 `Text`。外层片段药丸/焦点主色与
  间距仍由 `segmentClass`/`segmentStyle` 提供，自定义内容需自行应用文字颜色/字体
  token（默认绘制的 `text-tone-ink` 类不会作用到自定义节点）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneTimePicker } from "nsh-tone";

const start = signal<string | null>("09:30");
const cutoff = signal<string | null>("17:45");

<ToneTimePicker
  label="Meeting start"
  required
  description="Local time · 24-hour"
  value={start()}
  onChange={({ value }) => start.set(value)}
/>

<ToneTimePicker
  label="Daily cutoff"
  hourCycle="h12"
  value={cutoff()}
  onChange={({ value }) => cutoff.set(value)}
/>

<ToneTimePicker
  label="Reminder"
  precision="second"
  hourCycle="h12"
  defaultValue="15:30:45"
  min="09:00"
  max="18:00"
  onChange={({ value }) => console.log(value)}
/>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string \| null` | — | 受控时间：`"HH:MM"` 或 `"HH:MM:SS"`（24 小时制，按 `hourCycle` 显示）；`null` 回退字段自身值 |
| `defaultValue` | `string` | `"00:00"` | 非受控初始时间（传入基座，`value` 未设时生效） |
| `min` | `string \| null` | — | 最早时间（与 `value` 同格式）；步进与输入不越界 |
| `max` | `string \| null` | — | 最晚时间（与 `value` 同格式）；步进与输入不越界 |
| `precision` | `"minute" \| "second"` | `"minute"` | 最小编辑单位；`"second"` 追加秒片段 |
| `hourCycle` | `"h23" \| "h12"` | `"h23"` | 12/24 小时制；`"h12"` 追加 AM/PM 片段 |
| `disabled` | `boolean` | `false` | 不可聚焦/编辑；整井 50% 不透明度，读屏报告 disabled |
| `label` | `string` | — | 字段标签（`required` 追加 ` *`）；也作为读屏名回退 |
| `description` | `string` | — | 帮助文本；有错误消息时被错误行替换 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示错误行并标红；`true` 仅标红；`false`/`null` 正常 |
| `invalid` | `boolean` | `false` | 独立标红（不显示错误行） |
| `required` | `boolean` | `false` | 标签追加 ` *`（仅视觉） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 时间井 32/36/42pt；片段 13/14/15pt；图标 14/16/18pt |
| `leadingIcon` | `ToneIconName \| null` | `"clock"` | 前置图标；`null` 隐藏（片段贴近左边框） |
| `renderSegment` | `(segment: TimeFieldSegmentEntry) => JSX.Element` | 内置 `Text` 绘制 | 自定义片段内容；状态药丸仍生效 |
| `accessibilityLabel` | `string \| null` | `label`，再回退 `"Time"` | 时间字段读屏名 |
| `onChange` | `(event: { value: string }) => void` | — | 时间改变，24 小时制 `"HH:MM"` / `"HH:MM:SS"` |
| `testID` | `string` | — | 根包装 id；默认 `${testID}-field`、`${testID}-label`、`${testID}-error`、`${testID}-description`、`${testID}-segment-${segment}` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 外层标签/字段/帮助包装样式 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到时间井样式（最后生效，可覆盖高度/内边距） |
| `class` | `string` | — | 追加到时间井的类 |

## 状态与 Token（实测）

| 项 | 规则 / 浅色 / 深色 |
|---|---|
| 时间井 | `tone-bg-input` `#ffffffff` / `#121213ff`；1px `tone-border-control` `#8c8c91ff` / `#6d6d73ff`；圆角 10pt；`inputTrough` 阴影（深色为 inset）；高 32/36/42pt |
| 悬停 | 边框 `tone-border-hover`（无效/禁用时不覆盖） |
| 聚焦（片段按选） | 边框 `tone-control-accent` `#09090bff` / `#fafafaff`，第二层 3pt 光环 `#09090b29` / `#fafafa38` |
| 危险边框 | `tone-danger` `#ce2d32ff` / `#cb3c41ff`；聚焦追加 3pt 危险光环（浅色 `#ce2d322e`），保持危险边框 |
| 禁用 | 时间井 `opacity: 0.5`（`effectiveOpacity` 0.5），读屏字段 `disabled: true` |
| 片段文字 | `tone-ink` `#09090bff` / `#fafafaff`；13/14/15pt、500、行高 18/18/20、tabular；聚焦选中片段文字 `tone-ink-on-primary` `#ffffffff` / `#0a0a0bff`，底 `tone-primary` |
| 分隔符 | 同字号/500、`tone-ink-muted`（浅色 `#505056ff` / 深色 `#b4b4baff`） |
| 标签 / 描述 | 标签 13pt/500 `#09090bff`（深色 `#fafafaff`）；描述 12pt/400 `#505056ff` / `#b4b4baff`，行高约 19.8pt |
| 错误行 | 高 20pt，`role="alert"`，`circle-alert` 12pt + 12pt 文本 `tone-danger-ink` `#bf2328ff` / `#ff9592ff` |
| 图标 | `clock` 14/16/18pt；`tone-ink-muted`；无效 `tone-danger`；禁用 `tone-ink-disabled` |

## 无障碍与键盘

- 基座 `TimeField` 在片段后保留一个隐藏原生文本输入；读屏字段节点名称取
  `accessibilityLabel ?? label ?? "Time"`，`disabled` 时节点报告 `disabled: true`。
  错误行为 `role="alert"`（未绑定为字段的 accessible description）。自定义
  `renderSegment` 不改变字段读屏名与时间值朗读。
- **聚焦与按键（实测）**：按下任一片段即选中并聚焦时间字段，整井出现强调色焦点
  环，该片段显示主色药丸与 `tone-ink-on-primary` 文字；左/右方向键在片段间移动，
  Tab/Shift+Tab 可离开；`app.type` 针对字段读屏名输入数字，两位数字逐次生效
  （如输入 `"11"` 先记 `01:30` 再记 `11:30`）；Up/Down 步进当前片段并回绕
  （分钟 `30 → 29 → 30`）；Backspace 重置当前片段（分钟 `30 → 00`）；
  12 小时制时段片段聚焦后按 `a` 在 PM/AM 间切换并触发 `onChange`；
  `min` 阻断向下越界步进（`09:00` 按 Down 无变化、无回调，Up 依次到 `10:00`、
  `11:00`）；禁用字段按压不聚焦，向禁用的隐藏输入输入会抛
  `"the input ... is not editable"`。
- **受控 / 非受控**：`value` 给定即受控（应用在 `onChange` 写回信号）；未给
  `value` 时用 `defaultValue` 并在内部步进（实测 `14:45` Up → `15:45`、Down 回
  `14:45`，镜像日志与显示同步）；`precision="second"` 下编辑分钟保留秒
  （`03:30:45` Up → `03:31:45`），h12 下步进小时保留 PM（`15:30` Up → `16:30`，
  显示 `04:30 PM`）。

## 审计与验证

- 组件测试：`tests/components/time-picker.test.tsx` 5/5（入口
  `tests/components/entries/time-picker.tsx`，浅色 1340×1200）：
  - 字段栈/尺寸/错误/禁用：标签（`Start time *`、`Deadline *`）、描述
    `Office hours`、错误消息 `Pick a time` 显示且替换无效字段描述
    （`Server window` 不出现）、必填/错误文案齐全；时间井尺寸 300×36 /
    240×32 / 260×42；标签在井上方、描述在下方；错误行高 20pt 且
    `role="alert"` 文本 12pt `#bf2328ff`；时间井 `#ffffffff` 底、`#8c8c91ff`
    边、10pt 圆角、1px 边、1 层非内阴影；片段文字 14pt/500/行高 18
    `#09090bff`（sm 13/18、lg 15/20）；默认时钟图标占位使片段文字 x=60，
    `leadingIcon={null}` 的大号字段文字 x=301；禁用井 `opacity: 0.5` 且读屏
    disabled，读屏名回退 label / accessibilityLabel / 自动 `"Time"`；无效态
    边框 `#ce2d32ff` 覆盖 `error` 字符串、`error={true}` 与 `invalid`。
  - 受控编辑：按小时片段后整井边框 `#09090bff`、2 层阴影（第二层 spread 3 光环），
    小时文字 `#ffffffff`、分钟保持 `#09090bff`；输入 `"11"` 依次记录
    `basic:01:30`、`basic:11:30`；Down → `11:29`、Up → `11:30`、按分钟片段后
    Backspace → `11:00` 且分钟文字变白。
  - 非受控与边界：`defaultValue="14:45"` 步进 `15:45` 回 `14:45`；受控
    `min="09:00"` 按 Down 无回调，Up 依次 `10:00`、`11:00`。
  - 12 小时制与秒：h12 小时 Up 记录 `twelve:16:30` 并显示 `04` / `PM`；秒精度
    h12 显示时/分/秒/PM，按 AM/PM 片段后文字变白，按 `a` 记录
    `second:03:30:45` 切到 AM，编辑分钟 Up 记录 `second:03:31:45` 并保留秒。
  - 危险聚焦/禁用/自定义/深色：无效字段聚焦仍 `#ce2d32ff` 边并叠加 2 层阴影；
    禁用字段按压后保持 `#8c8c91ff`、1 层阴影，输入被拒绝（`not editable`）；
    自定义 `renderSegment` 的片段文字呈 700 字重/14pt；切换深色后时间井
    `#121213ff` 底、`#6d6d73ff` 边、inset trough 阴影，片段 `#fafafaff`，禁用仍
    0.5，无效边 `#cb3c41ff`、错误文本 `#ff9592ff`；深色聚焦整井边 `#fafafaff`、
    2 层阴影、聚焦片段文字 `#0a0a0bff`。
- 守卫：look-guard 3/3（`looks/time-picker.ts` 仅 token/主题色/token 类，无字面量）；
  `node scripts/tone.mjs audit` 变更后实际运行结果见本轮记录（0 违规）；
  `tests/look-guard.test.ts` 通过；全量 harness `node scripts/run-tests.ts`
  ALL PASS 17/17。
- 截图：`docs/screenshots/time-picker/{light,dark}.png`（760×350；左列 Meeting
  start 聚焦态——强调色环 + 主色小时药丸、Daily cutoff 12 小时制、Small/Large
  尺寸；右列 Reminder 秒精度 h12、Locked 禁用、Late arrival 无效错误态；深浅色
  均已人工复查）。
- 演示：`gallery/src/demos/time-picker.tsx` 位于 Fields 卡片（DatePicker 与
  Select 之间，hint 以 `DatePicker · TimePicker` 开头）：并排 Meeting start
  （受控 24 小时）与 Daily cutoff（受控 12 小时），下方状态行
  `Meeting start … · Daily cutoff …`；gallery 测试断言初始状态、聚焦小时后输入
  `"10"` 更新为 `Meeting start 10:30`、按 Daily cutoff 的 PM 片段再按 `a` 更新为
  `Daily cutoff 05:45`。gallery headless 高度 5060→5160，web 截图
  1100×4740→4860，gallery light/dark 已重拍并复查页脚无裁切。
