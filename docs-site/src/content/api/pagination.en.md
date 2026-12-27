---
title: Pagination
description: "TonePagination — Tone UI's pagination bar on nsh/base Button + ToneSelect + looks/pagination.ts: total rows and per-page picker on the left, First/Previous/numbered pills with smart ellipses/Next/Last on the right, a compact counter variant, controlled page, disabled bar and 32pt desktop / 44pt touch sizing."
order: 49
group: core
---

# Pagination

`TonePagination` is Tone's pagination bar: a wrapping `role="navigation"`
row with a left info group showing the total row count (`totalItems`, e.g.
`238 rows`) and an optional per-page picker (`ToneSelect`, labelled `Rows`),
and a right pager with an optional compact counter (`page / pageCount`),
First / Previous / Next / Last arrow buttons and numbered page pills with
smart ellipses. Visuals come from `paginationLook` in `looks/pagination.ts`;
interactive controls use the base `Button` (keyboard activation,
disabled/selected state and focus ring) and the per-page picker reuses
`ToneSelect`. The base `Pagination` owns the page list, Previous/Next and the
landmark, but has no First/Last buttons, compact counter, total rows or
per-page picker, so Tone builds this anatomy directly on the base primitives
while keeping ARIA `current="page"` on the current page and the navigation
landmark.

- **Bar**: `flexWrap: "wrap"`, `justifyContent: "space-between"`,
  `gap: 12`; when disabled the whole bar drops to `opacity: 0.6`. The info
  group uses `gap: 10` with 13pt `tone-ink-secondary` tabular text. The
  per-page picker wrapper is `minWidth: 80`, with the `Rows` label and a
  `ToneSelect size="sm"` (accessible name `Rows per page`).
- **Pager**: right aligned, `gap: 4`, wrapping. Arrows and page numbers are
  round pills (`borderRadius: 9999`, `borderWidth: 0`, transparent
  background): **32pt** square on desktop (`controlHSm`) and **44pt**
  (`TOUCH_TARGET`) on touch. Arrow glyphs are `«` `‹` `›` `»` (16pt/500,
  `tone-ink-secondary`, centred); page labels are 13pt (`text.sm`) /500
  `tone-ink-secondary`, with the current page 13pt/**600** `tone-ink` on
  `tone-bg-selected` (light `#09090b0f`, dark `#ffffff1a`). Hovering a
  non-current item uses `tone-bg-hover`, pressing `tone-bg-active`, focus
  uses Tone's double-ring `focusRing()` shadow, and individually disabled
  items drop to `opacity: 0.45`. Ellipsis slots are 28pt wide × control tall,
  showing 14pt `tone-ink-faint` `…` hidden from assistive tech
  (`accessibilityElementsHidden`). The page container adds `gap: 2`,
  `marginHorizontal: 2` and `paddingVertical: 2`.
- **Page-range algorithm (matches Tone)**: `siblingCount` defaults to 1;
  total slots are `siblings * 2 + 5`. When `pageCount` fits in the slots all
  pages are shown; otherwise the first and last pages always appear, with
  `siblings` neighbours around the current page. Example: 12 pages,
  `siblingCount=1` — page 1 → `1 2 3 4 5 … 12`; page 6 →
  `1 … 5 6 7 … 12`; page 12 → `1 … 8 9 10 11 12`; `siblingCount=0` on page 6
  of 100 → `1 … 6 … 100`.
- **State and events**: the controlled `page` is clamped to `1..pageCount`
  (`pageCount` is at least 1). Pressing First/Previous/Next/Last or a page
  does nothing when disabled or when it targets the current page; otherwise
  it calls `onPageChange(page)` with the clamped page. Previous is disabled
  on page 1, Next/Last on the last page, and First/Previous together on page
  1; First/Last are also disabled for a single page. When the parent updates
  `page`, the bar repaints immediately (all derived values are read in
  reactive expressions).
- **Variants**: `variant="compact"` (or `showPageNumbers={false}`) hides the
  page pills and shows a 13pt/500 `tone-ink-secondary` counter
  `"{page} / {pageCount}"` (same accessible name) before the arrows, e.g.
  `6 / 12`. `siblingCount` applies to the default variant; `0` keeps only
  the current page plus ellipses. `totalItems` and the per-page picker can
  show in either variant; the picker appears only when `pageSize`,
  `pageSizeOptions` and `onPageSizeChange` are all provided.
- **Differences from Tone**: arrows use text glyphs `« ‹ › »` instead of
  Lucide icons (the icon subset has no chevrons); the current page pill is
  solid `tone-bg-selected` rather than Tone's glass pill; the rolling-number
  animation, localized/pluralized copy (fixed English `rows`) and an
  editable page input are not implemented, and there is no roving arrow-key
  navigation across pager items (buttons are individually tabbable and
  Enter/Space come from the base `Button`); no First/Last shortcuts are
  built in.

## Usage

```tsx
import { signal } from "nsh";
import { TonePagination } from "nsh-tone";

const page = signal(1);
const size = signal(10);

<TonePagination
  testID="results"
  accessibilityLabel="Results pages"
  page={page()}
  pageCount={12}
  totalItems={238}
  pageSize={size()}
  pageSizeOptions={[10, 25, 50]}
  onPageChange={(next) => page.set(next)}
  onPageSizeChange={(next) => {
    size.set(next);
    page.set(1);
  }}
/>;

// Compact counter (no page numbers): 6 / 12 + four arrows
<TonePagination page={page()} pageCount={12} variant="compact" onPageChange={page.set} />;

// Current page and ellipses only
<TonePagination page={6} pageCount={100} siblingCount={0} onPageChange={(p) => console.log(p)} />;

// Whole bar disabled (60% opacity, nothing pressable)
<TonePagination page={4} pageCount={8} disabled onPageChange={(p) => console.log(p)} />;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `page` | `number` | — | Current page, from 1, clamped to `1..pageCount`. Controlled: update in `onPageChange`. |
| `pageCount` | `number` | — | Total pages (treated as at least 1). |
| `onPageChange` | `(page: number) => void` | — | A page, Previous/Next, First or Last was chosen; choosing the current page does not fire. |
| `pageSize` | `number` | — | Current page size; the picker shows when combined with `pageSizeOptions` and `onPageSizeChange`. |
| `pageSizeOptions` | `ReadonlyArray<number>` | — | Page-size choices (e.g. `[10, 25, 50]`). |
| `onPageSizeChange` | `(size: number) => void` | — | A new page size was chosen. |
| `totalItems` | `number` | — | Total rows, rendered as `"{totalItems} rows"` with testID `${testID}-total`. |
| `variant` | `"default" \| "compact"` | `"default"` | `default` is the numbered bar; `compact` shows only the counter and four arrows. |
| `showPageNumbers` | `boolean` | `true` | Whether the default variant renders page pills; `false` keeps the counter only. |
| `siblingCount` | `number` | `1` | Neighbour pages shown on each side of the current page (≥0). |
| `disabled` | `boolean` | `false` | Disables the whole bar at 60% opacity; ignores presses and selection. |
| `accessibilityLabel` | `string \| null` | `"Pagination"` | Accessible name of the navigation landmark. |
| `testID` | `string` | — | Root id; controls `${testID}-first` / `-previous` / `-next` / `-last` / `-page-${n}` / `-counter` / `-total` / `-size`, ellipses `${testID}-ellipsis-left` / `-ellipsis-right`. |
| `style` | `Live<ViewStyle>` | — | Extra style over `paginationLook().navStyle`. |
| `class` | `string` | — | Bar class. |

Exports: `TonePagination` (also default), `TonePaginationProps`,
`TonePaginationVariant`. Look: `paginationLook()` in `looks/pagination.ts`
returns `navStyle`, `infoStyle`, `infoTextStyle`, `pageSizeRowStyle`,
`pageSizeWrapStyle`, `pagerStyle`, `pagesStyle`, `counterStyle`,
`ellipsisStyle`, `ellipsisTextStyle`, `arrowLook()` and
`pageLook({ current })` (each with `style` / `hoverStyle` / `activeStyle` /
`focusVisibleStyle` / `disabledStyle`; page pills also have `labelStyle`,
arrows `glyphStyle`); all exported from `nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Current pill background | `tone-bg-selected` `#09090b0f` | `#ffffff1a` |
| Current page label | `tone-ink` `#09090bff`, 13pt/600 | `#fafafaff` |
| Other page labels | `tone-ink-secondary` `#323236ff`, 13pt/500, transparent | `#d4d4d8ff` |
| Arrow glyphs | `tone-ink-secondary` `#323236ff`, 16pt/500 | `#d4d4d8ff` |
| Ellipsis `…` | `tone-ink-faint` `#64646bff`, 14pt | `#94949bff` |
| Total rows / counter / `Rows` | `tone-ink-secondary` `#323236ff`, 13pt | `#d4d4d8ff` |
| Hover / pressed / focus | `tone-bg-hover` / `tone-bg-active` / `focusRing()` double ring | same tokens' dark values |
| Item disabled | `opacity: 0.45` | same |
| Bar disabled | `opacity: 0.6` | same |

Measured (900×700 desktop Linux, main bar `238 rows / Rows 10 / 1..5 … 12`):
the bar sits at `(20, 56)`, **860pt** wide and **36pt** tall; `238 rows` is at
`(20, 66)`, 58×15pt; the page-size picker at `(123, 58)` is **80pt** wide and
**32pt** tall; First at `(497, 58)` is 32×**32pt** with corners
`[9999,…]` and a transparent background; Previous at `(533, 58)`; page 1 at
`(571, 58)` width 32pt (corners `[9999,…]`, `#09090b0f` background,
`#09090b0ff`/600 label); the ellipsis slot is **28pt** wide and **32pt**
tall; Next at `(812, 58)` and Last at `(848, 58)`. The inactive page 2 is
transparent with a `#323236ff`/500 label; the `«` glyph is `#323236ff` and
`…` is `#64646bff`. After a dark toggle (`ToneThemeController` /
`setColorScheme`) the current label is `#fafafaff` on `#ffffff1a`, other
pages `#d4d4d8ff`, ellipsis `#94949bff` and `«` `#d4d4d8ff`; switching back
restores light.

## Accessibility & keyboard

- The root is a `role="navigation"` named `Pagination` by default
  (`accessibilityLabel` overrides; measured `role:navigation[Results pages]`).
  Pages are `button`s named `Page N` (e.g. `Page 1`); the current page has
  `current="page"` and others none. Arrow accessible names are
  `First page`, `Previous page`, `Next page` and `Last page`; at the bounds
  they report `enabled=false` and refuse presses (rejecting with
  `ERR_NSH_TEST_DISABLED`). Ellipses carry `accessibilityElementsHidden` and
  are not announced as actions; the compact counter is a labelled text (e.g.
  `6 / 12`). The per-page picker is named `Rows per page`.
- Keyboard/press: the base `Button` supplies roles, press handling and
  keyboard activation (Enter/Space), with Tone's double-ring focus; pressing
  the current page or anything on a disabled bar never calls `onPageChange`
  (disabled items also refuse presses). With `disabled`, all four arrows,
  pages and the per-page picker are disabled (the picker reports
  `enabled=false`) and the bar is at 60% opacity; boundary arrows disable
  automatically at 45% opacity.
- Pointer/touch: both desktop and touch activate through `onPress`; on touch
  buttons/pages/ellipses grow to **44pt** (`TOUCH_TARGET` axis) versus 32pt
  on desktop. The gallery phone-sized test covers Next, page 4 and compact
  Next.
- Reactivity and control: when parent signals change `page` or `pageSize`,
  the current highlight, counter, page range and picker value update
  immediately (measured: Next makes `page-2` current, pressing 4 makes
  `page-4` current, compact Next shows `7 / 12`; out-of-range `page=99`
  clamps to 5).

## Audit & verification

- Component tests: `tests/components/pagination.test.tsx` **4/4** (fixture
  `tests/components/entries/pagination.tsx`, light/dark 900×700 desktop
  Linux):
  1. Main bar rendering and geometry/tokens: `238 rows`, `Rows 10`, pages
     1..5 + right ellipsis + 12, current `current="page"`/`Page 1`/
     background/600 label, inactive page 2 at 500 `#323236ff`/transparent,
     First/Previous disabled with Next/Last enabled, 32×32 buttons, corners
     9999, `«` and `…` glyph colors, ellipsis 28×32, info group before the
     pager.
  2. Interaction and control: Next → page 2 (current switches, log
     `page:2`), clicking 4 → page 4, Last → page 12 (Next/Last disabled,
     Previous/First enabled, range `1 … 8..12`), pressing current 12 logs
     nothing extra, First → page 1 (Previous disabled and refuses presses),
     jumping to page 6 gives `1 … 5 6 7 … 12`, choosing size 25 reports
     `size:25` with state `page:6 size:25`.
  3. Compact counter and variants: `6 / 12` label and arrow paging
     (Next→7, Last→12, Previous→11, First→1), `showPageNumbers=false` hides
     pages but keeps `3 / 4`, `siblingCount=0` on page 6/100 gives
     `1 … 6 … 100`, out-of-range `page=99/5` clamps to 5, a disabled bar is
     at 60% opacity with all items and the picker disabled, presses refused
     and the log unchanged.
  4. Dark toggle: current/other pages, current background, ellipsis and `«`
     glyph tokens change, then restore on switching back.
- Gallery: `gallery/src/demos/pagination.tsx` lives in the **Navigation
  card** (after Disclosure, before Overlays & Menus): a preview card with
  the status line `demo-pagination-status` (`Page 1 of 12 · 10 rows/page`),
  a main bar (12 pages, 238 rows, sizes 10/25/50, changing size returns to
  page 1) and a compact example (`demo-pagination-compact` + status line);
  `gallery/App.test.tsx` **3/3** passes (touch Next → page 2, click 4 → page
  4, compact Next → `7 / 12`). Gallery headless height 6450→**6720**, web
  screenshot 1100×6200→**1100×6440** (footer checked visible).
- Screenshots: `docs/screenshots/pagination/{light,dark}.png` (760×300): the
  main bar showing `238 rows`, the `Rows` picker, the current page-6 pill,
  ellipses on both sides and the four arrows, then a divider and the compact
  `6 / 12` counter; both schemes reviewed by eye; and
  `docs/screenshots/gallery/{light,dark}.png` recaptured with the footer
  checked.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **195 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot.
  Full harness `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
