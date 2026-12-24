---
title: Select
description: ToneSelect — Tone UI's select on nsh/base Select with a recessed trigger, rotating chevron, searchable/cleanable popup, grouped options with descriptions/icons, label/description/error, controlled/uncontrolled value, invalid/disabled states and accessibility semantics.
order: 8
group: core
---

# Select

`ToneSelect` wraps `nsh/base` `Select` (combobox trigger role, popup or phone
sheet presentation, keyboard highlight and typeahead, search filtering, groups,
clearing, screen-reader value) in Tone's picker:

- **Trigger**: `pickerLook` recessed well (`tone-bg-input`, 1px
  `tone-border-control`, `inputTrough`, `radius-md`, heights 32/36/42pt by
  size), optional leading icon + selected label or placeholder
  (`tone-ink-faint`), and a `chevron-down` that rotates 180° while open (160ms).
  With `cleanable`, a Clear button (`x` icon) overlays the trailing edge.
- **Popup**: `listboxPopupLook` (popover paper, 1px `tone-border`, `radius-md`,
  6pt padding, `shadowPopover`); anchored popup on desktops, bottom sheet on
  touch by default (`presentation="auto"`).
- **Option rows**: `renderItem` draws label + optional description column +
  optional leading icon + selected `check`; row classes
  `rounded-md px-2 focus:bg-tone-bg-hover selected:bg-tone-bg-selected disabled:opacity-45`;
  `renderGroup` draws 12pt muted section titles.
- **Search**: `searchable` adds a search field at the top of the popup
  (`listboxSearchStyle`, `searchPlaceholder`, testID `${testID}-search`).

## Usage

```tsx
import { signal } from "nsh";
import { ToneSelect } from "nsh-tone";

const plan = signal<string | null>("pro");
<ToneSelect
  label="Plan"
  required
  description="Change anytime"
  placeholder="Pick a plan"
  options={[
    { value: "basic", label: "Basic", description: "Personal projects" },
    { value: "pro", label: "Pro", description: "Growing teams" },
    { value: "team", label: "Team", description: "Contact sales", disabled: true },
  ]}
  value={plan()}
  onChange={(e) => plan.set(e.value)}
/>

<ToneSelect label="Food" searchable cleanable placeholder="Pick a food"
  options={FOODS} value={food()} onChange={(e) => food.set(e.value)} />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `options` | `ToneSelectOption[]` | required | `{ value, label, description?, group?, icon?, disabled? }` |
| `value` / `defaultValue` | `string \| null` | — | Controlled value / uncontrolled initial (`null` = none) |
| `onChange` | `(e: { value: string \| null }) => void` | — | Same event shape as `nsh/base` (`null` when cleared) |
| `onValueChange` | `(value: string \| null) => void` | — | Convenience callback |
| `placeholder` | `string` | `"Select…"` | Trigger text when nothing is chosen (faint ink) |
| `emptyText` | `string` | `"No results"` | Empty search copy |
| `label` / `description` / `error` / `invalid` / `required` | form family | — | Label (`*` when required) / help / error (alert row) / invalid / required |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Trigger heights 32 / 36 / 42pt, font 13 / 14 / 15pt, icons 14/16/18 |
| `disabled` | `boolean` | `false` | Trigger 50% opacity, cannot open, reader disabled |
| `searchable` | `boolean` | `false` | Search field at the top of the popup (filters titles/keywords) |
| `searchPlaceholder` | `string` | — | Search placeholder (also its reader name) |
| `cleanable` | `boolean` | `false` | Shows a Clear button when a value is set; clears to `null` without opening |
| `open` / `onOpenChange` | `boolean \| null` / `(e: { open }) => void` | — | Controlled open state / open changes |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | Popup form (desktop popup, touch sheet) |
| `placement` / `align` / `offset` / `margin` | `"bottom"` / `"start"` / `4` / `8` | — | Popup placement |
| `accessibilityLabel` | `string \| null` | `label` | Trigger reader name (combobox role) |
| `testID` | `string` | — | Select root id; trigger `${testID}-trigger`, text `${testID}-label`, search `${testID}-search` |
| `style` / `triggerStyle` / `wrapperStyle` / `class` | styles | — | Trigger extra style / trigger override / wrapper / classes |

## States and tokens

| State | Trigger / popup |
|---|---|
| Rest | `tone-bg-input` fill, `tone-border-control` edge, `inputTrough`, `radius-md` |
| Hover | Edge `tone-border-hover` |
| Open / focus | Edge `tone-control-accent` + 3pt accent halo (`inputFocusRing`); chevron rotates 180° |
| Invalid / error | Edge `tone-danger` + danger halo; error row `role="alert"` + `circle-alert` + `tone-danger-ink` |
| Disabled | Trigger 50% opacity, cannot open, reader disabled |
| Popup | `tone-bg-popover`, `tone-border` edge, `shadowPopover`, 6pt padding; backdrop `tone-scrim` |
| Option row | Keyboard highlight `focus:bg-tone-bg-hover`, selected `selected:bg-tone-bg-selected`, disabled `disabled:opacity-45` |

- Trigger is 100% wide with a `space-between` content row; `cleanable` reserves
  `paddingEnd: 48` for the Clear button.
- The value comes from `value` or the internal signal; `onChange` syncs the
  internal value before calling back.

## Accessibility

- `nsh/base` `Select` binds the trigger as a `combobox`: `expanded`, `hasPopup`,
  `value` (selected title or placeholder), `accessibilityLabel` defaulting to
  `label`; the highlighted row is the active descendant while open, and the base
  handles arrow/Home/End/typeahead keys.
- Option rows are named by their `title` (label); disabled options report
  disabled; `renderGroup` draws section headers.
- The Clear button is its own `button` (`Clear`) and never opens the list; the
  error row is `role="alert"`.
- On touch screens the list presents as a bottom sheet by default
  (`presentation="auto"`).

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (scans `src/ui` / `src/looks`).
- Component tests: `tests/components/select.test.tsx` — 3 NSH tests:
  - light: labels/help/placeholder/selected text/error copy; `combobox` role, label, value
    (Plan→Pro, Food→Apple, Region→placeholder), expanded false, `Clear` button present,
    `Locked` disabled, alert copy; trigger `#ffffffff` fill / `#8c8c91ff` edge / radius 10 /
    height 36, sm 32, lg 42;
  - interaction: open Plan and pick Basic (value/label update, expanded toggles), uncontrolled
    pick Beta, search field typed `car` filters and picks Carrot, Clear empties to `null` and
    restores the placeholder, disabled trigger press `ERR_NSH_TEST_DISABLED`;
  - dark: trigger fill `#121213ff`, edge `#6d6d73ff`, label colour.
- Screenshots: `docs/screenshots/select/light.png`, `dark.png` (760×560).
- Demo: `gallery/src/demos/select.tsx` (gallery Fields section).
