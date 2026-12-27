---
title: Image Compare
description: "ToneImageCompare — Tone UI's hairline before/after image comparator on NSH `View`, `Text`, `Image` and `Canvas` icons (catalog \"Image Compare\" 图像对比滑块, registry item `lightbox`): an `aspectRatio` frame (`16 / 10` default, `radii.lg` 16pt continuous corners, 1pt `tone-border`, `tone-bg-recessed` fill, clipped) with the after image under the before image clipped to `clipPath: inset()` along the active split axis, 13pt/500 paper corner chips (`beforeLabel` top-left, `afterLabel` top-right), a 1pt paper hairline divider with a 32pt opaque `move-horizontal` grab handle (1.1 scale while dragged), an `image-off` fallback for failing sources, pointer press / drag (`PanResponder`) scrub, double press reset, `ArrowLeft` / `ArrowRight` (`ArrowUp` / `ArrowDown` when vertical) plus `Home` / `End` keyboard stepping (Shift = 1%), `role=\"adjustable\"` slider semantics with increment / decrement actions, controlled or uncontrolled percentage, `disabled` and zh / en copy."
order: 166
group: core
---

# Image Compare

`ToneImageCompare` is Tone's **hairline before/after image comparator** (catalog "Image Compare" 图像对比滑块, registry item `lightbox`): two images share one frame, the before image clipped along the split axis by a 1pt hairline divider with an opaque grab handle, scrubbable by pointer and keyboard. `looks/image-compare.ts` holds the constants, ratio parsing, clamp, clip helper, pointer mapping, keyboard step, labels and `imageCompareLook`; `ui/image-compare.tsx` composes `View`, `Text`, `Image`, `PanResponder` signals and `ToneIcon`. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root frame (`testID`) | `View` (`position: relative`, `width: "100%"`, `aspectRatio` from `aspectRatio` prop default `"16 / 10"`; also accepts `"1.6"` or a number), clipped (`overflow: hidden`), `radii.lg` 16pt continuous corners, 1pt `tone-border`, `tone-bg-recessed` fill (light `#f4f4f5ff`, dark `#0f0f10ff`), extra `style` merged last. `disabled` gives 0.45 opacity and ignores presses / keys |
| After layer | `Image` filling the frame (`width/height 100%`, `objectFit: "cover"`), testID `-after-image`, reader name `afterAlt ?? afterLabel ?? "After image"` / `对比后图片` |
| Before layer (`-before-layer`) | Full-size `View` over the after image with `tone-bg-subtle` fill and `clipPath: inset(0 <100−p>% 0 0)` horizontal (right edge in) or `inset(0 0 <100−p>% 0)` vertical (bottom edge in); inside, the `-before-image` `Image` (cover, reader name `beforeAlt ?? beforeLabel ?? "Before image"` / `对比前图片`) |
| Error fallback (`-after-error`, `-before-error`) | When an `Image` fires `onError`, it is replaced by a centred 22pt `image-off` glyph in `tone-ink-muted` over the frame (`after`) or over the subtle-filled before layer (before); the layer stays at the clip |
| Corner labels (`-before-label`, `-after-label`) | When given: 13pt/500 `tone-ink` text in a `tone-bg-surface` paper chip, 1pt `tone-border-strong` (light `#d4d4d8ff`), `radii.sm` continuous corners, 10×2pt padding, `boxShadow` `tone-shadow-xs`, 12pt from the frame's top-left (before) / top-right (after) corners on pointer axis, 44pt on touch |
| Divider (`-divider`) | `role="adjustable"`, focusable (unless disabled), positioned at `left: p%` with full height (horizontal) or `top: p%` with full width (vertical), `zIndex: 10`, 1pt slot extent with visible overflow so the handle can extend past it. `accessibilityValue { min: 0, max: 100, now: round(p), text: "p%" }`, `accessibilityState.disabled`, `accessibilityActions` increment / decrement; focus-visible ring (`toneFocusShadow`) |
| Hairline (`-hairline`) | 1pt `tone-bg-surface` line through the divider's full extent (1pt wide horizontal divider, 1pt tall vertical) |
| Handle (`-handle`, `-handle-glyph`) | 32×32pt paper pill centred on the divider: `radii.md` continuous corners, 1pt `tone-border-strong`, `tone-bg-surface` fill (light `#ffffffff`, dark `#171719ff`), `boxShadow` `tone-shadow-md`; 14pt `tone-ink` `move-horizontal` glyph rotated 90° while vertical; scales 1.1 while dragging |

## Logic and behaviour

- **Constants**: `IMAGE_COMPARE_DEFAULT_RATIO = "16 / 10"`, `IMAGE_COMPARE_DEFAULT_VALUE = 50`, `IMAGE_COMPARE_DEFAULT_STEP = 5`, `IMAGE_COMPARE_MIN = 0`, `IMAGE_COMPARE_MAX = 100`, `IMAGE_COMPARE_HANDLE_SIZE = 32`, `IMAGE_COMPARE_HANDLE_ICON_SIZE = 14`, `IMAGE_COMPARE_HANDLE_DRAG_SCALE = 1.1`, `IMAGE_COMPARE_LABEL_OFFSET = 12`, `IMAGE_COMPARE_LABEL_PAD_X = 10`, `IMAGE_COMPARE_LABEL_PAD_Y = 2`, `IMAGE_COMPARE_HAIRLINE_WIDTH = 1`, `IMAGE_COMPARE_ERROR_ICON_SIZE = 22`, `IMAGE_COMPARE_TOUCH_TARGET = 44`.
- **Percentage**: `clampImageComparePct(value)` keeps `0..100` rounded to one decimal; non-finite → 50. Controlled `value` wins, otherwise the internal signal starts at `defaultValue ?? 50`. `commitPosition` clamps, updates the internal signal when uncontrolled and calls `onValueChange(pct)`. `formatImageCompareValue` rounds for the reader (`"50%"`).
- **Pointer**: `imageComparePctFromPoint(x, y, width, height, orientation)` reads `x / width` horizontal or `y / height` vertical (zero sizes → 50). A press inside the frame commits the position at the press; dragging (`PanResponder` grant / move) sets `dragging` (handle grows to 1.1) and keeps committing; release / terminate clears `dragging`. A double press sets the split back to `defaultValue ?? 50`. The frame size comes from the latest `onLayout`.
- **Keyboard**: the focused divider handles keys through `imageCompareStepForKey(key, orientation, current, step, shift)`: `ArrowLeft` (horizontal) / `ArrowUp` (vertical) −step, `ArrowRight` / `ArrowDown` +step (`step` prop default 5; Shift = 1), `Home` → 0, `End` → 100; other keys and IME composition are ignored. Assistive `increment` / `decrement` actions step by `step`.
- **Orientation**: `"horizontal"` (default) splits left / right and clips the right side of the before layer; `"vertical"` splits top / bottom and clips the bottom. Labels keep physical top-left / top-right corners in both orientations.
- **Media state**: each image's status starts `loading`; `onLoad` → `loaded`, `onError` → `error`. The status resets whenever `beforeSrc` / `afterSrc` (string or asset URL) changes.
- **Copy**: `resolveImageCompareLabels(locale?)` gives the divider's reader name ("Comparison split position" / `对比分割位置`) and default image names ("Before image" / "After image"; `对比前图片` / `对比后图片`) for `zh*` locales; `locale` is a `Live` prop falling back to NSH `locale()`.

## Accessibility

- The divider is a focusable `role="adjustable"` slider named by `accessibilityLabel` or the localized default, with `accessibilityValue { min, max, now, text }` and increment / decrement `accessibilityActions` (none when disabled); keyboard stepping works while it has focus.
- Each image carries its reader name (`beforeAlt` / `afterAlt`, else labels, else localized defaults); error glyphs are decorative. Corner labels are plain text chips.
- NSH deviation: Tone's `<div role="slider" tabIndex={0} aria-orientation>` becomes NSH's `role="adjustable"` (no `aria-orientation` prop; the orientation is in the value text behaviour), and the HTML `clip-path` is NSH's style `clipPath`.

## API — `ToneImageCompare`

| Prop | Type | Notes |
|---|---|---|
| `beforeSrc` / `afterSrc` | `string \| ImageAsset` | Before (left / top) and after (right / bottom) image sources |
| `beforeAlt` / `afterAlt` | `string` | Reader names (default `beforeLabel` / `afterLabel` / localized) |
| `beforeLabel` / `afterLabel` | `string` | Corner chips (top-left / top-right) |
| `value` | `number` | Controlled split percentage `0..100` |
| `defaultValue` | `number = 50` | Uncontrolled initial split; also the double-press reset target |
| `onValueChange` | `(percentage: number) => void` | Fires on every drag / press / keyboard change |
| `orientation` | `"horizontal" \| "vertical" = "horizontal"` | Split axis |
| `step` | `number = 5` | Arrow key increment (Shift = 1) |
| `aspectRatio` | `string \| number = "16 / 10"` | Frame aspect ratio (`"16 / 10"`, `"1.6"` or a number) |
| `locale` | `Live<string \| undefined>` | Copy locale (`zh*` Chinese); falls back to NSH `locale()` |
| `accessibilityLabel` | `string` | Reader name of the divider |
| `disabled` | `boolean = false` | Ignore interaction, 0.45 opacity |
| `class` / `className` | `string` | Extra classes on the root frame |
| `style` | `Live<ViewStyle>` | Extra style merged over the root frame |
| `testID` | `string` | Root test ID; suffixes below |

### testID suffixes

- `-after-image`, `-after-error`, `-before-layer`, `-before-image`, `-before-error`;
- `-before-label`, `-before-label-text`, `-after-label`, `-after-label-text`;
- `-divider`, `-hairline`, `-handle`, `-handle-glyph`.

## Look exports and pure helpers

`packages/tone/src/looks/image-compare.ts`:

- Types: `ToneImageCompareOrientation`, `ToneImageCompareLabels`, `ImageCompareLookOptions`.
- Constants: `IMAGE_COMPARE_*` (above).
- Functions: `clampImageComparePct(value)`, `parseImageCompareAspectRatio(raw)`, `imageCompareBeforeClip(pct, orientation)`, `imageCompareDividerPosition(pct, orientation)`, `imageComparePctFromPoint(x, y, width, height, orientation)`, `imageCompareStepForKey(key, orientation, current, step, shift)`, `resolveImageCompareLabels(locale?)`, `formatImageCompareValue(pct)`, `imageCompareLook(options)`.
- Look members: `axis`, `rootStyle`, `layerStyle`, `imageStyle`, `beforeLayerStyle(pct)`, `beforeImageStyle`, `errorStyle(hasBackground)`, `errorGlyphTint`, `labelStyle(align)`, `labelTextStyle`, `dividerAtStyle(pct)`, `hairlineStyle(pct)`, `handleStyle()`, `handleTint`, `focusVisibleStyle`, `dividerHitSlop`.
- `packages/tone/src/ui/image-compare.tsx` additionally exports `ToneImageCompare`, `ToneImageCompareProps`, aliases `ImageCompare` / `ImageCompareProps` and the default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/image-compare.test.tsx` (3 NSH tests): foundation (constants, ratio parsing fallbacks, clamp / rounding, pointer mapping, clip strings per orientation, divider positions, keyboard steps incl. Shift and ignored keys, zh / en labels, look styles); light rendering (320×200 frame geometry and tokens, layers, 12pt label insets and 13pt/500 ink, divider semantics at 50% with 32pt handle and 1pt hairline, disabled opacity / state, vertical divider at 30% and rotated glyph slot, controlled 25% and 16/9 height, zh label switch, dark tokens); pointer (centre press 50%, drag right to 61.9 / divider 62%, drag left clamp to 0%, vertical drag to 25%, failing before image `image-off` fallback with the after image intact).
- Screenshots: `docs/screenshots/image-compare/light.png`, `dark.png` (800×780); full gallery `docs/screenshots/gallery/{light,dark}.png` (1100×43680).
- Demo: `gallery/src/demos/image-compare.tsx` ("Image compare": controlled 16/10 comparator between two plates, horizontal / vertical toggle, 25 / 50 / 75 presets and readout, vertical pair and disabled comparator, status and last-action row; prefix `demo-ic-`), gallery card in `gallery/App.tsx`; two focused tests in `gallery/App.test.tsx` (presets, orientation, drag, disabled; dark tokens).
- Docs: `docs-site/src/content/api/image-compare.{zh,en}.md`.
- Icons: Lucide subset expanded from 70 to 72 with `move-horizontal` and `image-off` (lucide-static 1.96.0, `theme/icons/lucide/`), regenerated `packages/tone/src/generated/lucide-icons.ts`; icon counts in `tests/icons.test.ts`, `tests/icons-check/App.test.tsx`, `tests/package-check/App.test.tsx` updated 70 → 72.
