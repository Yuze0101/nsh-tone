---
title: Checkbox Group
description: "ToneCheckboxGroup — Tone UI's multi-select checkbox group on NSH View (role group) + ToneCheckbox list rows and custom pressable cards + looks/checkbox-group.ts: list/cards variants, vertical/horizontal layouts, icons/descriptions/meta, controlled and uncontrolled value arrays, group/item disabled, required star, inline danger error row, zh/en default reader names and aria aliases; all colours from tone-* tokens."
order: 67
group: form
---

# Checkbox Group

`ToneCheckboxGroup` organises a set of multi-select checkboxes into a
labelled `group`: `list` (checkbox rows) or `cards` (bordered tiles),
vertical or horizontal layout, optional per-option icon / description /
trailing `meta`, controlled `value` or uncontrolled `defaultValue`, an
`onValueChange` callback, group and item disabled states, a `required`
marker, an inline danger error row, English / Chinese default reader names
and Tone's `aria-*` aliases. Tone builds on Base UI `CheckboxGroup` with
native `input` + `<label htmlFor>` and Tailwind breakpoint grids; NSH uses
a `View` (`role="group"`) for the options, reuses `ToneCheckbox` for list
rows (with Tone's caption typography and an optional leading icon), and
renders cards as focusable pressable `View`s (`role="checkbox"`) whose
trailing box comes from `checkboxLook`. Looks live in
`looks/checkbox-group.ts`; every colour comes from `tone-*` tokens (no
colour literals).

```tsx
import { signal } from "nsh";
import { ToneCheckboxGroup, type ToneCheckboxGroupOption } from "nsh-tone";

const SCOPES: ToneCheckboxGroupOption[] = [
  { value: "offline", label: "Offline cache", description: "Keep recent notes on device", icon: "download", meta: "128 MB" },
  { value: "realtime", label: "Realtime", description: "Sync every keystroke", icon: "zap", meta: "Live" },
  { value: "backup", label: "Backup", meta: "Daily", disabled: true },
];

function SyncScope() {
  const scope = signal<string[]>(["offline"]);
  return (
    <ToneCheckboxGroup
      label="Sync scope"
      variant="cards"
      options={SCOPES}
      value={scope()}
      onValueChange={(next) => scope.set(next)}
    />
  );
}
```

## API — ToneCheckboxGroupOption

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Option value stored in the value array |
| `label` | `string` | — | Visible title and reader name |
| `description` | `string` | — | Supporting text under the label (makes the label 500-weight and aligns card bodies to the top) |
| `icon` | bundled Lucide icon name | — | Leading icon (14pt in lists, 16pt in cards, `tone-ink-muted`); NSH uses a bundled icon name instead of Tone's arbitrary `ReactNode` |
| `meta` | `string` | — | Trailing tabular note on cards (13pt/500/`tone-ink-muted`) |
| `disabled` | `boolean` | `false` | Disables one option (presses throw `ERR_NSH_TEST_DISABLED`) |
| `testID` | `string` | — | Item test ID override; defaults to `${testID}-item-${value}` (non-alphanumerics become `_`) |

## API — ToneCheckboxGroup

`ToneCheckboxGroup` (aliases `CheckboxGroup`, `CheckboxGroupProps`; also
the default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | `ReadonlyArray<ToneCheckboxGroupOption>` | — | Option list |
| `value` | `Live<ReadonlyArray<string> \| undefined>` | — | Controlled selected values; internal uncontrolled state is used while absent |
| `defaultValue` | `ReadonlyArray<string>` | `[]` | Uncontrolled initial selection (used when `value` is absent) |
| `onValueChange` | `(value: string[]) => void` | — | Value change callback: newly checked values append at the end, unchecking preserves the rest |
| `onChange` | `(value: string[]) => void` | — | NSH convenience alias of `onValueChange` |
| `label` | `Live<string \| undefined>` | — | Group label (14pt/500/`tone-ink-secondary`); appends ` *` when `required` |
| `orientation` | `Live<"vertical" \| "horizontal" \| undefined>` | `"vertical"` | Vertical stack or horizontal wrap (lists: 20pt column / 8pt row gap; cards: equal-grow wrapping tiles) |
| `variant` | `Live<"list" \| "cards" \| undefined>` | `"list"` | `list` checkbox rows or `cards` bordered tiles |
| `disabled` | `Live<boolean \| undefined>` | `false` | Disables the whole group (all options disabled, `accessibilityState.disabled`) |
| `required` | `Live<boolean \| undefined>` | `false` | Appends `*` to the visible label (Tone's group label draws no star; NSH shows the required mark) |
| `sound` | `boolean` | `true` | Accepted for Tone API parity; NSH has no built-in Tone sound engine, no effect |
| `id` | `string` | — | `nativeID` on the group view |
| `name` | `string` | — | Nearest field or group name; when present, registers the selected value array with `ToneForm` through `useToneFormValue` (no effect without a form) |
| `error` | `Live<string \| boolean \| null \| undefined>` | — | A truthy boolean or `aria-invalid` puts group/items in the danger state; a non-empty string also renders the inline `role="alert"` error row |
| `locale` | `Live<string \| undefined>` | `"en"` | Language of the default reader name (`zh*` selects "复选框组", otherwise "Checkbox group") |
| `accessibilityLabel` / `ariaLabel` / `aria-label` | `string \| null` | — | Explicit reader name, preferred over `label` and the default |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Invalid-state alias (`aria-invalid="true"` triggers invalid visuals without an error message) |
| `aria-describedby` | `string` | — | Becomes the group's `accessibilityDescription` when there is no error message |
| `aria-labelledby` | `string` | — | Accepted for Tone API parity; NSH has no DOM id association, so reader names still resolve explicit name → `label` → default |
| `class` / `className` | `string` | — | Classes on the option container (`className` wins) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the option container |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Merged over the outer label + options + error column |
| `testID` | `string` | — | Group test ID; label is `${testID}-label`, error row `${testID}-error`, items default to `${testID}-item-${value}` |

## Look exports (`looks/checkbox-group.ts`, also from the root entry)

- `CheckboxGroupVariant` (`"list" | "cards"`), `CheckboxGroupOrientation`
  (`"vertical" | "horizontal"`).
- `checkboxGroupLook({ variant?, orientation? })`: `rootStyle` (column, gap
  8), `labelStyle` (`caption` 14pt/500/`tone-ink-secondary`), `groupStyle`
  (vertical list column gap 8; horizontal list row wrap columnGap 20 /
  rowGap 8; vertical cards column gap 8; horizontal cards row wrap gap 8
  stretch), `errorRowStyle` (row, center, gap 6), `errorTextStyle`
  (13pt/500/`tone-danger-ink`), list `listBodyStyle` (column, gap 2, flex
  shrink), `listLabelRowStyle` (row, center, gap 6), `listLabelStyle({
  disabled?, multiline? })` (`caption` 14pt, 500 multiline / 400 single
  line, `tone-ink-disabled` when disabled), `listDescriptionStyle`
  (`caption` 14pt/400/`tone-ink-muted`, `leadingBody` line height).
- `checkboxCardLook({ checked?, disabled?, invalid?, multiline?, grow? })`:
  `style` (row, space-between, gap 12, 44pt touch minimum, paddingH 12,
  paddingV `rowPy`, `radii.lg` 16, 1pt border, checked
  `tone-accent-border` + selected fill, invalid `tone-danger` + surface
  fill, idle `tone-border` + surface fill, transitions; `grow` adds
  `flexGrow 1` / `flexBasis 240` / `minWidth 200`), `hoverStyle` (idle
  enabled tiles only → `tone-border-hover`), `activeStyle` (scale 0.99),
  `focusVisibleStyle` (`focusRing()`), `disabledStyle` (opacity 0.45),
  `bodyStyle`, `textStyle`, `labelStyle` (14pt/500/`tone-ink`),
  `descriptionStyle` (14pt/400/`tone-ink-muted`), `metaStyle`
  (13pt/500/tabular/`tone-ink-muted`), `trailingStyle`.

## Behaviour and measurements

- **List and typography (light, 900 wide)**: inside the 860-wide group the
  "Notification channels" label is 14pt/500/`#323236ff`; the described "Doc
  sync" title is 14pt/500/`#09090bff` and "Changes to shared docs" is
  14pt/400/`#505056ff` (line height 22.68); the plain "Release digest"
  title is 14pt/400/`#09090bff`; disabled "Locked" is `#a1a1aaff` with the
  whole row at 0.45 opacity. List rows are ≥44pt tall (45–46pt with a
  description, 44pt without), spaced 8pt vertically; horizontal groups sit
  on one row with 20pt column gaps.
- **Accessibility structure**: the group is `role="group"`; its name
  resolves explicit `accessibilityLabel`/`ariaLabel`/`aria-label` → `label`
  → default `Checkbox group` / `复选框组`; `aria-invalid="true"` and
  `error={true}` expose invalid on group and items without an error row.
  Both list and card options are `role="checkbox"` reporting `checked`,
  `disabled`, `label` and `description` (cards also set
  `accessibilityHint` and `accessibilityDescription`). Group `disabled`
  propagates to every option and blocks presses.
- **Controlled list interaction**: initial `["sync","mentions"]`; pressing
  "Release digest" appends to `sync,mentions,digest`; unchecking "sync"
  gives `mentions,digest`; re-checking "sync" appends at the end
  (`mentions,digest,sync`). Each change fires `onValueChange` (logged as
  `sync+mentions+digest | mentions+digest | mentions+digest+sync`). Disabled
  items and disabled groups throw `ERR_NSH_TEST_DISABLED` on press.
- **Uncontrolled**: `defaultValue=["b"]` starts with Beta checked; checking
  Alpha gives `b,a`, unchecking Beta gives `a`, unchecking Alpha gives the
  empty array (log `b | b+a | a | none`) while firing `onValueChange`.
- **Card tiles (light)**: selected "Offline cache" has a `#09090b0f`
  background (`tone-bg-selected`), a 1pt `#d4d4d8ff` border
  (`tone-accent-border`), corners `[16,16,16,16]`, border widths
  `[1,1,1,1]` and is 64pt tall; idle "Realtime" has `#ffffffff` fill,
  `#e8e8ebff` edge and is 63pt tall; disabled "Backup" sits at 0.45 opacity
  and is 44pt tall. The trailing 16×16 box fills `#09090bff` with an 11pt
  check when selected; when unchecked it fills `#ffffffff` with an
  `#8c8c91ff` edge. Card meta (`128 MB`) is 13pt/500/`#505056ff`.
- **Invalid**: a cards group with `error="Pick at least one destination"`
  renders an inline `role="alert"` row (`circle-alert` 12pt + 13pt/500/
  `#bf2328ff` text) and its `accessibilityDescription` is the message; all
  cards switch to a `#ce2d32ff` border on `#ffffffff` fill; a checked box
  fills `#ce2d32ff`, an unchecked error box stays `#ffffffff` with a
  `#ce2d32ff` edge. Cards in the error group still toggle while keeping the
  danger border and state.
- **Required and locales**: `required` shows ` *` after the label
  ("Required picks *", still 14pt/500/`#323236ff`); `locale="zh-CN"`
  without a label names the group "复选框组"; `locale="zh-TW"` with
  `label="渠道"` uses "渠道" and Chinese horizontal options toggle normally.
- **Horizontal layout**: list options `Email` / `Push` / `SMS` share one y
  with 20pt x gaps; horizontal cards in an 860-wide group share one y and
  measure about 281/282/281 wide (`flexGrow 1` + `flexBasis 240` + 8pt
  gaps), ending at 880.
- **Dark tokens**: group label `#d4d4d8ff`; list title `#fafafaff`;
  disabled title `#52525bff`; descriptions and meta `#b4b4baff`; error text
  `#ff9592ff`; selected card fill `#ffffff1a` with `#fafafa33` edge; idle
  and disabled cards `#171719ff` with `#262629ff` edge; error cards
  `#171719ff` with `#cb3c41ff` edge; checked box `#fafafaff`, checked error
  box `#c6292eff`, unchecked error box `#171719ff` with `#c6292eff` edge.

## Differences from Tone

- **Foundation**: Tone composes Base UI `CheckboxGroup` (which owns the
  value array and all-values list) with native `<input type="checkbox">` +
  `<label htmlFor>`; NSH renders a `View` (`role="group"`, invalid/disabled
  in `accessibilityState`) containing `ToneCheckbox` rows (lists) or custom
  pressable `View`s (cards, `role="checkbox"`). No hidden form field exists;
  when `name` is present it registers the selected value array with the nearest
  `ToneForm` through `useToneFormValue`.
- **Card layout and grid**: Tone uses responsive Tailwind grid columns (1,
  `sm` 2, `lg` 3) and `space-y-2`; NSH has no breakpoint classes and uses
  flex-wrap with equal growth (`flexGrow 1`, `flexBasis 240`, `minWidth
  200`), yielding three ~281pt columns at 860pt and wrapping at narrower
  widths rather than exact 1/2/3 breakpoints.
- **No collapse animation on the error row**: Tone wraps the alert in
  `ToneCollapse` with `lastErrorRef` to animate and keep the last string
  while collapsing; NSH renders the `role="alert"` row directly from the
  current message (no collapse motion and no last-message latch) and omits
  it when the error is empty, `false`, `null` or `true`. `error={true}` and
  `aria-invalid="true"` still enter the danger visual state.
- **Form context and sound**: Tone inherits
  name/disabled/required/label/invalid/error from `ToneFieldContext` and
  triggers selection haptics plus a tick sound; NSH now ships
  `ToneFieldContext` / `ToneFieldsetContext` / `ToneFormContext` (see
  [Form](/api/form)): `ToneCheckboxGroup` inherits field and fieldset disabled
  state and registers its selected value array with `ToneForm` when `name` (or
  the nearest `ToneField.name`) exists, but still does not consume the form
  `errors` map — label/invalid/error/required remain explicit props (use a
  `ToneField` with `name` to align). `sound` is accepted only for API parity
  (no audio or haptic).
- **ARIA mapping**: Tone writes `aria-label` / `aria-labelledby` /
  `aria-describedby` / `aria-invalid` to the DOM; NSH has no DOM
  attributes, so `aria-label`, `ariaLabel` and `accessibilityLabel` map to
  the group reader name, `aria-invalid` feeds the danger state, and
  `aria-describedby` becomes `accessibilityDescription` when there is no
  error message. An explicit `label` becomes the reader name directly
  (instead of `aria-labelledby`). `required` shows a visible `*` because
  NSH's `AccessibilityState` has no required field.
- **Icons and option extras**: Tone's `icon` is any `ReactNode`; NSH uses a
  bundled Lucide icon name (`ToneIconName`, 14pt lists / 16pt cards). NSH
  adds an option `testID`, a component `onChange` alias, `style` /
  `wrapperStyle`, `class` / `className`, `locale`-based Chinese default
  reader names, and `Live` reactivity for `orientation`, `variant` and the
  value arrays.
- **List rows and card details**: list rows come from `ToneCheckbox` (16pt
  `checkboxLook` box, 10pt row gap, 44pt touch minimum, 45% disabled dim)
  with Tone's 14pt caption typography and 500 multiline / 400 single-line
  title weight; cards use press scale 0.99, an idle hover
  `tone-border-hover` edge, the `focusRing()` double halo and a 45% disabled
  dim, with the same token choices as Tone for selected and invalid states
  (`tone-accent-border` / `tone-bg-selected` / `tone-danger`).
