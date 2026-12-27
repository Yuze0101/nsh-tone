---
title: Line & Area Chart
description: "ToneLineAreaChart — Tone UI's line and area chart adapted to NSH: an NSH Canvas draws threshold bands, grid lines (with a strong zero line), gradient area fills, smooth monotone / linear / step curves, dashed series, reference lines, single-point markers and hover crosshair/halo/dots, while native Text/View overlays provide the Y ticks and thinned X labels, band/reference labels, toggleable legend, floating glass tooltip (per-series values + stacked Total row) and a polite live region; `ToneChartSyncProvider` synchronizes the active index across charts by `syncId`; built-in copy in `en`/`zh*`, every colour from tokens (`tone-chart-1..8`)."
order: 119
group: core
---

# Line & Area Chart

`ToneLineAreaChart` is Tone's **line and area chart**: labels on the X axis, one or more series (the first gets the 2pt stroke, later ones 1.75pt; optional `dashed` and `area`), smooth monotone interpolation by default (`curve` can force `"linear"` or `"step"`), optional cumulative `stacked` areas (positive values stack above zero, negatives below), threshold bands behind the grid, reference lines over the series, and optional multi-chart crosshair sync by `syncId`. Hovering, keyboard stepping or tapping a point shows a floating tooltip with each visible series' value (plus a Total row when stacked with more than one visible series) and fires `onPointClick` with the raw values of the visible series.

Tone builds the chart with SVG, d3 micro-modules (`d3-shape`, `d3-scale`, `d3-array`, `d3-delaunay`) and `motion/react`. NSH has no SVG element, so this implementation computes geometry, nice scales, path data and drawing in `looks/chart.ts` + `looks/line-area-chart.ts` and draws on an NSH `Canvas` (`Path2D` SVG path data) inside `ui/line-area-chart.tsx`, with native `Text`/`View` overlays for ticks, labels, legend, tooltip and live region (bucket data/—). `charts/index.ts` (`nsh-tone/charts`) now exports this suite.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `width: 100%`, column, `gap: 12`; optional `style` merged last |
| Chart box | height `height` (default 224); plot wrapper `position: relative`, width 100% |
| Padding | left 48, top 14, right 16, bottom 28; plot `max(80, width − 64)` × `max(80, height − 42)` |
| Y axis | Nice linear domain (4 steps): non-stacked series values or per-label positive/negative stacked sums, plus reference-line values and band bounds; positive domains pad 10% on top, negative domains pad 5% below, then round outward to 1/2/5/10 steps; empty data → `[0, 100]` |
| Y ticks | 12pt `tabular-nums`, `faint` ink, right-aligned in the 40pt left gutter, vertically centred on each grid line; labels via `yTickFormatter` or the default (3/2/1/0 fraction digits by span; compact `K`/`M`/`B`/`T` at ≥ 1000; `0`; U+2212 minus) |
| X labels | Up to `count` labels thinned to one per 72pt of plot (at least 3 slots, last label always shown); 12pt tabular `faint`, first start-anchored, last end-anchored, others centred; active label switches to `tone-ink` 600 |
| Legend | Flex-wrap row, 12pt gap; each item is a `role="button"` toggle with an 8pt round dot and 13pt/500 `secondary` label, 6/2pt padding, `radii.sm`, hover `hover` fill, 42% opacity when hidden |
| Series colours | Cycle `tone-chart-1..8` (or `colorVar`: token name, `var(--token)` or `#hex`/`rgb()`); sequential tokens `tone-chart-seq-1..5` exported as `CHART_SEQ_VARS` |
| Strokes | First series 2pt, later 1.75pt, round caps/joins; `dashed` → `[4, 4]`; single point → 4pt marker filled with the series colour, 2pt `surface` ring |
| Area fill | Vertical gradient of the series colour: baseline `0.14 → 0`; stacked `0.24 → 0.04`; stacked areas show unless `area: false`, plain series only when `area: true` |
| Threshold bands | Behind the grid: `fillRect` of `tone-warning` at 9% (or `colorVar`), band label 12pt/500 tinted in the band colour at the top-right |
| Grid & zero line | 1pt horizontal lines per tick in `tone-border-subtle` (hidden when `showGrid={false}`); the line at 0 turns `tone-border-strong` when the domain spans negative and positive |
| Reference lines | Over the series: 1.25pt `tone-border-strong` dashed `[4, 3]` (`dashed: false` solid), 12pt/500 muted label right-aligned 4pt above the line |
| Hover crosshair | Vertical `[3, 3]` 1pt `tone-border-strong` line across the plot; per visible series a halo circle (`r 8.5`, series colour 14%) and a ringed dot (`r 4.25`, `surface` fill, 2pt series stroke) at the value (at the stacked top when stacked) |
| Tooltip | Floating glass (`glassSurfaceLook("floating")`), 1pt `tone-border`, `radii.md`, 10pt padding, column gap 4; width `min(164, max(120, width − 16))`; 10pt from the top; right of the crosshair for the first 62% of the plot, else left, clamped 8pt inside; 13pt label in `muted`, rows with 6pt dot + 13pt `secondary` name and 13pt/600 tabular ink value, stacked Total row above a `border-subtle` hairline (Total in `muted` + 13pt/600 ink); `pointerEvents: none` |
| Empty state | Height `height`, centred, `radii.lg` (16), 1pt `tone-border`, `subtle` fill, 13pt `muted` text: `emptyLabel` ?? `"No data"` / `"暂无数据"` |
| Focus | Plot hit layer gets the standard double-ring focus halo (`focusRing()`), radius `radii.sm`; `cursor: pointer` when `onPointClick` is set |

## Drawing and series

- **Curve modes**: `smooth` uses Tone's monotone cubic (Fritsch–Carlson, ported from d3-shape `curveMonotoneX`: two points collapse to a straight line, three or more emit cubic Béziers with one-sided end tangents); `linear` emits `L`; `step` emits step-after segments (horizontal to the next X, then vertical). Non-finite values break the path into separate `M` subpaths — no `NaN` reaches the canvas.
- **Stacking**: stacked bounds accumulate positive values above 0 and negative values below 0 per label; the stacked area path runs the top curve forward and the base curve reversed with the same interpolation, closed back to the first base point.
- **Order on the canvas**: threshold bands → grid/zero lines → per-series gradient area → curve (or single-point marker) → reference lines → hover crosshair, halos and dots. Areas fill with a `Path2D` gradient; lines stroke a `Path2D` with dash state reset afterwards.
- **Single point**: one label/data point sits at the plot centre, draws the 4pt ringed marker and still supports hover/crosshair/click (index 0).
- **Hidden series**: legend toggles remove a series from the domain, stacking, drawing, tooltip and readout; the last visible series cannot be hidden.

## Interaction, keyboard and accessibility

- **Pointer**: `onMouseMove` on the plot layer resolves the nearest label index from local X (12pt tolerance past either edge); leaving clears the hover. Pressing (`clickCount > 0`) resolves the exact tapped index and activates it: hover moves there and `onPointClick(payload)` fires with `{ index, label, values }` where `values` holds the raw value of each visible series that has a value at that index.
- **Keyboard** (plot layer is focusable): focus selects index 0; `ArrowRight`/`ArrowLeft` step (from nothing, Right → 0 and Left → last), `Home`/`End` jump to the ends, `Escape` clears, and `Enter`/`Space` activate the hovered point. Pointer presses do not reset focus to index 0 (a pointer-down flag guards the focus handler); keyboard activation is handled on key-down and ignored when a click arrives with `clickCount === 0` so it never double-fires.
- **Legend**: pressing an item toggles it (`accessibilityState.pressed`); at least one series stays visible.
- **Accessibility**: the plot layer is `role="image"` with `accessibilityLabel` (`ariaLabel`, default `"Line and area chart"`) and an `accessibilityDescription` carrying the live readout (`"<label>: <series> <value>, …"`); a visually hidden 1×1 `accessibilityLiveRegion="polite"` view (`${testID}-live`) mirrors the readout for screen readers. Legend items are `role="button"` toggles with the series label. Axis/band/reference labels are real `Text` nodes. The canvas is hidden from assistive technology.
- **Tooltip & readout**: show the label, each visible series with a value (formatted by `valueFormatter`, default grouped number up to 3 decimals), and the stacked Total row when `stacked` and more than one series is visible (`合计` in zh, `Total` in en).

## Multi-chart sync — `ToneChartSyncProvider`

Wrap charts in `ToneChartSyncProvider` and give them the same `syncId`: hovering, keyboard-stepping or clicking one chart updates the shared channel, and every chart on that channel renders the same active index (crosshair, tooltip and readout). Charts without `syncId` ignore the provider and keep local hover.

- Uncontrolled: `defaultActiveIndex` seeds the default channel (`__tone_chart_default__`).
- Controlled: pass `activeIndex` (including `null`); it overrides channel entries for every chart, and `onActiveIndexChange(index, label, syncId)` reports changes (the default channel reports `syncId` as `undefined`).
- `useToneChartSync(syncId?)` returns `{ activeIndex(), activeLabel(), setActiveIndex(index, label?), isSynced }` — reactive accessors because NSH renders once. Outside a provider it is a no-op with `isSynced: false`.
- Charts only participate when they have both a `syncId` and a provider (matching Tone).

## API — `ToneLineAreaChart`

| Prop | Type | Notes |
|---|---|---|
| `labels` | `string[]` | X-axis labels, one per data index |
| `series` | `ToneChartSeries[]` | `{ id, label, data, colorVar?, area?, dashed? }`; first series 2pt, others 1.75pt |
| `height` | `number = 224` | Chart height in points |
| `valueFormatter` | `(v:number)=>string` | Tooltip/readout values; default `defaultChartValueFormatter` |
| `yTickFormatter` | `(v:number)=>string` | Y tick labels; default `formatDefaultChartYTick(tick, span)` |
| `ariaLabel` | `string = "Line and area chart"` | Accessible name of the plot / empty box |
| `showGrid` | `boolean = true` | Horizontal grid lines (zero line still shown across zero when off) |
| `showLegend` | `boolean = true` | Toggleable legend row |
| `smooth` | `boolean = true` | Smooth monotone curves when `curve` is not set |
| `curve` | `"smooth" \| "linear" \| "step"` | Overrides `smooth` |
| `stacked` | `boolean = false` | Cumulative stacked areas/lines + Total tooltip row |
| `syncId` | `string` | Shared channel inside `ToneChartSyncProvider` |
| `referenceLines` | `ToneChartReferenceLine[]` | `{ value, label?, colorVar?, dashed? }` |
| `thresholdBands` | `ToneChartThresholdBand[]` | `{ from, to, label?, colorVar? }` |
| `onPointClick` | `(payload: ToneChartPointClickPayload)=>void` | Click/tap or Enter/Space; payload `{ index, label, values }` |
| `emptyLabel` | `string` | Overrides `"No data"` / `"暂无数据"` |
| `locale` | `string` | Copy locale (`en` / `zh*`); default NSH `locale()` |
| `testID` | `string` | Prefix; children use `-plot`, `-canvas`, `-plot-wrap`, `-legend`, `-tick-N`, `-x-N`, `-band-label-N`, `-ref-label-N`, `-tooltip`, `-tooltip-label`, `-tooltip-row-<id>`, `-tooltip-value-<id>`, `-tooltip-total`, `-tooltip-total-value`, `-live`, `-empty`, `-empty-text` |
| `class` / `className` / `style` | — | Root styling extensions |

`ToneChartSyncProvider` props: `children`, `defaultActiveIndex?`, `activeIndex?`, `onActiveIndexChange?(index, label?, syncId?)`.

## Look exports and pure helpers

`packages/tone/src/looks/chart.ts` (shared foundation; also exported from `nsh-tone/charts`):

- Types: `ToneChartCurve`, `ToneChartReferenceLine`, `ToneChartThresholdBand`, `ToneChartPointClickPayload`, `ToneChartSeries`, `ToneChartSyncState`, `ToneChartCopy`, `ChartNiceScale`, `ChartDomainInput`, `ChartDomain`, `ChartStackBounds`, `ChartPoint`, `ChartTooltipMetrics`.
- Constants: `CHART_COLOR_VARS`, `CHART_SEQ_VARS`, `CHART_DEFAULT_HEIGHT = 224`, `CHART_PAD_LEFT = 48`, `CHART_PAD_TOP = 14`, `CHART_PAD_RIGHT = 16`, `CHART_PAD_BOTTOM = 28`, `CHART_MIN_PLOT = 80`, `CHART_TIP_WIDTH = 164`, `CHART_TIP_MIN_WIDTH = 120`, `CHART_TIP_TOP = 10`, `CHART_TIP_MARGIN = 8`, `CHART_LABEL_MIN_GAP = 72`, `CHART_AREA_ALPHA = 0.14`, `CHART_STACKED_AREA_ALPHA = 0.24`, `CHART_STACKED_AREA_BOTTOM_ALPHA = 0.04`, `CHART_BAND_ALPHA = 0.09`, `CHART_HOVER_HALO_RADIUS = 8.5`, `CHART_HOVER_HALO_ALPHA = 0.14`, `CHART_HOVER_DOT_RADIUS = 4.25`, `CHART_SINGLE_POINT_RADIUS = 4`, `CHART_TIP_OFFSET = 12`, `CHART_TIP_SIDE_RATIO = 0.62`, legend constants.
- Pure functions: `resolveChartCopy`, `defaultChartValueFormatter`, `formatDefaultChartYTick`, `resolveChartCurve`, `resolveChartColor`, `resolveChartLineColor`, `resolveChartBandColor`, `chartExtent`, `chartTickStep`, `niceChartScale`, `computeChartDomain`, `computeChartStackBounds`, `chartFiniteRuns`, `buildChartCurvePath`, `buildChartBaselineAreaPath`, `buildChartStackAreaPath`, `resolveChartHoverIndex`, `nextChartHoverIndex`, `toggleChartSeriesVisibility`, `visibleChartSeries`, `buildChartPointClickPayload`, `buildChartReadout`, `clampChartTipLeft`, `chartTooltipMetrics`, `chartLabelStep`, `chartXLabelVisible`, `chartXLabelAlign`.

`packages/tone/src/looks/line-area-chart.ts`:

- Types: `LineAreaChartLayout`, `LineAreaChartLayoutInput`, `LineAreaChartPalette`, `LineAreaChartDrawState`, `LineAreaChartColoredSeries`, `LineAreaChartLookOptions`.
- Constants: `LINE_AREA_CHART_TICK_FONT_SIZE = 12`, `LINE_AREA_CHART_LABEL_WIDTH = 64`, `LINE_AREA_CHART_TIP_PADDING = 10`, `LINE_AREA_CHART_LEGEND_DOT = 8`, `LINE_AREA_CHART_HIDDEN_OPACITY = 0.42`, `LINE_AREA_CHART_TOOLTIP_DOT = 6`.
- Pure functions: `computeLineAreaChartLayout`, `lineAreaChartX`, `lineAreaChartY`, `lineAreaChartPalette`, `drawLineAreaChart` (draws into any Canvas 2D-compatible context with a resolved palette — unit-testable with a mock context), plus `lineAreaChartLook(options)` returning geometry getters, `draw`, `toggle`, `readout`, `tooltipMetrics` and every style (root, legend, legend item/dot/text, plot wrap, canvas, focus ring, hit layer, tick/X labels, band/reference labels, tooltip parts, empty box, live region).

`packages/tone/src/ui/chart-sync.tsx`: `ToneChartSyncContext`, `TONE_CHART_DEFAULT_SYNC_CHANNEL`, `ToneChartSyncProvider(props)`, `useToneChartSync(syncId?)`.

`packages/tone/src/ui/line-area-chart.tsx`: `ToneLineAreaChart(props)` + re-exported chart types. All three entry points (`nsh-tone`, `nsh-tone/charts`, looks/ui barrel) export the suite.

## Tests and verification

- `tests/components/line-area-chart.test.tsx` **7/7** passing: shared foundation (copy, curve resolution, nice tick steps/scales, tick formatting incl. compact and U+2212, decimal/negative/stacked/empty/ref-extended domains, stacked bounds incl. negatives and short series, linear/step/smooth/NaN-split paths, baseline/stacked area paths, hover index + keyboard steps, legend toggle protection, payload/readout/tip clamping, label thinning/alignment); desktop render (plot 366×182 inside 430×224 wrapper, tick decimals/negatives/compact/custom formatter, band/ref labels, accessibility roles + legend `pressed`, zh/en/custom empty boxes with border/radius/subtle fill); `drawLineAreaChart` with a mock canvas (band fill, 5 grid strokes, area gradient stops 0.14→0, 2pt vs 1.75pt dashed strokes, reference line, crosshair `[3,3]`, halo/dot arcs at stacked/unstacked values, single-point marker with 3 arcs, hidden series excluded, stacked gradients 0.24→0.04 and stacked hover tops); keyboard/pointer (Tab focus → index 0, Arrow/Home/End/Escape, tooltip left/right anchoring 152/238, Enter/Space single activation, exact tap at index 3, hover center Q3 + leave clear, click payloads, single-point click); legend & stacked (hide/show rows, last-visible guard, stacked Total 75, rescale domain when a series hides, 合计/目标带/基线 zh copy); sync provider (uncontrolled pair both directions + hover sync, controlled Pin 04 / Reset / chart-initiated 03 and 05); dark scheme tokens (`subtle`/`border`/`faint`), linear/step/grid-off variants.
- Package check: `nsh-tone/charts` now resolves and exports `ToneLineAreaChart`, `ToneChartSyncProvider` and the foundation (previously the reserved empty entry).
- Screenshots: `docs/screenshots/line-area-chart/{light,dark}.png` (800×442, web target) show the 12-month revenue/cost demo with smooth curve, gradient area, dashed cost line, target reference line, baseline band and legend; gallery gains the **Line & Area Chart 折线面积图** card (`gallery/src/demos/line-area-chart.tsx`, width 760) and `docs/screenshots/gallery/{light,dark}.png` were recaptured at 1100×22922; `gallery/App.test.tsx` adds a demo interaction test (curve cycle, stacked total `$122k`, Sep click status, legend hide/show, empty + reset).
- Audit & gates: `node scripts/tone.mjs audit` 520 files · 24 rules · 0 MUST / 0 SHOULD; `tests/look-guard.test.ts` 3/3; `tests/gallery.test.ts` passes with the new component shot entry (800×442); `node scripts/progress.mjs --check --strict` passes (132/222 after closing); full `node scripts/run-tests.ts` 21/21.

## Differences from Tone

- **Rendering**: Tone renders SVG paths, gradients and motion (`motion/react` path-length draw-in, staggered line reveal, tooltip enter/exit spring, fade crosshair, `AnimatePresence`); NSH draws the plot on a `Canvas` with `Path2D` SVG path strings and renders ticks, labels, legend, tooltip and live region as native `Text`/`View`. The chart and tooltip render statically (no draw-in or tooltip motion), which also satisfies reduced/instant motion.
- **Curves**: `curveMonotoneX`, linear and step-after are ported into pure path builders (no d3-shape/d3-scale/d3-array/d3-delaunay dependency); nice ticks implement d3's linear `nice(4)`/`ticks(4)` thresholds.
- **Hover resolution**: nearest label is computed by rounding the X ratio; no Delaunay triangulation is needed for one-dimensional X labels.
- **Touch**: `onMouseMove` + `onPress` cover hover and tapping; there is no separate pointer-capture drag crosshair (touch users tap a point to activate it). Upstream's `clickCount` pointer-down guard and focus-selects-first behaviour are preserved.
- **Colours**: NSH tokens are resolved via `toneColor`; `colorVar` accepts a token name, a `var(--token)` string, or a raw `#hex`/`rgb()` override. Sequential chart tokens are available as `CHART_SEQ_VARS` for upcoming chart components.
- **Sync hook**: `useToneChartSync` returns reactive accessors (`activeIndex()`, `activeLabel()`) instead of snapshotted fields because NSH components render once; the provider API (`defaultActiveIndex`, `activeIndex`, `onActiveIndexChange`) and channel semantics match Tone.
- **Copy and accessibility**: NSH exposes roles/names through `accessibilityLabel` / `role="image"` / `accessibilityState.pressed` / `accessibilityLiveRegion="polite"` instead of DOM `aria-*`; the live region is a visually hidden 1×1 view (`${testID}-live`), and the readout is also mirrored in the plot's `accessibilityDescription`.
- **Tooltip overflow**: long series lists are clipped by the tooltip's `maxHeight` (`height − 16`); NSH does not nest a scroll view inside the floating chip.
- **Styling props**: NSH adds `testID`, `class`/`className` and `style`; arbitrary HTML attributes and `data-tone-*` attributes are not forwarded.
