---
title: Table of Contents
description: "ToneToc — Tone UI's table of contents (bucket B: View + Scroll + scrollValue considerations): explicit items, 10 + depth×12 indents, 13pt/400 rows (14pt / 44pt touch), active/hover fills with a sharedElement spring indicator, badge pills, desktop hidden-scrollbar Scroll + scrollspy (offsets + reactive scrollY + scrollRef jumps), narrow sticky glass trigger + ToneSheet touch outline, zh/en copy, RTL and dark tokens."
order: 81
group: core
---

# Table of Contents

`ToneToc` is Tone's in-page outline (ScrollSpy table of contents), composed on
NSH from **View/Text + `nsh/base` Button + NSH `Scroll`**. The root is a
`role="navigation"` landmark (named after the resolved title `On this page` /
`本页目录`, overridable via `ariaLabel` / `accessibilityLabel`; a `null`
title falls back to `Table of contents` / `页内目录`). **NSH has no DOM heading
scan**, so `items` must be passed explicitly; an empty array renders nothing.

**Desktop outline**: an optional header (12pt `menu` glyph + 13pt/500 muted
text, line height 18; 10pt horizontal inset, 8pt below; `title={null}` hides
it) above a vertical hidden-scrollbar `Scroll` (`scrollbar={false}`,
`bounces={false}`, `flexGrow: 0`, `flexShrink: 1` so it fits constrained
heights) holding a 2pt-gap row list (`role="list"`).

Each row is a base `Button` with `role="link"`; when `activeId` matches it
carries `accessibilityState.current = "location"`. Row styling:

- `position: relative`, full width, space-between, gap 8, 10pt corners with a
  continuous curve, transparent fill; `paddingStart: 10 + depth × 12`,
  `paddingEnd: 10`, `paddingVertical: 6` (touch 8), touch rows `minHeight: 44`.
  Rows measure 30pt tall, or 32pt when carrying a badge (the 20pt badge line).
- Label 13pt/400 `tone-ink-secondary` (line height 18), active 500
  `tone-ink`, inactive hover lifts the colour to `tone-ink` (keeping weight
  400), single-line truncated (`numberOfLines: 1`). Touch labels are 14pt/400
  (line height 20), active 500.
- Optional badge: 6pt-radius pill on `tone-bg-subtle`, 6/2pt padding,
  12pt/500 tabular `tone-ink-muted` (line height 16, 20pt tall), trailing; an
  empty string is not rendered.
- The active row draws an absolutely positioned `tone-bg-selected` indicator
  (10pt radius, continuous, `pointerEvents: "none"`) that travels between rows
  through NSH `sharedElement` + `sharedTransition` (`TOC_INDICATOR_SPRING`:
  `{ type: "spring", stiffness: 520, damping: 38, mass: 0.9 }`); desktop and
  touch lists use separate shared keys (`toc-<instance>-d-indicator` /
  `-m-indicator`). Reduced or instant motion mounts it in place. Hovering an
  inactive row fills that row directly with `tone-bg-hover` and lifts its
  label to `tone-ink` (110ms `out` colour transition).

**Depth resolution**: `resolveTocItemDepth` prefers a finite numeric `depth`
(floored and clamped to 0..3); otherwise `level − minLevel` (`minLevel` is the
minimum finite `level` among items, or 2 when none), also clamped to 0..3;
otherwise 0. `paddingStart = 10 + depth × 12`; RTL locales set
`direction: rtl` on the root so the logical `paddingStart` mirrors to the
right.

**Scroll monitoring and jumps (NSH adaptation)**: Tone observes headings with
a DOM `IntersectionObserver`; NSH has no DOM or IntersectionObserver, and
`scrollValue` is a UI-thread animated value (only asynchronously readable via
`getValue()`, with no JS subscription). ToneToc therefore exposes an explicit
scroll-monitoring API:

- `offsets?: ReadonlyArray<number>`: content Y offsets (pt) aligned by index
  with `items` (for example constants or `onLayout` values from the content
  sections);
- `scrollY?: number`: reactive current content offset (written from the
  content Scroll's `onScroll={(e) => y.set(e.offset.y)}`);
- `scrollRef?: ScrollRef`: the content `Scroll` ref.

When both `scrollY` and `offsets` exist, an effect recomputes the active item
whenever `scrollY` / `offsets` / `items` / `scrollOffset` change: **the last
item in list order whose `offset ≤ scrollY + scrollOffset`**, otherwise the
first item. If it differs from the current active item and from the last
reported value, it updates the internal state (uncontrolled) and calls
`onActiveChange(id)`. `scrollOffset` (default 80) is both the activation
threshold and the jump inset: pressing a row (including in the touch outline)
first runs `setActive` / `onActiveChange`, calls `onItemClick(item)` (and closes
the sheet on touch), then when `scrollRef` and a finite item `offset` are
present calls `scrollRef.scrollTo({ y: max(0, offset − scrollOffset), animated:
!reduced })` (smooth only under full motion; reduced/instant jumps at once).
Click and spy share the same threshold, so after a jump the target section sits
exactly `scrollOffset` below the viewport top and stays active. The content
Scroll may still bind `scrollValue={animated}` for native scroll-linked
styling (the gallery demo does), but it does not drive TOC state.

**Controlled and uncontrolled**: without `activeId` the component owns its
active state; `onActiveChange` fires on clicks, scrollspy changes and fallback
resets when the items list invalidates the active id (deduplicated through
`lastReported`; an already-reported id is not reported again; a controlled
click never changes the display until the app updates `activeId`, and external
updates sync `lastReported`; an uncontrolled fallback reset to the first item
does not call `onActiveChange`). `onItemClick` runs on every press with the
original item object.

**Narrow screens / mobile**: when `forceMobileTrigger` is true, or
`mobileTrigger !== false` and `windowSize().width < 768`, the root becomes a
`position: "sticky"` navigation landmark: `top: max(8, safeArea.top)`,
`zIndex: tone-z-sticky (20)`, with the root `direction` and the user `style`.
Inside sits a floating-glass base `Button` (`glassSurfaceLook("floating")`:
10pt radius, 1pt edge, 1px inner highlight and soft shadow, backdrop blur;
`width: 100%`, `minHeight: 44`, 14/8pt padding, gap 8, double-ring focus; its
`expanded` mirrors the sheet). The trigger contains: a 14pt `menu` glyph
(`tone-ink-muted`) + 13pt/500 title (`tone-ink-muted`; when `title={null}` it
shows `Contents` / `目录`) + an AT-hidden `/` (13pt `tone-border-strong`) +
the 13pt/500 active section title (`tone-ink`, single-line truncated); on the
right a 14pt `chevron-down` (`tone-ink-muted`) rotating 180° over the 160ms
`out` transition when open. Pressing opens a bottom `ToneSheet` titled with
the resolved title (or `On this page` / `本页目录`), with a localized close
label (`Close` / `关闭`), containing a hidden-scrollbar `Scroll` (`maxHeight:
max(200, windowSize.height × 0.5)`) around the touch row list (`role="list"`,
44pt rows, 14pt/20 labels, `paddingStart: 10 + depth × 12`, `paddingEnd: 10`,
8pt vertical padding, 10pt corners, active `tone-bg-selected` fill + 500 ink,
inactive 400 secondary, hover `tone-bg-hover` + ink). Choosing an item closes
the sheet, clears hover and (with `scrollRef` + `offsets`) scrolls the content;
Escape, backdrop presses and the close button dismiss through `ToneSheet`;
switching back to the desktop layout closes it automatically.

**Chinese copy**: when `locale` (`Live`, default NSH `locale()`) starts with
`zh`, the default title is `本页目录`, a `null` title renders `目录` in the
trigger, the landmark falls back to `页内目录` and the close button is `关闭`.
English defaults are `On this page` / `Contents` / `Table of contents` /
`Close`. Note NSH `locale()` follows the system/browser language (a Chinese
web environment shows Chinese by default), so pass `locale="en"` explicitly
when English is required.

```tsx
import { signal, type ScrollRef } from "nsh";
import { Scroll } from "nsh";
import { ToneToc, type ToneTocItem } from "nsh-tone";

function DocsPage() {
  const active = signal("overview");
  const scrollY = signal(0);
  const scrollRef = signal<ScrollRef | null>(null);
  const items: ToneTocItem[] = [
    { id: "overview", title: "Overview", depth: 0 },
    { id: "auth", title: "Authentication", depth: 1 },
    { id: "limits", title: "Rate Limits", depth: 1, badge: "v2" },
  ];
  return (
    <View style={{ flexDirection: "row", gap: 16 }}>
      <Scroll
        ref={(node: ScrollRef) => scrollRef.set(node)}
        onScroll={(e) => scrollY.set(e.offset.y)}
        style={{ flex: 1 }}
      >
        {/* sections… */}
      </Scroll>
      <ToneToc
        items={items}
        offsets={[0, 300, 620]}
        scrollY={scrollY()}
        scrollRef={scrollRef()}
        activeId={active()}
        onActiveChange={active.set}
        locale="en"
      />
    </View>
  );
}
```

## Types

```ts
export interface ToneTocItem {
  id: string;
  title: string;
  /** Nesting depth starting at 0. */
  depth?: number;
  /** Heading level (1..6); used as level − minLevel when depth is omitted. */
  level?: number;
  badge?: string;
}
```

## API — ToneToc

`ToneToc` (aliases `Toc`, `TocProps`; `ToneTocItem` alias `TocItem`; default
export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTocItem>` | — | Explicit outline items; an empty array renders nothing |
| `activeId` | `string` | — | Controlled active section id; omit for internal state |
| `onActiveChange` | `(id: string) => void` | — | Fires when the active section changes (click, scrollspy, fallback reset); deduplicated |
| `onItemClick` | `(item: ToneTocItem) => void` | — | Fires on every press (desktop or touch) with the original item |
| `title` | `string \| null` | `On this page` / `本页目录` | Header and default landmark name; `null` hides the desktop header and switches the trigger to `Contents`/`目录` and the landmark to `Table of contents`/`页内目录` |
| `offsets` | `ReadonlyArray<number>` | — | Content Y offsets aligned with `items`; enables scrollspy (with `scrollY`) and jump scrolling (with `scrollRef`) |
| `scrollY` | `number` | — | Reactive content scroll offset; paired with `offsets` drives ScrollSpy |
| `scrollRef` | `ScrollRef \| null` | — | Content `Scroll` ref; pressing a row scrolls to `offset − scrollOffset` |
| `scrollOffset` | `number` | `80` | Scrollspy activation threshold and jump inset |
| `mobileTrigger` | `boolean` | `true` | Switch to the sticky trigger + bottom sheet on narrow windows (`width < 768`) |
| `forceMobileTrigger` | `boolean` | `false` | Force the mobile layout regardless of viewport width |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Copy language (`zh*` → Chinese) and RTL direction detection |
| `ariaLabel` | `string` | — | Accessible landmark name (wins over the title and `accessibilityLabel`) |
| `accessibilityLabel` | `string \| null` | — | NSH alias |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the root landmark style |
| `class` / `className` | `string` | — | Extra classes on the root landmark |
| `testID` | `string` | — | Root `testID`; desktop `-header`, `-title`, `-scroll`, `-list`, `-item-${id}` (`-label`, `-badge`, `-badge-text`), `-indicator`; mobile `-trigger` (`-trigger-title`, `-trigger-separator`, `-trigger-active`, `-trigger-chevron`), `-sheet` (ToneSheet content `${testID}-sheet-content`, title `-sheet-title`, close `-sheet-close`), `-sheet-scroll`, `-sheet-list`; touch rows reuse `-item-${id}` (desktop and mobile render exclusively) |

## Look exports (`looks/toc.ts`)

- `TocLookOptions { rtl?, style? }`, `TocRowState { touch, active?, hovered?, depth? }`, `TocLabelState { touch, active?, hovered? }`, `TOC_INDICATOR_SPRING = { type: "spring", stiffness: 520, damping: 38, mass: 0.9 }`
- `tocLook(options)` returns: `rtl`; `rootStyle(mobile)` (desktop column
  `minWidth: 0`; mobile sticky `top: max(8, safeArea.top)` +
  `zIndex: tone-z-sticky` + merged `style`; both include `direction`);
  `headerStyle` (centred row, gap 6, 10pt horizontal, 8pt below);
  `headerIconSize` (12); `headerIconTint` (muted); `headerTextStyle`
  (13pt/500, line height 18, muted); `listScrollStyle` (`flexGrow: 0`,
  `flexShrink: 1`, `minHeight: 0`); `sheetListScrollStyle` (same plus
  `maxHeight: max(200, half the window height)`); `listStyle` (column, gap 2);
  `rowStyle(state)` (30/32pt desktop row or 44pt touch row,
  `paddingStart: 10 + depth×12`, `paddingEnd: 10`, 6/8pt vertical, 10pt
  continuous corners, transparent or `tone-bg-hover`, micro colour transition);
  `rowFocusVisibleStyle` (double-ring focus); `labelWrapStyle` (relative
  `zIndex: 1`, shrinkable, minWidth 0); `labelStyle(state)` (13pt/14pt, line
  height 18/20, active 500 / others 400, active/hover ink, single-line
  clipped, shrinkable); `indicatorMotion` (not reduced); `indicatorStyle`
  (absolute inset-0, zIndex 0, 10pt continuous corners, `tone-bg-selected`,
  pointerEvents none); `badgeStyle` (relative zIndex 1, 6pt radius,
  `tone-bg-subtle`, 6/2pt); `badgeTextStyle` (12pt/500, line height 16,
  muted, tabular); `mobileTriggerStyle` (glass fill + 10pt corners + 1pt edge
  + 14/8pt padding + 44pt minHeight + gap 8),
  `mobileTriggerFocusVisibleStyle`; `mobileLeadingStyle`; `mobileIconSize`
  (14) / `mobileIconTint`; `mobileTitleStyle` (13pt/500, line height 18,
  muted, non-shrinking); `mobileSeparatorStyle` (13pt, line height 18,
  `tone-border-strong`); `mobileActiveTitleStyle` (13pt/500, line height 18,
  ink, single-line clipped, shrinkable); `mobileChevronWrapStyle(open)` (14pt
  box, 0°/180°, 160ms `out` transition); `mobileChevronSize` (14) /
  `mobileChevronTint`; `scrollAnimated` (not reduced/instant).

## Behavior and accessibility

- **Structure**: desktop root `role="navigation"` → optional header row →
  hidden-scrollbar `Scroll` → `role="list"` row list → each row a base
  `Button` with `role="link"` (active rows carry
  `accessibilityState.current = "location"`), named from visible title and
  badge text (e.g. `Rate Limits v2`, `快速概览 v2`). The indicator is hidden
  from screen readers.
- **Presses and jumps**: a press first updates the active id and calls
  `onActiveChange`, then `onItemClick`, closes the sheet on touch, and finally
  calls `scrollRef.scrollTo` to `offset − scrollOffset` (without `scrollRef`
  or an item offset no automatic scroll happens; apps can scroll in
  `onItemClick`). A controlled press never changes the display and only
  reports; an external `activeId` update shows at once.
- **Scrollspy**: adaptive threshold `scrollY + scrollOffset`, choosing the
  last item in order past the threshold (the first item when none has
  passed). Only `scrollY`/`offsets`/`items`/`scrollOffset` changes recompute
  it (an external `activeId` change never triggers a stale correction);
  `lastReported` deduplicates callbacks when a controlled app ignores them.
- **Touch outline**: the trigger is 44pt tall and reports `expanded: true`
  while open; the `ToneSheet` bottom panel localizes its title and close
  label; touch rows are 44pt tall with 14pt text; choosing one closes the
  sheet and clears hover; Escape, backdrop presses and the close button
  dismiss it; switching from mobile back to desktop closes it automatically.
- **RTL**: base RTL languages set `direction: rtl` on the root so the logical
  `paddingStart` mirrors; the separator and icons do not flip (layout
  direction handles the horizontal mirror). Measured RTL label right edges
  sit `paddingStart` from the row's right edge.
- **Keyboard and focus**: base `Button` supplies Tab focus, Enter/Space
  activation and the double-ring focus halo (`focusRing()`); `ToneSheet`
  supplies dialog focus and Escape; the desktop list `Scroll` scrolls long
  outlines (touch/wheel).
- **Narrow screens**: switches automatically below `width < 768`;
  `mobileTrigger={false}` keeps the desktop outline; the sticky trigger
  rests at `top: max(8, safeArea.top)` while scrolling.

## Measurements (900pt desktop, linux platform, light; narrow 390×700)

- Desktop basic (200pt wide, four items Overview depth0 / Authentication
  depth1 / Rate Limits depth1 badge v2 / Webhooks depth0): root `navigation`
  named `On this page`; header 200×18 (y=98), list y=124; row heights
  30 / 30 / 32 / 30 with 10pt corners; label x=30 (depth0) and 42 (depth1);
  active label 13pt/500, line height 18, `#09090bff`, inactive 13pt/400,
  `#323236ff`; indicator 200×30, `#09090b0f`, radius 10, sharing the active
  row's y. Badge 26×20, `#fafafaff`, radius 6, text 12pt/500, line height
  16, `#505056ff`; row names `Overview` (current location), `Authentication`,
  `Rate Limits v2`, `Webhooks`.
- Hovering Rate Limits fills the row `#09090b0a` and lifts its label to
  `#09090bff`; leaving restores transparency and `#323236ff`.
- Content Scroll 360×240 (y=327); the Authentication section starts at y=628.
  Pressing Authentication logs `y 220 · active auth · active auth · click
  auth Authentication` (300−80=220) and puts that section's top at viewport
  top + 80 (y=408, ±1 rounding); the indicator moves to y=156 (the row's y);
  Authentication becomes 500 `#09090bff` while Overview returns to 400
  `#323236ff`; `current="location"` moves. Wheel +250 → y=470 stays auth
  (threshold 550); another +200 → y=670 switches to limits (threshold 750 ≥
  620) with the indicator on the limits row and its label 500 ink; pressing
  Webhooks → y=860 (940−80), active webhooks, indicator aligned, Webhooks
  section top at viewport + 80 (y=408, ±1).
- Depth mapping: levels [3,4,5,3] → label x 470 / 482 / 494 / 470 (row x=460);
  the Tokens row with the `new` badge is 32 tall; mixed items alpha (depth0)
  x=690, beta (level3, minLevel3) x=690, gamma (level4) x=702, delta (depth3
  overrides level4) x=726.
- Mixed: `title={null}` renders no `-header`/`-title`; `ariaLabel="Section
  map"` applies; pressing gamma logs `mixed gamma`, makes gamma current
  location and aligns the indicator.
- Controlled: with external `activeId` `overview`, pressing Authentication
  records `pick auth · ask auth` (both `onItemClick` and `onActiveChange`
  fire) while the display stays Overview; setting limits externally moves
  `current="location"` and the indicator to limits.
- RTL (`locale="ar"` + `title="محتويات"`): landmark named `محتويات`; the
  first label's right edge is row right − 10, the depth1 label's right edge
  row right − 22.
- Empty `items`: `toc-empty` is not rendered and neighbours are unaffected.
- Forced mobile trigger (220pt wide): 44 tall; glass fill `#ffffffe0`, radius
  10, 1pt edge `#09090b14`, glass highlight/shadow; title 13pt/500 line
  height 18 `#505056ff`; separator `/` `#d4d4d8ff`; active title 13pt/500
  `#09090b0ff`; button named `On this page Overview` with `expanded: false`.
  Pressing opens the sheet (dialog named `On this page`, title `On this page`,
  close button `Close`) and sets the trigger `expanded: true`; sheet list
  866×182 with four 44pt rows and 10pt corners; active touch label 14pt/500
  line height 20 `#09090b0ff`, inactive 14pt/400 `#323236ff`; hovering limits
  shows `#09090b0a` + ink label; touch indicator 866×44 `#09090b0f`.
- Choosing Rate Limits in the touch sheet logs `mobile limits · click
  limits`, hides the sheet, renames the trigger `On this page Rate Limits`
  with `expanded: false`, and sets the active title to `Rate Limits`
  `#09090b0ff`; reopening marks limits `current="location"` with the
  indicator aligned; Escape closes and leaves `expanded: false`.
- Chinese mobile: trigger named `本页目录 快速概览`, trigger title `本页目录`;
  sheet title `本页目录`, close button `关闭`; Escape closes. Chinese desktop:
  landmark/title `本页目录`, overview named `快速概览 v2` (current location),
  pressing an entry moves the active state.
- Dark: indicator `#ffffff1a`; active label `#fafafaff` (500), inactive
  `#d4d4d8ff`, title `#b4b4baff`; badge fill `#121213ff`, text `#b4b4baff`;
  trigger fill `#18181be6`, edge `#ffffff24`; trigger title `#b4b4baff`,
  active title `#fafafaff`; hover row `#ffffff11`; switching back restores
  the `#09090b0f` indicator, `#09090bff` active label, `#505056ff` title and
  `#fafafaff` badge fill.
- Narrow (390×700): switches automatically to the mobile trigger (x=16,
  y=16, 358×44) with no desktop list; `mobileTrigger={false}` on
  `toc-narrow-plain` still renders the desktop outline (alpha row 30 tall).
  Opening the sheet yields a 356-wide list with 44pt rows and 20pt labels
  (14pt/500 `#09090b0ff`). Pressing Rate Limits scrolls the page Scroll to
  1272−80=1192, logs `y 1192 · active limits · click limits`, closes the
  sheet, renames the trigger `On this page Rate Limits` with active title
  `Rate Limits`, puts the Rate Limits section at y=80 and sticks the trigger
  at y=8; wheel +500 → y=1692 stays active limits (threshold 1772) with the
  trigger at y=8; page viewport height 700.

## Differences from Tone

- **No DOM scanning / IntersectionObserver**: Tone auto-scans headings with
  `querySelectorAll("h2,h3,h4")` + `MutationObserver` when `items` is
  omitted, generating slug ids, and runs ScrollSpy with an
  `IntersectionObserver` (`rootMargin`); NSH Tone has no DOM, requires
  explicit `items`, and drops `containerRef`, `selector` and `rootMargin`.
  ScrollSpy uses explicit `offsets` + reactive `scrollY` with threshold
  `scrollY + scrollOffset` (Tone's fallback used `scrollOffset + 32`; click
  jumps stay `offset − scrollOffset`, and the NSH version keeps the two
  exactly aligned). Jumps use `ScrollRef.scrollTo` when `scrollRef` +
  `offsets` are given, otherwise the app handles scrolling in `onItemClick`
  (Tone calls `window.scrollTo` / container `scrollTo` directly).
- **`scrollValue` boundary**: NSH `scrollValue` is a UI-thread animated value
  that can only feed native bindings or be read asynchronously via
  `getValue()`; it has no JS subscription callback. Scrollspy state therefore
  comes from the content `Scroll`'s `onScroll` → reactive `scrollY`, while
  `scrollValue` can still be bound on the content Scroll for native
  scroll-linked effects (the demo binds it). The analysis note "toc scrolling
  uses `scrollValue`" is not feasible for JS state and is recorded in the
  decision log.
- **Animation implementation**: the indicator uses `sharedElement` +
  `sharedTransition` (`TOC_INDICATOR_SPRING`, the same parameters as Tone's
  `TONE_SPRING_SNAPPY`) with separate keys for the desktop and touch lists;
  reduced/instant motion mounts it in place. Tone uses `LayoutGroup` +
  `motion` `layoutId` + `resolveToneTransition`. Hover fills switch directly
  through row style (`hoveredId` signal) instead of CSS `hover:`, with a
  110ms `out` transition.
- **Icons**: the bundled 41-Lucide subset has no `List`, so the header and
  trigger use `menu` (12pt / 14pt, 1.5 absolute stroke) and `chevron-down`
  14pt. Sizes and placement match.
- **Mobile**: Tone uses `useToneIsMobile()` + `ToneSheet` (`side="bottom"`);
  NSH Tone uses `windowSize().width < 768` (matching locale-switcher's
  mobileSheet convention), localizes the `ToneSheet` title and close label
  manually (`关闭`/`Close`), and has no `triggerToneHaptic` haptics; sticky
  uses NSH `position: "sticky"` + `top: max(8, safeArea.top)` +
  `zIndex: tone-z-sticky` (Tone uses CSS sticky classes).
- **Container structure**: both the desktop list and the sheet list sit in a
  hidden-scrollbar `Scroll` (`scrollbar={false}`, `bounces={false}`) so long
  outlines scroll inside constrained heights (the sheet caps at half the
  window); Tone uses a bare `<ol>` and leaves list scrolling alone.
- **Accessibility differences**: rows are base `Button` + `role="link"` +
  `accessibilityState.current = "location"` (Tone uses `<a href="#id"
  aria-current="location">` with `preventDefault`); the list is
  `role="list"`; the mobile trigger uses base `Button`'s `expanded`
  (`aria-expanded`) and the sheet is a `ToneSheet` dialog named by its title;
  no `data-slot`, stable `testID`s instead; the indicator is hidden from AT.
- **Other**: Chinese detection uses the `zh*` prefix (Tone only `zh`/`zh-tw`);
  adds `ariaLabel`/`accessibilityLabel`, a reactive `locale` (`Live`),
  `style`/`class`/`className`, `forceMobileTrigger`, `offsets`/`scrollY`/
  `scrollRef`, and full derived `testID`s; `badge` is string-only with empty
  strings hidden; no ref forwarding, no `key` prop, no haptics.
