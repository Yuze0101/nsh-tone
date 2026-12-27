---
title: Command Dialog
description: "ToneCommandDialog — Tone UI's command palette on nsh/base Command + Dialog + looks/command-dialog.ts: 512pt floating paper card (22pt corners), search header (icon/filter field/clear/ESC close), a 288pt-capped grouped command list (icons, shortcuts, hints, checks, disabled), empty state and a Move/Run + count footer, with native filtering, arrow/Return/Escape keys and controlled/uncontrolled open state."
order: 47
group: core
---

# Command Dialog

`ToneCommandDialog` is Tone's search-first command palette: it puts
`nsh/base` `Command` inside the base modal `Dialog` and draws Tone's card
through `commandDialogLook` in `looks/command-dialog.ts` — **512pt** wide
(Tone `max-w-lg`), `radii.xl` **22pt** corners, 1px `tone-border` edge,
`tone-bg-popover` surface, `shadowPopover` and `overflow: hidden`, centered
over the `tone-scrim` backdrop at **96pt** from the top on desktops (16pt on
touch). The base `Command` owns native filtering, groups, the virtualized
list, keyboard handling (↑↓ / PageUp/PageDown / Return / Escape clearing the
query before cancelling), disabled skipping, typeahead and listbox reader
roles; this component adds the search header, row content, empty state and
footer, and wraps it in the modal dialog (focus trap and return, backdrop
dismissal).

- **Search header**: one row with a `searchPrefix` search icon (15pt
  `tone-ink-muted`), a stretching search field (14pt on desktops / 16pt on
  touch, `tone-ink` text, `tone-ink-faint` placeholder, controlled query that
  filters live), and `searchSuffix`: a ghost clear button (`x`, reader name
  `Clear search`, clearing the query and count and syncing
  `onQueryChange`) when the query is non-empty, plus an always-present ghost
  ESC button (containing `ToneKbd` "ESC", reader name
  `Close command palette`). A 1px `tone-border-subtle` rule separates the
  header, which measures 45pt tall.
- **Command list**: a `Scroll` list capped at **288pt** (Tone
  `max-h-[18rem]`) with 6pt padding. Rows are grouped by `group` under a
  13pt/500 `tone-ink-muted` heading (`padding 4/10`); there are no separator
  rules between groups. Rows are **36pt** tall (44pt on touch), 10pt corners,
  12pt horizontal padding: optional 16pt `ToneIcon` icon, 13pt/500
  `tone-ink` label, `hint` (mono 12pt `tone-ink-muted`, max 180pt),
  `shortcut` keycaps (`ToneKbd` sm 18pt, shown verbatim as given and not
  bound to a key), and a trailing check when `checked`. Hover/keyboard
  highlight use `tone-bg-hover` / `tone-bg-selected`, pressed
  `tone-bg-active`; disabled rows get `opacity: 0.45`, are skipped by the
  arrows and Return, and ignore presses.
- **Filtering and count**: the query matches, ignoring case, the label,
  `keywords` (string or array), `hint` and group heading (the latter two are
  folded into the base keywords). With no match the centered empty state
  shows `No matching commands` (40pt vertical padding) and the footer count
  reads 0. The footer is a row with a 1px `tone-border-subtle` top border:
  `↑↓ Move` and `↵ Run` keycap hints on the left (13pt `tone-ink-muted`)
  and `${n} items` in tabular numerals on the right, updating live.
- **Interaction and open state**: `open` controlled or internal
  (`defaultOpen`); every close clears the query (including app-driven
  closes). Choosing a row (Return or press) runs the row's `onSelect`, then
  the component's `onSelect(item)`, then requests close with
  `onOpenChange({ open: false, reason: "select" })` (closing immediately
  when uncontrolled). With a non-empty query, Escape clears the query and
  keeps the palette open; with an empty query it calls `onCancel` and closes
  with `reason: "cancel"`. The header ESC button closes directly with
  `cancel` and records `onCancel`. Backdrop presses / `closeOnBackdropPress`
  are handled by the base `Dialog`. `onOpen` / `onClose` pass through.
- **Accessible names**: the palette is named `accessibilityLabel`
  (default `Command palette`), the list defaults to `Commands`, and the
  search field to `searchAccessibilityLabel ?? accessibilityLabel`; rows are
  `role="option"` (disabled rows `aria-disabled`, the highlighted row is
  announced by the base). The search field focuses on open (`autoFocus`
  default true) so typing works immediately.

## Usage

```tsx
import { signal } from "nsh";
import { ToneButton, ToneCommandDialog, type ToneCommandItem } from "nsh-tone";

const open = signal(false);
const items = (): ToneCommandItem[] => [
  { id: "go-inbox", label: "Go to Inbox", icon: "folder", shortcut: "⌘1", keywords: ["mail"], group: "Go to", onSelect: () => openInbox() },
  { id: "go-drafts", label: "Go to Drafts", icon: "file-text", shortcut: "⌘2", group: "Go to", onSelect: () => openDrafts() },
  { id: "new-message", label: "New Message", icon: "plus", shortcut: "⌘N", keywords: ["compose", "write"], group: "Commands", onSelect: () => compose() },
  { id: "star", label: "Star Conversation", icon: "heart", shortcut: "⌘⇧L", checked: true, group: "Commands", onSelect: () => star() },
  { id: "export", label: "Export Mailbox", icon: "download", disabled: true, group: "Commands" },
  { id: "theme-dark", label: "Dark Appearance", icon: "sun-moon", hint: "Theme", keywords: ["night"], group: "Commands", onSelect: () => setDark() },
];

<ToneButton label="Search commands" icon="search" onPress={() => open.set(true)} />
<ToneCommandDialog
  open={open()}
  items={items()}
  placeholder="Search commands…"
  onSelect={(item) => console.log("ran", item.id)}
  onQueryChange={(q) => console.log("query", q)}
  onOpenChange={(e) => {
    open.set(e.open);
    if (!e.open) console.log(e.reason);
  }}
/>;

// Uncontrolled, 440pt wide, backdrop press disabled
<ToneCommandDialog
  defaultOpen
  width={440}
  closeOnBackdropPress={false}
  items={items()}
  onCancel={() => console.log("dismissed")}
/>;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `ReadonlyArray<ToneCommandItem>` | — | Commands in order: `id`, `label`, optional `group`/`icon`/`hint`/`keywords`/`shortcut`/`disabled`/`checked`/`onSelect`. |
| `open` | `boolean` | — | Controlled visibility; without it the palette owns state (from `defaultOpen`). |
| `defaultOpen` | `boolean` | `false` | Open at first while uncontrolled. |
| `onSelect` | `(item: ToneCommandItem) => void` | — | Any command chosen (after its own `onSelect`). |
| `onOpenChange` | `(e: { open: boolean; reason: DialogChangeReason \| "select" }) => void` | — | Close requests with reason (`select`, `cancel`, `backdropPress`, …); mirror `open` when controlled. |
| `onCancel` | `() => void` | — | Dismissed without choosing (Escape on empty query, ESC button, backdrop). |
| `onOpen` / `onClose` | `() => void` | — | After appearing / after removal on close. |
| `onQueryChange` | `(query: string) => void` | — | Query changed (typing, Escape clearing, clear button). |
| `placeholder` | `string` | `"Search commands…"` | Search field placeholder. |
| `accessibilityLabel` | `string` | `"Command palette"` | Palette/list accessible name. |
| `searchAccessibilityLabel` | `string` | same as `accessibilityLabel` | Search field accessible name. |
| `closeLabel` | `string` | `"Close command palette"` | Header ESC button accessible name. |
| `emptyLabel` | `string` | `"No matching commands"` | Empty-state text when nothing matches. |
| `width` | `number` | `512` | Card width (pt, clamped by the overlay's 92% max). |
| `closeOnBackdropPress` | `boolean` | `true` | A backdrop press closes the palette. |
| `autoFocus` | `boolean` | `true` | Focus the search field on open. |
| `testID` | `string` | — | Root id; card `${testID}-card`, command `${testID}-command`, clear `${testID}-clear`, close `${testID}-close`, footer `${testID}-footer`. |
| `style` | `Live<ViewStyle>` | — | Extra card style over `commandDialogLook`. |
| `backdropStyle` | `ViewStyle` | — | Extra style over `tone-scrim`. |
| `class` | `string` | — | Card class. |

Exports: `ToneCommandDialog` (also default), `ToneCommandDialogProps`,
`ToneCommandItem`. Look: `commandDialogLook({ width, style })` in
`looks/command-dialog.ts` returns `cardStyle`, `overlayStyle`,
`searchBarStyle`, `searchStyle()`, `iconTint`, `listStyle`, `itemClass`,
`rowStyle`, `labelStyle`, `hintStyle`, `groupHeadingStyle`,
`separatorStyle`, `emptyStyle`, `emptyTextStyle`, `footerStyle`,
`footerHintStyle` and `footerCountStyle`; all exported from `nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Card surface | `tone-bg-popover` → `#ffffffff`, 1px `tone-border` → `#e8e8ebff`, 22pt corners, `shadowPopover` | `#1d1d20ff` / `#262629ff` |
| Search/footer rules | `tone-border-subtle` 1pt | same token's dark value |
| Row label | `tone-ink` `#09090bff` 13pt/500 | `#fafafaff` |
| Group heading / hint / footer hints & count | `tone-ink-muted` `#505056ff` | `#b4b4baff` |
| Highlighted row | `tone-bg-selected` (keyboard/pointer highlight); hover `tone-bg-hover`; pressed `tone-bg-active` | same tokens' dark values |
| Disabled row | `tone-ink` content at overall `opacity: 0.45` | same token's dark value |
| Backdrop | `tone-scrim` | same token's dark value |

Measured (900×700 desktop Linux): the card is **512×374pt** at `(194, 96)`
with 1pt `#e8e8ebff` on all edges, corners `[22, 22, 22, 22]`, a shadow and
`#ffffffff` fill; the `role:listbox[Commands]` list sits at `(195, 142)`,
510pt wide and **288pt** tall, scrolling with the wheel (`y=120` moves row 1
up/out); a row sits at `(201, 172)`, 498pt wide and **36pt** tall; the search
field text at `(236, 111)` is 398pt wide and 16pt tall; the header ESC button
at `(644, 105)` is **45×28pt** (right edge 689 = card right − 1pt border −
16pt padding, 28pt tall); the footer is at `y=430`, 39pt tall and 510pt wide;
the search header is 45pt tall. In dark the card is `#1d1d20ff` with
`#262629ff` edges, row labels `#fafafaff`, and headings/hints/footer hints
`#b4b4baff`.

## Accessibility & keyboard

- The palette is a modal `role="dialog"` named `Command palette` (the base
  `Dialog` owns the backdrop and focus trap, focusing the search field on
  open and returning focus on close); the list is a `role="listbox"` named
  `Commands` with `role="option"` rows, disabled rows `aria-disabled` and
  skipped by the keys. The `No matching commands` empty state shows when no
  row matches and the footer count becomes `0 items`.
- Typing filters natively: `theme` leaves `Dark Appearance` /
  `Light Appearance` with `2 items`; the clear button restores all commands
  and `11 items`. ↑↓ move the highlight past disabled rows (after `go to`,
  two ↓ presses then Return runs `Go to Archive`); Return runs the
  highlighted row and closes (`run:inbox` / `pick:go-inbox` /
  `false:select`), and pressing a row chooses and closes too
  (`Star Conversation`). Escape clears a non-empty query and stays open; with
  an empty query it calls `onCancel` and closes (`cancel-attempt`,
  `false:cancel`); the header ESC button closes directly and records
  `false:cancel`. Return on the disabled `Export Mailbox` runs nothing and
  keeps the palette open. Reopening after any close starts with an empty
  query (verified by pressing `Star Conversation` directly after a filtered
  selection).
- Row shortcut keycaps render the given display text verbatim (Tone's
  `shortcut` is presentation text); this implementation does not bind global
  keystrokes and does not implement Tone's `Cmd/Ctrl+K` global listener.

## Audit & verification

- Component tests: `tests/components/command-dialog.test.tsx` **4/4**
  (fixture `tests/components/entries/command-dialog.tsx`, light/dark 900×700
  desktop Linux, 11 commands / 3 groups):
  1. Opening shows groups/commands/shortcuts/hints/footer hints and
     `11 items` with `Export Mailbox` disabled; the 512×374 card at
     `(194,96)` with 22pt corners, border/shadow/background tokens; the
     288pt list, 498×36 row at `(201,172)`, input/ESC/footer geometry; wheel
     y=120 scrolls row 1 up/out; Return runs `Go to Inbox` with
     `run:inbox`, `pick:go-inbox` and `false:select`.
  2. Typing `theme` leaves 2 rows with `2 items` and `query:theme`; clear
     restores 11; typing `zzz` shows `No matching commands` and `0 items`;
     first Escape clears and stays open, second closes with `cancel-attempt`
     and `false:cancel`; Return on disabled `Export Mailbox` does nothing;
     Escape clears and closes.
  3. `go to` leaves 4 rows; ↓↓ + Return runs `Go to Archive`; pressing
     `Star Conversation` chooses and closes; the header ESC button closes
     with `cancel`.
  4. Dark card `#1d1d20ff`/edge `#262629ff`, labels `#fafafaff`, group
     heading/hint/footer hint `#b4b4baff`.
- Gallery: `gallery/src/demos/command-dialog.tsx` in the **Overlays & Menus
  card** (after ContextMenuDemo): a preview card with status line
  `demo-command-status`, a `Search commands` button (search icon, trailing
  chevron) and a `⌘ K` keycap hint; the palette has Go to / Commands groups
  with 6 items (shortcuts, a checked Star Conversation, a disabled Export
  Mailbox and Dark Appearance with the Theme hint); `gallery/App.test.tsx`
  **3/3** passes (open → type `theme` → press `Dark Appearance` → closes with
  `Dark appearance selected`; open again → press the ESC button →
  `Command dismissed`). Gallery headless height 6150→**6300**, web screenshot
  1100×5900→**1100×6050** (footer checked visible).
- Screenshots: `docs/screenshots/command-dialog/{light,dark}.png`
  (760×520): the palette card over the scrim (512pt wide, 22pt corners,
  hairline edge), a search header with search icon, `Search commands…`
  placeholder and ESC keycap, the list with Go to / Commands groups and 6
  items, first row highlighted, ⌘1/⌘2/⌘N/⌘⇧L shortcuts, the Theme hint, the
  check and disabled row, and the `↑↓ Move` / `↵ Run` footer with
  `6 items`; both schemes reviewed by eye, and
  `docs/screenshots/gallery/{light,dark}.png` recaptured with the footer
  checked.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **187 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot.
  Full harness `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
