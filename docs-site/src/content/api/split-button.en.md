---
title: Split Button
description: "ToneSplitButton — Tone UI's split button made of two joined ToneButtons (main action + icon menu trigger) over ToneDropdownMenu / nsh/base Menu: primary/accent/secondary/ghost/destructive, xs/sm/md/lg, squared seam corners, 1pt overlap, 160ms chevron turn while open, loading/menuDisabled/disabled, end-aligned menu and full keyboard navigation."
order: 33
group: core
---

# Split Button

`ToneSplitButton` joins a main-action `ToneButton` and an icon-only trigger
`ToneButton`; the menu reuses `ToneDropdownMenu` (wrapping `nsh/base` `Menu`)
and the look comes from `splitButtonLook` in `looks/split-button.ts`:

- **Joined halves**: the main button squares its right corners
  (`borderTopRightRadius/borderBottomRightRadius: 0`), the trigger squares its
  left corners and pulls `marginLeft: -1` over the 1pt seam; the root width is
  main width + trigger width − 1. Surface, hover, press, double focus halo,
  45% disabled and the size ladder all come from `buttonLook`; both halves
  always share `variant` and height.
- **Variants**: `primary` (default), `accent`, `secondary`, `ghost`,
  `destructive` (no text-only `link`). **Sizes**: `xs` / `sm` / `md` (default)
  / `lg`; the main half uses the label size, the trigger maps to
  `icon-xs` / `icon-sm` / `icon` / `icon-lg` so it stays a square of equal
  height (touch 32/32/36/42pt, pointer 28/28/32/38pt; radius 6pt for
  xs/sm/md, 10pt for lg).
- **Main action**: pressing the left half fires `onPress`; `icon` is a leading
  Lucide icon; with `loading` the main half shows a spinner, reports busy,
  refuses presses and keeps its look, while the menu trigger stays usable
  (unless `disabled`/`menuDisabled`).
- **Menu**: `items` is `ToneMenuItem[]` (actions, separators, group labels,
  checkbox/radio checkable rows, `keepOpen`, `shortcut`, `icon`,
  `destructive`, `disabled`), opened from the trigger; default
  `placement="bottom"`, `align="end"` (flush with the trigger's right edge),
  `offset=4`, `margin=8`. Desktops get a popover card, touch devices a bottom
  sheet (`presentation="auto"`, or force `"popover"`/`"sheet"`); keyboard
  navigation, typeahead and Escape/outside-press cancellation are owned by the
  base `Menu`.
- **Chevron**: rotates 180° while open (`transitionProperty: transform`,
  160ms, instant under `reduceMotion`); the trigger's reader name defaults to
  `<main name> options` and reports `expanded` with the menu.
- **Disable and loading**: `disabled` locks both halves (45% opacity, refuses
  presses, `ERR_NSH_TEST_DISABLED`); `menuDisabled` locks only the trigger;
  `loading` locks only the main action.
- **Controlled menu**: `open` / `defaultOpen`; `onOpenChange({ open, reason })`
  fires on trigger, selection, outside press, Escape and other changes; when
  controlled the parent updates `open`.
- **Layout**: the root hugs its content (`alignSelf: flex-start`); `fullWidth`
  stretches it and gives the main half `flexGrow: 1` while the trigger stays a
  square on the right.

## Usage

```tsx
import { ToneSplitButton, type ToneMenuItem } from "nsh-tone";

const items: ToneMenuItem[] = [
  { id: "save", label: "Save", icon: "check", shortcut: "⌘S" },
  { id: "save-as", label: "Save as…", icon: "folder", shortcut: "⇧⌘S" },
  { type: "separator" },
  { id: "export", label: "Export PDF", icon: "download" },
  { id: "delete", label: "Delete draft", icon: "trash", destructive: true },
];

<ToneSplitButton
  accessibilityLabel="Save changes"
  label="Save changes"
  icon="check"
  items={items}
  onPress={() => save()}
  onSelect={(item) => run(item.label!)}
/>

<ToneSplitButton label="Publish" icon="upload" variant="secondary" size="sm" items={publishItems} />

<ToneSplitButton
  label="View"
  variant="secondary"
  items={[
    { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: toggleSidebar },
    { id: "sort-name", type: "radio", label: "Name", checked: sort() === "name", onSelect: () => sort.set("name") },
  ]}
/>

<ToneSplitButton label="Locked" disabled items={items} />
<ToneSplitButton label="Action" menuDisabled items={items} />
<ToneSplitButton label="Deploy" loading items={items} />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Visible main-action label |
| `icon` | `ToneIconName` | — | Leading Lucide icon on the main half |
| `items` | `ReadonlyArray<ToneMenuItem>` | required | Menu rows (actions/separators/labels/checkbox/radio) |
| `onPress` | `() => void` | — | Main half pressed |
| `onSelect` | `(item: ToneMenuItem) => void` | — | Row selected (after its own `onSelect`) |
| `variant` | `Live<"primary" \| "accent" \| "secondary" \| "ghost" \| "destructive">` | `"primary"` | Variant shared by both halves |
| `size` | `Live<"xs" \| "sm" \| "md" \| "lg">` | `"md"` | Shared height; trigger uses the matching square icon size |
| `disabled` | `Live<boolean>` | `false` | Disables both halves (45% opacity) |
| `menuDisabled` | `Live<boolean>` | `false` | Disables only the trigger |
| `loading` | `Live<boolean>` | `false` | Main half busy spinner, refuses press; menu stays usable |
| `fullWidth` | `boolean` | `false` | Stretch root; main half `flexGrow: 1` |
| `open` / `defaultOpen` | `boolean` | — / `false` | Controlled / initial menu open |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | Desktop popover / touch sheet |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | Popup side |
| `align` | `"start" \| "center" \| "end"` | `"end"` | Alignment along the side (flush with trigger right edge) |
| `offset` / `margin` | `number` | `4` / `8` | Gap from trigger / safe margin |
| `closeOnPressOutside` | `boolean` | `true` (base) | Close on outside press |
| `onOpenChange` | `(e: { open, reason }) => void` | — | Open/close with reason (`triggerPress`/`select`/`cancel` …) |
| `onOpen` / `onClose` / `onCancel` / `onPosition` | callbacks | — | Passed to `ToneDropdownMenu` |
| `accessibilityLabel` | `string \| null` | `label` | Main button reader name (also feeds trigger name) |
| `menuAccessibilityLabel` | `string \| null` | `<main name> options` | Trigger reader name |
| `testID` | `string` | — | Root id; main `-action`, trigger `-trigger`, rows `-menu-<id>` |
| `style` / `class` | style / class | — | Extra root style / classes |
| `menuStyle` | `Live<ViewStyle>` | — | Override popup `menuPopupLook` style |

## States and tokens

| Part | Rule |
|---|---|
| Main / trigger | Follows `buttonLook`: primary `tone-primary`, accent `tone-accent-solid`, secondary `tone-bg-surface` + `tone-border-strong` + `shadowXs`, ghost transparent, destructive `tone-danger-solid`; press scale 0.98, double focus halo, disabled 45% |
| Seam | Main right corners 0, trigger left corners 0, trigger `marginLeft: -1`; root width = both widths − 1 |
| Sizes | Pointer xs/sm/md/lg = 28/28/32/38pt; touch 32/32/36/42pt; trigger is a square of the same height |
| Menu | `menuPopupLook` paper + 1px edge + 10pt radius + matte shadow; rows `menuItemLook`; destructive danger ink; disabled muted |
| Chevron | `rotate(0deg)` closed / `rotate(180deg)` open, `transition: transform` 160ms, instant under reduceMotion |

- Measured light tokens: primary fill `#09090bff`, label `#ffffffff`; secondary
  `#ffffffff` with border `#d4d4d8ff`; destructive `#ce2d32ff`; ghost
  transparent; menu regular `#09090bff`, destructive `#bf2328ff`, disabled
  `#a1a1aaff`.
- Measured dark tokens: primary fill `#fafafaff`, label `#0a0a0bff`; secondary
  `#171719ff` with border `#3f3f44ff`; destructive `#c6292eff`; menu regular
  `#fafafaff`, destructive `#ff9592ff`, disabled `#52525bff`.

## Accessibility and interaction

- The main button and trigger are separate `button` roles: the main name is
  `accessibilityLabel ?? label`, the trigger defaults to `<main name> options`
  (override with `menuAccessibilityLabel`); while open the trigger reports
  `expanded: true` and returns to `false` when closed.
- The menu uses `nsh/base` `Menu` focus management, arrow navigation,
  typeahead, Home/End, Escape/outside-press cancel, item roles (`menuitem` /
  `menuitemcheckbox` / `menuitemradio`) and selected/checked/disabled states.
- A `loading` main button reports `busy: true`, is disabled and keeps its look
  without dimming; the trigger remains usable.
- `disabled` dims both halves to 45% and refuses presses; `menuDisabled` locks
  only the trigger.
- Hit targets follow the size ladder, and `hitSlop` inherits `buttonLook`'s
  44pt touch floor.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (the new
  `looks/split-button.ts` adds no color literals).
- Component tests: `tests/components/split-button.test.tsx` — 2 NSH tests:
  - light linux: md height 32, trigger 32×32, `trigger.x = action.x +
    action.width − 1`, root width = both widths − 1; action radii `[6,0,0,6]`,
    trigger `[0,6,6,0]`; primary fill `#09090bff`, label `#ffffffff`; main
    press logs `press`; trigger name "Save changes options", expanded false
    then true when open, menu lists Save/Save as…/Download/Delete/Archive with
    Archive disabled, Delete `#bf2328ff`, Save `#09090bff`; selecting Save
    closes and logs `open:true:triggerPress|select:save|open:false:select`;
    destructive Delete selects and closes; Escape closes and logs
    `open:false:cancel`; secondary sm 28×28 / `#ffffffff` / border `#d4d4d8ff`,
    accent lg 38 / radii `[10,0,0,10]` and `[0,10,10,0]`, ghost xs 28 with no
    fill, destructive `#ce2d32ff`, their main presses log
    export/publish/more/delete; loading main is busy + disabled while the
    trigger opens and selects Retry deploy (no deploy event); disabled dims
    both halves to 45% and both throw `ERR_NSH_TEST_DISABLED` with no locked
    events; menuDisabled lets the main press log `action` while the trigger
    throws `ERR_NSH_TEST_DISABLED`; the View menu's checkbox row
    `menuitemcheckbox` checked true toggles Sidebar false and stays open, the
    radio `menuitemradio` selecting Date modified closes the menu with state
    `Sidebar false Sort date`; controlled `open` is opened by an external
    button and selecting Alpha closes via `onOpenChange` logging `false:select`;
  - dark linux: primary fill `#fafafaff` label `#0a0a0bff`, trigger same fill,
    secondary `#171719ff` / border `#3f3f44ff`, ghost no fill, destructive
    `#c6292eff`, radii unchanged; menu regular `#fafafaff`, destructive
    `#ff9592ff`, disabled `#52525bff`; open/select Download resets expanded to
    false; disabled stays 45%.
- Screenshots: `docs/screenshots/split-button/light.png`, `dark.png` (760×320;
  left `defaultOpen` shows the popup and turned chevron, right shows variants,
  sizes, disabled and loading).
- Demo: `gallery/src/demos/split-button.tsx` (Buttons card; primary Save
  changes and secondary Publish split buttons with a status line); gallery
  tests assert visibility, main press `Pressed: Save changes`, selecting Save
  gives `Menu: Save`, then Delete draft gives `Menu: Delete draft` with the
  menu closed.
