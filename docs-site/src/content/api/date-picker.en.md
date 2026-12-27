---
title: Date Picker
description: "ToneDatePicker — Tone UI's date, date-range and date-time picker on nsh/base DatePicker + looks/date-picker.ts, looks/calendar.ts and pickerLook: recessed trigger field, paper popup, Tone calendar (38×36 cells), presets column, clear button, time field, controlled values, Apply/Cancel footer and error framing."
order: 39
group: core
---

# Date Picker

`ToneDatePicker` wraps `nsh/base` `DatePicker` with the looks from
`datePickerLook` in `looks/date-picker.ts`, `calendarLook` in
`looks/calendar.ts` (plain mode) and `pickerLook`. The base owns all
behavior and state: the trigger (desktop popup / touch bottom sheet, or a
fixed `presentation`), the calendar (side-by-side months, month/year views,
range starts/ends and previews, disabled dates, keyboard), the time field
(`timePrecision` minute/second, `hourCycle` h23/h12, `defaultTime`), preset
buttons, `cleanable` clear button plus Delete/Backspace, Return toggling,
Escape/backdrop/outside-press dismissal, controlled `value`/`open`,
`onChange`/`onChangeStart`/`onOpenChange`/`onOpen`/`onClose`/`onCancel`, the
Apply/Cancel footer and header slots, and the combobox trigger semantics and
screen-reader date value. The Tone layer adds:

- **Trigger field**: the same recessed picker well as ToneSelect
  (`pickerLook`): `tone-bg-input` background, 1px `tone-border-control`, 10pt
  radius, `inputTrough` inset shadow, 14pt regular `tone-ink` value text
  (`tone-ink-faint` placeholder), a leading `calendar` icon and trailing
  `chevron-down` (rotated 180° while open). `size="sm" | "md" | "lg"` gives
  **32 / 36 / 42pt** heights, **13 / 14 / 15pt** value text and 14 / 16 / 18pt
  icons. While open the border becomes `tone-control-accent` with a 3pt input
  focus halo; hover uses `tone-border-hover`; `invalid` uses a `tone-danger`
  border with a 3pt `tone-danger/30` danger halo; `disabled` dims the field to
  50% and blocks opening/focus. `cleanable` reserves 48pt at the end for a
  22pt round clear button (14pt `x` icon) 8pt from the right, 45% opacity when
  disabled.
- **Field frame**: optional `label` (13pt/500 `tone-ink`, `required` appends
  ` *`), `description` (12pt `tone-ink-muted`) and `error`/`invalid` (an
  error row with a `circle-alert` icon and 12pt `tone-danger-ink` text in
  `role="alert"`, visually replacing the description when it has a message;
  `error={true}`/`invalid` only marks the field red).
- **Visible formatting**: defaults are `"Oct 15, 2026"`, date-times
  `"Oct 15, 2026 09:30"` (`"09:30:45"` at second precision), ranges
  `"Oct 6, 2026 – Oct 14, 2026"` and half ranges `"Oct 6, 2026 –"`; the
  placeholder shows while empty (defaults `"Pick a date"`, `"Pick a date
  range"` or `"Pick a date and time"`). `formatValue` fully customizes the
  visible text (the demo uses `"Oct 6 – Oct 14"`). `dateFormat` only changes
  the screen-reader value (chrono format; base default `%Y/%m/%d`, with the
  time when `timePrecision` is set).
- **Popup**: floating paper (`tone-bg-popover`, 1px `tone-border`, 10pt
  radius, 12pt padding, `shadowPopover`), defaulting 4pt below the trigger,
  start-aligned, with an 8pt safe-area margin; fade in/out. Its content is the
  optional presets column on the left plus the Tone calendar on the right
  (plain: no own card border/shadow, 278pt wide; each extra month adds
  286pt) and the time row under the calendar when `timePrecision` is set.
  With presets the popup measures 464×296pt (148pt presets + 12pt gap +
  278pt calendar) for five-week months; a single-month popup without presets
  is 304pt wide. Touch (or `presentation="sheet"`) keeps the base's bottom
  sheet; `backdropStyle` uses `tone-scrim`.
- **Embedded calendar**: reuses the `ToneCalendar` look and shared item
  drawing (`calendar.md`): 38×36pt cells with 2pt gaps, primary selected
  pills, soft range middles and primary ends, soft preview band, 4pt
  `tone-accent` today dot, faint outside days, 45% disabled and focus
  outline. It accepts `weekdays`/`months`/`renderItem`/`disabledMatcher`/
  `yearRange`/`firstDayOfWeek`/`numberOfMonths`/`defaultMonth` and the other
  calendar props; Previous/Next default reader names are still
  `"Previous month"` / `"Next month"`.
- **Presets**: `presets` takes `{ label, value, description? }[]`. Each is a
  button in a 148pt-wide column: 13pt/500 `tone-ink` label and 12pt/400
  `tone-ink-muted` description, 8pt radius, 6×8pt padding, token
  hover/active/focus/disabled states; the label names the button and the
  description is its accessible description. A press sets the value and
  closes the popup.
- **Time field**: with `timePrecision="minute" | "second"` (single dates
  only) a time row appears under the calendar, as wide as the calendar
  (278pt), `justify-between`: a 12pt/500 `tone-ink-muted` `Time` label on
  the left and a 30pt recessed well on the right (1px `tone-border-control`,
  `tone-bg-input`, 8pt radius, `inputTrough`, 6pt horizontal padding).
  Segments (hour/minute/second/AM-PM) are 13pt/500 `tone-ink`, tabular,
  at least 20×22pt; the selected segment while the field has focus shows a
  primary pill with `tone-ink-on-primary` text; `:` separators are
  `tone-ink-muted`. `hourCycle="h12"` adds an AM/PM segment toggled by
  pressing it while selected; `defaultTime` defaults to `"00:00"`. Tone
  draws segments through `renderSegment` by default with `${testID}-segment-${segment}`
  text ids; pass `renderSegment` to customize content.
- **Clear**: with `cleanable` and a value, the clear button shows (reader
  name `"Clear date"` by default; pass `clearButtonAccessibilityLabel` such
  as `"Clear trip"` when several pickers share a page). Pressing it, or
  Delete/Backspace while the trigger is focused, clears the value with
  `onChange({ value: null })` (a range clears to `[null, null]` as measured,
  and the visible text falls back to the range placeholder). Disabled
  clears report disabled.

## Usage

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

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `DatePickerValue` | — | Controlled value: ISO date, ISO date-time, `[start, end]` range or `null` |
| `defaultValue` | `DatePickerValue` | `null` | Initial value when uncontrolled |
| `range` | `boolean` | `false` | Range mode: first press fires `onChangeStart`, second completes `onChange` and closes |
| `open` / `defaultOpen` | `boolean \| null` / `boolean` | — / `false` | Controlled/initial popup open state |
| `disabled` | `boolean` | `false` | Does not open, respond or focus; trigger at 50% opacity |
| `label` | `string` | — | Field label (`required` appends ` *`) |
| `description` | `string` | — | Help line, visually replaced by an error message |
| `error` | `string \| boolean \| null` | — | Non-empty string shows the error row and marks danger; `true` marks only; `false`/`null` clear |
| `invalid` | `boolean` | `false` | Marks danger independently (no message row) |
| `required` | `boolean` | `false` | Appends ` *` to the label (visual only) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Trigger 32/36/42pt; value text 13/14/15pt |
| `placeholder` | `string` | by mode | Empty-value placeholder |
| `formatValue` | `(value: DatePickerValue) => string` | built-in formatting | Custom visible trigger text |
| `dateFormat` | `string \| null` | base `%Y/%m/%d` | Screen-reader value chrono format |
| `timePrecision` | `"minute" \| "second" \| null` | — | Shows and edits the time row; on desktops picking a day keeps the popup open, pressing the selected day again closes it |
| `hourCycle` | `"h23" \| "h12"` | `"h23"` | Time field 12/24-hour clock |
| `defaultTime` | `string \| null` | `"00:00"` | Initial time attached to a picked day |
| `defaultMonth` | `string \| null` | today's month | Month shown first without a value (any ISO date in it) |
| `cleanable` | `boolean` | `false` | Clear button while a value is set; Delete/Backspace also clear |
| `presets` | `DateRangePreset[]` | — | Preset buttons (label/value/description) setting the value and closing |
| `numberOfMonths` | `number` | `1` | Side-by-side calendar months (at least 1) |
| `firstDayOfWeek` | `number` | `0` | Week start: 0 Sunday … 6 Saturday |
| `disabledMatcher` | `DateMatcher \| null` | — | Disabled dates (weekday array / before-after / from-to / predicate) |
| `yearRange` | `[number, number] \| null` | current year ±50 | Years `[start, end)` paged in the year view |
| `weekdays` | `readonly string[]` | `Su…Sa` | Weekday labels for default calendar drawing; per-index English fallback |
| `months` | `readonly string[]` | `January…December` | Month names for default calendar drawing; per-index English fallback |
| `renderItem` | `(entry: CalendarEntry) => JSX.Element` | shared `toneCalendarItem` | Custom calendar item content; Tone cells/state classes stay |
| `previousAccessibilityLabel` / `nextAccessibilityLabel` | `string \| null` | `"Previous month"` / `"Next month"` | Calendar arrow reader names |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | How the popup presents (desktop popup / touch sheet) |
| `placement` / `align` / `offset` / `margin` | base types | `"bottom"` / `"start"` / `4` / `8` | Popup placement and margins |
| `header` / `footer` | `JSX.Element` | — | Slots above/below the popup content (title, Cancel/Apply, …) |
| `trigger` | `JSX.Element` | built-in field | Completely replace the trigger element (Tone trigger look no longer applies; label/error frame remains) |
| `clearButton` | `JSX.Element` | `x` icon | Custom clear-button content |
| `clearButtonAccessibilityLabel` | `string \| null` | `"Clear date"` | Clear-button reader name |
| `timeLabel` | `JSX.Element` | muted `"Time"` text | Left label of the time row |
| `timeAccessibilityLabel` | `string \| null` | `"Time"` | Time-field reader name |
| `renderSegment` | `(segment: TimeFieldSegmentEntry) => JSX.Element` | built-in text | Custom time segment content (state styles stay) |
| `accessibilityLabel` | `string \| null` | `label`, then `"Date"` / `"Date range"` / `"Date and time"` | Trigger reader name |
| `onChange` | `(event: { value: DatePickerValue }) => void` | — | Value changed (day, range end, preset, time edit, clear) |
| `onChangeStart` | `(event: { value: DatePickerValue }) => void` | — | Range first press (`[start, null]`); set it back on `value` when controlled to keep the half pick |
| `onOpenChange` | `(event: { open: boolean; reason: OpenChangeReason }) => void` | — | Open/close request with reason (`triggerPress` / `select` / …); follow with `open` when controlled |
| `onOpen` / `onClose` | `() => void` | — | Popup shown/gone |
| `onCancel` | `() => void` | — | Close attempt without a choice (Escape/outside/backdrop) |
| `testID` | `string` | — | Root wrapper id; default trigger `${testID}-trigger`, value `${testID}-value`, label `${testID}-label`, clear `${testID}-clear`, error `${testID}-error`, description `${testID}-description`, time segment `${testID}-segment-${segment}` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Outer label/field/help wrapper style |
| `style` / `triggerStyle` | `Live<ViewStyle \| undefined>` | — | Merged over the default trigger style (`style` wins) |
| `popupStyle` | `Live<ViewStyle \| undefined>` | — | Merged over the popup paper style |
| `calendarStyle` | `Live<ViewStyle \| undefined>` | — | Merged over the embedded calendar wrapper style (e.g. width) |
| `class` | `string` | — | Extra classes on the default trigger |

## States and tokens (measured)

| Part | Rule / light / dark |
|---|---|
| Trigger | `tone-bg-input` `#ffffffff` / `#121213ff`; 1px `tone-border-control` `#8c8c91ff` / `#6d6d73ff`; 10pt radius; `inputTrough`; 32/36/42pt tall |
| Open trigger | Border `tone-control-accent` (measured `#09090bff` at the default accent) + 3pt focus halo `#09090b29` (two shadow layers with the trough) |
| Invalid trigger | Border `tone-danger` `#ce2d32ff` / `#cb3c41ff`; 3pt danger halo `tone-danger/18` (`#ce2d322e` light / `#cb3c413d` dark) + trough (two layers) |
| Disabled | Trigger `opacity: 0.5` (`effectiveOpacity` 0.5), reader reports disabled, presses reject with `ERR_NSH_TEST_DISABLED` |
| Text | Value `tone-ink` `#09090bff` / `#fafafaff`; placeholder `tone-ink-faint` `#64646bff` / `#94949bff`; label 13pt/500 ink; description 12pt/400 `#505056ff`; error 12pt/400 `#bf2328ff` |
| Popup | `tone-bg-popover`, 1px `tone-border`, 10pt radius, 12pt padding, `shadowPopover`; centred content row (148pt presets + 12pt gap + 278pt calendar) |
| Presets | Buttons 148×48pt (two lines: label 13pt/500, description 12pt/400); description `#505056ff` / `#b4b4baff`; hover `tone-bg-hover`, active `tone-bg-active`, 2pt accent focus outline, disabled 45% |
| Calendar cells | 38×36pt, 2pt gaps, 10pt radius; selected/range ends `tone-primary` (`#09090bff` / `#fafafaff`) with `#ffffffff` / `#0a0a0bff` text; range middles `#09090b0f` / `#ffffff1a` square; outside `#64646bff` / `#94949bff`; weekdays 12pt/500 `#505056ff` / `#b4b4baff` |
| Time row | 4pt below the calendar, 278pt wide; label 12pt/500 muted; 30pt well with 1px `tone-border-control`, `tone-bg-input`, 8pt radius, `inputTrough`; segments 13pt/500 tabular, min 20×22pt; focused selected segment `tone-primary` fill with `tone-ink-on-primary` text (`#ffffffff` light / `#0a0a0bff` dark) |
| Clear button | 22×22pt circle, 8pt from the right, vertically centred; 14pt `x` icon `tone-ink-faint`; hover `tone-bg-hover`, active `tone-bg-active`, disabled 45% |

## Accessibility and keyboard

- The trigger is a `combobox`: its name is `accessibilityLabel ?? label ??
  mode default`; the base formats its value through `dateFormat` (default
  `2026/10/15`, with time at `timePrecision`, e.g. `2026/10/15 03:30:45 PM`)
  and exposes `expanded`; `disabled` reports disabled. With a custom
  `trigger`, the base still attaches the combobox role, value, toggle and
  keys to that element.
- The clear button is a button named `"Clear date"` by default; presets are
  buttons named by their label with the description as
  `accessibilityDescription`; calendar days are ISO-named buttons exposing
  selected/disabled; the time field is a text field named
  `timeAccessibilityLabel` (default `"Time"`) whose reader value is the
  shown time; error rows use `role="alert"` (not linked with
  `accessibilityDescribedBy`, as with OTP).
- **Keyboard (base)**: on the trigger, Return opens/closes and
  Delete/Backspace clear while closed; Escape/back closes the popup. In the
  popup the calendar takes arrows/Home/End/PageUp/PageDown/Shift+PageUp/PageDown
  and Enter/Space picks; the time field takes Left/Right/Tab across
  segments, Up/Down steps, digit typing, a/p for AM/PM and
  Backspace/Delete to reset a segment; Tab runs `header` controls → calendar
  → time → `footer` controls. With time precision on desktops a day pick
  keeps the popup open for the time (the selected day again closes it);
  `footer` Apply closes it.
- **Controlled open**: with `open` controlled, a day or preset pick fires
  `onChange` and then asks to close with `reason:"select"`; the app can keep
  the popup open (pending value) by ignoring that request and close it from
  its `footer` Apply (in the `dp-open` test `opens` logs
  `open:triggerPress|close:select` while Apply closes and keeps the picked
  value).

## Audit and verification

- Component tests: `tests/components/date-picker.test.tsx` — 5/5 (entry
  `tests/components/entries/date-picker.tsx`):
  - Trigger/field (light 1340×1000): texts cover labels, required `*`,
    descriptions, error, placeholders, default date/date-time/range display
    and custom `formatValue` (`"自定义日期"`); trigger frames 300×36 /
    240×32 / 260×42 / 280×36, label above and description below; `#ffffffff`
    fill / `#8c8c91ff` border / 10pt radius / one trough layer; value
    14pt/400 `#09090bff` (sm 13 / lg 15); placeholder `#64646bff`; label
    13/500 and description 12pt/400 `#505056ff`; clear button 22×22 inside
    the trigger with a 14pt icon; combobox names/values/disabled plus the
    `Date` fallback name and disabled `Clear locked`; `error` row role alert
    in `#bf2328ff` and invalid trigger `#ce2d32ff` border with two shadow
    layers (`#ce2d322e`); disabled trigger opacity 0.5 and presses reject
    with `ERR_NSH_TEST_DISABLED`.
  - Open/pick/clear/uncontrolled/custom (light linux): pressing Due date
    opens (expanded, trigger border `#09090bff`, two shadow layers with
    spread 3); 38×36 calendar cells below the trigger; selected day 15
    primary with 10pt radius and white 13pt/500/18pt text; weekdays
    12pt/500 `#505056ff`; outside days `#64646bff`; Next month turns to
    November and picking 11-05 yields trigger text `Nov 5, 2026`,
    `single:"2026-11-05"`, `changes=basic:"2026-11-05"`, closes and sets
    reader value `2026/11/05`; reopening shows November selected and Escape
    closes without change; Clear due date restores `Pick a date`,
    `single:null`, appends `basic:null` and removes the clear button, and
    reopening returns to October 2026; the uncontrolled picker picks 20 and
    shows `Oct 20, 2026` (selected on reopen); Custom draws `十月 2026` with
    Chinese weekdays, and picking reports `formatValue` text
    `on 2026-10-20` with reader value `2026-10-20` under
    `dateFormat="%Y-%m-%d"`.
  - Range/presets: preset button 148×48 left of the calendar with accessible
    description `Oct 5 – 11`, label 13/500 `#09090bff`, description 12/400
    `#505056ff`; initial range 6–14 has primary 10pt ends and a square
    `#09090b0f` ink middle on day 8 with reader selected true; pressing day
    20 starts a range (popup stays open,
    `starts=range:["2026-10-20",null]`, `changes` unchanged, old range
    cleared), hovering day 23 previews days 21/23 in `#09090b0a` (21 square,
    23 10pt-rounded), day 23 completes and closes
    (`range:["2026-10-20","2026-10-23"]`, trigger
    `Oct 20, 2026 – Oct 23, 2026`); reopening and pressing This week sets
    the preset and closes (`Oct 5, 2026 – Oct 11, 2026`); Clear trip clears
    to `range:[null,null]` and shows `Pick a date range`.
  - Time/controlled open: the Reminder minute popup shows Time / 09 / : / 30
    with hour text 13pt/500 `#09090bff`, Time label 12/500 `#505056ff`, hour
    right of Time and below the calendar; pressing the hour makes its text
    `#ffffffff`, Up yields `time:"2026-10-15T10:30"`, trigger
    `Oct 15, 2026 10:30`, reader `2026/10/15 10:30`, popup open; minute Up
    gives `10:31`; picking day 20 yields `time:"2026-10-20T10:31"`; pressing
    the selected day again closes with no further change; H12 second shows
    03/30/45/PM with reader `2026/10/15 03:30:45 PM`, and pressing the
    period twice toggles to AM with `time12:"2026-10-15T03:30:45"`, trigger
    `Oct 15, 2026 03:30:45` and reader `... AM`; controlled `Applied` opens
    with `open:triggerPress`, picking 20 logs `close:select` while staying
    expanded with trigger `Oct 20, 2026`, Apply closes (opens keeps both
    events), and clearing while closed gives `applied:null`/`open:null`.
  - Live dark scheme: trigger `#121213ff` fill / `#6d6d73ff` border / trough;
    value `#fafafaff`, placeholder `#94949bff`; invalid border `#cb3c41ff`
    with danger halo `#cb3c413d`; disabled 0.5; calendar selected
    `#fafafaff`/`#0a0a0bff`, normal days and preset labels `#fafafaff`,
    weekdays/preset descriptions/Time label `#b4b4baff`, range middle
    `#ffffff1a`, time segments `#fafafaff`.
- Guards: look-guard 3/3 (`looks/date-picker.ts` uses only tokens/theme
  colours/token classes, no literals); `node scripts/tone.mjs audit` — 155
  files, 0 violations; `tests/look-guard.test.ts` passes.
- Screenshots: `docs/screenshots/date-picker/{light,dark}.png` (760×470;
  the Schedule range 2026-10-06–14 shows the open presets + calendar popup
  at 464×296 with a cleanable trigger; the right column shows the Reminder
  time-precision field, an invalid Deadline field and Small/Large size
  fields).
- Demo: `gallery/src/demos/date-picker.tsx` sits in the Fields card
  (between Calendar and Select; hint starts with `DatePicker`): side-by-side
  Due date (controlled single, cleanable) and Trip (controlled range with
  `formatValue` compacting to `Oct 6 – Oct 14` and `onChangeStart` syncing
  the half pick), with a status line below; gallery tests assert the
  initial status, picking 20 updates Due, clearing shows `Due none`, and
  Trip picking 20→23 updates `Trip 2026-10-20 → 2026-10-23` through the half
  pick `… → …`. Gallery headless height 4960→5060 and web screenshot
  1100×4640→4740; gallery light/dark screenshots recaptured with the Fields
  card and footer verified unclipped.
