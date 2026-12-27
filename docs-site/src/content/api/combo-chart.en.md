---
title: Combo Chart
description: "ToneComboChart — Tone UI's dual-axis bar + line combination chart adapted to NSH: an NSH Canvas draws horizontal grid lines (from the left bar ticks, or the right line ticks when no bars are visible), the 6pt hover slot band, grouped or stacked bars on an include-zero left axis (0.88 / 0.9 alpha, 0.42 when another slot is hovered), line series on an independent right axis (2pt monotone/linear/step strokes, dashed [4,4] when dashed, 4pt points with a 2pt surface ring for single points), axis-bound reference lines (1.25pt dashed [4,3]) and the hover crosshair with surface-ringed line dots; native Text/View overlays provide both tick rows, top axis captions, thinned category labels, reference labels, a toggleable legend above the plot, a floating glass tooltip, a polite live region, pointer hover/click, keyboard ArrowLeft/Right/Home/End/Escape/Enter/Space, syncId with ToneChartSyncProvider and the empty box."
order: 125
group: core
---

# Combo Chart

`ToneComboChart` is Tone's **dual-axis bar + line combination chart**: bars read the left axis (domain includes zero, positive-only top, 8% negative pad, 10% top pad, nice 4-step ticks) while line series read an independent right axis (no forced zero: 8% pad below / 10% above when non-zero, empty → `[0, 100]`). Grouped bars sit 4–28pt wide with 3pt gaps; stacked bars are 56% of the slot clamped 8–40pt. Line colours shift chart index 1 to index 3 (`tone-chart-4`) so one bar series and the first line never share `tone-chart-2`.

`looks/combo-chart.ts` holds the dual-axis scales, series colour resolution, layout/bar/line geometry, hover slot resolution, readout, palette, Canvas drawing and look styles; `ui/combo-chart.tsx` renders the legend, Canvas, axis/ticks/category/reference labels, tooltip, live region, empty box and all interactions (bucket data/A). Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `width: 100%`, column, `gap: 12`; optional `style` merged last |
| Plot wrap | `position: relative`, `width: 100%`, height = `height` (default 240), `userSelect: none` |
| Padding | top 14pt (22pt when `leftAxisLabel` or `rightAxisLabel`), bottom 28pt, left 48pt, right 48pt when lines are visible (else 16pt); plot `W = max(80, width − 48 − right)`, `H = max(80, height − top − 28)` |
| Canvas | Absolute full-bleed `Canvas`, a11y-hidden (`accessible={false}`, `focusable={false}`, `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`), scales to the layout box |
| Hover slot band | Fill `surface-hover`, rounded rect radius 6 at `padLeft + idx × slotW + 2`, `slotW − 4` wide, full plot height |
| Grouped bars | `barW = clamp((slotW − 2×min(12, slotW×0.2) − 3×(n−1)) / n, 4, 28)`, gap 3, radius `min(barRadius, barW/2)` (default 4), opacity 0.88 (0.42 when another slot is hovered), min height 2pt, positioned from the zero line |
| Stacked bars | `barW = clamp(slotW×0.56, 8, 40)`, gap 0, last series radius `min(barRadius, barW/2)`, inner segments 1.5pt, min height 1.5pt, opacity 0.9, positives stack above zero and negatives below |
| Line series | 2pt stroke (`round` caps/joins), curve `smooth` (default) / `linear` / `step`, dashed `[4, 4]` when `dashed`; single finite point → 4pt dot with 2pt `surface` ring |
| Reference lines | 1.25pt stroke, dashed `[4, 3]` (solid when `dashed: false`), bound to the left axis unless `axis: "right"`, colour `colorVar` (token/`#hex`/`rgb()`/`hsl()`) or `tone-border-strong` |
| Crosshair | On hover: vertical 1pt dashed `[3, 3]` line at the slot centre (`tone-border-strong`) plus a 4pt surface-filled, 2pt series-coloured ringed dot on each visible line with a finite value |
| Grid lines | 1pt `tone-border-subtle` horizontal lines at the left ticks when bars are visible, else at the right ticks (suppressed by `showGrid={false}`) |
| Axis captions | Top 1pt offset, 12pt medium 500 `faint`: left caption left-aligned over half the plot, right caption right-aligned over the plot (right hidden when no lines) |
| Ticks | 12pt regular `faint`, tabular numerals, `formatDefaultChartYTick` (ASCII minus) or custom formatters; left column ends 8pt before the plot, right column starts 8pt after |
| Category labels | 12pt centred 64pt boxes, bottom offset 22pt, thinned by `max(1, ceil(count / max(3, floor(plotW / 64))))` (last label always kept); active label `tone-ink` weight 600 |
| Reference labels | 12pt medium 500, 17pt above the line: left-aligned `padLeft + 4` (plotW − 8 wide) or right-aligned over the plot (plotW − 2 wide); colour `colorVar` or `muted` |
| Legend (above plot, `showLegend`) | Row, wrap, `gap: 12`, item `gap: 6`, padding 6×2pt, `radii.sm`; bar dot 8×8 r2, line marker 12×2 r1, label `text.sm` medium `secondary`; hidden item opacity 0.42; hover fill `surface-hover`, focus ring |
| Tooltip | 176pt wide glass floating surface (`left` from `chartTooltipMetrics`, `top: 10`, `maxHeight: height − 16`), 10pt padding, 1pt `tone-border`, `radii.md`, label 6pt bottom margin (`text.sm` medium `muted`), rows `space-between` with 6pt bar dot / round line dot, name `secondary`, value `semibold tone-ink` tabular; `pointerEvents: none` |
| Live region | Absolute 1×1 hidden `accessibilityLiveRegion="polite"` Text carrying the readout |
| Empty state | Full-width `height` box, `radii.lg`, 1pt `tone-border`, `subtle` fill, `role="image"` labelled `ariaLabel ?? "Dual-axis combination chart"`, `text.sm` `muted` text `emptyLabel ?? "No data"` / `"暂无数据"` |

## Scales, colours and readout

- **Left axis (bars)**: finite bar values (or per-label positive / negative stacked sums) plus reference lines not bound to the right axis; `includeZero` forces zero into the domain, positive-only max, negative domain padded 8% below, positive max padded 10% above, then `niceChartScale(..., 4)`. Empty → `[0, 100]`.
- **Right axis (lines)**: finite line values plus `axis: "right"` reference lines; `includeZero = false`, domain padded 8% below / 10% above when non-zero, empty → `[0, 100]`.
- **Series colours**: bars cycle `tone-chart-1..8` from index 0; line index `n` uses `barCount + n`, with index 1 shifted to 3 (`chart-4`); `colorVar` overrides via `resolveChartColor` (token name, `var(--token)`, `#hex`, `rgb()`/`hsl()`).
- **Readout / tooltip**: bars first then lines, bars using `leftValueFormatter` (default grouped number) and lines `rightValueFormatter`; `"<label>: <name> <value>, …"`; tooltip rows carry `-tooltip-row-<id>` / `-tooltip-value-<id>`.

## Interaction, keyboard and accessibility

- **Pointer**: moving over the plot resolves the slot from the local X with ±12pt tolerance past the plot edges (clamped to the first/last slot), updates hover and clears on leave; pressing (pointer down + press) selects that slot and fires `onPointClick` with `{ index, label, values }` containing every visible bar and line value at the index.
- **Keyboard** (plot overlay): focus selects slot 0 when nothing is hovered; ArrowLeft / ArrowRight step and clamp, Home → first, End → last, Escape clears hover (`null`; Left from null picks the last slot); Enter / Space fire `onPointClick` exactly once (keyboard activation arrives with `clickCount === 0` and is ignored by the press handler); IME-composing key events are ignored.
- **Sync**: with `syncId` inside `ToneChartSyncProvider`, hover reads/writes the shared channel (`accessibilityState.selected` when synced active); without a provider or id the chart keeps local hover state.
- **Legend**: focusable `role="button"` items with `accessibilityState.pressed`; toggling hides/shows a series and always keeps at least one visible; hidden bars/lines leave scales, ticks, bars/lines and tooltip rows.
- **Accessibility**: the plot overlay is a focusable `role="image"` with `ariaLabel` and `accessibilityDescription` equal to the live readout; the live region is polite; the Canvas is hidden from accessibility.

## API — `ToneComboChart`

| Prop | Type | Notes |
|---|---|---|
| `labels` | `string[]` | Category labels (one slot per label) |
| `barSeries` | `ToneBarSeries[]` | `{ id, label, data, colorVar? }` on the left axis |
| `lineSeries` | `ToneChartSeries[]` | `{ id, label, data, colorVar?, dashed? }` on the right axis |
| `height` | `number = 240` | Chart height in points |
| `leftAxisLabel` / `rightAxisLabel` | `string` | Axis captions (raise top padding to 22pt; right hidden when no lines) |
| `leftTickFormatter` / `rightTickFormatter` | `(v:number)=>string` | Tick text (default `formatDefaultChartYTick`) |
| `leftValueFormatter` / `rightValueFormatter` | `(v:number)=>string` | Tooltip/readout values (default grouped number) |
| `stackedBars` | `boolean = false` | Stack bars cumulatively per category |
| `curve` | `"smooth" \| "linear" \| "step" = "smooth"` | Line interpolation |
| `barRadius` | `number = 4` | Bar corner radius (clamped to half the bar width; stacked inner segments stay 1.5pt) |
| `showGrid` | `boolean = true` | Horizontal grid lines |
| `showLegend` | `boolean = true` | Toggleable legend above the plot |
| `syncId` | `string` | Shared channel ID for `ToneChartSyncProvider` |
| `referenceLines` | `ToneComboReferenceLine[]` | `{ value, label?, colorVar?, dashed?, axis?: "left" \| "right" }` |
| `onPointClick` | `(payload: ToneChartPointClickPayload) => void` | Pointer click / Enter / Space activation (`{ index, label, values }`) |
| `ariaLabel` | `string` | Accessible name (default `"Dual-axis combination chart"`) |
| `emptyLabel` | `string` | Overrides `"No data"` / `"暂无数据"` |
| `locale` | `string` | Copy locale (`en` / `zh*`); default NSH `locale()` |
| `testID` | `string` | Prefix; children use `-plot-wrap`, `-plot`, `-canvas`, `-live`, `-live-text`, `-tooltip`, `-tooltip-label`, `-tooltip-row-<id>`, `-tooltip-value-<id>`, `-legend`, `-legend-<id>`, `-legend-marker-<id>`, `-axis-left`, `-axis-right`, `-ltick-<n>`, `-rtick-<n>`, `-category-<n>`, `-ref-label-<n>`, `-empty`, `-empty-text` |
| `class` / `className` / `style` | — | Root styling extensions |

NSH deviations: static bars/lines (no spring grow, path draw-in or stagger animation; bar alpha is static), tooltip without enter/exit motion, and pointer resolution on the category axis only. `data-tone-*` / arbitrary HTML pass-through do not apply.

## Look exports and pure helpers

`packages/tone/src/looks/combo-chart.ts` (also exported from `nsh-tone/charts`):

- Types: `ToneComboReferenceLine`, `ComboAxisScale`, `ComboColoredBar`, `ComboColoredLine`, `ComboChartLayoutInput`, `ComboChartLayout`, `ComboBarRect`, `ComboChartPalette`, `ComboChartDrawState`, `ComboLegendItem`, `ComboChartLookOptions`.
- Constants: `COMBO_CHART_DEFAULT_HEIGHT = 240`, `COMBO_CHART_DEFAULT_WIDTH = 480`, `COMBO_CHART_PAD_TOP = 14`, `COMBO_CHART_PAD_TOP_AXIS_LABEL = 22`, `COMBO_CHART_PAD_BOTTOM = 28`, `COMBO_CHART_PAD_LEFT = 48`, `COMBO_CHART_PAD_RIGHT = 16`, `COMBO_CHART_PAD_RIGHT_AXIS = 48`, `COMBO_CHART_MIN_PLOT = 80`, `COMBO_CHART_AXIS_LABEL_Y = 1`, `COMBO_CHART_TICK_TOP_OFFSET = 8`, `COMBO_CHART_CATEGORY_BOTTOM_OFFSET = 22`, `COMBO_CHART_CATEGORY_WIDTH = 64`, `COMBO_CHART_LABEL_MIN_GAP = 64`, `COMBO_CHART_BAR_GAP = 3`, `COMBO_CHART_STACK_MIN_BAR = 8`, `COMBO_CHART_STACK_MAX_BAR = 40`, `COMBO_CHART_STACK_SLOT_RATIO = 0.56`, `COMBO_CHART_GROUP_MIN_BAR = 4`, `COMBO_CHART_GROUP_MAX_BAR = 28`, `COMBO_CHART_GROUP_SLOT_INSET = 12`, `COMBO_CHART_GROUP_SLOT_RATIO = 0.2`, `COMBO_CHART_BAR_OPACITY = 0.88`, `COMBO_CHART_STACK_BAR_OPACITY = 0.9`, `COMBO_CHART_BAR_DIM_OPACITY = 0.42`, `COMBO_CHART_LINE_WIDTH = 2`, `COMBO_CHART_LINE_DASH = [4, 4]`, `COMBO_CHART_POINT_RADIUS = 4`, `COMBO_CHART_POINT_STROKE = 2`, `COMBO_CHART_REF_LINE_WIDTH = 1.25`, `COMBO_CHART_REF_DASH = [4, 3]`, `COMBO_CHART_REF_LABEL_TOP_OFFSET = 17`, `COMBO_CHART_CROSSHAIR_DASH = [3, 3]`, `COMBO_CHART_HOVER_HIGHLIGHT_RADIUS = 6`, `COMBO_CHART_TICK_FONT_SIZE = 12`, `COMBO_CHART_AXIS_LABEL_FONT_SIZE = 12`, `COMBO_CHART_TIP_WIDTH = 176`, `COMBO_CHART_TIP_PADDING = 10`, `COMBO_CHART_TIP_LABEL_MARGIN = 6`, `COMBO_CHART_HOVER_TOLERANCE = 12`, `COMBO_CHART_BAR_MIN_HEIGHT = 2`, `COMBO_CHART_STACK_MIN_HEIGHT = 1.5`, `COMBO_CHART_LEGEND_GAP = 12`, `COMBO_CHART_LEGEND_ITEM_GAP = 6`, `COMBO_CHART_LEGEND_DOT_SIZE = 8`, `COMBO_CHART_LEGEND_LINE_WIDTH = 2`, `COMBO_CHART_LEGEND_LINE_END = 12`, `COMBO_CHART_TOOLTIP_DOT_SIZE = 6`, `COMBO_CHART_HIDDEN_OPACITY = 0.42`.
- Pure functions: `computeComboAxisScale`, `comboLineColorIndex`, `resolveComboSeries`, `computeComboChartLayout`, `comboLeftY`, `comboRightY`, `comboSlotStart`, `comboSlotCenterX`, `comboGroupStart`, `resolveComboHoverSlot`, `comboBarRects`, `comboLinePoints`, `buildComboReadout`, `comboChartPalette`, `drawComboChart`, `comboChartLook(options)`.
