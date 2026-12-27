---
title: Token Meter
description: "ToneTokenMeter — Tone UI's context-window usage meter adapted to NSH Views, `nsh/base` Button, ToneProgressRing, TonePopover and ToneButton: a compact fit-content trigger (1pt `tone-border` on `surface`, 10pt corners, 10×4pt padding) holding a 16pt usage ring (danger ≥ 85%, warning ≥ 68%, else root ink), 13pt/600 tabular ink percent, 13pt tabular muted compact `used / max` counts and an optional 13pt faint `$N.NNN` cost chip behind a 1pt left rule; the trigger toggles a 288pt popover (14pt padding, 10pt corners, popover shadow) with title + optional mono model chip, an 8pt pill proportion bar of four cumulative segments (system `chart-1`, history `chart-2`, files `chart-4`, output `chart-3`), four breakdown rows (8pt dot, 13pt secondary label, 13pt/500 ink compact count), a three-cell telemetry strip (cache hit rate, estimated cost, throughput) and an optional full-width \"Manage context budget\" button."
order: 136
group: core
---

# Token Meter

`ToneTokenMeter` is Tone's **context-window usage meter**: a compact chip with a mini progress ring, percent, compact counts and optional cost that opens a popover with the model, segmented context breakdown, telemetry (cache hit rate, estimated cost, throughput) and a context-budget tray shortcut. Tone builds it with React `useMemo`, SVG ring circles, GPU-composited cumulative `scaleX` layers, `TonePopover`, `ToneButton` and Tailwind spacing; on NSH the look layer holds all pure percent / compact-count / breakdown / segment / formatting logic, copy and token styles, while `ui/token-meter.tsx` composes `View`, `Text`, `Button` (`nsh/base`), `ToneProgressRing`, `TonePopover` and `ToneButton`.

`looks/token-meter.ts` exports the types, constants, pure helpers and `tokenMeterLook`; `ui/token-meter.tsx` renders the meter and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Trigger | Row (centre, 8pt gap), 10×4pt padding, `radii.md` (10) corners, 1pt `tone-border` edge on `surface` fill; micro `border-color` transition; hover `tone-border-hover`, focus ring, 0.86 active opacity; 8pt hit slop on touch, none on pointer |
| Ring | 16×16pt non-shrinking wrapper (hidden from accessibility) holding a `ToneProgressRing` xs 16pt with 2.2pt stroke; tone `neutral` (primary ink) below 68%, `warning` from 68%, `destructive` from 85% |
| Percent | Sans 13pt/600/19.5 `tone-ink` tabular `N%` (rounded and clamped 0–100) |
| Counts | Sans 13pt/19.5 `tone-text-muted` tabular `used / max`, compact (`48.2k / 128k`, `48.2k`, `1.0M`) |
| Cost chip | Only when `estimatedCostUsd` is defined: 13pt/19.5 `tone-text-faint` tabular `$N.NNN`, 1pt `tone-border` left rule and 8pt start padding |
| Popover card | `TonePopover` on the `bottom` side aligned `start` / `center` / `end` (default `end`), 8pt offset, 288pt wide, 14pt padding, 10pt corners, 1pt `tone-border`, popover fill and shadow |
| Body | Column, 12pt gaps (`minWidth: 0`), 258pt inner width |
| Header | Row (centre, space-between, 8pt gap) with sans 14pt/600/21 `tone-ink` "Context Usage" / "上下文用量" and, when `model` is set, a mono 13pt/19.5 `tone-text-secondary` chip on `muted` fill (6pt corners, 6×2pt padding) |
| Segmented bar | 8pt-tall full-width pill track (9999 corners, clipped, `muted` fill) with four absolutely positioned full-size layers painted in reverse order (`output`, `files`, `history`, `system`), each scaled horizontally with `scaleX(cumulativeRatio)` from the left centre over the panel motion duration |
| Segment colours | system `tone-chart-1`, history `tone-chart-2` (`#52525b` light / `#a1a1aa` dark), files `tone-chart-4` (orange), output `tone-chart-3` (`#8c8c91` light / `#71717a` dark) |
| Breakdown | Column, 6pt gaps; each row a space-between row (8pt gap) with an 8pt circular dot (`radii` 4) + 13pt/19.5 `tone-text-secondary` tabular label on the left and 13pt/19.5/500 `tone-ink` tabular compact count on the right; rows read System / History / Files / Output (zh: 系统提示 / 对话历史 / 上下文文件 / 模型输出) |
| Telemetry strip | Only when any of `cacheHitRate`, `estimatedCostUsd`, `tokensPerSec` is defined: row of three equal `flexBasis: 0` centred cells (8pt gaps), 1pt `tone-border` top rule, 10pt top padding; each cell stacks a 13pt/19.5 `tone-text-faint` centred label over a 14pt/600/21 `tone-ink` tabular centred value (`Cache` / `Cost` / `Speed`; zh `缓存命中` / `预估费用` / `吞吐`) |
| Telemetry values | Cache: `normalizeTokenMeterPct(cacheHitRate)` + `%`; cost: `$N.NNN`; speed: `N t/s` |
| Tray section | Only when `onOpenTray` is provided: 1pt `tone-border` top rule, 10pt top padding, a full-width sm secondary `ToneButton` with 12pt `sliders-horizontal` glyph and label "Manage context budget" / "管理上下文预算" |

## Percent, breakdown, segment and formatting logic

- **Percent** (`resolveTokenMeterPct`, `safeTokenMeterMax`): denominator is `max(1, maxTokens)`; non-finite `maxTokens` falls back to 1 and non-finite `usedTokens` to 0; the ratio is rounded and clamped to `0–100`. `48200 / 128000` → `38`, `90000 / 128000` → `70`, `120000 / 128000` → `94`; `0 / 0` → `0`, `1 / 0` → `100`.
- **Ring thresholds** (`resolveTokenMeterRingTone`, `resolveTokenMeterRingColorToken`): `pct >= 85` → `destructive` (`tone-danger`), `pct >= 68` → `warning` (`tone-warning`), otherwise `neutral` (primary ink, matching `tone-chart-1`). The ring is `ToneProgressRing` (`xs`, 16pt box, explicit 2.2pt stroke) driven by the clamped percent.
- **Breakdown defaults** (`resolveTokenMeterBreakdown`): without an explicit `breakdown`, buckets are `system = round(used × 0.14)`, `history = round(used × 0.32)`, `files = round(used × 0.42)` and `output = max(0, used − round(used × 0.88))`; non-finite `usedTokens` treat as 0. For `48200` this yields `6748 / 15424 / 20244 / 5784` (shown as `6.7k / 15.4k / 20.2k / 5.8k`). An explicit `breakdown` is used verbatim (same object reference returned by the resolver).
- **Segments** (`resolveTokenMeterSegments`): returns the four segments in order `system`, `history`, `files`, `output` with localized labels, raw token counts, colour tokens and cumulative placements. Running `acc += max(0, tokens / max(1, maxTokens))`, each segment gets `leftPct = min(1, previous acc) × 100` and `widthPct = (min(1, new acc) − previous) × 100`, so negative buckets contribute zero, totals beyond the window clamp at 100%, and `maxTokens < 1` or non-finite uses a denominator of 1. For the demo breakdown `{4200, 18400, 21000, 4600}` against 128000 the segments span `0–3.28125%`, `3.28125–17.65625%`, `17.65625–34.0625%`, `34.0625–37.65625%`. The bar layer's `scaleX` uses the cumulative ratio `(leftPct + widthPct) / 100`.
- **Compact counts** (`formatCompactTokens`): `>= 1,000,000` → `(n / 1,000,000).toFixed(1)M`; `>= 1,000` → `(n / 1,000).toFixed(n >= 100,000 ? 0 : 1)k`; otherwise the plain string. `48200` → `48.2k`, `128000` → `128k`, `1000000` → `1.0M`, `999` → `999`.
- **Rate normalisation** (`normalizeTokenMeterPct`): non-finite → 0; values in `(0, 1]` are multiplied by 100; then rounded and clamped to `0–100` (`0.78` → `78`, `95` → `95`, `1` → `100`, `0` → `0`).
- **Formatting** (`formatTokenMeterCost`, `formatTokenMeterSpeed`): cost uses `toFixed(3)` with a leading `$` (non-finite → `$0.000`); speed renders `${value} t/s` (non-finite → `0 t/s`). `hasTokenMeterTelemetry` is true when any of the three telemetry props is not `undefined` (including `0`), and the telemetry strip still reserves all three equal cells so a lone metric occupies the first third like Tone's `grid-cols-3`.
- **Accessible trigger name** (`tokenMeterTriggerAriaLabel`): `${pct}% ${compactUsed} / ${compactMax}` plus ` ${cost}` when `estimatedCostUsd` is defined (e.g. `38% 48.2k / 128k $0.140`), matching the visible trigger text without the decorative ring.
- **Popover and tray behaviour**: the trigger is the `TonePopover` trigger; clicking it toggles, pressing outside or Escape closes it, and `align` selects start / centre / end alignment against the trigger. The tray button calls `onOpenTray()` and leaves the popover open (matching Tone); haptic and sound triggers are no-ops.
- **Copy** (`resolveTokenMeterCopy`): `zh*` → `上下文用量` / `系统提示` / `对话历史` / `上下文文件` / `模型输出` / `缓存命中` / `预估费用` / `吞吐` / `管理上下文预算`; otherwise `Context Usage` / `System` / `History` / `Files` / `Output` / `Cache` / `Cost` / `Speed` / `Manage context budget`. `locale` defaults to NSH `locale()`.
- **Deviations**: the SVG ring is `ToneProgressRing` (xs, 16pt, 2.2pt stroke, 440ms roll animation and `role="progressbar"` hidden inside the trigger wrapper) instead of a CSS `stroke-dashoffset` circle with panel-duration transition; the proportion layers animate `transform: scaleX` over the panel duration in reverse paint order (same visual stacking as Tone's GPU-composited cumulative layers); the cost chip is always rendered in the trigger (Tone hides it below the `sm` breakpoint); the popover uses fixed 14pt padding (Tone's `p-3.5`) with width 288pt; telemetry always lays out three equal slots even when fewer values are supplied; popover open state is uncontrolled (Tone's `TonePopover` parity — no `open` / `onOpenChange` prop); `className` / `class` / `testID` / `style` are NSH additions (style merges onto the trigger); `data-slot` and arbitrary HTML attributes do not apply; haptic and sound are no-ops.

## Accessibility

- The trigger is a `Button` (`role="button"`) with accessible label equal to its visible text (`38% 48.2k / 128k $0.140`), focus ring and 0.86 pressed opacity; the ring wrapper is hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`), so screen readers hear percentage, counts and cost once.
- `TonePopover` manages focus and dismissal: Escape and outside press close the popover, and the trigger toggles it; the popover card is a labelled surface (via `TonePopover`'s Popover base).
- Breakdown rows pair a colour dot (decoration) with a text label and a token count in reading order; the header title and optional model chip are plain text.
- The telemetry strip is plain label / value text pairs per cell (`Cache` `78%`, `Cost` `$0.140`, `Speed` `92 t/s`; localized in Chinese); empty slots render no text.
- The tray button is a sm secondary `ToneButton` (`role="button"`, label equal to its visible localized label) with a `sliders-horizontal` icon and focus ring.

## API — `ToneTokenMeter`

| Prop | Type | Notes |
|---|---|---|
| `usedTokens` | `number` | Consumed tokens in the context window (non-finite → 0 for percent / default breakdown) |
| `maxTokens` | `number` | Context window limit (`< 1` or non-finite → denominator 1); also shown raw-compacted in the trigger counts |
| `breakdown` | `ToneTokenBreakdown` | Explicit `{ system, history, files, output }`; omitted → 14% / 32% / 42% / remainder of `usedTokens` |
| `cacheHitRate` | `number` | Fraction in `(0, 1]` ×100 or already a percent, rounded and clamped; shows the Cache telemetry cell |
| `estimatedCostUsd` | `number` | USD cost rendered as `$N.NNN` in the trigger chip and Cost telemetry cell |
| `tokensPerSec` | `number` | Throughput rendered as `N t/s` in the Speed telemetry cell |
| `model` | `string` | Optional mono chip in the popover header (hidden when falsy) |
| `align` | `"start" \| "center" \| "end" = "end"` | Popover alignment along the trigger |
| `onOpenTray` | `() => void` | When set, renders the tray section and full-width "Manage context budget" button; fired on press |
| `locale` | `string` | Copy and number locale (`zh*` → Chinese); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes for the trigger |
| `testID` | `string` | Trigger test ID; slot suffixes listed below |
| `style` | `ViewStyle` | Extra trigger style merged last |

### testID suffixes

- Trigger: `-trigger`, `-ring`, `-pct`, `-counts`, `-trigger-cost` (when cost is defined).
- Popover card: `-popover` (`TonePopover` test ID), `-body`, `-header`, `-title`, `-model` (when set), `-bar`, `-bar-system`, `-bar-history`, `-bar-files`, `-bar-output`, `-breakdown`, `-row-system`, `-row-system-dot`, `-row-system-label`, `-row-system-tokens` and the same four slots for `history`, `files` and `output`.
- Telemetry (when any telemetry prop is defined): `-telemetry`, `-stat-cache`, `-stat-cache-label`, `-stat-cache-value`, `-stat-cost`, `-stat-cost-label`, `-stat-cost-value`, `-stat-speed`, `-stat-speed-label`, `-stat-speed-value` (label / value only for supplied metrics; the three cell slots always exist).
- Tray (when `onOpenTray` is set): `-tray`, `-open-tray`.

## Look exports and pure helpers

`packages/tone/src/looks/token-meter.ts`:

- Types: `ToneTokenBreakdown`, `ToneTokenMeterAlign`, `ToneTokenMeterSegmentId`, `ToneTokenMeterSegment`, `ToneTokenMeterCopy`, `TokenMeterLookOptions`.
- Constants: `TOKEN_METER_RING_RADIUS = 6.5`, `TOKEN_METER_RING_STROKE = 2.2`, `TOKEN_METER_RING_SIZE = 16`, `TOKEN_METER_WARNING_PCT = 68`, `TOKEN_METER_DANGER_PCT = 85`, `TOKEN_METER_POPOVER_WIDTH = 288`, `TOKEN_METER_POPOVER_PAD = 14`, `TOKEN_METER_BODY_GAP = 12`, `TOKEN_METER_ROW_GAP = 6`, `TOKEN_METER_SECTION_PAD_TOP = 10`, `TOKEN_METER_BAR_HEIGHT = 8`, `TOKEN_METER_DOT_SIZE = 8`, `TOKEN_METER_TRIGGER_PAD_X = 10`, `TOKEN_METER_TRIGGER_PAD_Y = 4`, `TOKEN_METER_TRIGGER_GAP = 8`, `TOKEN_METER_TRIGGER_RADIUS = 10`, `TOKEN_METER_COST_PAD_START = 8`, `TOKEN_METER_ACTIVE_OPACITY = 0.86`, `TOKEN_METER_SYSTEM_RATIO = 0.14`, `TOKEN_METER_HISTORY_RATIO = 0.32`, `TOKEN_METER_FILES_RATIO = 0.42`, `TOKEN_METER_SYSTEM_TOKEN = "tone-chart-1"`, `TOKEN_METER_HISTORY_TOKEN = "tone-chart-2"`, `TOKEN_METER_FILES_TOKEN = "tone-chart-4"`, `TOKEN_METER_OUTPUT_TOKEN = "tone-chart-3"`.
- Pure functions: `resolveTokenMeterCopy`, `safeTokenMeterMax`, `resolveTokenMeterPct`, `formatCompactTokens`, `normalizeTokenMeterPct`, `resolveTokenMeterRingTone`, `resolveTokenMeterRingColorToken`, `resolveTokenMeterBreakdown`, `resolveTokenMeterSegments`, `formatTokenMeterCost`, `formatTokenMeterSpeed`, `hasTokenMeterTelemetry`, `tokenMeterTriggerAriaLabel`, `tokenMeterLook(options)` (reactive `triggerStyle`, `triggerHoverStyle`, `triggerFocusVisibleStyle`, `triggerActiveStyle`, `hitSlop`, `ringWrapStyle`, `triggerPctStyle`, `triggerCountsStyle`, `triggerCostStyle`, `popoverStyle`, `bodyStyle`, `headerStyle`, `titleStyle`, `modelStyle`, `barStyle`, `barLayerStyle(segment)`, `breakdownStyle`, `breakdownRowStyle`, `breakdownLeftStyle`, `breakdownDotStyle(colorToken)`, `breakdownLabelStyle`, `breakdownValueStyle`, `telemetryStyle`, `telemetryCellStyle`, `telemetryLabelStyle`, `telemetryValueStyle`, `trayStyle`, `trayButtonStyle`, `barTrackToken`, `ink`, `secondaryInk`, `mutedInk`, `faintInk`).
- `packages/tone/src/ui/token-meter.tsx` additionally exports `ToneTokenMeter`, `ToneTokenMeterProps`, the `TokenMeter` / `TokenMeterProps` aliases and re-exports the constants, helpers and types above.
