---
title: Transition Panel
description: "ToneTransitionPanel — Tone UI's keyed view transition container (bucket C: sharedElement + presence): changing `activeKey` slides and cross-fades the incoming scene from 14pt (`--tone-page-travel`) on the gentle spring (320/34/1) while the outgoing scene slides to −offset × 0.65 and fades over 110ms on the exit curve; scenes pop out of layout as pointer-inert absolute overlays hidden from assistive technology; RTL locales mirror the travel; reduced motion fades both sides over 120ms, instant cuts with no animation, and the first render is settled; the root clips travel."
order: 113
group: core
---

# Transition Panel

`ToneTransitionPanel` is Tone's compositor-safe keyed view transition: give it an `activeKey` and the content for the current scene; changing the key animates the old scene out and the new one in along a direction-aware slide plus opacity cross-fade. It replaces `motion/react`'s `AnimatePresence` (`mode="popLayout"`, `initial={false}`) and `motion.div layout="position"` with NSH scene snapshots and native `createAnimatedValue` channels.

## Direction and offsets

- **Travel**: `14pt` (`--tone-page-travel` at `TONE_PAGE_TRAVEL_PX`), the same distance as Tone's `TONE_PAGE_TRAVEL`.
- **Forward / backward**: `direction >= 0` (default `1`) travels forward by `+14pt`; a negative `direction` uses `−14pt`. `0` counts as forward and `NaN` as backward, matching Tone's `direction >= 0` check.
- **RTL mirroring**: the locale's writing direction multiplies the offset by `-1`. RTL base prefixes: `ar`, `he`, `iw`, `fa`, `ur`, `ps`, `sd`, `ug`, `yi` (`resolveTransitionPanelDirection`). The locale comes from the NSH locale by default, or the component's `locale` prop (NSH extension).
- **Exit target**: `-offset × 0.65` — entering forward (+14pt) means the outgoing scene leaves toward −9.1pt.

## Motion

| State | Enter | Exit |
|---|---|---|
| Full | `opacity 0 → 1`, `x offset → 0` on the gentle spring (stiffness 320, damping 34, mass 1; 370ms settle) | `opacity → 0`, `x → -offset × 0.65` over 110ms on the exit curve `cubic-bezier(0.4, 0, 1, 1)` |
| Reduced | `opacity 0 → 1`, no travel, 120ms on the out curve `cubic-bezier(0.23, 1, 0.32, 1)` | `opacity → 0`, no travel, 120ms on the out curve |
| Instant | No animation: new scene appears at rest (`opacity 1`, `x 0`) and exits are removed immediately | 0ms |
| First render | Settled with no entrance (`initial={false}`): scene 1 is current at rest | — |

- The motion state comes from `useLookAxis().motion.state()`: the NSH reduce-motion preference narrows `"full"` to `"reduced"`, and `ToneThemeScope motion="reduced" | "instant"` overrides it for a subtree (see the gallery demo and tests).
- The entrance and exit run concurrently; each scene owns its own `opacity` and `translate` `AnimatedValue` channels, animated by `AnimatedValue.spring` / `.timing` on the UI thread (no JS frame loop).

## Scenes and layout

- **Root**: relative view with `overflow: "hidden"` and any user `style` merged last. It clips horizontal travel so slides never widen the layout or cause scrollbars.
- **Track**: full-width column (`width: "100%"`) holding the mounted scenes.
- **Scene lifecycle**: each mounted scene wraps the snapshot of `children` at the time its key became active. Scene ids start at `1` and increment on every key change.
  - The current/entering scene is in normal flow (`width: "100%"`); when a key changes, the incoming scene enters in flow so the panel height follows the incoming content.
  - The outgoing scene is popped out of layout: `position: "absolute"`, `top: 0`, `left: 0`, `right: 0`, `pointerEvents: "none"`; it stays overlaid while exiting, then unmounts once its exit animation resolves (immediately in instant mode or after 110ms/120ms in full/reduced).
  - Rapid key changes: every non-exiting scene becomes exiting and animates from its current values; exiting scenes already in flight keep their exit; stale callbacks do not mark or remove the wrong scene. A new scene with a previously used key gets a fresh scene id (no key collision in the mounted list).
- **Content snapshot**: NSH has no React element retention, so the panel captures `props.children` for each `activeKey`. Update `activeKey` whenever the content changes to trigger a transition. Signals read inside the content keep updating while the scene is mounted (verified: a counter inside a snapshotted scene stays live and updates after remounts).
- **Unmount cleanup**: removing the panel stops every scene's animations.

## Accessibility and locale

- Exiting scenes are hidden from assistive technology (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`) and ignore pointer input; the entering/current scene is exposed normally.
- `locale` (NSH extension) only selects the RTL direction lookup; default is the NSH locale (`nshLocale()`). Tone reads the runtime locale via `useToneLocale()`.
- `className` / `class` go on the root (both join with a space).

## API — ToneTransitionPanel

| Prop | Type | Default | Description |
|---|---|---|---|
| `activeKey` | `string \| number` | — | Identity of the active scene; changing it animates the old scene out and the new one in |
| `direction` | `number` | `1` | Forward (`>= 0`) or backward (`< 0`) travel; mirrored in RTL locales |
| `className` / `class` | `string` | — | Extra classes on the root |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra style merged over the relative clipped root |
| `locale` | `string` | NSH `locale()` | NSH extension: locale tag for the RTL direction lookup |
| `testID` | `string` | — | Root id; suffixes `-track` and `-scene-<id>` |
| `children` | `JSX.Element \| JSX.Element[] \| null` | — | Content of the active scene (wrap bare strings in `<Text>`) |

Aliases: `TransitionPanel` (and default export), `ToneTransitionPanelProps` / `TransitionPanelProps`.

## testID

| Suffix (prefixed by `testID`) | Element |
|---|---|
| `-track` | Full-width scene container |
| `-scene-<id>` | Each mounted scene wrapper (ids start at 1; entering/current and exiting scenes both present until exit settles) |

## Look exports and pure helpers

`packages/tone/src/looks/transition-panel.ts`:

- **Constants**: `TRANSITION_PANEL_RTL_PREFIXES`, `TRANSITION_PANEL_TRAVEL` (14), `TRANSITION_PANEL_EXIT_RATIO` (0.65), `TRANSITION_PANEL_EXIT_MS` (110), `TRANSITION_PANEL_REDUCED_MS` (120), `TRANSITION_PANEL_GENTLE_SPRING` (`{ stiffness: 320, damping: 34, mass: 1 }`), `TRANSITION_PANEL_OUT_EASING` (`[0.23, 1, 0.32, 1]`), `TRANSITION_PANEL_EXIT_EASING` (`[0.4, 0, 1, 1]`).
- **Pure helpers**: `resolveTransitionPanelDirection(locale?)`, `resolveTransitionPanelOffset(direction?, locale?)`, `resolveTransitionPanelExitOffset(direction?, locale?)`, `resolveTransitionPanelMotion(state?, direction?, locale?)`.
- **Types**: `TransitionPanelDirection` (`"ltr" \| "rtl"`), `TransitionPanelMotionState`, `TransitionPanelMotionSpec`, `TransitionPanelLookOptions`.
- `transitionPanelLook(options?)` returns `axis`, `state`, `direction`, `locale`, `dir`, `offset`, `exitOffset`, `motion`, `rtl`, `isReduced`, `isInstant`, `rootStyle`, `trackStyle`, and `sceneStyle(exiting)`.

## Measurements

- `tests/components/transition-panel.test.tsx` 2/2 passing: (1) constants, locale direction across tags/suffixes, forward/backward/zero/NaN offsets, RTL mirroring, exit offset ×0.65, full/reduced/instant motion specs and easing copies; (2) initial settled scene at height 120pt, A→B→C→A transitions (scene ids 2/3/4, heights 72/96/120, old scenes gone from the tree and text), live counter inside a snapshotted scene, backward direction, RTL locale, dark-scheme text tokens before and after remount, separate RTL panel (280×60), reduced scope (height 100→60) and instant scope (90→50). Also ran against the real browser target with actual animations (2/2).
- Captures: `docs/screenshots/transition-panel/{light,dark}.png` 760×394 (web target; 691×344 content + 24pt margins, visually checked in both schemes). Gallery card "Transition Panel 动效切换容器" added after QR Code: gallery heights headless footer 21457 → 21778 (height 21504 → 21825), web 20615 → 20936 (1100×20936 light/dark recaptured; bottom/card crops checked).
- look-guard 3/3, audit 452 files 0 MUST/SHOULD, full `node scripts/run-tests.ts` 19/19, strict gate PASS (124/222).

## Differences from Tone

- **AnimatePresence → scene snapshots**: Tone uses `motion/react` (`AnimatePresence mode="popLayout"`, `initial={false}`, `motion.div`). NSH has no virtual DOM or AnimatePresence, so the panel keeps a list of snapshotted scenes, each following the same lifecycle (`entering → current → exiting → unmount`) driven by `createAnimatedValue` spring/timing channels. Content is captured per `activeKey`; changing children without changing the key does not retrigger a transition (Tone behaves the same way for keyed presence; signals inside children stay reactive here).
- **No layout projection**: Tone's `layout={reduced ? false : "position"}` projects position changes with motion's layout engine and avoids animating CSS height. NSH has no CSS projection; the incoming scene sits in flow so the panel height snaps to the new content, while the outgoing scene is an absolute overlay. There is no spring resize of the panel height.
- **`overflow-x-clip` → `overflow: hidden`**: NSH style only supports a single `overflow: hidden | visible`; the root therefore clips vertically as well as horizontally during overlap (outgoing overlays taller than the incoming scene are cut at the panel bounds).
- **Instant exits**: Tone resolves the instant exit transition to a 0ms animation; NSH stops channels and removes old scenes synchronously on the key change, creating the new scene at rest.
- **Reduced exits**: Tone's reduced exit uses `TONE_REDUCED_TRANSITION` (120ms `easeOut`) for both sides; NSH uses the same 120ms out curve for the exit as well. Exiting scenes pop out of layout in reduced mode like Tone's popLayout.
- **Accessibility**: Tone leaves both scenes in the DOM (and accessibility tree) until the exit ends; NSH hides exiting scenes from assistive technology and disables their pointer events while they fade/slide out.
- **NSH additions**: `locale` prop (for RTL direction without a provider), `testID` (`-track`, `-scene-<id>`), and the exported constants/helpers above.
