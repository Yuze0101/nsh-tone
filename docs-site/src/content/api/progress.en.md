---
title: Progress
description: ToneProgress — Tone UI's linear progress bar on nsh/base Progress with a sunk rail, seven semantic tone fills, 4/6/10pt sizes, label + value header, max scale, custom value text, indeterminate pulse and progressbar accessibility.
order: 18
group: feedback
---

# Progress

`ToneProgress` wraps `nsh/base` `Progress` (role `progressbar` with the 0–100
range and a value driven by `value`, no value while `indeterminate`, indicator
width as that share of the track) with the Tone meter look:

- **Track / fill**: `progressLook` from `looks/meter.ts` — a pill rail
  (`height` pt, `borderRadius: height / 2`, `tone-bg-muted`, clipped) with a
  tone fill (`borderRadius: height / 2`, 180ms background-color transition).
- **Tones**: `primary` → `tone-primary`, `accent` → `tone-accent-solid`,
  `success` / `warning` / `danger` / `info` / `ai` → `tone-<tone>-solid`.
- **Sizes**: `sm` 4pt, `md` 6pt (default), `lg` 10pt; `height` overrides with an
  explicit point thickness.
- **Header**: optional `label` on the left (`meterLabelStyle`: xs,
  `tone-ink-muted`) and value on the right (`meterValueStyle`: xs, 500,
  `tone-ink`, tabular numerals): the rounded percentage of `value / max`, or
  `valueLabel` verbatim (e.g. "12 of 16 MB"). The header shows when a `label` or
  `valueLabel` is given or `showValue` is true.
- **Indeterminate**: `progressLook` gives the indicator `w-1/3 animate-pulse
  motion-reduce:animate-none`; base `Progress` keeps the `progressbar` role and
  drops the value.

## Usage

```tsx
import { ToneProgress } from "nsh-tone";

<ToneProgress value={68} label="Import budget" />

<ToneProgress
  value={12}
  max={16}
  tone="success"
  label="Uploaded"
  valueLabel="12 of 16 MB"
/>

<ToneProgress indeterminate tone="accent" label="Connecting" />

<ToneProgress value={55} size="lg" tone="danger" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number` | `0` | Amount in `0..max`; values outside clamp to 0% / 100% |
| `max` | `number` | `100` | Scale upper bound; non-positive or non-finite falls back to 100 |
| `indeterminate` | `boolean` | `false` | Unknown extent: pulsing one-third segment, no reader value |
| `tone` | `ToneProgressTone` | `"primary"` | `primary` / `accent` / `success` / `warning` / `danger` / `info` / `ai` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Thickness 4 / 6 / 10pt |
| `height` | `number` | — | Explicit thickness overriding `size` |
| `label` | `string` | — | Header label above the track |
| `valueLabel` | `string` | — | Right-hand text replacing the percentage |
| `showValue` | `boolean` | true when determinate and `label` is given | Show the rounded percentage (or `…` while indeterminate if forced) |
| `accessibilityLabel` | `string \| null` | `label` | Reader name of the progressbar |
| `testID` | `string` | — | Root id; the base progress bar is `${testID}-bar` |
| `style` | `Live<ViewStyle>` | — | Extra root column style |
| `class` | `string` | — | Extra root classes |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Track | `tone-bg-muted`, height 4 / 6 / 10pt (or `height`), `borderRadius: height / 2`, clipped |
| Fill | `tone-primary` (primary), `tone-accent-solid` (accent), `tone-<tone>-solid` (semantic), rounded by height, 180ms color transition |
| Indeterminate | `w-1/3 animate-pulse motion-reduce:animate-none` |
| Label | `meterLabelStyle`: xs, `tone-ink-muted` |
| Value | `meterValueStyle`: xs, 500, `tone-ink`, tabular numerals |
| Header row | baseline-aligned row, `justifyContent: space-between`, `gap: 8`; root column `gap: 6` |

- Header text and bar styles are evaluated inside JSX, so theme switches
  recolour labels and values (`#505056ff` / `#09090bff` light →
  `#b4b4baff` / `#fafafaff` dark) and `tone` changes repaint the fill.

## Accessibility

- The base `Progress` is one `progressbar` with the 0–100 range; determinate
  values drive the indicator width and readers announce the percentage.
- While `indeterminate`, the bar keeps the role and range but has no value
  (browsers omit `aria-valuenow`); a pulsing segment marks activity and stops
  under reduced motion (`motion-reduce:animate-none`).
- `accessibilityLabel` names the bar (defaulting to `label`); the header text is
  visual and not repeated into the progressbar name.
- The bar takes no presses or keyboard focus; controls that start or stop the
  work stay outside it.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/progress.test.tsx` — 2 NSH tests (desktop `platform: "linux"`):
  - values / sizes / tones: `role:progressbar[Import budget]` exists with the
    68% header; label `#505056ff`, value `#09090bff`; bar heights 4 / 6 / 10 /
    14 (explicit); `max={10}` with value 3 shows `30%`; value 150 clamps to
    `100%`; custom `valueLabel` shows `12 of 16 MB`; `showValue={false}` shows
    only the label; indeterminate keeps `progressbar` with just its label, or
    its custom `…` text; pressing `+10` updates to `78%` and removes `68%`;
  - theme toggle: label and value colours switch `#505056ff` → `#b4b4baff` and
    `#09090bff` → `#fafafaff`.
- Screenshots: `docs/screenshots/progress/light.png`, `dark.png` (760×420;
  labelled demo bars, all seven tones and the three sizes).
- Demo: `gallery/src/demos/progress.tsx` (Tabs · Progress · Slider section) with
  `gallery/App.test.tsx` pressing `+10%` to reach 78%.
