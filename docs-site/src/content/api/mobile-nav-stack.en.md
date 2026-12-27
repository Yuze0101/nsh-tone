---
title: Mobile Nav Stack
description: "ToneMobileNavStack — Tone UI's mobile navigation stack on NSH createNavStack / NavStack / NavPage + looks/mobile-nav-stack.ts mobileNavStackLook: controlled stack entries (key/title/render), native push/pop, kept-alive pages, slide transitions, elevated foreground page, back keys/browser back/system swipe-back with onPop, tone-bg surfaces, contained mode and locale-aware accessibility label."
order: 57
group: core
---

# Mobile Nav Stack

`ToneMobileNavStack` is Tone's mobile navigation stack: the caller passes a
controlled stack of pages (bottom-to-top; the last is the foreground screen)
and Tone implements push/pop parallax and pointer edge-drag on the web with
`motion`. NSH ships a native navigation stack (`UINavigationController` on
iOS, predictive back on Android, a page stack with back keys and browser
back on desktops/web), so this component maps Tone's `stack` / `onPop` model
onto `nsh/base` `createNavStack` / `NavStack` / `NavPage`, letting NSH own
page state retention, push/pop transitions, back keys and the system swipe
back, while `mobileNavStackLook` in `looks/mobile-nav-stack.ts` supplies the
surfaces (only `tone-*` tokens, no colour literals, following
`setColorScheme` / `ToneThemeScope` live).

- **Stack model**: `stack: ToneMobileNavEntry[]` where each entry is
  `{ key, title?, render }`, bottom-to-top. `key` is unique within the stack
  (routes are reused by key, which keeps pages alive and preserves state).
  `render()` draws the whole screen content (including any header the app
  draws, matching Tone's `ToneMobileHeader` inside the entry); `title` feeds
  the iOS/Android system header and the page's accessibility label. An empty
  `stack` renders only the labelled empty root (no page mounted), matching
  Tone's null placeholder semantics.
- **Controlled sync**: the wrapper holds routes in a `createNavStack` state
  and syncs `stack` prop changes in an `effect`: when the key sequence
  changes it calls `nav.setRoutes`, reusing route objects by key so existing
  pages keep their state; prop-driven push / pop / jump only updates the
  view and does **not** call `onPop`. `render` and `title` stay current
  through an internal `entries` signal.
- **Push/pop and transitions**: `NavPage` uses `animation="slide"` so
  desktop/web also slide pages in and out (replacing Tone's `motion` push
  300ms / pop 220ms curves), and NSH honours the system reduced-motion
  setting. Only the top page is in the foreground; pages below stay alive in
  NSH but leave the screen and accessibility tree (measured on desktop:
  only the top page is shown). With `depth > 1` the foreground page gets
  `toneFinishes().elevation.shadowLg` (measured: two shadow layers); the
  root page has none.
- **Back and `onPop`**: desktop/web back keys (Escape, Alt+Left, mouse back
  button), browser back and `app.back()` all pop the top page natively and
  call `NavStack`'s `onChange`; the wrapper detects a route key change not
  caused by prop sync and calls `onPop()`, leaving the parent to update
  `stack`. Controlled `stack` prop changes (parent push/pop/jump to root)
  never call `onPop`. Without `onPop`, native back still pops the internal
  routes (a later controlled prop can resync), while system swipe back is
  off (matching Tone's `canSwipeBack` requiring `onPop`).
- **Swipe back (`edgeSwipeBack`)**: default `true`. When
  `edgeSwipeBack !== false` **and** depth > 1 **and** `onPop` is given,
  `NavPage` enables `popOnSwipe` (iOS swipe back / Android predictive back);
  `edgeSwipeBack={false}` disables only the gesture, while back keys and
  `app.back()` keep popping (measured: with `edgeSwipeBack=false`, `onPop`
  still fires). `edgeWidth` (default 28) and `popThreshold` (default 0.35)
  are kept for Tone API parity; NSH's native gesture owns its own edge zone
  and threshold, so these values are not forwarded.
- **Surfaces and layout (`contained`)**: `contained` defaults to `true`
  (matching Tone's source): the root is `width: "100%"`, `minWidth: 0`,
  `overflow: "hidden"`, `height: "100%"`, `backgroundColor: tone-bg`,
  `position: "relative"`; with `contained={false}` it becomes `flex: 1` +
  `minHeight: windowSize().height` (approximating Tone's `min-h-dvh`;
  measured: an 800pt window yields an 800pt root clipped by a 100pt parent).
  `NavStack` fills the rest (`flex: 1`, `width: "100%"`, `minHeight: 0`);
  `NavPage` and the page body are `flex: 1`, `minWidth: 0`, `minHeight: 0`,
  `backgroundColor: tone-bg`, and `entry.render()` gets the full page.
  Measured inside a 340×360 preview frame with a 1pt border: root and page
  are 338×358. Light `tone-bg` `#ffffffff`, dark `#0a0a0bff`.
- **Accessibility and locale**: the root View's `accessibilityLabel`
  defaults to `"Mobile navigation stack"`, or `"移动端导航栈"` when `locale`
  starts with `zh` (overridable by `accessibilityLabel`; reactive, measured
  toggling live); each page body's `accessibilityLabel` is the entry's
  `title` (measured `Explore` / `Route Detail`). `entry.title` also passes
  to `NavPage title` as the iOS/Android system header title. `class` /
  `className` merge onto the root, `style` merges last through look options;
  `testID` exposes root `${testID}` plus `${testID}-stack`,
  `${testID}-page-${key}` and `${testID}-body-${key}`.
- **Page headers**: Tone's `ToneMobileNavStack` draws no header; entries
  supply `ToneMobileHeader`. The NSH version keeps that split: on
  desktop/web `entry.render()` draws its own header (the gallery demo uses a
  52pt bar with a `‹` glyph back button labelled `Back`); on iOS/Android an
  app can use the system header title and omit its own header.
  `ToneMobileHeader` is a separate mobile component entry.
- **Differences from Tone**:
  - No custom `motion`/`AnimatePresence` parallax: no under-page parallax
    (-26%) or scrim and no pointer-driven foreground translation; push/pop
    comes from NSH `NavPage animation="slide"` (system transitions/gestures
    on mobile).
  - No pointer edge drag (Tone implements it on the web): edge-drag back is
    unavailable on desktop/web; use back keys, mouse back button, browser
    back and `app.back()`; iOS/Android use NSH native swipe/predictive back.
  - `edgeWidth` / `popThreshold` are API-shape parity only; no
    `triggerToneHaptic` feedback and no RTL-specific offsets (NSH layout
    direction handles those).
  - Back keys/browser back still pop internal routes without `onPop` (Tone's
    stack is purely externally controlled; this is native NSH behaviour).
  - Entry `key`s must be unique; duplicate keys are unsupported. `onPop`
    also reports gesture pops here through the native route change.

## Usage

```tsx
import { signal } from "nsh";
import { ToneMobileNavStack, type ToneMobileNavEntry } from "nsh-tone";

const depth = signal(1);
const stack = (): ToneMobileNavEntry[] => [
  {
    key: "root",
    title: "Explore",
    render: () => <ExploreScreen onOpen={() => depth.set(2)} />,
  },
  ...(depth() >= 2
    ? [{ key: "detail", title: "Route Detail", render: () => <DetailScreen /> }]
    : []),
];

<ToneMobileNavStack
  stack={stack()}
  onPop={() => depth.set(Math.max(1, depth() - 1))}
  edgeSwipeBack
  locale="zh"
/>;
```

## Props at a glance

| Prop | Type | Default | Description |
|---|---|---|---|
| `stack` | `ReadonlyArray<ToneMobileNavEntry>` | — | Pages bottom-to-top; last is foreground; unique keys |
| `onPop` | `() => void` | — | Called after a native back (back key, browser back, swipe) pops; parent syncs `stack` |
| `edgeSwipeBack` | `boolean` | `true` | Enables native swipe/predictive back (depth > 1 and `onPop` needed) |
| `edgeWidth` | `number` | `28` | Kept for Tone parity; native gesture owns the edge zone |
| `popThreshold` | `number` | `0.35` | Kept for Tone parity; native gesture owns the threshold |
| `contained` | `boolean` | `true` | `true` fills the container (`height: "100%"`); `false` `flex: 1` + window min height |
| `locale` | `string` | — | `zh*` makes the default root label Chinese |
| `class` / `className` / `style` / `testID` / `accessibilityLabel` | — | — | Root style, test and accessibility hooks |

`ToneMobileNavEntry`: `{ key: string; title?: string; render: () => JSX.Element }`.

## Verification record

- Component tests `tests/components/mobile-nav-stack.test.tsx` **2/2**,
  entries `entries/mobile-nav-stack.tsx` (840×900),
  `mobile-nav-stack-edge.tsx`, `mobile-nav-stack-nopop.tsx`,
  `mobile-nav-stack-variants.tsx`: inside a 340×360 preview frame root and
  pages are 338×358; light `#ffffffff` and dark `#0a0a0bff` root/page
  surfaces; root label `Mobile navigation stack` / after locale toggle
  `移动端导航栈`; page labels `Explore` / `Route Detail`; push detail (root
  hidden, detail shown, 2-layer `boxShadow`, log `push:detail · pops 0`),
  push checkout (detail hidden, 2-layer shadow, `push:checkout · pops 0`);
  programmatic `program:detail` and `program:root` sync routes without
  calling `onPop`; native `app.back()` pops and calls `onPop`
  (`pop:2->1 · pops 1`); external `ext:detail` / `ext:root` sync; locale and
  dark/light reactive toggle; `edgeSwipeBack=false` + `edgeWidth: 36` +
  `popThreshold: 0.5` still pops on `app.back()` and logs `pop`; without
  `onPop`, `app.back()` still pops to root; empty stack root 300×80 renders
  only the labelled container; Chinese root label; `contained={false}` root
  height equals the 800pt window and is clipped by a 100pt parent.
- Gallery `gallery/src/demos/mobile-nav-stack.tsx` lives in the final
  **Mobile Nav Stack 移动端导航栈 card** (after Prose): a 340×320 preview
  frame, Explore → Route Detail → Confirm pages with back buttons, and a
  status line `demo-mnav-status` `page · pops N`; `gallery/App.test.tsx`
  **3/3** (section scan; push Route Detail → Book → Confirm `¥68.00`; back
  buttons return to Route Detail / Explore with the status line in sync).
  The new card changes gallery height: headless 9380→**9890** (measured
  footer bottom 9863), web 1100×8860→**1100×9350** (measured footer bottom
  9328).
- Screenshots: `docs/screenshots/mobile-nav-stack/{light,dark}.png`
  (760×530) checked by eye for the Explore header, section label, two route
  rows, rounded preview frame and shadow in both schemes; and
  `docs/screenshots/gallery/{light,dark}.png` recaptured.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` full repo 227
  files **0 violations** (0 MUST · 0 SHOULD); full
  `node scripts/run-tests.ts` ALL PASS 17/17; strict gate 0 violations.
