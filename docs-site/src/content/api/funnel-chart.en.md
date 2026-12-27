---
title: Funnel Chart
description: "ToneFunnelChart — Tone UI's conversion funnel chart adapted to NSH: a role=\"region\" column of native View stage rows (radii.lg, 8pt padding, 6pt gap) with a monospaced 2-digit index, label, optional detail, semibold value, optional vs-compare text, a bordered overall-rate badge, a 24pt primary track (3%–100% bar in chart-1..8 or colorVar, radii.md) and an optional 8pt pill comparison track (chart-2), an optional 8pt-dot comparison legend above, per-stage step-retention rows (↓ Step retention <pct>) after the first stage, hover/focus highlighting with 0.52 dimming of the other stages, clickable focusable role=\"button\" rows firing onStageClick(stage, index) on pointer press and Enter/Space, and a 140pt empty box."
order: 127
group: core
---

# Funnel Chart

`ToneFunnelChart` is Tone's **conversion funnel chart**, built from native NSH `View`/`Text` rows rather than `Canvas`. Every stage shows its rank, label, optional detail, value, optional `vs <compare>` value and overall-rate badge above a horizontal track whose bar width is the stage value normalised to the largest value in the funnel (with Tone's 3% floor for positive values). Stages after the first may show a step-retention line (`↓ Step retention <pct>`) measuring the drop from the previous stage; overall-rate badges measure each stage against the first. When any stage carries a `compareValue`, a legend and a second thin pill track are drawn against the same denominator.

Hovering or focusing a stage highlights it and dims every other stage to `0.52`; with `onStageClick`, stage bodies become focusable `role="button"` rows that fire `onStageClick(stage, index)` on pointer press or Enter/Space. `looks/funnel-chart.ts` holds the clamping, max/first denominators, widths, step/overall rates, percentage/value formatting, copy and look styles; `ui/funnel-chart.tsx` renders the legend, stage rows, step rows, headers, badges, tracks, bars and empty box. Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `width: 100%`, column, `gap: 10`; `style` merged last |
| Compare legend (when any stage has `compareValue`) | Row, wrap, centred, `gap: 16`; two items (`gap: 6`) each with an 8×8pt dot (`borderRadius: round(radii.sm × 0.35)`, 2pt default) — primary `chart-1`, compare `chart-2` — and `text.sm` medium `secondary` label (`Current` / `Comparison`, or `当前周期` / `对比基线`) |
| Stage list | Column, `gap: 8`; each stage wrapper is column, `gap: 6` |
| Step-retention row (stages after the first, `showStepRates`) | Row, centre, `gap: 6`, `paddingLeft: 24`: `↓` glyph `text.xs` (12pt) `faint` in a 10pt box, `Step retention` `text.sm` `faint` tabular, rate `text.sm` medium `secondary` tabular |
| Stage body | `width: 100%`, column, `gap: 6`, `padding: 8`, `borderRadius: radii.lg`, `opacity` `0.52` when another stage is hovered/focused else `1`, pointer cursor when clickable; hover fill `surface-hover`; focus ring `radii.lg` |
| Header row | Row, wrap, centre, space-between, `gap: 8`; left group row `gap: 8` (shrinkable): 2-digit mono index (`01`…) `text.sm` medium `faint`, label `text.sm` medium `tone-ink`, optional detail `text.sm` `faint`; right group row `gap: 8`: value `text.sm` semibold `tone-ink` tabular, optional `vs <compare>` `text.sm` `faint` tabular, optional overall badge |
| Overall-rate badge | Row, centre, 1pt `tone-border`, `subtle` fill, `radii.sm`, padding `6×2`, `text.xs` medium `secondary` tabular |
| Primary track | `width: 100%`, height `24`, `overflow: hidden`, `radii.md`, `surface-muted` fill; bar height 100%, width `<pct>%`, `radii.md`, stage colour (`chart-1..` by index or `colorVar`) |
| Compare track (per stage with `compareValue`) | `width: 100%`, height `8`, `overflow: hidden`, pill radius (`radii.pill`), `surface-muted` fill; bar height 100%, width `<pct>%`, pill radius, `chart-2` |
| Empty state | When `stages` is empty: full-width box, `minHeight: 140`, `radii.lg`, 1pt `tone-border`, `subtle` fill, `role="image"` labelled `ariaLabel ?? "Conversion funnel chart"` / `"转化漏斗图"`, `text.sm` `muted` text `emptyLabel ?? "No data"` / `"暂无数据"` |

## Values, rates, widths and formatting

- **Clamping**: `value` is `Number.isFinite(v) ? max(0, v) : 0`; `compareValue` is clamped the same way when provided and finite, otherwise `null` (absent). `funnelHasCompare` is true when any stage defines `compareValue`.
- **Denominator**: `max(1, all finite values, all finite compareValues)` — comparison bars share the primary scale.
- **Bar width**: `max(value > 0 ? 3 : 0, value / maxVal × 100)` percent (the 3% floor applies to primary and compare bars).
- **Step retention**: first stage `100%`; later stages `value / previous raw stage value` (`0` when the previous value is non-positive); each stage's `stepRate` is its own value over the prior stage.
- **Overall rate**: `value / first stage value` (`0` when the first value is non-positive).
- **Percent formatting** (`formatFunnelPercent`): `formatToneNumber(ratio, { locale, percent: true, decimals })` where `decimals = 1` except exactly `1` → `0` (`100%`, `58.4%`, `15,000.0%`).
- **Value formatting**: custom `valueFormatter` or localized grouped `formatToneNumber(value, { locale })`; applied to stage values and compare texts.
- **Colours**: primary bars use `resolveChartColor(index, stage.colorVar)` (token, `var(--token)`, `#hex`, `rgb()`/`hsl()`); compare bars and legend compare dot always `chart-2`; legend primary dot `chart-1`.

## Interaction, keyboard and accessibility

- **Hover / focus**: `onMouseEnter`/`onFocus` on a stage body sets it as the hovered id; every other stage body drops to `opacity: 0.52`; `onMouseLeave` on the root and `onBlur` on the body clear it (only when still current).
- **Activation**: with `onStageClick`, each body is `focusable` with `role="button"` and pointer cursor; pointer press or keyboard Enter/Space (NSH delivers keyboard activation as a press on focusable Views with `onPress`) calls `onStageClick(stage, index)` with the raw `ToneFunnelStage` and its index. Static stages use `role="none"` and are not focusable.
- **Accessibility**: non-empty root is `role="region"` labelled `ariaLabel ?? "Conversion funnel chart"` / `"转化漏斗图"`; empty root is `role="none"` and the empty box is `role="image"` with the same label; only stage bodies carry an interactive role.

## API — `ToneFunnelChart`

| Prop | Type | Notes |
|---|---|---|
| `stages` | `ToneFunnelStage[]` | `{ id, label, value, compareValue?, colorVar?, detail? }` in funnel order |
| `valueFormatter` | `(value: number) => string` | Stage values and `vs` compare values; default `formatToneNumber(v, { locale })` |
| `primaryLabel` / `compareLabel` | `string` | Legend labels; default `Current`/`Comparison` or `当前周期`/`对比基线` |
| `showStepRates` | `boolean = true` | Render `↓ Step retention <pct>` rows for stages after the first |
| `showOverallRates` | `boolean = true` | Render the overall-rate badge on every stage |
| `onStageClick` | `(stage: ToneFunnelStage, index: number) => void` | Makes stage rows focusable buttons firing this on press (pointer / Enter / Space) |
| `ariaLabel` | `string` | Region / empty-box accessible name |
| `emptyLabel` | `string` | Overrides `"No data"` / `"暂无数据"` |
| `locale` | `string` | Copy and number locale (`en` / `zh*`); default NSH `locale()` |
| `testID` | `string` | Prefix; children use `-legend`, `-legend-primary-dot`, `-legend-primary-label`, `-legend-compare-dot`, `-legend-compare-label`, `-stages`, `-stage-<n>`, `-step-<n>`, `-step-icon-<n>`, `-step-label-<n>`, `-step-rate-<n>`, `-body-<n>`, `-head-<n>`, `-index-<n>`, `-label-<n>`, `-detail-<n>`, `-value-<n>`, `-compare-<n>`, `-overall-<n>`, `-overall-text-<n>`, `-track-<n>`, `-bar-<n>`, `-compare-track-<n>`, `-compare-bar-<n>`, `-empty`, `-empty-text` |
| `class` / `className` / `style` | — | Root styling extensions |

NSH deviations: bar widths are static percentages (no `scaleX` grow-in or stagger animation), the step-retention arrow is a text glyph (`↓`) instead of an SVG path, clickable stage rows are focusable native Views (`role="button"`) instead of HTML buttons, static rows use `role="none"`, and `data-tone-*` / arbitrary HTML pass-through do not apply.

## Look exports and pure helpers

`packages/tone/src/looks/funnel-chart.ts` (also exported from `nsh-tone/charts`):

- Types: `ToneFunnelStage`, `ResolvedFunnelStage`, `FunnelChartCopy`, `FunnelChartLookOptions`, `FunnelChartLegend`.
- Constants: `FUNNEL_CHART_MIN_BAR_PCT = 3`, `FUNNEL_CHART_DIM_OPACITY = 0.52`, `FUNNEL_CHART_PRIMARY_TRACK_HEIGHT = 24`, `FUNNEL_CHART_COMPARE_TRACK_HEIGHT = 8`, `FUNNEL_CHART_BODY_PAD = 8`, `FUNNEL_CHART_BODY_GAP = 6`, `FUNNEL_CHART_LIST_GAP = 8`, `FUNNEL_CHART_ROOT_GAP = 10`, `FUNNEL_CHART_LEGEND_GAP = 16`, `FUNNEL_CHART_LEGEND_ITEM_GAP = 6`, `FUNNEL_CHART_LEGEND_DOT_SIZE = 8`, `FUNNEL_CHART_LEGEND_DOT_RADIUS_FACTOR = 0.35`, `FUNNEL_CHART_TRACK_GAP = 4`, `FUNNEL_CHART_STEP_PAD_LEFT = 24`, `FUNNEL_CHART_STEP_GAP = 6`, `FUNNEL_CHART_STEP_ICON_SIZE = 12`, `FUNNEL_CHART_BADGE_PAD_X = 6`, `FUNNEL_CHART_BADGE_PAD_Y = 2`, `FUNNEL_CHART_EMPTY_MIN_HEIGHT = 140`, `FUNNEL_CHART_MONO_FONT`.
- Pure functions: `funnelStageSafeValue`, `funnelStageCompare`, `funnelHasCompare`, `funnelMaxValue`, `funnelFirstValue`, `funnelBarWidthPct`, `resolveFunnelStages`, `funnelPercentDecimals`, `formatFunnelPercent`, `formatFunnelValue`, `resolveFunnelChartCopy`, `funnelChartLook(options)`.
