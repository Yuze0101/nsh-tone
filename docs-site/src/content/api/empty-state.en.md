---
title: Empty State
description: "ToneEmptyState — Tone UI's lightweight borderless empty well on NSH `View`, `Text`, `Canvas` and `ToneIcon` (catalog \"Empty State\" 空状态, registry item `feedback`): a centred column on `tone-bg-subtle` with `radii.lg` 16pt continuous corners and no border (24/40pt padding, 16/24pt compact), a 40×40 icon box (1pt `tone-border`, `surface` fill, `radii.md` 10pt, `shadowXs`, 18pt secondary glyph) or one of eight 96×64 Canvas architectural illustrations (empty, search, error, inbox, offline, forbidden, not-found, rate-limited) drawn from theme tokens, a 15pt/600 tracked ink title, an optional 14pt muted description (max 384pt, centred), and a centred wrapping action row (16pt above, 8pt gap) with a primary and secondary action; `role` status / alert / region / none, `compact`, controlled by the caller's own action buttons."
order: 167
group: core
---

# Empty State

`ToneEmptyState` is Tone's **lightweight borderless empty well** (catalog "Empty State" 空状态, registry item `feedback`, Tone `primitives.tsx`): the `.tone-empty-well` card for a list, panel or card with nothing to show — an illustration or icon, a short title, a description and up to two actions. `looks/empty-state.ts` holds the constants, the eight illustration variants, the Canvas/Path2D drawing routine and `emptyStateLook`; `ui/empty-state.tsx` renders `View`, `Text`, `Canvas` and `ToneIcon`. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root well (`testID`) | `View` (`width: "100%"`, centred column, `paddingHorizontal` 24 / `paddingVertical` 40; `compact` 16 / 24), `radii.lg` 16pt continuous corners, no border (`borderWidth: 0`), `tone-bg-subtle` fill (light `#fafafaff`, dark `#121213ff`); `role` from prop (default `"status"`, `"none"` omits it); extra `style` merged last |
| Illustration (`-illustration-wrap`, `-illustration`) | When no `icon`: a 96×64 `Canvas` (`EMPTY_STATE_ILLUSTRATION_WIDTH/HEIGHT`) drawn with `Path2D` from the live token palette (`surface`, `border`, `borderStrong`, `muted`, `accent`, `accentSoft`, `success` / `successSoft` / `successInk`, …) for the `illustration` variant; 12pt below the top (`EMPTY_STATE_TOP_GAP`). Unknown variants fall back to `"empty"` |
| Icon box (`-icon`) | When `icon` is a bundled Lucide name (or custom element): 40×40 (`EMPTY_STATE_ICON_BOX_SIZE`), `radii.md` 10pt continuous corners, 1pt `tone-border` (light `#e8e8ebff`, dark `#262629ff`), `tone-bg-surface` fill (light `#ffffffff`, dark `#171719ff`), `boxShadow` `tone-shadow-xs`, 18pt `tone-ink-secondary` glyph, 12pt below |
| Title (`-title`) | 15pt (`EMPTY_STATE_TITLE_SIZE`) / 600, `tone-ink` (light `#09090bff`, dark `#fafafaff`), tracked −0.225pt, centred; `headingAs` accepted for Tone parity (NSH renders `Text`) |
| Description (`-description`) | 14pt / 400 `tone-ink-muted` (light `#505056ff`, dark `#b4b4baff`), `lineHeight` ≈ 22.68 (caption × leading body), `maxWidth: 384`, centred, 6pt below the title |
| Actions (`-actions`) | When `action` / `secondaryAction` given: centred wrapping row 16pt below the content, 8pt gap, primary first; the caller supplies `ToneButton`s or any JSX |

## Logic and behaviour

- **Constants**: `EMPTY_STATE_ILLUSTRATION_WIDTH = 96`, `EMPTY_STATE_ILLUSTRATION_HEIGHT = 64`, `EMPTY_STATE_ICON_BOX_SIZE = 40`, `EMPTY_STATE_ICON_SIZE = 18`, `EMPTY_STATE_PADDING_X = 24`, `EMPTY_STATE_PADDING_Y = 40`, `EMPTY_STATE_COMPACT_PADDING_X = 16`, `EMPTY_STATE_COMPACT_PADDING_Y = 24`, `EMPTY_STATE_TITLE_SIZE = 15`, `EMPTY_STATE_DESCRIPTION_SIZE = 14`, `EMPTY_STATE_TOP_GAP = 12`, `EMPTY_STATE_DESCRIPTION_MARGIN = 6`, `EMPTY_STATE_DESCRIPTION_MAX_WIDTH = 384`, `EMPTY_STATE_ACTIONS_MARGIN = 16`, `EMPTY_STATE_ACTIONS_GAP = 8`.
- **Illustration variants**: `EMPTY_STATE_VARIANTS = ["empty", "search", "error", "inbox", "offline", "forbidden", "not-found", "rate-limited"]`; `resolveEmptyStateIllustration(variant)` returns the variant when known, else `"empty"`.
- **Drawing**: `emptyStateIllustrationPalette()` reads the theme tokens at draw time; `drawEmptyStateIllustration(ctx, variant, palette?, width = 96, height = 64)` scales the 96×64 viewBox onto the canvas (`ctx.save(); ctx.scale(width / 96, height / 64)`) and draws the Tone geometry with `Path2D`/`Stroke`/`Fill` calls: `empty` = stacked cards with a dashed top card and accent dot; `search` = dashed panel with magnifier; `error` = panel with alert triangle; `inbox` = tray with a success check; `offline` = broken signal marks; `forbidden` = lock/shield; `not-found` = panel with question badge; `rate-limited` = gauge/hourglass. The `Canvas` redraws when the theme toggles because the palette reads tokens inside the draw.
- **Icon vs illustration**: when `icon` is given the icon box replaces the illustration; otherwise the illustration variant is drawn (default `"empty"`).
- **Compact**: `compact` swaps the root padding (16 / 24) while the inner gaps stay the same.
- **Actions**: purely presentational; `action` renders before `secondaryAction` in a wrap row; the caller wires press handlers.

## Accessibility

- The root carries `role` (`"status"` default, `"alert"`, `"region"`, or `"none"` to omit), so assistive technologies announce the empty state as it appears.
- The illustration `Canvas` and icon box are hidden from accessibility (`accessibilityElementsHidden` / `accessible={false}`); the title and description are normal `Text` nodes.
- NSH deviation: Tone's `headingAs` chooses an HTML heading tag; NSH renders `Text` (the prop is accepted for parity). `icon` accepts a bundled Lucide name or JSX; `class` / `className`, `style`, `testID`, `locale` are NSH additions (`locale` accepted for parity; Tone has no built-in copy).

## API — `ToneEmptyState`

| Prop | Type | Notes |
|---|---|---|
| `icon` | `ToneIconName \| JSX.Element` | 18pt glyph in the 40×40 box; replaces the illustration |
| `illustration` | `"empty" \| "search" \| "error" \| "inbox" \| "offline" \| "forbidden" \| "not-found" \| "rate-limited" = "empty"` | Canvas illustration when no `icon` |
| `headingAs` | `"div" \| "h2" \| "h3" \| "h4"` | Accepted for Tone parity (NSH renders `Text`) |
| `title` | `string` | Required; 15pt/600 tracked ink |
| `description` | `string` | 14pt muted, max 384pt, centred |
| `action` | `JSX.Element` | Primary action (first in the row) |
| `secondaryAction` | `JSX.Element` | Secondary action (after the primary) |
| `compact` | `boolean = false` | 16/24 padding instead of 24/40 |
| `role` | `"status" \| "alert" \| "region" \| "none" = "status"` | Accessibility role of the well |
| `locale` | `Live<string \| undefined>` | Parity prop (Tone has no built-in copy) |
| `style` | `Live<ViewStyle>` | Extra style on the root well |
| `class` / `className` | `string` | Extra classes on the root |
| `testID` | `string` | Root id; suffixes below |

### testID suffixes

- `-illustration-wrap`, `-illustration`, `-icon`, `-title`, `-description`, `-actions`.

## Look exports and pure helpers

`packages/tone/src/looks/empty-state.ts`:

- Types: `ToneEmptyIllustrationVariant`, `EmptyStateIllustrationPalette`, `EmptyStateLookOptions`.
- Constants: `EMPTY_STATE_*` (above) and `EMPTY_STATE_VARIANTS`.
- Functions: `resolveEmptyStateIllustration(variant)`, `emptyStateIllustrationPalette()`, `drawEmptyStateIllustration(ctx, variant, palette?, width?, height?)`, `emptyStateLook(options)`.
- Look members: `compact`, `rootStyle`, `illustrationWrapStyle`, `illustrationStyle`, `iconBoxStyle`, `iconSize`, `iconTint`, `titleStyle`, `descriptionStyle`, `actionsStyle`.
- `packages/tone/src/ui/empty-state.tsx` additionally exports `ToneEmptyState`, `ToneEmptyStateProps`, `ToneEmptyStateRole`, `ToneEmptyStateHeadingAs`, aliases `EmptyState` / `EmptyStateProps` / `EmptyStateRole` / `EmptyStateHeadingAs` and the default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/empty-state.test.tsx` (4 NSH tests): foundation (constants, variants and fallback, look styles light + compact, drawing all 8 variants with a recording mock canvas context, fallback geometry equality); light rendering (560pt well on `#fafafaff` with 16pt corners and no border, 96×64 illustration at x 252, title 15/600 `#09090bff`, description 22.68 line height / max 384 / muted, actions row 28pt with primary before secondary, compact height 147, icon box 40×40 `#ffffffff` / border `#e8e8ebff` / radii 10 / shadow, all variants 96×64, zh copy, `headingAs` accepted); interactions (action / secondary / zh action log presses, roles status / alert / region and none → undefined, omitted description / actions); dark (root `#121213ff`, title `#fafafaff`, description `#b4b4baff`, icon box `#171719ff` / border `#262629ff`, toggling back restores light).
- Screenshots: `docs/screenshots/empty-state/light.png`, `dark.png` (800×560); full gallery `docs/screenshots/gallery/{light,dark}.png` (1100×45660).
- Demo: `gallery/src/demos/empty-state.tsx` ("Empty state": inbox well with actions, compact search and icon wells, locale toggle, compact toggle, status with variant count and last action; prefix `demo-ems-`), gallery card in `gallery/App.tsx`; focused test in `gallery/App.test.tsx`.
- Docs: `docs-site/src/content/api/empty-state.{zh,en}.md`.
