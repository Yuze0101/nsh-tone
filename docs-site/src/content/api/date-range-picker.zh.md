---
title: Date Range Picker 日期范围选择
description: "ToneDateRangePicker — Tone UI 的两次点击日期范围选择器，基于 NSH `View`、`Text`、`Scroll`、`TonePopover` 与 `ToneSheet`（B 类组合件，目录名 \"Date Range Picker\" 日期范围选择）：次级按钮触发器（日历图标、等宽数值文案、天数 `ToneBadge`）；桌面端 `TonePopover` 内含 128pt 预设栏（近 7/30/90 天、本月至今或自定义预设）与双月 216pt 日历；宽度低于 768pt（或 `forceMobile`）时改用底部 `ToneSheet`（44pt 横向滚动预设、44pt 日期行与完成页脚）；草稿起点 + 悬停/聚焦预览、有序提交、最小/最大/禁用日期、漫游键盘焦点与中英文案。"
order: 160
group: core
---

# Date Range Picker 日期范围选择

`ToneDateRangePicker` 是 Tone 的**日期范围选择器**（目录名 "Date Range Picker" 日期范围选择，导出 `ToneDateRangePicker`，registry 条目类型 `pattern`，源模块 `patterns.tsx`）：触发器按钮显示所选 `from – to` 区间（或占位文案）与含首尾的天数徽章，点击后打开桌面端弹层（预设栏 + 双月日历）或移动端底部面板（横向滚动预设 + 单月日历）。点预设或先后点两天即提交 `{ from, to }` 并关闭；第一次点击建立草稿起点，悬停或聚焦到另一天即预览到该日的区间，第二次点击按先后顺序排序并提交。在 NSH 上，`looks/date-range-picker.ts` 提供常量、纯函数与 `dateRangePickerLook`；`ui/date-range-picker.tsx` 用 `View`、`Text`、`Scroll`、`ToneIcon`、`ToneBadge`、`ToneButton`、`TonePopover`、`ToneSheet` 与 signal 组合实现。

`looks/date-range-picker.ts` 导出类型、辅助函数与 `dateRangePickerLook`；`ui/date-range-picker.tsx` 渲染组件并重新导出这些内容。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 触发器（`-trigger`） | 可按压 `View`（`role="button"`、可聚焦；面板模式下 `accessibilityState.expanded` + `hasPopup`）：高度 `controlHMd − 4`（指针）/ `controlHMd`（触屏，桌面指针为 32 / 36pt），横向内边距 14 / 16pt，横向排列，`justifyContent: "space-between"`，间距 10pt，`radii.sm`（6pt）连续圆角，1pt `tone-border-strong`，`tone-bg-surface` 填充，`shadowXs`；悬停 `tone-bg-hover`，按下 `tone-bg-active` + 0.98 缩放，聚焦 `focusRing()`。前导行：间距 8pt、`minWidth: 0`、`flexShrink: 1`，14pt 绝对线宽 `calendar` 图标着 `tone-ink-muted`；`-value` 等宽 14pt/500 `tone-ink`，单行省略 |
| 天数徽章（`-badge`） | 仅当起止均设置时显示中性 `ToneBadge`（默认 `md`）：由 `dateRangeDaySpan` 得到 `N 天`（zh）/ `Nd`（en）；包裹层 `flexShrink: 0` |
| 弹层（`-popover`） | `TonePopover`（`placement: "bottom"`，`align` 默认 `start`，偏移 6pt，边距 8pt）：纸面 `tone-bg-popover`，1pt `tone-border`，`radii.md`（10pt）连续圆角，`shadowPopover`，内边距为 0 |
| 主体（`-presets` + `-calendar`） | 横向排列，`alignItems: "stretch"` |
| 预设栏（`-presets`） | 宽 128pt（`sm:w-32`），`flexShrink: 0`，纵向排列，间距 4pt，内边距 10pt，1pt `tone-border` 结束分隔线。按钮 `-preset-<id>`：内边距 10×6pt，`radii.sm`，横向居中；激活时 `tone-bg-selected` 填充 + `tone-ink`；空闲透明 + `tone-ink-secondary`，悬停 `tone-bg-hover` + `tone-ink`；文案 13pt/500；`accessibilityState.pressed` |
| 日历容器（`-calendar`） | 内边距 12pt |
| 导航行 | 横向，`space-between`，居中，底部外边距 8pt；桌面箭头 `-prev` / `-next` 24×24pt 居中，`radii.sm`，14pt `chevron-left` / `chevron-right` 着 `tone-ink-muted`（悬停 `tone-ink` + `tone-bg-hover`），名称 `上个月` / `下个月`（`Previous month` / `Next month`）；`-hint` 13pt `tone-ink-muted` |
| 双月行（`-months`） | 横向，`flex-start`，间距 16pt；月份 `-month-0`、`-month-1` 各宽 216pt，间距 8pt；月份标题 13pt/600 `tone-ink` 居中等宽；星期头行 13pt/500 muted，纵向内边距 4pt；周列间距 4pt（`space-y-1`） |
| 日期单元（`-cell-<iso>` + `-day-<iso>`） | `role="cell"`（7 等分列，`flexGrow: 1`、`flexBasis: 0`）；内层可聚焦 `role="button"` 日期，满宽，高 30pt（面板上 44pt），居中，名称 = ISO 日期，今天带 `accessibilityState.current: "date"`，禁用日带 `disabled`；文案 13pt（面板上 14pt），端点 600 / 其余 500，等宽 |
| 日期状态 | 起点/终点：`tone-accent-solid` 填充 + `tone-ink-on-accent` 文案，仅外侧 `radii.sm`（内侧直角）；单日：`tone-accent-solid` + 6pt 圆角；区间内：`tone-accent-soft` 填充 + `tone-accent-ink` 文案，直角；今天：1pt `tone-border-strong` 内嵌描边环（区间内 / 禁用日仍保留，端点不带）；禁用：透明填充，`tone-ink-disabled` 删除线文案（`line-through`），无悬停；普通：透明，6pt 圆角，悬停 `tone-bg-hover` |
| 面板（`-sheet`） | `ToneSheet side="bottom"`，标题 `选择日期区间`（`Select Date Range`），关闭名称 `关闭` / `Close`；`-sheet-body`：纵向，间距 16pt，撑满宽度 |
| 面板预设（面板内 `-presets`） | 横向 `Scroll`（`scrollbar={false}`）内的 `-preset-<id>` 按钮：`minHeight: 44`，内边距 14×8pt，`radii.md` 圆角，1pt 边框；激活 `tone-bg-selected` + `tone-border-strong`，空闲 `tone-bg-subtle` + `tone-border`，悬停 `tone-bg-hover`；文案 14pt/500 |
| 面板导航行 | `space-between` 居中；箭头 44×44pt，`radii.md`，1pt `tone-border`，16pt 图标；提示：草稿中为 `请选择结束日期` / `Select end date`，否则 `点选起止日期` / `Tap start & end dates` |
| 面板月份（`-month-0`） | 单个满宽月份，标题下间距 10pt，日期行 44pt，数字 14pt |
| 面板页脚（`-sheet-footer`） | 横向 `space-between`，间距 12pt，满宽：`-footer-text` 13pt muted 等宽（草稿：`2026-12-01 起，请选择结束日期` / `From 2026-12-01, pick end`；否则 `from – to` 或占位文案）与主色 `sm` `ToneButton` `-done`（`完成` / `Done`），点击关闭 |

## 逻辑与行为

- **常量**：`DATE_RANGE_MOBILE_BREAKPOINT = 768`、`DATE_RANGE_RAIL_WIDTH = 128`、`DATE_RANGE_MONTH_WIDTH = 216`、`DATE_RANGE_MONTH_GAP = 16`、`DATE_RANGE_DAY_HEIGHT = 30`、`DATE_RANGE_MOBILE_DAY_HEIGHT = 44`、`DATE_RANGE_PRESET_PAD_X = 10`、`DATE_RANGE_PRESET_PAD_Y = 6`、`DATE_RANGE_MONTH_LABEL_GAP = 8`、`DATE_RANGE_MOBILE_MONTH_LABEL_GAP = 10`、`DATE_RANGE_WEEK_GAP = 4`、`DATE_RANGE_PRESET_IDS = ["7d", "30d", "90d", "mtd"]`。
- **日期**：`parseDateRangeIso(iso)` 严格解析 `YYYY-MM-DD`（UTC 正午，非法或溢出返回 null）；`formatDateRangeIso(date)` 输出 UTC 字段；`addDateRangeDays(iso, delta)`；`dateRangeDaySpan(from, to)` 为含首尾天数 `max(1, |diff| + 1)`（非法时为 0）；`todayDateRangeIso(now)` 为本地日期；`normalizeDateRange(a, b)` 将端点升序；`dateRangeEquals(a, b)` 比较两端；`shiftDateRangeMonth(year, month, delta)` 与 `shiftDateRangeIsoMonth(iso, delta)`（日期按目标月天数截断）。
- **预设**：`createDateRangePresets(anchorIso, locale)` 生成截至锚点日的 7d / 30d / 90d / 本月至今，文案 `Last 7 days` / `Last 30 days` / `Last 90 days` / `Month to date`（中文：近 7 天 / 近 30 天 / 近 90 天 / 本月至今）；`resolveDateRangePresets(custom, referenceDate, locale, now)` 自定义预设非空时使用之，否则以 `referenceDate`（合法时）或今天为锚点生成内置四项。
- **初始状态**：`resolveInitialDateRange(defaultValue, referenceDate, now)` 返回 `defaultValue`，否则为截至 `referenceDate` 或今天的 7 天区间。初始月份取 `value` / `defaultValue` 的 `from` 所在月，否则 `referenceDate`，否则初始区间起点；`referenceDate` 同时作为“今天”标记（描边环 + `current: "date"`）与预设锚点。
- **禁用日**：`isDateRangeDisabled(iso, { minDate, maxDate, disabledDates })` —— 早于 `minDate`、晚于 `maxDate`、在列表中或被谓词拒绝。禁用日不会成为端点或区间内日期，拒绝按压（测试步骤以 `ERR_NSH_TEST_DISABLED` 失败），无障碍带 `disabled`。
- **两次点击选择**：第一次点可用日设置草稿起点（`hoverIso` 同为此日），提示切换为 `Select end date` / `请选择结束日期`；草稿期间悬停或聚焦另一可用日即预览有序区间（起点取小、终点取大）；第二次点击提交有序区间（`normalizeDateRange`），清空草稿，调用 `onChange(range)`，更新非受控值并关闭。点预设同样提交其区间。关闭浮层（Escape、外部点击、完成、预设、提交、触发器切换）会清空草稿、悬停与预设悬停。
- **面板与弹层**：`shouldUseDateRangeSheet({ forceMobile, mobileSheet, windowWidth })` —— `mobileSheet={false}` 始终保留弹层；`forceMobile` 或 `windowWidth < 768`（默认 `windowSize().width`）使用底部面板。弹层网格显示当前视图月与下个月；面板只显示视图月。
- **月份导航**：`-prev` / `-next` 将视图移动一个月（跨年循环）；区间起点变化（预设、提交）时视图跟随。
- **键盘**：日期聚焦时，`dateRangeKeyTarget(iso, key)` → ArrowLeft/Right ±1 天、ArrowUp/Down ±7 天、Home/End 到本周日/周六、PageUp/PageDown ±1 个月（日期截断）；`resolveDateRangeKeyTarget(iso, key, disabled)` 沿按键方向跳过禁用日（上下按 7 天步进，翻月按 1 个月步进）。PageUp/PageDown 始终将显示的月份翻一个月；其它移动在目标超出显示月份时跟随目标。漫游焦点：只有一个日期是 Tab 停靠点（`stopIso`：聚焦日，否则区间起点，否则首个可用日）；移动时聚焦目标（`ref.focus()` 在布局后重试），草稿期间同步更新预览；Enter/Space 通过 `onPress` 选择。
- **文案**：`resolveDateRangeLabels(locale, placeholder)` → `选择日期区间` / `Select Date Range`、`完成` / `Done`、`关闭` / `Close`、`请选择结束日期` / `Select end date`、`点击起止日期` / `Click start & end dates`、`点选起止日期` / `Tap start & end dates`、`上个月` / `Previous month`、`下个月` / `Next month`、占位 `选择日期区间` / `Pick date range`、草稿状态与 `days(n)`（`N 天` / `Nd`）。`formatDateRangeMonthLabel(year, month, locale)` → `2026年 12月` / `Dec 2026`；`resolveDateRangeWeekdays(locale)` → `日一二三四五六` / `Su..Sa`。`formatDateRangeValue(range, placeholder)` → `from – to` 或占位文案。
- **月份网格**：`buildDateRangeMonth({ year, month, range, draftStart, hoverIso, todayIso, locale, minDate, maxDate, disabledDates })` 返回标题、星期与周日起的周单元（`null` 为补位），含 `disabled`、`isStart`、`isEnd`、`inRange`、`today`；`dateRangeDayRole(cell)` 映射为 `start | end | single | in-range | disabled | today | normal`。
- **受控 / 非受控**：`value` 优先于内部区间（非受控时提交后更新）；`open`（NSH 增补）控制浮层，`onOpenChange(open)` 报告每次请求；`defaultOpen` 首帧展开。
- **NSH 差异**：日历网格以可聚焦 `View` 构建（`role="cell"` 内含 `role="button"` 日期），而非 HTML 按钮与 `data-tone-iso`；浮层使用 `TonePopover` / `ToneSheet` 而非 Radix；移动断点读取 `windowSize().width` 而非 CSS 媒体查询；`open` / `defaultOpen` / `onOpenChange`、`accessibilityLabel`、`locale` 回退到 NSH `locale()`、`class` / `className`、`testID` 与 `style` 为 NSH 增补；未传 `referenceDate` 时“今天”锚点与默认区间在挂载时解析（Tone 在既无 value 又无 reference 时于挂载后水合）；触发器为带 Tone 按钮外观的可按压 `View`，以便在面板模式下带 `expanded`；按下任意日期都会使其成为漫游焦点停靠点（所有平台，而不只是指针桌面聚焦），确保按下后键盘移动可用。

## 无障碍

- 触发器：`role="button"`，有 `accessibilityLabel` 时以其命名，否则以文本（数值或占位 + 徽章）命名；面板模式下 `accessibilityState={{ expanded, hasPopup: true }}`。桌面模式由基础 `Popover` 触发器补充 `expanded` / `hasPopup`。
- 月份组为 `role="group"` 并以月份标题命名；每个月份是 `role="grid"`，含 `role="row"` 行、`role="columnheader"` 星期标签与 `role="cell"` 单元（起点 / 终点 / 区间内单元 `selected`；补位单元对无障碍隐藏）。每个日期是可聚焦 `role="button"`，名称为 `YYYY-MM-DD`，今天带 `current: "date"`，禁用时带 `disabled`；只有漫游停靠点可聚焦。
- 预设为 `role="button"` 切换按钮（`accessibilityState.pressed`）；月份箭头名称 `上个月` / `下个月`（`Previous month` / `Next month`）；面板是以上面标题命名的对话框，含关闭按钮。

## API — `ToneDateRangePicker`

| 属性 | 类型 | 说明 |
|---|---|---|
| `value` | `ToneDateRange` | 受控区间（`{ from, to }` ISO 日期） |
| `defaultValue` | `ToneDateRange` | 非受控初始区间（默认截至 `referenceDate` 或今天的 7 天区间） |
| `onChange` | `(range: ToneDateRange) => void` | 提交新区间（预设或第二次点击日期） |
| `minDate` / `maxDate` | `string` | 可选的含首尾最早 / 最晚 ISO 日期 |
| `disabledDates` | `ReadonlyArray<string> \| ((iso: string) => boolean)` | 显式禁用日期或谓词 |
| `presets` | `ReadonlyArray<ToneDateRangePreset>` | 替换内置四项的自定义预设 |
| `referenceDate` | `string` | 预设、默认区间、“今天”与初始月份的确定性锚点 |
| `locale` | `string` | 文案语言（`zh*` 中文，其余英文）；未设时取 NSH `locale()` |
| `align` | `"start" \| "center" \| "end" = "start"` | 弹层沿触发器底边的对齐方式 |
| `placeholder` | `string` | 未形成完整区间时的触发器文案（默认 `选择日期区间` / `Pick date range`） |
| `mobileSheet` | `boolean = true` | 低于 768pt 时使用底部面板；`false` 保留弹层 |
| `forceMobile` | `boolean = false` | 任意宽度强制使用底部面板 |
| `open` / `defaultOpen` / `onOpenChange` | `boolean` / `boolean` / `(open: boolean) => void` | 受控 / 初始浮层显隐与变化回调（NSH 增补） |
| `accessibilityLabel` | `string` | 触发器读屏名称覆盖（NSH 增补） |
| `class` / `className` | `string` | 触发器额外类名 |
| `testID` | `string` | 前缀；后缀见下 |
| `style` | `ViewStyle` | 最后合并的触发器额外样式 |

### testID 后缀

- `-trigger`，含 `-value` 与 `-badge`（区间已设置时）；
- 桌面弹层：`-popover`、`-presets` 预设栏（`-preset-<id>`：`7d`、`30d`、`90d`、`mtd` 或自定义 id）、`-calendar`、`-prev` / `-next`、`-hint`、`-months`、`-month-0` / `-month-1`，以及逐日 `-cell-<iso>`（选中状态）与 `-day-<iso>`（按钮）；
- 面板：`-sheet`（ToneSheet 根）含 `-sheet-content`、`-sheet-title`、`-sheet-close`、`-sheet-body`、`-presets`（横向滚动）含 `-preset-<id>`、`-prev` / `-next`、`-hint`、`-month-0`、`-sheet-footer` 含 `-footer-text` 与 `-done`。

## Look 导出与纯函数

`packages/tone/src/looks/date-range-picker.ts`：

- 类型：`ToneDateRange`、`ToneDateRangePreset`、`ToneDateRangeDisabled`、`ToneDateRangeCalendarCell`、`ToneDateRangeMonth`、`ToneDateRangeLabels`、`DateRangeDayRole`、`DateRangePickerLookOptions`、`DateRangePickerLook`。
- 常量：`DATE_RANGE_*`（见上）。
- 函数：`parseDateRangeIso`、`formatDateRangeIso`、`addDateRangeDays`、`dateRangeDaySpan`、`todayDateRangeIso`、`createDateRangePresets`、`resolveDateRangePresets`、`resolveInitialDateRange`、`normalizeDateRange`、`isDateRangeDisabled`、`dateRangeEquals`、`shiftDateRangeMonth`、`shiftDateRangeIsoMonth`、`dateRangeKeyTarget`、`dateRangeKeyDirection`、`resolveDateRangeKeyTarget`、`resolveDateRangeWeekdays`、`formatDateRangeMonthLabel`、`resolveDateRangeLabels`、`formatDateRangeValue`、`buildDateRangeMonth`、`shouldUseDateRangeSheet`、`dateRangeDayRole`、`dateRangePickerLook(options)`。
- Look 成员：响应式 `labels`、`sheet`、`align`、`triggerStyle`、`triggerHoverStyle`、`triggerActiveStyle`、`triggerFocusStyle`、`triggerLeadingStyle`、`triggerIconTint`、`triggerTextStyle`、`triggerBadgeStyle`、`popoverStyle`、`popoverContentStyle`、`presetRailStyle`、`presetButtonStyle`、`presetTextStyle`、`presetTextColor(active, hovered?)`、`presetTextStyleFor(active, hovered)`、`presetBackground(active)`、`presetHoverStyle`、`presetFocusStyle`、`popoverCalendarStyle`、`navRowStyle`、`sheetNavRowStyle`、`navHintStyle`、`navButtonStyle`、`navIconTint`、`navIconTintHover`、`navHoverStyle`、`navFocusStyle`、`monthsRowStyle`、`monthStyle`、`monthLabelStyle`、`weeksStyle`、`weekRowStyle`、`dayCellStyle`、`weekdayStyle`、`dayButtonStyle`、`dayTextStyle(role)`、`dayFaceStyle(role, today)`、`dayButtonRoleStyle(role)`、`dayTodayRingStyle(today, role)`、`dayHoverStyle(role)`、`dayFocusStyle`、`sheetBodyStyle`、`sheetPresetScrollStyle`、`sheetPresetRowStyle`、`sheetPresetStyle`、`sheetPresetActiveStyle`、`sheetPresetIdleStyle`、`sheetPresetFocusStyle`、`sheetPresetTextStyle`、`sheetPresetTextColor(active)`、`sheetPresetHoverStyle`、`sheetNavStyle`、`sheetFooterStyle`、`sheetFooterTextStyle`。
- `packages/tone/src/ui/date-range-picker.tsx` 额外导出 `ToneDateRangePicker`、`ToneDateRangePickerProps`、`ToneDateRangeAlign`、`DATE_RANGE_PICKER_BREAKPOINT`、别名 `DateRangePicker` / `DateRangePickerProps` / `DateRangePickerAlign` 与默认导出，并重新导出上述常量、函数与类型。

## 验证

- 组件测试 `tests/components/date-range-picker.test.tsx`（8 个 NSH 测试）：基础（常量、ISO 解析与算术、区间天数、中英文预设、初始区间、排序、禁用规则、月份偏移、文案与草稿状态、月份网格状态与预览、键盘目标与跳过禁用日、面板判定、桌面与面板 look 样式）；桌面触发器/徽章/弹层布局与预设（32pt 触发器、纸面 token、128pt 预设栏含结束分隔线、216pt 双月含 16pt 间距、起点/区间内/今天单元、28×30pt 日期、悬停、预设提交与激活样式、翻月、Escape）；两次点击草稿预览与排序、受限最小/最大/列表/谓词禁用日、`align="end"` 弹层、自定义预设、禁用谓词；语言切换（中文文案、预设、提示、徽章、月份、`请选择结束日期`、自定义占位文案）与受控 open 日志；键盘漫游焦点（方向键、周末、PageUp/PageDown 翻月与视图翻转、Space 选择）；移动面板（无弹层、标题/关闭/页脚/完成、44pt 预设与日期行、`From …, pick end` 草稿状态、提交、激活预设样式、翻月、`mobileSheet={false}` 弹层）；`setViewport(600)` 窄视口切换；深色 token（触发器表面、弹层纸面、起点/区间内、预设栏分隔线、提示、禁用文案、区间单元）。
- 截图：`docs/screenshots/date-range-picker/light.png`、`dark.png`（800×500），通过 `initialOpen` 打开桌面弹层捕获。
- 演示：`gallery/src/demos/date-range-picker.tsx`（受控 "Activity window" 桌面选择器、受限 "Billing period" 含最小/最大/禁用日期、强制移动端底部面板、语言与打开切换；前缀 `demo-drp-`），卡片位于 `gallery/App.tsx`；`gallery/App.test.tsx` 中两条聚焦的浅色测试与一条深色测试；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×41000）。
- 文档：`docs-site/src/content/api/date-range-picker.{zh,en}.md`。
