---
title: Date Picker 日期选择器
description: ToneDatePicker — Tone UI 日期、日期范围与日期时间选择器，基于 nsh/base DatePicker + looks/date-picker.ts、looks/calendar.ts 与 pickerLook：凹槽触发字段、纸面弹层、Tone 日历（38×36 格）、预设列、清除按钮、时间字段、受控/非受控值、Apply/Cancel 页脚、错误与校验状态。
order: 39
group: core
---

# Date Picker 日期选择器

`ToneDatePicker` 包装 `nsh/base` 的 `DatePicker`，外观来自 `looks/date-picker.ts`
的 `datePickerLook`、`looks/calendar.ts` 的 `calendarLook`（plain 模式）与
`pickerLook`。基座负责全部行为与状态：触发框（桌面弹层 / 触屏底部 Sheet，
`presentation` 可强制）、日历（多个月份、月/年视图、范围首尾与预览、禁用日期、
键盘）、时间字段（`timePrecision` 分钟/秒、`hourCycle` h23/h12、`defaultTime`）、
预设按钮、`cleanable` 清除按钮及 Delete/Backspace、Return 开关、Escape/遮罩/
外部点击关闭、受控 `value`/`open`、`onChange`/`onChangeStart`/`onOpenChange`/
`onOpen`/`onClose`/`onCancel`、Apply/Cancel 页脚与 header 插槽、combobox 触发语义
和日期读屏值。Tone 层提供：

- **触发字段**：与 ToneSelect 同源的凹槽拾取框（`pickerLook`）：`tone-bg-input`
  背景、1px `tone-border-control`、10pt 圆角、`inputTrough` 内阴影、14pt 常规
  `tone-ink` 值文字（占位色 `tone-ink-faint`）、左侧 `calendar` 图标与右侧
  `chevron-down`（打开时旋转 180°）；`size="sm" | "md" | "lg"` 对应 **32 / 36 / 42pt**
  高，文字 **13 / 14 / 15pt**，图标 14 / 16 / 18pt。打开时边框变
  `tone-control-accent` 并叠加 3pt 输入焦点光环；悬停边框 `tone-border-hover`；
  `invalid` 时边框 `tone-danger` + 3pt `tone-danger/30` 危险光环；`disabled`
  根 50% 不透明度且不可打开/聚焦。`clearable`（`cleanable`）时末尾预留 48pt，
  22pt 圆形清除按钮（`x` 图标 14pt）位于右侧 8pt 处，禁用时 45% 不透明度。
- **字段框**：可选 `label`（13pt/500 `tone-ink`，`required` 追加 ` *`）、
  `description`（12pt `tone-ink-muted`）与 `error`/`invalid`（错误行含
  `circle-alert` 图标 + 12pt `tone-danger-ink` 文本，`role="alert"`，有错误消息时
  替换 description；`error={true}`/`invalid` 仅标红）。
- **可见值格式**：默认格式为 `"Oct 15, 2026"`、日期时间 `"Oct 15, 2026 09:30"`
  （秒精度 `"09:30:45"`）、范围 `"Oct 6, 2026 – Oct 14, 2026"`、半选范围
  `"Oct 6, 2026 –"`；空值显示 `placeholder`，缺省为 `"Pick a date"` /
  `"Pick a date range"` / `"Pick a date and time"`。`formatValue` 可完全自定义可见文本
  （如演示中的 `"Oct 6 – Oct 14"`）。`dateFormat` 仅控制读屏值格式（chrono 格式，
  缺省基座 `%Y/%m/%d`，时间精度时附时间）。
- **弹层**：纸面浮层（`tone-bg-popover`、1px `tone-border`、10pt 圆角、12pt 内边距、
  `shadowPopover`），默认位于触发框下方 4pt、左对齐、距安全区 8pt；入场/退场淡入淡出。
  内容为左侧预设列（可选）+ 右侧 Tone 日历（plain，无自带卡片边框/阴影，278pt 宽；
  每多一个月加 286pt）与时间行（`timePrecision` 时）。有预设时弹层 464×296pt
  （两列：148pt 预设列 + 12pt 间距 + 278pt 日历），单月无预设时 304pt 宽。
  触屏（或 `presentation="sheet"`）沿用基座的底部 Sheet；`backdropStyle` 使用
  `tone-scrim`。
- **嵌入日历**：复用 `ToneCalendar` 的 look 与共享条目绘制（见 `calendar.zh.md`）：
  38×36pt 格子/2pt 间距、选中主色胶囊、范围软色中段与主色首尾、预览软色带、
  今日 4pt `tone-accent` 点、外溢日 faint、禁用 45%、焦点轮廓；可传
  `weekdays`/`months`/`renderItem`/`disabledMatcher`/`yearRange`/`firstDayOfWeek`/
  `numberOfMonths`/`defaultMonth` 等。Previous/Next 默认读屏名仍为
  `"Previous month"` / `"Next month"`。
- **预设**：`presets` 为 `{ label, value, description? }[]`；每项是 148pt 宽列中的
  按钮（13pt/500 `tone-ink` 标签 + 12pt/400 `tone-ink-muted` 描述，圆角 8pt、
  内边距 6×8、hover/active/focus/disabled token 类），读屏名称为标签、描述作为
  accessible description；点击立即设值并关闭弹层。
- **时间字段**：`timePrecision="minute" | "second"`（仅单日期）在日历下方显示时间行
  （宽度与日历一致 278pt，`justify-between`：左侧 `Time` 文字 12pt/500
  `tone-ink-muted`，右侧凹槽时间井 30pt 高、1px `tone-border-control`、
  `tone-bg-input`、8pt 圆角、`inputTrough`、6pt 水平内边距）。片段（时/分/秒/AM-PM）
  13pt/500 `tone-ink`、tabular-nums、最小 20×22pt，选中并聚焦片段显示主色药丸 +
  `tone-ink-on-primary` 文字；冒号 `tone-ink-muted`。`hourCycle="h12"` 追加 AM/PM
  片段，点击选中片段切换；`defaultTime` 缺省 `"00:00"`。默认使用自定义
  `renderSegment` 绘制文本并带 `${testID}-segment-${segment}` 标识；也可传
  `renderSegment` 覆盖。
- **清除**：`cleanable` 时值非空显示清除按钮（默认名称 `"Clear date"`，建议多字段时
  传 `clearButtonAccessibilityLabel` 如 `"Clear trip"`）；点击、或触发框聚焦时按
  Delete/Backspace 清空，触发 `onChange({ value: null })`（范围清空实测为
  `[null, null]`，可见文本回退占位符）。禁用时清除按钮报告 disabled。

## 用法

```tsx
import { signal } from "nsh";
import { ToneDatePicker, type DatePickerValue } from "nsh-tone";

const due = signal<DatePickerValue>("2026-10-15");
const trip = signal<DatePickerValue>(["2026-10-06", "2026-10-14"]);
const reminder = signal<DatePickerValue>("2026-10-15T09:30");

<ToneDatePicker
  label="Due date"
  required
  description="Pick a due date"
  value={due()}
  defaultMonth="2026-10-15"
  cleanable
  clearButtonAccessibilityLabel="Clear due date"
  onChange={({ value }) => due.set(value)}
/>

<ToneDatePicker
  label="Trip"
  range
  value={trip()}
  defaultMonth="2026-10-15"
  cleanable
  clearButtonAccessibilityLabel="Clear trip"
  presets={[
    { label: "This week", value: ["2026-10-05", "2026-10-11"], description: "Oct 5 – 11" },
    { label: "Next week", value: ["2026-10-12", "2026-10-18"], description: "Oct 12 – 18" },
  ]}
  onChange={({ value }) => trip.set(value)}
  onChangeStart={({ value }) => trip.set(value)}
/>

<ToneDatePicker
  label="Reminder"
  timePrecision="minute"
  value={reminder()}
  defaultMonth="2026-10-15"
  defaultTime="09:00"
  onChange={({ value }) => reminder.set(value)}
/>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `DatePickerValue` | — | 受控值：ISO 日期、ISO 日期时间、`[start, end]` 或 `null` |
| `defaultValue` | `DatePickerValue` | `null` | 非受控初始值 |
| `range` | `boolean` | `false` | 范围选择：首按 `onChangeStart`，次按 `onChange` 完成并关闭 |
| `open` / `defaultOpen` | `boolean \| null` / `boolean` | — / `false` | 受控/初始弹层打开状态 |
| `disabled` | `boolean` | `false` | 不打开、不响应、不聚焦；触发框 50% 不透明度 |
| `label` | `string` | — | 字段标签（`required` 追加 ` *`） |
| `description` | `string` | — | 帮助文本；有错误消息时被错误行替换 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示错误行并标红；`true` 仅标红；`false`/`null` 正常 |
| `invalid` | `boolean` | `false` | 独立标红（不显示错误行） |
| `required` | `boolean` | `false` | 标签追加 ` *`（仅视觉） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 触发框 32/36/42pt；文字 13/14/15pt |
| `placeholder` | `string` | 视模式 | 空值占位文本 |
| `formatValue` | `(value: DatePickerValue) => string` | 内置格式化 | 自定义触发框可见文本 |
| `dateFormat` | `string \| null` | 基座 `%Y/%m/%d` | 读屏值 chrono 格式 |
| `timePrecision` | `"minute" \| "second" \| null` | — | 显示时间行并编辑时间；桌面选日后弹层保持打开，再按选中日关闭 |
| `hourCycle` | `"h23" \| "h12"` | `"h23"` | 时间字段 12/24 小时制 |
| `defaultTime` | `string \| null` | `"00:00"` | 选日时附带的初始时间 |
| `defaultMonth` | `string \| null` | 当前月 | 无值时初始显示月份（任取该月日期） |
| `cleanable` | `boolean` | `false` | 值非空时显示清除按钮，支持 Delete/Backspace 清除 |
| `presets` | `DateRangePreset[]` | — | 预设按钮（label/value/description），点击设值并关闭 |
| `numberOfMonths` | `number` | `1` | 日历并排月份数（至少 1） |
| `firstDayOfWeek` | `number` | `0` | 一周首日 0 周日 … 6 周六 |
| `disabledMatcher` | `DateMatcher \| null` | — | 禁用日期（星期数组 / before-after / from-to / 函数） |
| `yearRange` | `[number, number] \| null` | 当年 ±50 | 年视图可翻页年份 `[start, end)` |
| `weekdays` | `readonly string[]` | `Su…Sa` | 默认日历绘制的星期标签，按索引回退英文 |
| `months` | `readonly string[]` | `January…December` | 默认日历绘制的月份名，按索引回退英文 |
| `renderItem` | `(entry: CalendarEntry) => JSX.Element` | 共享 `toneCalendarItem` | 自定义日历条目内容；Tone 格与状态类保留 |
| `previousAccessibilityLabel` / `nextAccessibilityLabel` | `string \| null` | `"Previous month"` / `"Next month"` | 日历翻页箭头读屏名 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 弹层呈现方式（桌面 popup / 触屏 sheet） |
| `placement` / `align` / `offset` / `margin` | base 类型 | `"bottom"` / `"start"` / `4` / `8` | 弹层定位与边距 |
| `header` / `footer` | `JSX.Element` | — | 弹层上方/下方插槽（标题、Cancel/Apply 等） |
| `trigger` | `JSX.Element` | 内置触发框 | 完全替换触发元素（不再应用 Tone 触发框外观；标签/错误框保留） |
| `clearButton` | `JSX.Element` | `x` 图标 | 自定义清除按钮内容 |
| `clearButtonAccessibilityLabel` | `string \| null` | `"Clear date"` | 清除按钮读屏名 |
| `timeLabel` | `JSX.Element` | muted `"Time"` 文本 | 时间行左侧标签 |
| `timeAccessibilityLabel` | `string \| null` | `"Time"` | 时间字段读屏名 |
| `renderSegment` | `(segment: TimeFieldSegmentEntry) => JSX.Element` | 内置文本绘制 | 自定义时间片段内容（状态样式仍生效） |
| `accessibilityLabel` | `string \| null` | `label`，再回退 `"Date"` / `"Date range"` / `"Date and time"` | 触发框读屏名 |
| `onChange` | `(event: { value: DatePickerValue }) => void` | — | 值改变（选日、范围完成、预设、时间编辑、清除） |
| `onChangeStart` | `(event: { value: DatePickerValue }) => void` | — | `range` 首按开始（`[start, null]`）；受控时请把值设回以保持半选状态 |
| `onOpenChange` | `(event: { open: boolean; reason: OpenChangeReason }) => void` | — | 打开/关闭请求及原因（`triggerPress` / `select` 等）；受控时随 `open` 更新 |
| `onOpen` / `onClose` | `() => void` | — | 弹层显示/消失后 |
| `onCancel` | `() => void` | — | 无选择关闭尝试（Escape/外部/遮罩） |
| `testID` | `string` | — | 根包装 id；默认触发 `${testID}-trigger`、值 `${testID}-value`、标签 `${testID}-label`、清除 `${testID}-clear`、错误 `${testID}-error`、描述 `${testID}-description`、时间片段 `${testID}-segment-${segment}` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 外层标签/字段/帮助包装样式 |
| `style` / `triggerStyle` | `Live<ViewStyle \| undefined>` | — | 合并到默认触发框样式（`style` 最后生效） |
| `popupStyle` | `Live<ViewStyle \| undefined>` | — | 合并到弹层纸面样式 |
| `calendarStyle` | `Live<ViewStyle \| undefined>` | — | 合并到嵌入日历包装样式（覆盖宽度等） |
| `class` | `string` | — | 追加到默认触发框的类 |

## 状态与 Token（实测）

| 项 | 规则 / 浅色 / 深色 |
|---|---|
| 触发框 | `tone-bg-input` `#ffffffff` / `#121213ff`；1px `tone-border-control` `#8c8c91ff` / `#6d6d73ff`；圆角 10pt；`inputTrough` 内阴影；高度 32/36/42pt |
| 打开触发框 | 边框 `tone-control-accent`（浅色实测 `#09090bff`，随强调色变化）+ 3pt 焦点光环 `#09090b29`（与 trough 共 2 层阴影） |
| 无效触发框 | 边框 `tone-danger` `#ce2d32ff` / `#cb3c41ff`；3pt 危险光环 `tone-danger/18`（浅色 `#ce2d322e`、深色 `#cb3c413d`）+ trough（2 层） |
| 禁用 | 触发框 `opacity: 0.5`（`effectiveOpacity` 0.5），读屏 disabled，按压抛 `ERR_NSH_TEST_DISABLED` |
| 文字 | 值 `tone-ink` `#09090bff` / `#fafafaff`；占位 `tone-ink-faint` `#64646bff` / `#94949bff`；标签 13pt/500 ink；描述 12pt/400 `#505056ff`；错误 12pt/400 `#bf2328ff` |
| 弹层 | `tone-bg-popover`、1px `tone-border`、10pt 圆角、12pt 内边距、`shadowPopover`；内容行居中排列（预设 148pt + 间距 12pt + 日历 278pt） |
| 预设 | 按钮 148×48pt（含两行：label 13pt/500、description 12pt/400）；描述色 `#505056ff` / `#b4b4baff`；hover `tone-bg-hover`、active `tone-bg-active`、focus 2pt accent 轮廓、disabled 45% |
| 日历格 | 38×36pt、gap 2pt、圆角 10pt；选中/范围首尾 `tone-primary`（`#09090bff` / `#fafafaff`），文字 `#ffffffff` / `#0a0a0bff`；范围中段 `#09090b0f` / `#ffffff1a` 无圆角；外溢日 `#64646bff` / `#94949bff`；星期 12pt/500 `#505056ff` / `#b4b4baff` |
| 时间行 | 日历下方 4pt，宽 278pt；标签 12pt/500 muted；时间井 30pt 高、1px `tone-border-control`、`tone-bg-input`、8pt 圆角、`inputTrough`；片段 13pt/500 tabular，最小 20×22pt；选中聚焦片段 `tone-primary` 底 + `tone-ink-on-primary` 字（浅色白字 `#ffffffff`、深色 `#0a0a0bff`） |
| 清除按钮 | 22×22pt 圆形，右侧 8pt、垂直居中；内 `x` 图标 14pt `tone-ink-faint`；hover `tone-bg-hover`、active `tone-bg-active`、disabled 45% |

## 无障碍与键盘

- 触发框是 `combobox`：名称取 `accessibilityLabel ?? label ?? 模式默认`，值由基座按
  `dateFormat` 格式化（默认 `2026/10/15`，时间精度附时间，如
  `2026/10/15 03:30:45 PM`），并暴露 `expanded`；`disabled` 报告 disabled。
  自定义 `trigger` 时基座仍把 combobox 角色、值、开关与按键绑定到该元素。
- 清除按钮是 `button`，默认名称 `"Clear date"`；预设是标签命名的按钮，描述作为
  `accessibilityDescription`；日历日期为 ISO 命名的按钮并暴露 selected/disabled；
  时间字段是名为 `timeAccessibilityLabel`（默认 `"Time"`）的文本字段，读屏读取
  显示的时间；错误行为 `role="alert"`（未通过 `accessibilityDescribedBy` 绑定到
  触发框，与 OTP 相同）。
- **键盘（基座）**：触发框聚焦时 Return 打开/关闭，Delete/Backspace 在弹层关闭时
  清空值；Escape/返回关闭弹层。弹层内日历方向键移动、Home/End、PageUp/Down、
  Shift+PageUp/Down 翻年、Enter/Space 选择；时间字段左右/Tab 切换片段、
  上下步进、数字输入、a/p 设 AM/PM、Backspace/Delete 重置片段；Tab 顺序为
  `header` 控件 → 日历 → 时间 → `footer` 控件。日期+时间模式下桌面选日保持
  弹层打开（编辑时间），再次按选中日或点击 Apply 关闭。
- **受控打开**：`open` 受控时，选择日期/预设会先触发 `onChange` 再以
  `reason:"select"` 请求关闭；应用不跟随该请求即可保持弹层（挂起值）并用
  `footer` 的 Apply 提交、关闭（`dp-open` 测试中 `opens` 记录
  `open:triggerPress|close:select`，Apply 关闭后保留所选值）。

## 审计与验证

- 组件测试：`tests/components/date-picker.test.tsx` 5/5（入口
  `tests/components/entries/date-picker.tsx`）：
  - 触发框/字段（浅色 1340×1000）：文本覆盖标签、必填 `*`、描述、错误、
    占位、时间/日期时间/范围默认可见格式与自定义 `formatValue`（`"自定义日期"`）；
    触发框尺寸 300×36 / 240×32 / 260×42 / 280×36；标签在框上方、描述在下方；
    `#ffffffff` 底 / `#8c8c91ff` 边 / 10pt 圆角 / 1 层 trough；值文字
    14pt/400 `#09090bff`（sm 13 / lg 15）；占位 `#64646bff`；标签 13/500、
    描述 12pt/400 `#505056ff`；清除按钮 22×22 位于框内且内图标 14pt；
    读屏 combobox 名称/值/禁用与 `Date` 回退名、`Clear locked` disabled；
    `error` 行 role alert 与 `#bf2328ff` 文本，invalid 触发框
    `#ce2d32ff` 边 + 2 层阴影 `#ce2d322e`；禁用触发框 opacity 0.5 且按压报
    `ERR_NSH_TEST_DISABLED`。
  - 打开/选择/清除/非受控/自定义（浅色 linux）：点 Due date 打开（expanded，
    触发框边变 `#09090bff`、2 层阴影含 spread 3 光环）；日历格 38×36 位于触发框
    下方；选中 15 日主色 + 10pt 圆角 + 白字 13pt/500/行高 18；星期 12pt/500
    `#505056ff`；外溢日 `#64646bff`；Next month 翻到 11 月，选 11-05 后触发框
    文本 `Nov 5, 2026`、`single:"2026-11-05"`、`changes=basic:"2026-11-05"`、
    关闭且读屏值 `2026/11/05`；重新打开停在 11 月并保持选中，Escape 关闭不改值；
    Clear due date 清空回 `Pick a date`、`single:null`、`changes` 追加
    `basic:null`、清除按钮消失，再开回默认 2026-10；非受控选 20 日后触发器变
    `Oct 20, 2026`、重开选中；Custom 弹层显示 `十月 2026` 与中文星期，选日后
    `formatValue` 显示 `on 2026-10-20`、`dateFormat="%Y-%m-%d"` 读屏值
    `2026-10-20`。
  - 范围/预设：预设按钮 148×48 位于日历左侧，accessible description
    `Oct 5 – 11`，标签 13/500 `#09090bff`、描述 12/400 `#505056ff`；初始范围
    6–14 首尾主色圆角 10、中段 8 日 `#09090b0f` 无圆角墨字且读屏 selected=true；
    按 20 日开始（popup 保持打开，`starts=range:["2026-10-20",null]`，`changes`
    不变，旧范围清除），悬停 23 日预览 21/23 日 `#09090b0a`（21 无圆角、23 圆角
    10），按 23 日完成并关闭（`range:["2026-10-20","2026-10-23"]`，触发框
    `Oct 20, 2026 – Oct 23, 2026`）；重开点 This week 预设设值并关闭，触发框
    `Oct 5, 2026 – Oct 11, 2026`；Clear trip 清空为 `range:[null,null]` 并显示
    `Pick a date range`。
  - 时间/受控打开：Reminder 分钟精度弹层显示 Time / 09 / : / 30，小时片段
    13pt/500 `#09090bff`、Time 标签 12/500 `#505056ff`、小时在 Time 右侧且位于
    日历下方；按小时片段后变白字 `#ffffffff`，Up 后状态 `time:"2026-10-15T10:30"`、
    触发框 `Oct 15, 2026 10:30`、读屏 `2026/10/15 10:30`、弹层保持打开；分钟
    Up → `10:31`；选 20 日 → `time:"2026-10-20T10:31"`，再按选中日关闭且不再报
    onChange；H12 秒精度片段为 03/30/45/PM、读屏 `2026/10/15 03:30:45 PM`，连按
    两次 PM 片段切为 AM → `time12:"2026-10-15T03:30:45"`、触发框
    `Oct 15, 2026 03:30:45`、读屏 `... AM`；受控打开 `Applied` 打开记录
    `open:triggerPress`，选 20 日后记录 `close:select` 但保持 expanded、触发框
    `Oct 20, 2026`，Apply 关闭（`opens` 保持两事件），关闭状态 Clear applied 清空
    为 `applied:null`/`open:null`。
  - 深色实时切换：触发框 `#121213ff` 底 / `#6d6d73ff` 边 / trough；值
    `#fafafaff`、占位 `#94949bff`；invalid 边 `#cb3c41ff`、危险光环
    `#cb3c413d`；禁用 0.5；日历选中底 `#fafafaff`/字 `#0a0a0bff`，普通日与预设
    标签 `#fafafaff`、星期/预设描述/Time 标签 `#b4b4baff`，范围中段 `#ffffff1a`，
    时间片段 `#fafafaff`。
- 守卫：look-guard 3/3（`looks/date-picker.ts` 仅 token/主题色/token 类，无字面量）；
  `node scripts/tone.mjs audit` 155 文件 0 违规；`tests/look-guard.test.ts` 通过。
- 截图：`docs/screenshots/date-picker/{light,dark}.png`（760×470；Schedule 范围
  2026-10-06～14 打开预设+日历弹层 464×296，触发框可清除；右侧 Reminder 时间
  精度字段、Deadline 错误态、Small/Large 尺寸字段）。
- 演示：`gallery/src/demos/date-picker.tsx` 位于 Fields 卡片（Calendar 与 Select
  之间，hint 以 `DatePicker` 开头）：并排 Due date（受控单日，可清除）与 Trip
  （受控范围，`formatValue` 压缩为 `Oct 6 – Oct 14`，`onChangeStart` 同步半选），
  下方状态行；gallery 测试断言初始状态、打开选 20 日更新 Due、清除回
  `Due none`、Trip 打开选 20→23 更新 `Trip 2026-10-20 → 2026-10-23`（并经过
  半选 `… → …`）。gallery headless 高度 4960→5060，web 截图 1100×4640→4740，
  gallery light/dark 已重拍并复查 Fields 卡片与页脚无裁切。
