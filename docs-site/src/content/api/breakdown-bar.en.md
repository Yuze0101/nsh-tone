---
title: Breakdown Bar
description: "ToneBreakdownBar — Tone UI's segmented proportion bar adapted to NSH: native Views draw a pill-cornered track (default 10pt high, 2pt gaps, surface-muted base) with proportional segment widths (min 4pt, 32% opacity while dimmed), a header with caption title and polite live status (active segment dot + label + value + share, or the formatted total / `sum / total (share%)` in milestone mode), and a dot legend with value + percentage (or per-segment `detail`), 55% dimming of non-highlighted rows, controlled/uncontrolled selection, click/hover/focus and Arrow/Home/End/Escape keyboard stepping with wrap-around."
order: 124
group: core
---

# Breakdown Bar

`ToneBreakdownBar` is Tone's **segmented proportion bar**: a single horizontal track whose segments are proportional to each segment's clamped value (or to an optional milestone `total` when `total > sum`), with a compact dot legend below. Clicking or pressing a segment or legend row toggles its selection (controlled `activeId` or uncontrolled); hovering or focusing highlights it; the header swaps the total for the active segment's dot, label, value and share; everything else dims. Arrow keys wrap through the positive segments, Home/End jump, Escape clears, and `onSelect` receives the resolved segment.

Everything is native NSH `View`/`Text` inside a horizontal flex track — no Canvas or SVG — so `looks/breakdown-bar.ts` holds normalization, stats, share formatting, keyboard targets, copy and styles, and `ui/breakdown-bar.tsx` renders the header, track and legend (bucket data/A). Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `width: 100%`, column, `gap: 12`; optional `style` merged last; optional `rtl` sets `direction: rtl` |
| Header (when `title`, `showTotal` or an active segment is present) | Row, wrap, baseline-aligned, space-between, `gap: 8`: caption title (`text.caption`, medium 500, `tone-ink`) on the left; status row (`gap: 8`, `accessibilityLiveRegion="polite"`) on the right |
| Status — idle | Total text (`text.sm`, medium 500, `secondary`, tabular): `valueFormatter(sum)` or `sum / total (share%)` in milestone mode (`total > sum`, share = `sum / total`) |
| Status — active | 8pt colour dot + label (`text.sm` medium 500 `tone-ink`) + value (`text.sm` regular `muted`, tabular) + share (`text.sm` `faint`, tabular); replaces the total |
| Track | `role="group"`, `width: 100%`, height `height` (default 10), row, stretch, `gap: 2`, `overflow: hidden`, pill radius `height / 2`, `surface-muted` fill |
| Segments (rendered) | Only segments with `safeValue > 0`; width `safeValue / denominator × 100%`, `height: 100%`, `minWidth: 4`, `flexShrink: 0`, `backgroundColor` = colour cycle `tone-chart-1..8` (or `colorVar`); the first segment rounds its start corners and the last its end corners to the pill radius (`rtl` swaps the sides); non-highlighted segments draw at 32% opacity |
| Segment interaction | Focusable `role="button"`, `accessibilityLabel` `"<label>: <value> (<share>)"`, `accessibilityState.pressed` = selected, `cursor: pointer`, focus ring with pill radius |
| Legend (when `showLegend`) | Row, wrap, `columnGap: 8`, `rowGap: 6`; one focusable `role="button"` row per segment (including zero values): `gap: 6`, `radii.md`, padding 8×4pt, selected → `surface-selected` fill, hover → `surface-hover` fill, `opacity: 0.55` when another segment is highlighted |
| Legend row content | 8pt dot (4pt radius) + label (`text.sm` medium 500 `tone-ink`) + value (`text.sm` `muted` tabular) + when `showPercent` the `detail` annotation if present else the rounded share (`text.sm` `faint` tabular) |
| Empty state | `minHeight: 68`, full-width centred `radii.lg` box, 1pt `tone-border`, `subtle` fill, padding 16×12pt, `role="image"` with `ariaLabel ?? "Breakdown bar"` / `"占比条形图"`, 13pt `muted` text `emptyLabel ?? "No data"` / `"暂无数据"`; shown when there are no segments or the denominator is not positive |

## Values, shares and milestone mode

- **Normalization**: `safeValue = Number.isFinite(value) ? Math.max(0, value) : 0`; colours resolve `colorVar` (token, `var(--token)`, `#hex`/`rgb()`) or cycle `tone-chart-1..8`; the raw `value` is kept on the resolved segment passed to `onSelect`.
- **Denominator**: `sum = Σ safeValue`; `hasMilestoneTarget = total !== undefined && Number.isFinite(total) && total > sum`; `denominator = hasMilestoneTarget ? total : sum`. Milestone mode leaves the unfilled remainder as the track's `surface-muted` base and sizes widths and shares against `total`.
- **Formatting**: values use `valueFormatter` when provided, else `formatToneNumber(value, { locale })` (comma grouping, U+2212 minus). Shares are `formatToneNumber(safeValue / denominator, { locale, percent: true, decimals })` with 1 decimal for shares in `(0, 0.1)` (e.g. `8.0%`, `4.0%`, `6.3%`) and 0 decimals otherwise (`48%`, `100%`).
- **Legend percentage vs detail**: `detail` replaces the share in the legend row (and its aria label) while the track segment's label and the active readout always use the share.

## Interaction, keyboard and accessibility

- **Selection**: `activeId` controls the selection when defined (including `null`); otherwise the component keeps its own state. Clicking/pressing a segment or legend row toggles (`selectedId === id → null`, else `id`), calls `onActiveChange(id | null)` and then `onSelect(resolvedSegment)`. In controlled mode the prop decides what stays selected.
- **Highlight**: `highlightedId = hoveredId ?? selectedId`; the active header segment is looked up in all resolved segments (so hovering a zero-value legend row shows its readout and dims all track segments). Hovering/focusing a segment or legend row sets the hover; blurring or leaving a legend row clears it when it is still current; leaving the root clears the hover.
- **Keyboard** (on track segments): ArrowRight / ArrowDown → next positive segment (wraps), ArrowLeft / ArrowUp → previous (wraps), Home → first, End → last; the target becomes selected and receives focus (with a 0ms focus retry). Escape clears both the hover and the selection (`onActiveChange(null)`); IME-composing keys are ignored. Enter/Space activate the focused segment through the normal press path (toggle + `onSelect`).
- **Accessibility**: the track is `role="group"` with `accessibilityLabel` = `ariaLabel ?? "Segmented breakdown bar"` / `"分段占比条"`; segments and legend rows are `role="button"` with `accessibilityState.pressed`; the status row is a polite live region; the empty box is `role="image"`. Decorative dots are plain Views.

## API — `ToneBreakdownBar`

| Prop | Type | Notes |
|---|---|---|
| `segments` | `ToneBreakdownSegment[]` | `{ id, label, value, colorVar?, detail? }`; non-positive values stay in the legend but not on the track |
| `total` | `number` | Milestone target (`total > sum` switches total to `sum / total (share%)` and uses `total` as denominator) |
| `title` | `string` | Caption title above the track |
| `showTotal` | `boolean = true` | Show the formatted total / milestone total when nothing is active |
| `height` | `number = 10` | Track height in points (pill radius = height / 2) |
| `showLegend` | `boolean = true` | Show the dot legend |
| `showPercent` | `boolean = true` | Show percentage (or `detail`) in legend rows |
| `valueFormatter` | `(v:number)=>string` | Total, legend and active values; default `formatToneNumber(v, { locale })` |
| `activeId` | `string \| null` | Controlled selected id (`undefined` = uncontrolled) |
| `onActiveChange` | `(id: string \| null) => void` | Selection changes |
| `onSelect` | `(segment: ToneBreakdownSegment) => void` | Press/Enter/Space activation (receives the resolved segment with `safeValue` + `color`) |
| `ariaLabel` | `string` | Accessible name of the track and empty box |
| `emptyLabel` | `string` | Overrides `"No data"` / `"暂无数据"` |
| `locale` | `string` | Copy and number locale (`en` / `zh*`); default NSH `locale()` |
| `rtl` | `boolean` | NSH addition: right-to-left direction and mirrored pill corners |
| `testID` | `string` | Prefix; children use `-header`, `-title`, `-status-row`, `-active-dot`, `-active-label`, `-active-value`, `-active-share`, `-total`, `-track`, `-segment-<id>`, `-legend`, `-legend-<id>`, `-empty`, `-empty-text` |
| `class` / `className` / `style` | — | Root styling extensions |

NSH deviations: static final geometry (no spring scale-in or opacity color transitions), segments and legend rows are focusable Views (`role="button"`) instead of HTML buttons, `title` accepts text only, and `rtl` is an explicit prop because NSH has no document-level direction to inherit. `data-tone-*` / arbitrary HTML pass-through do not apply.

## Look exports and pure helpers

`packages/tone/src/looks/breakdown-bar.ts` (also exported from `nsh-tone/charts`):

- Types: `ToneBreakdownSegment`, `ResolvedBreakdownSegment`, `BreakdownBarStats`, `BreakdownBarCopy`, `BreakdownLegendItem`, `BreakdownBarLookOptions`.
- Constants: `BREAKDOWN_BAR_DEFAULT_HEIGHT = 10`, `BREAKDOWN_BAR_MIN_EMPTY_HEIGHT = 68`, `BREAKDOWN_BAR_MIN_SEGMENT_WIDTH = 4`, `BREAKDOWN_BAR_SEGMENT_GAP = 2`, `BREAKDOWN_BAR_DIM_OPACITY = 0.32`, `BREAKDOWN_BAR_LEGEND_DIM_OPACITY = 0.55`, `BREAKDOWN_BAR_DOT_SIZE = 8`, `BREAKDOWN_BAR_LEGEND_GAP_X = 8`, `BREAKDOWN_BAR_LEGEND_GAP_Y = 6`, `BREAKDOWN_BAR_LEGEND_PAD_X = 8`, `BREAKDOWN_BAR_LEGEND_PAD_Y = 4`, `BREAKDOWN_BAR_EMPTY_PAD_X = 16`, `BREAKDOWN_BAR_EMPTY_PAD_Y = 12`, `BREAKDOWN_BAR_SMALL_SHARE_THRESHOLD = 0.1`.
- Pure functions: `resolveBreakdownHeight`, `resolveBreakdownSegments`, `computeBreakdownStats`, `interactiveBreakdownSegments`, `breakdownSegmentWidthPct`, `breakdownShareRatio`, `breakdownShareDecimals`, `formatBreakdownShare`, `formatBreakdownValue`, `nextBreakdownIndex`, `resolveBreakdownBarCopy`, `breakdownBarLook(options)`.
