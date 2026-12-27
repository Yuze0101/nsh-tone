---
title: Page Transition
description: "TonePageTransition — Tone UI's router-agnostic spatial page transition container (bucket C: NavStack + sharedElement): `transitionKey` changes play a calm sibling/fade cross-fade or restrained 14pt forward/back travel (180ms enter on the out curve, 120ms exit on the exit curve; forward exits to −6pt, back to +10pt; RTL mirrors signs), `mode=\"enter\"` swaps at once while `mode=\"presence\"` exits first and then enters, `none`/instant cut with no animation, reduced motion fades 120ms with no travel, first render is settled; `resolveToneNavDirection` derives forward/back/sibling from pathnames; `viewTransitionName` maps to NSH `sharedElement`; View Transition helpers (`startToneViewTransition`, `useToneViewTransition`) keep Tone's API and apply updates synchronously."
order: 114
group: core
---

# Page Transition

`TonePageTransition` is Tone's spatial page transition container for router-agnostic route changes. Give it a `transitionKey` (pathname or view id) and a `kind`: a matching top-level section moving deeper enters with a restrained 14pt directional slide and settles over 180ms; moving shallower reverses it; peer routes and different sections cross-fade in place. It uses NSH `createAnimatedValue` timing channels (no `motion/react`), is RTL-aware, and offers `enter` and `presence` modes plus `none`/instant cuts.

Tone also exports navigation-direction and View Transition helpers (`resolveToneNavDirection`, `startToneViewTransition`, `useToneViewTransition`). NSH has no browser View Transitions API, so the helpers retain their signatures and apply updates synchronously (the same fallback Tone uses when `document.startViewTransition` is missing).

## Spatial direction

`splitToneNavSegments(pathname)` removes the query/hash, strips one leading locale prefix (`/zh-tw`, `/zh`, `/en`, `/ja`, `/ko`, `/fr`, `/de`, `/es`, `/pt`, `/ar`, case-insensitive, only when followed by `/` or the end — so `/arabic` and `/arg` are not stripped), splits on `/` and drops empty segments.

`resolveToneNavDirection(fromPath, toPath)`:

| Condition | Result |
|---|---|
| Either path has no segments (`/`, `/en`, `/en/`) | `"sibling"` |
| First segments differ (e.g. `/system` ↔ `/components/button`) | `"sibling"` |
| `to` has more segments within the same first segment | `"forward"` |
| `to` has fewer segments within the same first segment | `"back"` |
| Same depth | `"sibling"` |

Query/hash and locale prefixes do not affect depth (`/docs` → `/en/docs/a` is forward; `/en/components/a` → `/components/b` is sibling).

## Motion

| Kind | Enter travel (LTR; RTL mirrors) | Exit travel (LTR; RTL mirrors) | Enter / exit |
|---|---|---|---|
| `sibling` (default), `fade` | 0 | 0 | opacity only, 180ms out curve / 120ms exit curve |
| `forward` | +14pt → 0 | −6pt (`-round(14 × 0.45)`) | 180ms out curve / 120ms exit curve |
| `back` | −14pt → 0 | +10pt (`round(14 × 0.7)`) | 180ms out curve / 120ms exit curve |
| `none` | 0 (plain container) | 0 | 0ms cut |
| Reduced motion (any kind except `none`) | 0 | 0 | opacity only, 120ms out curve both ways |
| Instant motion (any kind) | 0 (plain container) | 0 | 0ms cut |

- **Curves**: enter uses Tone's out curve `cubic-bezier(0.23, 1, 0.32, 1)`; exit uses the exit curve `cubic-bezier(0.4, 0, 1, 1)`; reduced uses the out curve for both. Durations: `180ms` page enter (`--tone-dur-page-enter`), `120ms` page exit (`--tone-dur-page-exit`), `120ms` reduced fade.
- **Modes**:
  - `mode="enter"` (default): on a `transitionKey` change the previous content unmounts immediately and the new scene starts at `opacity 0` and `x = travel` and eases to `opacity 1`, `x 0` (the height adopts the new content immediately).
  - `mode="presence"`: the current scene exits first (`opacity → 0`, `x → exit` over 120ms), then unmounts, and only then does the new scene mount and enter (180ms) — `AnimatePresence mode="wait"`. Key changes during the exit update the pending scene, which mounts and enters once the exit settles.
- **First render** is settled (`initial={false}`): no entrance animation on mount; only key changes animate.
- **Reduced motion** comes from the ambient motion state (`ToneThemeScope motion="reduced"` or the OS preference): opacity-only 120ms fades both ways, no travel, in both `enter` and `presence` modes.
- **Instant** (`ToneThemeScope motion="instant"`) and `kind="none"` render a plain container: children update in place with no animation or remount (`0ms` cut).

## Scenes and layout

- **Animated branch**: an outer root `View` (`testID`, `minWidth: 0`) holds the mounted scene, a `View` with the user `class`/`style`, `sharedElement={viewTransitionName}` and `opacity`/`translate` bound to the scene's `AnimatedValue` channels. Scene ids increment on every new scene (`-scene-<id>`).
- **Plain branch** (`kind="none"` or instant): the root `View` itself carries `testID`, `class`/`style` and `sharedElement`, and renders `props.children` directly; no scene wrappers exist and content updates in place.
- **Content snapshot**: like `ToneTransitionPanel`, NSH has no React element retention, so `children` are captured per `transitionKey` change. Update `transitionKey` whenever the page changes; signals read inside page content stay reactive (verified across remounts and dark-scheme switches). Moving between animated and cut modes resets the scene to a fresh snapshot at rest.
- **`viewTransitionName` → `sharedElement`**: instead of CSS `view-transition-name`, the name is passed to NSH's native `sharedElement` prop on the page root so a `NavStack` push/pop can pair the page with a view carrying the same key.
- **Cleanup**: unmounting stops all channels; cut-mode switching invalidates in-flight exit callbacks.

## View Transition helpers

- **`startToneViewTransition(update, options?)`**: NSH has no `document.startViewTransition`. The helper invokes `update()` synchronously (as Tone's fallback path does when View Transitions are unsupported or the kind is `"none"`) and returns `null`. `options.kind` and `options.types` are accepted for API compatibility. Async updates are not awaited (Tone also uses `void update()`).
- **`useToneViewTransition()`**: returns `{ start, isSupported, reduced }` as reactive accessors:
  - `isSupported()` is always `false` on NSH;
  - `reduced()` reads the ambient motion state (`useToneMotion().state().reduced`);
  - `start(update, options?)` runs `update()` once and returns `null` (under reduced motion it still takes the early return path, matching Tone).

## API — TonePageTransition

| Prop | Type | Default | Description |
|---|---|---|---|
| `transitionKey` | `string \| number` | — | Active page/route identity; changing it drives the transition |
| `kind` | `"sibling" \| "forward" \| "back" \| "fade" \| "none"` | `"sibling"` | Spatial relationship and travel; `"none"` is a plain 0ms container |
| `mode` | `"enter" \| "presence"` | `"enter"` | Enter-only swap or exit-then-enter wait |
| `viewTransitionName` | `string` | — | Shared-element key mapped to NSH `sharedElement` on the page root |
| `className` / `class` | `string` | — | Extra classes on the animated page/scene root |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra style merged over the page/scene root (`minWidth: 0`) |
| `locale` | `string` | NSH `locale()` | NSH extension: locale tag for RTL mirroring |
| `testID` | `string` | — | NSH extension: root id; animated scenes add `-scene-<id>` |
| `children` | `JSX.Element \| JSX.Element[] \| null` | — | Page content for the active key (wrap bare strings in `<Text>`) |

Aliases: `PageTransition` (and default export), `TonePageTransitionKind` / `PageTransitionKind`, `TonePageTransitionMode` / `PageTransitionMode`, `TonePageTransitionProps` / `PageTransitionProps`, `ToneViewTransitionHandle` / `PageTransitionHandle`, `ToneViewTransitionOptions`, `ToneViewTransitionApi`.

## testID

| Suffix (prefixed by `testID`) | Element |
|---|---|
| (root `testID` itself) | Outer root in animated mode; the plain container itself in cut mode |
| `-scene-<id>` | Animated scene wrapper (ids start at 1 and increment per new scene) |

## Look exports and pure helpers

`packages/tone/src/looks/page-transition.ts`:

- **Constants**: `PAGE_TRANSITION_KINDS`, `PAGE_TRANSITION_TRAVEL` (14), `PAGE_TRANSITION_FORWARD_EXIT` (−6), `PAGE_TRANSITION_BACK_EXIT` (10), `PAGE_TRANSITION_ENTER_MS` (180), `PAGE_TRANSITION_EXIT_MS` (120), `PAGE_TRANSITION_REDUCED_MS` (120), `PAGE_TRANSITION_ENTER_EASING`, `PAGE_TRANSITION_EXIT_EASING`, `PAGE_TRANSITION_REDUCED_EASING`.
- **Pure helpers**: `splitToneNavSegments`, `resolveToneNavDirection`, `resolvePageTransitionKind`, `resolvePageTransitionMode`, `resolvePageTransitionDirection`, `resolvePageTransitionTravel`, `resolvePageTransitionExit`, `resolvePageTransitionMotion`.
- **Types**: `TonePageTransitionKind`, `TonePageTransitionMode`, `TonePageTransitionNavDirection`, `PageTransitionMotionState`, `PageTransitionMotionSpec`, `PageTransitionLookOptions`.
- `pageTransitionLook(options?)` returns `axis`, `state`, `kind`, `locale`, `dir`, `rtl`, `motion`, `travel`, `exit`, `cut`, `wrapperStyle` and `rootStyle`.
- **UI helpers** (`packages/tone/src/ui/page-transition.tsx`): `startToneViewTransition`, `useToneViewTransition`.

## Measurements

- `tests/components/page-transition.test.tsx` 2/2 passing: (1) constants, pathname splitting (locale/query/hash/empty segments), nav direction across sections/depths, kind/mode/direction resolvers, travel and exit offsets per kind/RTL/reduced/instant, full/reduced/instant/`none` motion specs and easing copies, `startToneViewTransition` sync update with null handle (sync and async callbacks); (2) initial settled pages at heights 100/110/90/84/76/80pt, live counter inside pages, A→B→C→A enter transitions with heights 70/90/100, kind cycles forward/back/fade, dark-scheme token updates across remount and kind changes, presence wait mode (sibling, forward, mode switch to enter and back), `none` container, reduced forward enter and reduced back presence, instant cut, and `useToneViewTransition` (`supported:false`, `reduced` per scope, `start` logs `null:1`). Also ran against the real browser target with actual animations (2/2).
- Captures: `docs/screenshots/page-transition/{light,dark}.png` 760×461 (web target; 696×411 content + 24pt margins, visually checked in both schemes). Gallery card "Page Transition 页面转场容器" added after Transition Panel: gallery heights headless footer 21778 → 21850 (height 21825 → 21897), web 20936 → 21008 (1100×21008 light/dark recaptured; card/bottom crops checked).
- look-guard 3/3, audit 456 files 0 MUST/SHOULD, full `node scripts/run-tests.ts` 19/19, strict gate PASS (125/222).

## Differences from Tone

- **motion/react → native timing channels**: Tone animates `motion.div` with `AnimatePresence mode="wait"` for presence. NSH has no virtual DOM; the container snapshots children per `transitionKey` into one scene (plus a pending snapshot in presence mode) and runs `AnimatedValue.timing` with the same durations and curves. In `enter` mode the previous scene unmounts at once; in `presence` mode it exits first and the pending scene enters after the exit promise settles.
- **No View Transitions API**: Tone's `startToneViewTransition` calls `document.startViewTransition` and sets `data-tone-nav-dir` on the root; NSH has no DOM, so the helper always takes the synchronous fallback (`update()` and `null`). `useToneViewTransition` reports `isSupported()` as false and exposes `reduced` as a reactive accessor rather than a boolean snapshot. Use `TonePageTransition` or NSH `NavStack` page transitions for animated navigation.
- **`viewTransitionName` → `sharedElement`**: NSH has no CSS `view-transition-name`; the prop is passed as NSH's native `sharedElement` key on the page root.
- **`kind="none"` / instant**: Tone renders a plain `div` without a `key`, so content updates in place. NSH renders the same plain branch; when switching back to an animated mode, the scene resets to a fresh snapshot at rest. Tone's `hasMounted` state (`initial={false}`) has no NSH equivalent needed: the first scene is created settled, and key changes are the only animated transitions.
- **Reduced motion source**: Tone's `useReducedMotion` reads the OS media query; NSH reads the ambient motion state (`ToneThemeScope motion` / global config / NSH `reduceMotion()`), so `reduced` also covers the scope override. Instant takes precedence and renders the plain cut branch.
- **Structure**: animated scenes render inside an outer root `View` (`testID`, `minWidth: 0`) with the user `class`/`style` and `sharedElement` on the scene wrapper; the plain branch puts them directly on the root.
- **NSH additions**: `locale`, `testID` (`-scene-<id>`), `class`, `style`, exported constants/helpers and `startToneViewTransition` / `useToneViewTransition` on the package entry.
