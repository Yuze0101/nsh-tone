---
title: Number Field
description: "ToneNumberField — Tone UI's numeric stepper on nsh/base NumberInput + looks/number-field.ts: recessed well, flush −/+ steppers (28/32/38pt pointer, 44pt touch), controlsRight column, prefix/suffix, sm/md/lg, alignment, label/description/error, preserving native stepping, localized number typing, bounds clamping and spinbutton semantics."
order: 36
group: core
---

# Number Field

`ToneNumberField` wraps `nsh/base` `NumberInput` with the look from
`numberFieldLook` in `looks/number-field.ts`. The base owns all numeric
behavior: controlled/uncontrolled values, `min`/`max`/`step`, localized
number entry (full-width digits/sign/point, U+2212 minus, decimal comma),
keyboard stepping (Up/Down, Page Up/Down by ten), buttons that never steal
focus, clamping on blur/Enter, and the `spinbutton` role/name/value plus
screen-reader increment/decrement actions. The Tone layer adds:

- **Recessed well**: `tone-bg-input` background, 1px `tone-border-control`,
  10pt radius (`radii.md`), `elevation.inputTrough` inset shadow and colour
  transitions, clipped by `overflow: hidden`. Hovering (not disabled/invalid)
  uses `tone-border-hover`; focus-within draws a `tone-control-accent` edge
  plus the 3pt `inputFocusRing` halo; `error`/`invalid` switches to the
  `tone-danger` edge and `dangerFocusRing`; disabled is 50% opacity while
  read-only keeps normal appearance (its buttons are disabled by the base).
- **Flush steppers**: `−` on the left and `+` on the right (with
  `controlsRight`, a right-hand column with `+` above `−`). Buttons are flush
  with the well at full inner height; widths are **28 / 32 / 38pt** on pointer
  (sm/md/lg) and **44pt** hit width on touch; glyphs are 14 / 16 / 18pt at
  weight 500 in `tone-ink-muted`. Token state classes give
  `enabled:hover:bg-tone-bg-hover`, `active:bg-tone-bg-active`,
  `disabled:opacity-45` and `transition-colors`, disabled under reduced motion.
  At `min`/`max`, or when the input is disabled/read-only, the affected button
  is disabled and refuses presses (`ERR_NSH_TEST_DISABLED` in tests).
- **Sizes**: `size="sm" | "md" | "lg"` gives **32 / 36 / 42pt** heights (Tone
  `controlH*`); input text is 13pt (15pt `text.base` for lg), uses
  `tabular-nums`, and is centred by default — `align` selects `"start" |
  "center" | "end"`. `size`/`align` are read reactively by the look.
- **prefix / suffix**: strings render in 13pt `tone-ink-muted` with 8pt
  horizontal padding on either side of the input (between the decrement button
  and the field, and the field and increment button; with `controlsRight`,
  between the field and the button column). JSX passes through untouched so
  callers style it and may place interactive elements (the base propagates
  disabled).
- **Label and hints**: `label` renders a 13pt medium label above; `required`
  appends ` *`. `description` shows as a 12pt muted line; a non-empty string
  `error` (or `error={true}` / `invalid`) marks the well invalid and replaces
  the description with a `role="alert"` row carrying a `circle-alert` icon in
  `tone-danger-ink`. Clearing the error restores the description.
- **Controlled/uncontrolled**: `value` + `onChange({ value })`, or
  `defaultValue`; `value` is `number | null` (`null`/empty is an empty field).
  As in the base, passing a number hands ownership to the app and passing
  `null` later clears the field. `onChange` reports the number the field reads
  as while typing, stepping, via screen-reader actions and on blur clamping
  (typed text may briefly sit outside `min`/`max`). `onSubmit({ value })`
  reports the clamped value on Enter; `onFocus`/`onBlur` pass through with
  clamping done before `onBlur`. Like the base, `controlsRight` is read once
  at creation; other appearance/state props are reactive.

## Usage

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

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number \| null` | — | Controlled value; number or `null` (empty), paired with `onChange` |
| `defaultValue` | `number \| null` | — | Initial value when uncontrolled (empty by default) |
| `min` / `max` | `number \| null` | — | Step and commit bounds; when `max < min` the base uses `min` |
| `step` | `number` | `1` | Amount per step (Page Up/Down: 10 steps); non-positive/non-finite falls back to 1 in the base |
| `placeholder` | `string` | — | Text while empty, also the reader-name fallback with no label |
| `label` | `string` | — | Visible label above; `required` appends ` *` |
| `description` | `string` | — | Help line, visually replaced by an error message when present |
| `error` | `string \| boolean \| null` | — | Non-empty string shows the error row and marks invalid; `true` marks invalid only; `false`/`null` clear |
| `invalid` | `boolean` | `false` | Marks invalid independently (no message) |
| `required` | `boolean` | `false` | Appends ` *` to the label (visual only; the base has no required state) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Heights 32 / 36 / 42pt, glyphs 14 / 16 / 18pt |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Input text alignment |
| `controlsRight` | `boolean` | `false` | Stack `+` over `−` in a column on the right; fixed at creation |
| `prefix` / `suffix` | `string \| JSX.Element` | — | Content beside the input; strings get the muted style, JSX renders as given |
| `disabled` | `boolean` | `false` | Disables input and steps; 50% opacity, reader reports disabled |
| `readonly` | `boolean` | `false` | Selectable/copyable but not editable/steppable; buttons disabled, no dimming |
| `onChange` | `(event: { value: number \| null }) => void` | — | Number read from the field changed (typing, stepping, reader actions, blur clamp) |
| `onSubmit` | `(event: { value: number \| null }) => void` | — | Enter: value clamped to `min`/`max` |
| `onFocus` / `onBlur` | `() => void` | — | Field gained/lost focus (`onBlur` after clamping) |
| `accessibilityLabel` | `string \| null` | — | Reader name; falls back to `label`, then `placeholder` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Extra style on the outer label/field/help column |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the well frame style (can override the look) |
| `class` | `string` | — | Extra classes on the well frame |
| `testID` | `string` | — | Field/well id (works with `app.value`/`app.type`); label `${testID}-label`, decrement `${testID}-decrement`, increment `${testID}-increment`, error `${testID}-error`, description `${testID}-description` |

## States and tokens (measured)

| Part | Rule / light / dark |
|---|---|
| Well | `tone-bg-input` + 1px `tone-border-control` + `radii.md` (10) + `inputTrough` inset shadow; light `#ffffffff` / border `#8c8c91ff`, dark `#121213ff` / border `#6d6d73ff` |
| Hover | Border `tone-border-hover` (light `#717176ff`); suppressed when disabled/invalid |
| Focus | Border `tone-control-accent` + 3pt `inputFocusRing` (light border `#09090bff`, halo `#09090b29`) |
| Invalid / invalid focus | Border `tone-danger` (light `#ce2d32ff`, dark `#cb3c41ff`) + `dangerFocusRing`; error row icon/text `tone-danger-ink` |
| Disabled / read-only | Disabled `opacity: 0.5`; read-only stays 1 (buttons disabled) |
| Stepper glyphs | `tone-ink-muted` (light `#505056ff`, dark `#b4b4baff`), weight 500, 14 / 16 / 18pt, line-height = font size |
| Stepper states | Hover `tone-bg-hover`, active `tone-bg-active`, at bounds/disabled/read-only `opacity: 0.45`; `transition-colors`, removed under reduced motion |
| Prefix/suffix | 13pt, weight 400, `tone-ink-muted`, 8pt horizontal padding |
| Stepper widths | 28 / 32 / 38pt pointer (sm/md/lg), 44pt touch; the `controlsRight` column matches the width with each button taking half the height |

## Accessibility and keyboard

- The inner native input is a `spinbutton`: reader name is
  `accessibilityLabel ?? label ?? placeholder`, value/text come from the base
  and `disabled` is reported; the `*` for `required` is visual only.
- Stepper buttons are hidden from screen readers (like native number inputs);
  readers step through the spinbutton's increment/decrement actions. The
  buttons are not Tab stops and never take focus from the field.
- While editing: **Up/Down** step once, **Page Up/Page Down** step ten times;
  **Home/End** stay with the caret. Button presses and reader actions match
  the keys; the affected button is disabled at `min`/`max`. Entry accepts
  full-width digits/sign/point, U+2212 minus and decimal commas; leaving the
  field or pressing Enter clamps out-of-range values and fires `onChange`.
- Error rows use `role="alert"`. The error view is not currently linked via
  `accessibilityDescribedBy` (NSH needs a ViewRef); readers announce the
  focusable field's name/value and the alert's error text.

## Audit and verification

- Component tests: `tests/components/number-field.test.tsx` — 3/3 (entry
  `tests/components/entries/number-field.tsx`):
  - Light touch 1000×760: labels/hints (`Tickets *`, `Up to 10 per order`,
    `Must be positive`, `Whole units only`, …) and the order
    `Price|−|$|USD|+|Temperature|°C|+|−`; `spinbutton` names/values (Tickets 2,
    Price 19.95, Disabled 5 & disabled, Locked 7, Quantity 0); heights
    32/36/42, touch 44pt stepper centres at both edges, `controlsRight` `+`
    above `−` in a right column; light background/border/radius/inset shadow,
    16pt/500 glyphs (sm 14, lg 18), 13pt `#505056ff` affixes, disabled opacity
    0.5, read-only 1; invalid `#ce2d32ff` + `role=alert` + description
    hide/restore, `error={true}` marks only; switching to dark gives border
    `#6d6d73ff`, invalid border `#cb3c41ff`, glyphs/affixes `#b4b4baff`.
  - Interaction: `−` steps Tickets 2→1; at min the button is disabled and a
    press rejects with `ERR_NSH_TEST_DISABLED`; `+` returns to 2. External
    `Set 42` → 42; focusing (`basic:focus`) then submit clamps to 10 (`changes`
    begins `basic:1|basic:2|basic:10`, `submits=basic:10`; at max `+` is
    disabled and rejects). External `null` clears the field. Price `+` steps
    19.95 → 20.00 (readout 20); clear → null; typing `2,5` reports 2.5 and `+`
    gives 2.55; full-width `－１２。５` reports -12.5 and submit clamps to 0
    (`price:0`). Uncontrolled Free: after clear, typing `1.25` reports
    `free:null|free:1|free:1.2|free:1.25`; typing `2,5` displays `2,5` and `+`
    yields `3,0` reporting `free:2|free:2.5|free:3`. `controlsRight` empty `+`
    → 0.5, `−` → 0.0; Small 0→1, Large 10→20, external Price 5.5;
    disabled/read-only typing rejects as `not editable` with the value
    unchanged, and their stepper presses reject with `ERR_NSH_TEST_DISABLED`.
  - Desktop linux/light 1000×760: pointer stepper centres match 28/32/38pt
    widths (sm/md/lg); focusing via empty typing logs `basic:focus`, border
    `#09090bff` with 3pt halo; Up/Down/Page Up/Page Down produce 3→2→10→1;
    typing `9` yields out-of-range 19, Tab clamps to 10 on blur logging
    `basic:focus|basic:blur`, restoring border `#8c8c91ff` and dropping the
    halo; hover gives border `#717176ff` (disabled does not hover); focusing
    the invalid field gives `#ce2d32ff` and a 3pt danger halo.
- Guards: `node --test tests/look-guard.test.ts` passes (the new look uses
  only tokens/finishes, no colour literals); `node scripts/tone.mjs audit`
  passes (gallery demo/shot use ≥12pt and tokens/font helpers).
- Screenshots: `docs/screenshots/number-field/{light,dark}.png` (760×290;
  two rows of seven fields: required Tickets with description, Price
  `$`/`USD`, Temperature `°C` + `controlsRight`, Small, Large (start-aligned
  with `Qty`), Quantity invalid red well + error row, Locked disabled at 50%).
- Demo: `gallery/src/demos/number-field.tsx` inside the Fields card (between
  Input and Select; section hint adds `NumberField`); gallery tests assert the
  initial error `Must be at least 1`, `Tickets 2 · Price 19.95 · Temp empty ·
  Qty 0`, stepping Tickets/Price/Temp/Quantity to `Tickets 3 · Price 20 · Temp
  0.5 · Qty 1`, then the error clearing and `Whole units only` appearing.
  Gallery test height becomes headless 4460, web screenshot 1100×4160.
