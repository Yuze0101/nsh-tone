---
title: Glass Pill
description: "ToneGlassPill — Tone UI's floating glass capsule on NSH Views (`nsh/base` View + `signal`): a `ToneGlass` with `tier=\"floating\"`, pill corners and optional interactive glint/press feedback wrapping a horizontal row (8pt gap, 14×6pt padding) with an optional leading icon slot (14pt glyph), a single-line 15pt/500 ink label, and an optional trailing badge — strings and numbers become a `tone-accent-soft` pill chip with `tone-accent-ink` text at 12pt/500 `tone-text-xs`, 6×2pt padding and 9999 corners; other nodes render as given; `selected` adds a 1pt `tone-accent` ring around the surface; `media` / `clarity` / `tier` / `glintMode` pass through to the glass surface."
order: 145
group: core
---

# Glass Pill

`ToneGlassPill` is Tone's **floating glass capsule** (catalog "Glass Pill" 玻璃胶囊, export `ToneGlassPill`, registry item `glass`). Tone builds it as a `ToneGlass` with `tier="floating"` and `rounded="pill"`, `inline-flex items-center gap-2 px-3.5 py-1.5`: an optional leading `icon` slot, a label, and an optional trailing `badge` (a string or number renders as a shrink-wrapped pill on `tone-accent-soft` with `tone-accent-ink` text at `--tone-text-xs` / medium / 6×2pt padding and pill corners; any other node renders as given). The demo places three interactive capsules over an optical stage — `Optics Layer` with a `layers` icon, `Quick Search` with a `search` icon and a `ToneKbd` shortcut badge (custom node), and `Live Sync` with a `zap` icon in `tone-success-ink` and a string badge — with a 1pt `tone-accent` ring marking the selected capsule. On NSH, `looks/glass-pill.ts` composes `glassLook` with the pill row, icon slot, label, badge chip and ring helpers; `ui/glass-pill.tsx` renders a `View` (`nsh/base`) with `signal`-driven glint / press state (bucket B: View). No icons were added for this entry (subset stays 59; the demo uses `layers`, `search` and `zap`).

`looks/glass-pill.ts` exports the types, constants, pure helpers and `glassPillLook`; `ui/glass-pill.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root capsule | Floating glass surface (`popover` fill, 1pt `tone-border` / dark `tone-border-strong`, popover shadow, `rounded="pill"` 9999 continuous corners, 1pt border, clipped) with `flexDirection: row`, `alignItems: center`, `alignSelf: flex-start`, 8pt gap, 14×6pt padding; with a 23pt label line and 1pt borders the capsule is 37pt tall, with a 14pt icon unchanged and with a 12pt badge text 16pt tall |
| Selected ring | `selected` composes `0 0 0 1px tone-accent` after the glass shadow (`glassPillRingShadow(shadow, accent)`); light accent `#09090b`, dark `#fafafa` |
| Focus ring | `focusVisibleStyle`: Tone double-ring focus shadow (`focusRing()`) |
| Leading icon slot (`-icon`) | Row (centre both axes, `flexShrink: 0`, hidden from accessibility); 14pt glyphs as in the demo (`layers` / `search` ink, `zap` `tone-success-ink`) |
| Label (`-label`) | Single-line; string children render as `Text` at `uiFontSize` (15pt) / 500 / 23pt line height in `tone-ink`; custom nodes wrap in a shrinking row (`flexShrink: 1`) |
| Plain badge (`-badge`, `-badge-text`) | Strings and numbers: row chip (`flexShrink: 0`, `alignSelf: center`, 9999 corners, 6×2pt padding, `tone-accent-soft` fill: `#f4f4f5` light / `rgba(250,250,250,0.1)` dark) with `Text` at `text.xs` (12pt) / 500 / 12pt line height in `tone-accent-ink` (`#09090b` light / `#fafafa` dark) |
| Custom badge (`-badge`) | Any other node in a shrink-wrapped row slot (`flexShrink: 0`, centre), e.g. a flat `ToneKbd` shortcut |
| Interactive (`interactive`) | `ToneGlass` press feedback: hover glint 0.55 (hover / both modes), press glow 1 and 0.98 press scale (90ms in / 230ms out), idle glint layer `-glint` at opacity 0; reduced / instant motion disables both |
| Media pass-through | `media` + optional `clarity` renders the frosted media pill (`blur(16pt) saturate(145%)` regular; `clear` 12pt/135%, `frosted` 22pt/155%, `tinted` 26pt/140%) with the opaque popover fallback where no backdrop draws; `tier="bar"` swaps to the solid chrome bar paper while keeping pill corners |
| Extra style | `style` merges last on the root |

## Logic, helpers and behaviour

- **Constants** (`GLASS_PILL_PAD_X = 14`, `GLASS_PILL_PAD_Y = 6`, `GLASS_PILL_GAP = 8`, `GLASS_PILL_BADGE_PAD_X = 6`, `GLASS_PILL_BADGE_PAD_Y = 2`, `GLASS_PILL_BADGE_RADIUS = 9999`, `GLASS_PILL_BADGE_FONT_SIZE = 12`, `GLASS_PILL_BADGE_FONT_WEIGHT = 500`, `GLASS_PILL_RING_WIDTH = 1`).
- **Badge form** (`isGlassPillBadgeText`): true only for `typeof badge === "string" || typeof badge === "number"` (including `0` and `""`); `null` / `undefined` render nothing; other values (nodes, booleans, objects) are custom nodes.
- **Ring composition** (`glassPillRingShadow(shadow, accent)`): appends `, 0 0 0 1px accent` after an existing shadow string, or returns `0 0 0 1px accent` when there is none.
- **Look** (`glassPillLook(options)`): composes `glassLook({ tier: floating default, media, rounded: pill, interactive, glintMode, clarity })`, exposes `glass`, `rootStyle(pressed)` (adds row / centre / start-align / 8pt gap / 14×6pt padding and the selected ring), `focusVisibleStyle()`, `iconSlotStyle()`, `labelStyle()`, `badgeStyle()`, `badgeTextStyle()`, `badgeSlotStyle()`, `accent`, `ink`, `dark`.
- **Component**: `ToneGlassPill` tracks hover / press / glint point / size signals like `ToneGlass`; `onMouseEnter` / `onMouseMove` with `pointerType === "mouse"` raise the hover glint (modes permitting), `onMouseLeave` clears both, `onPressDown` / `onPressUp` drive the press glow and scale, Enter / Space on focus centre the press (repeat ignored), `onBlur` clears. `onPress` or `as="button"` makes the root a focusable `button`; without either it is a plain `View` whose label and badge text are read in order. An explicit `accessibilityLabel` names the button instead.
- **Deviations**: the pill renders a `View` root with a real gradient glint layer `View` (`-glint`) instead of `::after` + `--tone-glint-*` custom properties; keyboard focus uses `focusVisibleStyle` + `focusRing()`; hover tracking is mouse-pointer only (no `(hover: hover)` media query); the `selected` ring is a box-shadow layer rather than a Tailwind `ring-1` utility wrapper; `class` / `className` / `testID` / `style` / `onPress` / `accessibilityLabel` / `as` / `selected` are NSH additions; `tier` / `media` / `clarity` / `glintMode` pass through to the glass surface (Tone's `ToneGlassPill` accepts only `interactive`, `icon`, `badge` and passes the rest to `ToneGlass`); `data-tone-*` attributes and HTML attribute passthrough do not apply.

## Accessibility

- Pressable capsules (`onPress` or `as="button"`) are focusable `button`s whose name is `accessibilityLabel` when given, otherwise the label plus badge text (e.g. `Live Sync New`); non-pressable capsules are plain views with their text read in order (the icon slot is hidden from accessibility, so glyphs are never announced).
- The glint layer is hidden from accessibility and takes no pointer events.
- Keyboard Enter / Space on a focused interactive capsule triggers the centred press feedback and the press callback.

## API — `ToneGlassPill`

| Prop | Type | Notes |
|---|---|---|
| `interactive` | `boolean = false` | Enable press glint and 0.98 press scale (full motion only) |
| `icon` | `JSX.Element \| JSX.Element[]` | Leading icon slot (14pt glyph or status dot in the demo) |
| `badge` | `string \| number \| JSX.Element \| JSX.Element[]` | Trailing badge: strings/numbers become the accent-soft pill chip; other nodes render as given |
| `children` | `string \| JSX.Element \| JSX.Element[]` | Label content |
| `selected` | `boolean = false` | Adds a 1pt `tone-accent` ring around the capsule |
| `tier` | `"floating" \| "bar" = "floating"` | Overlay tier passed to the glass surface |
| `media` | `boolean = false` | Media frosted glass over photography |
| `clarity` | `"clear" \| "frosted" \| "tinted"` | Clarity preset for media glass |
| `glintMode` | `"press" \| "hover" \| "both" = "press"` | Glint trigger mode |
| `as` | `ToneGlassAs = "div"` | `button` makes the root a focusable button |
| `onPress` | `() => void` | Press callback |
| `accessibilityLabel` | `string \| null` | Accessible name |
| `class` / `className` | `string` | Extra classes appended after the look's |
| `testID` | `string` | Root test ID; `-glint`, `-icon`, `-label`, `-badge`, `-badge-text` suffixes |
| `style` | `ViewStyle` | Extra root style merged last |

### testID suffixes

- Root capsule: the bare `testID`.
- Glint layer (only when `interactive`): `-glint`.
- Leading icon slot (when `icon` is set): `-icon`.
- Label: `-label` (string children render a `Text`; node children a wrapping `View`).
- Badge (when `badge` is set): `-badge`; plain string/number badges add `-badge-text` on the chip's `Text`.

## Look exports and pure helpers

`packages/tone/src/looks/glass-pill.ts`:

- Types: `GlassPillLookOptions`.
- Constants: `GLASS_PILL_PAD_X`, `GLASS_PILL_PAD_Y`, `GLASS_PILL_GAP`, `GLASS_PILL_BADGE_PAD_X`, `GLASS_PILL_BADGE_PAD_Y`, `GLASS_PILL_BADGE_RADIUS`, `GLASS_PILL_BADGE_FONT_SIZE`, `GLASS_PILL_BADGE_FONT_WEIGHT`, `GLASS_PILL_RING_WIDTH`.
- Functions: `isGlassPillBadgeText`, `glassPillRingShadow`, `glassPillLook(options)`.
- `packages/tone/src/ui/glass-pill.tsx` additionally exports `ToneGlassPill`, `ToneGlassPillProps`, the `GlassPill` / `GlassPillProps` aliases, `ToneGlassClarity` and a default export, and re-exports the constants, helpers and types above.
