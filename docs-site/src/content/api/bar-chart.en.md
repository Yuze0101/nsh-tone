---
title: Bar Chart
description: "ToneBarChart — Tone UI's bar chart adapted to NSH: an NSH Canvas draws threshold bands, value-axis grid lines (horizontal or vertical), a strong zero line across negative/positive ranges, the hovered-slot highlight, grouped or stacked bars with rounded corners (42% dimming on non-hovered slots), normalized 100% stacks with % pills and reference lines, while native Text/View overlays provide value ticks (ASCII minus / compact / %), category labels (truncated to 9 characters + ellipsis on horizontal rows), band/reference labels, direct value labels, stacked totals, toggleable legend, floating glass tooltip (stacked Total row) and a polite live region; supports vertical and horizontal orientation, `ToneChartSyncProvider` sync, pointer hover/click and Arrow/Home/End/Escape/Enter/Space keyboard control."
order: 120
group: core
---

# Bar Chart

`ToneBarChart` is Tone's **bar chart**: one slot per category label with one bar per series (grouped side by side, or stacked cumulatively), vertical columns or horizontal rows (`orientation="horizontal"`), optional 100% `normalized` stacks, direct value labels (`showValues`), threshold bands behind the grid, reference lines over the bars, and multi-chart hover sync by `syncId`. Hovering, keyboard-stepping or tapping a category shows a floating tooltip with each visible series' raw value (plus a Total row when stacked with more than one visible series) and `onPointClick` fires with `{ index, label, values }`.

Tone renders the bar chart with SVG + d3 + `motion/react`; NSH has no SVG element, so `looks/bar-chart.ts` computes layout, domains, stacked segments, label geometry and Canvas drawing, and `ui/bar-chart.tsx` draws on an NSH `Canvas` with native `Text`/`View` overlays (bucket data/—). It builds on the shared chart foundation in `looks/chart.ts` (bar domain rules, ASCII-minus tick formatting, vertical-key stepping, tooltip metrics) and `ui/chart-sync.tsx`. Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `width: 100%`, column, `gap: 12`; optional `style` merged last |
| Chart box | height `height` (vertical default 224; horizontal default `max(180, rows × 40 + 40)`, explicit height wins); plot wrapper `position: relative`, width 100% |
| Padding | top 16, bottom 26, right 16, left 48 (76 when horizontal); plot `max(80, width − 64 / 92)` × `max(80, height − 42)` |
| Value axis | Vertical: Y (bottom → top); horizontal: X (left → right). Bar domain rules: positive-only max, negative values pad 8% below, positive domains pad 10% on top, reference lines and band bounds included, then nice 4-step rounding; no finite data → `[0, 100]`; normalized → fixed `[0, 100]` with ticks `0/25/50/75/100` |
| Value ticks | 12pt `tabular-nums` `faint`; vertical right-aligned in the 40pt left gutter, horizontal centred under the plot; text from `tickFormatter`, else normalized `"N%"`, else default tick format with **ASCII** minus (`-40`, `-2K`); compact `K/M/B/T` at ≥ 1000 |
| Category labels | Vertical: centred under each slot, thinned to one per 64pt of plot width (at least 3 slots, last always shown); horizontal: every row right-aligned in the 64pt label gutter (box `padLeft − 8`), labels longer than 10 characters truncated to 9 characters + `…`. 12pt tabular `faint`; the hovered category turns `tone-ink` 600 |
| Slots and bars | `slotSize = plotWidth / labels` (vertical) or `plotHeight / labels` (horizontal); grouped bars: radius 4pt default, gap 3pt between series, width `max(4, min(34, (slot − min(12, slot×0.18)×2 − gap×(series−1)) / series))`; stacked: one 62%-of-slot bar clamped to 8–44pt; group centred within the slot |
| Series colours | Cycle `tone-chart-1..8` (or `colorVar`: token name, `var(--token)`, `#hex`/`rgb()`) |
| Stacked bars | Positive values stack above zero and negatives below; inner segments and negative segments use radius 1.5pt; the last positive segment gets `min(barRadius, barSize/2)`; normalized segments are `max(0, value) / positive-sum × 100` and zero/negative segments are skipped |
| Hover highlight | 6pt rounded `hover` fill covering the hovered slot inset 2pt (`slot − 4` wide/tall); other slots' bars dim to 42% opacity; drawn after grid lines and before bars |
| Dim & geometry | Bars are drawn per label: grouped bars at `groupStart + seriesIndex × (barSize + gap)`, stacked segments between accumulated values; non-finite values skipped; a zero-length non-stacked bar still renders 2pt (`max(2, |end − zero|)`), stacked segments at least 1.5pt |
| Grid & zero line | 1pt lines per tick in `tone-border-subtle` (horizontal when vertical, vertical when horizontal; hidden with `showGrid={false}`); the zero line turns `tone-border-strong` when the domain spans negative and positive |
| Threshold bands | Behind the grid: `tone-warning` (or `colorVar`) at 9% across the full opposing axis; label 12pt/500 tinted in the band colour at the band's top-right (vertical: right edge; horizontal: right edge of the vertical band) |
| Reference lines | Over the bars: 1.25pt `tone-border-strong` `[4, 3]` dashed (`dashed: false` solid), horizontal (vertical chart) or vertical (horizontal chart); label 12pt/500 muted right-aligned above the line (vertical) or left-aligned at the top beside the line (horizontal) |
| Direct value labels | `showValues`: grouped bars → `valueFormatter(value)` 12pt/500 `secondary` centred 4pt above positive bars / 11pt below negative bars (vertical), 5pt right of positive bars / left of negative bars (horizontal); stacked (not normalized) → `valueFormatter(posAcc)` above/beside the positive stack (only when `posAcc > 0`); normalized → 36×18pt 4pt-radius pill (`surface` at 86% opacity on Canvas) with `Math.round(plotVal)%` 12pt/600 ink, shown only when the segment is ≥ 24pt tall (vertical) / ≥ 40pt wide (horizontal) and the bar is ≥ 20pt thick |
| Tooltip | Floating glass (`glassSurfaceLook("floating")`), 1pt `tone-border`, `radii.md`, 10pt padding, column gap 4; width `min(168, max(120, width − 16))`; vertical: 10pt from top, right of the slot centre for the first 62% of the plot else left, clamped 8pt inside; horizontal: top tracks the row `clamp(8, height − 88, padTop + row × slot)`, left anchored at 55% of the plot; 13pt label, rows with 6pt dot + 13pt `secondary` name and 13pt/600 tabular ink value, stacked Total row above a hairline (`合计` / `Total`; raw sum, positive-only when normalized); `pointerEvents: none` |
| Empty state | Height as resolved; centred `radii.lg` (16) box, 1pt `tone-border`, `subtle` fill, 13pt `muted` text: `emptyLabel` ?? `"No data"` / `"暂无数据"` |
| Focus | Hit layer inside the plot with the standard double-ring focus halo, `radii.sm`; `cursor: pointer` when `onPointClick` is set |

## Drawing and series

- **Canvas order**: threshold bands → grid/zero lines → hovered-slot highlight → bars (grouped or stacked, dimmed per hover) → normalized % pills (only with `showValues`) → reference lines. Text overlays (ticks, categories, band/reference labels, value labels/pills, tooltip) sit above the Canvas as native nodes.
- **Grouped vs stacked**: grouped slots centre the series run (`barSize × series + 3 × (series − 1)`); stacked slots draw one bar built from cumulative segments. Hiding a series through the legend removes it from the domain, stacking, totals and drawing; the last visible series cannot be hidden.
- **Normalized stacks**: the domain is fixed to 0–100 with 25% ticks (`0%`, `25%`, `50%`, `75%`, `100%`); tooltip rows and direct readouts keep raw values while the Total row sums raw positive values (matching Tone).
- **Stacked bounds negative values**: negative segments accumulate below zero; the direct stacked label shows the positive accumulated total (`posAcc`) and is omitted when `posAcc` is 0.

## Interaction, keyboard and accessibility

- **Pointer**: `onMouseMove` resolves the category slot from local X (vertical) or local Y (horizontal) with the slot size (`slot = plotSize / labels`), ±12pt tolerance past either edge, clamping to the first/last category; leaving clears the hover. Pressing (`clickCount > 0`) resolves the slot and activates it, firing `onPointClick({ index, label, values })` with raw values of the visible series that have a value at that index.
- **Keyboard** (plot layer focusable): focus selects index 0; `ArrowRight` / `ArrowDown` step forward, `ArrowLeft` / `ArrowUp` step back (from nothing: forward → 0, back → last), `Home` / `End` jump to the ends, `Escape` clears, `Enter` / `Space` activate the hovered category. A pointer-down flag prevents tap focus from jumping to index 0; keyboard activation runs on key-down and `clickCount === 0` clicks are ignored so nothing fires twice.
- **Legend**: pressing an item toggles it (`accessibilityState.pressed`); at least one series stays visible.
- **Accessibility**: the plot layer is `role="image"` with `accessibilityLabel` (`ariaLabel`, default `"Bar chart"`) and an `accessibilityDescription` mirroring the live readout (`"<label>: <series> <value>, …"`); a visually hidden 1×1 `accessibilityLiveRegion="polite"` view (`${testID}-live`) carries the same readout. Legend items are `role="button"` toggles. Ticks, categories, band/reference labels and value labels are real `Text` nodes; the canvas is hidden from assistive technology.
- **Tooltip & readout**: shows the category label, every visible series with a value formatted by `valueFormatter` (default grouped number, U+2212 minus) and the stacked Total row when `stacked` or `normalized` with more than one visible series.

## Multi-chart sync — `ToneChartSyncProvider`

Same provider as the line/area chart: charts sharing a `syncId` inside `ToneChartSyncProvider` render the same active category (hover highlight, tooltip, readout). Supports uncontrolled `defaultActiveIndex` and controlled `activeIndex` / `onActiveIndexChange(index, label, syncId)`, plus the NSH-reactive `useToneChartSync(syncId?)` hook. Charts without `syncId` (or outside a provider) keep local hover.

## API — `ToneBarChart`

| Prop | Type | Notes |
|---|---|---|
| `labels` | `string[]` | Category labels, one slot each |
| `series` | `ToneBarSeries[]` | `{ id, label, data, colorVar? }` |
| `height` | `number` | Default 224 vertical; `max(180, labels × 40 + 40)` horizontal |
| `orientation` | `"vertical" \| "horizontal"` | Default `"vertical"` |
| `valueFormatter` | `(v:number)=>string` | Tooltip, direct labels and readout values; default `defaultChartValueFormatter` |
| `tickFormatter` | `(v:number)=>string` | Value tick labels; default normalized `%` or `formatDefaultChartYTick(v, span, true)` |
| `ariaLabel` | `string = "Bar chart"` | Accessible name of the plot / empty box |
| `showGrid` | `boolean = true` | Grid lines (zero line still shown across zero when off) |
| `showLegend` | `boolean = true` | Toggleable legend row |
| `barRadius` | `number = 4` | Bar corner radius (clamped to half the bar thickness) |
| `stacked` | `boolean = false` | Cumulative stacked bars |
| `normalized` | `boolean = false` | 100% normalized stacks (implies stacked; 0–100% axis; Total row sums raw positives) |
| `showValues` | `boolean = false` | Direct value labels, stacked totals or normalized % pills |
| `syncId` | `string` | Shared channel inside `ToneChartSyncProvider` |
| `referenceLines` | `ToneChartReferenceLine[]` | `{ value, label?, colorVar?, dashed? }` |
| `thresholdBands` | `ToneChartThresholdBand[]` | `{ from, to, label?, colorVar? }` |
| `onPointClick` | `(payload: ToneChartPointClickPayload)=>void` | Click/tap or Enter/Space; payload `{ index, label, values }` |
| `emptyLabel` | `string` | Overrides `"No data"` / `"暂无数据"` |
| `locale` | `string` | Copy locale (`en` / `zh*`); default NSH `locale()` |
| `testID` | `string` | Prefix; children use `-plot`, `-canvas`, `-plot-wrap`, `-legend`, `-tick-N`, `-category-N`, `-band-label-N`, `-ref-label-N`, `-value-<c>-<series>`, `-pill-<c>-<series>`, `-total-<c>`, `-tooltip`, `-tooltip-label`, `-tooltip-row-<id>`, `-tooltip-value-<id>`, `-tooltip-total`, `-tooltip-total-value`, `-live`, `-empty`, `-empty-text` |
| `class` / `className` / `style` | — | Root styling extensions |

## Look exports and pure helpers

`packages/tone/src/looks/bar-chart.ts` (also exported from `nsh-tone/charts`):

- Types: `ToneBarSeries`, `ToneBarOrientation`, `BarChartColoredSeries`, `BarChartStackSegment`, `BarChartStackLabel`, `BarChartLayout`, `BarChartLayoutInput`, `BarChartPalette`, `BarChartDrawState`, `BarChartValueItem`, `BarChartLookOptions`.
- Constants: `BAR_CHART_DEFAULT_HEIGHT = 224`, `BAR_CHART_HORIZONTAL_MIN_HEIGHT = 180`, `BAR_CHART_HORIZONTAL_ROW_HEIGHT = 40`, `BAR_CHART_PAD_TOP = 16`, `BAR_CHART_PAD_BOTTOM = 26`, `BAR_CHART_PAD_LEFT = 48`, `BAR_CHART_HORIZONTAL_PAD_LEFT = 76`, `BAR_CHART_PAD_RIGHT = 16`, `BAR_CHART_LABEL_MIN_GAP = 64`, `BAR_CHART_DEFAULT_RADIUS = 4`, `BAR_CHART_BAR_GAP = 3`, `BAR_CHART_MIN_BAR = 4`, `BAR_CHART_MAX_BAR = 34`, `BAR_CHART_STACK_MIN_BAR = 8`, `BAR_CHART_STACK_MAX_BAR = 44`, `BAR_CHART_STACK_SLOT_RATIO = 0.62`, `BAR_CHART_DIM_OPACITY = 0.42`, `BAR_CHART_TIP_WIDTH = 168`, `BAR_CHART_NORMALIZED_TICKS`, `BAR_CHART_PILL_WIDTH = 36`, `BAR_CHART_PILL_HEIGHT = 18`, `BAR_CHART_PILL_ALPHA = 0.86`, `BAR_CHART_TICK_FONT_SIZE = 12`, `BAR_CHART_MAX_HORIZONTAL_LABEL = 10`, `BAR_CHART_HIGHLIGHT_RADIUS = 6`.
- Pure functions: `resolveBarChartHeight`, `computeBarStackLabels`, `computeBarTotal`, `computeBarChartLayout`, `barChartValueToPos`, `barChartSlotStart`, `barChartGroupStart`, `resolveBarHoverSlot`, `barChartPalette`, `drawBarChart` (mock-context testable), `barChartLook(options)`.

`packages/tone/src/looks/chart.ts` gained bar support: `computeChartDomain({ bar: true })` (positive-only max, 8% negative padding), `formatDefaultChartYTick(tick, span, asciiMinus)`, `nextChartHoverIndex(..., verticalKeys)` with `ArrowDown`/`ArrowUp`, and `chartTooltipMetrics(..., tipWidth)`.

`packages/tone/src/ui/bar-chart.tsx`: `ToneBarChart(props)` + `ToneBarChartProps` and re-exported chart types (default export too). `ui/chart-sync.tsx` provides `ToneChartSyncProvider` / `useToneChartSync`.

## Tests and verification

- `tests/components/bar-chart.test.tsx` **7/7** passing: foundation (height rules, stacked/normalized segment bounds, negative stacks, zero/short series, totals, vertical/horizontal/normalized/negative layouts, ASCII-minus bar ticks vs U+2212 value formatter, ArrowDown/Up keys, slot resolution); mock-canvas draw (threshold band, 6 grid lines, hover highlight inset 2pt radius 6, 8 grouped bars with 42% dimming on non-hovered slots, horizontal band/grid/bars/reference line, normalized 6 stacked bars with 1.5/4 radii and 4 pills at 86% surface, custom band override colour, negative-domain zero line in the strong palette); render (430×224 vertical and 430×200 horizontal wrappers, 48/76 gutters, ticks/categories/truncated horizontal label, band/reference labels, stacked totals 35/60/75, normalized 0–100% ticks and pills, negative ASCII ticks vs U+2212 labels, zh/en/custom empty boxes, accessibility roles + legend pressed); pointer/keyboard (Tab focus index 0, Arrow right/left/down/up, Home/End, Escape, Enter/Space single activation, exact slot tap, tooltip anchoring 197/188 and horizontal top 95/112 with left clamp 254, stacked Total 75 and normalized Total 100, horizontal click + long-label payload); legend toggling and last-visible guard; sync provider uncontrolled pair + controlled Pin 04 / Reset / chart-initiated 03 and 05; dark scheme tokens (subtle/border/faint/secondary, active category ink 600) and grid-off/custom radius renders.
- Screenshots: `docs/screenshots/bar-chart/{light,dark}.png` (800×442, web target) show the 6-month revenue/cost grouped demo with reference line, baseline band, legend and hoverable bars; gallery gains the **Bar Chart 柱状图** card (`gallery/src/demos/bar-chart.tsx`, width 760) with grouped/stacked/normalized modes, orientation toggle, direct labels, values toggle, empty/reset and legend; `docs/screenshots/gallery/{light,dark}.png` recaptured at 1100×23349; `gallery/App.test.tsx` adds the bar demo interaction test (mode cycle, orientation height 280, values, May click `$74k`/`$46k`, stacked Total `$120k`, normalized pills 62%/38%, legend hide/show, empty + reset).
- Audit & gates: `node scripts/tone.mjs audit` 524 files · 24 rules · 0 MUST / 0 SHOULD; `tests/look-guard.test.ts` 3/3; `tests/gallery.test.ts` passes with the bar-chart shot entry (800×442); `node scripts/progress.mjs --check --strict` passes after closing (133/222); full `node scripts/run-tests.ts` 21/21.

## Differences from Tone

- **Rendering**: Tone uses SVG rects with spring scaleY/scaleX entry animations, stagger delays, animated dimming and `motion/react`; NSH draws rounded bars, highlights, pills, grid and bands on a `Canvas` and renders all text natively. Bars appear in their final geometry (no grow-in/stagger), hover dimming (42%) is a static fill alpha, and the tooltip has no enter/exit motion.
- **Domain**: bar domain rules (positive-only max, 8% negative padding) and d3 `nice(4)` thresholds are reimplemented in pure helpers; normalized ticks are fixed to 0/25/50/75/100 with `%` labels.
- **Labels**: direct value labels, stacked totals, normalized % labels (with their pill backgrounds drawn on Canvas), category labels and band/reference labels are native `Text` nodes positioned by the layout helper, so they are inspectable in tests and respect tabular numerals; horizontal labels truncate at 10 characters like Tone.
- **Pointer**: hit testing is on the category axis only (slot by X or Y) — the value axis is not a hit target; touch taps activate categories through `onPress`, with no separate pointer-capture drag.
- **Keyboard**: mirrors Tone's bar keys (`ArrowRight`/`ArrowDown` forward, `ArrowLeft`/`ArrowUp` back, `Home`, `End`, `Escape`, `Enter`/`Space`); focus selects the first category and pointer focus does not jump to index 0.
- **Sync hook**: same NSH-reactive accessors as the line chart (`useToneChartSync`), with the same `ToneChartSyncProvider` API and channel semantics.
- **Copy & accessibility**: NSH exposes roles/labels through `accessibilityLabel` / `role="image"` / `accessibilityState.pressed` / `accessibilityLiveRegion="polite"` instead of DOM `aria-*`; the live region is a visually hidden 1×1 view (`${testID}-live`), and the tooltip is clipped by `maxHeight` without an inner scroll view.
- **Styling props**: NSH adds `testID`, `class`/`className` and `style`; arbitrary HTML attributes and `data-tone-*` attributes are not forwarded.
