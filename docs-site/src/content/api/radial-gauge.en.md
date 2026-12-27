---
title: Radial Gauge
description: "ToneRadialGauge — Tone UI's semi/full radial gauge adapted to NSH: a Canvas-drawn surface-muted track and round-capped value arc (full ring radius (size − thickness − 6) / 2 centred in a size × size box starting at twelve o'clock, or a 180° semi top arch of radius (size − thickness − 8) / 2 with centre (size / 2, r + thickness / 2 + 4) and box height ceil(cy + thickness / 2 + (showBounds ? 18 : 6))), colour from chart-1 / colorVar or the highest threshold ≤ clamped, optional 12pt faint min/max bounds drawn at (cx ∓ r, height − 2) (default on for semi), and a native centered readout — formatted 25pt / 600 / tabular ink value with −0.025em tracking, optional 13pt / 500 secondary label and optional 13pt sublabel (faint full, muted semi) — exposed as role=\"progressbar\" with min/max/now value."
order: 128
group: core
---

# Radial Gauge

`ToneRadialGauge` is Tone's **radial gauge**: a Canvas-drawn arc with a centered native readout. The value is clamped to `[min, max]` (non-finite values fall back to `min`) and normalised to a `0..1` ratio; the arc paints that fraction of a full ring (`variant="full"`) or a 180° top arch (`variant="semi"`, default). Without thresholds the arc uses `chart-1` (or `colorVar`); with `thresholds`, the highest threshold `≤ clamped` supplies the colour. The semi variant shows min/max bounds by default, and both variants center the formatted value, optional label and optional sublabel over the geometry.

`looks/radial-gauge.ts` holds the clamping, threshold colour selection, semi/full geometry, formatting, copy, Canvas drawing and styles; `ui/radial-gauge.tsx` renders the `Canvas` plus the centered `View`/`Text` overlay and progressbar accessibility. Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `position: relative`, `flexShrink: 0`; full: `size × size` box (column, centred); semi: `size` wide × computed `height`; `style` merged last |
| Canvas | Absolute inset 0 filling the root box, `pointerEvents: none`, hidden from accessibility; drawn with `scale(width / size, height / height)` to the logical geometry |
| Track | No fill; stroke `surface-muted`, `lineWidth: thickness`, butt caps (`full`: full circle; `semi`: 180° arch from nine o'clock over the top) |
| Value arc | Stroke resolved colour (`chart-1`/`colorVar`/threshold), `lineWidth: thickness`, round caps; skipped when ratio is 0; full: `−π/2 → −π/2 + 2π × ratio`; semi: `π → π + π × ratio` |
| Semi bounds | Default `showBounds = variant === "semi"`; 12pt (`400 12px system-ui`) `faint` text, centred, alphabetic baseline at `y = height − 2`, at `x = cx − r` (`min`) and `x = cx + r` (`max`), formatted with grouped `formatToneNumber` |
| Semi overlay | Absolute `left: 16`, `right: 16`, `bottom: 16` when bounds show else `4`; column, centred |
| Full overlay | Absolute inset 0, column, centred, `justifyContent: center`, `paddingHorizontal: 16` |
| Value text | `text["2xl"]` (25pt default), `lineHeight: 1` (25), 600, tabular-nums, `tone-ink`, tracking `−0.025em` (−0.625pt), one line, centred |
| Label text | `text.sm` (13pt), `lineHeight: round(13 × 1.5)` (20), 500, `tone-text-secondary`; `marginTop: 6` (full, `mt-1.5`) or `4` (semi, `mt-1`), `maxWidth: 100%`, one line, centred |
| Sublabel text | `text.sm` (13pt), 20pt line, 400, `marginTop: 2` (`mt-0.5`), `maxWidth: 100%`, one line, centred; colour `faint` (full) or `muted` (semi) |

## Values, thresholds and geometry

- **Value**: `safe = Number.isFinite(value) ? value : min`; `clamped = max(min, min(max, safe))`; `span = max − min || 1`; `ratio = clamp((clamped − min) / span, 0, 1)`. Defaults `min = 0`, `max = 100`.
- **Thresholds**: sort a copy of `thresholds` ascending by `value`; start from the lowest threshold's `colorVar` (or `colorVar`/`chart-1` when absent); every threshold with `clamped >= threshold.value` overrides in order (highest match wins). Values below every threshold keep the lowest threshold's colour, matching Tone; an empty list leaves plain `colorVar`.
- **Colour resolution**: `resolveChartColor(0, ref)` accepts token names (`chart-1`, `tone-danger`, `tone-chart-3`), `var(--token)`, `#hex`, `rgb()`/`hsl()`; default `colorVar` is `chart-1`.
- **Full geometry**: `r = (size − thickness − 6) / 2`, `center = size / 2`, circumference `2πr`, height `size`, start angle `−π/2`.
- **Semi geometry**: `r = (size − thickness − 8) / 2`, `cx = size / 2`, `cy = r + thickness / 2 + 4`, height `ceil(cy + thickness / 2 + 18)` with bounds or `ceil(cy + thickness / 2 + 6)` without; arc length `πr`, start angle `π`.
- **Defaults**: `size = 180` (positive finite, else 180), `thickness = 14` (positive finite, else 14).
- **Formatting**: value uses `valueFormatter(clamped)` or `formatToneNumber(clamped, { locale })`; bounds use `formatToneNumber(value, { locale })`.

## Accessibility

- Root is `role="progressbar"` with `accessible`, `accessibilityLabel` = `ariaLabel` → `label` → localized default (`Semi-circular radial gauge` / `Radial gauge`, or `半圆径向仪表盘` / `径向仪表盘` for `zh*`), and `accessibilityValue = { min, max, now: clamped, text: formattedValue }`.
- The Canvas is hidden from assistive technology (`accessible={false}`, `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`), while the value/label/sublabel text nodes remain readable.

## API — `ToneRadialGauge`

| Prop | Type | Notes |
|---|---|---|
| `value` | `number` | Current value; non-finite falls back to `min`, then clamps to `[min, max]` |
| `min` / `max` | `number = 0 / 100` | Range bounds |
| `variant` | `"semi" \| "full" = "semi"` | 180° top arch or full ring |
| `size` | `number = 180` | Box width (full boxes are `size × size`) |
| `thickness` | `number = 14` | Arc stroke width |
| `label` | `string` | Label under the value |
| `sublabel` | `string` | Secondary caption under the label |
| `valueFormatter` | `(value: number) => string` | Formats the clamped value; default localized grouped number |
| `colorVar` | `string = "chart-1"` | Arc colour when no threshold matches (token, `var(--token)`, `#hex`, `rgb()`/`hsl()`) |
| `thresholds` | `ToneRadialGaugeThreshold[]` | `{ value, colorVar }` steps; highest `value ≤ clamped` wins |
| `showBounds` | `boolean` | Min/max bounds under the semi arch; default `variant === "semi"` |
| `ariaLabel` | `string` | Accessible name override (fallback `label`, then localized default) |
| `locale` | `string` | Copy and number locale (`en` / `zh*`); default NSH `locale()` |
| `testID` | `string` | Prefix; children use `-canvas`, `-overlay`, `-value`, `-label`, `-sublabel` |
| `class` / `className` / `style` | — | Root styling extensions |

NSH deviations: the arc is static (no spring sweep or draw-in animation), `role="meter"` maps to NSH's `progressbar` (with a formatted `text` value), Tone's rolling-number animation is static tabular text, bounds are drawn on the Canvas instead of SVG `<text>`, `locale` is an NSH addition for copy/number formatting (Tone formats values in English), and `data-tone-*` / arbitrary HTML pass-through do not apply.

## Look exports and pure helpers

`packages/tone/src/looks/radial-gauge.ts` (also exported from `nsh-tone/charts`):

- Types: `ToneRadialGaugeThreshold`, `ToneRadialGaugeVariant`, `RadialGaugeValue`, `RadialGaugeFullGeometry`, `RadialGaugeSemiGeometry`, `RadialGaugeGeometry`, `RadialGaugeCopy`, `RadialGaugeBoundsDraw`, `RadialGaugeDrawOptions`, `RadialGaugeLookOptions`.
- Constants: `RADIAL_GAUGE_DEFAULT_SIZE = 180`, `RADIAL_GAUGE_DEFAULT_THICKNESS = 14`, `RADIAL_GAUGE_DEFAULT_MIN = 0`, `RADIAL_GAUGE_DEFAULT_MAX = 100`, `RADIAL_GAUGE_FULL_INSET = 6`, `RADIAL_GAUGE_SEMI_INSET = 8`, `RADIAL_GAUGE_SEMI_CENTER_PAD = 4`, `RADIAL_GAUGE_SEMI_BOUNDS_RESERVE = 18`, `RADIAL_GAUGE_SEMI_BASE_RESERVE = 6`, `RADIAL_GAUGE_BOUNDS_FONT_SIZE = 12`, `RADIAL_GAUGE_BOUNDS_BASELINE_OFFSET = 2`, `RADIAL_GAUGE_BOUNDS_FONT = "400 12px system-ui"`, `RADIAL_GAUGE_OVERLAY_PADDING = 16`, `RADIAL_GAUGE_VALUE_TRACKING = 0.025`, `RADIAL_GAUGE_FULL_LABEL_MARGIN = 6`, `RADIAL_GAUGE_LABEL_MARGIN = 4`, `RADIAL_GAUGE_SUBLABEL_MARGIN = 2`, `RADIAL_GAUGE_SEMI_VALUE_BOTTOM = 4`, `RADIAL_GAUGE_SEMI_VALUE_BOUNDS_BOTTOM = 16`, `RADIAL_GAUGE_FULL_OVERLAY_BOTTOM = 0`.
- Pure functions: `resolveRadialGaugeSize`, `resolveRadialGaugeThickness`, `resolveRadialGaugeValue`, `resolveRadialGaugeColorVar`, `resolveRadialGaugeColor`, `resolveRadialGaugeShowBounds`, `radialGaugeFullGeometry`, `radialGaugeSemiGeometry`, `computeRadialGaugeGeometry`, `formatRadialGaugeValue`, `formatRadialGaugeBound`, `resolveRadialGaugeCopy`, `resolveRadialGaugeAriaLabel`, `drawRadialGauge`, `radialGaugeLook(options)`.
