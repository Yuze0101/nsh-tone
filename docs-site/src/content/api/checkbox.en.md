---
title: Checkbox
description: ToneCheckbox — Tone UI's checkbox on nsh/base Checkbox with accent fill and matte bevel, check/dash marks, controlled/uncontrolled/indeterminate states, label/description, invalid, sm/md/lg sizes and accessibility semantics.
order: 4
group: core
---

# Checkbox

`ToneCheckbox` wraps `nsh/base` `Checkbox` (presses, keyboard activation, disabled,
the checkbox role and checked/mixed state) in Tone's choice box: checked and mixed
use `tone-accent-solid` fill with a matching 1px edge and `tone-bevel-solid` matte
shadow; unchecked uses `tone-bg-surface` with `tone-border-control` and
`inputTrough`; invalid uses `tone-danger-solid` edge/fill. The mark is the bundled
`check` icon (stroke 2.4) or an indeterminate dash. Sizes sm/md/lg are 14/16/20pt
(corner radius `min(radius-sm, size/3)`).

## Usage

```tsx
import { signal } from "nsh";
import { ToneCheckbox } from "nsh-tone";

const on = signal(true);
<ToneCheckbox
  label="Notifications"
  description="Email and push"
  checked={on()}
  onChange={(e) => on.set(e.checked)}
/>
<ToneCheckbox label="Select all" checked={mixed() ? "indeterminate" : all()} onChange={(e) => all.set(e.checked)} />
<ToneCheckbox label="Auto save" defaultChecked={false} />
<ToneCheckbox label="Accept terms" required invalid description="Required to continue" checked={false} />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `checked` | `boolean \| "indeterminate"` | — | Controlled value; `"indeterminate"` is the mixed state (read as mixed, a press asks for `true`) |
| `defaultChecked` | `boolean \| "indeterminate"` | `false` | Uncontrolled initial value (internal signal when `checked` is absent) |
| `onChange` | `(e: { checked: boolean }) => void` | — | Same event shape as `nsh/base`: the next boolean the press asks for |
| `onCheckedChange` | `(checked: boolean) => void` | — | Convenience giving the boolean directly |
| `label` | `string` | — | Label beside the box (`choiceLabelStyle`, 13pt ink) |
| `description` | `string` | — | Secondary line under the label (12pt muted) |
| `children` | `JSX.Element` | — | Custom label content (replaces label/description) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Box 14 / 16 / 20pt |
| `disabled` | `boolean` | `false` | Root 45% opacity, no presses, screen reader disabled |
| `invalid` | `boolean` | `false` | Danger edge/fill and `accessibilityState.invalid` |
| `required` | `boolean` | `false` | Appends `*` to the label |
| `accessibilityLabel` | `string \| null` | `label` | Screen-reader name (required for a bare box) |
| `accessibilityHint` | `string \| null` | — | Screen-reader hint |
| `testID` | `string` | — | Root id |
| `style` / `class` | styles | — | Appended after the row's own style/classes |
| `hitSlop` | `CheckboxProps["hitSlop"]` | 14pt all sides for a bare box on touch | Widens presses |

## States and tokens

| State | Box |
|---|---|
| Unchecked | `tone-bg-surface` fill, `tone-border-control` edge, `inputTrough` shadow |
| Checked | `tone-accent-solid` fill/edge, `bevel-solid` shadow, `tone-ink-on-accent` mark |
| Mixed (`indeterminate`) | Same fill as checked, dash mark (6 / 8 / 10pt wide at sm / md / lg, 2pt tall, rounded) |
| Invalid | `tone-danger-solid` edge/fill, `tone-ink-on-danger` mark; unchecked edge danger |
| Disabled | Root `opacity: 0.45` (box and text) |
| Press | Box `scale: 0.97` (motion axis aware); transitions `background-color, border-color, box-shadow, transform` |
| Focus | Root `focusVisibleStyle` uses the double ring `toneFocusShadow()` |

- Root row: `flex-direction: row`, gap 10pt; centers vertically without a description
  and aligns to the top with one; touch screens (non-desktop) get `minHeight: 44pt`.
- Label colours: `tone-ink`; disabled `tone-ink-disabled`; description `tone-ink-muted`.
- All styles read tokens through getters/live expressions, so theme switches
  (canvas/accent/light-dark) and `ToneThemeScope` axes update immediately.

## Accessibility

- `nsh/base` `Checkbox` provides the checkbox role, Space/Return activation, focus and
  keyboard handling; `checked` / `indeterminate` map to the reader's checked / mixed.
- `accessibilityLabel` defaults to `label`; `description` fills `accessibilityDescription`;
  `invalid` maps to `accessibilityState.invalid`; disabled comes from the base.
- A bare box without label gets a 14pt `hitSlop` on touch to reach 44pt; a labelled row is
  itself the target.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (scans `src/ui` / `src/looks`).
- Component tests: `tests/components/checkbox.test.tsx` — 3 NSH tests:
  - light text/description/disabled colours, a11y role/checked (true/mixed/false)/disabled/
    description/label, look previews for accent fill `#09090bff`, invalid `#ce2d32ff`,
    unchecked `#ffffffff` + edge `#8c8c91ff`, sm/md/lg boxes 14/16/20pt, touch rows ≥44pt;
  - interaction: controlled true→false→true, mixed press becomes `true`, uncontrolled toggle
    with `onCheckedChange`, disabled press rejects with `ERR_NSH_TEST_DISABLED`;
  - light/dark switch: accent `#fafafaff`, invalid `#c6292eff`, unchecked `#171719ff` edge
    `#6d6d73ff`, label/description colours follow the theme.
- Screenshots: `docs/screenshots/checkbox/light.png`, `dark.png` (760×420 via
  `node scripts/screenshot.ts --target web`).
- Demo: `gallery/src/demos/checkbox.tsx` (gallery Selection section).
