---
title: Rolling Number
description: "ToneRollingNumber — Tone UI's animated tabular number (bucket C: animated values): formats numbers and numeric strings with Tone's `formatToneNumber` pipeline (BCP-47 locale, typographic minus `−` / `asciiMinus`, `decimals` 0–20, `signDisplay`, narrow currency symbols, percent, localized compact tiers `万/亿/万亿` / `K/M/B/T` with rounding carry-over and `—` fallback) and splits the display into sign, prefix, body and suffix; each body digit sits in a clipped one-line cell and rolls vertically when the value changes — 440ms on `cubic-bezier(0.23, 1, 0.32, 1)` (wrap `9→0` up / `0→9` down on the spin curve `cubic-bezier(0.22, 1, 0.36, 1)`), right-aligned by place value, direction from `trend` (`\"auto\"` numeric delta or forced `1` / `-1` / `0`), neutral `0` crossfades 220ms ease-out, reduced/instant swap immediately; non-numeric strings (`v1.0.1`) and zero-padded strings (`007`) render static; the root is one accessible element named by the complete formatted text and text styles inherit from `style` / `class` into the digits."
order: 111
group: core
---

# Rolling Number

`ToneRollingNumber` is Tone's **animated numeric readout**: it accepts a
number or a formatted numeric string (`"$48,290"`, `"+14.2%"`) and renders a
tabular number whose digits roll vertically when the value changes. It covers
Tone's full formatting surface — locale grouping, compact tiers, currency,
percent, fixed decimals, sign display and typographic minus — plus
`prefix`/`suffix` segments, rolling direction control, a neutral crossfade and
instant swaps under reduced / instant motion.

Tone implements it with `@number-flow/react` (NumberFlow) and an `sr-only`
formatted copy for assistive technology. NSH has no NumberFlow: the component
uses the same formatting/parsing rules in `looks/rolling-number.ts`, splits
the output into sign / prefix / numeric body / suffix, and animates each body
digit with NSH `createAnimatedValue` translateY (and opacity for neutral
direction) inside clipped one-line cells. A hidden accessibility name on the
root replaces the `sr-only` span.

## Formatting

- **Number values**:
  - `decimals` is clamped to `0–20` (truncated); without it Intl defaults apply (plain up to 3 fraction digits, percent up to 2, currency 2, compact up to 2).
  - The unsigned body is formatted with `Intl.NumberFormat` at the mapped locale:
    - `currency`: `{ style: "currency", currency, currencyDisplay: "narrowSymbol" }` (e.g. `$`, `¥`), optional `decimals` min/max.
    - `percent`: `{ style: "percent" }` (`0.142` → `14.2%`), `decimals` min/max.
    - `compact`: localized tiers with carry-over rounding (see table); `currency` prepends the narrow symbol to the compact body (`$12.3K`).
    - Otherwise decimal grouping with up to 3 fraction digits.
  - `signDisplay`: `"auto"` (default, minus only), `"always"` (`+`), `"exceptZero"` (`+` on positive non-zero), `"never"` (no sign). Negative values use the typographic minus `−` (`\u2212`) unless `asciiMinus` is `true` (`-`). The sign precedes `prefix` (e.g. `−$1,248.5`).
  - Non-finite numbers (`NaN`, `±Infinity`) render `fallback` (default `—`) with `prefix`/`suffix`, as static text.
- **String values**:
  - Parsed by `NUMERIC_STRING_RE = /^\s*([+\-\u2212])?([^\d+\-\u2212]*?)([+\-\u2212])?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?([^\d]*)\s*$/`.
  - The string may carry an outer sign or a prefix with an optional inner sign (`"$-5"`), grouped or plain integer digits, optional fraction, and a suffix (`"%"`, `" kg"`). Leading/trailing whitespace is accepted.
  - Zero-padded multi-digit integers (`"04"`, `"007"`), non-numeric strings (`"v1.0.1"`) and integers above `Number.MAX_SAFE_INTEGER` stay static text.
  - Parsed strings format their absolute value with `{ useGrouping, minimumFractionDigits: frac, maximumFractionDigits: frac }` where `frac = decimals ?? sourceFractionDigits`; `prefix`/`suffix` props are merged around the parsed prefix/suffix and `signDisplay` applies as above.
  - `"$48,290"` → prefix `$`, body `48,290`; `"+14.2%"` → sign `+`, body `14.2`, suffix `%`; `"-1,200.5 kg"` → sign `−`, body `1,200.5`, suffix ` kg`.
- **Locale**: defaults to NSH `locale()`; `"zh"`/`"zh-CN"`/`"zh-Hans"` → `zh-CN`, `"zh-TW"`/`"zh-Hant"`/`"zh-HK"` → `zh-TW`, `"en"` → `en-US`, `ja` → `ja-JP`, `ko` → `ko-KR`, `fr` → `fr-FR`, `de` → `de-DE`, `es` → `es-ES`, `pt` → `pt-BR`, `ar` → `ar-SA`; other tags pass through (empty → `en-US`).
- **Compact tiers**:

| Locale | 10⁴ | 10⁸ | 10¹² |
|---|---|---|---|
| `zh`, `zh-CN`, `zh-Hans` | `万` | `亿` | `万亿` |
| `zh-TW`, `zh-Hant`, `zh-HK` | `萬` | `億` | `兆` |
| `ja` | `万` | `億` | `兆` |
| `ko` | `만` | `억` | `조` |
| default (`en`, …) | `K` (10³) | `M` (10⁶) | `B` (10⁹), `T` (10¹²) |

  Compact rounding carries to the next tier when the rounded scaled value reaches it (e.g. `999.996` → `1K`, `9999.996` → `1万`).

## Model and layout

`resolveRollingNumberModel(value, options)` returns `{ text, flow }`:

- `flow` is `null` for static text; otherwise `{ sign, prefix, body, suffix, trendValue }` where `trendValue` is the signed numeric value (number value or parsed string value) used by `trend="auto"`.
- `text` is the complete display string (`sign + prefix + body + suffix`), used as the accessible name. For numeric strings with a `decimals` override or inner sign, `text` follows the visual body (Tone's `sr-only` copy keeps the raw string).

| Element | Value |
|---|---|
| root | inline baseline row (`flexDirection: row`, `alignItems: baseline`, `flexShrink: 0`, `alignSelf: flex-start`, `position: relative`), `fontVariant: ["tabular-nums"]`; `style` merges last (text styles pass to digits), `className` wins over `class` |
| visual row | baseline row (`flexShrink: 0`), hidden from assistive technology (`accessibilityElementsHidden`, `no-hide-descendants`), inherits text styles from the root |
| segments | `sign`, `prefix` (with `prefixClassName`), `suffix` (with `suffixClassName`) are `Text`s styled by inheritance, `flexShrink: 0` |
| digit cell | clipped `overflow: hidden` cell, `height` fixed to the measured digit line height (from each digit `Text`'s `onTextLayout`, shared through one signal), natural width (tabular digits are equal width), `flexShrink: 0` |
| rolling column | `position: relative`, column holding the outgoing and incoming digit `Text`s; `translate: [0, offset]` bound to an `AnimatedValue` (points) |
| neutral fade | column with new digit in flow (`opacity: newOpacity`) and old digit absolutely positioned at `top: 0, left: 0` (`opacity: oldOpacity`) |
| static text | single `Text` (`-text`) for `flow === null` (fallback, non-numeric string, zero-padded string) |

## Animation and direction

- A reactive `display` model updates after the value or formatting props change (`effect` tracks the resolved model and motion state). It records the previous model for digit alignment, the direction and `animate = !reduced` (reduced and instant both skip animation).
- **Place alignment**: current and previous token arrays are aligned from the right (`offset = current.length − previous.length`), so digits keep their place value when the length changes; new leading digits roll in, removed leading digits unmount immediately, and non-digit separators (grouping comma, decimal point, currency symbol, compact suffix inside the body) render as static `Text`s.
- **Direction**: `trend` — `"auto"` compares the signed `trendValue` (increase → `1`, decrease → `-1`, equal/unavailable → `0`); `1` forces up, `-1` down, `0` neutral.

| Phase | Behavior |
|---|---|
| changed digit, `dir > 0` (up) | column `[old, new]`; offset animates `0 → −lineHeight`, old exits upward and new enters from below |
| changed digit, `dir < 0` (down) | column `[new, old]`; offset animates `−lineHeight → 0`, new enters from above and old exits downward |
| entering digit (new place) | single digit starts at `+lineHeight` (up) or `−lineHeight` (down) and animates to `0` |
| neutral (`dir === 0`) | no translation; new digit fades `0 → 1` and old `1 → 0` over `ROLLING_NUMBER_OPACITY_MS = 220ms` (`easeOut`) |
| duration / easing | `ROLLING_NUMBER_TRANSFORM_MS = 440ms` with `ROLLING_NUMBER_TRANSFORM_EASING = [0.23, 1, 0.32, 1]`; wrap-around `9→0` up or `0→9` down uses `ROLLING_NUMBER_SPIN_EASING = [0.22, 1, 0.36, 1]` and `ROLLING_NUMBER_SPIN_MS = 440ms` |
| settle | when the timing promise resolves `finished`, the digit branch switches to the static new `Text` and the old/outgoing text leaves the tree; cleanup stops animations on change / unmount |
| reduced / instant | `animate = false`: no roll or fade, the new digit is rendered immediately |
| other formatting | prefix, suffix, sign, separators and trailing/leading removed digits swap immediately |

Digits are driven by `createAnimatedValue` translateY/opacity, so NSH plays them on the UI thread without JS frame loops. In headless tests timing resolves immediately; on web the timings above run in real time.

## Accessibility

- Root: `accessible={true}` with `accessibilityLabel` from `accessibilityLabel` / `ariaLabel` / `"aria-label"` or the complete formatted `model().text`; `accessibilityElementsHidden` / `importantForAccessibility` pass through; `accessibilityDescription` adds a description.
- The visual row and all digit/segment texts are hidden from assistive technology (`accessibilityElementsHidden`, `no-hide-descendants`), so screen readers announce one value (e.g. `1,234`, `−$1,248.5`, `1.2万`) instead of loose digits.
- `texts()` still reads the visual digits and separators in order; after a roll settles only the new digit remains in each cell.

## API — ToneRollingNumber

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `number \| string` | — | Number or formatted numeric string to display/animate |
| `prefix` | `string` | `""` | Text before the number (not animated) |
| `suffix` | `string` | `""` | Text after the number (not animated) |
| `prefixClassName` | `string` | — | Extra class on the prefix `Text` |
| `suffixClassName` | `string` | — | Extra class on the suffix `Text` |
| `decimals` | `number` | — | Fixed fraction digits (`0–20`, truncated); overrides parsed string fraction digits |
| `asciiMinus` | `boolean` | `false` | Use ASCII `-` instead of typographic minus `−` (`\u2212`) |
| `locale` | `string` | NSH `locale()` | Locale for Intl formatting and compact tiers |
| `compact` | `boolean` | `false` | Compact notation with localized tiers and carry-over |
| `currency` | `string` | — | ISO currency code (narrow symbol) |
| `percent` | `boolean` | `false` | Percent formatting (`0.142` → `14.2%`) |
| `signDisplay` | `"auto" \| "always" \| "exceptZero" \| "never"` | `"auto"` | Sign visibility |
| `trend` | `"auto" \| 1 \| -1 \| 0` | `"auto"` | Roll direction (`0` = neutral crossfade) |
| `stagger` | `boolean` | — | Deprecated; accepted for parity and ignored |
| `fallback` | `string` | `"—"` | Text for non-finite numbers |
| `className` / `class` | `string` | — | Root classes (`className` wins when both are set) |
| `style` | `Live<TextStyle \| undefined>` | — | Root style merged last; text styles inherit into the digits |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string` | formatted text | Accessible name overrides |
| `accessibilityDescription` | `string \| null` | — | Accessible description extra |
| `accessibilityElementsHidden` | `boolean` | — | Hide from assistive technologies |
| `importantForAccessibility` | `"auto" \| "yes" \| "no" \| "no-hide-descendants"` | — | Pass-through accessibility visibility |
| `testID` | `string` | — | Root test ID; suffixes below |

Aliases: `ToneRollingNumber` (also default export), `RollingNumber`, `ToneRollingNumberProps` / `RollingNumberProps`, `RollingNumberSignDisplay`, `RollingNumberTrend`.

## testIDs

| Suffix (prefixed by `testID`) | Element |
|---|---|
| (`testID` itself) | root view (accessible element named by the formatted value) |
| `-text` | static `Text` when the model has no flow (fallback / non-numeric / zero-padded string) |
| `-sign` | sign `Text` when non-empty |
| `-prefix` | prefix `Text` when non-empty |
| `-suffix` | suffix `Text` when non-empty |
| `-digit-${index}` | clipped rolling cell for a numeric body digit at body index `index` |
| `-sep-${index}` | static separator `Text` at body index (grouping, decimal, currency symbol, compact suffix) |

## look exports and pure helpers

`packages/tone/src/looks/rolling-number.ts`:

- Constants: `ROLLING_NUMBER_TRANSFORM_MS 440`, `ROLLING_NUMBER_SPIN_MS 440`, `ROLLING_NUMBER_OPACITY_MS 220`, `ROLLING_NUMBER_TRANSFORM_EASING [0.23, 1, 0.32, 1]`, `ROLLING_NUMBER_SPIN_EASING [0.22, 1, 0.36, 1]`, `ROLLING_NUMBER_OPACITY_EASING "easeOut"`, `ROLLING_NUMBER_DEFAULT_LOCALE "zh"`, `ROLLING_NUMBER_FALLBACK "—"`.
- Pure helpers: `resolveRollingNumberIntlLocale`, `resolveRollingNumberCompactTiers`, `resolveRollingNumberCurrencySymbol`, `formatToneNumber`, `parseRollingNumberString`, `resolveRollingNumberModel`, `rollingNumberTokens`, `rollingNumberModelKey`, `resolveRollingNumberDirection`, `isRollingNumberWrap`, `rollingNumberDigitEasing`.
- `rollingNumberLook(options?)` returns `axis`, `rootStyle`, `rowStyle`, `cellStyle(height)`, `columnStyle`, `segmentStyle`, `fadeOldStyle`.

## Measurements

- `tests/components/rolling-number.test.tsx` 3/3 pass: pure helpers/constants (timings, locale mapping, compact tiers and carry, currency symbols, `formatToneNumber` sign/decimals/asciiMinus/fallback/currency/percent/compact across en/zh/ja/ko, string parsing edge cases, model split for numbers and strings, tokens, model keys, auto/forced direction, wrap detection and easing); render (formatted values, segments, static fallbacks, accessibility names and overrides, 20pt/28pt line-height-driven digit cells, inherited typography, currency/percent/compact/carry, string parsing and static `007`/`v1.0.1`, NaN/Infinity fallbacks, locale grouping); reactivity (bump/drop/set length growth and shrink, trend auto/up/down/zero and signed delta, reduced and instant updates, dark scheme ink).
- Light assertions: digit ink `#09090bff`, 28pt/600/36pt line-height inherited from root style, digit cell 11×28pt at 20pt/28pt, root height 36/28; dark ink `#fafafaff`.
- Screenshots: `docs/screenshots/rolling-number/{light,dark}.png` (760×471, web target) show the big `1,842.5 km` readout with nine format samples (negative currency, percent, compact en/zh, parsed `$48,290`, sign always, ASCII minus, decimals, fallback `N/A`, static `v1.0.1`) and three motion cards. The gallery gains a Rolling Number card with the big readout, currency/percent/compact companions, `-100` / `+100` / trend-cycle / reset buttons and a status line.
- Gallery heights updated: headless 20836 → 21191 (footer y 20789 → 21144); web 19956 → 20302 (footer y 19914 → 20260); gallery light/dark 1100×20302 recaptured and bottom-cropped for inspection; `gallery/App.test.tsx` adds a Rolling Number demo test (value, currency, percent, compact labels, trend cycle, reset). look-guard 3/3, audit 442 files 0 violations.

## Differences from Tone

- **Animation engine**: Tone delegates to `@number-flow/react`; NSH has no NumberFlow, so each digit is a clipped cell with an NSH `createAnimatedValue` translateY column roll (440ms transform curve; wrap `9→0` / `0→9` on the spin curve). A neutral `trend: 0` change crossfades opacities over 220ms ease-out instead of NumberFlow's in-place spin; after the timing finishes the cell switches to the static new digit.
- **No layout/width morph**: NumberFlow animates digit-slot width and group movement; NSH digits align from the right and roll in place, so a changed digit count re-flows immediately and removed leading digits unmount without an exit animation. Separators (`+`, `,`, `.`, currency/compact symbols in the body) swap statically rather than sliding.
- **Per-digit stagger**: NumberFlow staggers digits internally; NSH rolls changed digits simultaneously (`stagger` is accepted and ignored, as in Tone).
- **Locale default**: Tone's `useToneLocale` falls back to its provider default `"zh"`; NSH defaults to `nshLocale()` (usually `en-US`), while an explicit `locale` behaves identically. `formatToneNumber` itself still defaults to `"zh"`.
- **Accessibility**: Tone renders a hidden `sr-only` span plus an `aria-hidden` NumberFlow; NSH makes the root one accessible element with `accessibilityLabel` and hides the visual row with `accessibilityElementsHidden`. `accessibilityLabel` / `ariaLabel` / `"aria-label"` override the name.
- **String `decimals` / inner-sign text**: Tone's `sr-only` copy keeps the raw string for parsed strings; NSH's accessible `text` follows the formatted tokens (e.g. `14.2` with `decimals={3}` reads `14.200`), matching what is visible.
- **Styling**: Tone inherits CSS from the outer `span`; NSH passes `style`/`class` to the root `View` and relies on NSH text-style inheritance into digits. `prefixClassName` / `suffixClassName` apply Tailwind classes to the prefix/suffix `Text`s.
- **Additions**: NSH aliases (`accessibilityLabel`, `ariaLabel`, `accessibilityDescription`, `accessibilityElementsHidden`, `importantForAccessibility`, `class`, `testID`), exported formatting/parsing/model helpers, and `-text` / `-sign` / `-prefix` / `-suffix` / `-digit-*` / `-sep-*` testIDs.
