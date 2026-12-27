---
title: Overlay Glass
description: "ToneGlass — Tone UI's solid-first overlay glass surface on NSH Views (`nsh/base` View + `signal`): `bar` solid chrome paper (`tone-bg`, 1pt `tone-rail`, `barShadow`), `floating` solid popover paper (`popover`, 1pt `tone-border` / dark `tone-border-strong`, `shadowPopover`), opt-in `media` frosted glass (`tone-glass-media-bg` / `tone-glass-media-border` / media shadow, `backdrop-filter: blur(16pt) saturate(145%)`, `clear` / `frosted` / `tinted` clarity presets, opaque popover fallback where no backdrop draws), the none / md / lg / xl / pill continuous corner ladder, and the interactive neutral cursor glint (`tone-glass-glint` 170pt radial at the pointer, hover opacity 0.55; `tone-glass-press-glow` 180pt press burst opacity 1; 50% / 50% for keyboard Enter / Space) with a 0.98 press scale (90ms press-in, 230ms press-release), reduced and instant motion disabling both."
order: 144
group: core
---

# Overlay Glass

`ToneGlass` is Tone's **solid-first overlay glass primitive** (catalog "Overlay Glass" 浮层玻璃, export `ToneGlass`, source module `glass`). Tone's design constitution treats glass as *paper first*: a `bar` is crisp solid chrome (`tone-bg` + 1pt `tone-rail` edge + bar hairline shadow) with zero fake frost, a `floating` surface is solid popover paper (`popover` + 1pt `tone-border`, dark `tone-border-strong`, popover shadow), and only an opt-in `media` surface placed directly over photography, maps or video frosts what is behind it (`backdrop-filter` with calibrated tints and a solid fallback). On NSH, `looks/glass.ts` holds the tiers, clarity optics table, media blur stops, radius ladder, glint math and style helpers; `ui/glass.tsx` renders a `View` (`nsh/base`) with `signal`-driven glint / press state (bucket B: View).

`looks/glass.ts` exports the types, constants, pure helpers and `glassLook`; `ui/glass.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels). No new icons are needed for this entry (the demo uses the existing `layers` glyph; subset stays 59).

## Layout and token geometry

| Part | Value |
|---|---|
| Root surface | `View` with `position: relative`, 1pt border (`borderWidth: 1`), `overflow: hidden`, continuous corners from the radius preset, extra `style` merged last |
| `tier="bar"` | `tone-bg` fill, `tone-rail` 1pt edge (`#09090b11` light / `#ffffff14` dark), `finishes.glass.barShadow` (`0 1px 0 0 #09090b0a` light / `0 1px 0 0 #ffffff0f` dark) |
| `tier="floating"` (default) | `popover` fill (`#ffffffff` light / `#1d1d20ff` dark), `tone-border` edge (`#e8e8ebff` light) or `tone-border-strong` (`#3f3f44ff` dark), `finishes.elevation.shadowPopover` (`0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c` light; `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057` dark) |
| `media` (supported) | `toneGlassStyle("media", { clarity })`: `tone-glass-media-bg` fill (`rgba(255,255,255,0.66)` light / `rgba(18,18,20,0.64)` dark), `tone-glass-media-border` edge (`rgba(9,9,11,0.14)` light / `rgba(255,255,255,0.22)` dark), media shadow, `backdropFilter: blur(16pt) saturate(145%)` (regular) |
| `media` clarity presets | `clear`: `rgba(255,255,255,0.42)` fill + `blur(12pt) saturate(135%)`; `frosted`: `rgba(255,255,255,0.70)` fill + `blur(22pt) saturate(155%)`; `tinted`: `rgba(255,255,255,0.72)` fill + `blur(26pt) saturate(140%)` |
| `media` fallback | Where no backdrop draws (`glassBackdropSupported()` false: Linux, terminals, GPUI): opaque `popover` fill, `tone-border` edge, popover shadow, no `backdropFilter` (Tone's `@supports (backdrop-filter)` fallback) |
| Radius ladder | `none` 0, `md` `radii.md` (10), `lg` `radii.lg` (16), `xl` `radii.xl` (22, default), `pill` 9999; `borderCurve: "continuous"` when radius > 0 |
| Interactive press | `scale: 0.98` while held (full motion only); `transitionProperty: "transform, background-color, border-color, box-shadow"`, duration 90ms (with instant motion) (`TONE_DURATIONS.pressIn`) with `TONE_EASINGS.out`; release returns to 1 over 230ms (`TONE_DURATIONS.pressOut`) with the press-release fallback curve `(0.22, 1.04, 0.36, 1)`; instant motion uses 0ms |
| Glint layer | Only when `interactive`: absolute fill View (`pointerEvents: "none"`, hidden from accessibility) with `backgroundImage: radial-gradient(circle at X% Y%, glow 0%, transparent F%)`, `opacity` 0 / 0.55 / 1, `transitionProperty: "opacity"`, `transitionDuration: 220ms` (`TONE_DURATIONS.surface`, 0ms when instant motion), `TONE_EASINGS.out` |
| Glint colours | Hover: `tone-glass-glint` (`rgba(255,255,255,0.56)` light / `rgba(255,255,255,0.12)` dark), radius token 170pt, fade 68%; press: `tone-glass-press-glow` (`rgba(255,255,255,0.72)` light / `rgba(255,255,255,0.16)` dark), radius token 180pt, fade 64%; keyboard press centres at 50% / 50% |

## Logic, copy and behaviour

- **Tier resolution** (`resolveGlassTier`): only `"bar"` selects the bar paper; anything else (including `undefined`) is `"floating"`. `media` overrides the tier to the frosted media surface.
- **Clarity optics** (`resolveToneGlassOptics`, `TONE_GLASS_CLARITY_STOPS`): ports Tone's `resolveToneGlassOptics(frostInput)`. `frost` clamps 0–100 (non-finite → 0); `t = frost / 100`; `clarity` = clear (< 22), regular (< 52), frosted (< 80), tinted (else); `blurPx = round(4 + t·24)`; `tintPercent = round(14 + t·72)`; `saturate = 1.65 + sin(t·π)·0.45` (2 decimals); `darkTintPercent = round(12 + t·68)`; `rimOpacity = 0.92 − t·0.36`; `barBlurPx = blurPx + 4`; `barTintPercent = min(94, tintPercent + 12)`; `sheenPercent = round(36 − t·22)`. The stop table is clear 10 (blur 6, saturate 1.92), regular 35 (blur 12, saturate 2.14), frosted 68 (blur 20, saturate 1.95), tinted 92 (blur 26, saturate 1.72 → 1.76 at 2 dp).
- **Media optics** (`resolveGlassMediaOptics`, `GLASS_MEDIA_STOPS`, `GLASS_MEDIA_STOP_BLUR`): without `clarity` the surface is regular `blur(16pt) saturate(145%)`; explicit clarity maps to the `GLASS_MEDIA_STOPS` table above. Tone's demo stop table `GLASS_MEDIA_STOP_BLUR` is exported for parity: `{ clear: 8, regular: 16, frosted: 22, solid: 0 }`.
- **Backdrop support** (`glassBackdropSupported`): false on Linux, terminals and GPUI; true elsewhere. When false, media glass renders the opaque popover fallback and `glassLook` exposes `backdropSupported` / `mediaBackdropFilter` for inspection and tests.
- **Radius** (`resolveGlassRadius`): maps the preset onto the live radius axis (`none` 0, `md` / `lg` / `xl`, `pill` 9999).
- **Glint modes** (`glassGlintAllowsHover`, `glassGlintAllowsPress`): `press` (default) — press only; `hover` — hover while not pressed; `both` — hover glint (0.55) and press glow (1). `interactive` and reduced/instant motion gate everything (`look.motionActive`).
- **Glint point** (`resolveGlassGlintPoint`): pointer coordinates as a percentage of the measured view size, clamped 0–100 and rounded to 0.1; a missing point, zero-size view or non-finite size resolves to 50% / 50%. The view size is tracked through `onLayout` (`e.bounds.size`).
- **Glint background** (`glassGlintBackground`): `radial-gradient(circle at ${x}% ${y}%, color 0%, transparent ${fade}%)`, colour `tone-glass-glint` (hover) or `tone-glass-press-glow` (press); NSH's gradient parser takes the circle-at-position form.
- **Pointer / keyboard handling** (`ui/glass.tsx`): `onMouseEnter` / `onMouseMove` with `pointerType === "mouse"` update the point and raise hover to 0.55 (hover or both modes, not while pressed); `onMouseLeave` clears hover and press; `onPressDown` sets the point and presses the surface (0.98 scale + press glow), `onPressUp` releases; `onKeyDown` on Enter / Space sets the centre and presses (not on `repeat`), `onKeyUp` releases, `onBlur` clears both. A supplied `onPress` fires after the press; `as="button"` or any `onPress` makes the root focusable and gives it the `button` role.
- **Host role** (`resolveGlassRole`): `header` → `header`, `nav` → `navigation`, `section` / `article` / `aside` / `footer` → `region`, `button` → `button`; `div` (default) has no role unless pressable (then `button`).
- **Deviations**: NSH has no HTML host elements, so `as` maps to a `View` with the matching accessibility role rather than an `<header>` / `<nav>` element; the glint is a real gradient layer `View` (`-glint` suffix) inside the clipped root instead of a `::after` pseudo-element driven by `--tone-glint-x` / `--tone-glint-y` / `--tone-glint-o` CSS variables, and it is updated through NSH pointer / key handlers instead of DOM pointer events and `requestAnimationFrame`; hover tracking applies to mouse pointers only (there is no `(hover: hover) and (pointer: fine)` media query; touch and pen pointers do not raise the glint); the press scale uses NSH `transitionProperty` / `transitionDuration` + `scale` rather than Tone's CSS transition; `clarity` is an explicit prop instead of an ancestor `data-tone-glass-clarity` attribute; `data-tone-glass-*` / `data-tone-surface="solid"` attributes, element / class selectors (demo `.tone-glass-media-border`) and the `ToneGlassSurfaceProvider` / `ToneGlassTierContext` / `ToneGlassSwap` context are not built (pass tier / media / clarity directly; the provider lives in a later `glass-surface` round); `prefers-reduced-transparency` / `prefers-contrast: more` are not probed (the platform fallback covers platforms without backdrops); `ToneGlassPill`, `ToneProgressiveBlur`, `ToneGlassReveal`, `ToneSpatialStage` / `ToneSpatialPin` and `ToneSlideToConfirm` from Tone's glass module are separate registry entries; `class` / `className` / `testID` / `style` / `onPress` / `accessibilityLabel` are NSH additions.

## Accessibility

- The root is a plain `View`; `as="header"` announces a `header`, `as="nav"` a `navigation`, `as="section"` / `"article"` / `"aside"` / `"footer"` a `region`, and a pressable root (`onPress` or `as="button"`) is a focusable `button` with `accessibilityLabel` as its name (interactive text is then read from the label; a label is recommended for glass pills).
- Non-interactive glass exposes no role and lets its children's text be read in order.
- The glint layer is hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`) and takes no pointer events, so it never intercepts presses.
- Press feedback is visual only; keyboard Enter / Space on a focused interactive or button glass triggers the same press glow (centre) and, when `onPress` is provided, the press callback.

## API — `ToneGlass`

| Prop | Type | Notes |
|---|---|---|
| `tier` | `"floating" \| "bar" = "floating"` | Overlay tier: solid popover paper or solid chrome bar paper |
| `media` | `boolean = false` | Opt-in frosted media glass over photos / maps / video (falls back to opaque popover where no backdrop draws) |
| `rounded` | `"none" \| "md" \| "lg" \| "xl" \| "pill" = "xl"` | Continuous corner preset |
| `interactive` | `boolean = false` | Enable the cursor glint and 0.98 press scale (full motion only) |
| `glintMode` | `"press" \| "hover" \| "both" = "press"` | Which pointer actions trigger the glint |
| `clarity` | `"clear" \| "frosted" \| "tinted"` | Clarity preset for media glass; omitted = regular 16pt / 145% |
| `as` | `"div" \| "section" \| "aside" \| "header" \| "nav" \| "footer" \| "article" \| "button" = "div"` | Semantic host mapping to accessibility role |
| `onPress` | `() => void` | Press callback; makes the root a focusable button |
| `accessibilityLabel` | `string \| null` | Accessible name for the surface (recommended when pressable) |
| `children` | `JSX.Element \| JSX.Element[]` | Content laid out inside the clipped surface |
| `class` / `className` | `string` | Extra classes appended after the look's |
| `testID` | `string` | Root test ID; `-glint` is the glint layer when interactive |
| `style` | `ViewStyle` | Extra root style merged last |

### testID suffixes

- Root surface: the bare `testID`.
- Glint layer (only when `interactive`): `-glint`.

## Look exports and pure helpers

`packages/tone/src/looks/glass.ts`:

- Types: `ToneGlassTier`, `ToneGlassRadius`, `ToneGlassGlintMode`, `ToneGlassAs`, `ToneGlassOptics`, `GlassGlintState`, `GlassLookOptions`, `GlassSurfaceState`, `GlassMediaStop`.
- Constants: `GLASS_TIERS`, `GLASS_RADII`, `GLASS_GLINT_MODES`, `GLASS_PRESS_SCALE = 0.98`, `GLASS_GLINT_HOVER_OPACITY = 0.55`, `GLASS_GLINT_PRESS_OPACITY = 1`, `GLASS_GLINT_HOVER_RADIUS = 170`, `GLASS_GLINT_PRESS_RADIUS = 180`, `GLASS_GLINT_HOVER_FADE = 68`, `GLASS_GLINT_PRESS_FADE = 64`, `GLASS_GLINT_CENTER = 50`, `GLASS_BACKDROP_PROBE_BLUR = 1`, `GLASS_MEDIA_BLUR_PX = 16`, `GLASS_MEDIA_SATURATE = "145%"`, `GLASS_MEDIA_STOP_BLUR`, `GLASS_MEDIA_STOPS`, `TONE_GLASS_CLARITY_STOPS`.
- Pure functions: `resolveToneGlassOptics`, `resolveGlassTier`, `resolveGlassRadius`, `glassGlintAllowsHover`, `glassGlintAllowsPress`, `resolveGlassGlintPoint`, `glassBackdropSupported`, `resolveGlassMediaOptics`, `resolveGlassRole`, `glassGlintBackground`, `resolveGlassSurfaceStyle`, `glassLook(options)` (reactive `tier`, `media`, `rounded`, `interactive`, `glintMode`, `motionActive`, `backdropSupported`, `rootStyle(pressed)`, `glintStyle(glint)`, `ink`, `mediaBackdropFilter`).
- `packages/tone/src/ui/glass.tsx` additionally exports `ToneGlass`, `ToneGlassProps`, the `Glass` / `GlassProps` aliases, `GlassClarity` and a default export, and re-exports the constants, helpers and types above.
