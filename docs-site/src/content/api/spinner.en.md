---
title: Spinner
description: "ToneSpinner — Tone UI's circular loading indicator on a plain View: rotating ring with a 22% tint track and solid leading arc, 14/18/24pt sizes or explicit diameter, eight tones, labels beside or below and a busy progressbar role."
order: 25
group: feedback
---

# Spinner

`ToneSpinner` is a circular loading indicator drawn on a plain `View` (no base
Spinner; bucket B composite) with the look in `looks/spinner.ts`:

- **Ring**: a circle (`diameter` square, `borderRadius: diameter / 2`) whose
  border is `max(2, round(diameter / 8))` wide with a `22%` tint track
  (`alphaOf(tint, 0.22)`) and a solid `borderTopColor` arc in the tone. It
  rotates with Tailwind `animate-spin` unless `reduceMotion()` is on (then it
  stays a static ring).
- **Sizes**: `sm` 14pt (2pt border), `md` 18pt (2pt, default), `lg` 24pt (3pt),
  or an explicit `size` number in points (minimum 8; non-positive/non-finite
  falls back to 18; 32 uses a 4pt border).
- **Tones**: `primary` (`tone-ink`), `accent` (`tone-accent-solid`), `muted`
  (`tone-ink-muted`), and semantic ink tokens `tone-success-ink`,
  `tone-warning-ink`, `tone-danger-ink`, `tone-info-ink`, `tone-ai-ink`.
- **Label**: optional text beside the ring (`labelPlacement="end"`, default;
  row centered, gap 6pt for ≤14pt rings else 8pt) or below it (`"bottom"`;
  column centered, gap 6pt). Label text is 500 weight, `tone-ink-muted`, sized
  12pt (≤14), 13pt (≤20) or 15pt (>20).
- **Layout**: root `alignSelf: flex-start`; with no label the root is the ring
  footprint.

## Usage

```tsx
import { ToneSpinner } from "nsh-tone";

<ToneSpinner label="Loading…" />
<ToneSpinner size="sm" />
<ToneSpinner size="lg" tone="accent" label="Syncing" />
<ToneSpinner size={32} tone="success" label="Saving" labelPlacement="bottom" />
<ToneSpinner tone="danger" label="Retrying" accessibilityLabel="Retrying upload" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg" \| number` | `"md"` (18) | Ring diameter in points |
| `tone` | `ToneSpinnerTone` | `"primary"` | `primary` / `accent` / `muted` / `success` / `warning` / `danger` / `info` / `ai` |
| `label` | `string` | — | Visible text beside or below the ring |
| `labelPlacement` | `"end" \| "bottom"` | `"end"` | Label beside or below |
| `accessibilityLabel` | `string \| null` | `label` or `"Loading"` | Reader name of the progressbar |
| `testID` | `string` | — | Root id; ring `-ring`, label `-label` |
| `style` / `class` | style / class | — | Extra root style / classes |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Ring | `diameter × diameter`, `borderRadius: diameter / 2`, border `max(2, round(diameter / 8))` |
| Track / arc | border `alphaOf(tint, 0.22)`; `borderTopColor` tint |
| Tints | primary `tone-ink`; accent `tone-accent-solid`; muted `tone-ink-muted`; semantic `tone-<tone>-ink` |
| Rotation | `animate-spin` (omitted when `reduceMotion()` is on) |
| Label | 500 weight `tone-ink-muted`; 12 / 13 / 15pt by ring diameter |
| Root | `alignSelf: flex-start`; row gap 6/8 or column gap 6 |

- The ring and label read theme tokens in JSX, so a scheme toggle recolours
  the track, arc and label immediately.

## Accessibility

- The root is a `progressbar` marked `busy` (`accessibilityState.busy`), with
  no numeric value (indeterminate), named by `accessibilityLabel`, else the
  visible `label`, else "Loading". The ring is decorative.
- It takes no presses and no focus.
- Under reduced motion the rotating animation is dropped; the busy role still
  conveys activity to readers.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/spinner.test.tsx` — 2 NSH tests (desktop `platform: "linux"`):
  - sizes and layout: md 18×18 with border `[2,2,2,2]`; sm 14×14; lg 24×24
    with border `[3,3,3,3]`; explicit 32×32 with border `[4,4,4,4]`; label sizes
    12 / 13 / 15pt, `#505056ff`, 500 weight; end label sits right of the ring
    and vertically centered, bottom label sits below the ring and makes the
    root taller; accessibility: `progressbar`, label `Loading…`, `busy: true`;
    override name `Fetching data`; unlabeled defaults to `Loading`; light ring
    colours include success `#156f57ff`, danger `#bf2328ff`, AI `#524ec2ff` and
    muted `#505056ff`;
  - theme toggle: ring includes `#fafafaff` (primary), success `#1fd8a4ff`,
    danger `#ff9592ff`, AI `#b1a9ffff`; label `#b4b4baff`.
- Screenshots: `docs/screenshots/spinner/light.png`, `dark.png` (760×230;
  sizes, eight tones, bottom labels and unlabeled).
- Demo: `gallery/src/demos/spinner.tsx` (Status & Icons card); gallery tests
  check the small spinner ring.
