---
title: Field
description: "ToneField — Tone UI's form-field wrapper on View + ToneLabel: label row with required/optional/invalid/disabled states and trailing action, the control children, an alert error row with icon or a muted description line."
order: 24
group: form
---

# Field

`ToneField` wraps any control (ToneInput, ToneSelect, ToneTextarea, switch
rows, custom groups) in a form-field column built from `View` + `ToneLabel`
(bucket B composite; no base Field):

- **Label row**: `ToneLabel` at md 13pt/500 with `required` (danger `*` and
  "… required" reader name), `optional` + localizable `optionalLabel`, invalid
  ink when the field is invalid, and disabled ink. An optional `trailing`
  element (e.g. a Help link or counter) sits at the trailing edge
  (`justifyContent: space-between`, `gap: 8`).
- **Invalid**: `invalid` is true when `invalid` is set, `error === true`, or
  `error` is a non-empty string. It turns the label to `tone-danger-ink`.
- **Error / description**: a non-empty `error` string replaces the description
  visually with an alert row (`role="alert"`, 6pt gap, 12pt `circle-alert` icon
  tinted `tone-danger-ink` + `fieldErrorStyle`: xs, `tone-danger-ink`). With no
  error message, `description` shows in `fieldDescriptionStyle` (xs,
  `tone-ink-muted`). `error={true}` marks the label invalid without adding a
  row, so the description stays.
- **Layout**: column, `alignSelf: stretch`, `gap: 6`, children rendered as the
  control(s) between the label row and the error/description line.

## Usage

```tsx
import { ToneField, ToneInput } from "nsh-tone";

<ToneField
  label="Email"
  required
  description="Receipts and theme updates only"
  trailing={<Text>Help</Text>}
>
  <ToneInput placeholder="you@example.com" />
</ToneField>

<ToneField label="API key" required error="Key must start with sk-" description="Hidden while the error shows">
  <ToneInput value="tone-123" invalid />
</ToneField>

<ToneField label="Website" optional optionalLabel="可选">
  <ToneInput placeholder="https://" />
</ToneField>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | — | Rendered by ToneLabel (md 13pt/500); no label row when omitted with no `trailing` |
| `required` | `boolean` | `false` | Star + "… required" reader name |
| `optional` | `boolean` | `false` | Optional note (ignored when required) |
| `optionalLabel` | `string` | `"Optional"` | Optional note text (localizable) |
| `description` | `string` | — | Help line under the control (replaced by an error message) |
| `error` | `string \| boolean \| null` | — | Non-empty string shows the alert row; `true` or a string marks the label invalid |
| `invalid` | `boolean` | `false` | Marks the label invalid without error text |
| `disabled` | `boolean` | `false` | Disabled label ink (controls handle their own disabled state) |
| `trailing` | `JSX.Element` | — | Trailing element on the label row |
| `name` | `string` | — | Field name: reads `ToneForm` `errors[name]` (explicit `error` wins, `error={false}` suppresses), registers field validity and provides the field context to child controls |
| `controlId` / `htmlFor` | `string` | auto `tone-field-N` | Written to the field context as the child `ToneInput`/`ToneTextarea` `nativeID` (no DOM for association) |
| `hint` | `string` | — | 13pt `tone-ink-muted` hint on the right of the label row; test ID `${testID}-hint` |
| `children` | `JSX.Element` | — | The control(s) |
| `testID` | `string` | — | Root id; label row `-label-row`, ToneLabel `-label` (inner `-text`/`-required`/`-optional`), error `-error`, description `-description` |
| `style` / `class` | style / class | — | Extra root style / classes |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Root column | `alignSelf: stretch`, `gap: 6` |
| Label row | row, centered, `justifyContent: space-between`, `gap: 8`; trailing `flexShrink: 0`; `hint` is 13pt `tone-ink-muted` line-height 18 |
| Label | ToneLabel md: `tone-ink` 13/500; invalid `tone-danger-ink`; disabled `tone-ink-disabled`; star `tone-danger` (disabled `tone-ink-disabled`); optional `tone-ink-muted` 400 |
| Error row | `role="alert"`, row centered, `gap: 6`; `circle-alert` 12pt `tone-danger-ink`; text `fieldErrorStyle` xs `tone-danger-ink` (`#bf2328ff` light, `#ff9592ff` dark) |
| Description | `fieldDescriptionStyle` xs `tone-ink-muted` (`#505056ff` light, `#b4b4baff` dark) |

- Label, error and description styles are reactive getter reads inside JSX, so
  theme switches recolour every part immediately.

## Accessibility

- The error row has `role="alert"`, so a shown error is announced; the icon is
  decorative.
- Inside `ToneForm` / `ToneFieldset`: `name` resolves the form error (when no
  explicit `error` is given), `invalid` participates in form validity and the
  child control's invalid state, and `disabled` merges the fieldset disabled
  state and flows into the field context; the field context (controlId, name,
  error/description, invalid/disabled/required) is read by `ToneInput`,
  `ToneTextarea` and `ToneCheckboxGroup`. See [Form](/api/form).
- Label required/optional grouping comes from ToneLabel: a required label is
  named "… required", an optional one "… Optional" (or the custom
  `optionalLabel`).
- NSH has no label/for association: controls keep their own accessible names
  (`ToneInput`'s `label`/`accessibilityLabel`, `accessibilityHint` for
  descriptions). ToneField lays out the visible label, help and alert text and
  does not duplicate the control's accessible name. `error={true}` is visual
  only; pass a message or `invalid` to the control as well.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/field.test.tsx` — 2 NSH tests (desktop `platform: "linux"`):
  - layout and states: Email `#09090bff` 13/500 with description
    `#505056ff` 12pt; label y < input y < description y; required star
    `#ce2d32ff` with reader name `API key required`; error row present under the
    input, `role:alert` named `Enter a valid email`, message `#bf2328ff`, Email
    label invalid `#bf2328ff`, description hidden; `error={true}` turns Name
    `#bf2328ff` with no error row and the description still shown; custom
    optional note 可选 `#505056ff` with name `Website 可选`; disabled Locked
    `#a1a1aaff` and its star `#a1a1aaff`; trailing link sits right of the
    label; unlabeled field has no label row and shows its help and input;
  - theme toggle: label `#fafafaff`, description `#b4b4baff`, error `#ff9592ff`,
    disabled `#52525bff`, star `#cb3c41ff`.
- Screenshots: `docs/screenshots/field/light.png`, `dark.png` (760×270;
  required/description/trailing, error, optional and disabled fields).
- Demo: `gallery/src/demos/field.tsx` (top of the Fields section); gallery
  tests check the demo email input. Gallery screenshots are now 1100×3680.
