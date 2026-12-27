---
title: Matrix Heatmap
description: "ToneMatrixHeatmap — Tone UI's 2D X × Y matrix heatmap adapted to NSH: native View cells in a role=\"grid\" of role=\"row\" rows with a measured-width row-label column (minmax(56px, 84px) scaled from the container width), minmax(36px, 1fr) data columns (36pt minimum) inside a horizontal Scroll when content overflows, 32pt rows, 4pt gaps, radii.sm rounded cells with tone-border-subtle border and surface-muted base (active: ink border + selected state; same-row/column crosshair: border-strong), 5 sequential intensity levels (tone-chart-seq-1..5, floor(ratio × 4.999)) or custom colorVar overlay fills (0.05 / 0.1 + ratio × 0.84 opacity), AA ink classes (tone-ink / on-warning / on-primary / on-accent), a polite live readout (Y × X · value unit · label or Range lo – hi unit) beside a 5-swatch legend, hover/focus readout and crosshair, pointer click / Enter / Space onCellClick payload, roving keyboard focus (Arrow keys clamp, Home/End, Tab enters the current cell) and a 140pt empty box."
order: 126
group: core
---

# Matrix Heatmap

`ToneMatrixHeatmap` is Tone's **2D X × Y matrix heatmap**: every grid coordinate holds an optional numeric cell; finite values are normalised against the finite cell range (`minValue`/`maxValue` override) and rendered as shaded tiles with optional formatted values. Row and column headers highlight with the hovered cell, hovering/focusing a cell swaps the range readout for `"<row> × <column> · <value> <unit> · <label>"`, and clicking or pressing Enter/Space fires `onCellClick` with the raw cell plus its axis labels. Cells with missing or non-finite values keep their accessible `"—"` label and fire clicks only if a raw cell object exists.

`looks/matrix-heatmap.ts` holds the range/ratio/level/fill/ink math, last-wins cell resolution, width-based grid layout, keyboard stepping, labels/copy and look styles; `ui/matrix-heatmap.tsx` renders the live readout + legend, horizontal `Scroll` + `role="grid"`, header/row labels, roving-focus cells, fills/values and the empty box (bucket data/A). Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `width: 100%`, column, `gap: 12`, measures its bounds width via `onLayout` (default 480); optional `style` merged last |
| Top bar | Row, wrap, centre, space-between, `gap: 8`: polite live readout (left) + legend (right) |
| Readout | Row, wrap, centre, `gap: 6`, `minHeight: 20`; idle `Range lo – hi unit` (`text.sm` `muted` tabular); active label `text.sm` medium 500 `tone-ink`, `·` `faint`, value `text.sm` semibold 600 `tone-ink` tabular, optional `·` + label `muted` |
| Legend | Row, centre, `gap: 4`: formatted `lo` / `hi` text (`text.sm` `faint` tabular) around 5 swatches 14×10pt, radius `round(radii.sm × 0.35)` (2pt at default), 1pt `tone-border-subtle`, `surface-muted` base; default fills `tone-chart-seq-1..5`, custom `colorVar` fills at opacities `[0, 0.16, 0.36, 0.64, 0.94]` (level 0 hidden when `colorVar` is set) |
| Grid layout | Label column `56..84pt` + data columns `36pt+` with 4pt gaps; `width ≥ 84 + cols × 40` → label 84pt and cells share the rest equally; `56 + cols × 40 ≤ width` → label shrinks 84→56pt, cells stay 36pt; narrower → content width `56 + cols × 40` scrolls horizontally inside `Scroll` (`horizontal`, `scrollbar={false}`, bottom padding 4) |
| Rows | Header row 24pt (20pt line + 4pt bottom padding) + data rows 32pt with 4pt gaps; total height `24 + 4 + rows × 32 + (rows − 1) × 4 + 4` |
| Header labels | Corner blank `role="columnheader"` labelled `"Row"` / `"行"`; X labels 13pt centred truncating cells, weight 600 `tone-ink` when their column is hovered else 500 `faint`; Y labels right-aligned with 8pt end padding, weight 600 `tone-ink` when hovered else 500 `muted` |
| Cell | `role="cell"`, width = computed cell width, height 32pt, radius `radii.sm`, 1pt border (`tone-ink` active / `tone-border-strong` crosshair / `tone-border-subtle` idle), `surface-muted` base, `overflow: hidden`, pointer cursor when clickable |
| Cell fill | Absolute inset span behind the value: default `tone-chart-seq-1..5` for the cell level (full opacity); custom `colorVar` resolved via `resolveChartColor` with opacity `0` (no value) / `0.05` (ratio 0) / `0.1 + ratio × 0.84` |
| Cell value | `text.sm` medium 500 tabular, above the fill (`zIndex: 10`), colour from the ink token (`tone-ink` / `on-warning` / `on-primary` / `on-accent`) |
| Focus ring | Double-ring focus halo (`boxShadow`) with `radii.sm` on the roving cell |
| Empty state | Full-width box, `minHeight: 140`, `radii.lg`, 1pt `tone-border`, `subtle` fill, `role="image"` labelled `ariaLabel ?? "Matrix heatmap"` / `"矩阵热力图"`, `text.sm` `muted` text `emptyLabel ?? "No data"` / `"暂无数据"`; shown when either label list is empty |

## Range, levels, fills and ink

- **Range**: finite cell values give `lo..hi` (empty/all non-finite → `0..1`); `minValue`/`maxValue` replace the bounds when finite; `span = hi − lo || 1`.
- **Ratio**: `(value − lo) / span` clamped to `0..1`; missing/non-finite values resolve to `0`.
- **Level**: `min(4, floor(ratio × 4.999))` → `tone-chart-seq-1..5` for default palette cells and swatches.
- **Fill opacity** (`colorVar`): `0` without a value, `0.05` at ratio 0, else `0.1 + ratio × 0.84` (so max value → `0.94`).
- **Ink tokens** (`matrixHeatmapInkToken`): default palette uses `tone-ink` for levels 0–2, `on-warning` for level 3 and `on-primary` for level 4; with `colorVar`, fill opacity below `0.56` uses `tone-ink`, then amber tokens (`chart-6` / `warning`) use `on-warning`, saturated mid/dark tokens (`chart-4/5/7/8`, `accent`, `danger`, `info`, `success`) use `on-accent`, everything else `on-primary`. Token names without `--`/`var()` are normalised the same way.
- **Cell resolution**: cells are keyed `"x:y"` with last-wins; out-of-range coordinates still contribute to the domain (Tone semantics) but are only rendered on the grid.

## Interaction, keyboard and accessibility

- **Hover / focus**: entering a cell sets the active coordinate (updates readout, ink border, crosshair borders on its row/column, header weights/colours, `accessibilityState.selected`); leaving clears only if the cell is still the active one; focusing a cell activates it, blur clears it.
- **Roving focus**: only the current coordinate's cell is `focusable`; Tab enters it, ArrowRight/Left step columns, ArrowDown/Up step rows (clamped), Home → first column, End → last column; focus moves via stored `ViewRef`s with a 0ms retry; IME-composing keys are ignored.
- **Activation**: pointer press (`clickCount > 0`) or Enter/Space calls `onCellClick` with `{ ...rawCell, xLabel, yLabel }` (raw cell may hold a non-finite value; coordinates with no raw cell are inert) and moves the roving target to that cell. Keyboard presses arriving as `clickCount === 0` are ignored by the press path to avoid double firing.
- **Accessibility**: grid `role="grid"` labelled `ariaLabel ?? "2D matrix heatmap"` / `"二维矩阵热力图"`, `role="row"` rows, corner + X labels `role="columnheader"`, Y labels `role="cell"` (NSH lacks a `rowheader` role), cells `role="cell"` labelled `"<y> × <x>: <value|—>[ unit]"`, `accessibilityState.selected` for the active cell, and a polite live readout region.

## API — `ToneMatrixHeatmap`

| Prop | Type | Notes |
|---|---|---|
| `xLabels` | `string[]` | Column labels (X axis) |
| `yLabels` | `string[]` | Row labels (Y axis) |
| `cells` | `ToneMatrixHeatmapCell[]` | `{ x, y, value, label? }`; last cell per `"x:y"` wins |
| `colorVar` | `string` | Custom fill colour (token, `var(--token)`, `#hex`, `rgb()`/`hsl()`); enables per-cell opacity fills and amber/dark ink rules |
| `showValues` | `boolean = true` | Render formatted values inside cells |
| `valueFormatter` | `(value: number) => string` | Cell values, readout, legend endpoints, aria labels; default `formatToneNumber(v, { locale })` |
| `unitLabel` | `string` | Appended to readout value, legend endpoints, aria labels and range text |
| `minValue` / `maxValue` | `number` | Lower/upper domain overrides (finite values) |
| `onCellClick` | `(cell: ToneMatrixHeatmapCell & { xLabel: string; yLabel: string }) => void` | Pointer click / Enter / Space activation |
| `ariaLabel` | `string` | Accessible name for grid and empty box |
| `emptyLabel` | `string` | Overrides `"No data"` / `"暂无数据"` |
| `locale` | `string` | Copy locale (`en` / `zh*`); default NSH `locale()` |
| `testID` | `string` | Prefix; children use `-top`, `-readout`, `-range`, `-active-label`, `-active-sep`, `-active-value`, `-active-note-sep`, `-active-note`, `-legend`, `-legend-lo`, `-legend-hi`, `-swatch-<lvl>`, `-swatch-fill-<lvl>`, `-scroll`, `-grid`, `-head-row`, `-corner`, `-x-<n>`, `-row-<n>`, `-y-<n>`, `-cell-<x>-<y>`, `-cell-fill-<x>-<y>`, `-cell-value-<x>-<y>`, `-empty`, `-empty-text` |
| `class` / `className` / `style` | — | Root styling extensions |

NSH deviations: static borders/fills (no colour transitions), cells are focusable Views (`role="cell"`) with roving focus instead of HTML buttons, Y labels use `role="cell"` because NSH lacks a `rowheader` role, the measured container width replaces CSS grid track sizing, and `data-tone-*` / arbitrary HTML pass-through do not apply.

## Look exports and pure helpers

`packages/tone/src/looks/matrix-heatmap.ts` (also exported from `nsh-tone/charts`):

- Types: `ToneMatrixHeatmapCell`, `MatrixHeatmapRange`, `ResolvedMatrixHeatmapCell`, `MatrixHeatmapLayout`, `MatrixHeatmapCopy`, `MatrixHeatmapCoord`, `MatrixHeatmapLookOptions`, `MatrixHeatmapColumn`.
- Constants: `MATRIX_HEATMAP_DEFAULT_WIDTH = 480`, `MATRIX_HEATMAP_LABEL_MIN_WIDTH = 56`, `MATRIX_HEATMAP_LABEL_MAX_WIDTH = 84`, `MATRIX_HEATMAP_CELL_MIN_WIDTH = 36`, `MATRIX_HEATMAP_CELL_HEIGHT = 32`, `MATRIX_HEATMAP_GAP = 4`, `MATRIX_HEATMAP_HEADER_LINE_HEIGHT = 20`, `MATRIX_HEATMAP_HEADER_PAD_BOTTOM = 4`, `MATRIX_HEATMAP_SCROLL_PAD_BOTTOM = 4`, `MATRIX_HEATMAP_SWATCH_WIDTH = 14`, `MATRIX_HEATMAP_SWATCH_HEIGHT = 10`, `MATRIX_HEATMAP_SWATCH_RADIUS_FACTOR = 0.35`, `MATRIX_HEATMAP_EMPTY_MIN_HEIGHT = 140`, `MATRIX_HEATMAP_OPACITIES = [0, 0.16, 0.36, 0.64, 0.94]`, `MATRIX_HEATMAP_LEVEL_COUNT = 5`, `MATRIX_HEATMAP_LEVEL_STEPS = 4.999`, `MATRIX_HEATMAP_FILL_MIN_OPACITY = 0.05`, `MATRIX_HEATMAP_FILL_BASE_OPACITY = 0.1`, `MATRIX_HEATMAP_FILL_SCALE = 0.84`, `MATRIX_HEATMAP_INK_CONTRAST = 0.56`.
- Pure functions: `matrixHeatmapKey`, `computeMatrixHeatmapRange`, `matrixHeatmapRatio`, `matrixHeatmapLevel`, `matrixHeatmapFillOpacity`, `matrixHeatmapSeqToken`, `matrixHeatmapInkToken`, `resolveMatrixHeatmapCells`, `matrixHeatmapCellLookup`, `computeMatrixHeatmapLayout`, `nextMatrixHeatmapCoord`, `matrixHeatmapCellLabel`, `resolveMatrixHeatmapCopy`, `matrixHeatmapLook(options)`.
