---
title: OTP Input
description: "ToneOtpInput — Tone UI's one-time-code input on nsh/base OtpInput + looks/otp.ts: recessed digit cells, even groups, accent focus outline, stronger filled cells, danger borders and error row, masked bullets, numeric/alphanumeric filtering, full-width normalisation, paste/autofill, onComplete and sm/md/lg sizes."
order: 37
group: core
---

# OTP Input

`ToneOtpInput` wraps `nsh/base` `OtpInput` with the look from `otpInputLook`
in `looks/otp.ts`. The base puts one transparent native field over the cells
and owns all behavior: typing, Backspace, paste/system code autofill,
`numeric`/`alphanumeric` filtering and upper-casing, masked bullets, even
`groups`, the blinking caret at the end, a single screen-reader text field
and `onComplete`. The Tone layer adds:

- **Recessed digit cells**: each cell has a 1px `tone-border-control`,
  `tone-bg-input` background, `radii.md` (10pt) radius and `inputTrough` inset
  shadow. Filled cells (`data-filled`) strengthen to `tone-border-strong` on
  `tone-bg-subtle`; the cell taking the next character (`focus:`) draws a
  `tone-control-accent` border, `tone-bg-surface` background and a 2pt,
  1pt-offset `tone-control-accent/35` outline halo. On `invalid`, those
  accents become `tone-danger` (red border, `tone-danger/45` outline).
  `transitionStyle` animates border/background/outline colour and turns off
  under reduced motion.
- **Sizes and groups**: `size="sm" | "md" | "lg"` gives **34×40 / 40×48 /
  48×56pt** cells and **19 / 21 / 25pt** digits (weight 600, line-height =
  font size, `tabular-nums`, `tone-ink`); cell gaps are 6 / 8 / 10pt and the
  group gap is cell gap + 4 (10 / 12 / 14pt). `groups` sets the number of
  groups (default 1); the base splits cells as evenly as possible (`length=6,
  groups=2` → 3+3; `length=4, groups=2` → 2+2, earlier groups take the
  remainder). The root lays out in one row, sizes itself to its cells, and
  dims to 50% opacity when `disabled`.
- **Caret**: 2pt wide, about 1.05× the font size tall, radius 1, in
  `tone-control-accent` (`tone-danger` when invalid); the base blinks it
  natively and holds it steady briefly after each edit, still under reduced
  motion.
- **Label and hints**: matches the ToneField family: `label` is a 13pt medium
  label above; `required` appends ` *`; `description` is a 12pt muted help
  line; a non-empty `error` marks every cell danger and shows a `role="alert"`
  row with a `circle-alert` icon (replacing the description); `error={true}`
  or `invalid` marks danger without a message; clearing the error restores
  the description.
- **Behavior (base)**: controlled `value` + `onChange({ value })` or
  uncontrolled `defaultValue`; an app-set `value` displays verbatim and never
  fires callbacks. `validationType="numeric"` (default) takes digits only
  (full-width digits normalise to ASCII, other characters are dropped, typing
  past `length` is ignored); `"alphanumeric"` also takes ASCII letters and
  upper-cases them. Backspace removes the last character; pasting/autofill
  with `length` or more digits (e.g. `"Your code is 123-456"`) replaces the
  code with the first `length` digits. `onChange` reports each user edit,
  followed by `onComplete` when an edit fills the last cell. With `masked`,
  filled cells show `•` and the field is secure (readers do not read the
  code); `disabled` blocks focus/editing and reports disabled; `onFocus` /
  `onBlur` pass through.

## Usage

```tsx
import { signal } from "nsh";
import { ToneOtpInput } from "nsh-tone";

const code = signal("");

<ToneOtpInput
  label="Verification code"
  description="6-digit code from your authenticator"
  required
  length={6}
  groups={2}
  value={code()}
  accessibilityLabel="Verification code, 6 digits"
  onChange={({ value }) => code.set(value)}
  onComplete={({ value }) => verify(value)}
/>

<ToneOtpInput label="Backup code" length={4} groups={2} validationType="alphanumeric" />
<ToneOtpInput label="PIN" length={4} masked defaultValue="2468" accessibilityLabel="PIN" />
<ToneOtpInput label="Confirm code" length={4} error="Code does not match" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `length` | `number` | required | Number of cells (one character each) |
| `validationType` | `"numeric" \| "alphanumeric"` | `"numeric"` | Digits (number pad) or letters and digits (letters upper-cased) |
| `value` | `string \| null` | — | Controlled code (shown verbatim); pair with `onChange` |
| `defaultValue` | `string \| null` | — | Initial code when uncontrolled |
| `masked` | `boolean` | `false` | Filled cells show bullets and the field is secure |
| `disabled` | `boolean` | `false` | No focus/editing; root 50% opacity, reader reports disabled |
| `groups` | `number` | `1` | Number of groups (at least 1, at most one per cell), split evenly |
| `label` | `string` | — | Visible label above; `required` appends ` *` |
| `description` | `string` | — | Help line, visually replaced by an error message when present |
| `error` | `string \| boolean \| null` | — | Non-empty string shows the error row and marks danger; `true` marks only; `false`/`null` clears |
| `invalid` | `boolean` | `false` | Marks danger independently (no message) |
| `required` | `boolean` | `false` | Appends ` *` to the label (visual only) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Cells 34×40 / 40×48 / 48×56pt; digits 19 / 21 / 25pt |
| `onChange` | `(event: { value: string }) => void` | — | The user changed the code (typing, deleting, paste, autofill) |
| `onComplete` | `(event: { value: string }) => void` | — | After `onChange` when a user edit filled the last cell |
| `onFocus` / `onBlur` | `() => void` | — | The input took/lost keyboard focus |
| `accessibilityLabel` | `string \| null` | — | Reader name; falls back to `label`, then `"Verification code"` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Extra style on the outer label/cells/help column |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the cells root style (can override the look) |
| `class` | `string` | — | Extra classes on the cells root |
| `testID` | `string` | — | Field/input root id; label `${testID}-label`, error `${testID}-error`, description `${testID}-description` |

## States and tokens (measured)

| Part | Rule / light / dark |
|---|---|
| Base cell | 1px `tone-border-control`, `tone-bg-input`, `radii.md` (10), `inputTrough` inset shadow |
| Filled cell | `tone-border-strong` border + `tone-bg-subtle` background (`data-filled:`) |
| Active cell | `tone-control-accent` border + `tone-bg-surface` background + 2pt `tone-control-accent/35` outline at 1pt offset (`focus:`) |
| Invalid | All cells `tone-danger` border; active cell adds a 2pt `tone-danger/45` outline; error row icon/text `tone-danger-ink` |
| Disabled | Root `opacity: 0.5` (`effectiveOpacity` 0.5) |
| Digits | `tone-ink` (light `#09090bff` / dark `#fafafaff`), weight 600, tabular-nums, line-height = font size; 21pt (md) / 19pt (sm) / 25pt (lg) |
| Caret | 2pt wide, radius 1, `tone-control-accent` (`tone-danger` when invalid), height ≈ font × 1.05, native blink |
| Size/gaps | sm 34×40 gap 6/group 10; md 40×48 gap 8/group 12; lg 48×56 gap 10/group 14; radius 10pt for all |

## Accessibility and keyboard

- Readers find **one** text field named by `accessibilityLabel ?? label ??
  "Verification code"` with the code as its value; the cells are hidden.
  `masked` makes it a secure field (code not read). Pass a descriptive
  `accessibilityLabel` with the length (e.g. "Verification code, 6 digits").
- `disabled` reports disabled and refuses input; the active cell outline and
  caret provide visual focus.
- Keyboard input is the platform's: numeric mode shows the number pad on
  phones and offers one-time-code autofill (iOS `oneTimeCode`, Android
  `smsOTPCode`); alphanumeric shows the full keyboard and auto-capitalises.
  The caret stays at the end; Backspace deletes the last character; Home/End
  and other text navigation stay native.
- Error rows use `role="alert"`. The error view is not currently linked via
  `accessibilityDescribedBy` (NSH needs a ViewRef); readers announce it via
  the alert.

## Audit and verification

- Component tests: `tests/components/otp-input.test.tsx` — 3/3 (entry
  `tests/components/entries/otp-input.tsx`):
  - Structure/geometry/state (light touch 1000×720): labels/hints/error/status
    text; md 6 cells groups=2 at `[0,48,96,148,196,244]` (gap 8 inside, 12
    between groups), single group at `[0,48,96,144,192,240]`, sm 4 cells
    34×40 gap 6 at `[0,40,80,120]`, lg 4 cells 48×56 groups=2 at
    `[0,58,120,178]`; digit spans 21pt/600/line-height 21/`#09090bff`, sm
    19pt, lg 25pt; masked shows `••••` while the field value stays `2468`,
    toggling shows `2468` then returns to bullets; error row role alert with
    text/description hide-restore, `error=true` keeps the description;
    reader names ("Verification code, 6 digits", "Backup code, 4
    characters"), disabled node + root opacity (0.5 disabled / 1 normal),
    disabled typing rejects as `not editable` keeping 1234; switching to dark
    turns digit colour live to `#fafafaff`.
  - Interaction (light touch): typing `1a2` → `12`
    (`changes=basic:1|basic:12`, `events=basic:focus`); full-width `３４` →
    `1234`; Backspace → `123`; typing `45` → `12345`, `6` → `123456` firing
    `completes=basic:123456`; typing `7` at length changes nothing; app-set
    `999999` and clearing fire no user callbacks; after focusing, pasting
    `"Your code is 123-456"` yields `123456` and fires `onComplete` again;
    alphanumeric `ab12cd` → `AB12` with changes `alnum:A|AB|AB1|AB12` and
    `completes` appending `alnum:AB12`.
  - Desktop linux: empty typing focuses (`basic:focus`), Tab leaves
    (`basic:focus|basic:blur`), typing `12` refocuses with the right value.
- Guards: `node --test tests/look-guard.test.ts` passes (the new look uses
  only tokens/finishes and token classes); `node scripts/tone.mjs audit`
  passes (new files 0 violations; gallery demo/shot use ≥12pt and helpers).
- Screenshots: `docs/screenshots/otp-input/{light,dark}.png` (760×310; first
  row a 6-digit 3+3 code with defaultValue `384`, fourth cell focused with
  outline, and Large 4-digit grouped `42`; second row sm masked PIN `2468`,
  alphanumeric Backup code `A1`, and Confirm code in red with
  `Code does not match`).
- Demo: `gallery/src/demos/otp-input.tsx` inside the Fields card (between
  NumberField and Select; hint adds `OTP`); gallery tests assert the initial
  `Enter the 6-digit code`, typing `123` → `3 of 6 digits`, typing `a456`
  (letters ignored) → `Complete: 123456` with value `123456`, and Clear
  emptying the field and restoring `Enter the 6-digit code`. Gallery
  headless height 4460→4640; web screenshot 1100×4160→4320; gallery light and
  dark screenshots recaptured.
