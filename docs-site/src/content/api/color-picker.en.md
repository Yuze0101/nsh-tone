---
title: Color Picker
description: "ToneColorPicker — Tone UI's color picker built on the nsh/base ColorPicker parts with looks/color-picker.ts and pickerLook: swatch trigger field, popover paper panel, saturation/brightness area, hue and alpha sliders, channel and whole-color fields, preset swatches, optional eyedropper, hex/rgb/hsl/hsb/oklch formatting and controlled or own color."
order: 41
group: core
---

# Color Picker

`ToneColorPicker` wraps `nsh/base`'s `ColorPicker` parts (`ColorPicker`, `ColorArea`,
`ColorSlider`, `ColorField`, `ColorSwatch`, `ColorEyeDropper`), styled by
`colorPickerLook` from `looks/color-picker.ts` and `pickerLook`. The base owns the
color model and every interaction: reading any CSS color (hex / rgb / hsl / hsb /
oklch / names), keeping per-space channel state, the saturation × brightness area,
hue/alpha sliders in any space, whole-color or single-channel text fields, preset
swatches with selected state, the platform eyedropper, controlled or own color, and
`onChange`/`onChangeEnd({ value, formatted })`. Tone adds:

- **Trigger field**: the recessed picker well from `pickerLook` (`tone-bg-input`
  fill + 1px `tone-border-control` + 10pt radius + `inputTrough` shadow);
  `size="sm" | "md" | "lg"` is **32 / 36 / 42pt** tall with 13 / 14 / 15pt
  `tone-ink` value text; a 14 / 16 / 18pt color preview swatch (4pt radius, 1px
  border, filled with the current color, hidden from readers) precedes the
  single-line clipped value; a 14 / 16 / 18pt `chevron-down` (`tone-ink-muted`,
  `tone-ink-disabled` when disabled) rotates 180° (160ms) while open. Open or
  keyboard focus moves the border to `tone-control-accent` with the 3pt
  `inputFocusRing`; hover uses `tone-border-hover`; `invalid` uses a `tone-danger`
  border with the 3pt `dangerFocusRing`; `disabled` dims the whole frame to 50%
  and blocks focus and presses. Default `pickerLook` horizontal padding is 12pt
  (sm) / 14pt (md/lg) with `paddingEnd` fixed at 12pt, so at md the 16×16 swatch
  sits at x+15 and the value text at x+39 (measured).
- **Visible value**: a controlled `value` shows the app's value; `defaultValue`
  defaults to `TONE_COLOR_PICKER_DEFAULT` (`"#000000"`, a theme constant). By
  default an opaque hex `ff` suffix is trimmed and lowercased (`#123456ff` →
  `#123456`), everything else is shown as given; `formatValue` overrides fully.
  While uncontrolled each `onChange` stores the base's `formatted` for display
  (so `format="oklch"` / `"rgb"` shows that format); while controlled it shows
  the app's `value` (write `formatted` back in `onChange` for matching format).
- **Popover panel**: base `Popover` anchored 4pt below the trigger, start-aligned
  (`placement`/`align`/`offset`/`margin` configurable), entering/exiting over
  160ms with a fade + `scale(0.96)`; the paper card is **288pt** wide with 12pt
  padding, 10pt gap, 1px `tone-border`, 10pt radius, `tone-bg-popover` fill and
  `shadowPopover` (light two layers `#09090b0d` + `#09090b1c`; dark
  `#1d1d20ff`/`#262629ff` with dark shadows). The 262pt inner column holds a
  160pt saturation × brightness area, a 26pt hue row, a 26pt alpha row
  (`showAlpha !== false`), a 32pt color row and a 24pt preset row (with
  `presets`); with alpha and presets the card measures **288×334pt**, without
  alpha or presets 288×264pt, with eyedropper and no presets 288×300pt.
- **Saturation × brightness area**: `ColorArea` at width 100% / 160pt tall with
  8pt corners; its gradient panel has 8pt corners and a 1px `tone-border`
  hairline; the thumb is an 18×18pt circle (radius 9, 2pt `tone-bg` border,
  `shadowSm`), `fillThumb` fills it with the opaque current color, and keyboard
  focus shows a 2pt accent outline. Pointer presses/drags, arrow keys (Shift for
  ten steps) and Home/End are the base's.
- **Hue and alpha rows**: each row is a centered horizontal flex with gap 8; the
  leading letter label `H` / `A` is 10pt wide, 11pt/600 `tone-ink-muted` (light
  `#505056ff`, dark `#b4b4baff`); `ColorSlider` fills the row (`height: 26`,
  10pt horizontal padding, 8pt track with 4pt radius, the same 18pt round thumb);
  hue uses `colorSpace="hsb"` `channel="hue"`; alpha uses `channel="alpha"` with
  a 4pt `tone-border` checkerboard behind the track so translucent colors show
  through. The numeric `ColorField` is 46×26pt, 6pt radius, 1px
  `tone-border-control`, `tone-bg-input` fill, 12pt/500 right-aligned tabular;
  focus adds the accent border plus `inputFocusRing`; reader names are
  `"Hue value"` / `"Alpha value"`.
- **Color row**: a 32×32pt preview block (8pt radius, 1px border, filled with
  the current color), the whole-color `ColorField` (fills the rest; measured
  222×32pt; 8pt radius, 1px border, `tone-bg-input`, 13pt/500 tabular, written
  in `format` and reading any CSS form), reader name `${label ?? "Color"} value`
  by default; with `showEyedropper` a 32×32pt `ColorEyeDropper` button follows
  (`eye` icon, reader name `"Pick color on screen"`; disabled by the base where
  the platform has no eyedropper, observed disabled on Linux).
- **Presets**: `presets: readonly string[]` renders a wrapping row (gap 6,
  measured 24pt tall); each color is a 24×24pt `ColorSwatch` (6pt radius, 1px
  `tone-border-control`, checkerboard behind translucent colors), a button named
  by its hex color exposing `selected`; the current color gets a 2pt
  `tone-control-accent` ring and a 12pt `check` mark (`group-selected:` shows it
  only when selected — measured opacity 1 selected / 0 otherwise). Pressing a
  preset picks the color, firing `onChange` and `onChangeEnd`, and does **not**
  close the popup.
- **Formats and values**: `format` defaults to `"hex"` and accepts `"hex" |
  "rgb" | "hsl" | "hsb" | "oklch"`; the base reports `value` as canonical
  `#rrggbbaa` (`#ef4444ff`) and `formatted` per `format` (hex opaque `#ef4444`,
  translucent `#0000ff80`, rgb space syntax `rgb(34 197 94)`, oklch such as
  `oklch(63.7% 0.208 25.3)`). `value={null}` counts as unset and falls back to
  the internal value; the base `ColorPicker` always holds a valid color and has
  no clear state.

## Usage

```tsx
import { signal } from "nsh";
import { ToneColorPicker } from "nsh-tone";

const accent = signal<string | null>("#3b82f6");
const tint = signal<string | null>("#14b8a6");
const PRESETS = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#8b5cf6"];

<ToneColorPicker
  label="Accent"
  required
  value={accent()}
  presets={PRESETS}
  onChange={({ formatted }) => accent.set(formatted)}
/>

<ToneColorPicker
  label="Highlight"
  format="rgb"
  description="RGB format"
  value={tint()}
  presets={PRESETS}
  onChange={({ formatted }) => tint.set(formatted)}
/>
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | — | Controlled color (any CSS form); `null` counts as unset and falls back to the internal value |
| `defaultValue` | `string` | `"#000000"` | Initial color while uncontrolled (`value` unset) |
| `format` | `"hex" \| "rgb" \| "hsl" \| "hsb" \| "oklch"` | `"hex"` | How the panel's color field and `onChange.formatted` write the color |
| `disabled` | `boolean` | `false` | No opening, focus or presses; trigger at 50% opacity, reader disabled |
| `label` | `string` | — | Field label (`required` appends ` *`); reader-name fallback |
| `description` | `string` | — | Help line; replaced visually by the error row when a message is shown |
| `error` | `string \| boolean \| null` | — | Non-empty string shows the error row and marks invalid; `true` marks invalid only; `false`/`null` normal |
| `invalid` | `boolean` | `false` | Marks invalid independently (no error row) |
| `required` | `boolean` | `false` | Appends ` *` after `label` (visual only) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Trigger 32/36/42pt; text 13/14/15pt; swatch and chevron 14/16/18pt |
| `open` | `boolean \| null` | — | Controlled popup state; pair with `onOpenChange` |
| `defaultOpen` | `boolean` | `false` | Open at first while uncontrolled |
| `presets` | `readonly string[]` | — | Preset swatches; pressing one picks the color without closing the popup |
| `showAlpha` | `boolean` | `true` | Show the alpha slider and alpha channel field |
| `showEyedropper` | `boolean` | `false` | Show the platform eyedropper button in the color row (disabled by the base where unsupported) |
| `formatValue` | `(value: string) => string` | built-in trim | Custom visible trigger text |
| `accessibilityLabel` | `string \| null` | `label`, then `"Color"` | Base for trigger and panel reader names |
| `onChange` | `(event: { value: string; formatted: string }) => void` | — | Color changed (each drag/slider step, key, channel input, color commit, preset) |
| `onChangeEnd` | `(event: { value: string; formatted: string }) => void` | — | One change ended (pointer up, key, field leave/submit, preset press) |
| `onOpenChange` | `(event: { open: boolean; reason: OpenChangeReason }) => void` | — | Popup open/close request and reason (`triggerPress`/`pressOutside`/`cancel`, …) |
| `onOpen` / `onClose` / `onCancel` | `() => void` | — | Popup shown / gone / close attempt |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | Side of the trigger the popup prefers (flips when no room) |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Alignment along that side |
| `offset` | `number` | `4` | Gap between trigger and popup |
| `margin` | `number` | `8` | Distance kept from safe-area edges |
| `trigger` | `JSX.Element` | built-in trigger field | Replaces the trigger entirely (Tone trigger look not applied; base Popover still adds press and expanded state; label/error frame stays) |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Extra style on the outer label/field/help wrapper |
| `triggerStyle` | `Live<ViewStyle \| undefined>` | — | Merged over the default trigger (then `style` wins) |
| `popupStyle` | `Live<ViewStyle \| undefined>` | — | Merged over the popup paper card (width/padding, etc.) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the default trigger (wins) |
| `class` | `string` | — | Extra classes on the default trigger |
| `testID` | `string` | — | Root wrapper id; defaults `${testID}-label`, `-trigger`, `-swatch`, `-value`, `-error`, `-description`, `-popup`, `-area`, `-hue`, `-hue-label`, `-hue-field`, `-alpha`, `-alpha-label`, `-alpha-field`, `-preview`, `-color-field`, `-presets`, `-preset-${i}`, `-preset-${i}-check`, `-eyedropper` |

## States & tokens (measured)

| Item | Rule / light / dark |
|---|---|
| Trigger | `tone-bg-input` `#ffffffff` / `#121213ff`; 1px `tone-border-control` `#8c8c91ff` / `#6d6d73ff`; 10pt radius; `inputTrough` shadow (inset in dark); 32/36/42pt tall |
| Open / keyboard-focused trigger | Border `tone-control-accent` `#09090bff` / `#fafafaff` + 3pt ring `#09090b29` / `#fafafa38` (two shadows) |
| Invalid trigger | Border `tone-danger` `#ce2d32ff` / `#cb3c41ff` + 3pt danger halo `#ce2d322e` / `#cb3c413d` (two shadows closed or open) |
| Disabled | Trigger `opacity: 0.5` (`effectiveOpacity` 0.5), reader `disabled: true` |
| Trigger text / swatch | Value `tone-ink` `#09090bff` / `#fafafaff`, 13/14/15pt; swatch 16pt (sm14/lg18), 4pt radius, 1px `tone-border-control`, filled with the current color (`#3b82f6ff`, translucent `#00ff0080`) |
| Label / description / error | Label 13pt/500 `#09090bff` (dark `#fafafaff`); description 12pt/400 `#505056ff` / `#b4b4baff` (~19.8 line height); error row `role="alert"`, 12pt `circle-alert` + 12pt `tone-danger-ink` `#bf2328ff` / `#ff9592ff` text |
| Popup paper | `tone-bg-popover` `#ffffffff` / `#1d1d20ff`; 1px `tone-border` `#e8e8ebff` / `#262629ff`; 10pt radius; 12pt padding, 10pt gap, 288pt wide; `shadowPopover` (light two layers `#09090b0d`/`#09090b1c`, dark `#0000008f`/`#00000057`) |
| Saturation × brightness area | 262×160pt, 8pt radius; panel 1px `tone-border`; thumb 18pt circle with 2pt `tone-bg` border and `shadowSm` |
| Sliders & numeric fields | Track 8pt tall, 4pt radius; thumb 18pt circle with 2pt `tone-bg` border; letter labels 11pt/600 `#505056ff` / `#b4b4baff`; channel field 46×26pt, 6pt radius, `tone-border-control` border, `tone-bg-input` fill (dark `#121213ff`/`#6d6d73ff`); color field 222×32pt, 8pt radius |
| Preset swatches | 24×24pt, 6pt radius, 1px `tone-border-control` `#8c8c91ff` / `#6d6d73ff`; selected 2pt `tone-control-accent` `#09090bff` / `#fafafaff` + check icon (`tone-ink-on-primary`) |

## Accessibility & keyboard

- The trigger is a `combobox` named `accessibilityLabel ?? label ?? "Color"`, its
  value is the visible current color text (`#3b82f6`, `#123456`,
  `rebeccapurple`, …), and the base Popover adds `expanded` and has-popup;
  when disabled the node reports `disabled: true` and a press throws
  `ERR_NSH_TEST_DISABLED`. The panel root is a `group` named
  `${label ?? "Color"} picker` (measured `"Accent picker"`).
- Inside the panel: the area and both sliders are `adjustable`, read as
  `"Saturation and brightness"` (value `#3b82f6`, min/max 0–100), `"Hue"` (value
  `217`) and `"Alpha"` (value `100`); the channel/color inputs are named text
  fields `"Hue value"`, `"Alpha value"`, `"Accent value"` (`"Color value"` by
  default); presets are buttons named by their hex with `selected`; the
  eyedropper is `"Pick color on screen"`, `disabled: true` where the platform
  has none. The error row is `role="alert"` (not bound as the field's
  accessible description).
- **Trigger keys (desktop Linux measured)**: Tab reaches the toggle button,
  then the trigger (`focus-visible` accent border + 3pt ring); Enter, Space and
  ArrowDown (non-repeat) toggle open; Escape closes and leaves focus on the
  trigger; Enter/Space/ArrowDown reopen afterwards (no double toggle). On touch
  platforms the base Popover places a transparent backdrop: an outside press
  only closes the popup and does not press through (gallery's default touch
  behavior was verified by closing with Escape).
- **Panel keys**: after opening, Tab enters the panel — first the area thumb,
  where ArrowRight raises saturation (measured `#3b82f6` → `#3980f6`, logged
  `basic:#3980f6ff>#3980f6`); next the hue slider thumb, where ArrowRight
  steps hue +1 (`#3980f6` → `#397ef6`, logged `basic:#397ef6ff>#397ef6`); then
  alpha thumb, the three inputs and preset buttons. The base areas/sliders also
  take Shift+arrows for ten steps, Home/End for the ends, and reader
  increment/decrement actions.
- **Inputs**: the color field commits on submit (Enter or leaving the field)
  after clearing and typing `#00ff00`; channel fields apply digits as typed
  (clearing and typing `240` in hue walks through intermediate colors to
  `#0000ff`; `50` in alpha passes `#0000ff0d` and reaches `#0000ff80`, with the
  trigger showing the 8-digit hex and the swatch `#0000ff80`).
- **Pointer**: dragging 40pt along the hue slider emits several `onChange`
  events and one `onChangeEnd` on release (mirror logs grow together and match
  the final value); pressing the saturation area also updates the color and
  fires `onChangeEnd`. Presets, sliders and the area never close the popup; with
  controlled `open`, pressing the trigger logs `close:triggerPress`, Escape
  logs `close:cancel`, an outside press logs `close:pressOutside` (full sequence
  asserted).

## Audit & verification

- Component tests: `tests/components/color-picker.test.tsx` 6/6 (entry
  `tests/components/entries/color-picker.tsx`, light 1340×1200, desktop Linux):
  - Field stack/sizes/states: labels, required `*`, descriptions, errors and
    custom text; triggers 300×36 / 240×32 / 260×42; label above, description
    and error below with the error replacing the invalid field's description;
    16×16 swatch at x+15, 14pt `#09090bff` value at x+39; label 13/500
    `#09090bff`, description 12/400 `#505056ff`, error 12pt `#bf2328ff` with
    `role="alert"`; trigger `#ffffffff`/`#8c8c91ff`/10pt radius/one trough
    layer; error string and `invalid` flag give `#ce2d32ff` border plus two
    shadows including `#ce2d322e`; disabled opacity 0.5; combobox name/value/
    expanded/disabled and `"Alarm color"`, `"rebeccapurple"`, `"Color"`
    fallbacks; custom `trigger` button 28pt tall.
  - Popover panel: pressing the trigger sets expanded, accent border
    `#09090bff` + 3pt `#09090b29` ring; card 288×334 at the exact x/y; paper
    `#ffffffff`/`#e8e8ebff`/10pt radius/two-layer shadow; geometry asserted per
    part (area 262×160, sliders 190×26, channel fields 46×26, preview 32×32,
    color field 222×32, preset row 262×24 and 24×24 swatches); H/A labels 11/600
    `#505056ff`; channel/color input wells borders and radii; selected swatch
    2pt accent border vs 1pt unselected, check opacity 1/0; panel group
    `"Accent picker"`; adjustable values `#3b82f6`/`217`/`100`; field names.
  - Interaction: pressing the red preset logs `basic:#ef4444ff>#ef4444` and its
    `onChangeEnd`, updates trigger text/swatch/reader value, keeps the popup
    open and moves the selected ring and check; clearing and typing `#00ff00`
    then submitting the color field updates log and trigger; hue channel field
    `240` yields `#0000ff`; alpha `50` yields `#0000ff80` and a translucent
    swatch; a 40pt hue drag emits multiple `onChange` and one `onChangeEnd`
    whose final value matches the trigger.
  - Keyboard: after two Tabs the trigger shows focus-visible (accent border +
    two shadows); Enter opens, Escape closes keeping focus; Space and ArrowDown
    reopen; Tab into the popup reaches the area thumb first (ArrowRight →
    `#3980f6`) then the hue thumb (ArrowRight → `#397ef6`).
  - Format/options/custom trigger: `format="oklch"` shows initial color field
    `oklch(68.5% 0.148 237.3)`; picking the red preset turns trigger and field
    into `oklch(63.7% 0.208 25.3)` (log `format:#ef4444ff>oklch(63.7% 0.208
    25.3)`) while staying open; `showAlpha={false}` gives a 264pt card with no
    alpha nodes and a 222pt color field at x 621; `showEyedropper` gives a 300pt
    card with a 32×32 button role, disabled on Linux; the custom `trigger`
    button carries expanded, opens the panel, picking the green preset logs the
    change, and pressing it again closes (button expanded false).
  - Controlled open/invalid/disabled/dark: controlled `open` logs
    `open:triggerPress`, selection keeps it open with no close event, pressing
    the trigger logs `close:triggerPress`, Escape `close:cancel`, an outside
    press `close:pressOutside`; an open invalid trigger keeps `#ce2d32ff` plus
    the danger halo; a disabled press throws `ERR_NSH_TEST_DISABLED` and stays
    closed; after switching to dark the popup is `#1d1d20ff` / `#262629ff` with
    two shadows, trigger `#121213ff` with open `#fafafaff` border and
    `#fafafa38` ring, H label `#b4b4baff`, value text `#fafafaff`, fields
    `#121213ff`/`#6d6d73ff`, selected preset 2pt `#fafafaff` vs unselected
    `#6d6d73ff`, disabled still 0.5, invalid border `#cb3c41ff` with
    `#cb3c413d` halo and error text `#ff9592ff`.
- Guards: look-guard 3/3 (`looks/color-picker.ts` uses only tokens/theme
  colours/token classes, no literals; the `#000000` default moved into
  `TONE_COLOR_PICKER_DEFAULT` in `theme.ts`); `node scripts/tone.mjs audit`
  163 files, 0 violations; `tests/look-guard.test.ts` passes; full harness
  `node scripts/run-tests.ts` ALL PASS 17/17.
- Screenshots: `docs/screenshots/color-picker/{light,dark}.png` (760×520; left
  column Accent field with the 288×334 panel open: gradient area, H/A sliders
  and numeric fields, preview + hex field, preset swatches with the selected
  check; right column Highlight in RGB format, Small/Large, Locked disabled,
  Deadline invalid with error row; both schemes reviewed by eye).
- Demo: `gallery/src/demos/color-picker.tsx` sits in the Fields card (between
  TimePicker and Select; hint updated to `DatePicker · TimePicker · ColorPicker
  · Calendar · …`): side-by-side Accent (controlled hex, presets, required) and
  Tint (controlled `format="rgb"`, presets) with a status line `Accent … · Tint
  …`. Gallery tests assert the initial status, open Accent and pick red →
  `Accent #ef4444`, Escape closes; open Tint and pick green → `Tint rgb(34 197
  94)`, Escape closes. Gallery headless height 5160→5260, web screenshot
  1100×4860→4960; gallery light/dark recaptured and the footer checked
  unclipped.
