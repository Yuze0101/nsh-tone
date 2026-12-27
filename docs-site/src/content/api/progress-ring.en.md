---
title: Progress Ring
description: "ToneProgressRing — Tone UI's circular progress indicator (bucket C: Canvas arcs): a Canvas-drawn ring (no SVG) in four optical presets — xs 16 / sm 24 / md 42 / lg 64pt with 1.5 / 1.5 / 2 / 2.5pt strokes and centered readouts at 12 / 12 / 13 / 14pt — with nine tones (neutral / accent / info / success / warning / destructive / ai plus `completion` ≥75 success · 40–74 warning · <40 destructive and `usage` ≥90 destructive · 70–89 warning · <70 success); determinate progress rolls the tone-coloured round-cap arc from twelve o'clock over 440ms on the drawer curve, indeterminate mode draws the tone at 20% as a full track plus a 25% quarter arc spinning 360° every 0.65s; readouts sit inline after `xs`/`sm` rings (6pt gap) or centered over `md`/`lg` rings with semibold ink tabular numerals; reduced/instant motion snaps to the target and holds the orbit; `role=\"progressbar\"` with min 0, max `safeMax`, clamped `now` (omitted while indeterminate) and localized percentage / in-progress text (`Progress` / `进度`, `In progress` / `进行中`)."
order: 110
group: core
---

# Progress Ring

`ToneProgressRing` is Tone's **circular progress indicator**: a compact ring
that shows a determinate value (`value` / `max`, default `0` / `100`) or an
indeterminate orbit, with nine semantic tones, a semantic `completion` /
`usage` threshold mode and an optional percentage or custom readout. A
determinate ring rolls its active arc from twelve o'clock to the target
percentage; the indeterminate ring shows a 20% tone track with a 25% quarter
arc orbiting around it. Small rings (`xs`, `sm`) keep the readout inline after
the ring so it never overflows; `md` and `lg` rings center the readout over the
ring.

Tone draws the ring with inline SVG circles (`stroke-dasharray` /
`stroke-dashoffset`, `.tone-spinner` rotation) and animates through
`motion/react`; the readout is a `ToneRollingNumber`. NSH has no SVG, so the
component draws the track and active arc on an NSH `Canvas` with `arc` /
`stroke` and animates `createAnimatedValue` interpolations (sweep end angle
and orbit rotation) bound directly to Canvas arguments — no JS frame loop.
Everything is styled by `looks/progress-ring.ts`.

## Layout and geometry

| Element | Value |
|---|---|
| root (`role="progressbar"`) | inline-flex row, centered, `flexShrink 0`, `alignSelf: flex-start`, `userSelect: none`; `gap 6pt` when the size is `xs`/`sm` and a readout is present; extra `style` merges last |
| ring box (`-ring`) | relative `px × px` square: `xs` 16, `sm` 24, `md` 42 (default), `lg` 64pt, centered children |
| canvas (`-canvas`) | `px × px` box, `pointerEvents: none`, non-accessible (`accessible={false}`, hidden from accessibility), draws in a `px` coordinate box scaled to the actual canvas size |
| stroke | `strokeWidth` prop when given, else preset stroke: `xs` 1.5, `sm` 1.5, `md` 2, `lg` 2.5pt; radius `max(1, (px − stroke) / 2)` so the stroke stays centered in the box |
| track (determinate) | full circle, line cap `butt`, stroke `tone-bg-muted`, `lineWidth = stroke` |
| track (indeterminate) | full circle, line cap `butt`, stroke = resolved tone colour at `0.2` alpha (`alphaOf(tone, 0.2)`, not style opacity) |
| active arc (determinate) | round-cap arc from `−π/2` (twelve o'clock) clockwise to `−π/2 + 2π × pct/100`, stroke = resolved tone colour; skipped when `pct <= 0` |
| active arc (indeterminate) | round-cap quarter arc `−π/2 … 0` (`π/2` span), rotated around the ring centre by the orbit angle; static at 0° (top-right quadrant) under reduced/instant motion |
| readout (`-readout`) | `xs`/`sm`: rendered inline after the ring in the root row; `md`/`lg`: a `position: absolute` inset-0 overlay (`-overlay`) centered over the ring, `pointerEvents: none`; all readouts are `600` weight, `tone-ink`, `fontVariant: ["tabular-nums"]`, line height = font size (`leading-none`) |
| readout type scale | `xs` 12pt, `sm` 12pt, `md` 13pt, `lg` 14pt (`tone-text-xs` / `sm` / `caption` from scope metrics) |

## Progress resolution and tones

- `safeMax = Number.isFinite(max) && max > 0 ? max : 100`; `clampedValue = Number.isFinite(value) ? min(safeMax, max(0, value)) : 0`; `pct = clampedValue / safeMax × 100`; `roundedPct = Math.round(pct)`.
- Tones resolve from `pct` (not the rounded percentage):

| `tone` | Resolved stroke |
|---|---|
| `neutral` (default) | `tone-primary` |
| `accent` | `tone-accent` |
| `info` | `tone-info` |
| `success` | `tone-success` |
| `warning` | `tone-warning` |
| `destructive` | `tone-danger` |
| `ai` | `tone-primary` |
| `completion` | `>= 75%` success · `40–74%` warning · `< 40%` destructive |
| `usage` | `>= 90%` destructive · `70–89%` warning · `< 70%` success |

## Readout

- Content precedence: `children` (when defined, even `null`) overrides everything; otherwise a node exists only when `showValue` is `true` and `indeterminate` is `false`. With a node: `formatValue(pct, clampedValue, safeMax)` when supplied, else `${roundedPct}%`.
- String / number nodes render as a `Text` with the readout type style; JSX / array nodes render inside a centered wrapper `View` (`-readout`) that does not inject text styling, so bring your own text style.
- `formatValue` returning `null`/`undefined` (or `children={null}`) hides the readout and removes the inline 6pt gap.
- While `indeterminate`, `showValue` is ignored; `children` still renders (centered on `md`/`lg`, inline on `xs`/`sm`).
- The default readout (`65%`) is plain `Text`: Tone's `ToneRollingNumber` is not rebuilt yet, so digits do not roll. It keeps the same 600 ink tabular styling and is exposed as `-readout`.

## Motion

| Phase | Behavior |
|---|---|
| determinate enter / change (full motion) | the sweep animated value starts at 0 and eases to the target percentage over `PROGRESS_RING_ROLL_MS = 440ms` with `PROGRESS_RING_DRAWER_EASING = [0.32, 0.72, 0, 1]` (Tone `roll` + `TONE_EASE_DRAWER`); changing `value` re-targets from the current sweep |
| indeterminate (full motion) | the spin value eases `0 → 360` degrees linearly over `PROGRESS_RING_SPIN_MS = 650ms`, repeating infinitely; the quarter arc orbits clockwise around the ring |
| reduced / instant motion | the sweep snaps to the target (`sweep.set(pct)`) with no roll; the orbit holds a static quarter arc at 0° (no spinning) |
| tone / token changes | the Canvas stroke colour switches immediately with the new token (no 300ms colour transition on Canvas) |

`createAnimatedValue(0)` values are interpolated to arc angles (`[0,100] → [−π/2, 3π/2]`) and orbit radians (`[0,360] → [0, 2π]`) and passed directly into Canvas `arc` / `rotate` so NSH animates them natively without redrawing per frame in JS. `effect` reacts to `indeterminate`, the clamped percentage and `motion.state()` (which merges the nearest `ToneThemeScope` mode with NSH `reduceMotion()`), cleans up running animations on change / unmount.

## Accessibility and locale

- Root `role="progressbar"`, `accessible={true}`, reader name from `accessibilityLabel` / `ariaLabel` / `"aria-label"` / `label`, else localized default `Progress` (English) or `进度` (`zh*` locales).
- `accessibilityValue`: `{ min: 0, max: safeMax }` plus `now: clampedValue` (omitted while indeterminate) and `text`: percentage `${roundedPct}%`, or `In progress` (`en`) / `进行中` (`zh*`) while indeterminate. `aria-valuetext` is always set, even without `showValue`.
- `accessibilityDescription` passes through to the root description; the Canvas is hidden from assistive technology; the ring is non-interactive (no focus or key handling).

## API — ToneProgressRing

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | `0` | Current progress; clamped to `[0, max]`; ignored while `indeterminate` |
| `max` | `number` | `100` | Upper bound; non-finite or `<= 0` falls back to 100 |
| `indeterminate` | `boolean` | `false` | Continuous orbit: 20% tone track + 25% orbiting quarter arc |
| `size` | `"xs" \| "sm" \| "md" \| "lg"` | `"md"` | Optical preset (16 / 24 / 42 / 64pt) |
| `tone` | `ToneProgressRingTone` | `"neutral"` | `neutral`, `accent`, `info`, `success`, `warning`, `destructive`, `ai`, `completion`, `usage` |
| `strokeWidth` | `number` | preset stroke | Explicit stroke width in points |
| `showValue` | `boolean` | `false` | Show the percentage readout (ignored while `indeterminate`) |
| `formatValue` | `(pct, value, max) => JSX.Element \| JSX.Element[] \| string \| number \| null \| undefined` | — | Custom readout when `showValue` is on |
| `label` | `string` | localized default | Accessible label fallback (`Progress` / `进度`) |
| `children` | `JSX.Element \| JSX.Element[] \| string \| number \| null` | — | Custom readout / center content; overrides `showValue` and `formatValue` |
| `locale` | `string` | NSH `locale()` | Default name and value-text language (`zh*` Chinese) |
| `trackClassName` | `string` | — | Tone parity prop; accepted, but the Canvas track has no SVG element to class |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string` | — | Reader name overrides (NSH aliases; take precedence over `label`) |
| `accessibilityDescription` | `string \| null` | — | Reader description extra |
| `className` / `class` | `string` | — | Extra classes on the root (`className` wins if both) |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra root style merged last |
| `testID` | `string` | — | Root test ID; suffixes below |

Aliases: `ToneProgressRing` (also default export), `ProgressRing`, `ToneProgressRingSize` / `ProgressRingSize`, `ToneProgressRingTone` / `ProgressRingTone`, `ToneProgressRingProps` / `ProgressRingProps`.

## testIDs

| Suffix (prefixed by `testID`) | Element |
|---|---|
| (`testID` itself) | root view (`role="progressbar"`) |
| `-ring` | `px × px` relative ring box |
| `-canvas` | Canvas drawing the track and active arc |
| `-overlay` | absolute centered readout layer (`md` / `lg` with a readout only) |
| `-readout` | readout `Text` (string/number node) or wrapper `View` (JSX/array node), when a readout renders |

## look exports and pure helpers

`packages/tone/src/looks/progress-ring.ts`:

- Constants: `PROGRESS_RING_METRICS`, `PROGRESS_RING_STROKE_MAP`, `PROGRESS_RING_TRACK_TOKEN`, `PROGRESS_RING_INDETERMINATE_TRACK_ALPHA 0.2`, `PROGRESS_RING_INDETERMINATE_OFFSET_RATIO 0.75`, `PROGRESS_RING_INDETERMINATE_ARC_RATIO 0.25`, `PROGRESS_RING_ROLL_MS 440`, `PROGRESS_RING_SPIN_MS 650`, `PROGRESS_RING_INLINE_GAP 6`, `PROGRESS_RING_START_ANGLE −π/2`, `PROGRESS_RING_END_ANGLE 3π/2`, `PROGRESS_RING_ORBIT_ANGLE π/2`, `PROGRESS_RING_DRAWER_EASING [0.32, 0.72, 0, 1]`.
- Pure helpers: `resolveProgressRingSize`, `progressRingMetric`, `resolveProgressRingStroke`, `progressRingRadius`, `progressRingCircumference`, `resolveProgressRingProgress`, `resolveProgressRingTone`, `progressRingStrokeToken`, `progressRingTargetOffset`, `resolveProgressRingLabel`, `resolveProgressRingValueText`, `progressRingReadoutText`, `progressRingPalette`, `drawProgressRing`.
- `progressRingLook(options?)` returns `size`, `metric`, `px`, `stroke`, `indeterminate`, `progress`, `tone`, `strokeToken`, `palette`, `isSmall`, `radius`, `circumference`, `draw(cx, width, height, { sweepAngle, spinRadians })`, `rootStyle`, `ringStyle`, `canvasStyle`, `overlayStyle`, `readoutWrapStyle`, `readoutStyle`.

## Measurements

- `tests/components/progress-ring.test.tsx` 3/3 pass: pure helpers (preset metrics and strokes, radius floor, circumference, target offsets, progress clamping including non-finite values and non-positive max, completion/usage thresholds, stroke token map, localized labels and value texts, angles/easing/durations); render (progressbar roles / labels / value texts for defaults, zh, override, deterministic, indeterminate and clamping cases; 16/24/42/64pt ring and canvas boxes; inline readout gap and vertical centering; centered overlay alignment at `md`/`lg`; 12/12/13/14pt 600 ink readout; hidden readout for no-value, indeterminate and null-format cases; custom formatter, string / JSX children and custom max; reactive bump 65 → 90 → clamped 100, reset 0; reduced/instant readouts); dark scheme readout ink `#fafafaff` → light `#09090bff` with live value updates.
- Light assertions: readout ink `#09090bff`, default ink `#09090bff`, readout 600 weight, line heights 12 / 14, overlay equals ring bounds (42×42), gap 6pt.
- Screenshots: `docs/screenshots/progress-ring/{light,dark}.png` (760×440, web target) show size presets, indeterminate orbit, custom formatter, completion/usage thresholds and the seven resolved tones in a card with three motion/readout cards below. The gallery gains a Progress Ring card (paired with the Navigation Menu card) with usage/completion rings, an orbit, small tone rings and preset/advance buttons.
- Gallery heights updated: headless 20682 → 20836 (footer y 20635 → 20789); web 19810 → 19956 (footer y 19768 → 19914); gallery light/dark 1100×19956 recaptured and bottom-cropped for inspection; `gallery/App.test.tsx` adds a Progress Ring demo test (presets, advance, clamping 70 → 85 → 100, accessibility values). look-guard 3/3, audit 438 files 0 violations.

## Differences from Tone

- **Rendering**: Tone renders inline `<svg>` circles with `stroke-dasharray` / `stroke-dashoffset`; NSH has no SVG, so the component draws the track and arcs on a `Canvas` using `arc` / `stroke` with the same geometry (centred stroke, `px × px` box, `-π/2` start, round active cap, butt track cap). `trackClassName` is accepted for API parity but cannot class a Canvas sub-shape.
- **Animation driver**: Tone uses `motion.circle` animating `strokeDashoffset` and CSS `.tone-spinner` rotation; NSH uses `createAnimatedValue` interpolations bound to Canvas arc end angle and rotation so the native Canvas animates them without JS frames. Initial mount rolls from 0% to the target in full motion; reduced and instant both snap to the target (Tone's reduced override is instant too) and hold the indeterminate orbit still.
- **Stroke colour transition**: Tone transitions `stroke` over `var(--tone-dur-sheet)` (300ms) when the tone changes; the Canvas redraw takes the new token immediately.
- **Readout digits**: Tone's default readout is `ToneRollingNumber` (rolling digits); NSH renders static tabular `Text` (`${roundedPct}%`, 600 ink) until the `rolling-number` component lands. `formatValue` / `children` override as in Tone.
- **Custom JSX readouts**: Tone inherits readout typography through the wrapping `<span>`; NSH wraps JSX/array nodes in a centered `View` without injecting text styles (string/number nodes get the readout `Text` style).
- **ARIA plumbing**: Tone sets `aria-valuemin` / `aria-valuemax` / `aria-valuenow` / `aria-valuetext` on a `div`; NSH maps them to `role="progressbar"` plus `accessibilityValue` (`min`, `max`, `now` omitted when indeterminate, `text`). The Canvas is hidden from accessibility and the root is non-interactive.
- **Additions**: NSH aliases (`accessibilityLabel`, `ariaLabel`, `accessibilityDescription`, `className` / `class` with `className` winning when both are set), exports of look constants / pure helpers and `drawProgressRing`, and the `-ring` / `-canvas` / `-overlay` / `-readout` testIDs.
