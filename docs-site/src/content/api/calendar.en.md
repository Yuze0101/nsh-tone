---
title: Calendar
description: "ToneCalendar — Tone UI's date and range calendar on nsh/base Calendar + looks/calendar.ts: paper-card and plain frames, a 304pt grid of 38×36 cells, primary selected pills, soft range band, today dot, month and year views, disabled matchers, keyboard navigation, custom weekday/month labels and renderItem."
order: 38
group: core
---

# Calendar

`ToneCalendar` wraps `nsh/base` `Calendar` with the look from `calendarLook`
in `looks/calendar.ts`. The base owns all calendar behavior and state: a
controlled or uncontrolled single date or date range, `defaultMonth`,
`numberOfMonths` side by side, `firstDayOfWeek`, `disabledMatcher`,
`yearRange`, the shown month and views (day grid, twelve-month picker,
twenty-year pager), Previous/Next month and page turns, range ends and
hover/keyboard previews, arrows/Home/End/PageUp/PageDown/Shift+PageUp/
PageDown, Enter/Space picks, ISO date screen-reader labels and selected /
disabled states. The Tone layer adds:

- **Paper-card / plain frame**: `variant="card"` (default) uses
  `tone-bg-card`, a 1px `tone-border`, `radii.lg` (16pt,
  `borderCurve: "continuous"`), the `shadowCard` elevation and 12pt padding;
  `variant="plain"` drops background, border, radius, shadow and padding,
  keeping 8pt spacing for popovers and embeds. The default root is 304pt wide
  and widens with months (`304 + 286 × (months − 1)`, 590pt for two);
  `style` can override width and height.
- **Grid and sizing**: the 278pt content width is seven **38×36pt** columns
  with six 2pt gaps; the weekday header and day rows share the same height.
  The 36pt header gives Previous/Next 76pt hit areas (68pt content plus 4pt
  padding each side); with one month the arrows sit at the ends and the
  month/year toggles pair in the middle, while multi-month headers spread
  the month titles. Day text is 13pt / weight 500 / 18pt line height;
  weekdays are 12pt / 500 in `tone-ink-muted`. Month and year picker views
  reuse the same cell recipe (three months per row, five years per row); the
  card height follows the view's rows.
- **States**: the selected day (single date, range starts/ends, the shown
  month/year and the open view's toggle) is a `tone-primary` pill with 10pt
  radius and `tone-ink-on-primary` text; hover never covers the selected
  fill. Range middles are square `tone-bg-selected` cells with `tone-ink`
  text. In a half-picked range preview, middles are square `tone-bg-hover`
  cells and the preview end is a 10pt-rounded soft pill. Unselected items use
  `enabled:hover:bg-tone-bg-hover` and `active:bg-tone-bg-active`; disabled
  days are `disabled:opacity-45` and inert; days of the surrounding months are
  `tone-ink-faint`; today's digit is weight 600 with a 4pt `tone-accent` dot
  beneath; keyboard focus draws a 2pt `tone-control-accent` outline at 2pt
  offset; colour transitions turn off under reduced motion.
- **Default content**: Previous/Next draw ToneIcon `chevron-right` (the
  previous one rotated 180°); weekdays show short names; days show digits
  with today's dot; month/year toggles and month/year view items show full
  month names or the year. `weekdays` / `months` replace visible labels
  (falling back per index to English defaults); `renderItem` takes over all
  item content while Tone cells and state styling stay.
- **Behavior (base)**: controlled `value` + `onChange({ value })` or
  uncontrolled `defaultValue`; values are ISO dates `"YYYY-MM-DD"`, range
  pairs `[start, end]` (half pick `[start, null]`, empty `null`) or `null`.
  With `range`, the first press starts a range and fires
  `onChangeStart({ value })`; the second finishes it and fires
  `onChange({ value })`. Pressing an earlier day starts again. Header month
  and year toggles open the month/year views; picking a month or year
  returns to the day view (it changes the shown page, not the value).
  Previous/Next turn the month in the day view and twenty years per page in
  the year view. `disabledMatcher` accepts weekday arrays (0 Sunday … 6
  Saturday), `{ before?, after? }`, `{ from?, to? }`, or a
  `(iso) => boolean` predicate; disabled days cannot be picked or focused.
  `numberOfMonths` shows months side by side (with month-name titles).
  `yearRange` `[start, end)` bounds the year pages (default current year ±
  50).
- **Accessibility**: the root takes `accessibilityLabel`; arrows default to
  "Previous month" / "Next month" screen-reader names (overridable); month
  and year toggles and picker items expose the base's numeric labels (e.g.
  "10", "2026"); multi-month titles are `Header`s ("10 2026"); days are
  buttons labelled with ISO dates (`2026-10-15`) with selected / disabled
  state; weekdays are `columnheader`s (numeric base labels 0–6).

## Usage

```tsx
import { signal } from "nsh";
import { ToneCalendar } from "nsh-tone";

const day = signal<string | null>("2026-10-15");
const span = signal<[string | null, string | null]>(["2026-10-06", "2026-10-14"]);

<ToneCalendar
  defaultMonth="2026-10-15"
  value={day()}
  accessibilityLabel="Pick a date"
  onChange={({ value }) => day.set(value as string | null)}
/>

<ToneCalendar
  range
  defaultMonth="2026-10-15"
  value={span()}
  onChange={({ value }) => span.set(value as [string | null, string | null])}
  onChangeStart={({ value }) => span.set(value as [string | null, string | null])}
/>

<ToneCalendar
  defaultMonth="2026-10-15"
  firstDayOfWeek={1}
  disabledMatcher={[0, 6]}
  previousAccessibilityLabel="Previous month"
  nextAccessibilityLabel="Next month"
/>

<ToneCalendar numberOfMonths={2} defaultMonth="2026-10-15" defaultValue="2026-10-20" />
<ToneCalendar variant="plain" defaultMonth="2026-10-15" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `CalendarValue` | — | Controlled value: ISO date, `[start, end]` for range, or `null` |
| `defaultValue` | `CalendarValue` | — | Initial value when uncontrolled |
| `defaultMonth` | `string \| null` | today's month | Month shown first without a value (any ISO date in it); a value's month comes first |
| `range` | `boolean` | `false` | Range picking: first press starts (`onChangeStart`), second completes (`onChange`) |
| `numberOfMonths` | `number` | `1` | Months side by side (at least 1); the default frame widens and titles show month names |
| `firstDayOfWeek` | `number` | `0` | First weekday: 0 Sunday … 6 Saturday |
| `disabledMatcher` | `DateMatcher \| null` | — | Disabled dates: weekday array, `{before?, after?}`, `{from?, to?}`, or `(iso) => boolean` |
| `yearRange` | `[number, number] \| null` | current year ±50 | Years `[start, end)` paged through in the year view |
| `variant` | `"card" \| "plain"` | `"card"` | Paper card or frameless (popovers/embeds) |
| `weekdays` | `readonly string[]` | `Su…Sa` | Short weekday labels starting Sunday; per-index fallback to English |
| `months` | `readonly string[]` | `January…December` | Month names 1–12; per-index fallback to English |
| `renderItem` | `(entry: CalendarEntry) => JSX.Element` | built-in drawing | Custom item content; Tone cell/state classes still apply |
| `previousAccessibilityLabel` | `string \| null` | `"Previous month"` | Reader name for Previous (`null` also falls back to the default) |
| `nextAccessibilityLabel` | `string \| null` | `"Next month"` | Reader name for Next (`null` also falls back to the default) |
| `accessibilityLabel` | `string` | — | Reader name for the calendar root |
| `onChange` | `(event: { value: CalendarValue }) => void` | — | The user completed a value (a day or a range's end) |
| `onChangeStart` | `(event: { value: CalendarValue }) => void` | — | Range mode: a range started (or restarted) as `[start, null]` |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the root style (overrides default width/height) |
| `class` | `string` | — | Extra classes on the root |
| `testID` | `string` | — | Root test id |

## States and tokens (measured)

| Part | Rule / light / dark |
|---|---|
| Card frame | `tone-bg-card` `#ffffffff` / `#171719ff`; 1px `tone-border` `#e8e8ebff` / `#262629ff`; 16pt radius; `shadowCard` elevation |
| Plain frame | No background/border/radius/shadow/padding; width, height and spacing stay |
| Selected day / range ends | `tone-primary` `#09090bff` / `#fafafaff`, 10pt radius; text `tone-ink-on-primary` `#ffffffff` / `#0a0a0bff`; hover keeps the selected fill (`aria-selected:` outranks hover) |
| Range middle | `tone-bg-selected` `#09090b0f` / `#ffffff1a`, square; text `tone-ink` `#09090bff` / `#fafafaff` |
| Half-range preview middle / end | `tone-bg-hover` `#09090b0a` (dark hover token); middle square, end 10pt rounded |
| Normal / hover / active | Text `tone-ink`; hover `tone-bg-hover`; active `tone-bg-active`; no colour transition under reduced motion |
| Typography | Days 13pt / 500 / 18pt line height; weekdays 12pt / 500 / `tone-ink-muted` `#505056ff` / `#b4b4baff` |
| Today | Weight 600 digit plus a 4pt `tone-accent` dot centred beneath |
| Outside / disabled | Outside days `tone-ink-faint` `#64646bff` / `#94949bff`; disabled items `opacity: 0.45`, inert and unfocusable |
| Focus | `focus-visible:` 2pt `tone-control-accent` outline at 2pt offset |
| Grid / sizing | Root 304pt (two months 590pt); 12pt padding; 7 × 38×36pt cells with 2pt gaps; header items 36pt tall with 76pt arrow hit areas; October 2026 (five weeks) card 296pt tall, plain 270pt |

## Accessibility and keyboard

- The root is named by `accessibilityLabel`; weekdays are `columnheader`s
  (numeric base labels 0–6, visible short names drawn by Tone); days are
  buttons labelled with ISO dates (`2026-10-15`) exposing selected /
  disabled; header arrows default to "Previous month" / "Next month",
  overridable via `previousAccessibilityLabel` / `nextAccessibilityLabel`;
  month/year toggles are buttons with numeric labels ("10", "2026");
  multi-month titles are `Header`s ("10 2026").
- **Tab order**: Previous, month toggle, year toggle, Next, then the day
  grid's single Tab stop (the selected day, else today, else the first
  enabled day). Month and year views are each one Tab stop (on the shown
  month/year).
- **Day keys**: arrows move a day or week; Home / End go to the week's ends;
  PageUp / PageDown move a month; Shift+PageUp / PageDown a year; moving
  past the shown months turns them; Enter / Space picks; disabled days are
  skipped and never focused.
- **Month/year keys**: arrows move a month, a year or a row; Home / End go
  to the row ends; PageUp / PageDown page by twenty years in the year view;
  Enter / Space picks and returns to the day view.
- **Range**: after a start, moving the mouse or keyboard previews the range
  (soft middles and end); a second Enter/Space or click completes it.

## Audit and verification

- Component tests: `tests/components/calendar.test.tsx` — 4/4 (entries
  `tests/components/entries/calendar.tsx` and
  `tests/components/entries/calendar-keyboard.tsx`):
  - Structure/geometry/labels (light 1100×1700): card 304×296; plain
    304×270 with no background/radius/border/shadow; card `#ffffffff` /
    corner radii `[16×4]` / 1pt `#e8e8ebff` border / shadow present; header
    278pt wide with four 36pt-tall children, first/last arrow items 76pt
    flush with the header ends; 42 cells of 38×36pt (7 columns × 5 weeks)
    with first-row x offsets `[0,40,80,120,160,200,240]`; two-month card
    590×296 with 14 columnheaders and `Header` titles `["10 2026", "11
    2026"]`; Chinese custom weekday/month labels; selected day background
    `#09090bff`, 10pt radius, text `#ffffffff` / 13pt / 500 / 18pt line
    height; normal day ink `#09090bff`, outside `#64646bff`, weekdays 12pt /
    500 / `#505056ff`; today (in the current system month) is weight 600 with
    exactly one 4×4 dot in the lower half of its cell; disabled matcher
    array `[0,6]`, `{after}`, function predicate and `{from,to}` set the
    right per-day disabled states; custom `renderItem` draws `<M10 2026>`,
    ★ and digits while keeping the selected primary fill and white text.
  - Interaction (light linux): pressing day 20 yields `single:2026-10-20`
    and `changes=basic:2026-10-20`; hovering the selected day keeps its
    primary fill; Next/Previous turn the header to 2026-11 / 2026-10
    without changing the value; the month toggle opens months 1–12 (two
    selected buttons: the toggle and the shown month), picking 9 returns to
    `September2026` with the value unchanged; the year toggle opens
    `2016..2035` (the 2026 toggle and 2026 cell selected), Next pages to
    `2036..2055` (only the header year toggle selected), Previous returns,
    picking 2027 shows `September2027`, and pressing day 21 reports
    `single:2027-09-21` with selected styling moved; range: initial 6–14
    has `#09090bff` rounded ends and `#09090b0f` square middle on day 8
    with ink text, reader selected true for 6–14; pressing day 20 starts a
    range (`starts` records `["2026-10-20",null]`, `changes` unchanged, old
    range cleared); hovering day 23 previews 21/22 as square `#09090b0a`
    and 23 as 10pt-rounded `#09090b0a`, day 24 clear, preview text ink;
    pressing day 23 completes `range:["2026-10-20","2026-10-23"]` with
    21/22 `#09090b0f` square, 20/23 primary and white text on 23; pressing
    earlier day 18 restarts (`starts` appends `["2026-10-18",null]`,
    `changes` unchanged) and day 22 completes
    `range:["2026-10-18","2026-10-22"]` with soft 19/20/21 and primary 22;
    disabled days (weekends, function day 13, interval 10–12, `after` day
    20) reject with `ERR_NSH_TEST_DISABLED` without changing the value while
    enabled days report; custom `renderItem` arrows `Next month` /
    `Previous month` page and switch `M10` ⇄ `M11`, and pressing day 16
    reports `render:2026-10-16` with selected styling moved.
  - Keyboard (`calendar-keyboard`, linux 700×700): five Tabs reach the day
    grid stop (day 15); Right + Space picks `2026-10-16`; PageDown shows
    `November2026` with the value unchanged, Enter picks `2026-11-16`; Home
    + Space picks Sunday `2026-11-15`; End + Space picks Saturday
    `2026-11-21`; Shift+PageUp jumps to `November2025` without picking and
    Shift+PageDown returns to `November2026`.
  - Live dark scheme (light linux 1100×1700 → toggle scheme): card background
    becomes `#171719ff`, border `#262629ff`; selected day background
    `#fafafaff` with `#0a0a0bff` text; normal text `#fafafaff`, weekdays
    `#b4b4baff`, outside `#94949bff`; range ends `#fafafaff`, middle
    `#ffffff1a` square with `#fafafaff` text; hovering the selected day
    keeps `#fafafaff`.
- Guards: `node --test tests/look-guard.test.ts` passes (`looks/calendar.ts`
  uses only tokens, finishes and token classes, no colour literals);
  `node scripts/tone.mjs audit` passes (new files 0 violations; gallery
  demo/shot ≥12pt and use helpers).
- Screenshots: `docs/screenshots/calendar/{light,dark}.png` (760×410; left:
  a paper card with single day 2026-10-15 selected; right: range
  2026-10-06 to 2026-10-14 with primary pills at the ends and a soft band
  between; both show October 2026, header arrows and the centred "October
  2026" toggle pair).
- Demo: `gallery/src/demos/calendar.tsx` lives in the Fields card (between
  OTP and Select; hint updated to `Calendar · OTP · …`): a controlled
  single-date calendar with a side readout and Oct 15 / Clear buttons;
  gallery tests assert initial `2026-10-15`, pressing day 20 updates to
  `2026-10-20`, Clear shows `No date`, Oct 15 resets, opening the month view
  and picking September shows `September2026`, and picking day 15 updates to
  `2026-09-15`. Gallery headless height 4640→4960 and web screenshot
  1100×4320→4640; gallery light/dark screenshots recaptured and the Fields
  card and footer verified unclipped.
