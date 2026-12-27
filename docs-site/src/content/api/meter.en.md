---
title: Meter
description: "ToneMeter — Tone UI's scalar gauge on NSH View + looks/meter.ts meterGaugeLook: a 13pt/500 label and 13pt/600 tabular readout, a 6/10/14pt pill track (tone-bg-muted), semantic fill families (neutral/accent/info/success/warning/destructive/ai plus usage/completion threshold maps), 2–24 segments cut by a transparent mask, threshold ticks extending 3pt above and below the track with a labelled legend, format/formatValue readouts, min/max clamping and a progressbar accessible value."
order: 52
group: core
---

# Meter

`ToneMeter` is Tone's scalar measurement gauge (quota, capacity, score — a
non-interactive readout): a header row with a 13pt/500
`tone-ink-secondary` label on the left and a 13pt/600 `tone-ink` tabular
value on the right, above a `tone-bg-muted` pill track filled with a
semantic tone and optional threshold ticks and legend. Visuals come from
`meterGaugeLook` and `meterGaugeFill` in `looks/meter.ts`; the gauge is
built directly from NSH `View`/`Text` (not the base `Progress`, which is a
task-progress bar, whereas a meter is a scalar gauge with `min/max`,
threshold colours and ticks).

- **Root layout**: `width: "100%"`, `minWidth: 0`, vertical `gap: 6`; the
  header row is a centered `space-between` row with `gap: 8`. The label is
  single-line clipped; the readout does not shrink (`flexShrink: 0`). With
  no `label` and `showValue` true (the default) the header still renders an
  empty placeholder so the readout stays right-aligned; with
  `showValue={false}` and no `label` the header is omitted entirely.
- **Readout**: `showValue` defaults to `true`. Priority:
  `formatValue(clamped, percent)` → `format` (`Intl.NumberFormatOptions`;
  when `Intl.NumberFormat` is available it formats the clamped `value` with
  the `locale` — `zh` → `zh-CN` — otherwise falls back to a simple
  `maximumFractionDigits`/integer formatter) → default rounded percentage
  `"{pct}%"`. `percent = round((clamped - min) / safeSpan * 100)` and
  `safeSpan = max > min ? max - min : 100`. Tone's rolling-number animation
  is not implemented (the integer percentage is shown directly).
- **Track and fill**: sizes `sm` **6pt** / `md` **10pt** (default) / `lg`
  **14pt**; the track is 100% wide with `overflow: hidden` and
  `tone-bg-muted` (light `#09090b0b`, dark `#ffffff13`), radius **9999**
  (pill) unsegmented or `radii.sm` **6pt** when segmented. The fill is a
  child of the same height and radius with `width: "100%"` and
  `transform: scaleX(ratio)` (`ratio = clamp((clamped - min) / safeSpan, 0,
  1)`, `transformOrigin: "left center"`) in the resolved semantic colour,
  transitioning `transform`/`background-color` over 220ms (honours the
  reduced/instant motion axes). Because it uses `scaleX`, the indicator's
  layout width always equals the track width while its visual width scales
  by the ratio (matching Tone's GPU `scaleX`).
- **Semantic colours and threshold maps**: `neutral` → `tone-primary`;
  `accent` → `tone-accent`; `info` → `tone-info`; `success` →
  `tone-success`; `warning` → `tone-warning`; `destructive` →
  `tone-danger`; `ai` → `tone-primary`. The special `tone="usage"` (higher
  is critical) maps `pct >= 90` → `destructive`, `>= 70` → `warning`, else
  `success`; `tone="completion"` (higher is healthier) maps `pct >= 75` →
  `success`, `40–74` → `warning`, else `destructive`. `min` defaults to 0,
  `max` to 100; `value` is clamped to `[min, max]` and a non-finite value
  is treated as `min`.
- **Segments (`segments`)**: a finite value is rounded and clamped to
  **2–24**; 0 means no segments. Segments use a `maskImage` on the track —
  `linear-gradient(to right, …)` — cutting transparent notches through
  track and fill at each segment boundary (surface-agnostic) and switching
  both to 6pt corners. Tone uses `calc(x% ± 1px)` for exact 1px notches;
  NSH's gradient parser accepts percentages or lengths (no `calc`), so this
  approximates the 1pt notch with a **0.25%** band (~1.2pt on a 480pt
  track).
- **Thresholds (`thresholds`)**: each `{ value, tone?, label? }` gets a
  `pct` clamped to 0–100; only thresholds with `0 < pct < 100` are kept. The
  track wrapper is positioned relative; ticks are absolutely placed at
  `left: "{pct}%"` with `width: 2`, `top/bottom: -3` (3pt beyond the track
  above and below), `borderRadius: 9999`, colour mapped from `tone`
  (default `neutral`), and `transform: translateX(-50%)` to center. The
  tick layer is hidden from assistive tech
  (`accessibilityElementsHidden`) and ignores pointers. Thresholds with a
  `label` render in the legend row below: right-aligned, wrapping, `gap:
  12`, each a 2×10pt swatch plus 13pt `tone-ink-muted` tabular text.
- **Accessible value**: the root is `role="progressbar"` with
  `accessibilityValue` `{ min, max, now: clamped }` and, when `showValue`
  is true, `text` equal to the displayed readout (`"68%"` or the
  `formatValue` result). Accessible-name priority: `accessibilityLabel` →
  `ariaLabel` → `"aria-label"` → `label` → `"仪表"` when `locale` starts
  with `zh`, else `"Meter"`.
- **Differences from Tone**: NSH's `AccessibilityRole` has no `meter`, so
  the root role is `progressbar` (with min/max/now/value text); no rolling
  number animation (static integer percentage); segment notches use a
  0.25% approximation rather than 1px `calc`; `locale` is a string prop
  rather than Tone's global locale (it only affects the default name and
  the `Intl` tag); `format` falls back to a simple formatter when `Intl` is
  unavailable; `ref`/`className` are not exposed (use `class`). Extra
  props: `accessibilityLabel`, `testID`, `style`, `class`.

## Usage

```tsx
import { signal } from "nsh";
import { ToneMeter } from "nsh-tone";

const usage = signal(68);

<ToneMeter
  testID="volume"
  value={usage()}
  max={100}
  tone="usage"
  label="Persistent volume"
  showValue
/>;

// Small track, completion thresholds and legend, custom readout
<ToneMeter
  value={72}
  tone="completion"
  size="sm"
  label="Rollout"
  thresholds={[
    { value: 40, tone: "warning", label: "40%" },
    { value: 75, tone: "success", label: "75%" },
  ]}
/>;

// Segmented (5 parts), lg 14pt, custom formatValue
<ToneMeter
  value={50}
  min={0}
  max={200}
  size="lg"
  segments={5}
  tone="accent"
  label="Segmented"
  formatValue={(v, p) => `${v} of 200 · ${p}%`}
/>;

// Number formatting, hidden readout, bare ticks and a Chinese default name
<ToneMeter value={1234.5} max={2000} tone="info" label="Quota" format={{ maximumFractionDigits: 1 }} />;
<ToneMeter value={42} showValue={false} ariaLabel="Bare gauge" thresholds={[{ value: 50, tone: "warning" }]} />;
<ToneMeter value={42} locale="zh" showValue />; // accessible name "仪表", readout "42%"
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | — | Current reading; clamped to `[min, max]`, non-finite treated as `min`. |
| `min` | `number` | `0` | Scale lower bound. |
| `max` | `number` | `100` | Scale upper bound; when `max <= min` the span is 100. |
| `label` | `string` | — | Left header label. |
| `showValue` | `boolean` | `true` | Whether to show the right readout (the header still shows it without a label). |
| `format` | `Intl.NumberFormatOptions` | — | Number format for the readout (`formatValue` wins). |
| `formatValue` | `(value: number, percent: number) => string` | — | Custom readout text. |
| `tone` | `"neutral" \| "accent" \| "info" \| "success" \| "warning" \| "destructive" \| "ai" \| "usage" \| "completion"` | `"neutral"` | Fill family; `usage` high-is-critical, `completion` high-is-healthy. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Track height 6 / 10 / 14pt. |
| `segments` | `number` | — | Discrete segment count (clamped to 2–24) cut by a transparent mask. |
| `thresholds` | `ReadonlyArray<ToneMeterThreshold>` | — | Thresholds `{ value, tone?, label? }`: ticks and optional legend. |
| `ariaLabel` | `string` | — | Accessible name without a `label` (default `"Meter"`/`"仪表"`). |
| `"aria-label"` | `string` | — | Tone-compatible alias for `ariaLabel`. |
| `accessibilityLabel` | `string \| null` | — | Accessible name (highest priority). |
| `locale` | `string` | `"en"` | Default-name language (`zh` → `"仪表"`) and `Intl` tag. |
| `testID` | `string` | — | Root id; parts `${testID}-label`, `-value`, `-track`, `-indicator`, `-tick-${index}`, `-legend-${index}`. |
| `style` | `Live<ViewStyle>` | — | Extra root style. |
| `class` | `string` | — | Root class. |

Exports: `ToneMeter` (also default), `ToneMeterProps`, `ToneMeterTone`,
`ToneMeterSemanticTone`, `ToneMeterSize`, `ToneMeterThreshold`. Look:
`meterGaugeLook({ style })` in `looks/meter.ts` returns `rootStyle`,
`headerStyle`, `labelStyle`, `valueStyle`, `trackWrapStyle`,
`trackStyle(height, segments)`, `indicatorStyle(height, tone, segments, ratio)`,
`ticksStyle`, `tickStyle(pct, tone)`, `legendStyle`, `legendItemStyle`,
`legendSwatchStyle(tone)`, `legendTextStyle`, plus `meterGaugeFill(tone)`,
`METER_GAUGE_HEIGHTS`, `MeterGaugeTone`; all exported from `nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Track | `tone-bg-muted` `#09090b0b` | `#ffffff13` |
| neutral / ai fill | `tone-primary` `#09090bff` | `#fafafaff` |
| accent fill | `tone-accent` `#09090bff` | `#fafafaff` |
| info fill | `tone-info` `#2563a8ff` | `#1273c4ff` |
| success fill | `tone-success` `#1a7e64ff` | `#237f66ff` |
| warning fill / tick | `tone-warning` `#b87700ff` | `#ffc53dff` |
| destructive fill | `tone-danger` `#ce2d32ff` | `#cb3c41ff` |
| Label | `tone-ink-secondary` `#323236ff`, 13pt/500 | `#d4d4d8ff` |
| Readout | `tone-ink` `#09090bff`, 13pt/600 tabular | `#fafafaff` |
| Legend text | `tone-ink-muted`, 13pt tabular | same token's dark value |

Measured (600×900 desktop Linux, 480pt-wide gauge): the usage root at
`(20, 51)` is 480×**31pt**; the label is 13pt/500 `#323236ff`, the `68%`
readout 13pt/600 `#09090bff`; the track at `(20, 72)` is 480×**10pt** with
corners `[9999,9999,9999,9999]` and `#09090b0b` background; the indicator
is 10pt tall, corners 9999, and `tone="usage"` at 68% (<70) resolves to
success `#1a7e64ff`. After advancing to 93% the readout is `93%` and the
colour turns destructive `#ce2d32ff` (the indicator's layout width stays
the track width while `scaleX` scales the visual fill). Completion 72% has
an sm track **6pt** tall with warning fill `#b87700ff`; the 40% tick at
`(212, 115)` is 2×**12pt** (3pt above and below the track at y=118) and the
75% tick at x=380, tinted `#b87700ff` / `#1a7e64ff`, with legend texts
`40%` and `75%`; out-of-range thresholds 0/100 are filtered, so the bare
gauge keeps only its 50% tick at `(260, 297)`, 2×16pt. With `size="lg"` and
`segments={5}` at 50 of 0–200: the track is **14pt** tall, track and fill
corners `[6,6,6,6]`, readout `50 of 200 · 25%`, accent fill `#09090bff`,
and the segment notches show in the screenshot;
`format={{ maximumFractionDigits: 1 }}` turns 1234.5 into `1,234.5` with
info fill `#2563a8ff`; clamping 999/50 gives `100%` and destructive
`#ce2d32ff`; `showValue={false}` has no readout text, and the bare readout
with `locale="zh"` gets the accessible name `仪表`. After a dark toggle the
track is `#ffffff13`, success `#237f66ff`, warning `#ffc53dff`, info
`#1273c4ff`, label `#d4d4d8ff` and readout `#fafafaff`; light restores on
switching back.

## Accessibility & keyboard

- The root is a `role="progressbar"` (Tone uses ARIA `meter`; NSH's role
  set has no `meter`) with `accessibilityValue` exposing `min`/`max`/`now`
  and (when `showValue`) `text`; measured: role `progressbar`, label
  `Persistent volume`, value `"68%"`; `ariaLabel="Warning gauge"` names a
  label-less readout; `locale="zh"` names it `仪表`; with
  `showValue={false}` there is no value text (measured `value` empty).
  Threshold ticks and legend swatches are hidden from assistive tech
  (`accessibilityElementsHidden`); only legend text is read.
- Keyboard: the meter is a non-interactive readout — not a Tab stop and no
  key handling; assistive tech reads its value through
  `accessibilityValue` and the optional readout text. State changes (parent
  signal updating `value`) immediately update readout text, accessible
  value, fill colour and ratio (measured 68%→93%).
- Pointer/touch: display only, never intercepts presses; the gallery uses
  external buttons to switch presets and advance completion.

## Audit & verification

- Component tests: `tests/components/meter.test.tsx` **3/3** (fixture
  `tests/components/entries/meter.tsx`, light/dark 600×900 desktop Linux):
  1. Usage gauge: `role=progressbar`/label/value `"68%"`, header 13pt/500
     and 13pt/600 tokens, root and track width 480, track height 10, corners
     9999, `#09090b0b` track, success fill `#1a7e64ff`; pressing the outside
     Bump shows `93%`, accessible value `"93%"`, fill turns destructive
     `#ce2d32ff`.
  2. Completion 72% warning + sm height 6; both threshold ticks' x/y/size/
     colour, legend texts `40%`/`75%`; out-of-range filtering and the bare
     gauge's omitted header / single 50% tick / accessible name;
     `locale="zh"` default name `仪表` and readout `"42%"`; lg segmented
     height 14, corners 6, custom `formatValue` readout, accent fill;
     `format` output `"1,234.5"` with info fill; 999→100% destructive;
     lower clamp -5→10 has no value/readout, label `Clamped`, accessible
     name `Warning gauge`.
  3. Dark toggle: track, success/warning/info fills, label and readout
     tokens change and restore.
- Gallery: `gallery/src/demos/meter.tsx` lives in the new **Meter card**
  (after TabsMeterSection): a node quota card (status line
  `demo-meter-status`, quota row `demo-meter-quota`, usage main gauge, 42%
  sm cache gauge, Healthy/Elevated/Critical preset buttons) and a 5-segment
  completion gauge (40%/75% threshold legend, `Advance +15%` button);
  `gallery/App.test.tsx` **3/3** passes (touch: preset 72 → `usage 72% ·
  completion 72%` with readout `72%`; Advance → `completion 87%` with
  success fill `#1a7e64ff`). The new card changes flex-wrap packing, so
  gallery headless height 7500→**7160** and web screenshot
  1100×7050→**1100×6840** (footer checked visible).
- Screenshots: `docs/screenshots/meter/{light,dark}.png` (760×440): the
  quota card with two usage pills (68% / 42%), preset buttons, a 5-segment
  completion 72% warning fill (transparent segment notches visible), 40%/
  75% threshold ticks and legend; both schemes reviewed by eye, and
  `docs/screenshots/gallery/{light,dark}.png` recaptured with the footer
  checked.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **206 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot.
  Full harness `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
