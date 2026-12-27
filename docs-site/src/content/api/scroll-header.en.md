---
title: Scroll Header
description: "ToneScrollHeader — Tone UI's scroll-aware sticky glass header on NSH Views (`nsh/base` View): a `header` landmark that is flush and transparent at rest (transparent fill and bottom rule; `borderedAtRest` shows a `tone-border-subtle` rule) and crystallizes once `scrollY > threshold` (default 8, module source) into the solid chrome bar paper (`tone-bg`, 1pt `tone-rail` bottom rule, bar hairline shadow) or, with `blur={false}`, plain `tone-bg` + 1pt `tone-border`; `sticky` (default) pins it with `position: sticky`, `top: 0`, `zIndex: tone-z-header` (30) at a 48pt minimum height; `progressiveBlur` mounts a two-layer top-edge feather while scrolled (blur 2.5pt saturate 135% masked to 45%; blur 10pt saturate 150% fading 28% → 74%) or the `tone-bg` wash on platforms without backdrops."
order: 147
group: core
---

# Scroll Header

`ToneScrollHeader` is Tone's **scroll-aware sticky glass header** (catalog "Scroll Header" 滚动吸顶玻璃栏, export `ToneScrollHeader`, registry item `glass`). Tone renders it as a `<header>` that is flush and invisible at rest and turns into the solid `.tone-glass-bar` paper on scroll (`data-scrolled="true"`), transitioning background / border / shadow over `--tone-dur-surface` (220ms, `out`) and optionally mounting `.tone-edge-blur-top`. On NSH, `looks/scroll-header.ts` holds the threshold and scrolled test, the two edge-layer specs, masks, filters, surface tokens and styles; `ui/scroll-header.tsx` renders a `View` with `role="header"` and up to two backdrop feather layers (bucket A: View). The progressive feather reuses the `tone-bg` wash fallback from `ToneProgressiveBlur` on platforms that draw no backdrop. No icons were added (subset stays 59).

NSH has no DOM window scroll event or HTML ref that reads `scrollTop` synchronously: pass the reactive `scrollY` from the scrolling `Scroll`'s `onScroll` (the same idiom as `ToneToc`). `scrollTarget`, `scrollTargetRef` and `scrollRef` are accepted for parity.

`looks/scroll-header.ts` exports the types, constants, pure helpers and `scrollHeaderLook`; `ui/scroll-header.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root header | `View` with `role="header"`: `flexDirection: row`, `alignItems: center`, `width: 100%`, `flexShrink: 0`, `minHeight: 48` (`min-h-12`), 1pt bottom rule only, extra `style` merged last; `transitionProperty: "background-color, border-color, box-shadow"`, duration 220ms (`TONE_DURATIONS.surface`), `out` easing, honoured by reduced/instant motion |
| Position | `sticky` (default): `position: "sticky"`, `top: 0`, `zIndex: tone-z-header` (30); `sticky={false}`: `position: "relative"` |
| At rest | `backgroundColor: "transparent"`, `borderBottomColor: "transparent"`, no shadow |
| At rest, `borderedAtRest` | fill stays transparent; `borderBottomColor: tone-border-subtle` (`#09090b0e` light / `#ffffff0f` dark) |
| Scrolled, `blur` (default) | the chrome bar paper: `tone-bg` fill (`#ffffffff` light / `#0a0a0bff` dark), `tone-rail` bottom rule (`#09090b11` / `#ffffff14`), `finishes.glass.barShadow` (`0 1px 0 0 #09090b0a` light / `0 1px 0 0 #ffffff0f` dark) |
| Scrolled, `blur={false}` | `tone-bg` fill, `tone-border` 1pt bottom rule (`#e8e8ebff` / `#262629ff`), no shadow |
| Progressive feathered edge (`-edge`, while `progressiveBlur` and scrolled) | Absolute fill (`left / right / top / bottom 0`), `pointerEvents: "none"`, `userSelect: "none"`, hidden from accessibility. On backdrop platforms: two slice Views (`-edge-slice-0`, `-edge-slice-1`) — layer 0 `blur(2.5pt) saturate(135%)` masked `linear-gradient(to bottom, black 0%, black 45%, transparent 100%)`; layer 1 `blur(10pt) saturate(150%)` masked `linear-gradient(to bottom, black 0%, tone-ink@0.72 28%, transparent 74%)`. Without backdrops: no slices, root carries `progressiveBlurFallbackWash("top")` (`tone-bg` 82% → 42% at 52% → transparent) |

## Logic and behaviour

- **Constants**: `SCROLL_HEADER_MIN_HEIGHT = 48`, `SCROLL_HEADER_DEFAULT_THRESHOLD = 8` (module source; catalog props table lists 12), `SCROLL_HEADER_RULE_WIDTH = 1`, `SCROLL_HEADER_TRANSITION_PROPERTY = "background-color, border-color, box-shadow"`, `SCROLL_HEADER_EDGE_LAYERS` (two layers: `{ blurPx: 2.5, saturate: 135, solidPercent: 45, midAlpha: 1, midPercent: 45, fadePercent: 100 }` and `{ blurPx: 10, saturate: 150, solidPercent: 0, midAlpha: 0.72, midPercent: 28, fadePercent: 74 }`).
- **Threshold** (`resolveScrollHeaderThreshold`): finite non-negative numbers pass through, else 8. **Scrolled** (`isScrollHeaderScrolled(scrollY, threshold)`): `scrollY > threshold` (at exactly the threshold it is still at rest; non-finite → false).
- **Feather masks and filters** (`scrollHeaderEdgeMask(layer, alphaColor)`, `scrollHeaderEdgeFilter(layer)`): layer 0 produces a two-stop black → transparent mask; layer 1 fades through `tone-ink@0.72` at 28% to transparent at 74%; filters go through `toneBackdropFilter` (`blur(2.5pt) saturate(135%)`, `blur(10pt) saturate(150%)`).
- **Surface tokens** (`scrollSurfaceStyle(scrolled, blurred, borderedAtRest)`): the pure table above; `scrollHeaderLook().surface()` returns the same for the current reactive state.
- **Look** (`scrollHeaderLook(options)`): resolves `sticky`, `threshold`, `blur`, `progressiveBlur`, `borderedAtRest`, `scrollY`, `scrolled`, `edgeVisible` (`progressiveBlur && scrolled`), `edgeSliceCount` (2 on backdrop platforms while visible, else 0), `backdropSupported`, `rootStyle()`, `edgeStyle()`, `edgeSliceStyle(index)` (index clamped); extra `style` merges last.
- **Component**: `ToneScrollHeader` renders the root `View` (`role="header"`) with `look.rootStyle()`, then when `edgeVisible()` the `-edge` View (hidden from accessibility) containing the slice Views when `edgeSliceCount > 0`, then `children`. Everything is reactive to props (`scrollY`, `variant` booleans); no internal state or events.
- **Catalog metadata deviation**: Tone's catalog props table lists default `threshold` 12 while the `glass.tsx` module source defaults to 8; the module source value is implemented and documented.
- **Deviations**: NSH has no DOM window/scroll-target scroll events — `scrollY` is wired from the Scroll's `onScroll` (like `ToneToc`), so `scrollTarget` / `scrollTargetRef` / `scrollRef` are accepted for parity only; the header is a `View` with `role="header"` rather than `<header>`; the feather's backdrop layers are child Views (`-edge-slice-0/1`) rather than `.tone-edge-blur-top` `::before` / `::after` pseudo-elements, and the `-edge` root carries the wash gradient on backdrop-less platforms instead of gradient/color-mix background-image; no `data-scrolled` / `data-progressive-blur` / `data-tone-glass-edge` / `data-tone-surface="solid"` / `prefers-reduced-transparency` attribute handling; `class` / `className` / `testID` / `style` / `scrollY` / `scrollRef` are NSH additions.

## Accessibility

- The root is a `header` landmark (`role="header"`); its children's text is read in order (e.g. `Tone Studio`). It is not focusable and has no label of its own unless children carry text.
- The feathered edge root and slices are hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`) and take no pointer events.

## API — `ToneScrollHeader`

| Prop | Type | Notes |
|---|---|---|
| `scrollY` | `number = 0` | Reactive content scroll offset (wire from the scrolling `Scroll`'s `onScroll`); `scrollY > threshold` crystallizes the bar |
| `scrollTarget` | `unknown` | Accepted for parity; not used for detection |
| `scrollTargetRef` | `unknown` | Accepted for parity (alias of `scrollTarget`) |
| `scrollRef` | `ScrollRef \| null` | Accepted for parity: the content `Scroll` ref that emits `scrollY` (also usable for programmatic `scrollTo`) |
| `sticky` | `boolean = true` | Pin to the top of the scroll viewport (`sticky`, top 0, z 30); false keeps it in flow (`relative`) |
| `threshold` | `number = 8` | Points scrolled before crystallizing (module source default; catalog lists 12) |
| `blur` | `boolean = true` | Use the solid glass bar paper when scrolled; false uses plain `tone-bg` + `tone-border` |
| `progressiveBlur` | `boolean = false` | Mount the top-edge feather above the bar while scrolled (2 backdrop layers or wash fallback) |
| `borderedAtRest` | `boolean = false` | Keep a subtle `tone-border-subtle` bottom rule while at rest |
| `children` | `JSX.Element \| JSX.Element[] \| string` | Header content row |
| `class` / `className` | `string` | Extra classes appended after the look's |
| `testID` | `string` | Root test ID; the feather adds `-edge`, `-edge-slice-0`, `-edge-slice-1` |
| `style` | `ViewStyle` | Extra root style merged last |

### testID suffixes

- Root header: the bare `testID`.
- Feathered edge (only when `progressiveBlur` and scrolled): `-edge`; on backdrop platforms also `-edge-slice-0` and `-edge-slice-1`.

## Look exports and pure helpers

`packages/tone/src/looks/scroll-header.ts`:

- Types: `ScrollHeaderLookOptions`, `ScrollHeaderEdgeLayer`.
- Constants: `SCROLL_HEADER_MIN_HEIGHT`, `SCROLL_HEADER_DEFAULT_THRESHOLD`, `SCROLL_HEADER_RULE_WIDTH`, `SCROLL_HEADER_TRANSITION_PROPERTY`, `SCROLL_HEADER_EDGE_LAYERS`.
- Functions: `resolveScrollHeaderThreshold`, `isScrollHeaderScrolled`, `scrollHeaderEdgeMask`, `scrollHeaderEdgeFilter`, `scrollSurfaceStyle`, `scrollHeaderLook(options)` (reactive `sticky`, `threshold`, `blur`, `progressiveBlur`, `borderedAtRest`, `scrollY`, `scrolled`, `edgeVisible`, `edgeSliceCount`, `backdropSupported`, `surface()`, `rootStyle()`, `edgeStyle()`, `edgeSliceStyle(index)`).
- `packages/tone/src/ui/scroll-header.tsx` additionally exports `ToneScrollHeader`, `ToneScrollHeaderProps`, the `ScrollHeader` / `ScrollHeaderProps` aliases and a default export, and re-exports the constants, helpers and types above.
