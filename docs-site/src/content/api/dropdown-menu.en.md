---
title: Dropdown Menu
description: ToneDropdownMenu — Tone UI's dropdown menu on nsh/base Menu with declarative items (actions/checkboxes/radios/labels/separators), icons and shortcuts, destructive and disabled states, keep-open toggles and single-choice radios, popup or phone sheet, keyboard navigation/typeahead and accessibility semantics.
order: 14
group: core
---

# Dropdown Menu

`ToneDropdownMenu` wraps `nsh/base` `Menu` (trigger opens/closes, popup or
phone bottom sheet, arrow/paging/Home/End keys, typeahead, Escape/back/outside
cancel, focus return and `menuitem*` roles) in a declarative `items` menu:

- **Popup**: `menuPopupLook` (`tone-bg-popover` paper, 1px `tone-border`,
  `radii.md` 10pt corners, `padding: 4`, `gap: 1`, `minWidth: 180`,
  `shadowPopover`) with a 160ms `opacity` + `scale(0.96)` transition
  (`cubic-bezier(0.23, 1, 0.32, 1)`); on phones/tablets the base presents it
  as a bottom sheet over `tone-scrim`.
- **Rows**: `menuItemLook` (30pt high with a pointer / 44pt on touch, 6pt
  corners, `paddingHorizontal: 8`, `gap: 8`; hover/focus `tone-bg-hover`,
  active `tone-bg-active`, disabled `opacity 0.45`).
- **Content**: optional leading icon (`menuItemGlyph`: 14/18pt,
  `tone-ink-muted`, destructive `tone-danger-ink`, disabled
  `tone-ink-disabled`), label (`menuItemLabel`: `text.sm`, `tone-ink`,
  destructive `tone-danger-ink`, disabled `tone-ink-disabled`) and trailing
  shortcut/note (`menuItemNote`: `text.xs`, `tone-ink-faint`, `tabular-nums`).
- **Checkable rows**: `type: "checkbox"` (reader `menuitemcheckbox`, `check`
  icon mark) and `type: "radio"` (reader `menuitemradio`, 6pt dot in
  `tone-control-accent`); the indicator fades/scales in over 150ms (`group` +
  `group-checked:opacity-100 group-checked:scale-100`, instant with reduced
  motion).
- **Other rows**: `type: "separator"` (`menuSeparator`: 1pt `tone-rail`, 4pt
  vertical margin) and `type: "label"` (`menuLabelStyle`: `text.xs` 500,
  `tone-ink-muted` group title).

## Usage

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDropdownMenu } from "nsh-tone";

const sidebar = signal(true);
const sort = signal("name");
<ToneDropdownMenu
  trigger={<ToneButton variant="secondary" label="Actions" />}
  items={[
    { id: "new", label: "New file", icon: "plus", shortcut: "⌘N", onSelect: createFile },
    { id: "paste", label: "Paste", icon: "copy", shortcut: "⌘V", disabled: true },
    { type: "separator" },
    {
      id: "sidebar",
      type: "checkbox",
      label: "Show sidebar",
      checked: sidebar(),
      keepOpen: true,
      onSelect: () => sidebar.set(!sidebar()),
    },
    { id: "sort-label", type: "label", label: "Sort by" },
    { id: "sort-name", type: "radio", label: "Name", checked: sort() === "name", onSelect: () => sort.set("name") },
    { id: "sort-date", type: "radio", label: "Date modified", checked: sort() === "date", onSelect: () => sort.set("date") },
    { type: "separator" },
    { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: remove },
  ]}
/>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `trigger` | `JSX.Element` | required | Element that opens the menu (usually a `ToneButton`) |
| `items` | `ReadonlyArray<ToneMenuItem>` | required | Row definitions (see below); reactive updates refresh rows (e.g. checkbox state) |
| `open` | `boolean` | — | Controlled visibility; without it the base owns state |
| `defaultOpen` | `boolean` | `false` | Uncontrolled initial open |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | Popup form (desktop popup, phone sheet) |
| `placement` / `align` | `"bottom"` / `"start"` | — | Popup side and alignment |
| `offset` / `margin` | `number` | `4` / `8` | Gap to the trigger / safe-area margin |
| `closeOnPressOutside` | `boolean` | `true` | Outside press closes it (on desktop the press continues to what is under the pointer) |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | Open/close event (trigger `triggerPress`, selection `select`, cancel `cancel`, outside `pressOutside`); sync `open` when controlled |
| `onOpen` / `onClose` | `() => void` | — | Shown / gone |
| `onCancel` | `() => void` | — | The user tried to close without choosing (Escape, outside press, backdrop) |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | Where the popup was placed |
| `onSelect` | `(item: ToneMenuItem) => void` | — | Any row chosen (after the row's own `onSelect`) |
| `testID` | `string` | — | Root id; rows `${testID}-${item.id}`, separators `${testID}-separator-${index}` |
| `style` / `class` | style / class | — | Extra popup style over `menuPopupLook` / popup classes |
| `backdropStyle` | `ViewStyle` | — | Extra style over the `tone-scrim` backdrop (sheet form) |

### `ToneMenuItem`

| Field | Type | Default | Notes |
|---|---|---|---|
| `id` | `string` | — | Stable id (test ids and selection callbacks; recommended for rows) |
| `type` | `"item" \| "checkbox" \| "radio" \| "separator" \| "label"` | `"item"` | Row kind |
| `label` | `string` | — | Row text (`"label"` rows: the section title) |
| `icon` | `ToneIconName` | — | Leading icon |
| `shortcut` | `string` | — | Trailing shortcut/note text |
| `disabled` | `boolean` | `false` | Disabled row (no press, reader disabled, 45% opacity) |
| `destructive` | `boolean` | `false` | Destructive action (danger ink for text/icon, `data-destructive` hook) |
| `checked` | `boolean` | `false` | Checked state of checkbox/radio rows |
| `keepOpen` | `boolean` | `false` | Keep the menu open after choosing (settings toggles); default closes |
| `onSelect` | `() => void` | — | Called when the row is chosen |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Popup | `tone-bg-popover`, 1px `tone-border`, `radii.md` 10, `padding: 4`, `gap: 1`, `minWidth: 180`, `elevation.shadowPopover` |
| Row | Height 30pt (pointer) / 44pt (touch), `radii.sm` 6 corners, `paddingHorizontal: 8`, `gap: 8` |
| Row states | Hover/focus `tone-bg-hover`, active `tone-bg-active`, disabled `opacity: 0.45` |
| Label / icon / note | `tone-ink` (destructive `tone-danger-ink`, disabled `tone-ink-disabled`) / `tone-ink-muted` / `tone-ink-faint` |
| Check / dot | Check `tone-ink` (14pt box, 13pt icon), 6pt dot `tone-control-accent`; `group-checked:` fade/scale 150ms |
| Separator / label | 1pt `tone-rail`, 4pt vertical margin / `text.xs` 500 `tone-ink-muted` |
| Enter/exit | 160ms `opacity` + `scale(0.96)`, `cubic-bezier(0.23, 1, 0.32, 1)` |

- The popup style is evaluated inside JSX via `popupStyle()`, so a theme switch
  recolours immediately; row colours come from look getters and inline JSX.
- `items` rebuild in the menu's reactive children, so a `keepOpen` checkbox's
  `checked` state updates live while the menu stays open.

## Accessibility

- The trigger keeps the base behavior: `button` role with `expanded: true`
  while open; press/Return/Space/arrows open the menu and focus the first (or
  last) enabled row.
- Row roles: `menuitem`, checkboxes `menuitemcheckbox` (`checked:
  "true"/"false"`), radios `menuitemradio`; disabled rows report
  `disabled: true`; labels/shortcuts are part of the row's name.
- Keyboard Up/Down/paging/Home/End, letter typeahead, Escape/Android back,
  closing on selection unless `keepOpen`, and focus return on close (all from
  the base).
- On touch screens the menu is a bottom sheet over the scrim; on desktop an
  outside press closes it and continues to the element under the pointer
  (base behavior).

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/dropdown-menu.test.tsx` — 3 NSH tests (desktop `platform: "linux"`):
  - light File menu: New/⌘N/Open…/Paste/⌘V/Delete and the separator are present;
    trigger `expanded: true`; roles/states for `menuitem`, disabled Paste, destructive Delete;
    row radius `[6,6,6,6]`, height 30; label colours normal `#09090bff`, destructive
    `#bf2328ff`, disabled `#a1a1aaff`; choosing New closes and reports `Picked: new` plus
    `file false select` and `expanded: false`; destructive Delete selects; Escape closes
    with `file false cancel` leaving the picked value untouched;
  - checkable/radio and outside press: `Show sidebar` is `menuitemcheckbox` with
    `checked: "true"`, toggles live while staying open to `checked: "false"` with
    `Sidebar false` and `Picked: sidebar false`; `Show minimap` becomes `checked: "true"`;
    the `Sort by` label is present; radio rows are `menuitemradio`, choosing `Date
    modified` closes and reports `Picked: sort date`/`view false select`, reopening shows
    the new radio `checked: "true"` and the old one `checked: "false"`; Escape closes with
    `view false cancel`; outside press closes File with `file false pressOutside` and the
    outside button receives one press;
  - theme toggle: light labels `#09090bff`/`#bf2328ff`/`#a1a1aaff`; after dark
    `#fafafaff`/`#ff9592ff`/`#52525bff`.
- Screenshots: `docs/screenshots/dropdown-menu/light.png`, `dark.png` (760×420).
- Demo: `gallery/src/demos/dropdown-menu.tsx` (Overlays & Menus section: Actions trigger).
