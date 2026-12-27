---
title: Context Tray
description: "ToneContextTray — Tone UI's context-budget tracker and provenance manager adapted to NSH Views, `nsh` Scroll, `nsh/base` Button, ToneSegmentedControl, ToneCheckbox, ToneBadge, ToneButton, ToneIcon and `signal`: a `.tone-card` paper (16pt continuous corners, 1pt `tone-border`, `shadowCard`, clipped) whose ruled header (16×14pt padding, 12pt gaps, 1pt bottom rule) holds a 14pt muted `layers` glyph, a 14pt/600 ink title (\"Context Budget & Sources\" / \"上下文预算与来源\"), a mono 13pt/600 tabular budget readout `99.6k / 128k (78%)` tinted `tone-danger-ink` at ≥85%, `tone-warning-ink` at ≥68%, else `tone-text-secondary`, an 8pt pill proportion bar on `muted` fill with category segments in order system (`chart-1`), file (`chart-4` orange), history (`chart-2`) and tool (`chart-7`), and a sm segmented category filter (`All N` plus each present category with a dot and compact enabled token total); below is a 288pt-capped list (8pt horizontal / 4pt vertical padding, dividing rows with 10pt corners, 8pt padding, hover fill, 0.5 opacity while disabled) of items — checkbox (or 8pt category bullet when no `onToggleItem`), 6pt category dot, 14pt/500 ink label (struck through when disabled), optional 11pt pin and neutral Low / 低优 badge, optional mono 13pt muted detail, a 96×4pt share bar scaled by the item's rounded share (2–100%), trailing mono 13pt/500 tabular tokens and a hover-danger 24pt trash button for non-pinned rows when `onRemoveItem` is set — an inline empty message when a filter matches nothing, and a subtle footer (1pt top rule, 16×10pt padding) with a sm secondary \"Prune low-priority (N)\" button (`trash`) on the left and a sm primary \"Compact context\" button (`scissors`, busy while `compacting`) on the right."
order: 142
group: core
---

# Context Tray

`ToneContextTray` is Tone's **context-budget & provenance management tray**: a card that summarizes how many enabled context tokens are in the window (with a per-category proportion bar and a category filter), lists each context source with provenance details, an inline share bar, a checkbox toggle, pin/low-priority markers and an optional remove button, and offers footer actions to compact history or prune unpinned low-priority entries. Tone builds it with `ToneSegmentedControl`, `ToneCheckbox`, `ToneBadge`, `ToneButton`, `ToneEmptyState`, Lucide glyphs, GPU-composited cumulative `scaleX` layers and Tailwind utilities; on NSH the look layer holds all pure copy / category-colour / summary / budget / segment / filter / share / label helpers and token styles, while `ui/context-tray.tsx` composes `View`, `Text`, `Scroll`, `Button` (`nsh/base`), ToneSegmentedControl, ToneCheckbox, ToneBadge, ToneButton, ToneIcon and `signal`.

`looks/context-tray.ts` exports the types, constants, pure helpers and `contextTrayLook`; `ui/context-tray.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels). Two Lucide glyphs were added to the bundled subset for this pattern: `pin` and `scissors` (subset now 58 icons).

## Layout and token geometry

| Part | Value |
|---|---|
| Root card | `.tone-card` paper: `card` fill, 1pt `tone-border`, `radii.lg` (16) continuous corners, `shadowCard`, clipped, column, width 100%; extra `style` merges last |
| Header | 16×14pt padding, 12pt column gaps, 1pt `tone-border` bottom rule |
| Header row | Space-between row (8pt gap): shrinking left group (8pt gap) of a 14×14pt hidden `layers` wrapper (14pt `tone-text-muted` glyph) and the 14pt/600/21 `tone-ink` title (single-line ellipsis, shrinking); non-shrinking mono 13pt/19.5/600 tabular budget text `active / max (pct%)` (compact numbers via `formatCompactTokens`), tinted `tone-danger-ink` at ≥85%, `tone-warning-ink` at ≥68%, else `tone-text-secondary` |
| Proportion bar | 8pt-tall full-width pill track (9999 corners, clipped, `muted` fill, hidden from accessibility) containing four category segments in order `system` (`chart-1`), `file` (`chart-4` orange), `history` (`chart-2`), `tool` (`chart-7`), each 100% tall with a non-shrinking width equal to the category's share of the window (`ratio × 100%`) |
| Category filter | sm `ToneSegmentedControl` labelled "Filter context by category" / "按上下文类别筛选": `All N` (zh `全部 N`) then each category present in `items` with its category-coloured 6pt dot as a custom icon and a label `System 6.4k` / `系统 6.4k` (compact enabled token total for that category) |
| List | Vertical `Scroll` capped at 288pt with 8pt horizontal / 4pt vertical padding; rows stack inside a column |
| Item row | Space-between row (10pt gap, `radii.md` 10 corners, 8×8pt padding, transparent or `hover` fill, 0.5 opacity while disabled, micro `background-color, opacity` transition); rows after the first add a 1pt `tone-border-subtle` top rule |
| Item left | Flex-start row (10pt gap, shrinking, `minWidth: 0`): checkbox wrap (2pt top offset; a `ToneCheckbox` toggling through `onToggleItem` with label `Disable/Enable <label>` / `停用/启用 <label>`) when `onToggleItem` is set, otherwise a hidden 8pt category-coloured bullet (6pt top offset); then a shrinking text column |
| Item heading | Row (6pt gap, `minWidth: 0`): 6pt category dot (hidden), 14pt/21/500 `tone-ink` label (single-line ellipsis, `line-through` while disabled), optional 11×11pt hidden `pin` wrapper (11pt `tone-text-muted` glyph) for pinned items, optional neutral `ToneBadge` "Low" / "低优" for `priority === "low"` |
| Item detail | Only when `detail` is set: mono 13pt/19.5 `tone-text-muted`, 2pt top margin, single-line ellipsis |
| Share bar | 96×4pt pill track (`muted` fill, 9999 corners, clipped) with 6pt top margin; a full-size category-coloured pill fill scaled horizontally with `scaleX(roundedShare / 100)` from `left center` |
| Item right | Non-shrinking row (6pt gap): mono 13pt/19.5/500 tabular `tone-text-secondary` compact token count and, when `onRemoveItem` is set and the item is not pinned, a 24×24pt ghost `trash` button (`radii.sm` 6 corners, `tone-text-faint` glyph turning `tone-danger-ink` on a `tone-danger-soft` fill while hovered, micro `background-color, color` transition, focus ring, 44pt touch hit slop) labelled `Remove <label>` / `移除 <label>` |
| Empty filter result | Centred 13pt/19.5 `tone-text-muted` "No context items in this category" / "当前分类暂无上下文条目" with 16pt vertical padding inside the list |
| Footer | Only when `onCompact` or `onPrune`: 1pt `tone-border` top rule, `subtle` fill, 16×10pt padding, wrapped space-between row (8pt gap) with a sm secondary "Prune low-priority" button (`trash` glyph; appends ` (N)` when unpinned enabled low-priority items exist; zh 清理低优先级 / 清理低优先级 (N)) on the left (or a growing spacer when no `onPrune`) and a sm primary "Compact context" / "压缩上下文" button (`scissors` glyph, loading/busy and disabled while `compacting`) on the right |

## Logic, copy and behaviour

- **Copy** (`resolveContextTrayCopy`): `zh*` → `上下文预算与来源` / `全部` / `系统` / `文件` / `历史` / `工具` / `按上下文类别筛选` / `当前分类暂无上下文条目` / `低优` / `清理低优先级` / `压缩上下文` / `停用` / `启用` / `移除`; otherwise the English strings above. `locale` defaults to NSH `locale()`.
- **Title and category labels** (`resolveContextTrayTitle`, `resolveContextCategoryLabel`): title is `title` when defined, else the localized default; category labels map `system/file/history/tool` to System/File/History/Tool (zh 系统/文件/历史/工具).
- **Colours** (`contextTrayCategoryColorToken`, `contextTrayCategoryColor`): system → `chart-1` token (`tone-chart-1`), file → `chart-4` (`tone-chart-4`, orange), history → `chart-2` (`tone-chart-2`), tool → `chart-7` (`tone-chart-7`, violet); the resolved colours follow the active theme (e.g. `#09090b` / `#e54d2e` / `#52525b` / `#5b5bd6` light; `#fafafa` / `#e54d2e` / `#a1a1aa` / `#5b5bd6` dark).
- **Summary** (`summarizeContextTray`): only enabled items (`enabled !== false`) count; `activeTokens` sums finite tokens, `byCategory` splits them into system/file/history/tool, `pct` is `round(activeTokens / max(1, maxTokens) × 100)` clamped to 0–100 (non-finite `maxTokens` → denominator 1, non-finite tokens → 0), and `lowPriorityCount` counts enabled, unpinned items with `priority === "low"`.
- **Budget text and colour** (`formatContextTrayBudget`, `resolveContextTrayBudgetColorToken`): `compact(active) / compact(max) (pct%)` (e.g. `99.6k / 128k (78%)`); colour token `tone-danger-ink` at ≥85, `tone-warning-ink` at ≥68, otherwise `tone-text-secondary`.
- **Segments** (`resolveContextTraySegments`): always four entries in order system, file, history, tool; each `ratio` is `clamp(byCategory[category] / max(1, maxTokens), 0, 1)` and `colorToken` is the category token.
- **Filter options** (`resolveContextTrayFilterOptions`): `All N` (`items.length`, including disabled items), followed by each category present in `items` in canonical order with label `${categoryLabel} ${compact(byCategory[category])}` (enabled token total).
- **Visible items** (`resolveContextTrayVisibleItems`): `all` returns a copy of every item; a category keeps only matching items in order.
- **Share percent** (`contextTrayItemSharePct`): `round(tokens / max(1, maxTokens) × 100)` clamped to 2–100 (non-finite tokens → 0 → 2).
- **Labels** (`contextTrayToggleLabel`, `contextTrayRemoveLabel`, `formatContextTrayPruneLabel`): `Disable/Enable <label>` and `Remove <label>` (zh `停用/启用 <label>`, `移除 <label>`); prune label appends ` (N)` only when `N > 0`.
- **Behaviour**: the filter is internal state starting at `all`. Checkbox toggles call `onToggleItem(id, next)`; remove buttons call `onRemoveItem(id)`; the footer buttons call `onPrune()` / `onCompact()`; `compacting` drives the Compact button's loading/busy state. Removing or disabling items recomputes the summary, bar segments, filter option counts and prune label. If a filter category disappears after removal, the list shows the inline empty message while the filter stays where it was. Haptics and sounds are no-ops.
- **Deviations**: the proportion bar is a row of category segments sized by width percentages instead of four reversed cumulative `scaleX` layers (no panel transition); the item share fill keeps `scaleX` from the left centre but is static (no panel transition); segmented filter option labels inline the muted token counts as plain label text (the counts inherit the label colour, whereas Tone renders them in a muted span) and pass the category dot as a custom JSX icon; the compact empty state is an inline centred message because `ToneEmptyState` is not built yet (P3); the title gets single-line ellipsis; `ToneCheckbox` is reused at default md size; the Compact button uses `ToneButton` with `loading` (`scissors` glyph) and Prune uses `trash`; `className` / `class` / `testID` / `style` are NSH additions; `data-slot`, `data-tone-context-tray` and arbitrary HTML attributes do not apply.

## Accessibility

- The filter is a `ToneSegmentedControl` labelled "Filter context by category" / "按上下文类别筛选"; each option label includes its count text (`All 4`, `System 6.4k`). The header title and budget readout are plain text; the glyph and proportion bar are hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`), so the bar is not announced.
- With `onToggleItem`, each row's `ToneCheckbox` carries the explicit toggle label `Disable <label>` when checked and `Enable <label>` when unchecked (zh 停用 / 启用), exposing its checked state. Without `onToggleItem`, the bullet, category dot and pin are hidden decorations and the row is text only.
- Remove buttons are `Button`s labelled `Remove <label>` / `移除 <label>` with focus rings and a 44pt touch `hitSlop`; they are omitted for pinned items.
- Low-priority badges announce the localized "Low" / "低优" text; details and token counts are plain text; the empty state is plain text inside the list.
- Footer buttons are `ToneButton`s with their visible localized labels; the Compact button exposes busy/disabled while `compacting` is true; the prune label includes the count when applicable.

## API — `ToneContextTray`

| Prop | Type | Notes |
|---|---|---|
| `items` | `ReadonlyArray<ToneContextItem>` | Context entries (`{ id, category, label, detail?, tokens, enabled?, pinned?, priority? }`) |
| `maxTokens` | `number` | Context window capacity in tokens (denominator `max(1, maxTokens)`; non-finite → 1) |
| `title` | `string` | Header title; defaults to "Context Budget & Sources" / "上下文预算与来源" |
| `onToggleItem` | `(id: string, enabled: boolean) => void` | When set, each row shows a checkbox and toggles through this callback |
| `onRemoveItem` | `(id: string) => void` | When set, non-pinned rows show a trailing remove button calling it |
| `onCompact` | `() => void` | When set, the footer shows the primary "Compact context" button |
| `onPrune` | `() => void` | When set, the footer shows the secondary "Prune low-priority" button |
| `compacting` | `boolean = false` | Puts the Compact button in its loading/busy state |
| `locale` | `string` | Copy locale (`zh*` → Chinese); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes for the root card |
| `testID` | `string` | Root test ID; slot suffixes listed below |
| `style` | `ViewStyle` | Extra root style merged last |

`ToneContextItem`: `{ id: string; category: "system" | "file" | "history" | "tool"; label: string; detail?: string; tokens: number; enabled?: boolean; pinned?: boolean; priority?: "high" | "normal" | "low" }`.

### testID suffixes

- Root card: the bare `testID`.
- Header: `-header`, `-header-row`, `-header-left`, `-icon`, `-title`, `-budget`, `-bar`, `-segment-system`, `-segment-file`, `-segment-history`, `-segment-tool`.
- Filter: `-filter` (ToneSegmentedControl; items `-filter-item-all`, `-filter-item-system`, `-filter-item-file`, `-filter-item-history`, `-filter-item-tool` for present categories).
- List: `-list` (Scroll), `-list-content`; empty filter `-empty`, `-empty-text`.
- Per item: `-item-${id}`, `-item-${id}-left`, `-check-wrap-${id}` and `-check-${id}` (when `onToggleItem` is set) or `-bullet-${id}`, `-item-${id}-text`, `-item-${id}-title-row`, `-item-${id}-dot`, `-item-${id}-label`, `-pin-${id}` (when pinned), `-low-${id}` (when low priority), `-item-${id}-detail` (when `detail` is set), `-item-${id}-share`, `-item-${id}-share-fill`, `-item-${id}-right`, `-tokens-${id}`, `-remove-${id}` (when `onRemoveItem` is set and not pinned).
- Footer: `-footer`, `-prune` (with `onPrune`), `-compact` (with `onCompact`), `-footer-spacer` (when no `onPrune`).

## Look exports and pure helpers

`packages/tone/src/looks/context-tray.ts`:

- Types: `ToneContextItemCategory`, `ToneContextFilter`, `ToneContextPriority`, `ToneContextItem`, `ToneContextTrayCopy`, `ToneContextTraySummary`, `ToneContextTraySegment`, `ToneContextTrayFilterOption`, `ContextTrayLookOptions`.
- Constants: `CONTEXT_TRAY_CATEGORIES`, `CONTEXT_TRAY_HEADER_PAD_X = 16`, `CONTEXT_TRAY_HEADER_PAD_Y = 14`, `CONTEXT_TRAY_HEADER_GAP = 12`, `CONTEXT_TRAY_HEADER_ROW_GAP = 8`, `CONTEXT_TRAY_ICON_SIZE = 14`, `CONTEXT_TRAY_BAR_HEIGHT = 8`, `CONTEXT_TRAY_LIST_PAD_X = 8`, `CONTEXT_TRAY_LIST_PAD_Y = 4`, `CONTEXT_TRAY_LIST_MAX_HEIGHT = 288`, `CONTEXT_TRAY_ROW_PAD_X = 8`, `CONTEXT_TRAY_ROW_PAD_Y = 8`, `CONTEXT_TRAY_ROW_GAP = 10`, `CONTEXT_TRAY_ROW_RADIUS = 10`, `CONTEXT_TRAY_CHECK_OFFSET = 2`, `CONTEXT_TRAY_BULLET_SIZE = 8`, `CONTEXT_TRAY_BULLET_OFFSET = 6`, `CONTEXT_TRAY_DOT_SIZE = 6`, `CONTEXT_TRAY_PIN_SIZE = 11`, `CONTEXT_TRAY_PIN_WRAP = 11`, `CONTEXT_TRAY_DETAIL_GAP = 2`, `CONTEXT_TRAY_SHARE_GAP = 6`, `CONTEXT_TRAY_SHARE_WIDTH = 96`, `CONTEXT_TRAY_SHARE_HEIGHT = 4`, `CONTEXT_TRAY_SHARE_MIN_PCT = 2`, `CONTEXT_TRAY_TOKEN_GAP = 6`, `CONTEXT_TRAY_REMOVE_SIZE = 24`, `CONTEXT_TRAY_REMOVE_RADIUS = 6`, `CONTEXT_TRAY_REMOVE_ICON_SIZE = 12`, `CONTEXT_TRAY_FOOTER_PAD_X = 16`, `CONTEXT_TRAY_FOOTER_PAD_Y = 10`, `CONTEXT_TRAY_FOOTER_GAP = 8`, `CONTEXT_TRAY_EMPTY_PAD_Y = 16`, `CONTEXT_TRAY_DANGER_PCT = 85`, `CONTEXT_TRAY_WARNING_PCT = 68`, `CONTEXT_TRAY_DISABLED_OPACITY = 0.5`.
- Pure functions: `resolveContextTrayCopy`, `resolveContextTrayTitle`, `resolveContextCategoryLabel`, `contextTrayCategoryColorToken`, `contextTrayCategoryColor`, `contextTrayToggleLabel`, `contextTrayRemoveLabel`, `formatContextTrayPruneLabel`, `isContextItemEnabled`, `summarizeContextTray`, `formatContextTrayBudget`, `resolveContextTrayBudgetColorToken`, `resolveContextTraySegments`, `resolveContextTrayVisibleItems`, `resolveContextTrayFilterOptions`, `contextTrayItemSharePct`, `contextTrayLook(options)` (reactive `rootStyle`, `headerStyle`, `headerRowStyle`, `headerLeftStyle`, `iconWrapStyle`, `iconTint`, `titleStyle`, `budgetStyle(pct)`, `barTrackStyle`, `segmentStyle(category)`, `segDotStyleFor(category)`, `listStyle`, `itemRowStyle(hovered, enabled, first)`, `itemLeftStyle`, `checkboxWrapStyle`, `bulletStyle(category)`, `itemTextStyle`, `itemTitleRowStyle`, `categoryDotStyle(category)`, `itemLabelStyle(disabled)`, `pinWrapStyle`, `pinTint`, `detailStyle`, `shareTrackStyle`, `shareFillStyle(category, sharePct)`, `itemRightStyle`, `tokensStyle`, `removeButtonStyle(hovered)`, `removeFocusVisibleStyle`, `removeTint(hovered)`, `removeHitSlop`, `emptyWrapStyle`, `emptyTextStyle`, `footerStyle`, `footerSpacerStyle`, `ink`, `mutedInk`, `faintInk`).
- `packages/tone/src/ui/context-tray.tsx` additionally exports `ToneContextTray`, `ToneContextTrayProps`, the `ContextTray` / `ContextTrayProps` aliases and a default export, and re-exports the constants, helpers and types above.
