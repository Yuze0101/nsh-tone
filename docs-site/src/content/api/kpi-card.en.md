---
title: KPI Card
description: "ToneKpiCard — Tone UI's KPI / metric readout card (bucket B: View/Text + Canvas + ToneSkeleton): raised/subtle card surface, 14pt/500 muted label with status/icon/arrow trailing group, 25pt/600 tabular value with locale-aware number formatting or light hero telemetry numerals, semantic trend deltas (success/destructive/neutral with arrow or dash), comparison subtitle, 96×28 Canvas sparkline (line + gradient area + ringed end dot), goal target readout with 4pt progress track, secondary metric and footer rows, busy loading skeletons, clickable button and sanitized link variants, dark tokens and narrow layouts."
order: 87
group: core
---

# KPI Card

`ToneKpiCard` is Tone's dashboard metric tile, composed on NSH from
**View/Text + Canvas (2D sparkline) + ToneSkeleton + `nsh/base` Button/Link**.
The root is Tone's card surface: `tone-bg-card` fill, 1pt `tone-border` edge,
16pt continuous corners (`radii.lg`), the two-layer card shadow and `cardP`
(20pt) padding, with no default gap — children stack on explicit margins.
`variant="subtle"` switches to `tone-bg-subtle`, a 1pt `tone-border-subtle`
edge and no shadow; `outline` and `ghost` pass through to the card recipes.

**Header**: a space-between row (gap 8) with the label on the left — 14pt/500
(`caption`), line height `1.5 × caption` (21), `tone-ink-muted`,
single line truncated — and an optional non-shrinking trailing group (gap 6,
row centred): the `status` slot (JSX, e.g. a `ToneBadge`), the `icon` (a
bundled icon name drawn 16pt in `tone-ink-faint`, or custom JSX in a
13pt-free shrink-0 box), and for interactive cards a 13pt `arrow-up-right`
(`tone-ink-faint`; `tone-ink` while hovered, nudging 2pt up-right
on hover unless reduced motion).

**Value row** (8pt below the header, tabular): a `minWidth: 0`, shrinkable
left column and a right-pinned sparkline. The value is `tone-text-2xl` (25pt)
/ 600 / line-height 1 / ink with display tracking (−0.024em English,
−0.004em Chinese; −0.6pt / −0.1pt at 25pt). `appearance="hero"` switches to
Tone's light telemetry numerals: font-weight 300 (`weights.light`), tracking
−0.04em, line-height 0.96 and a fluid size
`clamp(2.25rem, 1.9rem + 1.4vw, 3.25rem)` (36–52pt) computed from
`windowSize().width` — 43pt at 900pt, 36pt at 390pt.

**Formatting**: numbers are comma-grouped with fixed `decimals` (`0–20`) or
up to 3 fraction digits by default, U+2212 (`−`) for non-zero negatives and
`"—"` for non-finite values (`NaN`, `±Infinity`); values that round to zero
drop the minus. Prefix and suffix wrap both numeric and string values. This
is `formatKpiNumber` / `formatKpiValue` (a deterministic, Intl-free port of
Tone's `formatToneNumber` for the KPI options).

**Delta** (if `delta` or `comparison`): an 8pt-gap wrapping row inside the
value column. `delta` is 13pt/500 tabular, line-height 13 with a 13pt icon
(2pt gap): `arrow-down-right` when the trimmed delta starts with `-` or `−`,
`arrow-up-right` when it starts with `+`, otherwise by tone (destructive →
down, neutral → a 9×1.5pt dash, success → up). Colours:

| `deltaTone` | text | icon |
|---|---|---|
| `success` (default) | `tone-ink-secondary` | `tone-ink-secondary` |
| `destructive` / `danger` | `tone-danger-ink` | `tone-danger` |
| `neutral` | `tone-ink-muted` | `tone-ink-faint` |

`comparison` is a 13pt muted subtitle on the same row (`1.5 × sm` = 19.5).

**Sparkline**: `sparkline` with at least 2 values draws a 96×28 Canvas
(2pt padding, right-pinned, shrink 0; hidden for shorter arrays). Geometry is
computed on a 96×28 viewBox with flat series centred; the Canvas draws the
area path with a vertical gradient (`alphaOf(stroke, 0.24)` → 0), the 1.6pt
round-capped line, then a 2.2pt end dot filled with the stroke colour and a
1.2pt backing ring (`tone-bg-card`, or `tone-bg-subtle` for subtle cards).
Stroke: destructive → `tone-danger`, neutral → `tone-ink-muted`,
success → `tone-ink`. Tokens are read inside `draw`, so theme switches redraw.

**Target**: 12pt below the value row, a 6pt-gap column: a tabular 13pt
readout row (space-between, gap 8) and a 4pt pill track. Non-finite
`current` counts as 0; non-positive/non-finite `goal` counts as 0 (0%).
The left text is `target.label` or the default `current / goal` (formatted
without fixed decimals). With a label, the right side prefixes the muted
ratio (500, 6pt end margin) before the percent. The percent is
`Math.round(rawPct)%` — unclamped, so 120% shows `120%` — with a 12pt `check`
icon in `tone-ink-secondary` when `current >= goal` (and
`goal > 0`); `showPercent` defaults to true. The track is `tone-bg-muted`
with a `tone-primary` fill scaled from the left (`scaleX`, `transformOrigin:
"left center"`, `transform` transition 220ms, dropped under reduced motion).

**Secondary metric and footer**: 12pt below the previous block, each a 1pt
`tone-border-subtle` top hairline + 10pt padding. `secondaryMetric` is a
baseline space-between row (gap 8): 13pt muted truncated label and a
non-shrinking 13pt/500 tabular `tone-ink-secondary` value (string,
number or JSX). `footer` is 13pt muted text (string/number) or custom JSX
inside `-footer`.

**Loading**: `loading` replaces the body with a 12pt-gap skeleton column:
header row (96×14 label + 16×16 icon), value row (112×28 value + 56×20 delta),
a full-width 4pt pill track when `target` is set and a 75%-wide 14pt block
when `secondaryMetric` or `footer` is set, all `ToneSkeleton` rects with
`tone-radius-sm` (pulsing; dropped under reduced motion). The plain root
becomes `role="status"` with `accessibilityState.busy = true` and the
accessible name `Loading <label>` (zh `<label> 加载中`). Loading can toggle
reactively.

**Interactive**: `onClick` renders the root as an `nsh/base` Button (role
`button`; hover edge `tone-border-hover` + `shadowSm`, 0.99 press scale, focus
ring) and shows the header arrow. A safe `href` (`#`, `?`, `./`, `../`, `/`
except `//` and `/\`, or `http:`, `https:`, `mailto:`, `tel:`) renders a
`nsh/base` Link (role `link`, opened with the system handler; `onClick` also
fires). Unsafe schemes (`javascript:`, `//host`, `data:`, …) are dropped: with
`onClick` the card becomes a Button, without it a plain card that still shows
the arrow (Tone parity).

**Accessibility**: labels, values, deltas, readouts and slots are plain
Text/View nodes composing a root accessible name (or `accessibilityLabel`
replaces it). The target track is `role="progressbar"` with
`accessibilityValue { min: 0, max: 100, now: round(clampedPct), text:
"<now>%" }` and label `target.label ?? "<label> progress"` (zh
`"<label> 进度"`). The loading status exposes busy state and its localized
label.

```tsx
import { ToneKpiCard } from "nsh-tone";

function Metrics() {
  return (
    <ToneKpiCard
      label="Active Docs"
      value={1482}
      delta="+1.83%"
      deltaTone="success"
      comparison="vs last 30d"
      icon="file-text"
      sparkline={[12, 15, 13, 18, 17, 22, 20, 26]}
      target={{ current: 1482, goal: 2000, label: "Quarterly goal" }}
      secondaryMetric={{ label: "Weekly growth", value: "6.4%" }}
      footer="Updated 2 min ago"
    />
  );
}
```

## Types

```ts
export type ToneKpiCardDeltaTone = "success" | "destructive" | "danger" | "neutral";
export type ToneKpiCardAppearance = "default" | "hero";
export type ToneKpiCardVariant = "default" | "raised" | "outline" | "subtle" | "ghost";
export type ToneKpiCardDeltaIcon = "up" | "down" | "flat";

export interface ToneKpiCardTarget {
  current: number;
  goal: number;
  label?: string;
  showPercent?: boolean;
}

export interface ToneKpiCardSecondaryMetric {
  label: string;
  value: string | number | JSX.Element;
}
```

## API — ToneKpiCard

`ToneKpiCard` (default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Metric name (14pt/500 muted) |
| `value` | `number \| string` | required | Core value; numbers are formatted, strings rendered as-is |
| `prefix` / `suffix` | `string` | — | Text before / after the value |
| `decimals` | `number` | — | Fixed fraction digits (0–20); default up to 3 |
| `delta` | `string` | — | Trend delta label |
| `deltaTone` | `"success" \| "destructive" \| "danger" \| "neutral"` | `"success"` | Delta colour and fallback arrow direction (`danger` aliases `destructive`) |
| `comparison` | `string` | — | Comparison subtitle next to the delta |
| `sparkline` | `ReadonlyArray<number>` | — | Trend samples; draws when length ≥ 2 |
| `sparklineAnimate` | `boolean` | `false` | Accepted for parity; NSH draws the final sparkline |
| `icon` | `ToneIconName \| JSX.Element` | — | Header icon (bundled name → 16pt faint; JSX as given) |
| `status` | `JSX.Element` | — | Top-right header slot (e.g. ToneBadge) |
| `target` | `ToneKpiCardTarget` | — | Goal readout + 4pt progress track |
| `secondaryMetric` | `ToneKpiCardSecondaryMetric` | — | Secondary row above a hairline |
| `footer` | `string \| number \| JSX.Element` | — | Footer slot above a hairline |
| `onClick` | `() => void` | — | Makes the card a pressable button |
| `href` | `string` | — | Makes the card a sanitized link |
| `appearance` | `"default" \| "hero"` | `"default"` | 25pt/600 display or light fluid telemetry numerals |
| `variant` | `ToneKpiCardVariant` | `"default"` | `default` → raised; `subtle` → recessed fill; `outline`/`ghost` pass through |
| `animateNumber` | `boolean` | `true` | Accepted for parity; NSH renders statically |
| `loading` | `boolean` | `false` | Busy status + skeleton rows |
| `locale` | `string` | NSH `locale()` | Copy locale for loading/progress labels (`zh*` → Chinese) and zh display tracking |
| `accessibilityLabel` | `string \| null` | — | Accessible name override |
| `class` / `className` | `string` | — | Extra root classes |
| `style` | `ViewStyle` | — | Merged over the root style |
| `testID` | `string` | — | Root `testID`; suffixes listed below |

Test id suffixes: `-header`, `-label`, `-trailing`, `-status`, `-icon`,
`-arrow` (`-arrow-glyph`), `-value-row`, `-value-block`, `-value`,
`-delta-row`, `-delta` (`-delta-icon`, `-delta-glyph` / `-delta-bar`,
`-delta-text`), `-comparison`, `-sparkline`, `-target` (`-target-row`,
`-target-label`, `-target-value`, `-target-ratio`, `-target-percent`,
`-target-check`, `-target-percent-text`, `-target-bar`, `-target-fill`),
`-secondary` (`-secondary-label`, `-secondary-value`), `-footer`
(`-footer-text`), `-loading-header`, `-loading-value`, `-skeleton-label`,
`-skeleton-icon`, `-skeleton-value`, `-skeleton-delta`, `-skeleton-target`,
`-skeleton-extra`.

## Look exports (`looks/kpi-card.ts`)

- Types: `ToneKpiCardDeltaTone`, `ToneKpiCardAppearance`,
  `ToneKpiCardVariant`, `ToneKpiCardDeltaIcon`, `KpiSparklineGeometry`,
  `KpiNumberOptions`, `KpiCardLookOptions { appearance?, variant?, deltaTone?,
  interactive?, loading?, zh?, style? }` (all Live where applicable).
- Pure helpers: `formatKpiNumber(value, { decimals?, locale?, fallback? })`,
  `formatKpiValue(value, { prefix?, suffix?, ... })`,
  `kpiDeltaIcon(delta?, tone?)` → `"up" | "down" | "flat"`,
  `kpiSparklineGeometry(values)` → `{ width, height, linePath, areaPath,
  last }` or null, `kpiHeroFontSize(viewportWidth)`, constants
  `KPI_SPARKLINE_WIDTH = 96`, `KPI_SPARKLINE_HEIGHT = 28`.
- `kpiCardLook(options)` returns: `isSubtle`; `rootStyle` (card surface +
  column, gap 12 while loading else 0, subtle edge override, merged style);
  `hoverStyle`, `activeStyle`, `focusVisibleStyle`, `disabledStyle`;
  `headerStyle`, `labelStyle`, `trailingStyle`, `iconWrapStyle`,
  `arrowStyle(hovered)`; `valueRowStyle`, `valueBlockStyle`,
  `valueTextStyle` (hero or display sizes); `deltaRowStyle`, `deltaStyle`,
  `deltaTextStyle`, `deltaIconTint`, `deltaIconBoxStyle`, `deltaBarStyle`,
  `comparisonStyle`; `sparklineStyle`; `targetStyle`, `targetRowStyle`,
  `targetLabelStyle`, `targetValueStyle`, `targetRatioStyle`,
  `targetPercentStyle`, `targetPercentTextStyle`, `trackStyle`,
  `fillStyle(ratio)`; `secondaryStyle`, `secondaryLabelStyle`,
  `secondaryValueStyle`, `secondaryValueWrapStyle`; `footerStyle`,
  `footerTextStyle`; `loadingHeaderStyle`, `loadingValueStyle`.

## Behavior and accessibility

- **Number formatting**: deterministic comma grouping (no `Intl` dependency),
  U+2212 minus, `decimals` clamp 0–20, non-finite → fallback `"—"`.
- **Reactive props**: `loading`, `value`, `delta`, `sparkline` and `target`
  read reactively; toggling loading swaps content and the status role/label
  in place, and a range switch in the gallery demo updates the value, delta,
  sparkline and target progress live.
- **Target clamping**: percentages are shown unclamped (`120%`) while the bar
  and `progressbar` `now` clamp to 0–100; a reached goal adds the check icon.
- **Hover/focus**: interactive cards use the card hover edge + `shadowSm`;
  the arrow shifts 2pt up-right unless reduced motion; press scale 0.99.
- **Dark theme**: card, subtle fill, hairlines, text, delta colours, bar
  track/fill and sparkline strokes all read theme tokens at draw time.

## Measurements (900pt desktop, linux platform, light; narrow 390×900)

- Main card (420pt wide): x=20, y=116, 420×251; fill `#ffffffff`, edge
  `#e8e8ebff`, corners `[16,16,16,16]`, two-layer shadow. Header 378×22 at
  x=41, y=137; label 303×21 at x=41, y=138; trailing 67×22 at x=352, y=137
  (badge 45×22, icon 16×16 at x=403, y=140). Value row 378×53 at x=41, y=167;
  value 145×25; delta row 145×20 at y=200 (delta 58×13 at y=203: icon 13×13,
  text 43×13 at x=56); comparison 79×20 at x=107, y=200; sparkline 96×28 at
  x=323, y=192. Target 378×29 at y=232: row 378×19, label 348×19, percent
  22×19 at x=397, bar and fill 378×4 at y=257 (corners 9999, fill
  `#09090bff`). Secondary 378×31 at y=273 (label 93×20, value 29×20 at
  x=390, y=284); footer 378×30 at y=316 (text 378×19 at y=327). Hairlines
  `#09090b0e`. Label 14/500 lh 21 `#505056ff`; value 25/600 lh 25 tracking
  −0.6 `#09090bff`; delta 13/500 lh 13 `#323236ff`; comparison 13 lh 19.5
  `#505056ff`; target label muted, percent 13/600 `#09090bff`; secondary
  value 13/500 `#323236ff`; footer 13 muted. Composed name: `Active Docs
  Live 1,482 +1.83% vs last 30d 1,482 / 2,000 74% Weekly growth 6.4% Updated
  2 min ago`; bar role `progressbar`, label `Active Docs progress`, value
  `74%`.
- Formatting card positions/heights: `$1,234.50 USD` 420×117, `1,234.568`
  420×96, `−12.3 ms` 420×96, `—` 420×96, `12ms` 420×96, `0` 420×96,
  `37 ms` 420×124, `0.42%` 420×117. Destructive delta `#bf2328ff`, neutral
  `#505056ff` with 9×1.5pt dash `#64646bff`; a 1-sample sparkline is hidden.
- Subtle card: 420×99 at y=1722, fill `#fafafaff`, edge `#09090b0e`, no
  shadow. Hero card: 420×133 at y=1577, value 119×41 at x=41, y=1627, delta
  row at y=1676; 43pt/300, lh 41.28, tracking −1.72.
- Targets: label variant 420×138 at y=1833 (row 378×19, label 249×20 at
  x=41, ratio 93×20 at x=298, percent 22×20 at x=397, bar at y=1946);
  reached 420×137 at y=1983 (label 325×19, value 45×19 at x=374, check
  12×12 at x=374, y=2074, percent text 29×19 at x=390, bar value `100%`,
  text `120%`); no-percent 420×138 at y=2132 (ratio 51×20, no percent);
  zero goal 420×137 at y=2282 (`5 / 0`, `0%`, bar `0%`).
- Loading: 420×140 at y=3185 (header 378×16 at y=3206, label skeleton 96×14
  at y=3207, icon skeleton 16×16 at x=403, y=3206; value row at y=3234 with
  value skeleton 112×28 and delta skeleton 56×20 at x=363, y=3242; target
  skeleton 378×4 at y=3274; extra skeleton 284×14 at y=3290, fill
  `#09090b0b`); no text nodes, role `status`, busy true, label `Loading
  Active Docs`. zh loading 420×98 (`活跃文档 加载中`, no target/extra
  skeletons). Toggle card switches 420×138 ↔ 420×114 reactively.
- zh card: 420×158 at y=3597, value tracking −0.1, bar label `活跃文档 进度`,
  value `64%`. Minimal card: 420×96 at y=3767, no delta/target/secondary/
  footer nodes.
- Interactive: click card 420×117 at y=2431 with arrow 13×13 at x=406,
  y=2456 and label 357×21 at x=41; hover edge `#717176ff` + shadow layer
  blur 10; presses increment opens. Link card 420×96 role `link`; unsafe
  `javascript:` card 420×98 no role with arrow; unsafe `//` + onClick is a
  button. JSX slots: icon glyph 8×17 at x=411, y=2907; secondary value badge
  58×22 at x=361, y=3090; footer 378×28 at y=3124 with text at y=3135.
- Dark: card `#171719ff` / edge `#262629ff`; subtle `#121213ff` /
  `#ffffff0f`; label `#b4b4baff`, value `#fafafaff`, delta `#d4d4d8ff`,
  destructive `#ff9592ff`, neutral `#b4b4baff`, secondary value `#d4d4d8ff`;
  switching back restores light tokens.
- Narrow (390pt): card 358×269 at x=16, y=45; header/label 316×21 at x=37,
  y=66; value row 316×52 at y=95 with value block 202×52 and sparkline 96×28
  at x=257, y=119; delta row 202×19 at y=128; target 316×30 at y=159 (label
  truncated to 129×20; ratio + percent 179×20 at x=174; bar 316×4 at y=185);
  secondary 316×30 at y=201 (label 151×19, value 72×19 at x=281, y=212);
  footer 316×50 at y=243 (text wraps 316×39 at y=254); hero 358×127 at y=326
  with value 99×35 at x=37, y=376 — 36pt/300, lh 34.56, tracking −1.44.

## Differences from Tone

- **`animateNumber` is static**: Tone animates values with `ToneRollingNumber`
  (NumberFlow); NSH has no rolling-number primitive yet, so the final value is
  rendered as Text. `animateNumber` is accepted for API parity.
- **`sparklineAnimate` is static**: NSH draws the final sparkline (area, line
  and end dot) without the opt-in ≤220ms path-length draw-in.
- **Canvas instead of inline SVG**: the sparkline is an NSH `Canvas` drawing
  with `Path2D`/gradients and tokens read inside `draw`; the end-dot backing
  ring is painted instead of an SVG stroke, and the neutral dash is a 9×1.5pt
  View because `minus` is not in the bundled icon subset.
- **Arrow tint motion**: the arrow nudges with a `transform` transition; its
  tint snaps from faint to ink (a Canvas icon redraw) rather than CSS colour
  transition.
- **Target progress value**: `accessibilityValue` also supplies a `text`
  `"<now>%"` so NSH exposes the clamped percentage as the progressbar's
  readable value; Tone relies on `aria-valuenow`.
- **Locale tracking**: Tone's `[lang="zh"]` tokens narrow display tracking to
  −0.004em; NSH reads the `locale` prop / NSH `locale()`.
- **Container and props**: no HTML attribute passthrough (`...rest`, `ref`,
  `data-*`); explicit `accessibilityLabel`, `style`, `class`/`className`,
  `testID` derivation; no `key` prop. JSDoc and aliases (`KpiCard`) are not
  exported as duplicate names.
