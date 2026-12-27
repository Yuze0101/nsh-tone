---
title: Infinite Scroll
description: "ToneInfiniteScroll — Tone UI's end-of-feed sentinel (bucket B: List/Scroll onScroll + ToneButton + ToneSpinner): a 48pt-minimum centered status row with four states — loading (sm spinner + 13pt muted label, polite `role=\"status\"`), error (`role=\"alert\"` wrapper + secondary sm retry button with refresh glyph and error text), end (13pt muted label between two 1pt hairlines in a 260pt rail, polite status) and idle (ghost sm \"Load more\" button); automatic triggering is computed from `scrollOffset`/`viewportHeight` (wired from the surrounding `Scroll`'s `onScroll`) plus the sentinel's `onLayout` top (within the viewport bottom + threshold, default 180pt, checked on the next frame), with internal async tracking, in-flight dedup, error latching and manual retry, external `error` override, controlled `loading` and `disabled` pause; zh/en copy and light/dark tokens."
order: 97
group: core
---

# Infinite Scroll

`ToneInfiniteScroll` is Tone's viewport/container-aware infinite-scroll
sentinel, composed on NSH from **View/Text + ToneSpinner + ToneButton + the
surrounding `Scroll`'s `onScroll`** (bucket B). It renders a 48pt-minimum
centered status row with 16pt padding under a feed, showing by state:

- **Loading**: a `role="status"` + `accessibilityLiveRegion="polite"` row
  with a `sm` ToneSpinner (14pt ring, `progressbar` role, `busy: true`) and a
  13pt/400 muted label at an 8pt gap (default `"Loading…"` / `加载中…`).
- **Error**: a `role="alert"` wrapper (its accessible name is the error
  text) holding a secondary `sm` ToneButton with a `refresh-cw` icon and the
  error text as its label; a non-empty string error other than the internal
  `"__failed__"` token is shown as-is, any other truthy error uses
  `retryLabel` (default `"Failed · Tap to retry"` / `加载失败，点击重试`).
  Pressing it retries manually.
- **End** (`hasMore` false): a `role="status"` + polite rail, 100% wide up to
  260pt, centered, with two `flex: 1`, 1pt-tall `tone-border-subtle`
  hairlines around a non-shrinking 13pt/400 muted label (default
  `"No more items"` / `已经到底了`).
- **Idle** (`hasMore` true, idle): a ghost `sm` ToneButton (default
  `"Load more"` / `加载更多`) that manually triggers a load.

**Automatic triggering (NSH adaptation)**: NSH has neither
`IntersectionObserver` nor DOM nodes to hand the sentinel via
`scrollRootRef`; instead the surrounding `Scroll`'s `onScroll` wires the
content offset and viewport height into reactive `scrollOffset` /
`viewportHeight`, and the sentinel's own `onLayout` supplies its top offset
inside the scroll content (place it as the last child of that content). When
`sentinelTop - scrollOffset <= viewportHeight + threshold` (`threshold`
default 180pt, rounded, never negative) `onLoadMore` runs automatically. The
check is deferred with `requestAnimationFrame` to the next frame so the
`onLayout` and scroll metrics reflect rows appended by the previous page
before deciding, preventing duplicate loads from a stale offset. Without
`scrollOffset` the offset is `0`; without `viewportHeight` the viewport falls
back to `windowSize().height` (page-level scrolls), where a visible sentinel
triggers right away. `disabled` pauses automatic triggers; the manual Load
more and retry buttons still render but never call the loader while disabled
(matching Tone).

**Loading and error state**: an async loader is tracked internally unless a
controlled `loading` prop is given; only one in-flight load runs at a time.
A throw/rejection latches an internal error and stops automatic triggers (no
retry loop); a manual retry clears the latch and loads again; the latch is
also cleared when a controlled `error` becomes `false`/`null` or `hasMore`
turns `false`. An external `error` (`true` or a string) overrides the
internal error.

```tsx
import { signal, View } from "nsh";
import { Scroll } from "nsh";
import { ToneInfiniteScroll } from "nsh-tone";

function Feed() {
  const offsetY = signal(0);
  const viewportH = signal(240);
  return (
    <View style={{ height: 240 }}>
      <Scroll
        style={{ width: "100%", height: "100%" }}
        onScroll={(e) => {
          offsetY.set(e.offset.y);
          viewportH.set(e.size.height);
        }}
      >
        {/* rows ... */}
        <ToneInfiniteScroll
          hasMore={hasMore()}
          scrollOffset={offsetY()}
          viewportHeight={viewportH()}
          threshold={120}
          onLoadMore={loadNextPage}
        />
      </Scroll>
    </View>
  );
}
```

## API — ToneInfiniteScroll

`ToneInfiniteScroll` (default export; aliases `InfiniteScroll`,
`InfiniteScrollProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `hasMore` | `boolean` | required | Whether more pages can still be fetched |
| `onLoadMore` | `() => Promise<void> \| void` | required | Called when the sentinel enters the trigger threshold (or on manual retry / Load more) |
| `loading` | `boolean` | — | Controlled loading state (overrides internal promise tracking) |
| `error` | `boolean \| string \| null` | — | External error state/text (shows the inline retry control); `false`/`null` clears a latched internal error |
| `threshold` | `number` | `180` | Points before the bottom that pre-trigger (rounded, floored at 0; invalid → 180) |
| `scrollOffset` | `number` | `0` | Content scroll offset of the surrounding Scroll (`e.offset.y`; replaces Tone's `scrollRootRef`, NSH addition) |
| `viewportHeight` | `number` | window height | Viewport height of the surrounding Scroll (`e.size.height`; NSH addition) |
| `loadingLabel` | `string` | localized | Loading label override |
| `endLabel` | `string` | localized | End label override |
| `retryLabel` | `string` | localized | Default retry label override |
| `loadMoreLabel` | `string` | localized | Idle button label override |
| `disabled` | `boolean` | `false` | Pauses automatic triggers (and blocks manual loader calls) |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | Copy locale (`zh*` → Chinese) |
| `class` / `className` | `string` | — | Extra root classes |
| `accessibilityLabel` | `string \| null` | — | Reader label for the sentinel row (NSH addition) |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | Merged over the root status row (NSH addition) |
| `testID` | `string` | — | Root `testID`; suffixes below |

Test id suffixes: `-loading`, `-spinner`, `-loading-text`, `-error`,
`-retry`, `-end`, `-end-line-start`, `-end-text`, `-end-line-end`,
`-load-more`.

## Look exports (`looks/infinite-scroll.ts`)

- Types: `InfiniteScrollLabels { loadingLabel?, endLabel?, retryLabel?,
  loadMoreLabel? }`, `ResolvedInfiniteScrollCopy { loading, end, retry,
  loadMore }`, `InfiniteScrollLookOptions { style? }`.
- Pure helpers:
  - `resolveInfiniteScrollCopy(locale?, labels?)` — merges overrides with
    `??` (empty-string overrides kept); zh/en defaults `加载中…`/`Loading…`,
    `已经到底了`/`No more items`, `加载失败，点击重试`/`Failed · Tap to
    retry`, `加载更多`/`Load more`;
  - `resolveInfiniteScrollThreshold(threshold?)` — finite number →
    `max(0, round(threshold))`, otherwise 180;
  - `shouldTriggerInfiniteScroll(sentinelTop, scrollOffset, viewportHeight,
    threshold)` — when all are finite and `viewportHeight > 0`,
    `sentinelTop - scrollOffset <= viewportHeight + threshold`;
  - `formatInfiniteScrollError(reason)` — an `Error` with a non-empty
    message returns its raw `message`, otherwise `"__failed__"`;
  - `resolveInfiniteScrollDisplayError(error, retryLabel)` — `false`/`null`/
    `undefined` → `null`; a non-empty string other than `"__failed__"` → that
    string; any other truthy value → `retryLabel`;
  - `resolveInfiniteScrollState(loading, hasError, hasMore)` — `"loading"` >
    `"error"` > `"idle"`/`"end"`.
- `infiniteScrollLook(options)` returns: `rootStyle` (full width, minHeight
  48, centered row, 16pt horizontal/vertical padding, merged `style`),
  `loadingRowStyle` (centered row, 8pt gap), `loadingTextStyle` (13pt/400,
  line height `sm × leadingBody`, muted), `errorWrapStyle` (wrapping centered
  row, 8pt gap), `endRowStyle` (full width, maxWidth 260, centered row, 12pt
  gap), `endLineStyle` (`flex: 1`, 1pt tall, `tone-border-subtle` fill),
  `endTextStyle` (13pt/400, line height `sm × leadingBody`, muted,
  non-shrinking).

## Behavior and accessibility

- **State order**: loading beats error, error beats end/idle; `hasError` is
  the external `error` or the latched internal error.
- **Auto triggering**: any state or metric change schedules one
  frame-deferred check (at most one pending `requestAnimationFrame`, cancelled
  on cleanup). It does not trigger while `disabled`, `!hasMore`, loading or
  error-latched; without an error latch a trigger inside the threshold calls
  the loader, and after it finishes a still-in-threshold sentinel (e.g. the
  loader added nothing) triggers again — the same behavior as recreating
  Tone's observer.
- **Error latch and retry**: a throw stores `formatInfiniteScrollError`;
  manual retries (the retry button or Load more call `triggerLoad(true)`)
  clear the internal error before calling the loader; a controlled `error`
  of `false`/`null` or `hasMore` turning `false` clears the latch (the latch
  is read through `untracked` so writing an error is not immediately cleared
  by the clearing effect).
- **Controlled loading**: a given `loading` prop never touches internal
  loading state; while it is true every trigger (manual included) is
  blocked.
- **Accessibility**: loading is `role="status"` + polite with a ToneSpinner
  `progressbar` (`busy: true`); error is a `role="alert"` wrapper named by
  the display text with the same-named button inside; end is `role="status"`
  + polite named by its text; idle is a plain button. The root accepts
  `accessibilityLabel`.
- **Light/dark**: labels and hairlines read the muted and subtle tokens:
  labels `#505056ff` → `#b4b4baff`, hairlines `#09090b0e` → `#ffffff0f`,
  ghost button text `#323236ff` → `#d4d4d8ff`; spinner and retry button keep
  ToneSpinner/ToneButton tones.

## Measurements (900pt viewport, 360pt column, linux pointer platform)

- Initial (9 rows × 48pt, Scroll viewport 358×218 at x=17, y=37, default
  `threshold` 180, `scrollOffset=0`, `viewportHeight=218`): sentinel root
  358×60 at x=17, y=469 (minHeight 48; 28pt button + 32pt padding = 60;
  outside the viewport, `clipped: true`); no auto load; the Load more button
  is 91×28 at x=151, 13pt/500 `#323236ff`, role `button`, name `Load more`.
- Scrolling 100pt: `432 - 100 = 332 <= 218 + 180` triggers `start:1` and the
  loading state: root height 53 (21 + 32), spinner 14×14, label 58×21 at an
  8pt gap, 13pt/400 line height 21.06 `#505056ff`, `role="status"` named
  `Loading…` with a `progressbar` child (`busy: true`); after about 400ms
  there are 13 rows, `13 / 25`, log `start:1 · done:13`, back to Load more.
- Error latch: with the message failure configured, scrolling 220pt more
  starts `start:2`; the rejection logs `reject:Network down` and shows the
  error: `role="alert"` wrapper named `Network down`, retry button 132×28,
  role `button`, name `Network down`; waiting 350ms does not retrigger;
  pressing retry starts `start:3` (loading) and reaches 17 rows `done:17`.
- Manual load: pressing Load more starts `start:4` and reaches 21 rows
  `done:21`; a plain-string rejection logs `start:5 · reject:generic` and
  shows the default `Failed · Tap to retry`.
- End: setting 25 rows clears the error and shows the rail: label
  `No more items` 93×21, rail 260×21 with hairlines on both sides; scrolled
  to the bottom the rail is `clipped: false` and both hairlines have width
  > 0.
- Controlled `loading` toggled true shows `Loading…` with the spinner and
  fires no loader; toggling false restores Load more.
- External error: `error="Sync failed"` shows a same-named retry;
  `error={true}` shows the default `Failed · Tap to retry`; retrying runs the
  loader and (when the parent clears the external error) recovers.
- Disabled: while disabled neither scrolling to the bottom nor pressing Load
  more logs a new load; re-enabling schedules `start:2` on the next frame and
  loads to 17 rows.
- Zh/custom: the zh end rail has root 358×53 at x=393, y=17, rail 260×21 at
  x=442, y=33, hairlines 100×1 at x=442 / x=602 y=43, label `已经到底了`
  36×21 at x=554, y=33, 13/400 line height 21.06 `#505056ff`, `role="status"`
  named `已经到底了`; a custom `loadingLabel="Fetching more…"` loading row
  has spinner 14×14 at x=511, y=100 and label 101×21 at x=533, y=100, status
  named `Fetching more…`.
- Dark: labels `#b4b4baff`, hairlines `#ffffff0f`, ghost button text
  `#d4d4d8ff`; the root stays transparent.

## Differences from Tone

- **Trigger mechanism**: Tone observes the sentinel with
  `IntersectionObserver` (bottom `rootMargin` = threshold, optional
  `scrollRootRef` as root); NSH has neither IntersectionObserver nor DOM
  refs, so the surrounding `Scroll`'s `onScroll` provides `scrollOffset` /
  `viewportHeight` and the sentinel's `onLayout` top is checked on the next
  frame (`requestAnimationFrame`). `scrollRootRef` is therefore replaced by
  the two reactive numbers; the sentinel must be the last child of the scroll
  content; when unwired the offset is 0 and the viewport falls back to
  `windowSize().height` (page-level scrolls), and manual Load more always
  works.
- **Deferral and dedup**: Tone's observer sees the new layout naturally; NSH
  dedups checks per frame and waits one frame after rows are appended so the
  updated `onLayout` is used (no stale-offset duplicate load). A check queued
  before `hasError` changes re-reads the latest state when it runs.
- **Error text**: Tone renders an sr-only `span role="alert"` beside the
  visible button; NSH puts `role="alert"` and the text on the wrapper around
  the visible retry button (avoids invisible text sizing in NSH layout).
  String errors still display verbatim; the internal token and plain
  rejections still fall back to `retryLabel`.
- **Icon and components**: reuses the library's `ToneButton` (secondary or
  ghost `sm`) and `ToneSpinner` (`sm`); the retry glyph is the bundled
  `refresh-cw` instead of Lucide `RotateCw`, and the spinner honors
  `reduceMotion()`. ToneButton's sizes and focus ring are unchanged.
- **Props and exports**: keeps `hasMore`, `onLoadMore`, `loading`, `error`,
  `threshold`, `loadingLabel`, `endLabel`, `retryLabel`, `loadMoreLabel`,
  `disabled`, `locale`, `className` (`class` alias) and `style`; drops
  `scrollRootRef`, `forwardRef`/DOM refs and `HTMLAttributes` rest spread;
  NSH adds `scrollOffset`, `viewportHeight`, `accessibilityLabel` and
  `testID`, and emits no `data-slot`/`data-tone-infinite-scroll`/`data-state`
  attributes (`resolveInfiniteScrollState` gives the same state mapping).
- **Locale and threshold guards**: uses the library's `isChineseLocale` (any
  `zh` prefix rather than only `zh`/`zh-tw`), falling back to NSH `locale()`;
  a non-finite `threshold` falls back to 180 (Tone would produce a `NaN`
  `rootMargin`).
- **No extra motion**: like Tone, the NSH version animates nothing between
  states; switches are immediate and the spinner keeps rotating.
