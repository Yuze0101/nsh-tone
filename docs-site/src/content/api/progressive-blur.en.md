---
title: Progressive Blur
description: "ToneProgressiveBlur — Tone UI's opt-in scroll-edge feathering layer on NSH Views (`nsh/base` View): vertical edges (`top` / `bottom`) render Tone's 4-slice stepped haze (absolute fill Views with `backdropFilter` blur 0.5 / 1.5 / 4+135% / 8+150% and directional masks solid to 75/50/30/14% fading at 100/82/62/44%), horizontal edges (`left` / `right`) render one tinted band (width = `height`, surface 78% → transparent gradient, opaque → transparent mask, backdrop blur 4pt `subtle` or 8pt `regular` / `strong`), `intensity=\"subtle\"` dims to 0.72 opacity, default `edge=\"top\"` / `height=56` / `intensity=\"regular\"`, and platforms without backdrops (Linux, terminals, GPUI) drop the slices for a same-direction surface wash (82% → 42% at 52% → transparent, `tone-bg` by default or the `color` prop)."
order: 146
group: core
---

# Progressive Blur

`ToneProgressiveBlur` is Tone's **opt-in scroll-edge feathering helper** (catalog "Progressive Blur" 渐进模糊, export `ToneProgressiveBlur`, registry item `glass`; source note: *strictly an opt-in scroll-edge feathering helper, not default UI glass*). Mount it as the last child of a `position: relative`, clipped scrolling container; it sits above the content and fades it at one edge. On NSH, `looks/progressive-blur.ts` holds the edge / intensity normalization, the slice table, masks, tint / wash gradients and styles; `ui/progressive-blur.tsx` renders a `View` root with up to four slice `View`s (bucket A: View). The project's gap spike already confirmed progressive blur is composable from layered `backdropFilter` + `maskImage` with a wash fallback on platforms without backdrops, so no fork change was needed. No icons were added (subset stays 59).

`looks/progressive-blur.ts` exports the types, constants, pure helpers and `progressiveBlurLook`; `ui/progressive-blur.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root band (vertical) | `position: absolute`, `left: 0`, `right: 0`, `top: 0` (`top`) or `bottom: 0` (`bottom`), `height` from the prop (default 56, or a percentage string), `zIndex: 10`, `opacity` 1 (regular / strong) or 0.72 (subtle), `pointerEvents: "none"`, `userSelect: "none"`, `overflow: "hidden"`; on backdrop-less platforms the root also carries a fallback `backgroundImage` wash |
| Vertical slices (`-slice-0` … `-slice-3`) | Four absolute-fill Views (`left / right / top / bottom 0`, `pointerEvents: "none"`), only on backdrop-capable platforms. Slice 0: `blur(0.5pt) saturate(100%)`, mask `linear-gradient(<dir>, black 0%, black 75%, transparent 100%)`; slice 1: `blur(1.5pt) saturate(100%)`, black 50% → transparent 82%; slice 2: `blur(4pt) saturate(135%)`, black 30% → transparent 62%; slice 3: `blur(8pt) saturate(150%)`, black 14% → transparent 44% |
| Direction | `<dir>` is `to bottom` (top), `to top` (bottom), `to right` (left), `to left` (right) |
| Wash fallback (vertical, no backdrop) | `linear-gradient(<dir>, tone-bg@0.82 0%, tone-bg@0.42 52%, tone-bg@0 transparent 100%)` on the root; no slice children render |
| Root band (horizontal) | `position: absolute`, `left: 0` (`left`) or `right: 0` (`right`), `top: 0`, `bottom: 0`, `width` from the prop (default 56), `zIndex: tone-z-sticky` (20), `opacity` 0.72 (subtle) / 1, `pointerEvents: "none"`, `userSelect: "none"`, `backgroundImage` `linear-gradient(<dir>, tone-bg@0.78 0%, transparent 100%)`, `maskImage` `linear-gradient(<dir>, black 0%, transparent 100%)`, and on backdrop platforms `backdropFilter: blur(4pt) saturate(100%)` (subtle) or `blur(8pt) saturate(100%)` (regular / strong) |
| Accessibility | Root and slices are hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`); the band carries no text and never intercepts pointers |

## Logic and behaviour

- **Constants**: `PROGRESSIVE_BLUR_EDGES` (`top / bottom / left / right`), `PROGRESSIVE_BLUR_INTENSITIES` (`subtle / regular / strong`), `PROGRESSIVE_BLUR_DEFAULT_EDGE = "top"`, `PROGRESSIVE_BLUR_DEFAULT_INTENSITY = "regular"`, `PROGRESSIVE_BLUR_DEFAULT_HEIGHT = 56`, `PROGRESSIVE_BLUR_SUBTLE_OPACITY = 0.72`, `PROGRESSIVE_BLUR_VERTICAL_Z = 10`, `PROGRESSIVE_BLUR_SLICES`, `PROGRESSIVE_BLUR_HORIZONTAL_BLUR = { subtle: 4, regular: 8, strong: 8 }`, `PROGRESSIVE_BLUR_HORIZONTAL_TINT_ALPHA = 0.78`, `PROGRESSIVE_BLUR_FALLBACK_STOPS = [{0, 0.82}, {52, 0.42}, {100, 0}]`.
- **Normalization**: `resolveProgressiveBlurEdge` (unknown → `top`), `resolveProgressiveBlurIntensity` (unknown → `regular`), `resolveProgressiveBlurHeight` (positive finite numbers in points, `N%` strings passed through, anything else → 56), `isVerticalProgressiveBlurEdge`, `progressiveBlurDirection`, `progressiveBlurOpacity`.
- **Slices and masks**: `progressiveBlurSliceFilter(slice)` returns `toneBackdropFilter(blurPx, saturate)` (e.g. `blur(4pt) saturate(135%)`); `progressiveBlurSliceMask(edge, slice)` builds the directional mask; `progressiveBlurLook().sliceStyle(index)` clamps out-of-range indices to the table ends.
- **Horizontal band and fallback**: `progressiveBlurHorizontalTint(edge, bg?)` (78% surface color → transparent; `tone-bg` by default), `progressiveBlurHorizontalMask(edge)`, `progressiveBlurFallbackWash(edge, bg?)` (82% → 42% at 52% → transparent; `tone-bg` by default) and `progressiveBlurUsesSlices()` (mirrors `glassBackdropSupported()`: false on Linux, terminals and GPUI).
- **Look** (`progressiveBlurLook(options)`): resolves `edge`, `intensity`, `height`, `color` (fallback wash / tint base, default `tone-bg`), `vertical`, `backdropSupported`, `mode` (`"slices"` vertical + backdrop, `"wash"` vertical fallback, `"band"` horizontal), `sliceCount` (4 on slices, 0 otherwise), `opacity`, `rootStyle()`, `sliceStyle(index)`; extra `style` merges last.
- **Component**: `ToneProgressiveBlur` renders the root `View` with `look.rootStyle()` and, when `sliceCount > 0`, four sibling slice `View`s (`-slice-0` … `-slice-3`). React to `edge` / `intensity` / `height` props passing through closures; no state or events.
- **Deviation from catalog metadata**: Tone's catalog props table lists defaults `edge="bottom"` and `height=64`, while the `glass.tsx` module source defaults to `edge="top"`, `height=56`; the module source values are implemented.
- **Deviations**: the slices are child `View`s styled by the look (absolute fill + `backdropFilter` + `maskImage`) rather than `.tone-edge-blur-slice` CSS class children (the single-div `::before` / `::after` two-layer variant and the `:has(> .tone-edge-blur-slice)` override are not needed); the `-webkit-mask-image` prefix is emitted by NSH on the web; there is no `data-tone-progressive-blur` / `data-tone-surface="solid"` / `prefers-reduced-transparency` / `prefers-contrast` attribute handling (the platform fallback decides slices vs wash; the band stays decorative); the horizontal band's blur uses `toneBackdropFilter(... saturate(100%))` (TONE-023 requires filters through finishes); `class` / `className` / `testID` / `style` are NSH additions. `ToneScrollHeader` from the same module is its own registry entry (`scroll-header`).

## Accessibility

- The band is purely decorative: root and slices are hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`), expose no role or label, take no pointer events and cannot be focused; the content under it keeps its own accessibility tree and text.

## API — `ToneProgressiveBlur`

| Prop | Type | Notes |
|---|---|---|
| `edge` | `"top" \| "bottom" \| "left" \| "right" = "top"` | Feathered edge orientation (module default; catalog lists `bottom`) |
| `intensity` | `"subtle" \| "regular" \| "strong" = "regular"` | `subtle` dims to 0.72 opacity (and 4pt for horizontal); `regular` / `strong` keep 1 (8pt horizontal; the vertical 4-slice stack is the same for all) |
| `height` | `number \| string = 56` | Band thickness: positive points, or a `N%` string; invalid values fall back to 56 |
| `color` | `string` | Surface color behind the band for the fallback wash and horizontal tint; defaults to `tone-bg` |
| `class` / `className` | `string` | Extra classes appended after the look's |
| `testID` | `string` | Root test ID; slices add `-slice-0` … `-slice-3` when rendered |
| `style` | `ViewStyle` | Extra root style merged last |

### testID suffixes

- Root band: the bare `testID`.
- Vertical slices (only when the platform draws backdrops and the edge is `top` / `bottom`): `-slice-0`, `-slice-1`, `-slice-2`, `-slice-3`.

## Look exports and pure helpers

`packages/tone/src/looks/progressive-blur.ts`:

- Types: `ToneProgressiveBlurEdge`, `ToneProgressiveBlurIntensity`, `ProgressiveBlurLookOptions`, `ProgressiveBlurSlice`.
- Constants: `PROGRESSIVE_BLUR_EDGES`, `PROGRESSIVE_BLUR_INTENSITIES`, `PROGRESSIVE_BLUR_DEFAULT_EDGE`, `PROGRESSIVE_BLUR_DEFAULT_INTENSITY`, `PROGRESSIVE_BLUR_DEFAULT_HEIGHT`, `PROGRESSIVE_BLUR_SUBTLE_OPACITY`, `PROGRESSIVE_BLUR_VERTICAL_Z`, `PROGRESSIVE_BLUR_SLICES`, `PROGRESSIVE_BLUR_HORIZONTAL_BLUR`, `PROGRESSIVE_BLUR_HORIZONTAL_TINT_ALPHA`, `PROGRESSIVE_BLUR_FALLBACK_STOPS`.
- Functions: `resolveProgressiveBlurEdge`, `resolveProgressiveBlurIntensity`, `resolveProgressiveBlurHeight`, `isVerticalProgressiveBlurEdge`, `progressiveBlurDirection`, `progressiveBlurOpacity`, `progressiveBlurSliceFilter`, `progressiveBlurSliceMask`, `progressiveBlurHorizontalTint`, `progressiveBlurHorizontalMask`, `progressiveBlurFallbackWash`, `progressiveBlurUsesSlices`, `progressiveBlurLook(options)` (reactive `edge`, `intensity`, `height`, `vertical`, `backdropSupported`, `mode`, `sliceCount`, `opacity`, `rootStyle()`, `sliceStyle(index)`).
- `packages/tone/src/ui/progressive-blur.tsx` additionally exports `ToneProgressiveBlur`, `ToneProgressiveBlurProps`, the `ProgressiveBlur` / `ProgressiveBlurProps` aliases and a default export, and re-exports the constants, helpers and types above.
