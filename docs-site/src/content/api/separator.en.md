---
title: Separator
description: "ToneSeparator — Tone UI's divider on a plain View: horizontal or vertical hairlines in subtle/default/strong weights, adjustable thickness, an optional centered label between two growing lines, and theme-reactive tokens."
order: 21
group: core
---

# Separator

`ToneSeparator` is a thin divider drawn on a plain `View` (no base separator
exists in `nsh/base`; bucket B composite) with the separator look in
`looks/surface.ts`:

- **Weights**: `subtle` uses `tone-border-subtle`, `default` `tone-border`,
  `strong` `tone-border-strong`; the line has `borderRadius: thickness / 2`.
- **Thickness**: `thickness` in points, default 1; non-positive or non-finite
  values fall back to 1; `style` is merged after the look and can override
  height/width.
- **Horizontal (default)**: a standalone line (`alignSelf: "stretch"`, height
  `thickness`) fills its container's width. With `label`, the root becomes a
  centered row (`gap: 10`) of two equal `flexGrow` lines around a 12pt, 500,
  `tone-ink-muted` label (e.g. "or continue with").
- **Vertical**: a `thickness`-wide line with `height: "100%"` and
  `alignSelf: "stretch"`, so it fills a sized row or fixed-height wrapper
  (parents without a height give it zero height). A `label` is ignored when
  vertical.
- **Accessibility**: NSH has no separator role in its accessibility vocabulary,
  so lines are decorative and carry no role; a `label` is ordinary text read in
  order. `accessibilityLabel` groups the divider into one accessible element
  named by that string when the line itself carries meaning.

## Usage

```tsx
import { ToneSeparator } from "nsh-tone";

<ToneSeparator />

<ToneSeparator tone="strong" thickness={2} />

<ToneSeparator label="or continue with" />

<View style={{ flexDirection: "row", alignItems: "center", height: 64, gap: 12 }}>
  <Text>Left</Text>
  <ToneSeparator orientation="vertical" />
  <Text>Right</Text>
</View>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Horizontal fills width; vertical fills parent height |
| `tone` | `"subtle" \| "default" \| "strong"` | `"default"` | Border token weight |
| `thickness` | `number` | `1` | Line thickness in points (≤ 0 or non-finite → 1) |
| `label` | `string` | — | Horizontal-only centered label between two lines |
| `accessibilityLabel` | `string \| null` | — | Groups and names the line for readers |
| `testID` | `string` | — | Root id; labeled lines `-line-start` / `-line-end`, label `-label` |
| `style` / `class` | style / class | — | Extra root style (merged after the look) / classes |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Subtle line | `tone-border-subtle`, rounded by half the thickness |
| Default line | `tone-border` (`#e8e8ebff` light, `#262629ff` dark) |
| Strong line | `tone-border-strong` (`#d4d4d8ff` light, `#3f3f44ff` dark) |
| Labeled row | row, centered, `gap: 10`; lines `flexGrow: 1` / `flexShrink: 1` |
| Label | `text.xs` 12pt, 500, `tone-ink-muted` (`#505056ff` → `#b4b4baff`), `flexShrink: 0` |
| Standalone horizontal | height `thickness`, `alignSelf: stretch`, line color |
| Standalone vertical | width `thickness`, `height: "100%"`, `alignSelf: stretch` |

- Colours and label style are read in JSX, so theme switches recolour the lines
  and label immediately.

## Accessibility

- The lines are decorative Views with no text and no role (NSH's role set has
  no separator); screen readers skip them.
- A `label` is a normal `Text` and reads as part of the content in order.
- Supplying `accessibilityLabel` marks the root `accessible` with that label,
  for cases where the divider separates meaningful regions.
- Nothing here is focusable or pressable.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/separator.test.tsx` — 2 NSH tests (desktop `platform: "linux"`):
  - horizontal: default `#e8e8ebff` at 300×1; subtle `#09090b0e`; strong
    `#d4d4d8ff`; `thickness={2}` → 2pt high; `style={{ height: 7 }}` overrides
    to 7pt; labeled row places the label between equal start/end lines (line
    ends before the label, label ends before the trailing line, widths within
    1pt), label `#505056ff` 12pt 500, lines `#e8e8ebff` 1pt and subtle
    `#09090b0e` 2pt; vertical fills a 64pt row at 1pt wide (`#e8e8ebff`), thick
    vertical is 3pt wide with `#d4d4d8ff`, a 24pt wrapper yields a 24pt vertical
    line and a vertical `label` renders no text;
  - theme toggle: default → `#262629ff`, strong → `#3f3f44ff`, label →
    `#b4b4baff`, vertical → `#262629ff`.
- Screenshots: `docs/screenshots/separator/light.png`, `dark.png` (760×240;
  subtle/default/strong weights, labeled row and vertical dividers).
- Demo: `gallery/src/demos/separator.tsx` (Status & Icons card); gallery tests
  check the demo line and "or continue with 或".
