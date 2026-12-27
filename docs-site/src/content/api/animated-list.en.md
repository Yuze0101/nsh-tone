---
title: Animated List
description: "ToneAnimatedList / ToneAnimatedItem — Tone UI's popLayout spring list and animated item (bucket C: LayoutAnimation + Presence) adapted to NSH: a data-driven list manages row lifecycles by key; new rows enter from opacity 0, +6pt and scale 0.98 on the gentle spring (320/34/1); removed rows pin as absolute overlays at their last measured top offset and exit over 110ms on the exit curve (opacity→0, y −4, scale 0.98) before unmounting while remaining rows glide into place through NSH `animateLayout` on the gentle spring; `stagger` uses a 40ms step capped at 160ms; reduced motion fades opacity only over 120ms with no layout animation, instant cuts at 0ms, and the first render is settled; static children keep the upstream composition."
order: 115
group: core
---

# Animated List

`ToneAnimatedList` and `ToneAnimatedItem` bring Tone's popLayout spring list to NSH. New rows rise in from 6pt below at 0.98 scale and fade in on the gentle spring (stiffness 320 / damping 34 / mass 1); removed rows pop out of layout pinned in place and exit over 110ms on Tone's exit curve (fade, rise 4pt, shrink to 0.98) before unmounting, while neighbouring rows glide to their new positions through NSH layout animation. The first render is settled (`initial={false}`); only later inserts, removals, reorders and updates animate.

Tone's React version relies on `AnimatePresence mode="popLayout"` and an array of keyed children. NSH has no virtual DOM or keyed child retention, so the component offers two modes:

- **Data-driven mode** (pass `items`, even an empty array): matches row identity by `keyOf` and implements entrance, exits, popLayout pinning, sibling gliding, stagger, reduced/instant motion and a settled first render completely.
- **Static children mode** (omit `items`): keeps the upstream `<ToneAnimatedList>{...<ToneAnimatedItem/>}</ToneAnimatedList>` composition; the first wave appears settled and later mounted `ToneAnimatedItem`s play their entrance. NSH cannot intercept an unmount requested by a parent, so there is no exit retention; use data-driven mode for exit animations.

```tsx
// Data-driven: the children callback receives item / index accessors (like NSH <Each>)
<ToneAnimatedList items={() => items()} keyOf={(item) => item.id} stagger style={{ gap: 6 }}>
  {(item) => (
    <ToneAnimatedItem style={{ height: 38 }}>
      <Text>{item().label}</Text>
    </ToneAnimatedItem>
  )}
</ToneAnimatedList>

// Static children: first wave settled, later mounts enter
<ToneAnimatedList style={{ gap: 6 }}>
  <Each of={items()} key={(item) => item.id}>
    {(item) => <ToneAnimatedItem staggerIndex={0}>{item().label}</ToneAnimatedItem>}
  </Each>
</ToneAnimatedList>
```

## Motion

| Phase | Full motion | Reduced motion (`motion="reduced"` or OS preference) | Instant (`motion="instant"`) |
|---|---|---|---|
| Enter | opacity 0→1, translateY +6→0, scale 0.98→1 on the gentle spring 320/34/1 | opacity 0→1 over 120ms on the out curve; y/scale stay 0/1 | rest values at once (0ms) |
| Exit | opacity→0, translateY→−4, scale→0.98 over 110ms on the exit curve | opacity→0 over 120ms on the out curve; no travel/scale | unmounted at once (0ms) |
| Siblings | NSH `animateLayout` update phase on the gentle spring 320/34/1 | no layout animation; positions update at once | no layout animation; positions update at once |
| Stagger | with `stagger` on, new rows delay `min(index × 40ms, 160ms)` | 0ms | 0ms |
| First render | at rest (`initial={false}`) | at rest | at rest |

- **Curves**: the out curve `cubic-bezier(0.23, 1, 0.32, 1)` drives reduced fades; the exit curve `cubic-bezier(0.4, 0, 1, 1)` drives full-motion exits. Constants: `ANIMATED_LIST_EXIT_MS` (110), `ANIMATED_LIST_REDUCED_MS` (120), `ANIMATED_LIST_STAGGER_BASE_MS` (40), `ANIMATED_LIST_STAGGER_TIGHT_MS` (25), `ANIMATED_LIST_STAGGER_MAX_MS` (160).
- **Stagger**: matching Tone's `toneStaggerDelay`, `resolveAnimatedListStaggerMs(index, stepMs = 40, maxMs = 160)` returns `min(index × step, max)` in milliseconds; index ≤ 0 or non-positive/non-finite step/limit give 0 (Tone's 25ms tight constant is exported too). Tone passes `staggerIndex` explicitly on each `ToneAnimatedItem`; the data-driven list uses its `stagger` switch to derive the delay from the row's list index (including rows inserted as a batch). Standalone `ToneAnimatedItem` still accepts `staggerIndex`.
- **Reduced and instant** come from the ambient motion state (`ToneThemeScope motion` / global config / NSH `reduceMotion()`); instant wins and removals drop synchronously.

## popLayout lifecycle (data-driven)

- **Reconciliation**: on each `items` change, the list computes match keys and labels by `keyOf` (default: primitive value or object identity, as NSH `<Each>`). Kept rows update their `itemSignal` / `indexSignal` (the same row identity is not recreated, so inner signals stay live), new keys create entering rows, and vanished keys create exiting rows. Duplicate keys are disambiguated by occurrence order.
- **popLayout**: an exiting row is cloned with `exiting: true`; its last measured `onLayout` vertical offset becomes `position: absolute; top` (stretched left/right), `pointerEvents: "none"`, and it leaves the accessibility tree (`accessibilityElementsHidden` + `importantForAccessibility="no-hide-descendants"`). It is removed from the row list after its exit animation `Promise.all` settles. It already occupies no layout, so siblings close the gap in the same update.
- **Sibling glide**: in full motion, before writing row state the component calls `animateLayout({ type: "spring", stiffness: 320, damping: 34, mass: 1 })` on the list root `ViewRef`. Only the NSH layout-animation update phase runs (inserts/removals themselves do not take part), so kept rows and the list root glide to their new frames on the gentle spring; reorders glide too. Reduced, instant and the first pass run no layout animation.
- **Stagger and cancellation**: entrance delays use `setTimeout` (`AnimatedValue.spring` takes no delay); if a row is removed, cut or unmounted while waiting, its timer is cancelled and its channels are interrupted so it cannot resurrect.
- **Content building**: row content is not prebuilt in an effect. It is built lazily in the row's render binding by invoking the `children` accessor callback or `renderItem`, so text and theme-token bindings inside callbacks stay reactive (verified across dark-scheme switches and data updates). `renderItem` rebuilds content when the item or index changes; the `children` accessor mode does not rebuild and is driven by the inner signals.
- **Cleanup**: unmounting clears all stagger timers and stops every row's opacity / translateY / scale channels; exit completion checks the alive flag and never writes state after unmount.

## Static children mode

- Omitting `items` selects static mode (NSH then passes dynamic children such as `<Each>` as function slots; the list renders them as-is inside its relative root). The list records the first wave in context: `ToneAnimatedItem`s created on the first render read the first-wave flag and appear settled; after the first effect flips it to false, later dynamically mounted `ToneAnimatedItem`s play their entrance on the gentle spring (or reduced fade), honouring their own `staggerIndex`.
- In static mode `ToneAnimatedItem` carries the user `className`/`class`, `style`, `testID`, `layoutId` (mapped to NSH `sharedElement`) and binds the animation channels. When a parent removes a row it unmounts at once, with no exit animation.
- Inside a data-driven list, `ToneAnimatedItem` detects the managed context and renders only its plain styled wrapper (still mapping `layoutId` → `sharedElement`); the list row wrapper owns all row animation, avoiding double opacity/scale/travel.

## API — ToneAnimatedList

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Live<ReadonlyArray<T> \| undefined>` | — | Row data (reactive). Present (including an empty array) selects data-driven mode; omit for static children mode |
| `keyOf` | `(item: T, index: number) => string \| number` | primitive / object identity | Row match key; also the row testID label |
| `children` | `JSX.Element \| JSX.Element[] \| ((item: Accessor<T>, index: Accessor<number>) => JSX.Element)` | — | Data mode: row render callback receiving item/index accessors. Static mode: direct children |
| `renderItem` | `(item: T, index: number) => JSX.Element` | — | Data mode convenience renderer (called per row; rebuilt when the item or index changes); takes precedence over a callback `children` |
| `stagger` | `Live<boolean \| undefined>` | `false` | Bounded stagger on entering rows by list index (40ms step, 160ms cap) |
| `className` / `class` | `string` | — | Extra classes on the list root |
| `style` | `Live<ViewStyle \| undefined>` | — | Style merged over the list root (`position: relative`); put row spacing (`gap`) here |
| `testID` | `string` | — | Root id; data row wrappers are `${testID}-item-${key}` |

## API — ToneAnimatedItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | — | Row content |
| `className` / `class` | `string` | — | Extra classes on the wrapper |
| `style` | `Live<ViewStyle \| undefined>` | — | Style merged over the wrapper (animation channels bind above it) |
| `layoutId` | `string` | — | Shared layout identity; mapped to NSH `sharedElement` |
| `staggerIndex` | `number` | — | Bounded entrance stagger index (honoured standalone/in static items; inside a data list the list's `stagger` controls it) |
| `testID` | `string` | — | Wrapper id |

Aliases: `AnimatedList`, `AnimatedItem` (`ToneAnimatedList` is also the default export); types `AnimatedListProps<T>` / `ToneAnimatedListProps<T>`, `AnimatedItemProps` / `ToneAnimatedItemProps`, `ToneAnimatedListRow<T>`, `ToneAnimatedListKeyOf<T>`.

## testID

| Location | Value |
|---|---|
| List root | `testID` |
| Data row wrapper (carries opacity/translate/scale and exit positioning) | `${testID}-item-${key}` (`key` is `keyOf`'s value or the primitive/index label) |
| User row content | The `ToneAnimatedItem` / `View` testID you pass inside the callback |

## Look exports and pure helpers

`packages/tone/src/looks/animated-list.ts`:

- **Constants**: `ANIMATED_LIST_STAGGER_TIGHT_MS` (25), `ANIMATED_LIST_STAGGER_BASE_MS` (40), `ANIMATED_LIST_STAGGER_MAX_MS` (160), `ANIMATED_LIST_EXIT_MS` (110), `ANIMATED_LIST_REDUCED_MS` (120), `ANIMATED_LIST_GENTLE_SPRING` (`{ stiffness: 320, damping: 34, mass: 1 }`), `ANIMATED_LIST_OUT_EASING` (`[0.23, 1, 0.32, 1]`), `ANIMATED_LIST_EXIT_EASING` (`[0.4, 0, 1, 1]`).
- **Pure helpers**: `resolveAnimatedListStaggerMs`, `resolveAnimatedListMotion`, `resolveAnimatedListItemKey`, `resolveAnimatedListItemLabel`.
- **Types**: `ToneAnimatedListKeyOf`, `AnimatedListItemChannels`, `AnimatedListMotionState`, `AnimatedListMotionSpec`, `AnimatedListLookOptions`.
- `animatedListLook(options?)` returns `axis`, `state`, `motion(staggerIndex?)`, `layoutEnabled()`, `rootStyle` and `rowStyle(exiting, top)`.

## Measurements

- `tests/components/animated-list.test.tsx` 2/2 passing: (1) constants, stagger helper (base/tight/custom step/cap/invalid inputs), full/reduced/instant motion specs (endpoints, spring, durations, easing copies, delays) and key/label resolution (`keyOf` type disambiguation, primitives, object identity, null); (2) render test: two initial rows settled (44pt rows, 6pt gap), insert at top with siblings gliding to the p4/glass/beta offsets, live counter signals across rows, item update (`alpha-v2.tsx` and meta) preserving row identity, row-internal × removal unmounting the exiting row while siblings close the gap, reorder, external remove, dark-scheme toggling updating text tokens in existing and newly inserted rows, batch insertion staggering order and positions, reduced scope fade in/out, instant scope immediate removal/insertion, static children first wave settled / later mount / immediate removal, standalone `ToneAnimatedItem` mount/unmount. Also passed against the real browser target with actual animations (2/2).
- Captures: `docs/screenshots/animated-list/{light,dark}.png` 760×509 (web target; 676×458 content + 24pt margins, visually checked in both schemes). Gallery card **Animated List 动效列表** added and light/dark 1100×21379 recaptured (`App.test.tsx` new demo test passes: insert/trim/row remove/reset/reduced/instant/stagger toggle).
- look-guard 3/3, audit 460 files 0 MUST/SHOULD, full `node scripts/run-tests.ts` 19/19, strict gate PASS (126/222).

## Differences from Tone

- **React keyed children / AnimatePresence → data-driven reconciliation**: Tone hands a mapped array of `ToneAnimatedItem`s to `AnimatePresence mode="popLayout"` and React retains the exiting subtree. NSH component bodies do not rerun with parent renders and cannot retain removed JSX, so the list accepts `items`, `keyOf` and a row callback, diffs rows by key itself and holds exiting rows until their exit animation finishes. Static children mode serves static or enter-only lists but removals do not play an exit.
- **motion/react layout → createAnimatedValue + NSH animateLayout**: Tone uses `motion.div layout="position"` projection to glide siblings; NSH drives each row's entrance/exit through three `AnimatedValue` channels (opacity / translateY / scale) and glides kept rows and the list root with the spring update phase of `ViewRef.animateLayout`. Exiting rows leave layout as `position: absolute; top: last measured y` and do not take part in NSH layout animation, as Tone's popLayout also removes them from layout.
- **Accessibility**: Tone's motion.div stays in the accessibility tree while exiting; the NSH adaptation marks exiting rows `pointerEvents: "none"` and hides them from assistive technology (consistent with `ToneTransitionPanel`'s exiting scenes) so screen readers do not announce a fading row twice; rows unmount once the exit settles.
- **Stagger interface**: upstream controls it with `staggerIndex` on each `ToneAnimatedItem`. A data-driven list has no per-item JSX prop access, so list-level `stagger` derives the delay from the index; `staggerIndex` remains on standalone/static `ToneAnimatedItem`. The formula and constants (40ms step, 160ms cap, 25ms tight) match.
- **`layoutId` → `sharedElement`**: NSH has no Motion `layoutId` shared-layout projection; the prop maps to NSH's native `sharedElement` key for platforms that pair shared elements. `ToneAnimatedList` owns in-list position gliding.
- **Reduced/instant source**: Tone's `useMotionMode` reads the app mode; NSH reads the ambient motion state (`ToneThemeScope motion` / global config / `reduceMotion()`). Reduced disables layout and travel animations, keeping a 120ms opacity fade only; instant inserts/removes synchronously.
- **NSH additions**: `items`, `keyOf`, `renderItem`, `stagger`, the `children` accessor callback, `class`, `style`, `testID`, exported constants and pure helpers; `ToneAnimatedItem` adds `style` / `testID`. First-render settling matches upstream `AnimatePresence initial={false}`; exiting rows in a data list are owned by the list.
