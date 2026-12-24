---
title: Button
description: ToneButton — Tone UI's button rebuilt natively on nsh/base Button, with 6 variants, 8 sizes, icons, loading/selected/disabled states and accessibility semantics.
order: 1
group: core
---

# Button

`ToneButton` rebuilds Tone UI's button for NSH. Behavior comes entirely from
`nsh/base`'s `Button` (presses, keyboard activation, disabled, selected, busy,
the button role, hit slop); appearance comes from `buttonLook` / `buttonLabel` /
`buttonGlyph` in `packages/tone/src/looks/button.ts`. Every color is a `tone-*`
theme token or a `finishes.ts` bevel shadow — color literals are forbidden by
`tests/look-guard.test.ts`.

## Usage

```tsx
import { ToneButton } from "nsh-tone";

<ToneButton label="Save" variant="primary" onPress={() => save()} />
<ToneButton label="Cancel" variant="secondary" size="sm" />
<ToneButton label="New" variant="accent" icon="plus" />
<ToneButton label="Delete" variant="destructive" />
<ToneButton variant="ghost" size="icon" icon="search" accessibilityLabel="Search" />
<ToneButton label="Saving" loading />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | — | Visible label; icon-only buttons need `accessibilityLabel` |
| `children` | `JSX.Element` | — | Custom content replacing the default label row |
| `variant` | `"primary" \| "accent" \| "secondary" \| "ghost" \| "destructive" \| "link"` | `"primary"` | Semantic variant |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"md"` | Size step (separate pointer/touch heights) |
| `icon` | `ToneIconName` | — | Leading icon from the bundled Lucide subset |
| `trailingIcon` | `ToneIconName` | — | Trailing icon (hidden while loading) |
| `loading` / `busy` | `boolean` (may be a live getter) | `false` | Loading: spinner, refuses presses, `aria-busy`, no dim |
| `disabled` | `boolean` | `false` | Disabled: no presses, 45% opacity, reported disabled |
| `selected` | `boolean` | `false` | Selected/current state (reported selected, selected shade) |
| `fullWidth` | `boolean` | `false` | `alignSelf: stretch` to fill its row |
| `accessibilityLabel` | `string \| null` | `label` | Screen-reader name (required for icon-only) |
| `accessibilityHint` | `string \| null` | — | Screen-reader hint |
| `style` | `ViewStyle` (live) | — | Extra style (margin, flex, width) |
| `class` | `string` | — | Extra Tailwind classes appended after the look's |
| `testID` | `string` | — | Test identifier |
| `onPress` / `onPressDown` / `onPressUp` | `() => void` | — | Press callbacks (from `nsh/base` `Button`) |

## Variants and tokens

| variant | Rest fill | Label | Hover / pressed |
|---|---|---|---|
| `primary` | `tone-primary` + `tone-bevel-primary` | `tone-ink-on-primary` | `tone-primary-hover` → `tone-primary-active` + `tone-bevel-pressed`, scale 0.98 |
| `accent` | `tone-accent-solid` + `tone-bevel-solid` | `tone-ink-on-accent` | `tone-accent-solid-hover` → `tone-accent-active` |
| `secondary` | `tone-bg-surface`, 1px `tone-border-strong`, `shadow-xs` | `tone-ink` | `tone-bg-hover` → `tone-bg-active` |
| `ghost` | transparent | `tone-ink-secondary` | `tone-bg-hover` → ink 8.5% |
| `destructive` | `tone-danger-solid` + `tone-bevel-solid` | `tone-ink-on-danger` | `tone-danger-solid-hover` |
| `link` | transparent | `tone-accent-ink` | no fill (text action) |

- **Sizes**: pointer desktop `xs/sm = control-h-sm − 4 (28pt)`, `md = control-h-md − 4 (32pt)`,
  `lg = control-h-lg − 4 (38pt)`; touch screens (iOS/Android) use the full `control-h-*`
  heights (32 / 36 / 42pt). Font sizes `sm 13 / md 14 / lg 15`, radii `sm`/`md` steps —
  all follow `ToneThemeScope` density, radius and font-size axes. On touch, `hitSlop`
  widens the target to 44pt.
- **Press**: scale 0.98 over `tone-dur-micro` (110ms) `out`; reduced/instant motion
  (system `reduceMotion()` or `ToneThemeScope motion`) lands at once.
- **Focus**: keyboard focus-visible uses `toneFocusShadow()`: 2pt bg ring + 4pt accent
  ring + 6pt 18–22% accent halo.
- **Loading**: the spinner is a token-tinted ring that stops spinning under
  `reduceMotion()`; the label stays readable, presses are refused and opacity stays 1.

## Accessibility

- Always role `button` (from `nsh/base` `Button`); `label` becomes `accessibilityLabel`.
- Both `disabled` and `loading`/`busy` refuse presses; loading reports `busy` and disabled.
- `selected` is reported as selected. Icon-only buttons must pass `accessibilityLabel`.
- Keyboard: Tab focuses, Space/Return activate (base behavior).

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (scans `packages/tone/src/ui`).
- Component tests: `tests/components/button.test.tsx` — 4 NSH tests covering light colors
  of all 6 variants, the size ladder (touch 32/36/42 and desktop 28/32/38), icon-button
  layout, press counting, disabled/loading/selected semantics, the accessibility tree
  and token updates after light/dark switches.
- Screenshots: `docs/screenshots/button/light.png`, `dark.png` (760×480 real web target
  render via `node scripts/screenshot.ts --target web`).
- Demo: `gallery/src/demos/button.tsx`, shown in the gallery's Buttons section.
