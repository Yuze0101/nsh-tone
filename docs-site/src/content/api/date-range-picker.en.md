---
title: Date Range Picker
description: "ToneDateRangePicker — Tone UI's two-click date range picker on NSH `View`, `Text`, `Scroll`, `TonePopover` and `ToneSheet` (bucket B composite, catalog \"Date Range Picker\" 日期范围选择): a secondary-tone trigger with a calendar icon, tabular value copy and a day-count `ToneBadge`; a desktop `TonePopover` with a 128pt preset rail (Last 7/30/90 days, Month to date, or custom presets) beside a dual-month 216pt calendar; a bottom `ToneSheet` under 768pt (or `forceMobile`) with 44pt scrolling presets, 44pt day rows and a Done footer; draft start with hover/focus preview, ordered commit, min/max/disabled dates, roving keyboard focus and zh/en copy."
order: 160
group: core
---

# Date Range Picker

`ToneDateRangePicker` is Tone's **date range picker** (catalog "Date Range Picker" 日期范围选择, export `ToneDateRangePicker`, registry item `pattern`, source module `patterns.tsx`): a button trigger showing the chosen `from – to` range (or a placeholder) with an inclusive day-count badge, opening either a desktop popover (preset rail + dual-month calendar) or a mobile bottom sheet (scrolling presets + single month). Picking a preset or two days commits `{ from, to }` and closes; the first day press starts a draft that previews to the hovered or focused day, clicking a second day orders and commits the range. On NSH, `looks/date-range-picker.ts` holds the constants, pure resolvers and `dateRangePickerLook`; `ui/date-range-picker.tsx` composes `View`, `Text`, `Scroll`, `ToneIcon`, `ToneBadge`, `ToneButton`, `TonePopover` and `ToneSheet` with signals.

`looks/date-range-picker.ts` exports the types, helpers and `dateRangePickerLook`; `ui/date-range-picker.tsx` renders the component and re-exports them. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Trigger (`-trigger`) | Pressable `View` (`role="button"`, focusable; `accessibilityState.expanded` + `hasPopup` in sheet mode): `height` = `controlHMd − 4` pointer / `controlHMd` touch (32 / 36pt on desktop pointer), 14 / 16pt horizontal padding, row, `justifyContent: "space-between"`, 10pt gap, `radii.sm` (6pt) continuous corners, 1pt `tone-border-strong`, `tone-bg-surface` fill, `shadowXs`; hover `tone-bg-hover`, press `tone-bg-active` + 0.98 scale, focus `focusRing()`. Leading row: 8pt gap, `minWidth: 0`, `flexShrink: 1`, 14pt absolute-stroke `calendar` icon in `tone-ink-muted`; `-value` tabular 14pt/500 `tone-ink`, single-line ellipsis |
| Day badge (`-badge`) | Neutral `ToneBadge` (default `md`) shown only when both ends are set: `N 天` (zh) / `Nd` (en) from `dateRangeDaySpan`; wrapper `flexShrink: 0` |
| Popover (`-popover`) | `TonePopover` (placement `bottom`, `align` default `start`, 6pt offset, 8pt margin): paper `tone-bg-popover`, 1pt `tone-border`, `radii.md` (10pt) continuous corners, `shadowPopover`, zero padding |
| Body (`-presets` + `-calendar`) | Row, `alignItems: "stretch"` |
| Preset rail (`-presets`) | 128pt wide (`sm:w-32`), `flexShrink: 0`, column, 4pt gap, 10pt padding, 1pt `tone-border` end rule. Buttons `-preset-<id>`: 10×6pt padding, `radii.sm`, row centred; active `tone-bg-selected` fill + `tone-ink`; idle transparent + `tone-ink-secondary`, hover `tone-bg-hover` + `tone-ink`; copy 13pt/500; `accessibilityState.pressed` |
| Calendar host (`-calendar`) | 12pt padding |
| Nav row | Row, `space-between`, centred, 8pt bottom margin; desktop arrows `-next` / `-prev` 24×24pt centred, `radii.sm`, 14pt `chevron-left` / `chevron-right` in `tone-ink-muted` (hover `tone-ink` + `tone-bg-hover`), named `Previous month` / `Next month` (`上个月` / `下个月`); `-hint` 13pt `tone-ink-muted` |
| Months row (`-months`) | Row, `flex-start`, 16pt gap; months `-month-0`, `-month-1` each 216pt wide, 8pt gap; month heading 13pt/600 `tone-ink` centred tabular; weekday header row 13pt/500 muted, 4pt vertical padding; weeks column 4pt gap (`space-y-1`) |
| Day cell (`-cell-<iso>` + `-day-<iso>`) | `role="cell"` (7 equal columns, `flexGrow: 1`, `flexBasis: 0`); inner focusable `role="button"` day, full width, 30pt tall (44pt on the sheet), centred, label = ISO date, `accessibilityState.current: "date"` for today, `disabled` for disabled days; copy 13pt (14pt on the sheet), 600 endpoints / 500 otherwise, tabular |
| Day roles | Start/end: `tone-accent-solid` fill + `tone-ink-on-accent` copy, `radii.sm` on the outer side only (square inner edge); single day: `tone-accent-solid` + 6pt corners; in-range: `tone-accent-soft` fill + `tone-accent-ink` copy, square corners; today: 1pt `tone-border-strong` inset ring (kept on in-range / disabled days, not on endpoints); disabled: transparent fill, `tone-ink-disabled` struck-through copy (`line-through`), no hover; normal: transparent, 6pt corners, hover `tone-bg-hover` |
| Sheet (`-sheet`) | `ToneSheet side="bottom"` titled `Select Date Range` (`选择日期区间`), close named `Close` / `关闭`; `-sheet-body`: column, 16pt gap, stretched |
| Sheet presets (`-presets` inside the sheet) | Horizontal `Scroll` (`scrollbar={false}`) of `-preset-<id>` buttons: `minHeight: 44`, 14×8pt padding, `radii.md` corners, 1pt border; active `tone-bg-selected` + `tone-border-strong`, idle `tone-bg-subtle` + `tone-border`, hover `tone-bg-hover`; copy 14pt/500 |
| Sheet nav row | `space-between` centred; arrows 44×44pt, `radii.md`, 1pt `tone-border`, 16pt icons; hint `请选择结束日期` / `Select end date` while drafting else `点选起止日期` / `Tap start & end dates` |
| Sheet month (`-month-0`) | Single full-width month, 10pt gap under the heading, 44pt day rows, 14pt numbers |
| Sheet footer (`-sheet-footer`) | Row `space-between`, 12pt gap, full width: `-footer-text` 13pt muted tabular (draft: `2026-12-01 起，请选择结束日期` / `From 2026-12-01, pick end`; else `from – to` or placeholder) and a primary `sm` `ToneButton` `-done` (`完成` / `Done`) that closes |

## Logic and behaviour

- **Constants**: `DATE_RANGE_MOBILE_BREAKPOINT = 768`, `DATE_RANGE_RAIL_WIDTH = 128`, `DATE_RANGE_MONTH_WIDTH = 216`, `DATE_RANGE_MONTH_GAP = 16`, `DATE_RANGE_DAY_HEIGHT = 30`, `DATE_RANGE_MOBILE_DAY_HEIGHT = 44`, `DATE_RANGE_PRESET_PAD_X = 10`, `DATE_RANGE_PRESET_PAD_Y = 6`, `DATE_RANGE_MONTH_LABEL_GAP = 8`, `DATE_RANGE_MOBILE_MONTH_LABEL_GAP = 10`, `DATE_RANGE_WEEK_GAP = 4`, `DATE_RANGE_PRESET_IDS = ["7d", "30d", "90d", "mtd"]`.
- **Dates**: `parseDateRangeIso(iso)` parses a strict `YYYY-MM-DD` at UTC noon (null when invalid/rolled over); `formatDateRangeIso(date)` writes UTC fields; `addDateRangeDays(iso, delta)`; `dateRangeDaySpan(from, to)` is the inclusive span `max(1, |diff| + 1)` (0 when invalid); `todayDateRangeIso(now)` is the local date; `normalizeDateRange(a, b)` orders endpoints; `dateRangeEquals(a, b)` compares both ends; `shiftDateRangeMonth(year, month, delta)` and `shiftDateRangeIsoMonth(iso, delta)` (day clamped to month length).
- **Presets**: `createDateRangePresets(anchorIso, locale)` builds 7d / 30d / 90d / month-to-date ending at the anchor with `Last 7 days` / `Last 30 days` / `Last 90 days` / `Month to date` (zh: 近 7 天 / 近 30 天 / 近 90 天 / 本月至今); `resolveDateRangePresets(custom, referenceDate, locale, now)` returns custom presets when non-empty, else the built-ins anchored at `referenceDate` (when valid) or today.
- **Initial state**: `resolveInitialDateRange(defaultValue, referenceDate, now)` returns `defaultValue`, else the 7-day range ending at `referenceDate` or today. The initial month is the `from` month of `value` / `defaultValue`, else `referenceDate`, else the initial range's start; `referenceDate` also becomes the "today" marker (ring + `current: "date"`) and preset anchor.
- **Disabled days**: `isDateRangeDisabled(iso, { minDate, maxDate, disabledDates })` — before `minDate`, after `maxDate`, listed in the array, or rejected by the predicate. Disabled days are never endpoints or in range, refuse presses (the test step rejects with `ERR_NSH_TEST_DISABLED`) and carry `disabled` in accessibility.
- **Two-click picking**: the first press on an enabled day sets the draft start (`hoverIso` = that day) and switches the hint to `Select end date` / `请选择结束日期`; hovering or focusing another enabled day previews the ordered span (start = min, end = max) while the draft is open; the second press commits the ordered range (`normalizeDateRange`), clears the draft, calls `onChange(range)`, updates the uncontrolled value and closes. A preset press does the same with its range. Closing the overlay (Escape, outside press, Done, preset, commit, trigger toggle) clears the draft, hover and preset hover.
- **Sheet vs popover**: `shouldUseDateRangeSheet({ forceMobile, mobileSheet, windowWidth })` — `mobileSheet={false}` always keeps the popover; `forceMobile` or `windowWidth < 768` (default `windowSize().width`) uses the bottom sheet. In the popover the grid shows the view month and the next; in the sheet only the view month.
- **Month navigation**: `-prev` / `-next` shift the view by one month (wrapping years); the view also follows the range start when it changes (preset, commit).
- **Keyboard**: with a day focused, `dateRangeKeyTarget(iso, key)` → ArrowLeft/Right ±1 day, ArrowUp/Down ±7, Home/End the week's Sunday/Saturday, PageUp/PageDown ±1 month (clamped); `resolveDateRangeKeyTarget(iso, key, disabled)` steps past disabled days in the key's direction (7-day steps for Up/Down, a month for PageUp/PageDown). PageUp/PageDown always turn the shown months by one; other moves follow the target when it leaves the shown months. Roving focus: one day is a Tab stop (`stopIso`: focused day, else the range start, else the first enabled day); a move focuses the target (`ref.focus()` retried after layout) and, while drafting, updates the preview; Enter/Space pick via `onPress`.
- **Copy**: `resolveDateRangeLabels(locale, placeholder)` → `Select Date Range` / `选择日期区间`, `Done` / `完成`, `Close` / `关闭`, `Select end date` / `请选择结束日期`, `Click start & end dates` / `点击起止日期`, `Tap start & end dates` / `点选起止日期`, `Previous month` / `上个月`, `Next month` / `下个月`, placeholder `Pick date range` / `选择日期区间`, draft status, and `days(n)` (`Nd` / `N 天`). `formatDateRangeMonthLabel(year, month, locale)` → `Dec 2026` / `2026年 12月`; `resolveDateRangeWeekdays(locale)` → `Su..Sa` / `日一二三四五六`. `formatDateRangeValue(range, placeholder)` → `from – to` or the placeholder.
- **Month grid**: `buildDateRangeMonth({ year, month, range, draftStart, hoverIso, todayIso, locale, minDate, maxDate, disabledDates })` returns the label, weekdays and Sunday-first weeks of cells (`null` padding) with `disabled`, `isStart`, `isEnd`, `inRange`, `today`; `dateRangeDayRole(cell)` maps to `start | end | single | in-range | disabled | today | normal`.
- **Controlled / uncontrolled**: `value` wins over the internal range (updated on commit when uncontrolled); `open` (NSH addition) controls the overlay and `onOpenChange(open)` reports every request; `defaultOpen` opens at first.
- **NSH deviations**: the calendar grid is built from focusable `View`s (`role="cell"` with an inner `role="button"` day) instead of HTML buttons and `data-tone-iso`; overlays are `TonePopover` / `ToneSheet` instead of Radix; the mobile breakpoint reads `windowSize().width` instead of a CSS media query; `open` / `defaultOpen` / `onOpenChange`, `accessibilityLabel`, `locale` falling back to NSH `locale()`, `class` / `className`, `testID` and `style` are NSH additions; without `referenceDate` the today anchor and default range resolve at mount (Tone hydrates after mount when neither value nor reference is given); the trigger is a styled pressable `View` (the Tone button look) so it can carry `expanded` in sheet mode; pressing a day also makes it the roving focus stop on every platform (not just pointer-desktop focus) so keyboard moves work after a press.

## Accessibility

- Trigger: `role="button"`, named by `accessibilityLabel` when given else its text (value or placeholder plus badge); in sheet mode `accessibilityState={{ expanded, hasPopup: true }}`. In desktop mode the base `Popover` trigger adds `expanded` / `hasPopup`.
- Month groups are `role="group"` named by the month heading; each month is a `role="grid"` with `role="row"` rows, `role="columnheader"` weekday labels and `role="cell"` cells (`selected` for endpoint / in-range cells; padding cells hidden from accessibility). Each day is a focusable `role="button"` labelled `YYYY-MM-DD` with `current: "date"` on today and `disabled` when disabled; only the roving stop is focusable.
- Presets are `role="button"` toggles (`accessibilityState.pressed`); month arrows are named `Previous month` / `Next month` (`上个月` / `下个月`); the sheet is a dialog named by its title with a close button.

## API — `ToneDateRangePicker`

| Prop | Type | Notes |
|---|---|---|
| `value` | `ToneDateRange` | Controlled range (`{ from, to }` ISO dates) |
| `defaultValue` | `ToneDateRange` | Initial range when uncontrolled (default: 7-day range ending at `referenceDate` or today) |
| `onChange` | `(range: ToneDateRange) => void` | New range committed (preset or second day press) |
| `minDate` / `maxDate` | `string` | Inclusive earliest / latest selectable ISO date |
| `disabledDates` | `ReadonlyArray<string> \| ((iso: string) => boolean)` | Explicit disabled dates or predicate |
| `presets` | `ReadonlyArray<ToneDateRangePreset>` | Custom presets replacing the built-in four |
| `referenceDate` | `string` | Deterministic anchor for presets, default range, "today" and initial month |
| `locale` | `string` | Copy locale (`zh*` Chinese, otherwise English); falls back to NSH `locale()` |
| `align` | `"start" \| "center" \| "end" = "start"` | Popover alignment along the trigger's bottom edge |
| `placeholder` | `string` | Trigger copy while no complete range is set (default `Pick date range` / `选择日期区间`) |
| `mobileSheet` | `boolean = true` | Use the bottom sheet under 768pt; `false` keeps the popover |
| `forceMobile` | `boolean = false` | Force the bottom sheet at any width |
| `open` / `defaultOpen` / `onOpenChange` | `boolean` / `boolean` / `(open: boolean) => void` | Controlled / initial overlay visibility and change callback (NSH additions) |
| `accessibilityLabel` | `string` | Reader-name override for the trigger (NSH addition) |
| `class` / `className` | `string` | Extra classes on the trigger |
| `testID` | `string` | Prefix; suffixes below |
| `style` | `ViewStyle` | Extra trigger style merged last |

### testID suffixes

- `-trigger` with `-value` and `-badge` (when a range is set);
- desktop popover: `-popover`, `-presets` rail with `-preset-<id>` (`7d`, `30d`, `90d`, `mtd` or custom ids), `-calendar`, `-next` / `-prev`, `-hint`, `-months`, `-month-0` / `-month-1`, and per day `-cell-<iso>` (selected state) + `-day-<iso>` (the button);
- sheet: `-sheet` (ToneSheet root) with `-sheet-content`, `-sheet-title`, `-sheet-close`, `-sheet-body`, `-presets` (horizontal scroll) with `-preset-<id>`, `-next` / `-prev`, `-hint`, `-month-0`, `-sheet-footer` with `-footer-text` and `-done`.

## Look exports and pure helpers

`packages/tone/src/looks/date-range-picker.ts`:

- Types: `ToneDateRange`, `ToneDateRangePreset`, `ToneDateRangeDisabled`, `ToneDateRangeCalendarCell`, `ToneDateRangeMonth`, `ToneDateRangeLabels`, `DateRangeDayRole`, `DateRangePickerLookOptions`, `DateRangePickerLook`.
- Constants: `DATE_RANGE_*` (above).
- Functions: `parseDateRangeIso`, `formatDateRangeIso`, `addDateRangeDays`, `dateRangeDaySpan`, `todayDateRangeIso`, `createDateRangePresets`, `resolveDateRangePresets`, `resolveInitialDateRange`, `normalizeDateRange`, `isDateRangeDisabled`, `dateRangeEquals`, `shiftDateRangeMonth`, `shiftDateRangeIsoMonth`, `dateRangeKeyTarget`, `dateRangeKeyDirection`, `resolveDateRangeKeyTarget`, `resolveDateRangeWeekdays`, `formatDateRangeMonthLabel`, `resolveDateRangeLabels`, `formatDateRangeValue`, `buildDateRangeMonth`, `shouldUseDateRangeSheet`, `dateRangeDayRole`, `dateRangePickerLook(options)`.
- Look members: reactive `labels`, `sheet`, `align`, `triggerStyle`, `triggerHoverStyle`, `triggerActiveStyle`, `triggerFocusStyle`, `triggerLeadingStyle`, `triggerIconTint`, `triggerTextStyle`, `triggerBadgeStyle`, `popoverStyle`, `popoverContentStyle`, `presetRailStyle`, `presetButtonStyle`, `presetTextStyle`, `presetTextColor(active, hovered?)`, `presetTextStyleFor(active, hovered)`, `presetBackground(active)`, `presetHoverStyle`, `presetFocusStyle`, `popoverCalendarStyle`, `navRowStyle`, `sheetNavRowStyle`, `navHintStyle`, `navButtonStyle`, `navIconTint`, `navIconTintHover`, `navHoverStyle`, `navFocusStyle`, `monthsRowStyle`, `monthStyle`, `monthLabelStyle`, `weeksStyle`, `weekRowStyle`, `dayCellStyle`, `weekdayStyle`, `dayButtonStyle`, `dayTextStyle(role)`, `dayFaceStyle(role, today)`, `dayButtonRoleStyle(role)`, `dayTodayRingStyle(today, role)`, `dayHoverStyle(role)`, `dayFocusStyle`, `sheetBodyStyle`, `sheetPresetScrollStyle`, `sheetPresetRowStyle`, `sheetPresetStyle`, `sheetPresetActiveStyle`, `sheetPresetIdleStyle`, `sheetPresetFocusStyle`, `sheetPresetTextStyle`, `sheetPresetTextColor(active)`, `sheetPresetHoverStyle`, `sheetNavStyle`, `sheetFooterStyle`, `sheetFooterTextStyle`.
- `packages/tone/src/ui/date-range-picker.tsx` additionally exports `ToneDateRangePicker`, `ToneDateRangePickerProps`, `ToneDateRangeAlign`, `DATE_RANGE_PICKER_BREAKPOINT`, aliases `DateRangePicker` / `DateRangePickerProps` / `DateRangePickerAlign` and the default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/date-range-picker.test.tsx` (8 NSH tests): foundation (constants, ISO parsing/arithmetic/spans, preset ranges zh/en, initial range, ordering, disabled rules, month shifting, labels and draft copy, month grid roles and preview, keyboard targets and disabled skipping, sheet decision, desktop and sheet look styles); desktop trigger/badge/popover layout and presets (32pt trigger, paper tokens, 128pt rail with end rule, 216pt dual months with 16pt gap, endpoint/in-range/today cells, 28×30pt days, hover, preset commit + active state, month nav, Escape); two-click draft preview and ordering, bounded min/max/list/predicate disabled dates, aligned (`end`) popover, custom presets, disabled predicate; locale toggle (zh copy, presets, hints, badge, months, `请选择结束日期`, custom placeholder), controlled open log; keyboard roving focus (arrows, week ends, PageUp/PageDown month paging and view turn, Space pick); mobile sheet (no popover, title/close/footer/Done, 44pt preset and day rows, `From …, pick end` draft status, commit, active preset styling, month nav, `mobileSheet={false}` popover); narrow viewport switch at `setViewport(600)`; dark tokens (trigger surface, popover paper, endpoint/in-range, rail rule, hint, disabled copy, range cell).
- Screenshots: `docs/screenshots/date-range-picker/light.png`, `dark.png` (800×500), captured via `initialOpen` with the desktop popover open.
- Demo: `gallery/src/demos/date-range-picker.tsx` (controlled "Activity window" desktop picker, bounded "Billing period" with min/max/disabled dates, forced mobile bottom sheet, locale and open toggles; prefix `demo-drp-`), gallery card in `gallery/App.tsx`; two focused light tests and one dark test in `gallery/App.test.tsx`; full gallery `docs/screenshots/gallery/{light,dark}.png` (1100×41000).
- Docs: `docs-site/src/content/api/date-range-picker.{zh,en}.md`.
