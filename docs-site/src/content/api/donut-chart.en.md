---
title: Donut Chart
description: "ToneDonutChart — Tone UI's donut breakdown chart adapted to NSH: an NSH Canvas draws the un-filled surface-muted track, clockwise 3pt-gapped arcs from twelve o'clock, 35% dimming of inactive arcs and a 1.02× active arc, while native Text/View overlays provide the centre readout (formatted total or centerValue over centerLabel, swapped to the active segment's value and \"<label> · <pct>%\") and interactive legend rows (10pt dot, label, formatted value, rounded percentage) that mirror hover and focus; supports pointer hit testing on the ring stroke band, arc click toggling, legend press/hover/focus, locale-aware copy and a bordered empty state."
order: 121
group: core
---

# Donut Chart

`ToneDonutChart` is Tone's **donut breakdown chart**: a share ring with a centred readout and an optional legend list. Each segment gets an arc proportional to its share of the non-negative total; arcs start at twelve o'clock and advance clockwise with a 3pt gap between segments (no gap for a single segment). Hovering, clicking or focusing an arc or legend row makes it active: the centre readout switches from the total/`centerValue` + `centerLabel` to the active segment's formatted value and `"<label> · <pct>%"`, the active arc scales to 1.02× radius and the others dim to 35% opacity, and the matching legend row takes the `hover` fill.

Tone renders the donut with SVG circles (`stroke-dasharray` / `stroke-dashoffset`, `-rotate-90`) + `motion/react`; NSH has no SVG element, so `looks/donut-chart.ts` computes geometry, arcs, angles, hit testing and Canvas drawing, and `ui/donut-chart.tsx` draws on an NSH `Canvas` with native `Text`/`View` overlays for the centre readout and legend (bucket data/—). Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `width: 100%`, `gap: 20`, centred; column below the 640pt `sm` breakpoint, row from 640pt up; optional `style` merged last |
| Ring | `size × size` (default 164), `position: relative`, `flexShrink: 0`; canvas fills the box and draws in ring coordinates scaled to the canvas size |
| Radius & circumference | `r = (size − thickness − 6) / 2` (3pt outer inset), `circumference = 2πr`, centre `size / 2`; default thickness 18 |
| Segments | Values clamped to `max(0, value)`; non-finite values treated as 0; `share = value / total`, `raw = share × circumference`; gap `3` when more than one segment else `0`; `drawLen = max(0, raw − gap)`; dash offset `−cumulative raw` (first segment `0`) |
| Arc colours | Cycle `tone-chart-1..8` (or `colorVar`: token name, `var(--token)`, `#hex`/`rgb()`) |
| Track | Full circle at radius `r`, stroke `surface-muted`, width `thickness`, butt caps |
| Arcs | Stroke width `thickness`, butt caps, `#rrggbbaa` from the resolved colour, drawn clockwise from `−π/2`; `drawLen ≤ 0` arcs are skipped |
| Active state | Hovered/active arc stroke radius `r × 1.02`; every other arc drawn at 35% opacity; no active arc → all arcs full opacity |
| Centre readout | Absolute inset overlay, `pointerEvents: none`, 12pt horizontal padding, centred column; value `text.xl` semibold, line-height 1.2, `-0.02em` tracking, `tone-ink`, tabular; label `text.sm` regular, `muted`, 2pt top margin, single-line |
| Legend | `gap: 6` column; column layout: `width: 100%`; row layout: fills the remaining width (`flexGrow: 1`, `minWidth: 0`) |
| Legend row | Row, space-between, `gap: 12`, 10pt/6pt padding, `radii.md`, active `hover` fill, pointer cursor; 10pt colour dot + 13pt/500 `tone-ink` label (single line), right group 13pt/600 tabular `tone-ink` value + 40pt-wide right-aligned 13pt `faint` rounded percentage |
| Focus | Legend rows carry the standard double-ring focus halo, `radii.md` |
| Empty state | `minHeight: min(size, 140)` (140 default), full-width centred `radii.lg` (16) box, 1pt `tone-border`, `subtle` fill, 13pt `muted` text: `emptyLabel` ?? `"No data"` / `"暂无数据"`; shown when there are no segments or the total is not positive |

## Arcs, readout and formatting

- **Arc maths**: `share = clampedValue / total`; `drawLen = max(0, share × circumference − gap)`; angles in `donutArcAngles` are radians clockwise from `−π/2` (twelve o'clock); a single segment with `gap = 0` spans the full `2π`.
- **Percentages**: `Math.round(share × 100)` with a `%` suffix (thirds round to `33%`); negative segments contribute 0 to the total and show `0%`.
- **Centre readout**: idle → `centerValue` when given (stringified verbatim) else `valueFormatter(total)`; caption `centerLabel` (default `""`). Active → `valueFormatter(active.value)` and `"<label> · <pct>%"`.
- **Default formatter**: `defaultChartValueFormatter` (grouped number, up to 3 decimals, U+2212 minus).

## Interaction and accessibility

- **Pointer on the ring**: `onMouseMove` resolves the arc under the cursor: distance from the centre must be within the stroke band (`|dist − r| ≤ thickness / 2`) and the cursor angle (clockwise from twelve o'clock) must fall inside an arc's drawn range `[startRaw, startRaw + drawLen]`; gaps, the centre hole and outside the band resolve to `null`. Leaving the box clears the active arc. Pressing an arc (`clickCount > 0`) toggles it: same arc again clears, a different arc activates it.
- **Legend**: pressing a row activates its arc; mouse enter and focus activate it; mouse leave and blur clear it. A purely decorative row is never shown for hidden/empty data.
- **Keyboard**: legend rows are focusable (`role="button"`), and Tab/Shift-Tab moves through them — focusing a row activates its arc, and blurring clears it. The ring itself is not focusable (matching Tone's non-focusable SVG circles).
- **Accessibility**: the ring box is `role="image"` with `accessibilityLabel` `"Donut breakdown chart"` / `"环形占比图"` and an `accessibilityDescription` mirroring the active readout (`"<label> · <pct>% <value>"`, empty when idle). A visually hidden 1×1 `accessibilityLiveRegion="polite"` view (`${testID}-live`) carries the same readout. Legend rows expose `role="button"`, a full label (`"<label> <value> <pct>"`) and `accessibilityState.pressed` for the active row. The canvas is hidden from assistive technology.

## API — `ToneDonutChart`

| Prop | Type | Notes |
|---|---|---|
| `segments` | `ToneDonutSegment[]` | `{ id, label, value, colorVar? }` drawn in order |
| `size` | `number = 164` | Ring box width/height in points |
| `thickness` | `number = 18` | Ring stroke width in points |
| `centerLabel` | `string` | Centre caption when no segment is active |
| `centerValue` | `string \| number` | Centre primary readout when no segment is active (default formatted total) |
| `valueFormatter` | `(v:number)=>string` | Segment values and centre readout; default `defaultChartValueFormatter` |
| `showLegend` | `boolean = true` | Show the legend rows |
| `emptyLabel` | `string` | Overrides `"No data"` / `"暂无数据"` (also shown for non-positive totals) |
| `locale` | `string` | Copy locale (`en` / `zh*`); default NSH `locale()` |
| `testID` | `string` | Prefix; children use `-ring`, `-canvas`, `-hit`, `-center`, `-center-value`, `-center-label`, `-legend`, `-legend-<id>`, `-live`, `-live-text`, `-empty`, `-empty-text` |
| `class` / `className` / `style` | — | Root styling extensions |

NSH deviations: static arcs (no spring draw-in or scale transition; the 1.02× active radius is static), no `motion/react` enter/exit, legend rows are focusable Views (`role="button"`) instead of HTML buttons, and the row layout activates at the 640pt window breakpoint (Tone `sm:flex-row`). The comment `data-tone-*` attributes and arbitrary HTML pass-through are not applicable.

## Look exports and pure helpers

`packages/tone/src/looks/donut-chart.ts` (also exported from `nsh-tone/charts`):

- Types: `ToneDonutSegment`, `DonutChartGeometry`, `DonutChartArc`, `DonutChartPalette`, `DonutChartDrawState`, `DonutChartCopy`, `DonutChartLegendItem`, `DonutChartLookOptions`.
- Constants: `DONUT_CHART_DEFAULT_SIZE = 164`, `DONUT_CHART_DEFAULT_THICKNESS = 18`, `DONUT_CHART_RADIUS_INSET = 6`, `DONUT_CHART_GAP = 3`, `DONUT_CHART_ACTIVE_SCALE = 1.02`, `DONUT_CHART_DIM_OPACITY = 0.35`, `DONUT_CHART_MIN_EMPTY_HEIGHT = 140`, `DONUT_CHART_LEGEND_GAP = 6`, `DONUT_CHART_LEGEND_DOT = 10`, `DONUT_CHART_LEGEND_PERCENT_WIDTH = 40`, `DONUT_CHART_WIDE_BREAKPOINT = 640`, `DONUT_CHART_CENTER_PADDING = 12`, `DONUT_CHART_LEGEND_PAD_X = 10`, `DONUT_CHART_LEGEND_PAD_Y = 6`.
- Pure functions: `resolveDonutChartSize`, `resolveDonutChartThickness`, `computeDonutChartGeometry`, `computeDonutTotal`, `computeDonutArcs`, `donutSharePercent`, `formatDonutPercent`, `donutArcAngles`, `resolveDonutHoverArc`, `donutChartPalette`, `resolveDonutChartCopy`, `drawDonutChart` (mock-context testable), `donutChartLook(options)`.
