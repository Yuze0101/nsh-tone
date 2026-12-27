---
title: Presence
description: "TonePresence / ToneCollapse — Tone UI's unified enter/exit presence wrapper and zero-reflow collapse primitive (bucket C: NSH createMotion + AnimatedValue channels + Easing.bezier + layout animation): fade-scale (0.96/10pt in, 0.97/-6pt out), slide-up (14pt→0, -10pt out), slide-down (-14pt→0, 10pt out) and pop (0.9→1, 0.92 out) enter on the gentle 320/34/1 or tactile 500/30/0.8 spring and exit over 110ms on Tone's exit curve, unmounting after the exit settles; collapse delegates to ToneCollapse (0 ↔ natural height, 180ms enter / 120ms exit with matching opacity transition); reduced motion fades opacity over 120ms only, instant cuts at 0ms; closed regions refuse pointers and hide from assistive technology; triggerKey waits for exit then remounts and enters, showing again during exit reverses; initial show=true appears settled without an entrance."
order: 104
group: core
---

# Presence

`TonePresence` is Tone's **unified enter/exit wrapper**: it brings children in
on a spring or a 120ms opacity fade, takes them out with an exit tween, and
unmounts only once the exit settles; `variant="collapse"` delegates directly to
`ToneCollapse`. `ToneCollapse` is the **zero-reflow collapse primitive**: its
root clips and changes height between `0` and the content's natural height
while the inner content keeps its own height (no reflow); closed content is
hidden from assistive technology and refuses pointer input.

NSH has no declarative `AnimatePresence`, so this atom drives the lifecycle with
**NSH `createMotion` channels + `AnimatedValue.timing/spring` + `Easing.bezier`**
and the collapse with **NSH layout animation (`ViewRef.animateLayout`) + an
opacity style transition** (bucket C).

**TonePresence motion channels**: the wrapper View binds the `opacity`,
`translateY` and `scale` channels of `createMotion()`. Each variant defines an
enter start frame, a rest frame (`{ opacity: 1, translateY: 0, scale: 1 }`), an
exit target frame and a spring:

| variant | enter start | exit target | enter spring | exit |
|---|---|---|---|---|
| `fade-scale` (default) | `opacity 0, y 10, scale 0.96` | `opacity 0, y -6, scale 0.97` | gentle `320/34/1` | 110ms exit |
| `slide-up` | `opacity 0, y 14, scale 1` | `opacity 0, y -10, scale 1` | gentle `320/34/1` | 110ms exit |
| `slide-down` | `opacity 0, y -14, scale 1` | `opacity 0, y 10, scale 1` | gentle `320/34/1` | 110ms exit |
| `pop` | `opacity 0, y 0, scale 0.9` | `opacity 0, y 0, scale 0.92` | tactile `500/30/0.8` | 110ms exit |
| `collapse` | delegates to `ToneCollapse` | — | — | — |

- **Enter**: channels start at the enter frame, then spring to rest on exactly
  Tone's spring physics (gentle `{ stiffness: 320, damping: 34, mass: 1 }`,
  tactile `{ stiffness: 500, damping: 30, mass: 0.8 }`). **Exit**: channels
  `timing` to the exit frame over 110ms (`TONE_DURATIONS.micro`) on
  `cubic-bezier(0.4, 0, 1, 1)`.
- **Reduced motion** (`reduced`, including the system reduce-motion setting):
  no travel or scale — only `opacity` 0→1 in and 1→0 out, 120ms ease-out each.
  **Instant** (`instant`): jumps to the rest frame or unmounts immediately,
  0ms.
- **Lifecycle**: while `show` is `false` and no exit is running the wrapper View
  is not in the tree; `show` becoming `true` mounts it at the enter start frame
  and plays the entrance; `show` becoming `false` keeps it mounted through the
  exit and unmounts once settled. **A first render with `show=true`** appears
  settled and plays no entrance (AnimatePresence `initial={false}`).
- **Interruption and reversal**: hiding mid-enter starts the exit from the
  current channel values (no jump back to the start); showing again with the
  same key during an exit interrupts it and springs/fades back from the current
  values; a different `triggerKey` during an exit waits for the exit to settle,
  then mounts the new key and enters.
- **`triggerKey`**: while `show` stays `true` and the key changes, the old
  content exits first (`mode="wait"`); once settled the old subtree is removed
  and the new key mounts fresh and enters from the start frame (internal child
  state resets). An `undefined` key uses `"tone-presence"`.
- **`variant="collapse"`**: hands `show` to `ToneCollapse` (no motion channels);
  the wrapper root is the collapse root, nested in the same wrapper hierarchy.

**ToneCollapse**: the root clips (`overflow: hidden`) and owns height and
opacity:

| state | height | opacity | height animation | opacity transition |
|---|---|---|---|---|
| open (full motion) | natural height (`height` unset) | 1 | layout animation 180ms ease-out | 180ms ease-out |
| closed (full motion) | 0 | 0 | layout animation 120ms ease-exit | 120ms ease-exit |
| reduced motion | immediately 0 / natural height | 0 ↔ 1 | none (instant geometry) | 120ms ease-out |
| instant | immediately 0 / natural height | 0 / 1 | none | none |

- Under full motion the root calls `ViewRef.animateLayout({ type: "bezier",
  bezier: [0.23, 1, 0.32, 1], duration: 180 })` when opening or
  `[0.4, 0, 1, 1], duration: 120` when closing before the height changes; NSH
  moves the root's and inner subtree's frames natively while the inner content
  keeps its own height (`flexShrink: 0`) and never reflows.
- Closed roots set `pointerEvents: "none"`, `accessibilityElementsHidden` and
  `importantForAccessibility="no-hide-descendants"`; they turn off for pointers
  and screen readers as soon as `open` is `false`, while the visual collapse
  runs for the transition duration.
- `unmountOnExit` (default `false`): normally children stay in the tree when
  closed (clipped at height 0) and show directly when opened. When `true` the
  closed state renders no subtree; opening from closed mounts the subtree at the
  closed frame first and on the next frame (16ms) switches height/opacity to
  animate the entrance; closing unmounts the subtree once settled (unmount
  before `onTransitionDone(false)`).
- `onTransitionDone(open)`: called once per `open` change after the transition
  settles (enter 180ms, exit 120ms, reduced 120ms, instant synchronously). It is
  not called when `open` did not change (e.g. only toggling `unmountOnExit`).
- `innerStyle` / `innerClassName` / `innerClass` apply to the clipping inner
  container (put padding there rather than on the root so a closed root stays
  at height 0).

```tsx
import { signal } from "nsh";
import { ToneButton, ToneCollapse, TonePresence, Text, View } from "nsh";

function Notice() {
  const open = signal(true);
  const openDetails = signal(true);
  return (
    <View style={{ gap: 10 }}>
      <ToneButton size="sm" variant="secondary" label={open() ? "Hide" : "Show"} onPress={() => open.set(!open())} />
      <TonePresence show={open()} variant="fade-scale" triggerKey="notice">
        <Text>Animated presence surface</Text>
      </TonePresence>
      <ToneCollapse open={openDetails()} onTransitionDone={(v) => console.log("settled", v)}>
        <Text>Zero-reflow collapse body</Text>
      </ToneCollapse>
    </View>
  );
}
```

## API — TonePresence

`TonePresence` (alias `Presence`; props type `TonePresenceProps` /
`PresenceProps`; variant type `TonePresenceVariant` / `PresenceVariant`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `show` | `boolean` | — | Visibility; becoming `false` plays the exit before unmounting (required) |
| `variant` | `"fade-scale" \| "slide-up" \| "slide-down" \| "collapse" \| "pop"` | `"fade-scale"` | Enter/exit preset; `collapse` delegates to `ToneCollapse` |
| `triggerKey` | `string \| number` | `"tone-presence"` | Changing it waits for exit and remounts/enters the new key |
| `className` / `class` | `string` | — | Extra classes for the wrapper (or collapse root) |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra style merged over the wrapper root (NSH addition) |
| `testID` | `string` | — | Wrapper root (or collapse root) test id |
| `children` | `JSX.Element \| JSX.Element[]` | — | Content; wrap bare strings in `<Text>` |

## API — ToneCollapse

`ToneCollapse` (alias `Collapse`; props type `ToneCollapseProps` /
`CollapseProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Expanded or collapsed (required) |
| `innerClassName` / `innerClass` | `string` | — | Classes for the clipping inner container |
| `unmountOnExit` | `boolean` | `false` | Unmount children after the collapse settles; closed state renders no subtree |
| `onTransitionDone` | `(open: boolean) => void` | — | Called once after each `open` change settles |
| `className` / `class` | `string` | — | Extra root classes |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra style merged over the root (NSH addition; put padding in `innerStyle`) |
| `innerStyle` | `Live<ViewStyle \| undefined>` | — | Style for the clipping inner container (NSH addition) |
| `testID` | `string` | — | Root test id; inner container `${testID}-inner` |
| `children` | `JSX.Element \| JSX.Element[]` | — | Collapsed content; wrap bare strings in `<Text>` |

## testIDs

- `TonePresence` (non-collapse): `testID` is the wrapper View; it disappears
  after the exit fully unmounts.
- `TonePresence variant="collapse"`: `testID` is the collapse root, inner
  container `${testID}-inner`.
- `ToneCollapse`: `testID` is the root, inner container `${testID}-inner`.

## look exports and pure functions

`packages/tone/src/looks/presence.ts` also exports:

- Constants: `PRESENCE_COLLAPSE_ENTER_MS` (180), `PRESENCE_COLLAPSE_EXIT_MS`
  (120), `PRESENCE_REDUCED_MS` (120), `PRESENCE_EXIT_MS` (110),
  `PRESENCE_PAGE_TRAVEL` (14), `PRESENCE_ENTER_FRAME_MS` (16),
  `PRESENCE_GENTLE_SPRING` (`{ stiffness: 320, damping: 34, mass: 1 }`),
  `PRESENCE_TACTILE_SPRING` (`{ stiffness: 500, damping: 30, mass: 0.8 }`),
  `PRESENCE_EASE_OUT_CSS` (`cubic-bezier(0.23, 1, 0.32, 1)`),
  `PRESENCE_EASE_EXIT_CSS` (`cubic-bezier(0.4, 0, 1, 1)`).
- `resolvePresenceVariant(variant?)`: returns a known preset unchanged; any
  other value falls back to `"fade-scale"`.
- `resolvePresenceMotion(variant?, state?)`: with `{ reduced?, instant? }`
  returns `{ variant, reduced, instant, enterFrom, animate, exitTo, spring?,
  enterMs, exitMs }`; `collapse` yields fade-scale channels (the component takes
  its own branch for `collapse`); instant returns every channel at rest with
  `enterMs/exitMs: 0`; reduced returns opacity-only 120ms; full returns the
  channels, spring and 110ms exit in the table above.
- `presenceLook(options?)`: `{ axis, state, variant, motion, rootStyle,
  collapseRootStyle(visualOpen, interactive?), collapseInnerStyle }`;
  `collapseRootStyle` provides the clipped root (`overflow: "hidden"`, height
  0/natural, opacity 1/0, `pointerEvents`, and the opacity transition
  property/duration/curve, omitted for instant).

Types: `TonePresenceVariant`, `PresenceChannels`, `PresenceSpring`,
`PresenceMotion`, `PresenceLookOptions`.

## Behavior and accessibility

- Every colour comes from theme tokens (the fold itself has no surface or text
  colour of its own; it composes children; transparent roots and child content
  recolour when `setColorScheme` changes the scheme).
- A closed `ToneCollapse` is hidden from screen readers
  (`accessibilityElementsHidden` + `importantForAccessibility=
  "no-hide-descendants"`) and refuses pointers; an open one is exposed again.
- Motion respects the three `ToneThemeScope` / global `motion` tiers and the
  system `reduceMotion()`; reduced and instant are distinguished by
  `PRESENCE_REDUCED_MS` vs 0ms.
- A `triggerKey` change really unmounts and remounts the subtree; showing the
  same key again during its exit reverses from the current channel values
  without unmounting. NSH `children` are reactive bindings, so if the parent
  updates key and content in the same signal batch, the content bound during
  the exit may already show the new content; once the exit settles the old
  subtree unmounts and the new key enters from the start frame.
- `onTransitionDone` and unmount order: on collapse settle the subtree unmounts
  first (`unmountOnExit`) and then `onTransitionDone(false)` fires; on enter the
  callback fires once the entrance settles.
- `inert` / `aria-hidden` / HTML events (`onTransitionEnd`) do not apply: NSH
  has no DOM attributes; the components take no HTML rest, `ref` or `data-*`.

## Measurements

- Component tests `tests/components/presence.test.tsx` 4/4 (entry
  `tests/components/entries/presence.tsx`, 1120×900, `platform: "linux"`):
  - Pure functions/constants: variant fallback, every channel endpoint,
    gentle/tactile springs, 110/120/180ms and the 16ms frame, reduced 120ms
    opacity-only, instant rest values and 0ms.
  - `TonePresence`: initially hidden (no wrapper, no content, no mount log);
    open mounts and reaches opacity 1; `triggerKey` change logs old unmount
    before new mount (2 mounts, 1 unmount, text `alpha → beta`); fade-scale /
    slide-up / slide-down / pop each enter and exit; a Race hidden 40ms into its
    entrance still exits and unmounts; a Reverse shown 40ms into its exit stays
    mounted (no unmount, opacity back to 1).
  - `ToneCollapse`: closed initially at height 0 (not laid out, hidden from
    assistive technology, subtree mounted); open shows the root, opacity 1,
    content height >24, following sibling moves down >24; close clips the root
    to null again, hides it from screen readers, keeps the subtree mounted and
    restores the sibling; `unmountOnExit` has no subtree closed, mounts on open
    and unmounts on close (unmount log before `colu:false`) with exactly one
    mount; `TonePresence variant="collapse"` uses the collapse root and
    `-inner` (height >24) with its label exposed/hidden.
  - `ToneThemeScope motion="instant"`: presence and collapse switch directly
    and report `colinst:true/false`.
  - Reduced-motion app (`reducedMotion: true`): presence show/hide and collapse
    open/close and callbacks work; dark app and live scheme toggle recolour the
    child card tokens to `#171719ff`/`#262629ff` (from `#ffffffff`) while
    presence works.
- Screenshots: `gallery/src/shots/presence.tsx` 760×244 (web trim 712×191,
  content bottom 219, fixed height 244; light/dark inspected);
  `gallery/src/demos/presence.tsx` interactive demo (variant segmented control,
  Show/Hide, zero-reflow collapse and status line) added to `gallery/App.tsx` as
  a new card beside Morph Card (gallery height unchanged: headless 19880 / web
  19210; footer y headless 19833 / web 18974).
- Gates: look-guard 3/3; `node scripts/tone.mjs audit` 0 violations; strict
  gate PASS (115/222).

## Differences from Tone

- **Mechanism**: Tone uses `motion/react`'s `AnimatePresence mode="wait"` and
  `motion.div`, and a CSS `grid-template-rows: 0fr → 1fr` collapse; the NSH
  version drives `createMotion()` `opacity/translateY/scale` AnimatedValue
  channels with `AnimatedValue.timing/spring` and `Easing.bezier`, and animates
  the collapse with NSH layout animation (`animateLayout`) plus an opacity style
  transition. There is no CSS `transitionend` listener: settle is decided by
  timers and animation promises.
- **First-frame entrance**: a freshly mounted collapse subtree waits 16ms
  (`PRESENCE_ENTER_FRAME_MS`) instead of a double `requestAnimationFrame`; a
  first render with `open=true` shows expanded directly.
- **Entrance on first render**: `TonePresence` does not play an entrance when
  first rendered with `show=true` (matching AnimatePresence `initial={false}`);
  `instant` cuts at once.
- **Collapse unmount timing**: Tone unmounts on `transitionend` or its 220ms
  fallback timer; the NSH version unmounts on the exit duration (120ms, reduced
  120ms, instant 0ms), and `onTransitionDone` fires after that unmount. Toggling
  `unmountOnExit` without changing `open` does not call it.
- **Hidden semantics**: Tone uses `aria-hidden`, `inert` and
  `pointer-events-none`; the NSH version uses `accessibilityElementsHidden` +
  `importantForAccessibility="no-hide-descendants"` + `pointerEvents: "none"`
  (there is no DOM `inert` attribute).
- **DOM/React features**: no HTML rest spreading, `ref`, `onTransitionEnd`,
  `data-*`, or general HTML `className` forwarding; NSH additions are `class`,
  `style`, `innerClass`, `innerStyle`, `testID` (collapse inner `-inner`), and
  `unmountOnExit` rendering no subtree while closed.
- **Trigger key**: after the old content exits it is removed and the new key is
  mounted fresh and enters (mode wait); showing the same key during its exit
  reverses the exit; a different key during exit only records the pending key.
  NSH `children` are live bindings, so the exit may already show the new
  content (React can snapshot the old JSX subtree; NSH cannot).
- **Children**: bare strings must be wrapped in `<Text>` (not auto-wrapped),
  and strings must not contain HTML tags (TONE-014).
- **Scope**: the upstream file also exports `usePresence`, `useSlidingIndicator`,
  `ToneSceneReveal`, `ToneRevealItem`, `ToneAnimatedBar` and `ToneTextMorph`;
  per the registry row this atom implements and exports only `TonePresence`
  (including `collapse`) and `ToneCollapse`.
