---
title: Font Size Control
description: "ToneFontSizeControl — Tone UI's base font-size switcher on NSH ToneToggleGroup (segmented 13/14/15/16px steps) and ToneButton stepper (A- / Npx / A+ pill, look in looks/font-size-control.ts): controlled size + onChange, custom steps, controlSize sm/md, disabled, en/zh reader names and stepper button labels, reactive size/steps/locale, tabular Npx readout, theme fontSize pairing."
order: 65
group: core
---

# Font Size Control

`ToneFontSizeControl` picks the base font-size step (default 13 / 14 / 15 /
16px) and reports it to the app, which usually binds it to a local
`ToneThemeScope fontSize` or `ToneThemeController.setFontSize`. Tone offers
two variants: a segmented control and a compact stepper (A- / `Npx` / A+).
NSH implements the segmented variant with `ToneToggleGroup` (the same
`ToggleGroup` + `ToneToggle` ghost track used by `ToneDensityToggle`, since
the separate `segmented-control` item is still queued) and the stepper with
`ToneButton` ghost icon buttons around a tabular readout; the stepper's
group pill, button sizing, label and readout styles live in
`looks/font-size-control.ts`. The component is fully controlled like
Tone's; `size`, `steps`, `controlSize`, `disabled` and `locale` accept live
values, while `variant` is chosen when the component mounts.

```tsx
import { signal } from "nsh";
import { ToneFontSizeControl, ToneThemeScope, type ToneFontSizeStep } from "nsh-tone";

function TextSettings(props: { children: JSX.Element }) {
  const size = signal<ToneFontSizeStep>(14);
  return (
    <ToneThemeScope fontSize={String(size()) as "14"}>
      <ToneFontSizeControl size={size()} onChange={(s) => size.set(s)} />
      {props.children}
    </ToneThemeScope>
  );
}
```

## API

`ToneFontSizeControl<T extends number = ToneFontSizeStep>` (aliases
`FontSizeControl`, `ToneFontSizeControlProps` / `FontSizeControlProps`; also
the default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `Live<T>` | — | Active base font-size step in px (controlled) |
| `onChange` | `(size: T) => void` | — | Called with the chosen step on a segmented press or stepper A-/A+ |
| `steps` | `Live<ReadonlyArray<T> \| undefined>` | `[13, 14, 15, 16]` | Available steps in order; labels are `${step}px` |
| `controlSize` | `Live<"sm" \| "md" \| undefined>` | `"sm"` | Segmented variant size: `sm` (32pt toggles on touch) or `md` (36pt) |
| `variant` | `"segmented" \| "stepper"` | `"segmented"` | `segmented` renders the toggle-group track; `stepper` renders the A- / `Npx` / A+ pill. Chosen at mount (not reactive) |
| `disabled` | `Live<boolean \| undefined>` | `false` | Disables every segmented option, or both stepper buttons (presses throw `ERR_NSH_TEST_DISABLED`) |
| `ariaLabel` | `string \| null` | localized | Reader name override; default `UI font size` (en) / `界面字号` (zh) |
| `accessibilityLabel` | `string \| null` | — | Alias of `ariaLabel` (NSH) |
| `locale` | `Live<string \| undefined>` | `"en"` | `zh*` (including `zh-tw`) selects the Chinese group name and stepper button labels (`减小字号` / `增大字号`); labels themselves stay `${n}px` |
| `class` / `className` | `string` | — | Classes appended to the root track / stepper pill (`className` wins) |
| `testID` | `string` | — | Root test ID; segmented options use `${testID}-item-${step}` (e.g. `-item-15`), stepper parts `-dec`, `-value`, `-inc` |

Types and look exports (`looks/font-size-control.ts`, also from the root
entry):

- `ToneFontSizeStep` — `13 | 14 | 15 | 16`; `FONT_SIZE_STEPS` — the default
  `[13, 14, 15, 16]` tuple.
- `fontSizeControlLook({ disabled?, style? })` →
  `{ stepperGroupStyle, stepperButtonStyle, stepperLabelStyle, stepperReadoutStyle }`:
  the pill is a row with 4pt gaps, 2pt padding, `radii.md` (10),
  `borderCurve: "continuous"`, 1pt `tone-border`, `tone-bg-subtle`;
  buttons are 28×28 (`minWidth: 28`); labels are 12pt/600
  `tone-ink-secondary`; the readout is `minWidth: 40`, centred, 13pt/500
  `tone-ink` with tabular numerals.
- `FontSizeControlLookOptions`.

## Behaviour and measurements

- **Segmented (defaults)**: the `sm` track is 218×40 with `#09090b0b`
  background, `[10,10,10,10]` corners and a `#e8e8ebff` edge; the selected
  `15px` toggle is 51×32. The group is a `toolbar` named `UI font size`
  with `button` children labelled `13px`, `14px`, `15px`, `16px` and
  pressed states `false`, `false`, `true`, `false`.
- **Controlled presses and theme pairing**: pressing `14px` emits `14`,
  updates the readout line, moves pressed state and updates the bound
  `ToneThemeScope fontSize` (`base 14 · ui 14`); pressing `14px` again emits
  nothing. External controlled changes (`Set 13`, `Set 16`) move the pressed
  state and metrics (`base 13 · ui 13`, then item `16px` pressed).
- **Segmented sizes and steps**: `controlSize="md"` gives a 242×44 track
  with a 57×36 `14px` toggle; `steps={[12, 14, 18]}` gives a 165×40 track
  with labels `12px`, `14px`, `18px` and pressing `18px` emits `18`.
  `disabled` marks every option disabled and refuses presses
  (`ERR_NSH_TEST_DISABLED`, no change logged). `ariaLabel="Reading size"`
  replaces the group name.
- **Stepper structure**: the pill measures 110×34; A- and A+ are 28×28
  ghost buttons and the `Npx` readout is 40×16 (minimum width 40). The
  root is a `group` named `UI font size` with `button` children
  `Decrease font size` and `Increase font size`; visible texts are `A-`,
  `14px`, `A+`. `ariaLabel` / `accessibilityLabel` override the group name.
- **Stepper behavior**: from `14`, A- emits `13` and disables A- (pressing
  the disabled A- throws `ERR_NSH_TEST_DISABLED` without logging); A+
  steps `14 → 15 → 16` (log `13 | 14 | 15 | 16`) and disables A+ at the last
  step. A disabled stepper disables both buttons and logs nothing. With
  `steps={[12, 16, 20]}` and `size={16}`, A- emits `12` and A+ emits `16`.
  If `size` is not in `steps` (`15` with `[13, 14, 18]`), the index clamps
  to `0`: A- is disabled and A+ emits `steps[1]` (`14`), matching Tone.
- **Locales**: `locale="zh"` and `locale="zh-tw"` name the segmented group
  and stepper `界面字号`, with stepper button labels `减小字号` /
  `增大字号`; segmented labels stay `13px`…`16px`. Toggling `locale` live
  changes the group name while the pressed step survives; the next press
  emits normally.
- **Stepper tokens**: light look probe reports
  `13/500/#09090bff/40|12/600/#323236ff|28x28|4/2/#e8e8ebff/#fafafaff`
  (readout font/weight/colour/minWidth | label font/weight/colour | button
  size | gap/padding/border/background); the `21px` readout span measures
  fontSize 13, weight 500, colour `#09090bff`, and the group is
  `#fafafaff` with a `#e8e8ebff` edge and radius 10. In dark the probe
  reports `13/500/#fafafaff/40|12/600/#d4d4d8ff|28x28|4/2/#262629ff/#121213ff`;
  the readout is `#fafafaff`, the group `#121213ff` with `#262629ff` edge.
- **Gallery pairing**: segmented and stepper share one size signal inside
  the demo; choosing `16px` updates the status (`16px · 1 updates`), the
  metrics readout (`ui 16 · base 16`), the sample text font size
  (`15` → `16`) and disables stepper A+; A- returns to `15px`. The zh
  stepper decrements its own `14 → 13px` state.

## Differences from Tone

- **Segmented control substitute**: Tone wraps `ToneSegmentedControl`
  (`role="radiogroup"` with `role="radio"` options, floating liquid pill,
  haptics/sound). NSH uses `ToneToggleGroup` — a `toolbar` of `Toggle`
  buttons with pressed state on a `tone-bg-muted` / `tone-border` track —
  because `segmented-control` is still a separate queued component. The
  single-select, non-collapsible behaviour (pressing the active step is a
  no-op) matches.
- **No liquid pill or haptics**: there is no sliding thumb animation, no
  `triggerToneHaptic` / `triggerToneSound` ticks, no overflow scroll
  indicators and no `fullWidth` / `variant="floating" | "track"` props on
  this component (those belong to `ToneSegmentedControl`).
- **Stepper controls**: Tone builds the stepper from `ToneButton` ghost
  `icon-sm` buttons with Tailwind `h-7 w-7 text-xs font-semibold` classes
  and a plain `span` readout; NSH uses `ToneButton` ghost `icon-sm` with
  custom `Text` children plus `fontSizeControlLook` (28×28 button style
  override, 12pt/600 label, 40pt minimum tabular 13pt/500 readout, 2pt
  padded `tone-border` / `tone-bg-subtle` pill). The `group` role and
  reader labels match (`Decrease font size` / `Increase font size`, zh
  `减小字号` / `增大字号`).
- **Locale**: `locale` is a live string prop (`zh*` prefix) instead of
  Tone's `useToneLocale` context; the default group label and stepper group
  label read it reactively.
- **Reactive props**: `size`, `steps`, `controlSize`, `disabled` and
  `locale` are `Live`; `variant` is structural at mount so switching
  between segmented and stepper is done by remounting. Tone re-renders
  everything on React state changes.
- **Theme values**: NSH's theme `ToneFontSize` uses string steps (`"13"` …
  `"20"`), so bind with `String(size()) as ToneFontSize` when pairing with
  `ToneThemeScope fontSize`; the control itself stays controlled and does
  not call `ToneThemeController`.
- **NSH extras**: generic `T` over any numeric step list, `accessibilityLabel`
  alias for `ariaLabel`, `class` / `className`, and `testID` with
  `${testID}-item-${step}` (segmented) or `-dec` / `-value` / `-inc`
  (stepper) parts.
