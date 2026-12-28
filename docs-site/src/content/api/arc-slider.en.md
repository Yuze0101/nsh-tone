---
title: Arc Slider
description: "ToneArcSlider — Tone UI's tactile curved arc slider rendered on an NSH Canvas in a 240×68 viewBox (bucket C: Canvas drawing + PanResponder pan): bottom smile or top horizon arch with a 76° sweep at radius 148, optional radial precision ticks (majors every 5 plus endpoints), full track and snapped active arc in primary / accent / warm-spectrum gradient, an 18pt matte thumb that turns translucent glass while dragged, and an optional floating drag tooltip entering on the tactile 500/30/0.8 spring and exiting over 110ms (reduced 120ms fade, instant cut). Pointer taps/drags (2pt pan activation), keyboard arrows / PageUp / PageDown / Home / End, assistive increment/decrement actions and accessibilityValue snap values to step; integrates with ToneField/ToneForm contexts and maps role slider to NSH adjustable."
order: 105
group: core
---

# Arc Slider

`ToneArcSlider` is Tone's **tactile curved arc slider**: the dial is a 240 × 68
viewBox drawn procedurally on an **NSH `Canvas`**, with outer radial precision
ticks, a full track, a snapped active arc, an 18pt thumb riding the arc, and an
optional floating drag tooltip. Pointer presses/drags, keyboard stepping and
assistive actions all report snapped values continuously through
`onValueChange`; the component fits the Tone field/form context and exposes the
NSH `"adjustable"` accessibility role.

NSH has no SVG tree, so the geometry (ticks and both arc strokes including the
warm linear gradient) is drawn with the Canvas 2D API (`cx.arc`, `moveTo/lineTo`,
`createLinearGradient`), pointer pan uses `PanResponder` (`panActivation` 2pt),
and the tooltip motion uses `createMotion()` channels plus `Easing.bezier`
(bucket C: Canvas + pan).

## Geometry

| Quantity | Value (viewBox units) |
|---|---|
| viewBox | 240 × 68 (`ARC_SLIDER_VIEWBOX_WIDTH` / `HEIGHT`) |
| circle centre x | 120 (`ARC_SLIDER_CENTER_X`) |
| arc radius | 148 (`ARC_SLIDER_RADIUS`) |
| sweep | 38° half / 76° full (`ARC_SLIDER_HALF_SWEEP_DEG` / `FULL_SWEEP_DEG`) |
| bottom arc (default) | centre y −102 (`46 − 148`), angles 128° → 52°, midpoint 90° at y 46 |
| top arc | centre y 170 (`22 + 148`), angles −128° → −52°, midpoint −90° at y 22 |
| default width / stroke | 240 pt / 5.5 (`ARC_SLIDER_DEFAULT_WIDTH` / `STROKE_WIDTH`) |
| ticks | inner radius + 9, outer + 15 major / + 12.5 minor |
| thumb | 18 pt (`ARC_SLIDER_THUMB_SIZE`), positioned by percentage `left/top` and `translate(-50%, -50%)` |
| icon slots | 14 pt icons (`ARC_SLIDER_ICON_SIZE`), 4 pt top/bottom padding (`ICON_PADDING`), 8 pt gap |
| tooltip | 14 pt above the thumb (`TOOLTIP_OFFSET`), floating glass chip |

- **Point on arc**: ratio `t` maps to angle `90 + 38 − t·76` (bottom) or
  `−90 − 38 + t·76` (top); `x = 120 + R·cos(angle)`, `y = cy + R·sin(angle)`.
- **Point → ratio**: the layout box is scaled into viewBox units; the point
  vector from the circle centre is projected through `atan2` onto the 76° sweep
  (points on the wrong side of the circle centre saturate to 0 or 1) and clamped.
  The ratio is scaled across `min..max` (100 span when `max <= min`) and snapped.
- **Value snapping**: `min + Math.round((clamped − min) / step) · step`,
  clamped to `min..max`, rounded to the step's decimal places; a non-positive
  step falls back to 1. Mirrors Tone's `snapToStep` (including JS floating-point
  rounding: `0.35` with step `0.1` snaps to `0.3`).
- **Ticks**: `ticks <= 1` hides them; otherwise `i = 0` and `ticks − 1` and
  every 5th tick are **major**; a tick is **active** when `t <= ratio + 0.005`.
  Major ticks are 1.15 wide at 72% alpha; minor ticks are 0.9 wide at 42% alpha.
- **Arc drawing**: the full track is drawn for the whole sweep; the active arc
  is drawn only when `ratio > 0.005`, from the start angle to the ratio angle
  (`start − ratio·76` bottom, `start + ratio·76` top). All strokes use round caps
  and the active arc shares the full track stroke width.

## Palette — theme tokens only

Every colour comes from theme tokens, read reactively inside the Canvas draw,
so live scheme/theme changes redraw the arcs:

| Element | Token(s) |
|---|---|
| active tick | `tone-text-faint` at 72% alpha (`ARC_SLIDER_TICK_MAJOR_ALPHA`) |
| inactive tick | `tone-border-strong` at 42% alpha (`ARC_SLIDER_TICK_MINOR_ALPHA`) |
| full track | `tone-switch-track` (or `tone-danger` when invalid) |
| active arc — `primary` (default) | `tone-primary` |
| active arc — `accent` | `tone-control-accent` |
| active arc — `warm` | linear gradient of `tone-spectrum-warm` at 38% → 68% → 96% alpha (stops 0% / 65% / 100%) |
| thumb resting | `tone-control-thumb` fill, 1pt `tone-control-thumb-border`, `shadowXs` |
| thumb dragged | with a backdrop (`glassBackdropSupported()` true: macOS/iOS/Windows/Android/web): translucent `tone-bg-surface` (light) / `tone-bg-elevated` (dark) at 78%, `tone-border-control` (light) / `tone-border-hover` (dark), `shadowSm`, 2pt backdrop blur with saturate 140 / 135; without a backdrop (Linux, terminals, GPUI): solid `tone-control-thumb` lens (Tone `[data-tone-surface="solid"]` rule), `tone-border-control` / `tone-border-hover`, `shadowSm`, no `backdropFilter` |
| endpoint icons | `tone-text-muted` tint (built-in `ToneIcon`) |
| tooltip chip | `glassSurfaceLook("floating")` (solid `popover` paper, 1pt `tone-border` / dark `tone-border-strong`, `shadowPopover`), `sm` radius, 8 / 2pt padding, `tone-ink` 13pt / 600 tabular text |
| disabled root | `opacity: 0.45`, `cursor: "not-allowed"` |

Thumb colour/border/shadow transition over 160ms when becoming dragged (the
axis transition helper disables it in reduced/instant modes).

## Pointer, keyboard and assistive behaviour

- **Tap**: pressing the slider snaps immediately from the press position (local
  x/y relative to the slider box), sets dragging for the duration and calls
  `onValueChange` (even when the value is unchanged, matching Tone). A second
  `onPress` delivery for the same tap is de-duplicated with `onPressDown`.
- **Drag**: `PanResponder` with `panActivation={{ activeOffsetX: 2,
  activeOffsetY: 2 }}` updates continuously on grant and move; release or
  termination ends dragging. Dragging shows the tooltip when `showDragTooltip`
  is on and the slider is not disabled.
- **Disabled / readOnly**: both ignore pointer, keyboard and accessibility
  actions; disabled is reported in `accessibilityState.disabled`, drops
  `increment`/`decrement` actions and removes the root from the focus order.
  `readOnly` keeps the slider focusable but ignores all edits.
- **Keyboard** (on the focusable root; ignored while composing): ArrowRight /
  ArrowUp add `step`, ArrowLeft / ArrowDown subtract `step`, PageUp / PageDown
  add/subtract `Math.max(step, span / 10)`, Home goes to `min`, End to `max`;
  every change snaps and reports. Focus-visible paints the Tone focus ring.
- **Assistive**: NSH role `"adjustable"` exposes
  `accessibilityValue={{ min, max, now, text }}`, where `text` is
  `formatValue(value)` or `String(value)`, and
  `accessibilityState={{ disabled, invalid }}`. Standard `increment` /
  `decrement` actions step by `step` (omitted when disabled/readOnly).
- **Controlled / uncontrolled**: with `value` the component renders the snapped
  controlled value; without it, an internal signal starts from
  `defaultValue ?? min`. Every edit snaps and calls `onValueChange(next)`.

## Drag tooltip motion

The tooltip is mounted only while dragging and entering/exiting is driven by
`createMotion()` channels (`opacity`, `scale`, `translateY`):

| Mode | Enter | Exit |
|---|---|---|
| full | from `opacity 0, scale 0.84, y 4` spring to `1, 1, 0` on tactile `{ stiffness: 500, damping: 30, mass: 0.8 }` | 110ms (`TONE_DURATIONS.micro`) timing to `opacity 0, scale 0.88, y 3` on the Tone exit curve, then unmount |
| reduced | opacity 0→1 over 120ms ease-out, no travel/scale | opacity 1→0 over 120ms ease-out, then unmount |
| instant | values set directly | unmount immediately |

A reversed hide/show cancels the pending unmount through a run counter.
Reduced/instant are driven by the NSH motion state (`ToneThemeScope motion`,
system reduce-motion), with the Tone `resolveMotion` rules.

## Form and field integration

- Reads `ToneFieldContext` for disabled, invalid, error message, description,
  `controlId` (used as the root's native id unless `id` is passed) and `name`;
  reads `ToneFieldsetContext` for group disabled; reads `ToneFormContext` for
  the value registration and field error (`form.errorFor(name)`).
- `useToneFormValue(name, () => currentValue())` registers the snapped value
  under `name` (or the field name), so `ToneForm` submits it in `values`.
  NSH has no hidden DOM `<input>`; `name` is purely the form-context key.
- `error` accepts a string (message) or `true` (invalid flag); `invalid` and
  `aria-invalid` are NSH aliases. `hasError` also reads the field's invalid
  state and (outside a field) the form error for this name.
  `accessibilityValue.text` uses `formatValue` first; the description becomes
  the error text, then `field.description()`, then `aria-describedby`.
- Default accessible name: `aria-label` / `ariaLabel` /
  `accessibilityLabel` if given; otherwise undefined when `aria-labelledby` is
  set or the field has a label; otherwise the localized default
  `"Arc slider"` / `"弧形滑块"` for `zh*` locales.
- `haptic` and `sound` are accepted for Tone API parity only; NSH has no
  haptic or sound engine, so they have no effect.

## API — ToneArcSlider

`ToneArcSlider` (alias `ArcSlider`, default export; props type
`ToneArcSliderProps` / `ArcSliderProps`; `ToneArcSliderArc`,
`ToneArcSliderTone`, `ToneArcSliderIcon`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | — | Controlled value |
| `defaultValue` | `number` | `min` | Uncontrolled initial value |
| `onValueChange` | `(value: number) => void` | — | Fired continuously with the snapped value on press/drag/keyboard/AT |
| `min` / `max` | `number` | `0` / `100` | Value bounds |
| `step` | `number` | `1` | Snap increment (non-positive falls back to 1) |
| `arc` | `"bottom" \| "top"` | `"bottom"` | Smile curve at the bottom or horizon arch at the top |
| `tone` | `"primary" \| "accent" \| "warm"` | `"primary"` | Active arc colour / warm gradient |
| `ticks` | `number` | `21` | Outer radial tick count; `<= 1` hides them |
| `startIcon` / `endIcon` | `ToneIconName \| JSX.Element` | — | Icon beside the min / max endpoint (NSH strings resolve to `ToneIcon`) |
| `width` | `number` | `240` | Rendered width in pt; height follows the 240:68 aspect ratio, max 100% |
| `strokeWidth` | `number` | `5.5` | Arc stroke width in viewBox units |
| `formatValue` | `(value: number) => string` | `String(value)` | Text for `accessibilityValue.text` and the drag tooltip |
| `showDragTooltip` | `boolean` | `false` | Show the floating value chip while dragging |
| `disabled` | `boolean` | `false` | Dimmed, non-interactive, removed from focus and actions |
| `readOnly` | `boolean` | `false` | Focusable but ignores all edits |
| `error` | `string \| boolean \| null` | — | Error message (also invalid) or plain invalid flag |
| `invalid` | `boolean` | — | NSH alias for invalid styling/state |
| `haptic` / `sound` | `boolean` | — | Accepted for parity; no-op in NSH |
| `id` | `string` | field `controlId` | Native id of the interactive root |
| `name` | `string` | field `name` | Form value key |
| `locale` | `string` | app locale | Selects the localized default label for `zh*` |
| `aria-label` | `string` | — | Accessible name override |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Invalid state override |
| `aria-labelledby` | `string` | field label id | Suppresses the default label when set |
| `aria-describedby` | `string` | — | Extra description id/string fallback |
| `accessibilityLabel` / `ariaLabel` | `string \| null` | — | NSH spellings of `aria-label` |
| `accessibilityDescription` | `string \| null` | — | NSH description fallback before `aria-describedby` |
| `className` / `class` | `string` | — | Classes on the outer row wrapper |
| `style` / `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Extra style for the outer row wrapper (merged in order) |
| `testID` | `string` | — | Root test id; suffixes `-canvas`, `-thumb`, `-tooltip`, `-tooltip-text`, `-start`, `-end` |

```tsx
import { signal } from "nsh";
import { ToneArcSlider } from "nsh-tone";

function Brightness() {
  const value = signal(68);
  return (
    <ToneArcSlider
      value={value()}
      onValueChange={(v) => value.set(v)}
      min={0}
      max={100}
      step={1}
      width={260}
      tone="warm"
      ticks={21}
      showDragTooltip
      startIcon="sun-moon"
      endIcon="zap"
      accessibilityLabel="Brightness"
      formatValue={(v) => `${v}%`}
    />
  );
}
```

## testIDs

- `${testID}` — interactive root (role `adjustable`, focusable, pressable);
  disabled opacity 0.45.
- `${testID}-canvas` — Canvas occupying the full root, pointer-events none.
- `${testID}-thumb` — 18pt thumb View positioned on the arc.
- `${testID}-start` / `${testID}-end` — endpoint icon wrappers (hidden from
  assistive technology; omitted when no icon).
- Tooltip while dragging: `${testID}-tooltip-anchor` →
  `${testID}-tooltip` (glass chip) → `${testID}-tooltip-text` (formatted value).

## look exports and pure functions

`packages/tone/src/looks/arc-slider.ts` exports:

- Types `ToneArcSliderArc`, `ToneArcSliderTone`, `ArcSliderLookOptions`,
  `ArcSliderPoint` (`{ x, y, angleDeg, tangentDeg }`), `ArcSliderTick`
  (`{ x1, y1, x2, y2, major, active }`), `ArcSliderPalette`.
- Constants: `ARC_SLIDER_VIEWBOX_WIDTH` (240), `ARC_SLIDER_VIEWBOX_HEIGHT`
  (68), `ARC_SLIDER_CENTER_X` (120), `ARC_SLIDER_RADIUS` (148),
  `ARC_SLIDER_HALF_SWEEP_DEG` (38), `ARC_SLIDER_FULL_SWEEP_DEG` (76),
  `ARC_SLIDER_BOTTOM_CENTER_Y` (−102), `ARC_SLIDER_TOP_CENTER_Y` (170),
  `ARC_SLIDER_DEFAULT_WIDTH` (240), `ARC_SLIDER_DEFAULT_STROKE_WIDTH` (5.5),
  `ARC_SLIDER_DEFAULT_TICKS` (21), `ARC_SLIDER_THUMB_SIZE` (18),
  `ARC_SLIDER_TICK_INNER_OFFSET` (9), `ARC_SLIDER_TICK_MAJOR_OUTER_OFFSET`
  (15), `ARC_SLIDER_TICK_MINOR_OUTER_OFFSET` (12.5),
  `ARC_SLIDER_TICK_MAJOR_WIDTH` (1.15), `ARC_SLIDER_TICK_MINOR_WIDTH` (0.9),
  `ARC_SLIDER_TICK_MAJOR_ALPHA` (0.72), `ARC_SLIDER_TICK_MINOR_ALPHA` (0.42),
  `ARC_SLIDER_MAJOR_TICK_EVERY` (5), `ARC_SLIDER_ACTIVE_MIN_RATIO` (0.005),
  `ARC_SLIDER_ICON_GAP` (8), `ARC_SLIDER_ICON_PADDING` (4),
  `ARC_SLIDER_ICON_SIZE` (14), `ARC_SLIDER_TOOLTIP_OFFSET` (14),
  `ARC_SLIDER_TOOLTIP_ENTER_SCALE` (0.84), `ARC_SLIDER_TOOLTIP_ENTER_Y` (4),
  `ARC_SLIDER_TOOLTIP_EXIT_SCALE` (0.88), `ARC_SLIDER_TOOLTIP_EXIT_Y` (3),
  `ARC_SLIDER_TOOLTIP_EXIT_MS` (110), `ARC_SLIDER_TOOLTIP_REDUCED_MS` (120),
  `ARC_SLIDER_TACTILE_SPRING` (`{ 500, 30, 0.8 }`),
  `ARC_SLIDER_WARM_STOPS` (`0.38@0`, `0.68@0.65`, `0.96@1`).
- `degToRad(deg)`; `snapArcSliderValue(raw, min, max, step)`;
  `resolveArcSliderArc(arc?)`; `resolveArcSliderTone(tone?)`;
  `resolveArcSliderDefaultLabel(locale?)`;
  `arcSliderPointOnArc(t, arc?, radius?)`;
  `arcSliderPointToRatio(vx, vy, arc?)`;
  `arcSliderValueFromPoint(vx, vy, arc, min, max, step)`;
  `arcSliderTicks(arc, ratio, ticks)`.
- `arcSliderLook(options?)` returns `{ axis, arc, tone, ticks, width,
  strokeWidth, wrapperStyle, rootStyle, focusVisibleStyle, iconWrapStyle,
  iconTint, canvasStyle, palette, thumbStyle(point, dragging),
  tooltipAnchorStyle(point), tooltipFrameStyle, tooltipStyle,
  tooltipTextStyle, draw(cx, widthPx, heightPx, ratio) }`.

## Measurements

- Component tests `tests/components/arc-slider.test.tsx` 5/5 (entry
  `tests/components/entries/arc-slider.tsx`, 1000×900, `platform: "linux"`):
  - Pure helpers/constants: snapping/clamping/decimal steps, arc/tone
    fallbacks, zh/en default labels, both arc geometries (endpoints, midpoints,
    tangents), point → ratio saturation/projection, point → value mapping, tick
    majors/actives and lengths.
  - Layout/a11y: default 240×68 and 220-wide top arch (63pt tall), thumb at 72%
    sitting on the arc point with light tokens (`#ffffffff`, `#09090b14`), start
    and end icon slots flanking the slider (a11y-hidden), `adjustable` role,
    labels/values/descriptions, invalid and disabled state, readOnly exposed.
  - Pointer: press maps centre to 50%; `dragAndHold` +40pt snaps to 72 and
    shows the tooltip `72%`; dragged thumb switches fill/border tokens; drop
    unmounts the tooltip and restores the resting tokens; top arch press 50 +
    +40pt snaps to 75 (step 5); warm decimal press 0.5 + −30pt snaps to 0.3
    with tooltip `30%`; disabled and readOnly presses do not log; invalid
    press still maps centre to 50.
  - Keyboard/form: tab focus ring, arrows ±step, PageUp/PageDown ±10 for a
    0..100 step-2 slider, End/Home; tabbing past disabled reaches readOnly and
    ignores keys; form-registered slider in instant scope gets 50 on press, 60
    after +20pt drag with instant tooltip mounted, unmounts on drop, and
    submits `form:60`.
  - Reduced motion: tooltip appears/exits as a fade (`72%`); dark theme thumb
    tokens `#27272aff` / `#ffffff24`, disabled opacity 0.45, dragged thumb
    border changes `#ffffff24` → `#86868dff` and restores (solid lens at 78%
    only where backdrops draw; the linux fixture keeps thumb paper).
- Screenshots: `gallery/src/shots/arc-slider.tsx` 760×358 (web trim 712×305,
  content bottom 332, fixed height 358; light/dark inspected; Canvas arcs,
  ticks, warm gradient, thumb and states render); `gallery/src/demos/arc-slider.tsx`
  interactive brightness dial (tone/arc segmented controls, reset, drag
  tooltip, status line) added to `gallery/App.tsx` as a new card after
  Presence (new row; gallery height 20136 headless / 19273 web, footer y
  headless 20089 / web 19231).
- Gates: look-guard 3/3; `node scripts/tone.mjs audit` 0 violations; strict
  gate PASS (116/222).

## Differences from Tone

- **Rendering**: Tone draws ticks and arcs as an inline `<svg>` with `<line>`,
  `<path>` and a `<linearGradient>`; the NSH version draws the same geometry
  procedurally on an NSH `Canvas` (2D context with `arc`, `moveTo/lineTo`,
  `createLinearGradient`) using token-derived colours read reactively.
- **Tooltip positioning**: Tone anchors a motion span with
  `translate(-50%, calc(-100% + 14px))`; the NSH version uses a zero-size
  anchor at percentage left/top, a centred frame 14pt above it and a chip View
  driven by `createMotion()` channels (`opacity`, `scale`, `translateY`).
- **Pointer handling**: Tone uses DOM pointer events on the root; the NSH
  version combines `onPressDown` / `onPress` / `onPressUp` with `PanResponder`
  and 2pt pan activation, and de-duplicates the tap between `onPressDown` and
  `onPress`. Touch/mouse right-button filtering follows NSH press semantics.
- **Accessibility mapping**: `role="slider"` maps to NSH `role="adjustable"`
  with `accessibilityValue={{ min, max, now, text }}` and increment/decrement
  `accessibilityActions`; there are no DOM `aria-*` attributes, and
  `aria-labelledby` only suppresses the default label (NSH has no id-reference
  relation).
- **No hidden input**: Tone renders `<input type="hidden" name value>`;
  NSH has no DOM input, so `name` and the field/form contexts register the
  value through `useToneFormValue` for `ToneForm` submission.
- **Haptics and sound**: `haptic` / `sound` are accepted as no-ops because NSH
  has no haptic or audio feedback engine.
- **Motion reduction**: Tone resolves transitions through `useToneMotionMode`
  and its transition helpers; NSH uses the look axis motion state
  (`instant` / `reduced` / full) and `TONE_EASINGS` out/exit curves, with
  `ARC_SLIDER_TOOLTIP_REDUCED_MS` for the 120ms fade.
- **Icons**: `startIcon` / `endIcon` accept raw JSX as in Tone and also NSH
  `ToneIconName` strings (rendered as `ToneIcon` at 14pt with the muted tint).
- **Extras**: NSH additions are `invalid`, `ariaLabel`, `accessibilityLabel`,
  `accessibilityDescription`, `class`, `style`, `wrapperStyle`, and `testID`
  (with canvas/thumb/tooltip/icon suffixes).
