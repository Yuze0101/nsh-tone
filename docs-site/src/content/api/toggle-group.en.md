---
title: Toggle Group
description: "ToneToggleGroup — Tone UI's toggle button group on nsh/base ToggleGroup + ToneToggle + looks/toggle.ts: single/collapsible/multiple selection, controlled and uncontrolled values, declarative items, ghost recessed track or outline row, horizontal/vertical, sm/md/lg, group and item disable, toolbar semantics and arrow keys."
order: 30
group: core
---

# Toggle Group

`ToneToggleGroup` arranges `ToneToggle`s inside `nsh/base` `ToggleGroup`; the
track appearance comes from `toggleGroupLook` in `looks/toggle.ts`:

- **Selection**: `type="single"` (default) presses at most one toggle;
  pressing the active toggle keeps it selected and fires nothing. Add
  `collapsible` to clear the selection to `""` on a second press.
  `type="multiple"` uses a string array, adds/removes freely and allows the
  empty array.
- **Value**: uncontrolled via `defaultValue` (none selected initially; `[]`
  for multiple), or controlled via `value` (string for single, string array
  for multiple). Both `onChange({ value })` and `onValueChange(value)` fire
  with the type matching `type`. When controlled and the parent does not
  update, presses still emit but the displayed selection stays as given.
- **Items**: declared in order as `{ value, label?, icon?, accessibilityLabel?,
  disabled?, testID? }`; each renders a `ToneToggle` whose reader name falls
  back to `label` (icon-only items must set `accessibilityLabel`). Default
  item test id: `${testID}-item-${value}`.
- **Appearance**: `variant="ghost"` (default) puts the toggles in a recessed
  `tone-bg-muted` pill with a 1px `tone-border` edge, 10pt radius, 3pt
  padding and 2pt gap; `variant="outline"` drops the track and spaces the
  raised toggles 4pt apart. `variant` and `size` pass to every `ToneToggle`
  (`sm`/`md`/`lg`: 28/32/38pt pointer, 32/36/42pt touch).
- **Orientation and disable**: `orientation="horizontal"` (default, row,
  centered) or `"vertical"` (column, stretched). `disabled` disables the
  whole group (every toggle at 45% opacity, refusing presses); per-item
  `disabled` disables just that toggle.

## Usage

```tsx
import { signal } from "nsh";
import { ToneToggleGroup } from "nsh-tone";

const align = signal("center");
const format = signal<string[]>(["bold"]);

<ToneToggleGroup
  accessibilityLabel="Text alignment"
  value={align()}
  onChange={({ value }) => align.set(value as string)}
  items={[
    { value: "left", label: "Left" },
    { value: "center", label: "Center" },
    { value: "right", label: "Right" },
    { value: "justify", label: "Justify", disabled: true },
  ]}
/>

<ToneToggleGroup
  type="multiple"
  value={format()}
  onChange={({ value }) => format.set(value as string[])}
  items={[
    { value: "bold", label: "Bold" },
    { value: "italic", label: "Italic" },
    { value: "underline", label: "Underline" },
  ]}
/>

<ToneToggleGroup
  variant="outline"
  collapsible
  defaultValue="bold"
  items={[
    { value: "bold", label: "Bold" },
    { value: "italic", label: "Italic" },
  ]}
/>

<ToneToggleGroup
  variant="outline"
  orientation="vertical"
  items={[
    { value: "bookmark", icon: "bookmark", accessibilityLabel: "Bookmark" },
    { value: "lock", icon: "lock", accessibilityLabel: "Lock" },
  ]}
/>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneToggleGroupItem>` | required | Toggles rendered in order |
| `type` | `"single" \| "multiple"` | `"single"` | Single (string value) or multiple (array value) |
| `value` | `string \| readonly string[]` | — | Controlled value; omit for uncontrolled |
| `defaultValue` | `string \| readonly string[]` | none | Initial value when uncontrolled |
| `onChange` | `(event: { value: string \| string[] }) => void` | — | Selection change event |
| `onValueChange` | `(value: string \| string[]) => void` | — | Tone-style callback, both called |
| `collapsible` | `boolean` | `false` | Single only: pressing the active item clears to `""` |
| `variant` | `Live<"ghost" \| "outline">` | `"ghost"` | `ghost` has the recessed track; `outline` is a plain row |
| `size` | `Live<"sm" \| "md" \| "lg">` | `"md"` | Passed to every toggle |
| `orientation` | `Live<"horizontal" \| "vertical">` | `"horizontal"` | Layout and arrow-key axis |
| `disabled` | `Live<boolean>` | `false` | Disables every toggle |
| `accessibilityLabel` | `string \| null` | — | Group reader name (e.g. "Text alignment") |
| `testID` | `string` | — | Root id; items default `${testID}-item-${value}` |
| `style` / `class` | style / class | — | Appended to the track |

`ToneToggleGroupItem`: `value` (required), `label`, `icon` (`ToneIconName`),
`accessibilityLabel`, `disabled`, `testID`.

## States and tokens

| State | Ghost group (default) | Outline group | Toggle ink |
|---|---|---|---|
| Track | `tone-bg-muted` + `tone-border`, 10pt radius, 3pt padding, 2pt gap | transparent, no padding, 4pt gap | — |
| Toggle off | transparent | `tone-bg-surface` + `tone-border-strong` + `shadowXs` | `tone-ink-muted` |
| Toggle on | `tone-bg-selected` | `tone-bg-selected` + `tone-border-hover` | `tone-ink` |
| Hover / press / focus | Follows `ToneToggle` (`tone-bg-hover` / `tone-bg-active` + 0.98 scale / double focus halo) | same | — |
| Disabled | Group or single item at 45% opacity, refuses presses | same | — |

- Light tokens: track `tone-bg-muted` `#09090b0b`, `tone-border` `#e8e8ebff`;
  selected `#09090b0f`; outline `#ffffffff` / `#d4d4d8ff` / `#717176ff`; ink
  `#09090bff` / muted `#505056ff`.
- Dark tokens: track `#ffffff13`, `tone-border` `#262629ff`; selected
  `#ffffff1a`; outline `#171719ff` / `#3f3f44ff` / `#86868dff`; ink
  `#fafafaff` / muted `#b4b4baff`.
- Track metrics: touch md toggle 36pt → group 44pt tall (36 + 3×2 padding +
  1×2 border); three vertical items take 120pt (36×3 + 2×2 gap + 3×2 padding
  + 1×2 border).

## Accessibility

- The root uses the `nsh/base` `ToggleGroup` **toolbar** role named by
  `accessibilityLabel`; inner toggles keep `ToneToggle`'s button role, pressed
  state and name, and screen readers announce the set as one toolbar.
- Arrow keys move focus within the group (axis chosen by `orientation`), and
  the group is a single Tab stop; Space/Return/click/tap activate toggles as
  on a standalone `ToneToggle`.
- In single mode pressing the active toggle (without `collapsible`) neither
  changes the value nor fires callbacks; with a fixed controlled value a
  press only emits while the group keeps showing the parent's selection.
- A disabled group reports every toggle disabled at 45% opacity and test
  presses throw `ERR_NSH_TEST_DISABLED`; a disabled item affects only that
  toggle.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (the new
  `toggleGroupLook` in `looks/toggle.ts` only uses tokens).
- Component tests: `tests/components/toggle-group.test.tsx` — 2 NSH tests:
  - light/touch: root toolbar role and `accessibilityLabel` "Text
    alignment", children ordered Left/Center/Right/Justify; track background
    `#09090b0b`, border `#e8e8ebff`, radius 10, group height 44, md toggle
    height 36; single default Center, pressing Right moves selection and
    fires `right|v:right`, re-pressing the selected toggle emits nothing,
    disabled Justify throws `ERR_NSH_TEST_DISABLED`; outline `collapsible`
    pressing Bold clears to `""` and Italic selects `italic`, with no track
    background; multiple add/remove yields `["bold","italic"]`,
    `["bold","italic","underline"]`, `["italic","underline"]`, `["underline"]`;
    controlled group follows Day→Week→Month from the parent signal; a fixed
    controlled group emits `two` on press but keeps One pressed; a disabled
    group is 45% opacity and refuses presses; outline icon-only items are
    square with names Bookmark/Favorite and toggle on press; touch sizes sm 32
    / lg 42, track taller than toggles, horizontal x increases, vertical y
    increases;
  - dark/pointer: desktop heights sm 28 / lg 38, icons 32×32; dark track
    `#ffffff13`, selected `#ffffff1a`, ink `#fafafaff` / muted `#b4b4baff`,
    outline `#171719ff` / `#3f3f44ff`; pressing Left gives `#ffffff1a`;
    multiple pressing Italic yields `["bold","italic"]`; disabled stays 45%.
- Screenshots: `docs/screenshots/toggle-group/light.png`, `dark.png`
  (760×190; ghost single/multiple/disabled groups plus outline icons,
  collapsible and size rows).
- Demo: `gallery/src/demos/toggle-group.tsx` (Buttons card; controlled
  alignment single-select, formatting multi-select, outline icon group,
  collapsible emphasis group and a live status line); gallery tests assert
  `demo-tg-align` starts with Center pressed, pressing Right yields
  `Align right · Format bold+italic · Emphasis bold · Pinned none`, and
  pressing the bookmark gives `Pinned bookmark`.
