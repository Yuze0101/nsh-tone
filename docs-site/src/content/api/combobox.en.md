---
title: Combobox
description: ToneCombobox — Tone UI's searchable combobox on nsh/base Combobox with an editable filter input, single or multiple values as chips, clear button, remote search and loading, grouped options with descriptions/icons, label/description/error, controlled/uncontrolled state and accessibility semantics.
order: 9
group: core
---

# Combobox

`ToneCombobox` wraps `nsh/base` `Combobox` (an editable input with the combobox
role, typing opens and filters the list, popup or phone sheet presentation,
keyboard highlight and confirm, multiple mode staying open, clear button,
screen-reader value) in Tone's searchable picker:

- **Field**: the `Combobox` host view is a recessed well (`tone-bg-input`, 1px
  `tone-border-control`, `inputTrough`, `radius-md`, heights 32/36/42pt by
  size) laid out as prefix (custom `prefix` + multiple chips) / input / clear
  button / rotating `chevron-down` trigger button.
- **Input and filtering**: the input (`tone-ink` text, `tone-ink-faint`
  placeholder, `tone-control-accent` caret) opens the list as the user types
  and filters by `label`/`keywords`; `shouldFilter={false}` hands search to the
  app (`onSearch` / `onQueryChange` / `loading`).
- **Multiple chips**: with `multiple`, chosen values show as 22pt chips before
  the input (`tone-accent-soft` fill, `tone-border-subtle` edge, 6pt radius),
  collapsing into a `+N` count chip past `maxVisibleTags`.
- **Popup**: `listboxPopupLook` (popover paper, 1px `tone-border`, `radius-md`,
  6pt padding, `shadowPopover`); anchored popup on desktops, bottom sheet on
  touch by default (`presentation="auto"`).
- **Option rows**: `renderItem` draws label + optional description column +
  optional leading icon + selected `check`; row classes
  `rounded-md px-2 focus:bg-tone-bg-hover selected:bg-tone-bg-selected disabled:opacity-45`;
  `renderGroup` draws 12pt muted section titles.

## Usage

```tsx
import { signal } from "nsh";
import { ToneCombobox } from "nsh-tone";

const fw = signal("react");
<ToneCombobox
  label="Framework"
  required
  description="Type to filter"
  placeholder="Search frameworks"
  options={[
    { value: "react", label: "React", description: "UI library", icon: "heart", keywords: ["jsx"] },
    { value: "vue", label: "Vue", description: "Progressive framework" },
    { value: "svelte", label: "Svelte", description: "Compiler" },
  ]}
  value={fw()}
  onChange={(e) => fw.set(e.value[0] ?? "")}
  clearable
/>

const tags = signal<string[]>(["design", "code"]);
<ToneCombobox
  label="Tags"
  multiple
  maxVisibleTags={2}
  clearable
  placeholder="Add tags"
  options={TAGS}
  value={tags()}
  onChange={(e) => tags.set(e.value)}
/>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `options` | `ToneComboboxOption[]` | required | `{ value, label, description?, group?, icon?, keywords?, disabled? }` |
| `value` / `defaultValue` | `string \| string[]` | — | Controlled value (single string, multiple array; `""` means none) / uncontrolled initial |
| `onChange` | `(e: { value: string[] }) => void` | — | Same event shape as `nsh/base` (always an array; 0 or 1 item in single mode) |
| `onValueChange` | `(value: string \| string[]) => void` | — | Convenience callback (string in single mode, `""` when cleared) |
| `onConfirm` | `(e: { value: string[] }) => void` | — | Value when the list closes (confirmed) |
| `multiple` | `boolean` | `false` | Toggle values and stay open, shown as chips; otherwise a choice replaces and closes |
| `maxVisibleTags` | `number` | `3` | Most chips shown before collapsing into `+N` |
| `placeholder` | `string` | `"Select…"` | Input placeholder when empty |
| `emptyText` | `string` | `"No results"` | Copy shown when nothing matches |
| `label` / `description` / `error` / `invalid` / `required` | form family | — | Label (`*` when required) / help / error (alert row) / invalid / required |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Heights 32 / 36 / 42pt, font 13 / 14 / 15pt, icons 14/16/18 |
| `disabled` | `boolean` | `false` | 50% opacity, cannot open or type, reader disabled |
| `clearable` | `boolean` | `false` | Shows a Clear button when a value is set; empties the value without changing whether the list is open |
| `loading` | `boolean` | `false` | A search is under way: hides the empty copy and marks the list busy for readers |
| `onSearch` | `(query: string) => void` | — | Convenience callback on typing (remote search) |
| `shouldFilter` | `boolean` | `true` unless `onSearch` is given | Local filtering; `false` keeps every item so the app answers the query itself |
| `query` / `defaultQuery` | `string \| null` | — | Controlled query / uncontrolled initial query |
| `onQueryChange` | `(e: { query: string }) => void` | — | Query changes (also calls `onSearch`) |
| `open` / `onOpenChange` | `boolean \| null` / `(e: { open }) => void` | — | Controlled open state / open changes |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | Popup form (desktop popup, touch sheet) |
| `placement` / `align` / `offset` / `margin` | `"bottom"` / `"start"` / `4` / `8` | — | Popup placement |
| `prefix` / `suffix` / `footer` | `JSX.Element` | — | Extra content before the input (beside chips) / after the trigger / below the rows |
| `accessibilityLabel` | `string \| null` | `label` | Input reader name (combobox role) |
| `testID` | `string` | — | Combobox root id; input `${testID}-input`, trigger `${testID}-toggle` |
| `style` / `wrapperStyle` / `class` | styles | — | Root extra style / wrapper / root classes |

## States and tokens

| State | Combobox / popup |
|---|---|
| Rest | `tone-bg-input` fill, `tone-border-control` edge, `inputTrough`, `radius-md` |
| Hover | Edge `tone-border-hover` |
| Open / focus | Edge `tone-control-accent` + 3pt accent halo (`inputFocusRing`); chevron rotates 180° |
| Invalid / error | Edge `tone-danger` + danger halo; error row `role="alert"` + `circle-alert` + `tone-danger-ink` |
| Disabled | 50% opacity, cannot open, reader disabled |
| Popup | `tone-bg-popover`, `tone-border` edge, `shadowPopover`, 6pt padding; backdrop `tone-scrim` |
| Option row | Keyboard highlight `focus:bg-tone-bg-hover`, selected `selected:bg-tone-bg-selected`, disabled `disabled:opacity-45` |
| Chips | `tone-accent-soft` fill, `tone-border-subtle` edge, `tone-ink` text; count chip `tone-bg-muted` + `tone-ink-muted` |

- The root is a row with `gap: 6`, `paddingStart: 10`, `paddingEnd: 4`, and a
  minimum height by size (32/36/42) that grows with the chips row in multiple
  mode.
- An empty string `""` normalizes to no selection (no Clear button); clearing
  in single mode reports `""` to `onValueChange`.

## Accessibility

- `nsh/base` `Combobox` binds the input as a `combobox`: `expanded`, `hasPopup`,
  `value` (chosen titles or empty) and `accessibilityLabel` defaulting to
  `label`; while open the highlighted row is the active descendant, and the
  base handles arrows/paging/Home/End/Return/Escape.
- With `multiple`, toggling keeps the list open; option rows are named by their
  `label`; disabled options report disabled.
- The Clear button is its own `button` (`Clear`) and is not a keyboard stop; the
  trigger is also a `button` with its icon hidden from readers.
- The error row is `role="alert"`; on touch screens the list presents as a
  bottom sheet by default.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (scans `src/ui` / `src/looks`).
- Component tests: `tests/components/combobox.test.tsx` — 3 NSH tests:
  - light: labels/help/error/chips/placeholder/mirror text; `combobox` role values
    (Framework→React, Uncontrolled→Beta, Tags→Design, Code, Locked→Europe, Food/Region
    empty), expanded false, alert, disabled, clear button count; root `#ffffffff` fill /
    `#8c8c91ff` edge / radius 10, heights 36/32/42;
  - interaction: typing `vu` filters and picks Vue (value updates, list closes), Clear
    restores the placeholder, uncontrolled opens and picks Gamma, multiple toggling keeps
    the list open with chips collapsing to `+1`, disabled options refuse, closing the
    sheet with `app.back()` then clearing empties multiple values, grouped filtering by
    `car` leaves only Carrot and picks it, remote search with `shouldFilter={false}`
    reports the query and keeps every item, disabled press `ERR_NSH_TEST_DISABLED`;
  - dark: root fill `#121213ff`, edge `#6d6d73ff`, label colour `#fafafaff`.
- Screenshots: `docs/screenshots/combobox/light.png`, `dark.png` (760×400).
- Demo: `gallery/src/demos/combobox.tsx` (gallery Fields section).
