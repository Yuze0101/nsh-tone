---
title: Slide to Confirm
description: "ToneSlideToConfirm — Tone UI's tactile slide-to-confirm control on NSH Views (`View` + `PanResponder` + `AnimatedValue`): a pill track (`radii.pill` corners, 1pt `tone-border`, `subtle` fill, clipped, `role=\"adjustable\"`, max 340pt wide) with a centred 13/14/15pt 500 muted prompt, an `accent-soft` fill that trails the thumb, and a circular surface thumb (`tone-border-strong` edge, `shadowSm` → `shadowMd` and 1.04 scale while dragging, accent edge + accent glyph when armed or confirmed) in `md` 44/36/4, `lg` 52/44/4 and `xl` / `hero` 64/54/5 sizes; dragging follows the pointer with 4pt rubber-band resistance, arms at 82% and confirms on release at ≥ 82% or a flick ≥ 55% at > 650pt/s; `onConfirm` pending springs the thumb to the end on the snappy spring (520/38/0.9) with `pendingLabel` (确认中… / Confirming…) and value 100, success swaps the glyph to 18pt `check` with `successLabel` (已确认 / Confirmed) and resets after 1.5s on the gentle spring (320/34/1), a rejected promise springs home on the fluid spring (420/34/0.85); keyboard Enter / Space / End confirms, forward arrow steps `max(12, 25% travel)` (confirming past 82%), backward arrow / Home resets; `adjustable` announces `value N%` and increment / decrement actions; RTL mirrors travel."
order: 152
group: core
---

# Slide to Confirm

`ToneSlideToConfirm` is Tone's **tactile slide-to-confirm control** (catalog "Slide to Confirm" 滑动确认, export `ToneSlideToConfirm`, registry item `glass`, source module `glass.tsx`). Tone implements a `<div role="slider">` track with DOM pointer capture, a requestAnimationFrame spring integrator and `aria-valuenow` updates; the demo wraps it in a deploy confirmation (`Slide to confirm deploy` → `Deploying…` → `Live in production`, an 800ms promise). On NSH, `looks/slide-to-confirm.ts` holds the size presets, geometry (max travel, rubber band), confirm thresholds, keyboard step, label drift / opacity, copy, direction and styles; `ui/slide-to-confirm.tsx` composes a `View` with `PanResponder`, `AnimatedValue` pan / spring channels, `ToneIcon` and `signal` (bucket A: View). No new icons are needed (`chevron-right` and `check` are already in the subset; it stays 63).

`looks/slide-to-confirm.ts` exports the types, constants, pure helpers and `slideToConfirmLook`; `ui/slide-to-confirm.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Track root (`testID`) | `role="adjustable"`, focusable unless disabled; `position: relative`, row centred, `width: 100%` up to `maxWidth: 340`, `alignSelf: center`, height per size (`md` 44, `lg` 52, `xl` / `hero` 64), `radii.pill` 9999 continuous corners, 1pt `tone-border` edge (`#e8e8ebff` light / `#262629ff` dark; armed → `tone-border-strong` `#d4d4d8ff`), `subtle` fill (`#fafafaff` light / `#121213` dark), `overflow: hidden`, `userSelect: "none"`, `border-color` transition 160ms `out`; disabled dims to 0.45; extra `style` merged last |
| Fill layer (`-fill`) | When `fill` (default true): absolute vertical inset, `left: 0`, `width: 100%`, pill corners, `tone-accent-soft` fill (`#f4f4f5` light / `rgba(250,250,250,0.1)` dark), `pointerEvents: "none"`, hidden from accessibility; translated `x + thumb + pad×2 − width` (LTR) so its trailing edge follows the thumb, mirrored in RTL |
| Prompt label (`-label`) | Centred in a full-width relative row above the fill, size 13 / 14 / 15pt by size, 500 medium, `tone-text-muted`; while dragging in idle it fades to a floor of 0.18 (`1 − progress × 1.05`) and drifts up to 6pt toward the drag (mirrored in RTL); pending / success stay fully opaque. Text = `pendingLabel` (pending) → `successLabel` (success) → `children` ?? `label` |
| Thumb (`-thumb`) | Absolute at the start inset (`pad`: 4 or 5pt), vertically centred, `thumb` diameter (36 / 44 / 54pt), surface fill (`#ffffffff` / `#171719`), 1pt `tone-border-strong` edge (`#d4d4d8ff` / `#3f3f44ff`), `shadowSm` → `shadowMd` while dragging, ink glyph; armed or success → `tone-accent` edge and glyph; drag scale 1.04 under non-reduced motion; translate binds the animated thumb offset; `border-color, box-shadow` transition 160ms; hidden from accessibility; extra `thumbStyle` merged last |
| Thumb glyph (`-thumb-glyph`) | 16pt `chevron-right` (`strokeWidth 1.5` absolute), mirrored `scaleX(-1)` in RTL; on success swapped to 18pt `check` in `tone-accent` |
| Accessibility | `role="adjustable"`, `accessibilityLabel` = explicit `ariaLabel` → string `label` → string `children` → 滑动确认 / Slide to confirm; `accessibilityValue { min: 0, max: 100, now, text: "N%" }` (N = progress while idle, 100 pending / success); `accessibilityState.disabled`; while idle and enabled, `accessibilityActions` increment / decrement (increment steps and confirms past 82%, decrement resets); focus ring (`boxShadow: focusRing()`) |

## Logic and behaviour

- **Constants**: `SLIDE_TO_CONFIRM_SIZES` (`md` {trackH 44, thumb 36, pad 4, text 13}, `lg` {52, 44, 4, 14}, `xl` / `hero` {64, 54, 5, 15}), `SLIDE_TO_CONFIRM_DEFAULT_SIZE = "md"`, `SLIDE_TO_CONFIRM_MAX_WIDTH = 340`, `SLIDE_TO_CONFIRM_OVERSHOOT_MAX = 4`, `SLIDE_TO_CONFIRM_OVERSHOOT_FACTOR = 0.14`, `SLIDE_TO_CONFIRM_ARM_PROGRESS = 0.82`, `SLIDE_TO_CONFIRM_FLICK_PROGRESS = 0.55`, `SLIDE_TO_CONFIRM_FLICK_VELOCITY = 650`, `SLIDE_TO_CONFIRM_KEY_STEP_MIN = 12`, `SLIDE_TO_CONFIRM_KEY_STEP_RATIO = 0.25`, `SLIDE_TO_CONFIRM_RESET_MS = 1500`, `SLIDE_TO_CONFIRM_DRAG_SCALE = 1.04`, `SLIDE_TO_CONFIRM_LABEL_DRIFT = 6`, `SLIDE_TO_CONFIRM_LABEL_OPACITY_FLOOR = 0.18`, `SLIDE_TO_CONFIRM_LABEL_FADE = 1.05`, `SLIDE_TO_CONFIRM_TRANSITION_MS = 160`, `SLIDE_TO_CONFIRM_SNAPPY_SPRING` (520/38/0.9), `SLIDE_TO_CONFIRM_GENTLE_SPRING` (320/34/1), `SLIDE_TO_CONFIRM_FLUID_SPRING` (420/34/0.85), `SLIDE_TO_CONFIRM_THUMB_ICON = 16`, `SLIDE_TO_CONFIRM_CHECK_ICON = 18`.
- **Geometry**: `resolveSlideSize` (unknown → md), `resolveSlideDimensions`, `resolveSlideMaxTravel(width, dims)` = `max(1, width − thumb − pad×2)`, `resolveSlideProgress(x, maxTravel)` clamped 0–1, `applySlideRubberBand(rawX, maxTravel)` (4pt max overshoot at 0.14 of the excess on either end).
- **Confirmation and arming**: `shouldSlideConfirm(cancelled, progress, velocity)` = not cancelled and (`progress ≥ 0.82` or a flick `progress ≥ 0.55` with `velocity > 650`); `isSlideArmed(dragging, progress)` = dragging and `progress ≥ 0.82`.
- **Keyboard**: `slideKeyStep(maxTravel)` = `max(12, 25% of travel)`; `nextSlideKeyOffset(x, maxTravel)` clamps to the travel. Enter / Space / End confirm immediately; the forward arrow (ArrowRight; ArrowLeft in RTL) advances by a step and confirms once at ≥ 82%; the backward arrow / Home resets to 0.
- **Label**: `slideLabelOpacity(progress)` = `max(0.18, 1 − progress × 1.05)` (idle while dragging); `slideLabelDrift(progress, rtl)` = `progress × 6` (negative in RTL).
- **Copy and direction**: `resolveSlideDirection(locale)` (RTL prefixes → `"rtl"`), `resolveSlideCopy(locale)` (`zh*` → 确认中… / 已确认 / 滑动确认; else Confirming… / Confirmed / Slide to confirm), `resolveSlideAriaLabel(ariaLabel, label, children, locale)`.
- **State machine**: `idle` → drag (rubber-banded `x` through an animated value; armed at 82%) → release: below thresholds announces home on the fluid spring (420/34/0.85) without confirming; confirmable release runs `onConfirm` → `pending` (value 100, `pendingLabel`, thumb springs to the end on the snappy spring 520/38/0.9) → resolved: `success` (`check` glyph, `successLabel`), after 1.5s back to `idle` with the thumb springing home on the gentle spring (320/34/1); rejected: back to `idle` on the fluid spring. Reduced/instant motion jumps without spring.
- **NSH deviations**: the track is a `View` with the `adjustable` role instead of `<div role="slider">` (NSH's role enum has no slider); dragging uses NSH `PanResponder` (`onPanResponderGrant` / `Move` / `Release` / `Terminate`, touch responder) instead of DOM pointer events with `setPointerCapture`; the spring home and pending travel use NSH `AnimatedValue.spring` (and the thumb / fill translate binds the animated value) instead of a requestAnimationFrame integrator; keyboard handlers run on `onKeyDown` of the focused view; the `data-tone-slide-*` attributes and CSS cursors are not built; `class` / `className` / `testID` / `style` / `thumbStyle` are NSH additions.

## Accessibility

- The track is an `adjustable` control named by `ariaLabel` → string `label` / `children` → "Slide to confirm" / "滑动确认"; its value is announced as `N%` (0–100, 100 while pending / success) and it exposes disabled state and the focus ring.
- While idle and enabled it offers increment / decrement accessibility actions; increment advances one keyboard step and confirms past 82%, decrement resets.
- The fill layer and thumb (with its glyph) are hidden from accessibility; the prompt text is visible text in reading order. Keyboard Enter / Space / End confirm, the forward arrow steps (confirming past 82%), the backward arrow / Home resets.

## API — `ToneSlideToConfirm`

| Prop | Type | Notes |
|---|---|---|
| `children` | `string \| JSX.Element \| JSX.Element[]` | Track prompt label (alternative to `label`); a string also names the control |
| `label` | `string \| JSX.Element` | Track prompt label (alternative to `children`) |
| `onConfirm` | `() => void \| Promise<unknown>` | Async or sync confirmation handler invoked when the thumb reaches the end (or a flick / key confirm) |
| `pendingLabel` | `string \| JSX.Element` | Label while `onConfirm` is pending (default 确认中… / Confirming…) |
| `successLabel` | `string \| JSX.Element` | Label on success before reset (default 已确认 / Confirmed) |
| `ariaLabel` | `string` | Reader name overriding a string `label` / `children` |
| `locale` | `string` | Locale for default copy and direction (`zh*` → Chinese; RTL prefixes mirror travel) |
| `size` | `"md" \| "lg" \| "xl" \| "hero" = "md"` | Track height / thumb / pad preset |
| `fill` | `boolean = true` | Draw the trailing `accent-soft` fill behind the thumb |
| `disabled` | `boolean = false` | Dimmed 0.45, not focusable, ignores drag and keyboard |
| `class` / `className` | `string` | Extra classes appended to the track |
| `testID` | `string` | Root test ID on the track; suffixes below |
| `style` | `ViewStyle` | Extra track style merged last |
| `thumbStyle` | `ViewStyle` | Extra thumb style merged last |

### testID suffixes

- Track: the bare `testID`; fill: `-fill` (when `fill`); label: `-label`; thumb: `-thumb`; glyph: `-thumb-glyph`.

## Look exports and pure helpers

`packages/tone/src/looks/slide-to-confirm.ts`:

- Types: `ToneSlideToConfirmSize`, `ToneSlideToConfirmStatus`, `ToneSlideToConfirmDirection`, `SlideToConfirmDimensions`, `SlideToConfirmSpring`, `SlideToConfirmLookOptions`.
- Constants: `SLIDE_TO_CONFIRM_*` (see above).
- Functions: `resolveSlideSize`, `resolveSlideDimensions`, `resolveSlideMaxTravel`, `resolveSlideProgress`, `applySlideRubberBand`, `shouldSlideConfirm`, `isSlideArmed`, `slideKeyStep`, `nextSlideKeyOffset`, `slideLabelOpacity`, `slideLabelDrift`, `resolveSlideDirection`, `resolveSlideCopy`, `resolveSlideAriaLabel`, `resolveSlideHomeSpring`, `slideToConfirmLook(options)` (reactive `size`, `dimensions`, `fill`, `disabled`, `armed`, `dragging`, `status`, `rtl`, `progress`, `trackStyle`, `fillBaseStyle`, `fillOffset(progress, width)`, `labelStyle(progress, dragging)`, `thumbSize`, `thumbPad`, `thumbStyle()`, `thumbGlyphTint()`, `thumbScale`, `focusVisibleStyle`, `labelInset`).
- `packages/tone/src/ui/slide-to-confirm.tsx` additionally exports `ToneSlideToConfirm`, `ToneSlideToConfirmProps`, the `SlideToConfirm` / `SlideToConfirmProps` aliases and a default export, and re-exports the constants, helpers and types above.
