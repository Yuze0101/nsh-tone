---
title: Index Bar
description: "ToneIndexBar — Tone UI's A–Z / city / contacts indexed list (bucket B: View/Text + Scroll): a fixed-height card (360pt default), grouped sections with sticky headers (`position: sticky`), 46pt default rows (label + optional tabular meta, hover fill and focus ring) or a custom `renderItem`, a 24pt floating rail on the right (flex-distributed letter keys up to 20pt tall, current key accent-solid / on-accent, 12pt/600), press/drag and arrow/Home/End (clamped) jumps to section tops, scroll-following active highlight (top + 4pt, last section at the bottom), and a 56pt floating glass indicator bubble auto-hiding after 550/320ms (polite live region, pointer-off); zh/en copy, light/dark tokens and dynamic sections."
order: 96
group: core
---

# Index Bar

`ToneIndexBar` is Tone's A–Z / city / contacts indexed list, composed on NSH
from **View/Text + Scroll** (bucket B). The root is a fixed-height
`.tone-card` (360pt default; pass a number or `"100%"`) with
`tone-bg-card` fill, 1pt `tone-border`, 16pt continuous corners,
`shadowCard`, clipped overflow and a column layout. An inner vertical
`Scroll` fills the card and its content reserves 32pt on the end side for the
index rail.

**Sections and headers**: each section is a `role="group"` container (named
by `title ?? index`); its header has 16pt horizontal / 6pt vertical padding,
`tone-bg-subtle` fill, a 1pt `tone-border-subtle` bottom hairline, 13pt/600
muted text (`numberOfLines: 1`) and `position: "sticky"; top: 0` by default
(scrolls away with `stickyHeaders={false}`). Tone's `first:border-t-0`
applies to every section header (each header is the first child of its
section), so headers draw only the bottom hairline; the NSH version matches.

**Rows**: default rows are 46pt minimum, 16pt horizontal / 10pt vertical
padding, space-between with a 12pt gap, and 1pt `tone-border-subtle`
dividers between rows; the label is caption 14pt/500 ink, single line with
ellipsis (`flexShrink: 1`, `minWidth: 0`), and optional `meta` is 13pt muted
tabular numerals (`fontVariant: ["tabular-nums"]`, non-shrinking); hover
fill `tone-bg-hover`, `focusRing()` when focus-visible, with a micro
background transition. With `onItemClick` rows render as focusable
`role="button"` rows; otherwise they are plain non-interactive rows. Passing
`renderItem` replaces the default row content while the wrapper keeps the
divider and the item container keeps its `item.id`-based test ids.

**Index keys**: a 24pt-wide pill column floating on the right (top/bottom
6pt, right 4pt, zIndex 20, 2pt vertical padding), whose keys are 20pt wide,
`flex: 1`, up to 20pt tall rounded pills with 12pt/600 text
(`lineHeight: 12`). Few keys are 20pt each centered in the column; 26 keys
shrink proportionally to about 13pt so all fit. The current key uses
`tone-accent-solid` fill with on-accent text (`current` state); the others
use `tone-text-secondary` turning ink on hover, with a micro transition and
`focusRing()`. The rail is `role="navigation"` named `"字母索引栏"` / `"Index
rail"` by locale and can be overridden with `accessibilityLabel`; each key
is `role="button"` named by its section `title ?? index`.

**Jumping and scrolling**: pressing, clicking or dragging over a rail key
immediately scrolls the list to that section's top offset
(`scrollTo({ y, animated: false })`), moves the current key, fires
`onActiveChange` on change and shows the indicator bubble. With a rail key
focused, ArrowDown/ArrowUp move one key (clamped, no wrapping) and Home/End
jump to the ends, moving focus to the new key (roving focus: only the
current key is focusable). Scrolling selects the last section whose top
offset is within `scrollY + 4`, and the last section at the bottom.
Programmatic jumps keep the clicked key current even when the scroll clamps
short near the end. A scrub ends when the press is cancelled (`onPressUp`),
when the pointer enters/moves/leaves the rail with no button held, or on
`onMouseUp` over a key/rail.

**Indicator bubble**: 56×56pt, 22pt continuous corners, 1pt `tone-border` edge
on the `glassSurfaceLook("floating")` floating paper surface (solid `popover`
fill, `shadowPopover`, no blur), with `uiFontSize × 1.5` (22.5pt)/600 ink text,
centered over the card on a `pointerEvents: "none"` layer at zIndex 30 and
`accessibilityLiveRegion="polite"`. It auto-hides 550ms after a click/key
jump or pick, 320ms after a scrub ends (`endScrub`), and never during a
scrub.

```tsx
import { ToneIndexBar, type ToneIndexSection } from "nsh-tone";

const contacts: ReadonlyArray<ToneIndexSection> = [
  {
    index: "A",
    title: "A",
    items: [
      { id: "a1", label: "Alice Chen", meta: "Design" },
      { id: "a2", label: "Aiden Park", meta: "Engineering" },
    ],
  },
  { index: "B", title: "B", items: [{ id: "b1", label: "Ben Zhao", meta: "Platform" }] },
];

function Contacts() {
  return (
    <ToneIndexBar
      sections={contacts}
      height={360}
      onItemClick={(item, section) => open(item, section)}
      onActiveChange={(index) => track(index)}
    />
  );
}
```

## API — ToneIndexBar

`ToneIndexBar` (default export; aliases `IndexBar`, `IndexBarProps`,
`IndexItem`, `IndexSection`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `sections` | `ReadonlyArray<ToneIndexSection<T>>` | required | Grouped sections; each `{ index, title?, items }`, items `{ id, label, meta? }` |
| `height` | `number \| string` | `360` | List height (number or e.g. `"100%"`) |
| `stickyHeaders` | `boolean` | `true` | Keep section headers sticky while scrolling |
| `onItemClick` | `(item: T, sectionIndex: string) => void` | — | Default row click handler (rows become interactive and focusable) |
| `renderItem` | `(item: T, sectionIndex: string) => JSX.Element` | — | Custom row renderer |
| `onActiveChange` | `(index: string) => void` | — | Active index key changed (scroll or rail) |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | Copy locale (`zh*` → Chinese) |
| `class` / `className` | `string` | — | Extra root classes |
| `accessibilityLabel` | `string \| null` | — | Reader name override for the rail (NSH addition) |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | Merged over the root card style (NSH addition) |
| `testID` | `string` | — | Root `testID`; suffixes below |

Test id suffixes: `-scroll`, `-content`, `-section-${index}`,
`-header-${index}`, `-heading-${index}`, `-item-${id}`,
`-item-${id}-label`, `-item-${id}-meta`, `-rail`, `-key-${index}`,
`-key-${index}-text`, `-bubble-wrap`, `-bubble`, `-bubble-text`.

## Look exports (`looks/index-bar.ts`)

- Constant: `INDEX_BAR_DEFAULT_HEIGHT = 360`.
- Types: `IndexBarLookOptions { height?, stickyHeaders?, style? }`.
- Pure helpers:
  - `resolveIndexBarRailLabel(locale?, accessibilityLabel?)` — non-empty
    `accessibilityLabel` first, otherwise `"字母索引栏"` (zh) / `"Index
    rail"` (en);
  - `resolveIndexBarRailIndex(pointerY, height, count)` — splits the rail
    height into `count` equal bands, `ratio = clamp(0, 0.9999, pointerY /
    height)`, returning `min(count - 1, floor(ratio * count))`; `-1` when
    `count <= 0`, `height <= 0` or `pointerY` is not finite;
  - `resolveIndexBarAtBottom(offsetY, viewportHeight, contentHeight)` —
    content taller than the viewport and `offsetY + viewportHeight >=
    contentHeight - 1`;
  - `resolveIndexBarActiveIndex(indices, offsets, scrollY, atBottom?)` —
    `""` for empty; last section when `atBottom`; otherwise the last section
    with a finite offset `<= scrollY + 4` (unmeasured offsets are skipped,
    offsets past the threshold stop the scan);
  - `resolveIndexBarKeyTarget(currentIndex, count, key)` — clamped one-step
    ArrowDown/ArrowUp, Home/End to the ends, `null` for other keys or an
    empty rail.
- `indexBarLook(options)` returns: `rootStyle` (card surface + height +
  column + merged `style`), `scrollStyle`, `contentStyle` (`paddingEnd:
  32`), `sectionStyle`, `headerStyle()`, `headerTextStyle`,
  `itemWrapStyle(index)`, `itemStyle(index)`, `itemHoverStyle`,
  `itemFocusVisibleStyle`, `itemLabelStyle`, `itemMetaStyle`, `railStyle`,
  `railKeyStyle(active)`, `railKeyTextStyle(active, hovered)`,
  `railKeyFocusVisibleStyle`, `bubbleWrapStyle`, `bubbleStyle`,
  `bubbleTextStyle`.

## Behavior and accessibility

- **Current key and accessibility**: `accessibilityState.current` is `true`
  only on the current key; the rail is `navigation`, each key is named by
  its `title ?? index`, default row buttons are named `"<label>, <meta>"`
  (`label` without meta), sections are `group` named `title ?? index`, and
  headers have `role="header"`.
- **Dynamic sections**: `sections` is read reactively; when the current key
  disappears the internal active key resets to the first section (without
  firing `onActiveChange`); emptying the list empties the rail and clears
  the active key. NSH `<Each>` keeps row nodes by `index`/`id`, so changing
  the current key never rebuilds key nodes (avoiding press cancellation from
  node replacement during a press).
- **Scroll following**: scroll events update the current key while not
  scrubbing; programmatic jumps keep the target key so an end-of-list clamp
  cannot overwrite it; scrolling to the bottom selects the last section.
- **Focus**: only the current key is `focusable`; keyboard moves and clicks
  focus the target key immediately and again through `setTimeout(0)` (the
  same pattern as `segmented-control`) to wait for the `focusable` prop
  update.
- **Light/dark**: root fill `#ffffffff` → `#171719ff`, border `#e8e8ebff` →
  `#262629ff`, shadow two layers light / one layer `#00000052` dark; header
  fill `#fafafaff` → `#121213ff`, hairline `#09090b0e` → `#ffffff0f`; header
  and meta `#505056ff` → `#b4b4baff`; label `#09090bff` → `#fafafaff`; row
  hover `#09090b0a` → `#ffffff11`; current key fill `#09090bff` →
  `#fafafaff`, text `#ffffffff` → `#0a0a0bff`; inactive key text `#323236ff`
  → `#d4d4d8ff`, hover ink `#09090bff` → `#fafafaff`; bubble fill
  `#ffffffff` → `#1d1d20ff`, edge `#e8e8ebff` → `#3f3f44ff`, ink text.

## Measurements (900pt viewport, 360pt column, linux pointer platform)

- Main card (default height): root 360×360 at x=16, y=16; scroll viewport
  358×358 at x=17, y=17; content 358×922 at x=17, y=17 (six sections with
  3/3/2/3/2/3 items); sections 326 wide (32pt reserved on the right); section
  A 326×169 at y=17, B at y=186, C at y=355; header A 326×31 at x=17, y=17
  (text 294×18 at x=33, y=23); row a1 326×46 at x=17, y=48, a2 at y=94
  (a2 top divider 1pt `#09090b0e`); label 77×22 at x=33, y=60 (14/500, line
  height 22.68, `#09090bff`); meta 43×22 at x=284, y=60 (13/400, line height
  21.06, `#505056ff`).
- Rail: 24×346 at x=347, y=23 (right 4, top/bottom 6, 2pt vertical padding);
  six keys 20×20 each, A at x=349, y=136, B at y=156; current key fill
  `#09090bff`, corners `[9999,…]`; key text 12/600 line height 12, current
  `#ffffffff`, inactive `#323236ff`, hover `#09090bff`; rail accessible name
  `"Index rail"`, children `A..F`, only A `current: "true"`.
- Pressing key C: log `active:C`, list scrolls to C's top (header C 326×31 at
  x=17, y=17), current key style and `current` move to C; bubble 56×56 at
  x=168, y=168 (centered), fill `#ffffffff`, 1pt border `#e8e8ebff`, 22pt
  corners, two popover shadow layers; bubble text 22.5/600, line height 28.13,
  `#09090bff`; hidden after about 550ms.
- Pressing row a1: log `click:a1:A`.
- Pressing the unreachable key E: scroll clamps to 564 (bottom), header E at
  y=83 and F at y=206, and E stays current (no revert to a reachable
  section).
- Keyboard: after clicking C, ArrowDown → D, ArrowDown → E, ArrowUp → D,
  End → F, Home → A, and ArrowUp at A fires nothing.
- Scrolling 200: current key B, header B sticks at y=17, header A is pushed
  off the top (y=-45, `clipped: true`); scrolling to the bottom: current key
  F, header F at y=206.
- Drag cleanup: after `dragAndHold` cancels the press, the bubble hides on
  its 320ms timer and hovering keys D/F afterwards no longer changes the
  active key (no leftover scrubbing state).
- Dynamic: removing section B while B is active leaves rail children
  `A C D E F`, silently resets the current key to A and leaves the event log
  unchanged (no `onActiveChange`); reset restores; emptying yields `[]`.
- Custom bar (height 260, `style={{ borderRadius: 10 }}`,
  `stickyHeaders={false}`, `locale="zh-CN"`, `renderItem`): root corners
  `[10,…]`; rail name `字母索引栏`; custom row `custom-row-g1` 326×46 at
  x=393, y=48; pressing custom key H logs `active:H` with bubble H; header G
  scrolls off (y<0, `clipped: true`, non-sticky); pressing the custom row
  logs `row:g1`.
- Dark: root `#171719ff`, border `#262629ff`, single shadow layer
  `#00000052`; header fill `#121213ff`, hairline `#ffffff0f`; label
  `#fafafaff`, meta and heading `#b4b4baff`; current key fill `#fafafaff`,
  text `#0a0a0bff`; inactive key text `#d4d4d8ff`, hover `#fafafaff`; row
  hover `#ffffff11`; bubble fill `#1d1d20ff`, edge `#3f3f44ff`, text
  `#fafafaff`.

## Differences from Tone

- **Motion**: Tone animates the bubble with a Motion spring `scale 0.88 → 1`
  plus fade in/out; the NSH version mounts/unmounts the bubble and content
  through `<If>`, keeping the 550ms (click/keyboard) and 320ms (scrub end)
  auto-hide timings without spring or fade.
- **Haptics**: Tone calls `triggerToneHaptic("selection")` on jumps; NSH has
  no haptic engine, so none fires.
- **Pointer dragging**: Tone uses `setPointerCapture` and
  `pointerdown`/`pointermove`/`pointerup` on the rail container, computing
  the band from the container-local Y; NSH wires each key's
  `onPressDown`/`onPressUp`/`onPress`/`onMouseEnter`/`onMouseMove`/
  `onMouseLeave`/`onMouseUp` plus the rail's `onMouseUp`/`onMouseLeave`:
  pressing starts the scrub (`scrubbing`), moving across keys while held
  jumps to those keys, and release/cancel (`onPressUp`) or button-less
  enter/move/leave ends it. NSH Views have no pointer capture, so dragging
  out of the rail ends the scrub instead of tracking a clamped Y.
  `resolveIndexBarRailIndex` still exposes Tone's Y-to-band math.
- **Scroll throttling and selection**: Tone batches scroll events in
  `requestAnimationFrame`; NSH relies on `Scroll`'s own scroll-event
  throttling and updates directly. When a short last section cannot reach
  the top, Tone's scroll handler reverts to the last reachable section; NSH
  selects the last section at the bottom and keeps a jumped-to key current
  during programmatic scrolls.
- **Layout**: Tone uses the logical `end-1` inset (left in RTL); NSH pins the
  rail to `right: 4` (LTR, no RTL mirror) and reserves `paddingEnd: 32`.
  Rows are rendered through `<Each>` keyed by `id`/`index`; rows without
  `onItemClick` render as non-interactive rows (no `button` role or focus),
  while Tone always renders a `<button>`.
- **Bubble surface**: Tone's `.tone-glass-floating` is solid popover paper
  (`popover` fill, 1pt `tone-border` / dark `tone-border-strong`,
  `shadowPopover`); NSH uses the library's `glassSurfaceLook("floating")`
  (same solid paper recipe, no backdrop blur) with `radius.xl` (22pt) on a
  centered `pointerEvents: "none"` layer.
- **Props and exports**: Tone's `sections`, `height`, `stickyHeaders`,
  `onItemClick`, `renderItem`, `onActiveChange`, `locale`, `className`
  (`class` as an alias) and the `ToneIndexItem`/`ToneIndexSection`/
  `ToneIndexBarProps` types are kept; NSH adds `accessibilityLabel` (rail
  name override), `style` (merged over the card) and `testID` (with the
  suffixes above), plus aliases `IndexBar`, `IndexBarProps`, `IndexItem`,
  `IndexSection`. No `data-slot`/`data-tone-index-bar`/`data-tone-glass-surface`
  attributes and no `key` prop are emitted.
- **Header border**: the effective Tone styling is kept: `first:border-t-0`
  applies to every header because each is the first child of its section, so
  NSH headers draw only the 1pt bottom hairline.
