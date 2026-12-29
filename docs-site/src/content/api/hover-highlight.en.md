---
title: Hover Highlight
description: "ToneHoverHighlight — Tone UI's shared-highlight list (bucket C: View/Text + bundled ToneIcon + NSH sharedElement): vertical or horizontal items with one highlight background that spring-glides between the hovered/focused row and the active row (selected fill tone-bg-selected, hover-only tone-bg-hover), 14pt labels (active 500 ink, hovered ink, rest 400 secondary), 13pt muted meta, 16pt 75% icons, role listbox/menu/group (option selected / button current), arrow-key + Home/End roving with RTL swap, 4.5pt touch hit slop, in-place placement under reduced/instant motion, light/dark tokens."
order: 102
group: core
---

# Hover Highlight

`ToneHoverHighlight` is Tone's shared-highlight navigation list: a column
(default) or inline row of pressable items with one rounded highlight block
behind the content. The highlight follows the **hovered/focused** row, falls
back to the controlled **active** row when the pointer leaves, and glides
between rows with an NSH `sharedElement` spring (bucket C: View/Text + bundled
`ToneIcon` + `sharedElement`).

**Root**: a full-width vertical column with a 2pt gap, or an inline
`align-self: flex-start` centered row with a 2pt gap. `direction` follows RTL.
The root itself paints **no** card background, border or padding — the parent
supplies the card surface.

**Item**: a relative space-between row with a 10pt gap, 10pt horizontal and
6pt vertical padding, 10pt continuous corners (`radius.md`),
`cursor: pointer`, and a `micro` (110ms) color/background/opacity transition.
One side is the content cluster (relative, `zIndex: 1`, 8pt gap, shrinkable:
optional icon + label); the other is optional meta:

- **Icon**: a bundled icon name renders as a 16pt `ToneIcon`; custom JSX
  renders as-is. The wrapper is `opacity: 0.75`, non-shrinking, centered. Tint
  follows the row ink: `tone-ink` while active or hovered, otherwise
  `tone-text-secondary`.
- **Label**: strings render through a styled `Text` — 14pt (`caption`),
  line-height 22.68, one line truncated, start-aligned. **500 `tone-ink`** when
  active, **400 `tone-ink`** when hovered/focused only, otherwise **400
  `tone-text-secondary`**. JSX labels render as-is inside a
  `min-width: 0; flex-shrink: 1` wrapper.
- **Meta**: strings render as 13pt (`sm`), line-height 21.06, one line
  truncated, `tone-text-muted`, non-shrinking, `zIndex: 1`. JSX meta renders
  as-is inside a non-shrinking wrapper. A function `(state) => meta` re-renders
  with the live row state (`active` / `hovered` / `highlighted`); returning
  `null` renders no meta slot.

**Shared highlight**: absolutely fills the item (inset 0), sits at `zIndex: 0`
behind content, with 10pt continuous corners, `pointerEvents: none`, and a
micro background-color transition. The target is `hovered/focused id ??
activeId`: the **selected** fill `tone-bg-selected` when that row is active,
otherwise the **hover** fill `tone-bg-hover`. Under full motion the highlight
View carries a `sharedElement` key and
`sharedTransition={HOVER_HIGHLIGHT_SPRING}` (`{ type: "spring", stiffness:
520, damping: 38, mass: 0.9 }`, Tone's snappy spring), so NSH glides it natively
between rows. Under reduced/instant motion the `sharedElement` is omitted and
the highlight mounts directly at the target.

```tsx
import { signal } from "nsh";
import { ToneHoverHighlight } from "nsh-tone";

function FolderNav() {
  const active = signal("inbox");
  return (
    <ToneHoverHighlight
      role="listbox"
      ariaLabel="Mail folders"
      activeId={active()}
      onSelect={(id) => active.set(id)}
      items={[
        { id: "inbox", label: "Inbox", meta: "12", icon: "bell" },
        { id: "sent", label: "Sent", meta: "4", icon: "send" },
        { id: "drafts", label: "Drafts", meta: "2", icon: "file-text" },
      ]}
    />
  );
}
```

## API — ToneHoverHighlight

`ToneHoverHighlight` (default export; aliases `HoverHighlight`; prop type
`ToneHoverHighlightProps` / `HoverHighlightProps`; item type
`ToneHoverHighlightItem` / `HoverHighlightItem`; icon type
`ToneHoverHighlightIcon` / `HoverHighlightIcon`; orientation type
`ToneHoverHighlightOrientation` / `HoverHighlightOrientation`; role type
`ToneHoverHighlightRole` / `HoverHighlightRole`):

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneHoverHighlightItem>` | — | Rows in display order |
| `activeId` | `Live<string \| undefined>` | — | Controlled active row id; the highlight rests there when nothing is hovered/focused |
| `onSelect` | `(id: string) => void` | — | Called when a row is pressed (does not mutate `activeId`) |
| `orientation` | `Live<"vertical" \| "horizontal" \| undefined>` | `"vertical"` | Column or inline horizontal row |
| `role` | `"listbox" \| "menu" \| "group"` | — | Role; `listbox` makes rows `option`s with selected state, otherwise rows are `button`s and the active one is `current` |
| `ariaLabel` / `aria-label` / `accessibilityLabel` | `string \| null` | — | Accessible name for the list (first present spelling wins) |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Infers RTL when `rtl` is unset (base languages: ar/he/iw/fa/ur/ps/sd/ug/yi) |
| `rtl` | `Live<boolean \| undefined>` | inferred from `locale` | Forces RTL direction and horizontal key mirroring (NSH addition) |
| `className` / `class` | `string` | — | Extra root class names |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged into the root style (NSH addition) |
| `wrapRow` | `(item, row) => JSX.Element` | — | Optional wrapper around each row (for example a context menu trigger); returns the row unchanged by default |
| `testID` | `string` | — | Root test ID; suffixes below |

`ToneHoverHighlightItem`: `{ id: string; label: string | JSX.Element;
meta?: string | JSX.Element | ((state: ToneHoverHighlightItemState) => string | JSX.Element | null);
icon?: ToneIconName | JSX.Element }`.

`orientation`, `rtl`, `locale`, `activeId` and `style` accept plain values or
reactive getters (`Live<T>`). `items`, `role`, `onSelect` and the name props
are static.

Test ID suffixes: `-item-${id}`, `-item-${id}-icon`, `-item-${id}-label`,
`-item-${id}-meta`, `-highlight`.

## Look exports (`looks/hover-highlight.ts`)

- **Types**: `ToneHoverHighlightOrientation` (`"vertical" | "horizontal"`),
  `ToneHoverHighlightRole` (`"listbox" | "menu" | "group"`),
  `HoverHighlightItemState { active?, hovered? }`,
  `HoverHighlightLookOptions { orientation?, rtl?, style? }`.
- **Constants**: `HOVER_HIGHLIGHT_GAP = 2`, `HOVER_HIGHLIGHT_PADDING_X = 10`,
  `HOVER_HIGHLIGHT_PADDING_Y = 6`, `HOVER_HIGHLIGHT_ICON_LABEL_GAP = 8`,
  `HOVER_HIGHLIGHT_META_GAP = 10`, `HOVER_HIGHLIGHT_ICON_OPACITY = 0.75`,
  `HOVER_HIGHLIGHT_ICON_SIZE = 16`, `HOVER_HIGHLIGHT_SPRING = { type:
  "spring", stiffness: 520, damping: 38, mass: 0.9 }`.
- **Pure functions**:
  - `resolveHoverHighlightOrientation(orientation?)` — only `"horizontal"` is
    horizontal; everything else is `"vertical"`.
  - `resolveHoverHighlightRole(role?)` — returns `"listbox"`, `"menu"` or
    `"group"` as-is, otherwise `undefined`.
  - `resolveHoverHighlightTargetId(hoveredId?, activeId?)` — hovered wins,
    then active, else `null`.
  - `resolveHoverHighlightNextIndex(key, index, count, orientation?, rtl?)`
    — next index or `null`: vertical Down/Up or horizontal Right/Left (swapped
    under RTL) wrap around; Home/End jump to the ends; other keys, empty lists
    or invalid/out-of-range indices return `null`.
- **`hoverHighlightLook(options)`** exposes getters/methods: `orientation`,
  `isRtl`, `highlightMotion` (`!axis.motion.state().reduced`), `rootStyle`,
  `itemStyle(state?)`, `itemHitSlop`, `itemFocusVisibleStyle`,
  `contentStyle`, `iconStyle`, `iconSize`, `itemInk(state)`,
  `iconTint(state)`, `labelStyle(state)`, `labelWrapStyle`, `metaStyle`,
  `metaWrapStyle`, `highlightStyle(active)`. Look options accept `Live`
  values read through `read`.

## Behavior and accessibility

- **Hover/focus**: `onMouseEnter`/`onFocus` on a row set the hovered id; root
  `onMouseLeave` and row `onBlur` clear it when the id matches. The highlight
  target is `hoveredId ?? activeId`. When the active row is also hovered the
  selected fill (`tone-bg-selected`) wins; hovering another row uses
  `tone-bg-hover`.
- **Selection**: pressing a row calls `onSelect(id)`; the caller controls
  `activeId`, and updating it moves the selected highlight and accessibility
  state.
- **Keyboard**: when a row has focus, `onKeyDown` handles arrow keys and
  Home/End: vertically Down/Up move with wrap (Left/Right ignored);
  horizontally Left/Right move with wrap (Right is next, Left is previous;
  swapped under RTL; Up/Down ignored); Home/End jump to first/last; focus moves
  to the target via `ViewRef.focus()` (and the highlight follows). IME
  composition is ignored. Space and Enter fire `onSelect` through the native
  button press behavior.
- **Pointer**: rows are focusable with a pointer cursor; with no hover the
  highlight rests on the active row.
- **RTL**: the root sets `direction: rtl`; horizontal rows mirror; Left/Right
  keys swap. Inferred from `locale` or forced with `rtl`.
- **Touch**: `itemHitSlop` derives from the text row height
  (`round(14 × 1.62) + 12 = 35pt`) to reach the 44pt touch target (4.5pt
  extension); unset on desktop pointer platforms.
- **Accessibility mapping**:
  - `role="listbox"`: root `listbox`, rows `option`, with
    `accessibilityState.selected` following `activeId`; child names compose
    label + meta (e.g. "Inbox 12", "Sent 4", "Starred").
  - `role="menu"` / `"group"`: root `menu`/`group`, rows `button`, the active
    row gets `accessibilityState.current = true` and others none; names again
    compose label + meta (e.g. "Profile Ctrl+P", "Activity 3").
  - The root name comes from `ariaLabel` / `aria-label` /
    `accessibilityLabel`; without one the platform-composed name stays empty
    or falls back to text.
  - The highlight View is hidden from assistive tech (`accessible={false}`,
    `accessibilityElementsHidden`,
    `importantForAccessibility="no-hide-descendants"`) and is not a focus
    stop.
  - Rows get a focus-visible double ring (`focusVisibleStyle = focusRing()`).
- **Motion**: under full motion the highlight glides between rows with
  `sharedElement` and the snappy spring; under reduced/instant motion it
  appears in place. Tone's `AnimatePresence` opacity enter/exit fade is not
  reproduced (the highlight mounts/unmounts directly).
- **Light/dark tokens**: selected fill `rgba(9,9,11,0.06)` (`#09090b0f`) →
  `rgba(255,255,255,0.10)` (`#ffffff1a`); hover fill `rgba(9,9,11,0.04)`
  (`#09090b0a`) → `rgba(255,255,255,0.065)` (`#ffffff11`); ink `#09090bff` →
  `#fafafaff`; secondary `#323236ff` → `#d4d4d8ff`; muted `#505056ff` →
  `#b4b4baff`.

## Measurements (1000×900 desktop pointer viewport, fixture widths 240 / 360)

- **Vertical listbox** (240×218 at x20 y61): 6 rows 34/35pt tall with 2pt
  gaps; first row icon 16×16 at (30,70), label 39×22 at (54,67), meta 15×21 at
  (235,68); Starred row y171 × 35, label 54×23; highlight on active Inbox
  `{20,61,240,34}` with fill `#09090b0f`; item and highlight corners 10pt;
  icon opacity 0.75. Labels: active 14pt/500 line-height 22.68 `#09090bff`;
  others 14pt/400 line-height 22.68 `#323236ff`; meta 13pt/400 line-height
  21.06 `#505056ff`.
- **Menu** (240×139 at x284 y61): 4 rows (no icons), first row 34pt, label
  54×22 at (294,67), meta 43×21 at (471,68); JSX label wrapper 108×17 at
  (294,140); last row y165 × 35; no highlight without `activeId`.
  Accessibility: root role menu, name "Account menu"; child buttons
  "Profile Ctrl+P", "Preferences Ctrl+,", "Help & support F1", "Sign out".
- **Horizontal tabs** (340×34 at x548 y61): Overview 106×34, Activity 124×34
  at x656, Settings 106×34 at x782; highlight on active Activity at
  (656,61,124,34) with fill `#09090b0f`; root role group "View switcher",
  Activity current `"true"`.
- **RTL horizontal group** (`locale="ar"`, 151×35 at x548 y107): One 44pt at
  x655 (rightmost), Two 44pt at x609, Three 59pt at x548; highlight on active
  One `(655,107,44,35)`; names One/Two/Three, One current `"true"`.
- **Interactions**: hovering Sent moves the highlight to `(20,97,240,35)` with
  fill `#09090b0a`; Sent's label turns `#09090bff`/400 (hovered ink stays
  regular weight) while Inbox remains ink/500; hovering Drafts moves it to
  y134; hovering outside the list (the scheme toggle) returns it to Inbox at
  y61 with the selected fill. Pressing Sent updates active/log and a11y
  selected, moves the highlight to `(20,97,240,35)` with the selected fill,
  Sent becomes 500 ink and Inbox 400 secondary. Menu hover on Preferences
  highlights `(284,97,240,35)` with the hover fill and ink label; pressing
  Sign out logs `menu:signout`. Tabs hover on Overview highlights
  `(548,61,106,34)` with the hover fill while Activity stays 500; pressing
  Settings logs `tabs:settings`. RTL hover on Two highlights
  `(609,107,44,35)` with the hover fill; pressing logs `rtl:two`; leaving
  restores One at `(655,107,44,35)` with the selected fill.
- **Keyboard (reduced motion)**: Tab order is scheme → 6 list rows → 4 menu
  rows → 3 tab rows → 3 RTL rows, with the highlight and hover fill following
  focus. Vertical: Left/Right do nothing; Up/Down wrap; End → Trash, Home →
  Inbox; Space selects the focused row and moves selected state + selected
  fill; Down+Enter selects Drafts. RTL horizontal: 15 Tabs reach One
  (highlight x655); Left → Two x609 → Three x548 → One x655 (wrap); Right →
  Three; Down ignored; Space logs `rtl:three` while the controlled active row
  stays One.
- **Dark**: selected fill `#ffffff1a`, hover fill `#ffffff11`; ink `#fafafaff`;
  secondary `#d4d4d8ff`; meta `#b4b4baff`; corners stay 10pt.

## Differences from Tone

- **No motion/react, layoutId or AnimatePresence**: Tone animates a shared
  `<motion.span layoutId>` and fades opacity in/out with `AnimatePresence`.
  NSH uses `sharedElement` + `sharedTransition` with the same spring
  parameters (520/38/0.9) so one highlight View glides natively between rows;
  reduced/instant motion drops `sharedElement` and places it in place. The
  opacity enter/exit fades are not reproduced. While a native glide is still
  settling, rapid consecutive Tabs may skip focus stops covered by the moving
  element; reduced motion has no such behavior and normal-paced keys (or
  waiting for the settle) traverse every row in order.
- **No DOM / React forwardRef**: no forwarded ref, DOM rest attrs, `data-*` or
  arbitrary `aria-*`; NSH adds `testID`, `class`, `style` and three name
  spellings.
- **Roles and state**: Tone adds `option` + `aria-selected` only when
  `role === "listbox"`, otherwise `button` and `aria-current="true"` on the
  active row; NSH maps these to `option`/`button` with
  `accessibilityState.selected` and `.current` and does not add
  `aria-orientation`.
- **Icons**: Tone's `icon` is a caller ReactNode; NSH additionally accepts a
  bundled `ToneIconName` string directly, rendered at 16pt with 75% opacity and
  row-driven tint; JSX renders as-is.
- **JSX label/meta**: Tone's JSX nodes inherit Tailwind text classes; NSH
  renders JSX inside a wrapper as-is, **without** applying the 14pt/13pt font
  and colors — pass styled `Text` yourself.
- **RTL**: Tone relies on `<html dir>` / context; NSH infers RTL from `locale`
  (RTL base-language set) and adds an explicit `rtl` override.
- **Controlled and reactive**: `activeId`, `orientation`, `rtl`, `locale` and
  `style` accept `Live` reactive values; active changes update the highlight
  and accessibility state immediately.
- **Keyboard**: Tone handles Space/Enter itself in `onKeyDown`; NSH relies on
  native button press semantics (Space/Enter fire `onPress`) and uses
  `onKeyDown` only for arrow/Home/End roving, moving focus with
  `ViewRef.focus()`.
- **Styling**: Tone relies on Tailwind classes and CSS transitions; NSH
  resolves tokens, radii, `micro` transitions and `focusRing()` in
  `hoverHighlightLook`, and computes touch hit slop from the 35pt row height
  (4.5pt extension).
