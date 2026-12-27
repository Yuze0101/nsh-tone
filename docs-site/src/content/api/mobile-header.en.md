---
title: Mobile Header
description: "ToneMobileHeader — Tone UI's mobile navigation header on NSH Views (`View` + `nsh/base` Button): a top bar (`role=\"header\"`) on bar paper (`tone-bg` fill, bar hairline shadow, optional 1pt `tone-rail` bottom rule), minimum height 52pt (`tone-mobile-header-h`), full width, row centred with an 8pt gap and safe-area side padding `max(12, safe left/right)`, sticky to the top at `zIndex: tone-z-header` (30) by default (relative when `sticky={false}`), optional `safeTop` padding; a `-edge` top feather layer behind the content with a `tone-bg` wash (82% → 42% at 52% → transparent) plus four stepped backdrop slices (0.5 / 1.5 / 4+135% / 8+150%) on backdrop platforms; a `chevron-left` back button (44×44pt, `radii.md` 10pt corners, 4pt horizontal padding, 18pt ink glyph mirrored in RTL, hover fill `tone-hover`, label Back / 返回) when `onBack` is given and `left` is omitted; a title block (15pt/600 ink with −0.015em tracking, 13pt muted subtitle, single line) centred when a leading slot exists (or `align=\"center\"`) and start-aligned otherwise, becoming a 44pt-min press button when `onTitleClick` is supplied; centre alignment pads both sides to a 44pt-min slot."
order: 153
group: core
---

# Mobile Header

`ToneMobileHeader` is Tone's **mobile navigation header** (catalog "Mobile Header" 移动端导航栏, export `ToneMobileHeader`, registry item `mobile`, source module `mobile.tsx`). Tone renders a `<header>` with `tone-glass-bar`, sticky top 0 at `z-index: var(--tone-z-header)`, a `ToneEdgeBlurLayer` (four stepped backdrop slices above a `tone-bg` gradient wash, `z-index: -1`), a left back `<button>` with `ChevronLeft`, a centred or start-aligned title block (clickable when `onTitleClick` is provided) and a trailing slot. On NSH, `looks/mobile-header.ts` holds the alignment / back-label / side-padding / copy helpers, the size constants and `mobileHeaderLook` (bar style, edge feather layer and slice styles, slots, title / subtitle text, title button, back button, focus halo); `ui/mobile-header.tsx` composes `View`, `Button` (`nsh/base`), `ToneIcon` and `signal` (bucket A: View). No new icons are needed (`chevron-left` is already in the subset; it stays 63).

`looks/mobile-header.ts` exports the types, constants, helpers and `mobileHeaderLook`; `ui/mobile-header.tsx` renders the component and re-exports them. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Bar root (`testID`) | `role="header"`; isolating `zIndex: tone-z-header` (30); row centred, `width: 100%`; minimum height `tone-mobile-header-h` (52pt); `gap: 8`; `paddingLeft/Right: max(12, safe left/right)`; `safeTop` adds `paddingTop: safe top`; `tone-bg` fill (`#ffffffff` light / `#0a0a0b` dark); `finishes.glass.barShadow` (`0 1px 0 0 #09090b0a` light / `0 1px 0 0 #ffffff0f` dark); `bordered` (default true) adds a 1pt `tone-rail` bottom rule (`#09090b11` light / `#ffffff14` dark); `sticky` (default true) → `position: sticky, top: 0`, else `relative`; extra `style` merged last |
| Edge feather (`-edge`) | Absolute fill inside the bar (top 0 / bottom 0, `zIndex: 0`, above the bar paper and below the content), `pointerEvents: "none"`, `overflow: hidden`, hidden from accessibility. On backdrop platforms: no wash, four `-edge-slice-N` children, each an absolute fill with `backdropFilter: progressiveBlurSliceFilter(slice)` and `maskImage: progressiveBlurSliceMask("top", slice)`. On backdrop-less platforms (Linux, terminals, GPUI): a `tone-bg` wash `linear-gradient` (`82%` → `42%` at `52%` → transparent) and no slices |
| Left slot (`-left`) | Back button wrapper, or custom `left` node: row, start aligned, `flexShrink: 0`, `minWidth: 44` in centre alignment (shrink-wrapped in left alignment) |
| Back button (`-back`) | When `left` is omitted and `onBack` is given: `Button`, 44pt tall, `minWidth: 44`, `radii.md` (10pt) corners, `paddingHorizontal: 4`, `gap: 2`, `tone-ink` glyph, `background-color` transition 110ms `out`; hover → `tone-hover` fill (`#09090b0a` light, 6.5% ink in dark); label = `backLabel` ?? Back / 返回; icon `-back-icon` 18pt `chevron-left` (`strokeWidth 1.5` absolute, mirrored `scaleX(-1)` in RTL) |
| Title block (`-title-block`) | Growing middle column (`flexGrow: 1`, `flexShrink: 1`, `minWidth: 0`), `alignItems: center` in centre alignment / `flex-start` in left alignment |
| Title (`-title`) | 15pt/600 `tone-ink`, line height 20pt, tracking `−0.015em` (−0.225pt at 15pt), single line; string → `Text`, node → `View` wrapper. `textAlign: center` in centre alignment |
| Subtitle (`-subtitle`) | 13pt/400 `tone-text-muted`, line height 18pt, single line; string → `Text`, node → `View` wrapper |
| Title button (`-title-button`) | When `onTitleClick` is given: `Button` around the title block, `minHeight: 44`, `maxWidth: 100%`, column centred, `radii.md` corners, `paddingHorizontal: 6`, `paddingVertical: 2`, hover → `tone-hover` fill, `background-color` transition 110ms; aligned with the title block (centre or start); named by a string title |
| Right slot (`-right`) | Trailing row, `justifyContent: flex-end`, `gap: 4`, `flexShrink: 0`, `minWidth: 44` in centre alignment; when there is no `right` node in centre alignment an empty `-right-spacer` holds the 44pt, and with no leading slot in centre alignment a `-left-spacer` does the same |
| Focus | `focusVisibleStyle` double focus ring on the back and title buttons |

## Logic and behaviour

- **Constants**: `MOBILE_HEADER_DEFAULT_HEIGHT = 52`, `MOBILE_HEADER_GAP = 8`, `MOBILE_HEADER_SIDE_PAD = 12`, `MOBILE_HEADER_ICON_BUTTON = 44`, `MOBILE_HEADER_ICON_MIN_WIDTH = 44`, `MOBILE_HEADER_BACK_ICON = 18`, `MOBILE_HEADER_BACK_PAD_X = 4`, `MOBILE_HEADER_BACK_GAP = 2`, `MOBILE_HEADER_TITLE_GAP = 0`, `MOBILE_HEADER_RIGHT_GAP = 4`, `MOBILE_HEADER_TITLE_PAD_X = 6`, `MOBILE_HEADER_TITLE_PAD_Y = 2`, `MOBILE_HEADER_BORDER_WIDTH = 1`, `MOBILE_HEADER_HEADING_TRACKING = -0.015`, `MOBILE_HEADER_SLOTS_MIN = 44`.
- **Helpers**: `resolveMobileHeaderAlign(align, hasLeft)` (explicit wins; default `"center"` when a leading slot exists, else `"left"`), `resolveMobileHeaderBackLabel(backLabel, locale)` (non-empty `backLabel` → 返回 for `zh*` / Back otherwise), `mobileHeaderSidePadding(inset)` = `max(12, inset)` (non-finite → 12).
- **Look** (`mobileHeaderLook(options)`): reactive `hasLeft`, `align`, `sticky`, `bordered`, `safeTop`, `rtl` (RTL locales), `minHeight` (`toneNum("tone-mobile-header-h")`), `backLabel`, `rootStyle`, `edgeLayerStyle`, `edgeSliceStyle(index)`, `edgeSliceCount` (4 on backdrop platforms via `glassBackdropSupported()`, else 0), `leftSlotStyle`, `titleBlockStyle`, `titleStyle`, `subtitleStyle`, `titleButtonStyle(hovered)`, `backButtonStyle(hovered)`, `backIconTint`, `rightSlotStyle`, `focusVisibleStyle`.
- **NSH deviations**: the bar is a `View` with `role="header"` (NSH has no `<header>` element) and no `data-tone-surface` / `data-tone-glass-*` attributes; the edge feather is a real child layer (`-edge` with four `-edge-slice-N` children bound to `backdropFilter` / `maskImage` where NSH supports them) instead of `.tone-edge-blur-top` spans at `z-index: -1`; the back control and title button are `nsh/base` `Button`s with `onMouseEnter` / `onMouseLeave`-driven hover fills instead of CSS `:hover`; `persistViewTransition` is accepted as a parity prop and ignored (NSH has no CSS view-transition names); `safeTop` uses the platform safe-area inset (`safeArea().top`); tone-glass surface nesting (`insideGlass`) has no counterpart here — the bar is always the solid bar paper; `class` / `className` / `testID` / `style` are NSH additions.

## Accessibility

- The bar is a `header`; the back button is a labelled `button` (`backLabel` → 返回 / Back), the title button is a `button` named by a string title, and custom `left` / `right` controls keep their own roles.
- The edge feather layer and its slices are hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`) and take no pointer events; the back icon wrapper holds the glyph only.
- The back and title buttons carry the focus ring; both are at least 44pt tall.

## API — `ToneMobileHeader`

| Prop | Type | Notes |
|---|---|---|
| `title` | `string \| JSX.Element \| JSX.Element[]` | Header title |
| `subtitle` | `string \| JSX.Element \| JSX.Element[]` | Optional subtitle under the title |
| `left` | `JSX.Element \| JSX.Element[]` | Leading slot; takes precedence over `onBack` |
| `right` | `JSX.Element \| JSX.Element[]` | Trailing action slot |
| `onBack` | `() => void` | Renders the back button when `left` is omitted |
| `onTitleClick` | `() => void` | Makes the title block a pressable button |
| `backLabel` | `string` | Reader name of the back button (default 返回 / Back) |
| `align` | `"center" \| "left"` | Default: `center` with a leading slot (left/back), else `left` |
| `sticky` | `boolean = true` | Sticky top 0 at `z-index: tone-z-header`; `false` → relative |
| `bordered` | `boolean = true` | Draw the 1pt `tone-rail` bottom rule |
| `safeTop` | `boolean = false` | Add the top safe-area inset as padding |
| `persistViewTransition` | `boolean = false` | Parity prop; ignored on NSH |
| `locale` | `string` | Locale for the default back label (`zh*` → 返回) and RTL mirroring |
| `class` / `className` | `string` | Extra classes appended to the bar |
| `testID` | `string` | Root test ID on the bar; suffixes below |
| `style` | `ViewStyle` | Extra root style merged last |

### testID suffixes

- Bar: the bare `testID`; edge feather: `-edge`; slice (backdrop platforms): `-edge-slice-0` … `-edge-slice-3`; left slot: `-left`; back button: `-back` (icon: `-back-icon`); title block: `-title-block`; title: `-title` (inside the title button when `onTitleClick` is set); title button: `-title-button`; subtitle: `-subtitle`; right slot: `-right`; centre-alignment spacers: `-left-spacer`, `-right-spacer`.

## Look exports and pure helpers

`packages/tone/src/looks/mobile-header.ts`:

- Types: `ToneMobileHeaderAlign`, `MobileHeaderLookOptions`.
- Constants: `MOBILE_HEADER_*` (see above).
- Functions: `resolveMobileHeaderAlign`, `resolveMobileHeaderBackLabel`, `mobileHeaderSidePadding`, `mobileHeaderLook(options)`.
- `packages/tone/src/ui/mobile-header.tsx` additionally exports `ToneMobileHeader`, `ToneMobileHeaderProps`, the `MobileHeader` / `MobileHeaderProps` aliases and a default export, and re-exports the constants, helpers and types above.
