---
title: Sparkline
description: "ToneSparkline — Tone UI's inline sparkline adapted to NSH: an NSH Canvas draws the optional dashed reference hairline, the 18%→0 area gradient / 1.6pt monotone line (or 1.25pt-radius bars with muted non-last bars and 40% hover dimming), the 2.4pt end dot with a 1.2pt surface ring, and the interactive dashed crosshair with a 2.8pt marker; native overlays provide the floating glass tooltip (label + semibold tabular value) and a polite live region; supports line/area/bars variants, colorVar, showEndDot, referenceValue, labels + valueFormatter, responsive/w-full width, pointer hover and Arrow/Home/End/Escape keyboard stepping."
order: 122
group: core
---

# Sparkline

`ToneSparkline` is Tone's **inline trend sparkline**: a tiny 84×28 (default) chart for KPI cards and table cells. It draws one of three `variant`s — `"area"` (default monotone line + gradient fill), `"line"` (monotone line only) or `"bars"` (one column per value, radius 1.25pt) — with an optional dashed `referenceValue` hairline and an end dot on the last point (`showEndDot`, default true). Non-finite values are dropped while `labels` stay paired by original index; an empty series renders nothing at all. When `interactive` is set, hovering or focusing shows a dashed crosshair, a 2.8pt marker (line/area), a floating glass tooltip (`"<label> "` + value, or just the value) and a polite live readout, and the keyboard steps points with ArrowLeft/Right, Home/End and clears with Escape.

Tone renders the sparkline with SVG + `motion/react` (path draw-in, spring bar growth, a 2.2s pulse ring on the end dot); NSH has no SVG element, so `looks/sparkline.ts` computes the layout, domain, curve paths, hover resolution and Canvas drawing, and `ui/sparkline.tsx` draws on an NSH `Canvas` with native `View`/`Text` overlays for the interactive hit layer, tooltip and live region (bucket data/—). It reuses the shared chart foundation in `looks/chart.ts` (`buildChartCurvePath` monotone curves, `resolveChartColor`, `defaultChartValueFormatter`). Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `position: relative`, `height` (default 28), width = `width` (default 84) — or `100%` in responsive mode; `style` merged last |
| Padding | `6pt` for line/area when `showEndDot` or `interactive` is on at `width ≥ 32` and `height ≥ 24`; else `4pt`; always `4pt` for `bars` |
| Inner box | `innerW = max(8, width − 2×pad)`, `innerH = max(8, height − 2×pad)` |
| Domain | Min/max of the finite values plus `referenceValue` when finite; a flat series (`min === max`) sits at the vertical centre of the inner box |
| Points | Line/area: `x = pad + i / (n − 1) × innerW` (single point centred at `pad + innerW / 2`); bars: `x = pad + i × (barWidth + gap) + barWidth / 2` |
| Line & area | Monotone cubic curve (`curveMonotoneX` port) at `1.6pt`, round cap/join; area variant fills from the line down to `height − pad` with a linear gradient from `colorVar` at 18% opacity to 0%; line variant draws no fill |
| End dot | Last point: `2.4pt` radius filled with the series colour, stroked with `surface` at `1.2pt`; shown when `(showEndDot || count === 1)` and no point is active; hidden while interactive hover is active |
| Bars | `gap = min(2, max(0.5, innerW / (n × 4)))` when `n > 1` else 0; `barWidth = max(1, (innerW − gap × (n − 1)) / max(1, n))`; height `max(3, (flat ? 0.5 : (v − min) / span) × innerH)`; top `height − pad − h`; radius `1.25pt` (clamped to half width/height); the last bar and the active bar use `colorVar`, other bars `tone-chart-3`; while a bar is active the others draw at 40% opacity (the last bar keeps its colour but still dims) |
| Reference hairline | 1pt `tone-border-strong` `[2, 2]` dashed line at the reference value's Y from `pad` to `width − pad`, drawn first (behind the series) |
| Active overlays | Dashed vertical crosshair (`1pt`, `tone-border-strong`, `[2, 2]`) from `y = 2` to `height − 2`; line/area also draw a `2.8pt` marker filled with `surface` and stroked with the series colour at `1.6pt`; bars rely on the active column highlight only |
| Series colour | `colorVar` resolved through `resolveChartColor` (token name, `var(--token)`, `#hex`/`rgb()`); default `tone-chart-1` |
| Tooltip | Floating glass (`glassSurfaceLook("floating")`), 1pt `tone-border`, `radii.sm`, padding 8pt × 2pt, row of 13pt `muted` label (4pt end margin) + 13pt/600 tabular `tone-ink` value, single line, `maxWidth` capped at the sparkline width, vertically centred (`round((height − 20) / 2)`), `pointerEvents: none` |
| Focus | Interactive hit layer carries the standard double-ring focus ring, `radii.sm`, cursor `crosshair` |

## Interaction, keyboard and accessibility

- **Hover**: the hit layer spans the whole root. `onMouseMove` resolves the point from local X: `relX = x − pad`; outside `[-4, innerW + 4]` clears the hover; otherwise `ratio = clamp(relX / innerW, 0, 1)` picks `round(ratio × (n − 1))` for line/area or `min(n − 1, floor(ratio × n))` for bars, clamped to the last index; a single value always resolves to index 0. `onMouseLeave` clears.
- **Focus**: focusing the hit layer selects the last point when nothing is hovered; blurring clears. ArrowRight steps forward (from nothing → 0), ArrowLeft back (from nothing → last), Home/End jump to the ends, Escape clears; IME composing is ignored.
- **Tooltip placement**: estimated width `max(36, ((label.length + 1 if labelled) + value.length) × 7 + 18)`, capped to the sparkline width. The tooltip sits 8pt right of the active point when the point is in the first half (`x ≤ width / 2`), else 8pt left of it, clamped to `[0, width − tipWidth]`.
- **Accessibility**: the hit layer is `role="image"` with `accessibilityLabel` (`ariaLabel`, default `"Trend sparkline"`) and an `accessibilityDescription` mirroring the live readout (`"<label>: <value>"` or just the value, empty at rest). It is focusable only when `interactive`. An interactive sparkline also renders a visually hidden 1×1 `accessibilityLiveRegion="polite"` view (`${testID}-live`) carrying the same readout. The canvas is hidden from assistive technology. Non-interactive sparklines keep the hit layer as a non-focusable, pointer-transparent image.
- **Responsive**: `responsive` (or `w-full` in `className`/`class`) makes the root `width: 100%` and the drawn width follow the measured host width; non-responsive sparklines only shrink if the measured host width is smaller than `width`. Measuring runs only when `interactive` or responsive is on.

## API — `ToneSparkline`

| Prop | Type | Notes |
|---|---|---|
| `data` | `number[]` | Numeric series; non-finite values are skipped |
| `width` | `number = 84` | Base width (responsive mode follows the host) |
| `height` | `number = 28` | Height in points |
| `colorVar` | `string` | Series colour (token, `var(--token)` or literal colour); default `tone-chart-1` |
| `variant` | `"area" \| "line" \| "bars"` | Default `"area"` |
| `showEndDot` | `boolean = true` | End dot on line/area (single points always show it) |
| `interactive` | `boolean = false` | Hover/keyboard crosshair, marker, tooltip and live readout |
| `labels` | `string[]` | Labels paired with `data` by index; shown in the tooltip/readout |
| `valueFormatter` | `(v:number)=>string` | Tooltip/readout value format; default `defaultChartValueFormatter` |
| `referenceValue` | `number` | Dashed reference hairline (also part of the domain) |
| `animate` | `boolean = true` | Accepted for Tone parity; NSH rendering is static |
| `responsive` | `boolean = false` | Follow the measured host width (also enabled by `w-full` in `className`) |
| `ariaLabel` | `string = "Trend sparkline"` | Accessible name of the hit layer |
| `testID` | `string` | Prefix; children use `-canvas`, `-hit`, `-live`, `-live-text`, `-tip`, `-tip-label`, `-tip-value` |
| `class` / `className` / `style` | — | Root styling extensions |

NSH deviations: static rendering (no spring bar grow, path draw-in, pulse ring on the end dot, or tooltip enter/exit motion; `animate` is accepted and ignored), tooltip width is estimated from text length instead of measured with a layout effect (Tone's `ResizeObserver` host measuring becomes `onLayout`), the interactive hit layer is a focusable `role="image"` View in front of the Canvas rather than a focusable SVG element, and `data-tone-*` / arbitrary HTML pass-through do not apply.

## Look exports and pure helpers

`packages/tone/src/looks/sparkline.ts` (also exported from `nsh-tone/charts`):

- Types: `ToneSparklineVariant`, `SparklineEntry`, `SparklinePoint`, `SparklineBar`, `SparklineLayout`, `SparklineLayoutInput`, `SparklinePalette`, `SparklineDrawState`, `SparklineLookOptions`.
- Constants: `SPARKLINE_DEFAULT_WIDTH = 84`, `SPARKLINE_DEFAULT_HEIGHT = 28`, `SPARKLINE_DEFAULT_COLOR_VAR = "tone-chart-1"`, `SPARKLINE_LINE_WIDTH = 1.6`, `SPARKLINE_AREA_ALPHA_TOP = 0.18`, `SPARKLINE_AREA_ALPHA_BOTTOM = 0`, `SPARKLINE_DOT_RADIUS = 2.4`, `SPARKLINE_DOT_STROKE = 1.2`, `SPARKLINE_ACTIVE_DOT_RADIUS = 2.8`, `SPARKLINE_ACTIVE_DOT_STROKE = 1.6`, `SPARKLINE_BAR_RADIUS = 1.25`, `SPARKLINE_BAR_MIN_HEIGHT = 3`, `SPARKLINE_BAR_DIM_OPACITY = 0.4`, `SPARKLINE_PAD_WITH_DOT = 6`, `SPARKLINE_PAD_DEFAULT = 4`, `SPARKLINE_MIN_INNER = 8`, `SPARKLINE_MIN_WIDTH_FOR_DOT_PAD = 32`, `SPARKLINE_MIN_HEIGHT_FOR_DOT_PAD = 24`, `SPARKLINE_TIP_OFFSET = 8`, `SPARKLINE_TIP_MIN_WIDTH = 36`, `SPARKLINE_TIP_CHAR_WIDTH = 7`, `SPARKLINE_TIP_PADDING_WIDTH = 18`, `SPARKLINE_TIP_PAD_X = 8`, `SPARKLINE_TIP_PAD_Y = 2`, `SPARKLINE_CROSSHAIR_INSET = 2`.
- Pure functions: `resolveSparklineWidth`, `resolveSparklineHeight`, `resolveSparklineVariant`, `filterSparklineEntries`, `resolveSparklineDrawnWidth`, `sparklineY`, `computeSparklineLayout`, `resolveSparklineHoverIndex`, `nextSparklineHoverIndex`, `estimateSparklineTipWidth`, `sparklineTooltipLeft`, `sparklineTooltipTop`, `buildSparklineReadout`, `sparklinePalette`, `drawSparkline` (mock-context testable), `sparklineLook(options)`.
