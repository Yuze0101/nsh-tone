---
title: Context Menu
description: "ToneContextMenu — Tone UI's right-click/long-press menu on nsh/base ContextMenu + looks/context-menu.ts: cursor-anchored paper menu (192pt minimum width, 16pt corners, 6pt padding, 360pt-capped scrolling rows), declarative items (icons/shortcuts/checkable/disabled/destructive/groups), controlled/uncontrolled state and a touch bottom sheet presentation."
order: 46
group: core
---

# Context Menu

`ToneContextMenu` is Tone's context menu: it wraps `nsh/base` `ContextMenu`
and draws Tone's menu surface through `contextMenuLook` in
`looks/context-menu.ts` — a `tone-bg-popover` card with a 1px `tone-border`
edge, **16pt** `radii.lg` corners, **6pt** padding, a **192pt minimum width**
(Tone's `min-w-[192px] p-1.5 rounded-[var(--tone-radius-lg)]`) and
`shadowPopover`, with rows inside a `Scroll(scrollbar={false})` capped at
**360pt** (Tone's `max-h-[min(360px,…)]`). On desktops it pops up at the
pointer (`offset` default 4, `margin` default 8, kept inside available room);
on touch the base opens a bottom sheet per `presentation` (`menuSheetLook`
top-rounded paper + `tone-scrim` backdrop); `presentation="popover"` or
`"sheet"` forces either.

- **Triggering**: `trigger` is the element the menu belongs to. A secondary
  click on desktops opens at the pointer (`reason: "contextMenu"`); a finger
  held on touch (`reason: "longPress"`) opens it (with `presentation="auto"`,
  phones/compact widths get the bottom sheet). Elsewhere Shift+F10 / the Menu
  key and screen readers' "show menu" open it below the trigger with focus on
  the first enabled item and return focus to the trigger on close; an app
  setting controlled `open` to `true` does the same. With `disabled`, the
  secondary button and held fingers do nothing.
- **Declarative items**: reuses `ToneMenuItem` (the same row model and looks
  as `ToneDropdownMenu`): plain actions (`icon` leading icon, `shortcut`
  trailing hint, `destructive` danger ink and glyph, `disabled` dimmed),
  `checkbox` / `radio` checkable rows (check/dot indicator, roles
  `menuitemcheckbox` / `menuitemradio`, `keepOpen` keeps the menu open),
  `separator` lines and `label` group headings. Rows are 30pt tall on
  desktops with 6pt corners and 8pt horizontal padding, `tone-bg-hover` on
  hover/keyboard focus and `tone-bg-active` while pressed. Choosing a plain
  or radio row closes the menu with `reason: "select"`; `keepOpen` rows stay
  open and update `checked` live.
- **Events and callbacks**: choosing runs the row's `onSelect` then the
  component's `onSelect(item)`; `onOpenChange({ open, reason })`
  (`contextMenu` / `longPress` / `pressOutside` / `backdropPress` / `select` /
  `cancel`), `onOpen`, `onClose`, `onCancel` (dismiss attempts without a
  choice) and `onPosition` (final side, bounds, available room) pass through
  the base. `closeOnPressOutside` defaults to true; set false and desktop
  outside secondary clicks keep going and can move to a new pointer position
  (base semantics).
- **Presentation and styling**: `maxHeight` sets the body height cap (default
  360); `style` extends the popup card (or the sheet surface);
  `bodyStyle` extends the scrolling body; `backdropStyle` extends
  `tone-scrim`; 160ms opacity + `scale(0.96)` enter/exit motion; styles
  re-read tokens when the theme changes.

## Usage

```tsx
import { signal, Text, View } from "nsh";
import { ToneContextMenu, type ToneMenuItem } from "nsh-tone";

const sidebar = signal(true);
const items = (): ToneMenuItem[] => [
  { id: "open", label: "Open", icon: "folder", shortcut: "⌘O", onSelect: () => openFile() },
  { id: "duplicate", label: "Duplicate", icon: "copy", shortcut: "⌘D", onSelect: () => duplicate() },
  { id: "paste", label: "Paste", icon: "copy", shortcut: "⌘V", disabled: true },
  { type: "separator" },
  { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: () => sidebar.set(!sidebar()) },
  { type: "separator" },
  { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => remove() },
];

<ToneContextMenu
  testID="file-menu"
  items={items()}
  onOpenChange={(e) => console.log(e.open, e.reason)}
  onPosition={(e) => console.log(e.placement)}
  trigger={
    <View testID="file-row" role="button" style={{ padding: 10 }}>
      <Text>Report.md</Text>
    </View>
  }
/>;

// Controlled open (also opened below the trigger with the first item focused),
// a 200pt cap and a forced sheet
<ToneContextMenu
  open={menu()}
  maxHeight={200}
  presentation="sheet"
  items={items()}
  onOpenChange={(e) => menu.set(e.open)}
  trigger={<View>{rowContent}</View>}
/>;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `trigger` | `JSX.Element` | — | The element the menu belongs to: secondary click (desktop), held finger (touch) or Shift+F10/Menu opens it; keeps its own role and presses. |
| `items` | `ReadonlyArray<ToneMenuItem>` | — | Menu rows: actions, checkable items, separators and group labels in order. |
| `open` | `boolean` | — | Controlled visibility; without it the base keeps its own state. |
| `disabled` | `boolean` | `false` | No menu: secondary button and held fingers do nothing. |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | Popup on desktops/regular tablets, bottom sheet on phones/compact widths; force either. |
| `offset` | `number` | `4` | Gap between the pointer and the popup (pt). |
| `margin` | `number` | `8` | Distance kept from safe-area edges (pt). |
| `closeOnPressOutside` | `boolean` | `true` | Outside press closes the popup; false keeps it open and lets outside secondary clicks through (base behavior). |
| `maxHeight` | `number` | `360` | Body scroll height cap (pt). |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | Open/close requests with reason; mirror `open` when controlled. |
| `onOpen` / `onClose` | `() => void` | — | After appearing / after the exit removes it. |
| `onCancel` | `() => void` | — | Dismiss attempt without choosing (Escape/back, outside press/backdrop). |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | Popup placed: side, bounds and available room. |
| `onSelect` | `(item: ToneMenuItem) => void` | — | Any row chosen (after its own `onSelect`). |
| `testID` | `string` | — | Root id; rows `${testID}-${item.id}`, separators `${testID}-separator-${index}`, body `${testID}-body`. |
| `style` | `Live<ViewStyle>` | — | Extra popup style over `contextMenuLook`. |
| `bodyStyle` | `ViewStyle` | — | Extra scrolling body style. |
| `class` | `string` | — | Popup class. |
| `backdropStyle` | `ViewStyle` | — | Extra style over `tone-scrim` (sheet presentation). |

Exports: `ToneContextMenu` (also default), `ToneContextMenuProps`,
`ToneContextMenuPresentation`, plus `ToneMenuItem` / `ToneMenuItemKind`
reused from `dropdown-menu`. Look: `contextMenuLook({ style })`
returns the popup card style; `contextMenuBodyStyle(maxHeight)` the capped
body style; `contextMenuContentStyle()` the row container `gap: 1`; all
exported from `nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Popup card (`role:menu`) | `tone-bg-popover` → `#ffffffff`, 1px `tone-border` → `#e8e8ebff`, 16pt corners, `shadowPopover` | `#1d1d20ff` / `#262629ff` |
| Plain row text | `tone-ink` `#09090bff` | `#fafafaff` |
| Destructive row text (Delete) | `tone-danger-ink` `#bf2328ff` | `#ff9592ff` |
| Disabled row text (Paste) | `tone-ink-disabled` `#a1a1aaff` | `#52525bff` |
| Row highlight (hover/keyboard focus) | `tone-bg-hover`; pressed `tone-bg-active` | same tokens' dark values |
| Separator | `tone-rail` 1pt | same token's dark value |
| Sheet presentation (touch) | `menuSheetLook` top-rounded 16pt paper + `tone-scrim` backdrop | same tokens' dark values |

Measured (800×600 desktop Linux): right-clicking the `Report.md` row gives a
`role:menu` card with background `#ffffffff`, corners `[16,16,16,16]`, 1pt
`#e8e8ebff` on all edges and a shadow; the `-body` is **178pt** wide (192pt
minimum − 12pt padding − 2pt borders), 263pt tall for the 10-row menu (≤360pt);
a plain row is 178×**30pt** with corners `[6,6,6,6]`; the separator is 1pt
tall; shortcuts use tabular muted ink. With `maxHeight={140}` the 18-row body
is between 120 and 140pt tall and wheel `y=100` moves row 1 up; a controlled
`open=true` puts the menu below the trigger (`menu.x ≥ trigger.x`,
`menu.y ≥ trigger.y + trigger.height`). On a 390×760 touch window a long press
opens a bottom sheet (first row at y>300) that selects and closes.

## Accessibility & keyboard

- The popup is a `role="menu"` with `menuitem` / `menuitemcheckbox` /
  `menuitemradio` rows; disabled rows carry `disabled` and cannot be chosen
  (measured: Paste disabled, Show sidebar is a checked `menuitemcheckbox`,
  Name/Date modified are `menuitemradio`). Choosing, Escape and
  outside/backdrop presses close and report a reason (`select` / `cancel` /
  `pressOutside` / `backdropPress`); when controlled, `onOpenChange` drives
  the app's state.
- Keyboard: a secondary-click opening starts with no row focused, so
  Down/Home focus the first enabled row and Up/End the last; Shift+F10 / the
  Menu key or an app-controlled `open=true` opens below the trigger with the
  first enabled item focused and returns focus to the trigger when closed;
  Escape/back cancel; letters/digits typeahead, arrow keys and PageUp/PageDown
  come from the base. Measured: Escape records `false:cancel`; outside and
  backdrop dismissals also reach `onCancel`.
- Touch: a 400ms hold (`longPress` holds 500ms in tests) opens the bottom
  sheet and moving 10pt cancels it; rows read as menu items and choosing one
  closes it. `presentation="sheet"` forced on desktop is opened by a
  secondary click and can choose/cancel too (measured `true:contextMenu` and
  `false:cancel`).
- The trigger keeps its own role and presses; closing returns focus to the
  trigger (base behavior).

## Audit & verification

- Component tests: `tests/components/context-menu.test.tsx` **4/4** (fixture
  `tests/components/entries/context-menu.tsx`, light/dark 800×600 desktop
  Linux + 390×760 touch): right click opens rows with text/roles/disabled/
  checked/radio/separator, row geometry and colors, and the `role:menu` paper
  tokens; choosing Open closes with `pick:open|picked:open` and
  `false:select`; destructive Delete chooses; `Show sidebar` keep-open toggles
  to unchecked while the menu stays open and radio `Date modified` closes;
  Escape cancels; disabled trigger does not open; controlled right click →
  Escape, button-owned open below the trigger and choosing Share closes with
  `false:select`; forced sheet opens/chooses/cancels; long `maxHeight={140}`
  body ≤140 with wheel scrolling row 1 and light/dark/live scheme tokens;
  touch long press opens the sheet (`true:longPress`) and choosing Open
  closes.
- Gallery: `gallery/src/demos/context-menu.tsx` in the **Overlays & Menus
  card** (after DropdownDemo): a preview card with status line
  `demo-context-status` and a `Report.md` row trigger (icon row +
  "Right-click or hold"); the menu has Open/Duplicate shortcuts, a Show
  sidebar keep-open checkbox and a Delete destructive row.
  `gallery/App.test.tsx` **3/3** passes (touch long press opens →
  `Context menu open` → press Show sidebar → `Sidebar hidden` with the menu
  still open → press Delete closes → `Deleted Report.md`). Gallery headless
  height 6000→**6150**, web screenshot 1100×5750→**1100×5900** (footer
  checked visible).
- Screenshots: `docs/screenshots/context-menu/{light,dark}.png` (760×400):
  the controlled menu floating under the `Report.md` row (192pt wide, 16pt
  corners, hairline edge, shadow) with icons, ⌘O/⌘D shortcuts, the Show
  sidebar check, separators and red Delete; both schemes reviewed by eye;
  `docs/screenshots/gallery/{light,dark}.png` recaptured with the footer
  checked.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **183 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot.
  Full harness `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
