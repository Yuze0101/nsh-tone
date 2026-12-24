---
title: Slider
description: ToneSlider — Tone UI's slider on nsh/base Slider with 6pt capsule rail, 28/44pt touch area, accent/primary/danger range fill, 18pt matte thumb (hover/focus-visible/dragging classes), single value or dual-thumb range, label/formatted value/marks, error and disabled states.
order: 7
group: core
---

# Slider

`ToneSlider` wraps `nsh/base` `Slider` (track presses and drags, arrow-key
stepping, thumb role/value for screen readers, single or range values) in
Tone's slider:

- **Track**: 6pt capsule rail (`tone-switch-track` + `inputTrough`); hit area
  28pt on pointer / 44pt on touch; vertical is 6pt wide by `length` (default
  168pt).
- **Range fill**: `tone-accent` (accent tone), `tone-primary` (primary tone) or
  `tone-danger-solid` (invalid/error), 3pt radius, 110ms `background-color`
  transition.
- **Thumb**: 18pt circle filled `tone-neutral-0`, 1pt edge (`border-tone-border-control`
  on the class, `hover:border-tone-border-hover`, `focus-visible:border-tone-control-accent`),
  `shadow-xs`, `data-dragging:scale-[1.15]`, 230ms transition.
- **Range**: when `value` is `[number, number]` two thumbs render, named
  `${label} min` and `${label} max` for screen readers.

## Usage

```tsx
import { signal } from "nsh";
import { ToneSlider } from "nsh-tone";

const volume = signal(40);
<ToneSlider label="Volume" description="Master output" min={0} max={100} step={5}
  value={volume()} onChange={(e) => volume.set(e.value as number)} />

const price = signal<[number, number]>([20, 70]);
<ToneSlider label="Price range" min={0} max={100} step={10} value={price()}
  formatValue={(v) => `$${v}`}
  onChange={(e) => { if (Array.isArray(e.value)) price.set([e.value[0] ?? 0, e.value[1] ?? 100]); }} />

<ToneSlider label="Primary" tone="primary" value={60} marks={[0, 50, 100]} />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` / `defaultValue` | `number \| [number, number]` | — | Controlled value / uncontrolled initial (tuple for a range); the component mirrors uncontrolled values in an internal signal for the value readout |
| `onChange` | `(e: { value: SliderValue }) => void` | — | Same as `nsh/base`: fires continuously while dragging/pressing keys |
| `onValueChange` | `(value: ToneSliderValue) => void` | — | Convenience callback |
| `onChangeEnd` | `(e: { value: SliderValue }) => void` | — | Pointer lifted / key step finished |
| `onValueCommitted` | `(value: ToneSliderValue) => void` | — | Convenience commit callback |
| `min` / `max` / `step` | `number` | `0 / 100 / 1` | Range and step (counted from min; max is always reachable) |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Axis (vertical pairs with `length`) |
| `length` | `number` | `168` | Vertical track length (pt) |
| `tone` | `"accent" \| "primary"` | `"accent"` | Fill tone (forced danger when invalid) |
| `label` | `string` | — | Field label (`fieldLabelStyle`) |
| `description` | `string` | — | Help under the track (`fieldDescriptionStyle`) |
| `error` | `string \| boolean \| null` | — | Error copy or invalid flag; fill turns danger-solid and an alert row shows |
| `invalid` | `boolean` | `false` | Invalid flag independently |
| `disabled` | `boolean` | `false` | 45% opacity, no drag/key handling, reader disabled |
| `showValue` | `boolean` | `true` | Header shows the formatted value (`a – b` for ranges, tabular-nums) |
| `formatValue` | `(value: number) => string` | `String(v)` | Value formatting (display and reader value) |
| `marks` | `(number \| { value, label? })[]` | — | Tick labels under horizontal tracks (percent-positioned, clamped at ends) |
| `accessibilityLabel` / `startAccessibilityLabel` | `string \| null` | `label` / `${label} min` | Reader names: single/range end uses the former, range start the latter |
| `testID` | `string` | — | Slider root id; value text is `${testID}-value` |
| `style` / `wrapperStyle` / `class` | styles | — | Root / wrapper / classes |

## States and tokens

| State | Track / fill / thumb |
|---|---|
| Rest | Rail `tone-switch-track` + trough; range `tone-accent` (primary `tone-primary`); thumb `tone-neutral-0` + `tone-border-control` edge + `shadow-xs` |
| Invalid / error | Range `tone-danger-solid`; error row `role="alert"` + `circle-alert` + `tone-danger-ink` |
| Disabled | Root `opacity: 0.45`, no interaction, reader disabled |
| Thumb pointer hover | Edge `tone-border-hover` (class) |
| Thumb keyboard focus | Edge `tone-control-accent` (class) |
| Dragging | `data-dragging:scale-[1.15]` (class) + 230ms transition (motion axis) |

- Header row: label and value at opposite ends (stacked/centered for vertical).
  With `showValue` off and no label the header is omitted.
- Readout: controlled `value` or the internal signal; `onChange` syncs the
  internal value before calling back so uncontrolled text updates live.
- Track hit area is 28pt pointer / 44pt touch around the 6pt rail.

## Accessibility

- `nsh/base` `Slider` gives each thumb the `adjustable` role, min/max/now,
  arrow/Home/End/Page stepping and screen-reader increment/decrement actions.
- `accessibilityLabel` defaults to `label`; range start/end are named
  `${label} min` / `${label} max` (overridable with `startAccessibilityLabel` /
  `accessibilityLabel`).
- Invalid/disabled come from the base; the error row is `role="alert"`.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (scans `src/ui` / `src/looks`).
- Component tests: `tests/components/slider.test.tsx` — 3 NSH tests:
  - light: labels/help/values (`40`, `$20 – $70`), marks labels (Low/Mid/High), error copy,
    disabled, look previews (indicator `#89898eff` radius 3, range accent/primary `#09090bff`,
    danger `#ce2d32ff`, thumb `#ffffffff` 18×18), vertical track height ≥120;
  - interaction: accessibility tree `adjustable` role and values (Volume 40,
    Price range min 20 / max 70, Locked disabled, alert "Out of range"); dragging the single
    thumb 40→60 (snapped to step 5, value text synced), uncontrolled 50→29 (internal and
    display), range max thumb 70→80, disabled press `ERR_NSH_TEST_DISABLED` with value unchanged;
  - dark: indicator `#707076ff`, accent range `#fafafaff`, thumb `#ffffffff`.
- Screenshots: `docs/screenshots/slider/light.png`, `dark.png` (760×620, thumbs visible).
- Demo: `gallery/src/demos/slider.tsx` (gallery Tabs · Progress · Slider section).
