---
title: Time Picker
description: "ToneTimePicker — Tone UI's time-of-day field built on nsh/base TimeField + looks/time-picker.ts: recessed time well, clock icon, sm/md/lg 32/36/42pt, primary focused segment pill, h23/h12, minute/second precision, label/description/error/invalid/required, controlled or own value, min/max and keyboard stepping."
order: 40
group: core
---

# Time Picker

`ToneTimePicker` wraps `nsh/base` `TimeField`, with its look from
`looks/time-picker.ts` (`timePickerLook`). The base owns all time editing:
segment-by-segment editing (hour / minute / second / AM-PM), two-digit typing,
Up/Down stepping with wrap-around, `min`/`max` clamping, Left/Right/Tab/
Shift+Tab segment moves, `a`/`p` for the 12-hour period, Backspace/Delete to
reset a segment, a hidden native text input (number pad on phones), controlled
`value` or own `defaultValue` (`"00:00"`), `precision="minute" | "second"` and
`hourCycle="h23" | "h12"`. `onChange({ value })` reports 24-hour `"HH:MM"` (or
`"HH:MM:SS"` at second precision). Tone adds:

- **Recessed time well**: `size` sm / md / lg is **32 / 36 / 42pt** tall with
  10 / 12 / 12pt horizontal padding, a centered row with `gap: 8`, a 1px
  `tone-border-control` border, 10pt radius (`radii.md`, continuous curve), a
  `tone-bg-input` fill and the `inputTrough` shadow. Hover moves the border to
  `tone-border-hover`; a focused/selected segment turns the whole well border
  to `tone-control-accent` and adds the 3pt `inputFocusRing` (two shadows with
  the trough); `invalid` uses a `tone-danger` border plus the 3pt
  `dangerFocusRing` (focus keeps the danger border and halo); `disabled` dims
  the well to 50%.
- **Leading icon**: `clock` by default (`leadingIcon` takes any `ToneIconName`;
  `null` hides it), sized 14 / 16 / 18pt by `size`, in `tone-ink-muted`
  (`tone-danger` when invalid, `tone-ink-disabled` when disabled), 8pt before
  the segments.
- **Segments**: each `TimeField` segment View uses `segmentClass` (`group`,
  `rounded-sm`, centered, `focus:bg-tone-primary`, `disabled:opacity-45`) and
  `segmentStyle` (min width 18/22/24pt sm/md/lg, 26pt tall, 3pt horizontal
  padding); the `:` separator uses `separatorStyle` (same font, muted ink). The
  default `renderSegment` draws a `Text` with class
  `text-tone-ink group-focus:text-tone-ink-on-primary` and explicit **13 / 14 /
  15pt** size, 500 weight, **18 / 18 / 20pt** line height, centered,
  `tabular-nums`; its test id is `${testID}-segment-${segment}` (`hour` /
  `minute` / `second` / `period`). A focused selected segment shows the primary
  pill with `tone-ink-on-primary` text.
- **Field frame**: optional `label` (13pt/500 `tone-ink`, `required` appends
  ` *`), `description` (12pt/400 `tone-ink-muted`) and `error`/`invalid` (an
  error row with a 12pt `circle-alert` icon and 12pt `tone-danger-ink` text,
  `role="alert"`; an error message replaces the description; `error={true}` /
  `invalid` only mark the frame red). The outer stack gaps are 6pt.
- **Time semantics**: controlled `value` or own `defaultValue` is owned by the
  base; `value={null}` falls back to the field's own value (`"00:00"` when no
  `defaultValue` is given) — `TimeField` always holds a valid time and has no
  empty or clear state, so there is no `clearable`. `precision="second"` adds a
  seconds segment; `hourCycle="h12"` adds an AM/PM segment and shows the hour
  on a 12-hour clock while values and `onChange` stay 24-hour. `min`/`max`
  pass through to the base for stepping and typing clamps.
- **Custom segments**: `renderSegment` fully replaces the default `Text`. The
  outer segment pill/focus background and spacing still come from
  `segmentClass`/`segmentStyle`; custom content must set its own text
  colour/font tokens (the default `text-tone-ink` class does not apply to
  custom nodes).

## Usage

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

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | — | Controlled time `"HH:MM"` or `"HH:MM:SS"` (24-hour; shown per `hourCycle`); `null` falls back to the field's own value |
| `defaultValue` | `string` | `"00:00"` | Own initial time passed to the base (used when `value` is unset) |
| `min` | `string \| null` | — | Earliest time (same format as `value`); stepping and typing stop at it |
| `max` | `string \| null` | — | Latest time (same format as `value`); stepping and typing stop at it |
| `precision` | `"minute" \| "second"` | `"minute"` | Smallest editable unit; `"second"` adds a seconds segment |
| `hourCycle` | `"h23" \| "h12"` | `"h23"` | 24/12-hour clock; `"h12"` adds an AM/PM segment |
| `disabled` | `boolean` | `false` | No focus/editing; well at 50% opacity, reader reports disabled |
| `label` | `string` | — | Field label (`required` appends ` *`); also the reader-name fallback |
| `description` | `string` | — | Help line; replaced visually by the error row when a message is shown |
| `error` | `string \| boolean \| null` | — | Non-empty string shows the error row and marks invalid; `true` marks invalid only; `false`/`null` normal |
| `invalid` | `boolean` | `false` | Marks the frame invalid independently (no error row) |
| `required` | `boolean` | `false` | Appends ` *` after `label` (visual only) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Well 32/36/42pt; segments 13/14/15pt; icon 14/16/18pt |
| `leadingIcon` | `ToneIconName \| null` | `"clock"` | Leading icon; `null` hides it (segments sit near the border) |
| `renderSegment` | `(segment: TimeFieldSegmentEntry) => JSX.Element` | built-in `Text` | Custom segment content; state pill still applies |
| `accessibilityLabel` | `string \| null` | `label`, then `"Time"` | Reader name for the time field |
| `onChange` | `(event: { value: string }) => void` | — | Time changed, 24-hour `"HH:MM"` / `"HH:MM:SS"` |
| `testID` | `string` | — | Root wrapper id; defaults `${testID}-field`, `${testID}-label`, `${testID}-error`, `${testID}-description`, `${testID}-segment-${segment}` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Extra style on the outer label/field/help wrapper |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra style merged over the well (wins, can override height/padding) |
| `class` | `string` | — | Extra classes on the well |

## States & tokens (measured)

| Item | Rule / light / dark |
|---|---|
| Well | `tone-bg-input` `#ffffffff` / `#121213ff`; 1px `tone-border-control` `#8c8c91ff` / `#6d6d73ff`; 10pt radius; `inputTrough` shadow (inset in dark); 32/36/42pt tall |
| Hover | Border `tone-border-hover` (not overridden when invalid/disabled) |
| Focus (segment pressed) | Border `tone-control-accent` `#09090bff` / `#fafafaff` plus a second 3pt ring shadow `#09090b29` / `#fafafa38` |
| Danger border | `tone-danger` `#ce2d32ff` / `#cb3c41ff`; focus adds the 3pt danger halo (light `#ce2d322e`) and keeps the danger border |
| Disabled | Well `opacity: 0.5` (`effectiveOpacity` 0.5), reader field `disabled: true` |
| Segment text | `tone-ink` `#09090bff` / `#fafafaff`; 13/14/15pt, 500, line height 18/18/20, tabular; focused selected text `tone-ink-on-primary` `#ffffffff` / `#0a0a0bff` over `tone-primary` |
| Separator | Same size/500, `tone-ink-muted` (`#505056ff` / `#b4b4baff`) |
| Label / description | Label 13pt/500 `#09090bff` (dark `#fafafaff`); description 12pt/400 `#505056ff` / `#b4b4baff`, line height ~19.8pt |
| Error row | 20pt tall, `role="alert"`, 12pt `circle-alert` + 12pt `tone-danger-ink` `#bf2328ff` / `#ff9592ff` text |
| Icon | `clock` 14/16/18pt; `tone-ink-muted`; `tone-danger` when invalid; `tone-ink-disabled` when disabled |

## Accessibility & keyboard

- The base `TimeField` keeps one hidden native text input behind the segments;
  the reader field node is named `accessibilityLabel ?? label ?? "Time"` and
  reports `disabled: true` when disabled. The error row is `role="alert"` (not
  bound as the field's accessible description). Custom `renderSegment` content
  does not change the field name or spoken time.
- **Focus & keys (measured)**: pressing any segment selects and focuses the
  field, shows the accent ring on the whole well and the primary pill with
  `tone-ink-on-primary` text on that segment; Left/Right move between segments,
  Tab/Shift+Tab leave; `app.type` targets the field's reader name and digits
  apply two at a time (typing `"11"` logs `01:30` then `11:30`); Up/Down step
  the current segment with wrap-around (minute `30 → 29 → 30`); Backspace
  resets the current segment (minute `30 → 00`); with the 12-hour period
  segment focused, `a` toggles PM/AM and fires `onChange`; `min` blocks
  stepping below the bound (`09:00` Down does nothing and logs nothing, Up
  reaches `10:00`, `11:00`); a disabled field does not focus on press and
  typing into its hidden input throws `"the input ... is not editable"`.
- **Controlled / uncontrolled**: a provided `value` is controlled (the app
  writes the signal back in `onChange`); without `value`, `defaultValue` seeds
  the field and it steps internally (measured `14:45` Up → `15:45`, Down back
  to `14:45`, mirror logs and display in sync); at `precision="second"`
  editing the minute keeps seconds (`03:30:45` Up → `03:31:45`); in h12
  stepping the hour keeps PM (`15:30` Up → `16:30`, shown `04:30 PM`).

## Audit & verification

- Component tests: `tests/components/time-picker.test.tsx` 5/5 (entry
  `tests/components/entries/time-picker.tsx`, light 1340×1200):
  - Stack/sizes/error/disabled: labels (`Start time *`, `Deadline *`),
    description `Office hours`, error `Pick a time` shown in place of the
    invalid field's description (`Server window` is absent), required/error
    copy present; well frames 300×36 / 240×32 / 260×42; label above and
    description below the frame; error row 20pt tall with `role="alert"` and
    12pt `#bf2328ff` text; well fill `#ffffffff`, border `#8c8c91ff`, 10pt
    radius, 1px sides, one non-inset shadow; segment text 14pt/500/line height
    18 `#09090bff` (sm 13/18, lg 15/20); default clock icon places segment text
    at x=60 while `leadingIcon={null}` on the large field puts it at x=301;
    disabled well `opacity: 0.5` with reader disabled; reader names fall back
    label / accessibilityLabel / auto `"Time"`; invalid borders `#ce2d32ff`
    for an error string, `error={true}` and `invalid`.
  - Controlled editing: pressing the hour sets the well border `#09090bff`,
    two shadows (second spread 3 ring), hour text `#ffffffff` while minute
    stays `#09090bff`; typing `"11"` logs `basic:01:30`, `basic:11:30`; Down →
    `11:29`, Up → `11:30`, pressing the minute then Backspace → `11:00` with
    the minute text turned white.
  - Uncontrolled & bounds: `defaultValue="14:45"` steps `15:45` and back to
    `14:45`; controlled `min="09:00"` logs nothing on Down and Up reaches
    `10:00`, `11:00`.
  - 12-hour & seconds: h12 hour Up logs `twelve:16:30` and shows `04` / `PM`;
    second-precision h12 shows hour/minute/second/PM, the AM-PM segment turns
    white when pressed, `a` logs `second:03:30:45` switching to AM, and minute
    Up logs `second:03:31:45` keeping seconds.
  - Danger focus / disabled / custom / dark: invalid field focus keeps
    `#ce2d32ff` border with two shadows; disabled press keeps `#8c8c91ff` and
    one shadow, typing is refused (`not editable`); custom `renderSegment`
    text measures 700 weight / 14pt; after switching to dark the well shows
    `#121213ff` fill, `#6d6d73ff` border, inset trough shadow, segment text
    `#fafafaff`, disabled still 0.5, invalid border `#cb3c41ff`, error text
    `#ff9592ff`; dark focus gives `#fafafaff` border, two shadows and
    `#0a0a0bff` focused text.
- Guards: look-guard 3/3 (`looks/time-picker.ts` uses only tokens/theme colours/
  token classes, no literals); `node scripts/tone.mjs audit` run with the change
  (0 violations, see STATUS); `tests/look-guard.test.ts` passes; full harness
  `node scripts/run-tests.ts` ALL PASS 17/17.
- Screenshots: `docs/screenshots/time-picker/{light,dark}.png` (760×350; left
  column Meeting start focused — accent ring + primary hour pill, Daily cutoff
  in 12-hour clock, Small/Large sizes; right column Reminder second-precision
  h12, Locked disabled, Late arrival invalid with error; both schemes reviewed
  by eye).
- Demo: `gallery/src/demos/time-picker.tsx` sits in the Fields card (between
  DatePicker and Select; hint starts with `DatePicker · TimePicker`):
  side-by-side Meeting start (controlled 24-hour) and Daily cutoff (controlled
  12-hour) with a status line `Meeting start … · Daily cutoff …`. Gallery tests
  assert the initial status, focus the hour and type `"10"` to update to
  `Meeting start 10:30`, then press the Daily cutoff PM segment and `a` to
  update `Daily cutoff 05:45`. Gallery headless height 5060→5160, web
  screenshot 1100×4740→4860; gallery light/dark recaptured and the footer
  checked unclipped.
