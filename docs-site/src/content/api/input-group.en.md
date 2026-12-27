---
title: Input Group
description: "ToneInputGroup (+ Addon, Text, Button) — Tone UI's composite input frame on NSH View + context + looks/input-group.ts: recessed Tone well (sm 32 / md 36 / lg 42, accent focus-within halo, danger invalid ring, 50% disabled dim), flush tone-bg-subtle addon strips with 1pt dividers and 9pt outer corners, muted 500-weight labels, flush side buttons with align inline-start/inline-end, and ToneInput context integration that drops the inner well to fill the frame borderless."
order: 66
group: form
---

# Input Group

`ToneInputGroup` aligns leading/trailing addons, inline labels, inputs and
optional side buttons inside one recessed Tone field frame. Tone relies on
CSS descendant selectors to strip the inner input's border/background and
to round/divide first and last children; NSH has no DOM selectors, so the
group provides a context (`ToneInputGroupContext`) carrying `size`,
`invalid`, `disabled` and `name`. `ToneInput` detects that context and
renders borderless and transparent inside the frame; addons, labels and
buttons read the same context for sizing. The frame, addon strips, text and
button looks live in `looks/input-group.ts` — all colours come from
`tone-*` tokens (no colour literals) and the frame supports hover,
focus-within/focus-visible rings and reduced-motion transitions.

```tsx
import { ToneInput, ToneInputGroup, ToneInputGroupAddon, ToneInputGroupText } from "nsh-tone";

function WorkspaceUrl(props: { value: string; onChange: (value: string) => void }) {
  return (
    <ToneInputGroup accessibilityLabel="Workspace URL">
      <ToneInputGroupAddon align="inline-start">
        <ToneInputGroupText>https://</ToneInputGroupText>
      </ToneInputGroupAddon>
      <ToneInput
        accessibilityLabel="Subdomain"
        value={props.value}
        onChange={(e) => props.onChange(e.value)}
      />
      <ToneInputGroupAddon align="inline-end">
        <ToneInputGroupText>.tonenote.dev</ToneInputGroupText>
      </ToneInputGroupAddon>
    </ToneInputGroup>
  );
}
```

## API — ToneInputGroup

`ToneInputGroup` (aliases `InputGroup`, `InputGroupProps`; also the default
export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `Live<"sm" \| "md" \| "lg" \| undefined>` | `"md"` | Frame height `32 / 36 / 42` (content height minus the 1pt borders), inherited by addons, labels, buttons and inner ToneInput |
| `invalid` | `Live<boolean \| undefined>` | `false` | Danger frame edge and danger focus ring; inherited by inner ToneInput's invalid state |
| `disabled` | `Live<boolean \| undefined>` | `false` | Dims the frame to 50%, exposes `disabled` on the group and disables contained ToneInput and ToneInputGroupButton |
| `name` | `string` | — | Form field name stored in the group context (Tone field-context parity; NSH has no hidden form field) |
| `children` | `JSX.Element \| JSX.Element[]` | — | Addons, labels, `ToneInput` and buttons in row order |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | Reader name for the `group` role |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged last over the frame (width, margin, flex) |
| `class` / `className` | `string` | — | Classes on the frame (`className` wins) |
| `testID` | `string` | — | Root test ID |

## API — ToneInputGroupAddon

Flush `tone-bg-subtle` strip with a 1pt `tone-border` divider on its inner
edge and 9pt (`radii.md - 1`) outer corners; inherits the group size and
stretches to the content height (34 / 30 / 40pt for md / sm / lg). It is
non-selectable (`userSelect: "none"`), centres its children with a 6pt gap
and pads `8 / 10 / 12pt` by size.

| Prop | Type | Default | Description |
|---|---|---|---|
| `align` | `Live<"inline-start" \| "inline-end" \| undefined>` | `"inline-start"` | `inline-start` rounds the left corners and draws the divider on the end (right); `inline-end` rounds the right corners and draws the divider on the start (left) |
| `children` | `JSX.Element \| JSX.Element[]` | — | Usually `ToneInputGroupText`, or icons/content |
| `accessibilityLabel` | `string \| null` | — | Label for the addon wrapper |
| `style` / `class` / `className` / `testID` | — | — | Style merged last, classes, test ID |

## API — ToneInputGroupText

Muted 500-weight readout sized by the group: 12pt (`xs`) for sm, 13pt
(`sm`) for md, 14pt (`caption`) for lg; colour `tone-ink-muted`, single
line. Accepts a string or number child (rendered in `Text` with that style)
or a JSX child (rendered in a 4pt-gap row).

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `JSX.Element \| string \| number` | — | Inline label content (`https://`, `USD`, `$`, …) |
| `accessibilityLabel` | `string \| null` | — | Reader label override |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the text/row style |
| `class` / `className` / `testID` | — | — | Classes, test ID |

## API — ToneInputGroupButton

Flush side button on `nsh/base` `Button`: `tone-bg-subtle` fill, 1pt
divider and 9pt outer corners on its side, 6pt gap, centred icon + label,
hover `tone-bg-hover`, active `tone-bg-active` with `scale: 0.98`, focus
ring, 45% disabled dim (suppressed under a disabled group so the group's 50%
dim applies once).

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | Visible label |
| `icon` | bundled Lucide icon name | — | Leading icon (12 / 14 / 16pt by size) |
| `children` | `JSX.Element` | — | Custom content replacing the default icon + label |
| `align` | `Live<"inline-start" \| "inline-end" \| undefined>` | `"inline-end"` | Side of the group: `inline-end` draws the divider on the start and rounds the right corners; `inline-start` mirrors it. NSH extension for Tone's `first:`/`last:` selectors |
| `disabled` | `Live<boolean \| undefined>` | `false` | Disables the button (also disabled when the group is disabled) |
| `onPress` | `() => void` | — | Press handler |
| `accessibilityLabel` | `string \| null` | `label` | Reader name |
| `style` / `class` / `className` / `testID` | — | — | Style merged last, classes, test ID |

Aliases: `InputGroupAddon`, `InputGroupText`, `InputGroupButton`, plus
`InputGroupAddonProps` / `InputGroupTextProps` / `InputGroupButtonProps`.

Look exports (`looks/input-group.ts`, also from the root entry):
`ToneInputGroupSize`, `ToneInputGroupAlign`, `inputGroupLook({ size?,
invalid?, disabled?, style? })` (frame style + hover/focusWithin/
focusVisible), `inputGroupAddonLook({ size?, align?, style? })`,
`inputGroupTextLook({ size?, style? })` (`textStyle` / `rowStyle`),
`inputGroupButtonLook({ size?, align?, disabled?, style? })` (button styles
+ `labelStyle` / `iconSize` / `iconTint`), `inputGroupInputLook({ size? })`
(the borderless input style used by ToneInput inside a group) and their
`…LookOptions` types.

## Behaviour and measurements

- **Frame, addons and borderless input (light, md)**: the 860-wide URL group
  is 860×36 with `#ffffffff` background, a `#8c8c91ff` 1pt edge,
  `[10,10,10,10]` corners and one trough shadow
  `{ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06" }`. The start addon
  lands at `x = 21, y = 54` (79×34) with `#fafafaff` fill, corners
  `[9,0,0,9]` and border widths `[0,1,0,0]`; the input starts at `x = 100`
  (665×34) with no background, border colours or shadow (it dropped its own
  well); the end addon sits at `x = 765` (114×34, ending at 879 inside the
  frame) with corners `[0,9,9,0]` and border widths `[0,0,0,1]`. The
  `https://` label is 13pt/500/`#505056ff`; the second group
  (`aria-label="Price"`) keeps its uncontrolled `483.90` value.
- **Typing and focus**: typing `-docs` appends to the controlled
  `handbook` input (`handbook-docs`), updates the mirror and the change log;
  while focused the frame edge becomes `#09090bff` and the shadow grows to
  two layers — the trough plus a 3pt-spread halo `#09090b29`.
- **Sizes**: sm groups are 32pt tall with 30pt inner content and 12pt
  addon labels; lg groups are 42pt tall with 40pt content and 14pt labels;
  md stays 36pt/34pt/13pt. Typing works in each size.
- **Invalid**: an `invalid` group draws a `#ce2d32ff` edge at rest and keeps
  the danger edge with a two-layer danger focus shadow after focusing the
  inner input; `accessibilityLabel` still names the group.
- **Buttons**: a trailing Copy button is 74×34 at `x = 805` with
  `#fafafaff` fill, corners `[0,9,9,0]`, border widths `[0,0,0,1]`
  (`#e8e8ebff`) and a 13pt/500/`#323236ff` label; a leading Prefill button
  (`align="inline-start"`) is 76×34 at `x = 21` with corners `[9,0,0,9]`
  and border widths `[0,1,0,0]`. Pressing each increments its count
  (`copies 1 · firsts 1`).
- **Disabled group**: the frame is at 50% opacity, the group and its
  children report `disabled: true`, the inner input is disabled and the
  Apply button keeps own opacity 1 while inheriting the group's 50%
  effective opacity; pressing it throws `ERR_NSH_TEST_DISABLED` without
  changing counts, and the input keeps `10.00`.
- **Dark tokens**: frame `#121213ff` with a `#6d6d73ff` edge and inset
  trough shadow `#0000003d`; addon and button surfaces `#121213ff` with
  `#262629ff` dividers; `https://` labels `#b4b4baff` 13/500; Copy label
  `#d4d4d8ff` 13/500; the inner input still has no background.

## Differences from Tone

- **No CSS descendant selectors**: Tone strips the inner input with
  `[&_input]` rules and sizes children with `first:`/`last:`; NSH passes a
  `ToneInputGroupContext` instead. `ToneInput` consumes it to become
  borderless/transparent, fill the remaining width and inherit group size,
  invalid and disabled states. Because the inner input's own label,
  description and error are omitted inside a group (Tone positions its
  alert absolutely below the input), put labels/errors outside with
  `ToneField` or mark the group `invalid`. Leading/trailing icons, clear
  and password controls on ToneInput still overlay the borderless field.
- **Button alignment is explicit**: there are no sibling selectors to pick
  `first:`/`last:`, so `ToneInputGroupButton` takes `align="inline-end"`
  (default) or `"inline-start"` to choose the divider and rounded corners.
  The button is built on `nsh/base` `Button` with `label` / `icon` /
  `children` / `onPress` rather than a raw HTML `<button>` and its event
  props; hover changes the background fill but keeps the label ink at
  `tone-ink-secondary` (Tone also shifts the label to `tone-ink`), while
  press scale 0.98, focus halo and 45% disabled dim match.
- **Disabled state**: Tone puts `pointer-events-none` on the group and a
  `data-disabled` attribute; NSH instead applies 50% opacity, exposes
  `accessibilityState.disabled`, marks the group `disabled`, and disables
  the inner ToneInput and buttons (presses throw
  `ERR_NSH_TEST_DISABLED`). Button own-disabled opacity is suppressed when
  the group is already dimmed so elements do not double-dim.
- **Invalid/form context**: `ToneInputGroup` accepts `name` and stores it
  in context for parity, but NSH has no `ToneFieldContext` /
  `useToneFormError` lookup, so invalid is explicit via `invalid` (or a
  child ToneInput's own invalid state contributes to the input, not to the
  frame edge). Tone also mirrors `data-invalid` / `data-disabled`; NSH uses
  styles and `accessibilityState`.
- **Addon edges and text**: dividers use logical `borderEndWidth` /
  `borderStartWidth` and explicit per-corner radii (`radii.md - 1 = 9`)
  rather than Tailwind `border-e` / `rounded-s-[calc(…)]`; labels are real
  `Text` styled by `inputGroupTextLook` (12/13/14pt by size) instead of an
  inline `<span>` inheriting font size from the addon.
- **Live props and extras**: `size`, `invalid`, `disabled`, `align` and
  `style` are `Live`; NSH adds `accessibilityLabel` (`aria-label` alias on
  the group), `class` / `className`, `testID`, and an explicit `disabled`
  prop on buttons. `ToneInputGroupText` accepts strings directly.
