---
title: Menubar
description: "ToneMenubar — Tone UI's desktop application menubar on nsh/base Menu + looks/menubar.ts + shared menu paper: a horizontal title strip (32pt / 44pt touch titles, 13/500 labels, hover and selected states), a Tone menu under each title (icons/shortcuts/checkable/disabled/destructive groups, 192pt minimum, 16pt corners, capped scrolling body), one open menu at a time, hover switching and arrow navigation."
order: 48
group: core
---

# Menubar

`ToneMenubar` is Tone's desktop application menubar: it takes
`menus: [{ id, label, disabled?, items }]` and renders each menu title in a
transparent horizontal strip; each title is a base `Menu` trigger whose popup
reuses Tone's menu paper and the shared declarative `ToneMenuItem` row model
(the same as `ToneDropdownMenu` / `ToneContextMenu`). Visuals come from
`menubarLook` in `looks/menubar.ts`; popups reuse `contextMenuLook` /
`contextMenuBodyStyle` / `contextMenuContentStyle` from
`looks/context-menu.ts` (and `menuSheetLook` when touch presents a sheet).

- **Title strip**: a `role="toolbar"` horizontal row (`gap: 2`, vertical
  `padding: 2`) named `Menubar` by default (`accessibilityLabel` or
  `ariaLabel` overrides). Each title is a 32pt-tall button (44pt on touch)
  with 12pt horizontal padding, `radii.md` **10pt** corners and a 13pt/500
  label that is `tone-ink-secondary` when closed (light `#323236ff`, dark
  `#d4d4d8ff`); hover `tone-bg-hover`, pressed `tone-bg-active`, and
  selected/open `tone-bg-selected` (light `#09090b0f`) with the label turning
  `tone-ink` (light `#09090bff`, dark `#fafafaff`). Disabled titles drop to
  45% opacity and ignore presses; keyboard focus uses Tone's double-ring
  `focusRing()` shadow.
- **One menu at a time**: pressing a title toggles it; while a menu is open,
  hovering another title switches to it (hover switching does not emit an
  extra `onOpenChange`). Disabled titles (or a disabled `menus` entry) do not
  open. `defaultOpenMenuId` opens a menu initially (for demos/screenshots)
  without reporting `onOpenChange`. Base menu events are reported as
  `onOpenChange({ menuId, open, reason })` (open `triggerPress`, choose
  `select`, Escape/back `cancel`, outside press `pressOutside`).
- **Menu popup**: base `Menu` places it below the title, left aligned
  (`placement="bottom"`, `align="start"`, `offset: 6`, `margin: 8`). The card
  is Tone's context-menu paper (`tone-bg-popover`, 1px `tone-border`, 16pt
  corners, 6pt padding, 192pt minimum width, `shadowPopover`) wrapping a
  `Scroll(scrollbar={false})` body capped at **360pt**. Rows reuse the shared
  look: plain actions (16pt icon, 13pt label, trailing shortcut), `checkbox`
  / `radio` rows (check/dot indicator, `menuitemcheckbox` /
  `menuitemradio`, `keepOpen` stays open), `separator`, `label` group
  headings, `disabled` and `destructive`. Rows are **30pt** tall on desktops
  with 6pt corners and 8pt horizontal padding; hover/keyboard focus use
  `tone-bg-hover`, pressed `tone-bg-active`, destructive text
  `tone-danger-ink`. Choosing a non-`keepOpen` row runs the row's `onSelect`
  then the component's `onSelect(menu, item)`, then closes immediately with
  `reason: "select"`.
- **Touch**: without a desktop pointer the base `Menu` presents a bottom
  sheet (`menuSheetLook` top-rounded 16pt paper + `tone-scrim` backdrop); a
  press opens from the title and choosing closes. The gallery covers this
  path on a phone-sized test.
- **Keyboard and focus**: within the bar `ArrowLeft` / `ArrowRight` / `Home`
  / `End` move focus between enabled titles (wrapping, skipping disabled
  titles); Enter/Space/ArrowDown let the base `Menu` open the focused title
  and focus its first enabled row; inside the popup, Up/Down,
  PageUp/PageDown, typeahead, Return and Escape come from the base. Compared
  with Tone's original implementation, the strip does not wrap the base
  `Toolbar` (it manages roving focus itself under `role="toolbar"`), each
  title remains an individually focusable button (Tab can step through
  them), and Tone's spring sliding hover pill and `loopFocus` switch are not
  implemented (titles use instant token background transitions and always
  wrap).

## Usage

```tsx
import { signal } from "nsh";
import { ToneMenubar, type ToneMenubarMenu } from "nsh-tone";

const sidebar = signal(true);
const menus = (): ToneMenubarMenu[] => [
  {
    id: "file",
    label: "File",
    items: [
      { id: "new", label: "New document", icon: "plus", shortcut: "⌘N", onSelect: () => create() },
      { id: "open", label: "Open…", icon: "folder", shortcut: "⌘O", onSelect: () => open() },
      { type: "separator" },
      { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: () => sidebar.set(!sidebar()) },
      { type: "separator" },
      { id: "export", label: "Export", icon: "download", disabled: true },
    ],
  },
  {
    id: "edit",
    label: "Edit",
    items: [
      { id: "find", label: "Find", icon: "search", shortcut: "⌘F", onSelect: () => find() },
      { id: "date", type: "radio", label: "Sort by date", checked: true, onSelect: () => sort() },
    ],
  },
  { id: "view", label: "View", disabled: true, items: [] },
];

<ToneMenubar
  testID="app-menubar"
  menus={menus()}
  ariaLabel="Application menu"
  onOpenChange={(e) => console.log(e.menuId, e.open, e.reason)}
  onSelect={(menu, item) => console.log("chose", menu.id, item.id)}
/>;

// Initial File menu open (demo/screenshot)
<ToneMenubar menus={menus()} defaultOpenMenuId="file" />;

// Disable the whole bar
<ToneMenubar disabled menus={menus()} />;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `menus` | `ReadonlyArray<ToneMenubarMenu>` | — | The menus, left to right: `id`, `label`, optional `disabled`, `items: ToneMenuItem[]`. |
| `disabled` | `boolean` | `false` | Disable every title and close any open menu. |
| `defaultOpenMenuId` | `string \| null` | — | Menu id open at first (uncontrolled; initial open reports no `onOpenChange`). |
| `accessibilityLabel` | `string \| null` | `"Menubar"` | Accessible name of the strip. |
| `ariaLabel` | `string \| null` | — | Tone-compatible alias for `accessibilityLabel` (lower priority). |
| `onOpenChange` | `(e: { menuId: string; open: boolean; reason: OpenChangeReason }) => void` | — | A menu opened or closed with the base reason (`triggerPress`, `select`, `cancel`, `pressOutside`, …). |
| `onSelect` | `(menu: ToneMenubarMenu, item: ToneMenuItem) => void` | — | Any row chosen (after its own `onSelect`). |
| `testID` | `string` | — | Bar id; titles `${testID}-trigger-${menu.id}`, rows `${testID}-${menu.id}-${item.id}`, separators `${testID}-${menu.id}-separator-${index}`, body `${testID}-${menu.id}-body`. |
| `style` | `Live<ViewStyle>` | — | Extra bar style over `menubarLook().barStyle`. |
| `class` | `string` | — | Bar class. |

Exports: `ToneMenubar` (also default), `ToneMenubarProps`, `ToneMenubarMenu`,
plus `ToneMenuItem` / `ToneMenuItemKind` reused from `dropdown-menu`. Look:
`menubarLook()` in `looks/menubar.ts` returns `barStyle`, `triggerStyle`,
`triggerHoverStyle`, `triggerActiveStyle`, `triggerSelectedStyle`,
`triggerFocusVisibleStyle`, `triggerDisabledStyle`, `triggerClass`,
`labelClass`, `labelStyle`; popups reuse `contextMenuLook` /
`contextMenuBodyStyle` / `contextMenuContentStyle`, `menuSheetLook` and the
menu row looks (`menuItemLook`, `menuItemLabel`, `menuItemNote`,
`menuItemGlyph`, `menuLabelStyle`, `menuSeparator`); all exported from
`nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Title (closed) | `tone-ink-secondary` `#323236ff`, 13pt/500 | `#d4d4d8ff` |
| Title (open/selected) | `tone-ink` `#09090bff`, `tone-bg-selected` `#09090b0f` | `#fafafaff` / `tone-bg-selected` dark value |
| Title hover/pressed | `tone-bg-hover` / `tone-bg-active` | same tokens' dark values |
| Title disabled | `opacity: 0.45` | same |
| Popup card (`role:menu`) | `tone-bg-popover` `#ffffffff`, 1px `tone-border` `#e8e8ebff`, 16pt corners, `shadowPopover` | `#1d1d20ff` / `#262629ff` |
| Plain row text | `tone-ink` `#09090bff` | `#fafafaff` |
| Destructive row text | `tone-danger-ink` `#bf2328ff` | `#ff9592ff` |
| Disabled row text | `tone-ink-disabled` `#a1a1aaff` | `#52525bff` |
| Row hover/keyboard focus/pressed | `tone-bg-hover` / `tone-bg-active` | same tokens' dark values |
| Separator | `tone-rail` 1pt | same token's dark value |

Measured (900×600 desktop Linux): the File title is at `(20, 54)`, 53pt
wide and **32pt** tall with corners `[10,10,10,10]` and `#09090b0f`
background while open; the closed Edit label is `#323236ff`, the open File
label `#09090bff`, both 13pt/500. The `role:menu` popup is `#ffffffff` with
corners `[16,16,16,16]`, 1pt `#e8e8ebff` edges and a shadow; its body at
`(27, 99)` is **178pt** wide and 174pt tall (5 rows + 2 separators, ≤360);
rows at `(27, 99)` are 178×**30pt** with corners `[6,6,6,6]` and
`#09090bff` text (Delete `#bf2328ff`, Export `#a1a1aaff`). The row left edge
is the title left + 7pt (1pt border + 6pt padding) and the row top is the
title bottom + 13pt (6pt offset + 7pt). In dark the card is `#1d1d20ff` with
`#262629ff` edges, New `#fafafaff`, Delete `#ff9592ff`, Export `#52525bff`,
File `#fafafaff` and Edit `#d4d4d8ff`.

## Accessibility & keyboard

- The strip is a `role="toolbar"` named `Menubar` by default
  (`ariaLabel`/`accessibilityLabel` override). Titles are `button`s with
  `hasPopup` and `expanded` (`true` while open); disabled titles read as
  disabled and refuse presses (pressing a disabled title rejects with
  `ERR_NSH_TEST_DISABLED`; a whole-bar-disabled Window menu is disabled too).
  Popups are `role="menu"` with `menuitem` / `menuitemcheckbox` /
  `menuitemradio` rows; disabled rows carry `disabled` and the keys skip them
  (Edit's Undo is disabled).
- Keyboard: Tab focuses a title; `ArrowLeft`/`ArrowRight`/`Home`/`End` move
  focus between enabled titles (wrapping, skipping disabled ones); Enter/Space
  opens the focused title's menu; the base `Menu` then owns Up/Down,
  PageUp/PageDown, typeahead, Return selection and Escape. Measured: Escape
  after the initial File menu records `file:false:cancel`; Tab+Enter opens
  File (`file:true:triggerPress`), and after Escape Tab → ArrowRight → Enter
  opens Edit (`edit:true:triggerPress`); in Edit, Undo is disabled, Name/Date
  modified are `menuitemradio` and choosing updates the checked state.
- Pointer: pressing a title toggles it; while a menu is open, hovering another
  title switches directly (measured: hovering Edit while File is open shows
  only Edit, then hovering Help switches to Help); with no menu open, hover
  alone opens nothing. Outside presses close the menu (`pressOutside`) and
  still reach the control underneath (measured Outside count); Escape cancels
  (`cancel`); plain/radio rows report `select` and close, `keepOpen`
  checkboxes stay open and toggle (Show sidebar).
- Touch: the base presents the menu as a bottom sheet (`menuSheetLook` +
  `tone-scrim`); pressing a title opens and choosing closes; the gallery
  phone-sized test covers File → New document.

## Audit & verification

- Component tests: `tests/components/menubar.test.tsx` **4/4** (fixture
  `tests/components/entries/menubar.tsx`, light/dark 900×600 desktop Linux):
  1. `defaultOpenMenuId="file"` opens File initially (`expanded=true`), roles/
     row texts/shortcuts/disabled/checkbox/separator, popup and row geometry/
     tokens, title geometry/corners/colors, row alignment and offset;
     Show sidebar keep-open toggles to `false` and stays open; Delete closes
     with `file:false:select` / `pick:file/...` / `run:...`.
  2. Pressing Edit opens it (`edit:true:triggerPress`); Undo disabled, radio
     roles/checked, choosing Date modified closes and logs; reopening shows the
     new check; Escape `edit:false:cancel`; outside press
     `edit:false:pressOutside` with the Outside button still firing; View
     title disabled and rejects presses; a `disabled` bar's Window title is
     disabled and `role:toolbar[Window menu]` is accessible.
  3. Hover switching File→Edit→Help keeps one menu open; hover alone with no
     menu opens nothing; Tab+Enter opens File, and after Escape Tab+→+Enter
     opens Edit.
  4. Dark toggle: popup/row/title/destructive/disabled text tokens and back to
     light.
- Gallery: `gallery/src/demos/menubar.tsx` in the **Overlays & Menus card**
  (after CommandDialogDemo): a preview card with status line
  `demo-menubar-status` and a File (New document/Open…/Show sidebar/Export
  disabled) / Edit (Find/Duplicate) / Help (Documentation) strip;
  `gallery/App.test.tsx` **3/3** passes (touch press on File opens →
  `File menu open` → choosing New document closes → `New document created`).
  Gallery headless height 6300→**6450**, web screenshot 1100×6050→
  **1100×6200** (footer checked visible).
- Screenshots: `docs/screenshots/menubar/{light,dark}.png` (760×420): the
  selected File title with its tinted background and ink label, the File
  popup below-left (192pt wide, 16pt corners, hairline edge, shadow) with New
  document/Open… icons and shortcuts, the Show sidebar check, a separator and
  disabled Export; both schemes reviewed by eye, and
  `docs/screenshots/gallery/{light,dark}.png` recaptured with the footer
  checked.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **191 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot.
  Full harness `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
