---
title: RadioGroup
description: ToneRadio / ToneRadioGroup — Tone UI's radio group on nsh/base RadioGroup/Radio with accent rings and dots, list/cards variants, horizontal/vertical orientation, controlled/uncontrolled values, label/description/error, invalid, sm/md/lg rings and accessibility semantics.
order: 5
group: core
---

# RadioGroup

`ToneRadio` and `ToneRadioGroup` wrap `nsh/base` `Radio` / `RadioGroup`
(single-choice semantics, press/keyboard activation, arrow keys moving focus and
requesting selection, disabled, invalid) in Tone's radio controls:

- **Ring**: unchecked `tone-bg-surface` with a 1px `tone-border-control` edge and
  `inputTrough`; checked edge `tone-accent-solid` (danger with invalid); sizes sm/md/lg
  are 14/16/20pt.
- **Dot**: `radioDotStyle` fills `tone-accent-solid` (danger with invalid) when checked,
  diameter 5 / 6 / 8pt (sm/md/lg), transparent (opacity 0) when unchecked.
- **Row**: ring + label/description/meta column (optional icon), touch rows
  `minHeight: 44pt`, 24pt on desktop; keyboard focus-visible uses the double
  `toneFocusShadow()`; disabled roots are 45% opaque.
- **Cards variant**: options render as selectable cards (1px `tone-border`, 10pt radius,
  10/12pt padding); checked cards use `tone-accent-solid` edge and `tone-accent-soft` fill.

## Usage

```tsx
import { signal } from "nsh";
import { ToneRadio, ToneRadioGroup } from "nsh-tone";

const plan = signal("pro");
<ToneRadioGroup
  label="Plan"
  description="Change anytime"
  options={[
    { value: "basic", label: "Basic", description: "Personal projects", meta: "Free" },
    { value: "pro", label: "Pro", description: "Growing teams", meta: "$12/mo" },
    { value: "team", label: "Team", description: "Contact sales", meta: "$49/mo", disabled: true },
  ]}
  value={plan()}
  onChange={setPlan}
/>

<ToneRadio label="Standalone" defaultChecked={false} />
```

## ToneRadioGroup props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` / `defaultValue` | `string` | — | Controlled value / uncontrolled initial value |
| `onChange` / `onValueChange` | `(value: string) => void` | — | Selection change (both are called) |
| `options` | `ToneRadioOption[]` | required | `{ value, label, description?, meta?, icon?, disabled?, testID? }` |
| `label` | `string` | — | Group label (`fieldLabelStyle`, `*` when required) |
| `description` | `string` | — | Group help below when there is no error |
| `error` | `string \| boolean \| null` | — | Error copy or invalid flag; alert line (danger ink + `circle-alert`) |
| `invalid` | `boolean` | `false` | Marks invalid (passed to `RadioGroup` and every `ToneRadio`; ring turns danger) |
| `required` | `boolean` | `false` | Appends `*` to the label |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Layout (column/row, horizontal wraps) and the base `axis` for arrow keys |
| `variant` | `"list" \| "cards"` | `"list"` | Plain rows / selectable cards (flex wrap, gap 8) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Rings 14 / 16 / 20pt |
| `disabled` | `boolean` | `false` | Disables the whole group |
| `accessibilityLabel` | `string \| null` | `label` | Screen-reader group name |
| `testID` | `string` | — | Group id (`RadioGroup` root) |
| `style` / `wrapperStyle` / `class` | styles | — | Options container / outer wrapper (label + error) / classes |

## ToneRadio props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `checked` / `defaultChecked` | `boolean` | `false` | Controlled / uncontrolled selection |
| `onChange` | `(e: { checked: boolean }) => void` | — | Same event shape as `nsh/base` `Radio` |
| `onCheckedChange` | `(checked: boolean) => void` | — | Convenience callback |
| `label` / `description` / `meta` | `string` | — | Text column / help / trailing note (tabular-nums, faint ink) |
| `icon` | `ToneIconName` | — | Leading icon (14/16pt, muted; disabled `tone-ink-disabled`) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Ring/dot size |
| `disabled` / `invalid` / `required` | `boolean` | `false` | Disabled / invalid / required asterisk |
| `card` | `boolean` | `false` | Card appearance (set by `ToneRadioGroup variant="cards"`) |
| `accessibilityLabel` / `accessibilityHint` | `string \| null` | `label` / — | Reader name/hint; `description` fills `accessibilityDescription` |
| `testID` | `string` | — | Root id; ring `${testID}-indicator`, dot `${testID}-dot` |
| `children` | `JSX.Element` | — | Custom row content replacing label/description |

## States and tokens

| State | Ring / dot / row |
|---|---|
| Unchecked | Ring `tone-bg-surface` + `tone-border-control` edge + trough; dot transparent |
| Checked | Edge `tone-accent-solid`; dot `tone-accent-solid` (5 / 6 / 8pt at sm/md/lg) |
| Invalid | Edge/dot `tone-danger-solid` (danger edge when unchecked); error line danger ink |
| Card checked | `tone-accent-soft` fill, `tone-accent-solid` edge; unchecked `tone-bg-surface` + `tone-border` |
| Disabled | Root 45% opacity, no presses, reader disabled; label `tone-ink-disabled` |
| Focus | Root `focusVisibleStyle` double ring `toneFocusShadow()` |
| Motion | Ring background/edge/shadow and dot colour follow the motion axis (instant when reduced) |

## Accessibility

- `nsh/base` supplies the radio role and checked state; `ToneRadioGroup` uses `RadioGroup`
  (`accessibilityLabel`/`axis`), so screen readers hear the set as one group and arrow keys
  move focus within it and request selection.
- Each option's `accessibilityLabel` defaults to `label`; `description` fills
  `accessibilityDescription`; invalid/disabled come from the base.
- A bare labelled-less non-card radio gets a 14pt `hitSlop` on touch (44pt target); labelled
  rows and cards are targets themselves.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (scans `src/ui` / `src/looks`).
- Component tests: `tests/components/radio-group.test.tsx` — 3 NSH tests:
  - light: text, group/option a11y (radio role, checked, description, disabled, label), ring/dot
    colours (checked `#09090bff`, unchecked edge `#8c8c91ff`, dot opacity 0, invalid
    `#ce2d32ff`), rings 14/16/20, checked card edge `#09090bff` + fill `#f4f4f5ff`, unchecked
    card `#e8e8ebff`/`#ffffffff`, label/error colours;
  - interaction: controlled plan switching basic↔pro (dot follows), uncontrolled default and
    clicks (radio never unchecks), card selection, standalone ToneRadio press, disabled
    option/group/radio press `ERR_NSH_TEST_DISABLED`;
  - dark: ring/dot `#fafafaff`, unchecked edge `#6d6d73ff`, checked card `#fafafa1a`/`#fafafaff`,
    unchecked card `#171719ff`/`#262629ff`, label colour.
- Screenshots: `docs/screenshots/radio-group/light.png`, `dark.png` (760×620).
- Demo: `gallery/src/demos/radio-group.tsx` (gallery Radio section).
