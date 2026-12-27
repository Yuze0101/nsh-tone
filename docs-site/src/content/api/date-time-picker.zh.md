---
title: Date Time Picker 日期时间选择器
description: "ToneDateTimePicker — Tone UI 的日期时间组合选择器，基于 NSH `View`、`Text`、`Scroll`、`ToneCalendar`、`TonePopover`、`ToneSheet`、`ToneButton` 与 `ToneIcon`（B 类组合件，目录名 \"Date Time Picker\" 日期时间选择器）：内凹字段触发器（日历图标、等宽 `YYYY-MM-DD HH:mm[:ss]` 值或占位符、可选清除按钮、旋转箭头）打开桌面弹层——嵌入式 262pt 日历旁接 1pt `tone-border-subtle` 竖分隔线与 186pt / 214pt 时间面板，面板内含预设胶囊、等宽 `role=listbox` 滚轮列（时、分、可选秒、可选上午 / 下午；28pt 指针 / 44pt 触控行）以及带格式化时间读数、`此刻` 强调文字动作与主色 `确定` 的页脚——或在 768pt 以下（或 `forceMobileSheet` 且 `mobileSheet` 开启时）打开底部 `ToneSheet`：双胶囊「日期 / 时间」标签栏、触控日历与触控时间面板，页脚为 `设为此刻` / `完成`；值、打开状态可受控或非受控，支持分钟 / 秒钟步进、`minTime` / `maxTime` 夹紧、`minDate` / `maxDate` / `isDateDisabled`、12 小时制、秒、中英文案与 ToneField / ToneForm 集成。"
order: 163
group: form
---

# Date Time Picker 日期时间选择器

`ToneDateTimePicker` 是 Tone 的**日期时间组合选择器**（目录名 "Date Time Picker" 日期时间选择器，导出 `ToneDateTimePicker`，registry 条目类型 `pattern`，源模块 `patterns.tsx`）：内凹字段触发器在桌面打开含嵌入式日历与等宽滚轮时间面板的弹层，在窄窗口打开带「日期 / 时间」双标签的底部面板。在 NSH 上，`looks/date-time-picker.ts` 提供常量、值与时间解析 / 格式化、范围夹紧、预设归一、禁用日期、列选项构建、文案解析与 `dateTimePickerLook`；`ui/date-time-picker.tsx` 用 `View`、`Text`、`Scroll`、`ToneCalendar`、`TonePopover`、`ToneSheet`、`ToneButton`、`ToneIcon` 与 signal 组合实现。

`looks/date-time-picker.ts` 导出类型、辅助函数与 `dateTimePickerLook`；`ui/date-time-picker.tsx` 渲染组件并重新导出这些内容。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 根（`testID`） | `View`（`flexDirection: "column"`，4pt 间距，`minWidth: 0`；`wrapperStyle` 最后合并）：可选可见 `-label`（13pt/500 ink，必填追加 ` *`；在 `ToneField` 内隐藏）、触发器，然后 `-error` 警示行（12pt `circle-alert` `tone-danger-ink`、13pt/500 danger ink、6pt 间距）或 `-description` 说明行（12pt muted；在 `ToneField` 内隐藏） |
| 触发器（`-trigger`） | 内凹字段（`role="combobox"`，可聚焦）：高度 sm 32 / md 36 / lg 42，行，8pt 间距，`paddingStart` 12（sm）/ 14，`paddingEnd` 10（sm）/ 12，`radii.md` 连续圆角，1pt 边（`tone-border-control`；打开时 `tone-control-accent` + `inputFocusRing`；无效时 `tone-danger` + `dangerFocusRing`），`tone-bg-input` 填充，`inputTrough` 阴影，禁用 0.5 透明度；`hoverStyle` `tone-border-hover`；`focusVisibleStyle` 强调 / 危险环；`accessibilityState` `{ expanded, disabled, invalid, hasPopup }`，`accessibilityValue.text` 为显示文案；ArrowDown / ArrowUp 打开 |
| 触发器内容 | 前导行：14pt `calendar` 图标（`tone-ink-muted`，禁用时 `tone-ink-disabled`）+ `-value`（等宽，随尺寸 13 / 14 / 15pt，500 字重，单行省略；已选日期时为 `tone-ink`，否则 `tone-ink-faint`）。尾随行（2pt 间距）：可选清除 `-clear`（指针 20×20pt / 面板 28×28pt，`radii.sm`，11pt `x` 为 `tone-ink-faint`，悬停转 ink 且 `tone-bg-hover` 底色；读屏名 `清除日期时间` / `Clear date and time`；`clearable` 且已设日期且未禁用时显示）与 `-chevron`（13pt `chevron-down` muted，打开时 160ms 旋转 180°） |
| 桌面弹层（`-popover`） | `TonePopover`（对齐 `start`，6pt 偏移，8pt 边距）使用弹层纸面：`tone-bg-popover` 填充，1pt `tone-border`，`radii.md` 连续圆角，`shadowPopover`，12pt 内边距与间距。主体 `-desktop`：行，12pt 间距，顶端对齐 |
| 日历列（`-calendar`） | 嵌入式 `ToneCalendar`（`variant="plain"`，262pt 宽，无边框，36pt 日期行 / 38pt 列 / 2pt 间距，今日圆点，本地化星期与月份，`firstDayOfWeek` 由 `weekStartsOn` 或区域默认决定，禁用匹配器由 `minDate` / `maxDate` / `isDateDisabled` 构成且边界包含） |
| 分隔线（`-divider`） | 1pt 宽，`alignSelf: "stretch"`，`tone-border-subtle` 填充 |
| 时间面板（`-time-pane`） | 186pt 宽，含 `showSeconds` 或 `use12Hour` 时 214pt |
| 时间面板体（`-time-panel`） | 纵列，10pt 间距：可选 `-presets` 行（换行，4pt 间距）中的 `-preset-<digits>` 胶囊（`role="button"`，`accessibilityState.pressed`；1pt 边；选中 `tone-border-strong` + `tone-bg-selected` 填充 + 13pt/600 ink；空闲 `tone-border` + `tone-bg-surface` + 13pt/500 `tone-ink-secondary`；悬停 `tone-border-hover`；禁用 0.45 透明度；触控 `minHeight: 40`、12×8pt 内边距；默认预设 `09:00`、`12:00`、`14:00`、`18:00`）、`-wheels` 滚轮盒（行，1pt `tone-border`，`radii.md` 连续圆角，`tone-bg-surface` 填充，裁剪；各 `-col-<kind>` 列等宽，首列之后的列带 1pt `tone-border` 起始分隔线）以及 `-time-footer`（行，两端对齐，8pt 间距，1pt `tone-border-subtle` 顶线，8pt 上内边距） |
| 滚轮列（`-col-<kind>`） | 表头（13pt/500 muted，居中，1pt `tone-border-subtle` 底线，4×4pt 内边距）：`Hr` / `Min` / `Sec` / `AM/PM`（`时` / `分` / `秒` / `时段`）。`Scroll`（`role="listbox"`，`scrollbar={false}`，`bounces={false}`，4pt 内边距，2pt 行间距，`maxHeight` 指针 192pt / 触控 220pt）内为 `role="option"` 行 `-col-<kind>-opt-<value>`（占满宽，指针 28pt / 触控 44pt，`radii.sm`，1pt 边：选中 `tone-border-subtle` + `tone-bg-selected` 填充 + 600 ink；空闲透明边 + 500 `tone-ink-secondary`；悬停 `tone-bg-hover`；禁用 0.45 透明度；指针 13pt / 触控 15pt 等宽；`accessibilityState` `{ selected, disabled }`） |
| 桌面页脚 | `-display`（等宽 13pt/500 muted，省略）+ `此刻` `-now` 强调文字动作（13pt/500 `tone-accent-ink`，8×4pt 内边距，`radii.sm`，悬停 `tone-accent-soft`，禁用 0.45；`showNowButton={false}` 时隐藏）与主色 sm `确定` `-done`（`确定` / `Done`） |
| 移动端面板（`-sheet`） | `ToneSheet`（`side="bottom"`，标题为 `mobileTitle` 或占位符，关闭按钮，`-sheet-content` / `-sheet-title` / `-sheet-close` / `-sheet-footer`）：主体 `-sheet-body`（12pt 间距）含 `-tablist`（`role="tablist"`，读屏名 `切换日期或时间` / `Switch date or time`；行，4pt 间距，2pt 纵向内边距）、两个 44pt 胶囊标签 `-tab-date` / `-tab-time`（`role="tab"`，`accessibilityState.selected`，当前标签可聚焦，`radii.pill`，激活时的 `-tab-<kind>-pill` 纸面胶囊层：`surface` / 深色 `elevated` 填充，1pt `tone-border` / 深色 `tone-border-strong` 边，`shadowXs`）、内容行 6pt 间距含 13pt 图标与等宽 13pt 文案（激活 600 ink / 空闲 500 secondary；日期标签显示 ISO 日期或 `日期` / `Date`；时间标签显示 12 / 24 小时显示文案） |
| 面板内页 | `-panel-date`（`role="tabpanel"`）：触控 `ToneCalendar`（`variant="plain"`，居中，最大 320pt；选日会发出值并切到时间标签）。`-panel-time`：同一时间面板的触控尺寸（滚轮行 44pt、预设胶囊 40pt、列表上限 220pt） |
| 面板页脚（`-sheet-footer-row`） | 行，两端对齐，8pt 间距：幽灵 md `设为此刻` `-sheet-now`（今日超出 `minDate` / `maxDate` / `isDateDisabled` 时禁用；`showNowButton={false}` 时隐藏并留空白占位）与主色 md `完成` `-sheet-done`（关闭面板） |

## 逻辑与行为

- **常量**：`DEFAULT_TIME_PICKER_PRESETS`（`["09:00", "12:00", "14:00", "18:00"]`）、`DATE_TIME_PICKER_MOBILE_BREAKPOINT = 768`、`DATE_TIME_PICKER_CALENDAR_WIDTH = 262`、`DATE_TIME_PICKER_TIME_WIDTH = 186`、`DATE_TIME_PICKER_TIME_WIDE_WIDTH = 214`、`DATE_TIME_PICKER_DEFAULT_TIME = { hour: 9, minute: 0, second: 0 }`、`DATE_TIME_PICKER_OPTION_HEIGHT = 28`、`DATE_TIME_PICKER_TOUCH_OPTION_HEIGHT = 44`、`DATE_TIME_PICKER_LIST_MAX_HEIGHT = 192`、`DATE_TIME_PICKER_TOUCH_LIST_MAX_HEIGHT = 220`、`DATE_TIME_PICKER_MAX_STEP = 30`、`DATE_TIME_PICKER_CLEAR_SIZE = 20`、`DATE_TIME_PICKER_TOUCH_CLEAR_SIZE = 28`。
- **值模型**：`parseDateTimePickerValue(raw)` 解析 `YYYY-MM-DD[T ]HH:MM[:SS]` 为 `{ date, time }`（缺时间为 `null`；非法为 `{ date: "", time: null }`）。缺时间使用 `DATE_TIME_PICKER_DEFAULT_TIME`（09:00:00）。`emitValue(date, parts)` 写出 `${date || today}T${formatTimePickerValue(parts, showSeconds)}`（24 小时 `HH:mm` 或 `HH:mm:ss`），非受控时更新内部值并调用 `onChange`。清除按钮发出 `""` 且不打开浮层。`parseTimePickerValue` 接受 `H:MM` 或 `HH:MM[:SS]`（24 小时制；越界为 `null`）；`formatTimePickerDisplay(parts, showSeconds, use12Hour, isZh)` 输出 `14:30`、`02:30 PM` 或 `下午 02:30`。
- **步进与范围**：`minuteStep` / `secondStep` 夹紧到 1..30；`buildTimePickerRange(60, step)` 列出分钟 / 秒选项。`getNowTimePickerParts(minuteStep, secondStep, now)` 把本地当前时间向下取整到步进。`isTimePartsOutOfRange(candidate, minParts, maxParts)` 按自午夜秒数比较；`clampPartsToRange(candidate, minParts, maxParts, minuteStep, secondStep, showSeconds)` 夹到 `minTime` 之上（分钟按步进向上取整、进位小时，时分相同时秒也进位）或 `maxTime` 之下（分钟按步进向下取整、时分相同时秒向下取整）。整小时落在范围外的时选项禁用；在当前时分下会越界的分 / 秒选项禁用；12 小时制下 `minTime` 晚于 11:59:59 时禁用上午、`maxTime` 早于 12:00 时禁用下午。范围外的预设胶囊禁用；当前步进时间越界时禁用 `此刻`；今日日期不允许时禁用 `设为此刻`。
- **12 小时制**：`use12Hour` 让时列按 `12, 01 … 11` 排列并按当前时段映射到 24 小时值（`12 PM → 12`、`12 AM → 0`、`01 PM → 13`、`01 AM → 01`）；改选时或时段后按范围夹紧；时段列取值 `0`（上午）/ `1`（下午）映射 `hour % 12 (+ 12)`。
- **预设**：`normalizeTimePickerPresets(presets, showSeconds)` 接受字符串或 `{ label, value }`（默认上述四项；非法值丢弃；空数组隐藏该行）；保留原 label，值归一为 `HH:MM[:SS]`。当前规范时间等于预设值的胶囊处于激活态；按下发出该预设时间（经夹紧）。
- **滚轮键盘**：每列 `role="option"` 行以选中且可用的选项（否则首个可用项）作为 Tab 停靠。ArrowDown / ArrowUp 在可用选项间循环移动，Home / End 首 / 末，PageDown / PageUp 前后 5 格（夹紧）；移动即选中并调用 `focus()`。触发器上的方向键打开浮层。
- **日期选择**：嵌入式 `ToneCalendar` 以当前 ISO 日期为值；选日发出 `${iso}T${当前时间}`（保持当前或默认 09:00 时间）且桌面弹层保持打开；面板中则切到时间标签。`isDateTimeDisabled(iso, { minDate, maxDate, isDateDisabled })` 实现包含边界的上下限与谓词；`minDate` / `maxDate` 按 ISO 字符串比较。禁用日期或选项的按下会被拒绝。
- **移动标签**：面板打开时回到日期标签（`requestOpen(true)` 重置）。`role="tab"` 标签仅激活时聚焦（`focusable={active}`），按下会聚焦；ArrowLeft / ArrowRight 切换两个标签，Home 选日期，End 选时间（并聚焦目标标签）。面板 `设为此刻` 发出 `${todayIso}T${步进当前时间}`；`完成` 关闭面板；Escape / 背景点击经 `ToneSheet` 关闭。
- **区域文案**：`resolveDateTimeLabels(locale, placeholder, mobileTitle)` 给出全部中英文案（placeholder / sheetTitle / 标签栏 / 标签 / 清除 / `此刻` / `设为此刻` / `完成` / `确定` / 列头 / 上午下午 / 上 / 下月）。`resolveDateTimeFirstDay(weekStartsOn, locale)` 中文默认周一、其余周日；`resolveDateTimeWeekdays` / `resolveDateTimeMonths` 本地化日历表头与月份名（`12 月` / `December`）。`locale` 回退 NSH `locale()`。
- **呈现方式**：`shouldUseDateTimeSheet({ forceMobileSheet, mobileSheet, windowWidth })` 在 `forceMobileSheet` 为真时用面板，否则在 `mobileSheet !== false` 且窗口低于 768pt（`windowSize().width`，响应式）时用面板。`mobileSheet={false}` 单独使用任何宽度都走弹层；`forceMobileSheet` 优先于 `mobileSheet={false}`。
- **受控 / 非受控**：`value` 优先于内部信号；`open` 优先于内部打开状态（初值 `defaultOpen`），`onOpenChange({ open, reason })` 报告触发器、外部点击、Escape / 取消与 `select`（`Done` / `Done` 关闭）；禁用时不打开。触发器 `expanded` 辅助状态跟随有效打开状态。
- **表单集成**：在 `ToneField` / `ToneFieldset` / `ToneForm` 内，触发器继承字段错误（危险边框，description 为错误文案）、description、必填星号、禁用状态与控制 id；值以 `name`（或字段名）注册到最近的 `ToneForm`；显式 `error` / `invalid` 优先，`error={false}` 抑制表单错误，`aria-invalid` 标记无效。
- **NSH 差异**：浮层使用 `TonePopover` / `ToneSheet` 而非 Tone 的玻璃弹层 / 面板；日历使用 `ToneCalendar`（`variant="plain"`，36pt 日期行，显式本地化星期 / 月份）而非 Tone 的 32pt 定制嵌入式日历与仅日历头部；激活标签胶囊是纸面层（`surface` / 深色 `elevated`、细线、`shadowXs`）而非共享元素 `layoutId` 弹簧胶囊；清除按钮内联在箭头之前，而非带缩放淡入的绝对定位覆盖层；触控时间面板同样应用 `minTime` / `maxTime`（Tone 的移动面板遗漏此项）；`open` / `defaultOpen` / `onOpenChange`、`label`、`description`、`invalid`、`id`、`class` / `className`、`testID`、`style`、`wrapperStyle`、`accessibilityLabel`、`accessibilityHint` 与 `aria-*` 为 NSH 扩展；值以 `YYYY-MM-DDTHH:mm[:ss]` 字符串发出（无 `Date` 对象）；不含触感与音效。

## 无障碍

- 触发器为 `role="combobox"`，名称来自 `accessibilityLabel` / `aria-label` / `label`，带 `accessibilityState { expanded, disabled, invalid, hasPopup }`、`accessibilityValue.text`（显示文案）与 `accessibilityDescription`（错误或说明）；未禁用时可聚焦。
- 每个滚轮列是以表头命名的 `role="listbox"`（`Hr` / `Min` / `Sec` / `AM/PM` 或中文）内含 `role="option"` 行，带 `accessibilityState { selected, disabled }`、选项文本标签（`00` …）、漫游焦点（每列一个 Tab 停靠）与方向键 / Home / End / Page Up / Page Down 处理。
- 预设与 `此刻` 为 `role="button"`，预设带 `accessibilityState.pressed` 与本地化标签；`Done` 与面板动作是带可见文案的 `ToneButton`。清除按钮为 `role="button"`，读屏名 `清除日期时间` / `Clear date and time`。
- 面板标签栏为 `role="tablist"`，读屏名 `切换日期或时间` / `Switch date or time`，含 `role="tab"` 项与 `accessibilityState.selected`；面板为 `role="tabpanel"`。日历保留 `ToneCalendar` 的网格语义（ISO 日期标签、选中 / 禁用 / 今日状态、漫游焦点方向键与月 / 年视图）及本地化月份箭头。
- 内联错误行为 `role="alert"`，使用 danger ink 与警示图标。

## API — `ToneDateTimePicker`

| 属性 | 类型 | 说明 |
|---|---|---|
| `value` | `string` | 受控 `YYYY-MM-DDTHH:mm`（`showSeconds` 时含 `:ss`） |
| `defaultValue` | `string = ""` | 非受控初值 |
| `onChange` | `(dateTime: string) => void` | 选日、滚轮选项、预设、此刻或清除（`""`） |
| `minDate` / `maxDate` | `string` | 包含边界的 ISO 日期上下限 |
| `isDateDisabled` | `(isoDate: string) => boolean` | 额外禁用日期谓词 |
| `weekStartsOn` | `0 \| 1` | 每周首日；默认中文 1、其余 0 |
| `showSeconds` | `boolean = false` | 增加秒列与 `:ss` |
| `minuteStep` / `secondStep` | `number = 1` | 列步进，夹紧 1..30 |
| `use12Hour` | `boolean = false` | 12 小时时列、`AM / PM` 时段列与 12 小时显示 |
| `minTime` / `maxTime` | `string` | 包含边界的时间上下限（`HH:mm[:ss]`），用于选项禁用与夹紧 |
| `presets` | `ReadonlyArray<ToneDateTimePreset \| string>` | 替换默认四项；`[]` 隐藏预设行 |
| `showNowButton` | `boolean = true` | 显示 `此刻`（桌面）/ `设为此刻`（面板） |
| `clearable` | `boolean = false` | 已设日期时显示清除按钮 |
| `size` | `"sm" \| "md" \| "lg" = "md"` | 触发器高度 32 / 36 / 42 与取值文案 13 / 14 / 15pt |
| `placeholder` | `string` | 默认 `选择日期与时间` / `Select date & time` |
| `mobileSheet` | `boolean = true` | 768pt 以下使用底部面板 |
| `mobileTitle` | `string` | 面板标题（默认占位符） |
| `forceMobileSheet` | `boolean = false` | 始终使用底部面板 |
| `locale` | `string` | 文案区域（`zh*` 中文，其余英文）；回退 NSH `locale()` |
| `id` | `string` | 触发器的 `nativeID` |
| `name` | `string` | 表单字段名（值注册 / 错误查找） |
| `disabled` | `boolean = false` | 禁用触发器（也可由 ToneField / ToneFieldset 继承） |
| `required` | `boolean` | 可见 `label` / ToneField 时显示必填星号 |
| `error` | `string \| boolean \| null` | 错误文案或无效标记；`false` 抑制继承的表单错误 |
| `invalid` | `boolean` | 独立于 `error` 标记无效 |
| `label` | `string` | 字段上方可见标签（ToneField 内隐藏） |
| `description` | `string` | 字段下方说明（ToneField 内隐藏） |
| `open` / `defaultOpen` / `onOpenChange` | `boolean \| null` / `boolean` / `({ open, reason? }) => void` | 受控 / 初始浮层可见性与变化事件（NSH 扩展） |
| `aria-invalid` / `aria-describedby` / `aria-labelledby` / `aria-required` | ARIA 兼容 | `aria-invalid` 标记无效 |
| `accessibilityLabel` / `aria-label` / `accessibilityHint` | `string \| null` | 触发器读屏名 / 提示 |
| `class` / `className` | `string` | 根 / 触发器额外类名 |
| `testID` | `string` | 前缀；后缀见下 |
| `style` / `wrapperStyle` | `Live<ViewStyle>` | 额外触发器样式 / 根包装样式 |

### testID 后缀

- 触发器：`-trigger`、`-value`、`-clear`、`-chevron`、`-label`、`-error`、`-description`；
- 桌面：`-popover`（TonePopover 卡片）、`-desktop`、`-calendar`、`-divider`、`-time-pane`、`-time-panel`、`-presets`、`-preset-<digits>`、`-wheels`、`-col-<hour|minute|second|period>`（listbox）、`-col-<kind>-opt-<value>`、`-time-footer`、`-display`、`-now`、`-done`；
- 面板：`-sheet`、`-sheet-content`、`-sheet-title`、`-sheet-close`、`-sheet-footer`、`-sheet-body`、`-tablist`、`-tab-date` / `-tab-date-pill`、`-tab-time` / `-tab-time-pill`、`-panel-date`、`-panel-time`、`-sheet-calendar`、`-sheet-footer-row`、`-sheet-now`、`-sheet-done`。

## Look 导出与纯函数

`packages/tone/src/looks/date-time-picker.ts`：

- 类型：`ToneDateTimePickerSize`、`ToneDateTimePreset`、`TimePickerParts`、`ParsedDateTimePickerValue`、`TimePickerWheelOption`、`ToneDateTimePickerLabels`、`DateTimePickerLookOptions`、`DateTimePickerLook`。
- 常量：`DEFAULT_TIME_PICKER_PRESETS`、`DATE_TIME_PICKER_*`（见上）。
- 函数：`parseTimePickerValue`、`formatTimePickerValue`、`formatTimePickerDisplay`、`timePickerToSeconds`、`getNowTimePickerParts`、`getTodayDateIso`、`parseDateTimePickerValue`、`buildTimePickerRange`、`normalizeTimePickerPresets`、`isTimePartsOutOfRange`、`clampPartsToRange`、`isDateTimeDisabled`、`shouldUseDateTimeSheet`、`resolveDateTimeFirstDay`、`resolveDateTimeWeekdays`、`resolveDateTimeMonths`、`resolveDateTimeLabels`、`buildDateTimeColumnOptions`、`resolveWheelOptionKeyTarget`、`dateTimePickerLook(options)`。
- Look 成员：响应式 `labels`、`sheet`、`triggerHeight`、`rootStyle`、触发器（`triggerStyle`、`triggerHoverStyle`、`triggerFocusVisibleStyle`、`triggerLeadingStyle`、`triggerIconTint`、`valueTextStyle(placeholder)`、`triggerTrailingStyle`）、清除（`clearButtonStyle`、`clearButtonClass`、`clearHoverStyle`、`clearFocusVisibleStyle`、`clearHitSlop`、`clearIconTint`、`clearIconTintHover`）、`triggerChevronStyle(open)`、`errorRowStyle`、弹层（`popoverStyle`、`desktopRowStyle`、`calendarHostStyle`、`dividerStyle`、`timePaneStyle(wide)`）、时间面板（`panelBodyStyle`、`presetsRowStyle`、`presetChipStyle(active, touch)`、`presetChipTextStyle(active)`、`presetHoverStyle`、`presetFocusStyle`、`presetDisabledStyle`、`wheelBoxStyle`、`wheelColumnStyle(first)`、`columnHeaderStyle`、`wheelListStyle`、`wheelListContentStyle`、`wheelOptionStyle(active, touch)`、`wheelOptionTextStyle(active, touch)`、`wheelOptionHoverStyle`、`wheelOptionFocusStyle`、`wheelOptionDisabledStyle`）、页脚（`footerRowStyle`、`footerDisplayStyle`、`footerActionsStyle`、`nowButtonStyle`、`nowHoverStyle`、`nowFocusStyle`、`nowDisabledStyle`、`nowTextStyle`、`sheetFooterSpacerStyle`）、面板（`sheetFooterStyle`、`sheetBodyStyle`、`tablistStyle`、`tabStyle(active)`、`tabPillStyle`、`tabHoverStyle`、`tabFocusStyle`、`tabContentStyle`、`tabTextStyle(active)`、`tabIconTint(active)`、`tabPanelStyle`、`sheetCalendarHostStyle`）。
- `packages/tone/src/ui/date-time-picker.tsx` 另导出 `ToneDateTimePicker`、`ToneDateTimePickerProps`、别名 `DateTimePicker` / `DateTimePickerProps` 与默认导出，并重新导出以上常量、辅助函数与类型。

## 验证

- 组件测试 `tests/components/date-time-picker.test.tsx`（5 个 NSH 测试）：基础（常量、时间 / 日期时间解析、12 / 24 小时格式化、步进此刻、范围、上 / 下夹紧、预设归一、禁用日期、面板判定、区域默认、中英文案、时 / 分 / 12 小时 / 时段列选项与范围禁用、滚轮键盘目标、桌面与面板 look 样式）；桌面触发器 / 弹层（尺寸、禁用、错误框架、262pt 日历 + 1pt 分隔线 + 186pt 面板几何、预设胶囊、28pt 滚轮列选中 / 空闲 / 悬停、页脚、按小时 / 预设 / 分钟即时更新、`Done` 关闭、清除、此刻）；日历选取 / 受限（选日保留时间与弹层、min / max / 谓词禁用日、越界时 / 分 / 预设禁用与夹紧、12 小时映射、上 / 下午、方向 / Home / End 键盘、秒列与 214pt 面板、受控打开日志）；移动面板（触控 44pt 布局、带激活胶囊的标签栏、选日切到时间标签、触控滚轮 44pt 与预设 40pt、`Done` 关闭、标签键盘 Left / End / Home / Right、设为此刻、关闭 mobileSheet、窄视口回退）；中文文案 / 深色 token / ToneForm（本地化占位符、标签、列、页脚、月份、周一为首日；表单错误解析与清除、值注册并提交；深色触发器、弹层、滚轮盒、选中项、读数、预设、面板胶囊）。
- 截图：`docs/screenshots/date-time-picker/light.png`、`dark.png`（800×600）；整页 gallery `docs/screenshots/gallery/{light,dark}.png`（1100×43250）。
- 演示：`gallery/src/demos/date-time-picker.tsx`（"Scheduled publish 定时发布"：受控 15 分钟选择器、受限的 "Maintenance window 维护窗口"（含日期与时间上下限及禁用日谓词）、强制移动面板、区域与打开切换、状态与最近动作行；前缀 `demo-dtp-`），位于 `gallery/App.tsx` 的画廊卡片；`gallery/App.test.tsx` 中两个聚焦测试（桌面弹层 / 日历 / 滚轮 / 预设 / 受限 / 区域；深色 token 与移动面板标签）。
- 文档：`docs-site/src/content/api/date-time-picker.{zh,en}.md`。
