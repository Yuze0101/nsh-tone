---
title: Form
description: "ToneForm + ToneFieldset + ToneFormField — Tone UI's form system on NSH signals (looks/form.ts + form-context.ts): 16pt-gap full-width form column with group semantics, errors map flowing by name into ToneField/ToneInput/ToneTextarea, 16pt-radius card or plain fieldset (15pt/600 legend, 13pt muted description, 12pt inner stack, 45% disabled propagating to controls), named-control value registration + Enter / type=\"submit\" submit, onSubmit(preventDefault) and valid-only onFormSubmit(values), ToneFormField TanStack-shaped adapter and extractToneFieldError; all colours from tone-* tokens."
order: 71
group: form
---

# Form

`ToneForm` is Tone's form container, built on NSH with **signals + context**
(no DOM `<form>` / `FormData` / TanStack Form): a full-width `role="group"`
column with a 16pt gap that propagates an `errors` map by field `name` into
`ToneField`, `ToneInput` and `ToneTextarea`, collects live values registered by
named controls, and on submit first calls `onSubmit(event)` (with `values`,
`errors`, `preventDefault()` and `defaultPrevented`) and then — when not
prevented and the form is valid (the `errors` map has no non-empty message and
no `ToneField` is invalid) — calls `onFormSubmit(values)`. `ToneButton
type="submit"` and Enter in a `ToneInput` inside the form submit it;
`ToneButton` defaults to `type="button"` so ordinary buttons never submit by
accident.

`ToneFieldset` groups fields: `plain` (unframed) or `card` (`tone-bg-surface`
fill, 1pt `tone-border` edge, 16pt corners and padding) with a 15pt/600
negative-tracking legend, a 13pt muted description and a 12pt inner stack;
`disabled` dims it to 45% opacity and disables inner `ToneField` / `ToneInput` /
`ToneTextarea` / `ToneCheckboxGroup` / `ToneButton` through context.

`ToneFormField` accepts a TanStack-Form-like `{ name, state: { meta:
{ isTouched, errors } } }` object, extracts the first message from strings,
Standard Schema issue objects or `{ message }` objects with
`extractToneFieldError`, and renders a `ToneField`.

```tsx
import { signal } from "nsh";
import {
  ToneForm,
  ToneFieldset,
  ToneField,
  ToneInput,
  ToneButton,
  type ToneFormErrorsMap,
} from "nsh-tone";

function ProjectForm() {
  const name = signal("ag");
  const errors = signal<ToneFormErrorsMap>({ name: "At least 3 characters" });
  return (
    <ToneForm
      errors={errors()}
      onSubmit={() => {}}
      onFormSubmit={(values) => {
        if (String(values.name).trim().length < 3) {
          errors.set({ name: "At least 3 characters" });
        } else {
          errors.set({});
        }
      }}
    >
      <ToneFieldset variant="card" legend="Project" description="Shown on builds">
        <ToneField name="name" label="Project name" required description="At least 3 characters">
          <ToneInput
            name="name"
            accessibilityLabel="Project name"
            value={name()}
            onChange={(e) => name.set(e.value)}
          />
        </ToneField>
      </ToneFieldset>
      <ToneButton type="submit" size="sm" label="Submit" />
    </ToneForm>
  );
}
```

## Types

```ts
type ToneFormErrorsMap = Record<string, string | string[] | undefined>;
type ToneFormValidationMode = "onSubmit" | "onBlur" | "onChange"; // default "onSubmit"
type ToneFieldsetVariant = "plain" | "card";

interface ToneFormSubmitEvent {
  readonly values: Record<string, unknown>;
  readonly errors: ToneFormErrorsMap;
  preventDefault(): void;
  readonly defaultPrevented: boolean;
}

interface ToneTanStackFieldLike {
  name: string;
  state: { meta: { isTouched: boolean; errors: ReadonlyArray<unknown> } };
}
```

## API — ToneForm

`ToneForm` (aliases `Form`, `FormProps`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `errors` | `Live<ToneFormErrorsMap \| undefined>` | — | Validation errors by field name; consumed by nested `ToneField`, `ToneInput`, `ToneTextarea`; values are non-empty strings or string arrays (the first non-empty entry is used) |
| `validationMode` | `Live<"onSubmit" \| "onBlur" \| "onChange" \| undefined>` | `"onSubmit"` | Tone API parity; stored on the form context and read with `useToneFormContext().validationMode()`; NSH has no built-in field validators, so it does not change when external errors show |
| `onFormSubmit` | `(values: Record<string, unknown>) => void` | — | Called with collected values when the form is valid and not prevented |
| `onSubmit` | `(event: ToneFormSubmitEvent) => void` | — | Called first on every submit attempt (even invalid); `event.preventDefault()` stops `onFormSubmit` |
| `values` | `Live<Record<string, unknown> \| undefined>` | — | NSH extension: extra / override values merged over registered controls at collection |
| `id` | `string` | — | Root `nativeID` |
| `name` | `string` | — | Accepted for Tone API parity (NSH has no DOM form name) |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | Reader name of the `role="group"` container |
| `accessibilityHint` | `string \| null` | — | Container reader hint |
| `aria-describedby` | `string \| null` | — | Becomes the container `accessibilityDescription` |
| `class` / `className` | `string` | — | Root column classes (`className` wins) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the form column style |
| `testID` | `string` | — | Root test ID |
| `children` | `JSX.Element \| JSX.Element[]` | — | Fields, fieldsets and buttons |

### Value collection and validity

- **Sources**: `ToneInput`, `ToneTextarea` and `ToneCheckboxGroup` register a
  live `() => current()` getter through `useToneFormValue` when their `name`
  exists (or the nearest `ToneField.name` / `ToneInputGroup.name` for inputs);
  submit reads each getter into `values` and then merges the `values` prop.
  Custom controls call `useToneFormValue(name, getter)` in their body to register.
- **Validity**: the form is invalid when `toneFormErrorsHaveAny(errors)` is
  true (any string or string array carries a non-empty message) or any
  registered valid `ToneField` is invalid (explicit `error` / `invalid` or a
  resolved error); `onSubmit` still runs, `onFormSubmit` is skipped.
- **Registered controls**: `ToneInput` and `ToneTextarea` read the nearest
  `ToneField` context and inherit `controlId` (`nativeID`), `name`, `invalid`,
  `disabled`, `required`, error and description; they register their value with
  the form by `name`. Inside a `ToneField` they do not render the form error
  again (the `ToneField` `role="alert"` row shows it); `error={false}` suppresses
  the form error. `ToneCheckboxGroup` registers its selected array and inherits
  `ToneField` / `ToneFieldset` disabled state.

## API — ToneFieldset

`ToneFieldset` (aliases `Fieldset`, `FieldsetProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `legend` | `string` | — | 15pt/600, −0.015em tracking, `tone-ink` heading; also the group reader name unless `accessibilityLabel` / `aria-label` is given |
| `description` | `string` | — | 13pt/400, line height 21.13, `tone-ink-muted` note 6pt under the legend |
| `variant` | `Live<"plain" \| "card" \| undefined>` | `"plain"` | `card`: `tone-bg-surface` fill, 1pt `tone-border` edge, 16pt corners, 16pt padding |
| `disabled` | `Live<boolean \| undefined>` | `false` | 45% opacity; disables inner `ToneField` / `ToneInput` / `ToneTextarea` / `ToneCheckboxGroup` / `ToneButton` through context; container `accessibilityState.disabled` is true |
| `id` | `string` | — | Root `nativeID` |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | Overrides the group reader name (defaults to `legend`) |
| `aria-describedby` | `string \| null` | — | Becomes the container `accessibilityDescription` |
| `class` / `className` | `string` | — | Root classes (`className` wins) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the root style |
| `testID` | `string` | — | Root test ID; legend `${testID}-legend`, description `-description`, inner stack `-body` |
| `children` | `JSX.Element \| JSX.Element[]` | — | Fields (12pt stack gap) |

## API — ToneFormField and `extractToneFieldError`

- `ToneFormField` (`ToneFormFieldProps`): accepts `field: ToneTanStackFieldLike`,
  `showUntouchedError?: boolean` (default `false`) and every `ToneFieldProps`
  except `name` / `error` (`label`, `required`, `optional`, `optionalLabel`,
  `hint`, `description`, `invalid`, `disabled`, `trailing`, `children`,
  `testID`, `style`, `class`, `controlId`, `htmlFor`). When `isTouched` or
  `showUntouchedError` is true it passes
  `extractToneFieldError(field.state.meta.errors)` as the error to `ToneField`
  (with `name = field.name`).
- `extractToneFieldError(errors?: ReadonlyArray<unknown>): string | undefined`:
  returns the first non-empty string, or the non-empty string `message` of an
  object (Standard Schema / zod / valibot / arktype issue shapes).

## Context and helper exports (`ui/form.tsx` and `ui/form-context.ts`)

- Types: `ToneFormErrorsMap`, `ToneFormSubmitEvent`, `ToneFormContextValue`,
  `ToneFieldContextValue`, `ToneFieldsetContextValue`, `ToneFormValidationMode`,
  `ToneFieldsetVariant`, `ToneTanStackFieldLike`.
- Contexts: `ToneFormContext`, `ToneFormErrorsContext`, `ToneFieldContext`,
  `ToneFieldsetContext` (`nsh` `context<T>()`, defaults `null` / `undefined`).
- Functions: `useToneFormContext()` (nearest form context), `useToneFieldContext()`
  (nearest field context), `useToneFormError(name?)` (reads the form errors map,
  returning the message or `null`), `useToneFormValue(name, getter)` (registers
  a control value getter while mounted, unregistering on cleanup),
  `resolveToneFormError(errors, name?)`, `normalizeToneFormErrors(errors)`
  (drops `undefined` keys), `toneFormErrorsHaveAny(errors)`.
- Look exports (`looks/form.ts`): `formLook({ style? })` (`rootStyle`: column,
  stretch, gap 16, width 100%, minWidth 0); `fieldsetLook({ variant?, disabled?,
  style? })` (`rootStyle`: column, gap 12, minWidth 0, margin/padding 0, no
  border; `card` adds `radii.lg` 16 corners + continuous, 1pt `tone-border`,
  `tone-bg-surface` and 16pt padding; disabled opacity 0.45; `legendStyle`:
  `text.base` 15pt, `weights.semibold` 600, line height `15 × leadingBody`
  24.3, letter spacing `-0.225`, `tone-ink`, `marginBottom: 2`;
  `descriptionStyle(underLegend)`: 13pt, line height `13 × 1.625` 21.13,
  `tone-ink-muted`, `marginTop: -8` (0 without a legend); `innerStyle`: column,
  gap 12, minWidth 0).

## Behaviour and measurements

- **Basic form structure (light, 420 wide, linux pointer)**: `form-basic` is
  420×289 (x=20, y=20), `role="group"` named `Project form`. The plain fieldset
  `form-profile` is 420×245 (y=20) with no background or border; its legend
  `Project` is 15pt/600, line height 24.3, tracking −0.225, `#09090bff`, at y=20
  height 24; the description `Manage core settings` sits at y=50 height 21
  (6pt under the legend) at 13pt/400, line height 21.13, `#505056ff`. Field
  `Project name` is y=83 height 86: label row height 18 (label text height 16;
  right hint `3+ chars` at x=382, 13pt `#505056ff`), input y=107 height 36,
  width 420, `#ffffffff` fill, `#ce2d32ff` danger edge, 10pt corners, 1pt edge,
  trough shadow `{0,1,2,0,#09090b06}`; input reader name `Project name`,
  description `At least 3 characters`; error row y=149 height 20, `role="alert"`
  named `At least 3 characters`, text 12pt, line height 19.8, `#bf2328ff`, and
  the label turns `#bf2328ff`. Field `Alert email` is y=181 height 84; Submit
  is x=20 y=281 69×28 and `Cancel` x=97 y=281 69×28. The first screen has 4
  alerts (basic name plus extra's apiKey, bio and slug, one each).
- **Card fieldset**: `form-card` 420×181 with `#ffffffff` fill, `#e8e8ebff`
  edge, `[16,16,16,16]` corners, 1pt edge; the legend sits at `(x+17, y+17)`
  height 24 (1pt border + 16pt padding), the description at legend bottom +6
  (y+41) height 21, and the `-body` stack at description bottom +12 (y+80)
  height 84, width 386; the group is named `Workspace`.
- **Disabled fieldset**: `form-off` root opacity ≈ 0.45; group `role="group"`
  named `Locked`, `disabled=true`; inner `ToneInput` `enabled=false` and
  `ToneButton` `enabled=false`; pressing the button throws the disabled error
  and its callback count stays 0.
- **Errors and overrides**: `form-extra`'s `errors` is `{ apiKey: "API key is
  required", bio: ["Too short", "Needs detail"], slug: "Slug taken", ignored:
  "Should be suppressed" }`. A bare `ToneInput name="apiKey"` shows the form
  error row directly (alert `API key is required`, same description, danger
  edge `#ce2d32ff`); `ToneTextarea name="bio"` inside `ToneField name="bio"`
  shows a single alert `Too short` (first array entry; one `Too short` text on
  the page), textarea description `Too short`, danger edge; `ToneField
  error="Override error"` overrides form error `Slug taken` (the latter never
  appears) and the slug input description is `Override error`; `ToneField
  error={false}` on `ignored` suppresses `Should be suppressed` and keeps the
  normal `#8c8c91ff` edge.
- **Submit lifecycle**: initially `errors` holds the name error; Submit →
  raw `onSubmit` count `raw` 1 (`prevented no`), `onFormSubmit` skipped
  (`submits` 0), error stays; Cancel → `cancel` 1 without changing raw/submits.
  Clearing and typing `alpha` removes the name error and drops page alerts to
  3; Submit → `onFormSubmit` receives `{ name: "alpha", email:
  "ops@acme.dev" }`, `submits` 1, `raw` 2, `saved alpha|ops@acme.dev`. Changing
  the email to `bad` and submitting runs `onFormSubmit`, the handler sets
  `email: "Enter a valid email"`, the field shows its alert, the input draws the
  danger edge, page alerts become 4, `submits` stays 1 and `raw` 3; typing
  `ops@tone.dev` clears it, and Enter in the email input submits → `submits` 2,
  `raw` 4, `saved alpha|ops@tone.dev`.
- **Explicit values and preventDefault**: `form-prevent`'s `values={{ extra:
  "extra-value" }}` merges with the registered `note`, so the first
  `onFormSubmit` receives `{"note":"hello","extra":"extra-value"}`; with Prevent
  on, the next submit logs `prevented:true` in `onSubmit` and skips
  `onFormSubmit` (`submits` stays 1, `raw` 2); turning Prevent off, editing note
  to `hi` and submitting gives `{"note":"hi","extra":"extra-value"}`.
- **Collection across controls**: with errors present, `form-extra` submits
  with `raw` 1, `submits` 0; pressing Clear errors (empties the errors map and
  clears the explicit slug error) removes all errors, drops page alerts to 1 and
  restores the normal `#8c8c91ff` edges; submitting then calls `onFormSubmit`
  with `apiKey=sk_test;bio=hi;slug=taken;ignored=ok;ws=tone-ui` (ToneInput,
  ToneTextarea, named inputs inside ToneField and the `error={false}` field all
  contribute their registered values).
- **ToneFormField adapter**: with `isTouched=false` and `errors=["Too short"]`
  no error shows and the description remains visible (`Public handle`); Touch
  shows alert `Too short`, replaces the description with the error row and
  draws the danger edge; switching to `[{ message: "Object issue" }, "Second"]`
  shows alert `Object issue` (one text).
- **Dark tokens**: card fieldset `#171719ff` fill, `#262629ff` edge, 16pt
  corners; disabled fieldset opacity ≈ 0.45; legend `#fafafaff`; description and
  hint `#b4b4baff`; error text `#ff9592ff`; invalid label `#ff9592ff`; invalid
  input `#121213ff` fill, `#cb3c41ff` edge, inset trough
  `{0,1,1.5,0,#0000003d,inset}`.

## Differences from Tone

- **No DOM `<form>` / `FormData` / TanStack Form**: Tone's `ToneForm` wraps
  `@base-ui/react/form`, collecting named inputs through real `<form>` /
  `FormData` and pairing with `@tanstack/react-form`; NSH has none of these and
  uses **signals + context** (`form-context.ts`): `ToneInput`, `ToneTextarea`
  and `ToneCheckboxGroup` — or any control calling `useToneFormValue(name,
  getter)` — register live value getters by `name`, read at submit and merged
  with the NSH `values` prop. Custom controls that merely accept a `name` prop
  without registering are not collected automatically; call `useToneFormValue`
  or pass `values`.
- **No TanStack hook re-exports**: Tone exports `useToneForm = useForm`,
  `useToneFormField = useField` and `useToneFormStore = useStore`; NSH keeps
  values/errors in signals and provides `useToneFormContext`,
  `useToneFormValue`, `useToneFormError` and the `ToneFormField` adapter for the
  same field-like object.
- **Submit event shape**: Tone's `onSubmit` is a React DOM submit handler and
  BaseForm calls `onFormSubmit` after its own validation; NSH's `onSubmit`
  receives `ToneFormSubmitEvent { values, errors, preventDefault(),
  defaultPrevented }` and runs first on every attempt; `preventDefault()` stops
  `onFormSubmit`, which runs only when the `errors` map has no non-empty message
  and no `ToneField` is invalid. `validationMode` is stored on the context only
  (NSH has no Base UI Field validators or TanStack validators) and external
  errors always show immediately.
- **Enter submission**: in Tone, implicit `<form>` submission depends on the
  browser and a submit button; in NSH `ToneInput` on Return (outside IME
  composition) runs its own `onSubmit` and then calls the nearest `ToneForm`'s
  `submit()`; `ToneTextarea` is multiline and does not auto-submit. IME Enter is
  already swallowed by `ToneInput`'s composition guard, so `ToneForm` needs no
  extra `onKeyDown` check. `ToneButton` defaults to `type="button"`; submit
  buttons pass `type="submit"` explicitly (Tone's `ToneButton` renders a native
  `<button>`, whose default type is submit). `type="reset"` is accepted as a
  plain button (NSH has no native form reset).
- **ToneField integration**: Tone wires ids/ARIA through `BaseField.Root` and
  reads `useToneFormError(name)`; NSH's `ToneField` gains `name`, `controlId`,
  `htmlFor` and `hint`, reads `ToneFormContext` (explicit `error` wins;
  `error={false}` suppresses; otherwise `form.errorFor(name)`), registers its
  validity and provides the field context (`controlId`, `name`, error /
  description, invalid / disabled / required) to child controls. NSH has no
  label/for or DOM ids; `ToneInput` / `ToneTextarea` inherit `nativeID`,
  disabled, required, invalid and description from the field context, and do
  not render a second form error row inside a `ToneField`.
- **ToneFieldset has no native `<fieldset>`/`<legend>`**: Tone uses
  `@base-ui/react/fieldset` with native fieldset/legend and the disabled
  attribute; NSH rebuilds the same visuals from `View` + `Text` (15pt/600
  legend, 2pt bottom margin, description pulled up 8pt, 12pt inner stack, card
  16pt corners/padding). The root is `role="group"` named by the legend;
  `disabled` propagates through context to `ToneField` / `ToneInput` /
  `ToneTextarea` / `ToneCheckboxGroup` / `ToneButton` rather than native
  fieldset disabling (other plain `View` children only get the 45% dim).
- **No collapse animation on errors**: like the existing `ToneField`, error
  rows appear and disappear immediately — no `ToneCollapse`, no
  `ToneFieldError` `forceShow` or last-message latch; `ToneField` keeps its
  existing 12pt/400 line-height 19.8 `fieldErrorStyle` (Tone's `ToneFieldError`
  is 13pt/500 with `pt-1`). `ToneForm(name)` is accepted for parity only.
- **NSH extras**: `errors`, `validationMode`, `values`, `style`, `variant` and
  `disabled` accept `Live`; added `ToneForm.values`, `useToneFormContext`,
  `useToneFormValue`, `useToneFormError`, `useToneFieldContext`,
  `resolveToneFormError`, `normalizeToneFormErrors`, `toneFormErrorsHaveAny`,
  `ToneFormSubmitEvent`, `ToneField.name/controlId/htmlFor/hint`,
  `ToneInput/ToneTextarea.name/id`, `ToneButton.type`, form-context
  integration in `ToneCheckboxGroup` / `ToneInput` / `ToneTextarea` and a
  default export.
