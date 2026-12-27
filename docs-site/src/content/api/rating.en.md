---
title: Rating
description: "ToneRating — Tone UI's monochrome-first star/circle rating on NSH Views + Canvas paths and looks/rating.ts ratingLook: 1.5pt geometric glyphs (empty 32% stroke, full fill, clipped half), sm 16 / md 20 / lg 26 sizes, 32pt pointer / 40pt touch targets, radiogroup + radio semantics with arrows/Home/End/digits, pointer half steps, clearable reset, hover preview, controlled/uncontrolled value, readOnly image role, disabled 45% dim, danger edge + alert row, tabular x / max readout and tier labels, zh/en labels."
order: 61
group: core
---

# Rating

`ToneRating` is Tone's restrained rating primitive: a row of geometric
star or circle glyphs with an optional tabular `x / max` readout and tier
label. Tone draws SVG glyphs with CSS animations and React form state; the
NSH version rebuilds it on `View` press targets plus `Canvas` paths (via
`Path2D`) and `ratingLook` in `looks/rating.ts`. Empty glyphs are stroked at
32% of the tone ink, full glyphs are filled, and half glyphs fill a clipped
left half — so `allowHalf` is visible at a glance. The glyph row is a
`radiogroup` of `radio` items (or an `image` when `readOnly`), with pointer
half-step selection, hover preview of both the value and label, clearable
reset, radiogroup keyboard navigation and explicit readOnly / disabled /
error states. Everything is driven by `tone-*` tokens (no colour literals)
and follows `setColorScheme` / `ToneThemeScope` live.

```tsx
import { signal } from "nsh";
import { ToneRating } from "nsh-tone";

function ServiceSurvey() {
  const score = signal(3);
  return (
    <ToneRating
      value={score()}
      onChange={score.set}
      showValue
      allowHalf
      clearable
      labels={["Poor", "Fair", "Good", "Great", "Excellent"]}
    />
  );
}
```

## API

`ToneRating` (alias `Rating`; `RatingProps` aliases `ToneRatingProps`; also
the default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Live<number \| undefined>` | — | Controlled score (`0..max`); non-finite values clamp to `0`, others clamp to `0..max` and round (to `0.5` steps when `allowHalf`) |
| `defaultValue` | `number` | `0` | Uncontrolled initial score; use a reactive getter or pass no value for controlled mode |
| `onChange` | `(value: number) => void` | — | Called with the resolved score on press, keyboard change or clear (`0`). Not called when the resolved score equals the current score |
| `max` | `number` | `5` | Number of glyphs; floored and clamped to `1..10` (`safeRatingMax`) |
| `allowHalf` | `boolean` | `false` | Enables `0.5` steps via pointer left-half press, keyboard arrows (0.5 step) and half-filled glyphs |
| `clearable` | `boolean` | `false` | Pressing the current score (or digit `0`, or `Home`) resets it to `0` |
| `shape` | `"star" \| "circle"` | `"star"` | Geometric glyph drawn on Canvas |
| `tone` | `"default" \| "accent" \| "warning"` | `"default"` | Glyph ink token: `tone-ink`, `tone-accent` or `tone-warning` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Glyph size `16 / 20 / 26`; press target is `max(pointer ? 32 : 40, glyph + 8)` |
| `showValue` | `boolean` | `false` | Shows the tabular readout (`3` or `3.5` when `allowHalf`, then `/ max`) beside the glyphs |
| `labels` | `ReadonlyArray<string>` | — | Tier labels indexed from score `1` (`labels[0]` for 1); the active tier (`labels[ceil(value) - 1]`) shows beside the value and inside item labels |
| `readOnly` | `boolean` | `false` | Displays static glyphs (no press targets, no focus); the group exposes `role="image"` and a `Rated x out of max` (or `评分 x / max`) label |
| `disabled` | `boolean` | `false` | Dims the group to 45%, marks the radiogroup/items disabled and refuses presses |
| `required` | `boolean` | `false` | Accepted for Tone parity; no native required flag is applied |
| `name` | `string` | — | Kept for Tone parity; NSH has no hidden form field |
| `error` | `string \| boolean \| null` | — | A non-empty string shows a danger alert row and sets the group description; any truthy value marks the group invalid with a 1pt danger edge |
| `locale` | `string` | `"en"` | `zh*` switches group labels (评分 / 评分 x / max) and untiered item labels (`x 分（共 max 分）`) |
| `id` | `string` | — | Root native ID; the error row uses `${id}-err` |
| `aria-label`, `accessibilityLabel` | `string \| null` | — | Group accessibility label; overrides the default `Rating`/`评分` and readOnly summary |
| `aria-labelledby` | `string` | — | Suppresses the default group label; NSH component views cannot cross-reference sibling labels |
| `aria-describedby`, `accessibilityHint`, `accessibilityDescription` | `string \| null` | — | Group description; an error message takes precedence |
| `class` / `className` | `string` | — | Classes on the root column (`class` wins) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged last on the root column (margin, flex, alignSelf, width) |
| `testID` | `string` | — | Root test ID; parts are `${testID}-group`, `-item-N`, `-value`, `-label`, `-error` |

Look / helper exports (`looks/rating.ts`, also exported from the root entry):

- `RATING_SIZE_PX` — `{ sm: 16, md: 20, lg: 26 }`.
- `RATING_TONE_TOKEN` — `{ default: "tone-ink", accent: "tone-accent", warning: "tone-warning" }`.
- `safeRatingMax(max)` — non-finite → `5`, otherwise floored and clamped `1..10`.
- `clampRatingScore(value, max, allowHalf)` — non-finite → `0`; clamps to `0..max`; halves round to `0.5`, otherwise to integers.
- `ratingLook({ size?, tone?, interactive?, disabled?, error?, labels?, style? })`:
  root column (`alignSelf: "flex-start"`, column, gap 4, `minWidth: 0`,
  then `style`), row (row, centre, gap 10), group (row, centre, gap 4,
  `radii.sm` 6, 1pt edge transparent or `tone-danger`, 45% opacity when
  disabled), glyph size/tint, item square (`max(pointer ? 32 : 40, px + 8)`,
  padding 4, `radii.sm`, centred, pointer/not-allowed cursor, press
  transition, pointer hover scale `1.14` and active scale `0.92` unless
  reduced motion, focus-visible `focusRing()`), readonly glyph wrapper
  (padding 2), value row (gap 10) with 13pt tabular value (600 ink) and
  `/ max` (400 muted), label wrapper (`minWidth` ≈ longest label × 0.56 ×
  font size, `minHeight` 1.35×), 13pt 500 muted label (single line), error
  row (row, centre, gap 6, maxWidth 100%) and 13pt 500 `tone-danger-ink`
  message.
- Types `ToneRatingSize`, `ToneRatingShape`, `ToneRatingTone`,
  `RatingLookOptions`.

### Glyph drawing

Each glyph is an NSH `Canvas` of `px × px` drawing in a 24-unit space
(`scale(px / 24)`, so the stroke stays a constant **1.5pt** with round caps
and joins):

- **Star**: `Path2D("M12 2.6l2.82 5.71 6.3.92-4.56 4.44 1.08 6.27L12 16.98l-5.64 2.96 1.08-6.27-4.56-4.44 6.3-.92L12 2.6z")`.
- **Circle**: arc centred at `(12, 12)` with radius `8.5`.
- **Empty**: stroke only with the tone tint at 32% alpha (`alphaOf(tint, 0.32)`).
- **Full**: solid fill plus the tone stroke.
- **Half**: full outline stroke, then a clip to the left half (`rect(0, 0, 12, 24)`) with a tone fill inside.

## Behaviour and measurements

- **Radiogroup semantics**: interactive ratings render a `radiogroup`
  labelled `Rating` (`评分` with `locale="zh"`) containing `max` `radio`
  items. With `labels`, each item is labelled `1 / 5 (Poor)` … (a half
  selected item is `2.5 / 5 (Good)`); without labels it is `1 out of 5`
  (or `1 分（共 5 分）` in zh). Checked state follows the current value
  (`checked` is `"true"` for the matching full or half item, otherwise
  `"false"`). Pressing item 3 commits `3`, updates the controlled value, the
  readout (`3`), the tier (`Good`) and the `onChange` log (`basic:3`);
  pressing an external `Set 5` updates the readout/tier again. `max={3}`
  renders 3 items with `1 / 3 (Bad)` labels; `max={10}` renders 10 items.
- **Sizes and layout**: default headless/touch items are 40×40 with group
  width 218×42 for 5 items (1pt transparent edge + 5×40 + 4×4 gaps) and
  `cornerRadii` `[6,6,6,6]`; the group edge is `#00000000` when valid. With
  a pointer platform, sm/md items are 32×32 (glyph 16/20 + 8) and lg is
  34×34 (26 + 8). A readOnly md glyph wrapper measures 24×24 (20 + 2×2).
- **Half steps and clearable (pointer)**: with `allowHalf` item 3 pressed
  at `x = 4` (left half) commits `2.5` (`2.5 / 5 (Good)`, checked on item
  3); pressing at `x = 28` (right half) commits `3` (`3.0`). Pressing the
  current score on a `clearable` rating clears it to `0`, and pressing the
  same item again sets it back to `2` (`clear:0`, `clear:2`).
- **Hover preview**: hovering item 4 on a pointer platform previews value
  `4` and label `Great` in the readout and label without changing the
  controlled value (`Score 0`) or calling `onChange`; leaving the group
  clears the preview back to `0` with no label.
- **Keyboard**: with a desktop platform, Tab focuses the first item and
  shows the focus ring (`boxShadow`). `ArrowRight`/`ArrowUp` increment by
  `1` (or `0.5` with `allowHalf`) and focus the item for the new score;
  `ArrowLeft`/`ArrowDown` decrement (flooring at `0` when `clearable`,
  otherwise `step`); `Home` jumps to the floor and `End` to `max`; digit
  `1..max` jumps to that tier and focuses it, `0` clears when `clearable`.
  `Space`/`Enter` activate the focused item through its native press
  (`clickCount === 0`) once. Half-step navigation reads `2.5 → 3.0 →
  2.5`; digits `4`, `0`, then Space commit `4` once; `ArrowDown` then
  reaches `3.5`.
- **ReadOnly / disabled / error**: `readOnly` renders an `image` group
  labelled `Rated 3.5 out of 5` (zh `评分 4.5 / 5`) with compact glyph
  wrappers and no radio children. `disabled` sets group and items
  disabled, applies 45% opacity and throws `ERR_NSH_TEST_DISABLED` on press
  without logging. `error="Pick a rating"` sets the group description,
  draws a danger border (`#ce2d32ff` light, `#cb3c41ff` dark), renders a
  `role="alert"` row with a 12pt `circle-alert` icon and `danger-ink` text
  (13pt/500, `#bf2328ff` light, `#ff9592ff` dark); a boolean `error` adds
  the danger edge only.
- **Theme**: light readout ink `#09090bff`, muted `/ max` and labels
  `#505056ff`; dark ink `#fafafaff`, muted `#b4b4baff`. ReadOnly value
  keeps ink in dark. Tone tokens drive every colour and `ToneThemeScope`
  metrics (font size, radii, motion state) are read live.

## Differences from Tone

- **Glyph rendering**: Tone composes SVG star/circle icons and CSS
  animations; NSH draws the same geometric shapes on a `Canvas` with
  `Path2D`, `arc`, clip and fill/stroke. A 1.5pt stroke with round caps and
  joins is kept, but there is no SVG DOM or CSS stroke transition.
- **Motion**: the spring pulse ring, rolling value digits, sliding tier
  label and error `AnimatePresence` collapse are not reproduced — readout,
  label and error updates are instant. Hover/active glyph scale (`1.14` /
  `0.92`) uses NSH state styles and is disabled when reduced motion is
  active.
- **Form context**: `ToneFieldContext` / `useToneFormError` integration is
  not wired; pass `error` explicitly. `required` and `name` are accepted
  for API parity only — there is no hidden input, `aria-required` or
  native form submission.
- **Error ring**: drawn as an always-present 1pt group border (transparent
  when valid, `tone-danger` when invalid) instead of a CSS `box-shadow`
  ring, avoiding layout shift at the cost of a 2pt layout footprint.
- **RTL**: there is no direction detection; a half-step press reads the
  left half of the item in LTR coordinates.
- **Label column width**: Tone mirrors the column in a CSS grid; NSH
  reserves an approximate `minWidth` from the longest label
  (`length × 0.56 × fontSize`), so labels never shift the readout but the
  reservation is heuristic.
- **Roving tab index**: NSH `View` focusability is boolean per view, so
  every interactive item is its own tab stop (arrow keys move focus
  programmatically); item refs drive focus after keyboard changes.
- **Structure is built at mount**: the `max` and `readOnly` item list is
  chosen when the component mounts; changing `max`/`readOnly` live is not
  supported (value, shape, tone, size, labels, error and style are
  reactive).
- **No haptics or sound**: Tone's `triggerToneHaptic("selection")` and
  `triggerToneSound("tick")` are not emitted.
- **Accessibility mapping**: `role="image"` with a summary label replaces
  the readOnly role, `aria-labelledby` suppresses the default label rather
  than referencing another view, and `aria-describedby` /
  `accessibilityHint` / `accessibilityDescription` map to the group
  description. Extra `accessibility*` and `class`/`className` aliases are
  accepted.
