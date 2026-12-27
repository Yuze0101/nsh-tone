---
title: Sources Bar
description: "ToneSourcesBar — Tone UI's citation sources disclosure adapted to NSH Views, `nsh/base` Button, ToneIcon and `signal`: a 22pt-radius `surface` panel (1pt `tone-border`) whose full-width header row (14×8pt padding, 12pt gap, transparent, focus ring, 44pt touch min height) holds a 13pt muted `file-text` glyph, a 14pt/600 tabular ink `Sources (N)` / `来源 (N)` title, up to three 13pt mono muted domain chips on `subtle` fill (6pt corners, 6×2pt padding) and a 13pt faint `chevron-down` turning 180° on expand; expanded, a 1pt `tone-border-subtle` top rule opens a 12pt-padded wrapped grid of 200pt-basis source cards (8pt gaps, `radii.lg` 16 corners, `subtle` fill, 10pt padding, `hover` fill on hover, focus ring) each with a `[N] title` single-line heading and hover-shifting `arrow-up-right` glyph, mono faint domain and two-line clamped muted excerpt; pressing a card calls `onSelectSource`, and an empty source list renders nothing."
order: 137
group: core
---

# Sources Bar

`ToneSourcesBar` is Tone's **citation sources disclosure**: a rounded surface panel with a full-width header showing a glyph, `Sources (N)` title, up to three source-domain chips and a rotating chevron; expanding reveals a wrapped card grid with `[N] title`, domain and two-line excerpt per source, and pressing a card reports the source to `onSelectSource`. Tone builds it with React state, conditional render, Tailwind utilities (`sm:grid-cols-2`, `line-clamp-2`, `sm:` chip hiding) and a spring-rotated chevron; on NSH the look layer holds all pure title / domain formatting, copy and token styles, while `ui/sources-bar.tsx` composes `View`, `Text`, `Button` (`nsh/base`), `ToneIcon` and `signal`.

`looks/sources-bar.ts` exports the types, constants, pure helpers and `sourcesBarLook`; `ui/sources-bar.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root panel | `surface` fill, 1pt `tone-border` edge, `radii.xl` (22) corners; extra `style` merges last |
| Header button | Full-width row (centre, space-between, 12pt gap), 14×8pt padding, transparent fill, focus ring, `minHeight: 44` on touch pointers (none on pointer); toggles the body |
| Header left group | Row (centre, 8pt gap) growing and shrinking (`minWidth: 0`) holding glyph wrap, title and domain chips |
| Header glyph | 13×13pt non-shrinking wrapper (hidden from accessibility) holding a 13pt `tone-text-muted` `file-text` glyph |
| Title | Sans 14pt/600/21 `tone-ink` tabular non-shrinking `Sources (N)` / `来源 (N)` (English count in ASCII, Chinese prefix with a space before the count) |
| Domain chips | Up to three 13pt/19.5 mono `tone-text-muted` chips on `subtle` fill, `radii.sm` (6) corners, 6×2pt padding, 4pt gaps, single-line ellipsis, shrinking (`minWidth: 0`); chips sit in a clipped row with `flexShrink: 1` |
| Chevron | 13×13pt non-shrinking wrapper (hidden from accessibility) holding a 13pt `tone-text-faint` `chevron-down` rotated `180deg` when expanded / `0deg` when collapsed about `center center` with a micro `transform` transition |
| Body | Only while expanded: width 100%, 1pt `tone-border-subtle` top rule |
| Card grid | Wrapped row, 8pt gaps, 12pt padding (`minWidth: 0`); two columns when the panel is wide enough, single full-width column when narrow |
| Source card button | Column button (stretch, flex-start, 4pt gap), `radii.lg` (16) corners, `subtle` fill (`hover` fill while hovered), 10pt padding, `flexGrow: 1`, `flexShrink: 1`, `flexBasis: 200`, `minWidth: 0`, micro `background-color` transition, focus ring |
| Card top row | Space-between row (centre, 8pt gap, width 100%, `minWidth: 0`) with the heading and the 12×12pt arrow wrap |
| Card heading | Sans 14pt/600/21 `tone-ink` tabular `[N] title`, single-line ellipsis, growing and shrinking (`minWidth: 0`) |
| Card arrow | 12×12pt non-shrinking wrapper (hidden from accessibility) holding a 12pt `arrow-up-right` glyph: `tone-text-faint` at rest, `tone-ink` and `translate(2px, -2px)` while hovered, micro `transform` transition |
| Card domain | Mono 13pt/19.5 `tone-text-faint`, single-line ellipsis |
| Card excerpt | Sans 14pt/23 (`leading-relaxed` 1.625 × 14 rounded) `tone-text-muted`, clamped to two lines with ellipsis |

## Logic, copy and behaviour

- **Copy** (`resolveSourcesBarCopy`, `resolveSourcesBarTitle`): `zh*` → `来源` / `来源 (N)`; otherwise `Sources` / `Sources (N)`. `locale` defaults to NSH `locale()`.
- **Card heading** (`formatSourcesBarSourceTitle`): `` `[${source.index}] ${source.title}` `` with the index rendered verbatim (no renumbering, works for `0`, `12`, etc.).
- **Header domains** (`sourcesBarDomains`): the first three sources in order mapped to their `domain` strings; duplicates are preserved (no de-duplication), and fewer than three sources show fewer chips.
- **Empty state** (`sourcesBarHasSources`): an empty `sources` list renders `null` — no panel, no header.
- **Disclosure state**: uncontrolled; `defaultExpanded` sets the initial state (default `false`). Pressing the header toggles `expanded` and the accessibility `expanded` flag; collapsing unmounts the body, expanding remounts it with the current sources.
- **Selection**: every card is a `Button`; pressing it calls `onSelectSource(source)` with the source object (cards stay pressable repeatedly, selection state lives in the parent).
- **Hover**: pointer enter on a card sets the hovered card id, painting the `hover` fill and shifting/tinting its arrow; pointer leave clears it only if that card is still the hovered one, so moving between cards moves the fill and arrow cleanly. The Button `hoverStyle` is also supplied for native hover parity.
- **Layout deviations**: Tone's `BookOpen` glyph maps to the bundled `file-text` glyph (BookOpen is not in the NSH icon subset); domain chips are always shown (no `sm` breakpoint hiding and no overflow cap beyond the first three); the `sm:grid-cols-2` grid becomes a wrapped flex row with 200pt flex-basis columns; body expansion is an instant mount/unmount instead of `ToneCollapse`, and the chevron rotation is a micro CSS `transform` transition instead of a spring; `className` / `class` / `testID` / `style` are NSH additions; `data-slot` and arbitrary HTML attributes do not apply.

## Accessibility

- The header is a `Button` (`role="button"`) with an explicit accessible label combining the title and the shown domains (e.g. `Sources (4) tonenote.app handbook.tonenote.app api.tonenote.app` / `来源 (2) tonenote.app handbook.tonenote.app`) and `expanded` reflecting the body state; it has a focus ring.
- The glyph and chevron wrappers are hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`), so the header is announced once without decorative icon names.
- Each source card is a `Button` with an explicit accessible label `[N] title domain excerpt` (its visible text in reading order: heading, domain, excerpt). The arrow wrap is hidden from accessibility. Cards have focus rings, and the body appears only when expanded, so collapsed content is not reachable by screen readers.
- Title, domain chips, card text and excerpts are plain text nodes; Ellipsis truncation is visual only.

## API — `ToneSourcesBar`

| Prop | Type | Notes |
|---|---|---|
| `sources` | `ReadonlyArray<ToneCitationSource>` | Citation sources; an empty array renders `null` |
| `defaultExpanded` | `boolean = false` | Whether the excerpts body starts expanded (uncontrolled) |
| `onSelectSource` | `(source: ToneCitationSource) => void` | Called when a source card is pressed |
| `locale` | `string` | Copy locale (`zh*` → Chinese); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes for the root panel |
| `testID` | `string` | Root test ID; slot suffixes listed below |
| `style` | `ViewStyle` | Extra root style merged last |

`ToneCitationSource` (shared with citation chips): `{ id: string; index: number; title: string; domain: string; url?: string; excerpt: string; confidence?: number; publishedAt?: string }`.

### testID suffixes

- Root panel: the bare `testID` (no suffix) — omitted when the list is empty.
- Header: `-header` (Button), `-header-left`, `-header-icon`, `-title`, `-domains`, `-domain-0`, `-domain-1`, `-domain-2` (one per shown domain, up to three), `-chevron`.
- Body (while expanded): `-body`, `-grid`.
- Per source card (while expanded): `-card-${id}` (Button), `-card-${id}-top`, `-card-${id}-title`, `-card-${id}-arrow`, `-card-${id}-domain`, `-card-${id}-excerpt`.

## Look exports and pure helpers

`packages/tone/src/looks/sources-bar.ts`:

- Types: `ToneCitationSource`, `ToneSourcesBarCopy`, `SourcesBarLookOptions`.
- Constants: `SOURCES_BAR_MAX_DOMAIN_CHIPS = 3`, `SOURCES_BAR_HEADER_PAD_X = 14`, `SOURCES_BAR_HEADER_PAD_Y = 8`, `SOURCES_BAR_HEADER_GAP = 12`, `SOURCES_BAR_LEFT_GAP = 8`, `SOURCES_BAR_DOMAIN_GAP = 4`, `SOURCES_BAR_DOMAIN_PAD_X = 6`, `SOURCES_BAR_DOMAIN_PAD_Y = 2`, `SOURCES_BAR_TOUCH_MIN_HEIGHT = 44`, `SOURCES_BAR_ICON_SIZE = 13`, `SOURCES_BAR_CHEVRON_SIZE = 13`, `SOURCES_BAR_ARROW_SIZE = 12`, `SOURCES_BAR_BODY_PAD = 12`, `SOURCES_BAR_GRID_GAP = 8`, `SOURCES_BAR_CARD_PAD = 10`, `SOURCES_BAR_CARD_GAP = 4`, `SOURCES_BAR_CARD_BASIS = 200`, `SOURCES_BAR_EXCERPT_MAX_LINES = 2`, `SOURCES_BAR_EXCERPT_LINE_RATIO = 1.625`, `SOURCES_BAR_ARROW_HOVER_SHIFT = 2`.
- Pure functions: `resolveSourcesBarCopy`, `resolveSourcesBarTitle`, `formatSourcesBarSourceTitle`, `sourcesBarDomains`, `sourcesBarHasSources`, `sourcesBarLook(options)` (reactive `rootStyle`, `headerButtonStyle`, `headerButtonFocusVisibleStyle`, `headerLeftStyle`, `bookIconWrapStyle`, `titleStyle`, `domainsStyle`, `domainChipStyle`, `chevronWrapStyle`, `chevronStyle(expanded)`, `chevronTint`, `bookIconTint`, `bodyStyle`, `gridStyle`, `cardButtonStyle(hovered)`, `cardHoverStyle`, `cardFocusVisibleStyle`, `cardTopRowStyle`, `cardTitleStyle`, `arrowWrapStyle`, `arrowStyle(hovered)`, `arrowTint(hovered)`, `cardDomainStyle`, `cardExcerptStyle`, `ink`, `mutedInk`, `faintInk`).
- `packages/tone/src/ui/sources-bar.tsx` additionally exports `ToneSourcesBar`, `ToneSourcesBarProps`, the `SourcesBar` / `SourcesBarProps` aliases and a default export, and re-exports the constants, helpers and types above.
