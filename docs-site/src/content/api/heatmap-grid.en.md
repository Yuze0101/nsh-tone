---
title: Heatmap Grid
description: "ToneHeatmapGrid — Tone UI's activity heatmap adapted to NSH: native View cells in a 7-row (Sunday–Saturday) calendar grid inside a horizontal Scroll (12×12pt cells, 4pt gap, half-small-radius corners, surface-muted fill, subtle border), five quantised intensity levels from the sequential chart palette, hover/focus readout (`count unit · date · label` or formatted total) beside a Less–More legend, roving keyboard focus (Tab enters the current cell; ArrowUp/Down step days, ArrowLeft/Right step weeks, Home/End jump), and a bordered subtle empty box."
order: 123
group: core
---

# Heatmap Grid

`ToneHeatmapGrid` is Tone's **activity heatmap**: a GitHub-style calendar grid of 7 weekday rows (Sunday..Saturday) × week columns, where each day is a 12×12pt cell coloured by its activity count. The leading week is padded to the UTC weekday of the first ISO `YYYY-MM-DD` date in `data`, so the first cell lands on its real weekday and the grid fills column by column. Above the grid, a header shows either the formatted total (`770 events`) or, while a cell is hovered or focused, the hovered readout (`4 events · 2026-01-01 · Release`), with a `Less`–`More` legend of five 10pt swatches on the right.

NSH has no HTML buttons, so `looks/heatmap-grid.ts` computes stats, levels, the calendar grid, keyboard targets, copy and styles, and `ui/heatmap-grid.tsx` renders native `View`/`Text` cells inside a horizontal `Scroll` (bucket data/—). Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `width: 100%`, column, `gap: 12`; optional `style` merged last |
| Header | Row, wrap, space-between, `gap: 8`: summary row on the left, legend on the right |
| Summary row | Row, wrap, centred, `gap: 4`: strong value (`tone-ink`, semibold, tabular, 13pt) + unit (`secondary`) when idle; when hovered `"<count> <unit>"` (raw count, both strong) + `·` (`faint`) + date (13pt mono `secondary`) + optional `·` + label (`secondary`) |
| Legend | Row, `gap: 4`: `Less` / `少`, five 10×10pt swatches (`radio` 0.35× small radius, 1pt `tone-border-subtle`, `surface-muted` base; levels 1–4 filled `tone-chart-seq-2..5`), `More` / `多`; labels 13pt `faint` |
| Scroll area | Horizontal NSH `Scroll` with `scrollbar={false}`, `width: 100%`, 4pt bottom padding; the grid inside aligns to the start (`width = weekCount × 12 + (weekCount − 1) × 4`) |
| Grid | Column, `gap: 4`, `role="grid"`, `accessibilityLabel` `"Activity heatmap"` / `"活动热力图"`; height fixed at `7 × 12 + 6 × 4 = 108pt` |
| Rows | Row, `gap: 4`, `role="row"`; seven rows, Sunday (row 0) through Saturday (row 6) |
| Cells | `12×12pt`, `flexShrink: 0`, `radii.sm × 0.5` corners, 1pt `tone-border-subtle` border, `surface-muted` fill, `overflow: hidden`; inner `position: absolute; inset: 0` fill in the level colour (levels 1–4 → `tone-chart-seq-2..5`, level 0 none) |
| Active cell (hovered/focused) | 1pt `tone-ink` border, static `1.18×` scale, `zIndex: 10` |
| Focus ring | Standard double-ring focus halo, `radii.sm × 0.5` |
| Leading pads | Empty 12×12pt cells for the days before the first date; hidden from assistive technology (`role="cell"` + hidden) |
| Empty state | `minHeight: 120`, full-width centred `radii.lg` (16) box, 1pt `tone-border`, `subtle` fill, 13pt `muted` text: `emptyLabel` ?? `"No data"` / `"暂无数据"`, `role="image"` with the heatmap aria label |

## Levels, stats and copy

- **Count clamping**: `max(0, count)` for finite counts, else `0`; totals and levels use clamped counts, while the hovered summary prints the raw `cell.count` (Tone parity).
- **Stats**: `maxCount = max(1, largest clamped count)`, `totalCount = sum of clamped counts`. The idle summary formats the total with `formatToneNumber` (comma grouping, U+2212 minus).
- **Levels**: `0` when count ≤ 0; else `r = count / maxCount` → `≤ 0.25` level 1, `≤ 0.5` level 2, `≤ 0.78` level 3, else level 4. Tone's `HEATMAP_OPACITIES = [0, 0.16, 0.36, 0.64, 0.94]` index the levels; levels 1–4 map to `tone-chart-seq-2..5` in both cells and legend swatches.
- **Calendar alignment**: the first ISO `YYYY-MM-DD` date's UTC weekday (0 = Sunday) offsets the padded grid; non-ISO dates start at 0. `weekCount = max(1, ceil((leadOffset + data.length) / 7))`.
- **Copy**: `en` → `{ Activity heatmap, No data, events, Less, More }`; `zh*` → `{ 活动热力图, 暂无数据, 次活动, 少, 多 }`. `unitLabel` overrides the unit; `emptyLabel` overrides the empty text.

## Interaction, keyboard and accessibility

- **Pointer**: hovering a cell shows its readout and active styling (border + 1.18× scale); leaving clears it and restores the total. Cells respond to `onMouseEnter` / `onMouseLeave`.
- **Roving focus**: only the current cell (`focusIdx`, initial 0, clamped to the data length) is focusable, so Tab enters the grid once (and leaves to the next chart). Focusing a cell selects it as both the focus target and the hovered readout; blurring clears the readout.
- **Keyboard**: ArrowDown → next day (+1), ArrowUp → previous day (−1), ArrowRight → next week (+7), ArrowLeft → previous week (−7), Home → first cell, End → last cell; every target is clamped to `[0, data.length − 1]`. Moving focus updates the roving index and retries focus after layout (IME-composing keys are ignored).
- **Accessibility**: the grid is `role="grid"`, rows `role="row"`, cells `role="cell"` with `accessibilityLabel` `"<date>: <clamped count> <unit>"` and `accessibilityState.selected` reflecting the active (hovered/focused) cell. Padding cells and the root wrapper are hidden from assistive technology where empty. The empty box is `role="image"` with the heatmap aria label.

## API — `ToneHeatmapGrid`

| Prop | Type | Notes |
|---|---|---|
| `data` | `ToneHeatmapCell[]` | `{ date: string; count: number; label?: string }`; dates drive week alignment |
| `unitLabel` | `string` | Readout unit; default `"events"` / `"次活动"` |
| `emptyLabel` | `string` | Overrides `"No data"` / `"暂无数据"` |
| `locale` | `string` | Copy locale (`en` / `zh*`); default NSH `locale()` |
| `testID` | `string` | Prefix; children use `-header`, `-summary-row`, `-summary`, `-summary-unit`, `-summary-sep`, `-summary-date`, `-summary-label-sep`, `-summary-label`, `-legend`, `-legend-less`, `-swatch-N`, `-legend-more`, `-scroll`, `-grid`, `-row-N`, `-pad-<row>-<col>`, `-cell-<idx>`, `-cell-fill-<idx>`, `-empty`, `-empty-text` |
| `class` / `className` / `style` | — | Root styling extensions |

NSH deviations: static final geometry (no transition on the active scale; the 1.18× scale is static), cells are focusable `role="cell"` Views with roving focus instead of HTML buttons, the horizontal overflow container is NSH `Scroll` with the scrollbar hidden, and `data-tone-*` / arbitrary HTML pass-through do not apply.

## Look exports and pure helpers

`packages/tone/src/looks/heatmap-grid.ts` (also exported from `nsh-tone/charts`):

- Types: `ToneHeatmapCell`, `HeatmapGridStats`, `HeatmapGridEntry`, `HeatmapGridWeekLayout`, `HeatmapGridCopy`, `HeatmapGridLookOptions`.
- Constants: `HEATMAP_OPACITIES = [0, 0.16, 0.36, 0.64, 0.94]`, `HEATMAP_CELL_SIZE = 12`, `HEATMAP_CELL_GAP = 4`, `HEATMAP_CELL_RADIUS_FACTOR = 0.5`, `HEATMAP_SWATCH_SIZE = 10`, `HEATMAP_SWATCH_RADIUS_FACTOR = 0.35`, `HEATMAP_ACTIVE_SCALE = 1.18`, `HEATMAP_EMPTY_MIN_HEIGHT = 120`, `HEATMAP_ROWS = 7`, `HEATMAP_LEVEL_RATIOS = [0.25, 0.5, 0.78]`, `HEATMAP_LEVEL_COUNT = 5`, `HEATMAP_WEEK_STEP = 7`, `HEATMAP_MONO_FONT`.
- Pure functions: `heatmapCellCount`, `computeHeatmapStats`, `heatmapCellLevel`, `heatmapLevelColorToken`, `heatmapLeadOffset`, `computeHeatmapWeekGrid`, `heatmapGridWidth`, `heatmapGridHeight`, `nextHeatmapIndex`, `resolveHeatmapGridCopy`, `heatmapGridLook(options)`.
