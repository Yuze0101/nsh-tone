---
title: Thinking Shimmer
description: "ToneThinkingShimmer — Tone UI's inline reasoning/loading status label: 14pt/500 muted single-line truncated label whose per-character colors sweep muted → ink → muted over 1.8s, plus optional 13pt muted tabular elapsed `N.Ns` duration in a 6pt-gap centered row, static under reduced motion, inside a polite `role=\"status\"` live region; negative/non-finite elapsed values hidden, localized-safe text, zh/en docs, dark muted tokens."
order: 94
group: core
---

# Thinking Shimmer

`ToneThinkingShimmer` is Tone's inline shimmering status label for reasoning
or generation phases, composed on NSH from plain **View + Text** nodes (no
base component). It renders a 14pt/500 muted single-line truncated label and,
when a valid `elapsedSec` is given, a 13pt muted tabular duration (`N.Ns`)
beside it with a 6pt gap. The root is an inline status row (centered, content
up to its container) with `role="status"` and
`accessibilityLiveRegion="polite"`.

**Animation**: while motion is allowed, an `AnimatedValue` drives a 1.8s
loop; a soft muted → ink → muted highlight band travels from left to right
across the label's characters, each character being its own `Text` whose
color interpolates from the band's position. Under `reduceMotion()` the
animation stops and a single static muted `Text` is rendered instead.

**Label**: 14pt/500 (`text.caption`), line height 21, muted ink
(`tone-text-muted`), one line with ellipsis; `flexShrink: 1` and
`minWidth: 0` so a long label truncates while the elapsed value stays
readable.

**Elapsed**: `elapsedSec` is formatted as `${elapsedSec.toFixed(1)}s` when it
is a finite number ≥ 0 (e.g. `2.4` → `"2.4s"`, `0` → `"0.0s"`, `12` →
`"12.0s"`). Negative, `NaN`, `Infinity` and `undefined` hide the elapsed node
entirely. The elapsed text is 13pt/400 (`text.sm`), line height 19.5, muted
ink, tabular numerals (`fontVariant: ["tabular-nums"]`), non-shrinking.

```tsx
import { ToneThinkingShimmer } from "nsh-tone";

function Thinking() {
  return (
    <ToneThinkingShimmer
      text="Analyzing context and design tokens..."
      elapsedSec={2.4}
    />
  );
}
```

## API — ToneThinkingShimmer

`ToneThinkingShimmer` (default export; aliases `ThinkingShimmer`,
`ThinkingShimmerProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` | `string` | required | Shimmering status label shown during reasoning/generation |
| `elapsedSec` | `number` | — | Elapsed seconds rendered as `N.Ns`; negative/non-finite values are hidden |
| `class` / `className` | `string` | — | Extra root classes |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | Extra root style merged over the inline row (NSH addition) |
| `accessibilityLabel` | `string \| null` | — | Reader name override for the status region (NSH addition) |
| `testID` | `string` | — | Root `testID`; suffixes `-label` and `-elapsed` |

Test id suffixes: `-label` on the shimmer text and `-elapsed` on the duration
text.

## Look exports (`looks/thinking-shimmer.ts`)

- Types: `ThinkingShimmerLookOptions { style?: Live<ViewStyle | undefined> }`.
- Pure helper: `formatThinkingElapsed(elapsedSec?: number): string | null` —
  finite and `>= 0` → `${elapsedSec.toFixed(1)}s`, otherwise `null`.
- `thinkingShimmerLook(options)` returns:
  - `rootStyle` — row, alignItems center, gap 6, minWidth 0, merged `style`;
  - `labelStyle` — caption 14pt/500, line height 21, `tone-text-muted`,
    `numberOfLines: 1`, `textOverflow: "ellipsis"`, `flexShrink: 1`,
    `minWidth: 0`;
  - `elapsedStyle` — sm 13pt/400, line height 19.5, `tone-text-muted`,
    `fontVariant: ["tabular-nums"]`, `numberOfLines: 1`, `flexShrink: 0`.

## Behavior and accessibility

- **Status region**: the root is `role="status"` with
  `accessibilityLiveRegion="polite"`; without an override its accessible name
  composes the label and elapsed text (e.g. `"Analyzing context and design
  tokens... 2.4s"`). `accessibilityLabel` replaces the name without changing
  the visible text.
- **Reactive**: `text`, `elapsedSec`, `class`/`className` and `style` are read
  through reactive bindings, so updating the label or tick value updates the
  text and accessible name in place; toggling light/dark swaps the muted token.
- **Truncation**: in a constrained container the row keeps its width, the
  label row shrinks and clips to the remaining space (remaining on one 21pt
  line) and the elapsed value keeps its width; the row stays 21pt tall.
- **Reduced motion**: `reduceMotion()` stops the sweep and renders a single
  static muted label.
- **Theme**: the sweep's base and highlight tokens and the elapsed style read
  the theme reactively: light muted `#4c4c52ff`, dark muted `#b4b4baff`.

## Measurements (900pt desktop, linux platform, light, 420pt column)

- Main row (`text="Analyzing context and design tokens..."`, `elapsedSec=2.4`):
  root 420×21 at x=20, y=62; label 304×21 at x=20, y=62; elapsed 29×19 at
  x=330, y=63 (6pt after the label, vertically centered).
- Typography: label 14pt/500, line height 21; elapsed 13pt/400, line height
  19.5.
- No elapsed (`text="Thinking…"`): root 420×21 at x=20, y=97; no `-elapsed`
  node. `elapsedSec=0` renders `0.0s`; `-3`, `NaN` and `Infinity` hide it.
- Zh label `正在检索组件契约与对比度指标…` with `elapsedSec=1.25` renders
  elapsed `1.3s`; a labelled instance (`accessibilityLabel="Agent is
  thinking"`) reports role `status`, label and name `Agent is thinking`.
- Long label in a 240pt wrapper with `elapsedSec=12.34`: root 240×21 at x=20,
  y=342; label 198×21 at x=20, y=342 (single line); elapsed 36×19 at x=224,
  y=343 (`12.3s`), ending at the 260pt wrapper edge.
- Extra style (`paddingLeft: 10`, `marginTop: 6`) on a 420pt column:
  root 420×21 at x=20, y=383; label 112×21 at x=30, y=383; elapsed 29×19 at
  x=148, y=384 (`3.0s`).
- Reactive cycle to `"Checking component contracts and contrast ratios…"` /
  `12.0s`: root 420×21 at x=20, y=62; label 378×21 at x=20, y=62; elapsed
  36×19 at x=404, y=63; then `"Thinking"` / `0.4s`. Accessible name follows
  the new text and elapsed.
- Dark: elapsed color `#b4b4baff`; toggling back restores `#4c4c52ff`.

## Differences from Tone

- **Animation and color**: Tone's `.tone-shimmer-text` paints a 105deg
  `muted → ink → muted` `linear-gradient` with `background-clip: text`,
  220% background size and a 1.8s infinite background-position sweep. NSH
  does not animate gradient background positions or per-span colors inside
  one text, so the label is built as a row of single-character `Text` nodes
  whose animated colors interpolate the same 1.8s muted → ink → muted sweep.
  Under `reduceMotion()` the sweep stops and a single static muted `Text` is
  rendered. Character nodes are hidden from accessibility, and the root
  exposes the composed label + elapsed accessible name.
- **Element and layout**: a `View` row + label row (per-character `Text`) +
  elapsed `Text` instead of `span.inline-flex`; children are centered with a
  6pt gap, the row stretches in a column and sizes to content in a row, the
  label row shrinks with `flexShrink: 1`/`minWidth: 0` and clips on one 21pt
  line, and `alignSelf` is left to the parent.
- **Props and exports**: Tone's `text`, `elapsedSec` and `className` are kept
  (with `class` as an alias); NSH adds `style`, `accessibilityLabel` and
  `testID`. There is no `data-slot`/HTML `data-*` passthrough and no `key`
  prop; aliases `ThinkingShimmer`, `ThinkingShimmerProps` are exported.
- **Elapsed**: the same `toFixed(1)s` formatting and finite/non-negative guard
  as Tone; rendered through plain `Text` with tabular style.
