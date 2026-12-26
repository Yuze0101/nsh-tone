---
title: Bottom Tab Bar
description: "ToneBottomTabBar — Tone UI's bottom navigation on NSH `nsh/base` `Tabs`/`Tab` (bucket A): a non-interactive wrapper (`pointer-events: none`) with 6pt top padding, safe side padding `max(12, safe left/right)` and bottom padding `max(10, safe bottom)` — sticky to the bottom at `zIndex: tone-z-dock` (40) by default, docked through an NSH `Overlay` for `position=\"fixed\"`, or `relative` for `static` — centring a floating glass capsule (`popover` paper, 1pt `tone-border` light / `tone-border-strong` dark, `shadowPopover`, pill corners 9999 continuous, 6pt padding, `maxWidth: 380`, min height `tone-mobile-tabbar-h` 56pt, `overflow: visible` for badges). When not `static`, a `-edge` bottom feather layer sits behind the capsule (a `tone-bg` wash `to top 82% → 42% at 52% → transparent`, plus four stepped backdrop slices 0.5 / 1.5 / 4+135% / 8+150% on backdrop platforms). Inside a `role=\"navigation\"` landmark (`Main navigation` / `主导航`, or `ariaLabel`), a `role=\"tablist\"` equal-column grid (`repeat(N, minmax(0, 1fr))`, 4pt gap) holds 44pt-min tabs (pill corners, 4×4pt padding, 2pt gap) with a 20pt icon box (16pt icon, ink active / `tone-text-secondary` inactive), a 13pt single-line label (600 ink active, 500 secondary inactive) and a badge: `true` draws a 6pt `tone-accent` dot at the icon box's end −4pt / top −2pt; a positive number draws an 18pt-min `tone-accent-solid` pill at end −10pt / top −6pt with `on-accent` 12pt/600 tabular text (`99+` past 99). The active pill (`-pill`) is the Tabs indicator — solid paper (`surface` light / `elevated` dark, 1pt `tone-border` / dark `tone-border-strong`, `shadowXs`, pill corners, absolute-fill inside the selected tab) placed natively on the selected tab and springing between tabs on full motion (snappy spring 520/38/0.9). Disabled tabs dim to 0.45 (TONE-022 floor; Tone uses 40%) and refuse presses; NSH `Tabs` roving focus moves with arrow keys / Home / End (RTL aware) and selects with automatic activation; `onChange(id)` fires on a new selection."
order: 154
group: core
---

# Bottom Tab Bar

`ToneBottomTabBar` is Tone's **bottom tab bar** (catalog "Bottom Tab Bar" 底部标签栏, export `ToneBottomTabBar`, registry item `mobile`, source module `mobile.tsx`). Tone renders a `pointer-events-none` wrapper (`sticky`/`fixed` bottom 0 at `z-index: var(--tone-z-dock)`) with safe-area padding and a `ToneEdgeBlurLayer edge="bottom"` (behind the capsule), holding a `<nav>` `tone-glass-floating` capsule (`rounded-pill`, `border`, `p-1.5`, `max-w-[380px]`, `min-h-[var(--tone-mobile-tabbar-h)]`) with an inner `role="tablist"` CSS grid of `<button role="tab">` items; the active item carries a `motion.span layoutId` pill (`tone-glass-pill-active`) that springs across tabs with the snappy spring. On NSH, `looks/bottom-tab-bar.ts` holds the normalization and copy helpers, geometry constants and `bottomTabBarLook`; `ui/bottom-tab-bar.tsx` composes `View`, `nsh/base` `Tabs`/`Tab` (roving keyboard focus, tab/tablist roles, selected state, and the native Tabs indicator used as the traveling active pill), `Overlay` (for `fixed`), `ToneIcon` and the edge feather helpers. Four Lucide icons were added for the nav set: `house`, `compass`, `message-square`, `user` (subset now 67 icons).

`looks/bottom-tab-bar.ts` exports the types, constants, helpers and `bottomTabBarLook`; `ui/bottom-tab-bar.tsx` renders the component and re-exports them. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Outer wrapper (`testID`) | Non-interactive (`pointerEvents: "none"`), centred row, `width: 100%`, `paddingTop: 6`, `paddingLeft/Right: max(12, safe left/right)`, `paddingBottom: max(10, safe bottom)`; `sticky` (default) → `position: sticky, bottom: 0, zIndex: tone-z-dock` (40); `fixed` → rendered inside an NSH `Overlay` (`left: 0, right: 0, bottom: 0`) with the wrapper `relative` (no CSS fixed positioning, TONE-021); `static` → `relative`, no z-index, no edge layer; extra `style` merged last |
| Edge feather (`-edge`) | Only when `position !== "static"`: absolute fill of the wrapper behind the capsule (`zIndex: 0`), `pointerEvents: "none"`, `overflow: hidden`, hidden from accessibility. Backdrop platforms: no wash, four `-edge-slice-N` children with `backdropFilter: progressiveBlurSliceFilter(slice)` and `maskImage: progressiveBlurSliceMask("bottom", slice)` (0.5 / 1.5 / 4+135% / 8+150%, masks 75/100, 50/82, 30/62, 14/44). Backdrop-less platforms (Linux, terminals, GPUI): a `tone-bg` wash `linear-gradient(to top, 82% 0%, 42% 52%, transparent 100%)` and no slices |
| Capsule nav (`-nav`) | `role="navigation"`, labelled `ariaLabel` ?? 主导航 / Main navigation; `position: relative`, `zIndex: 1`, `pointerEvents: "auto"`, `width: 100%`, `maxWidth: 380`, `minHeight: tone-mobile-tabbar-h` (56pt), `padding: 6`, pill corners 9999 continuous, 1pt `tone-border` (`#e8e8ebff` light / `tone-border-strong` `#3f3f44ff` dark), `popover` fill (`#ffffffff` light / `#1d1d20ff` dark), `shadowPopover` (`0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c` light; `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057` dark), `overflow: visible` |
| Tab list (`-tabs`) | `nsh/base` `Tabs` with `orientation="horizontal"`, `indicatorStyle` = the active pill: `position: relative`, `zIndex: 10`, `display: grid`, `gridTemplateColumns: repeat(N, minmax(0, 1fr))`, `gap: 4`, `alignItems: stretch`, `direction: ltr` / `rtl` from the locale; `role="tablist"` |
| Tab (`-tab-<id>`) | `nsh/base` `Tab` (role `tab`, selected/disabled state, press + keyboard): `position: relative`, column centred, `minHeight: 44`, `gap: 2`, `paddingHorizontal: 4`, `paddingVertical: 4`, pill corners continuous; disabled → `opacity: 0.45`; focus halo `focusVisibleStyle` |
| Active pill (Tabs indicator, `-pill`) | Solid paper capsule placed by NSH `Tabs` on the selected tab: absolute fill, pill corners, `overflow: hidden`, 1pt `tone-border` (dark `tone-border-strong`), `surface` fill light (`#ffffffff`) / `elevated` dark, `shadowXs` (`0 1px 2px 0 #09090b0a` light / `0 1px 2px 0 rgba(0,0,0,0.28)` dark), `pointerEvents: "none"`, colour transition 110ms `out`; springs between tabs on full motion (snappy 520/38/0.9) and moves at once under reduced motion |
| Icon box (`-icon`) | `20×20`pt at the top, `position: relative` (badge anchor), centred, `overflow: visible`; default glyph 16pt `square`; bundled icon names tint `tone-ink` active / `tone-text-secondary` inactive; custom nodes render as given |
| Label (`-label`) | 13pt (`toneText.sm`), line height 16pt, single line ellipsis, centred; active `tone-ink` 600, inactive `tone-text-secondary` 500 |
| Badge dot (`-badge-dot`) | `badge === true`: 6pt circle at the icon box's logical `end: -4`, `top: -2`, `tone-accent` fill (ink light / off-white dark) |
| Badge count (`-badge`, text `-badge-text`) | Positive `badge` number: 18pt tall / 18pt-min wide capsule at `end: -10`, `top: -6`, 4pt horizontal padding, pill corners, `tone-accent-solid` fill (ink light / off-white dark); text 12pt/600 `on-accent` tabular, `99+` past 99; `0`, negative or `false` render nothing |

## Logic and behaviour

- **Constants**: `BOTTOM_TAB_BAR_FIXED`, `BOTTOM_TAB_BAR_DEFAULT_POSITION = "sticky"`, `BOTTOM_TAB_BAR_POSITIONS`, `BOTTOM_TAB_BAR_MAX_WIDTH = 380`, `BOTTOM_TAB_BAR_SPACE = 6`, `BOTTOM_TAB_BAR_PAD = 6`, `BOTTOM_TAB_BAR_GAP = 4`, `BOTTOM_TAB_BAR_ITEM_MIN_HEIGHT = 44`, `BOTTOM_TAB_BAR_ITEM_PAD_X = 4`, `BOTTOM_TAB_BAR_ITEM_PAD_Y = 4`, `BOTTOM_TAB_BAR_ITEM_GAP = 2`, `BOTTOM_TAB_BAR_ICON_BOX = 20`, `BOTTOM_TAB_BAR_ICON_SIZE = 16`, `BOTTOM_TAB_BAR_LABEL_SIZE = 13`, `BOTTOM_TAB_BAR_LABEL_LINE_HEIGHT = 16`, `BOTTOM_TAB_BAR_LABEL_WEIGHT = 500`, `BOTTOM_TAB_BAR_LABEL_WEIGHT_ACTIVE = 600`, `BOTTOM_TAB_BAR_BADGE_DOT_SIZE = 6`, `BOTTOM_TAB_BAR_BADGE_DOT_END = -4`, `BOTTOM_TAB_BAR_BADGE_DOT_TOP = -2`, `BOTTOM_TAB_BAR_BADGE_HEIGHT = 18`, `BOTTOM_TAB_BAR_BADGE_MIN_WIDTH = 18`, `BOTTOM_TAB_BAR_BADGE_PAD_X = 4`, `BOTTOM_TAB_BAR_BADGE_END = -10`, `BOTTOM_TAB_BAR_BADGE_TOP = -6`, `BOTTOM_TAB_BAR_BADGE_FONT_SIZE = 12`, `BOTTOM_TAB_BAR_BADGE_FONT_WEIGHT = 600`, `BOTTOM_TAB_BAR_BADGE_MAX = 99`, `BOTTOM_TAB_BAR_DISABLED_OPACITY = 0.45`, `BOTTOM_TAB_BAR_WRAP_PAD_TOP = 6`, `BOTTOM_TAB_BAR_WRAP_PAD_X = 12`, `BOTTOM_TAB_BAR_WRAP_PAD_BOTTOM = 10`, `BOTTOM_TAB_BAR_PILL_OPACITY = 1`, `BOTTOM_TAB_BAR_SPRING` (520/38/0.9).
- **Helpers**: `resolveBottomTabBarPosition` (unknown → `sticky`), `resolveBottomTabBarLabel(ariaLabel, locale)` (non-empty explicit → 主导航 for `zh*` / Main navigation otherwise), `resolveBottomTabBarDirection(locale)` (`"rtl"` for RTL prefixes, else `"ltr"`), `resolveBottomTabBarBadge(badge)` (`true` → `{kind: "dot"}`, positive finite floored > 0 → `{kind: "count", text}` with `99+` past 99, else `{kind: "none"}`), `bottomTabBarSidePadding(inset)` = `max(12, inset)`, `bottomTabBarBottomPadding(inset)` = `max(10, inset)`.
- **Look** (`bottomTabBarLook(options)`): reactive `position`, `rtl`, `label`, `showEdge`, `pillMotion` (full motion only), `isFixed`, `wrapStyle`, `overlayStyle`, `edgeLayerStyle`, `edgeSliceStyle(index)`, `edgeSliceCount` (4 on backdrop platforms via `glassBackdropSupported()`, else 0), `navStyle`, `listStyle`, `itemStyle(state)`, `pillStyle`, `iconBoxStyle`, `iconTint(state)`, `labelStyle(state)`, `badgeDotStyle`, `badgeCountStyle`, `badgeTextStyle`, `focusVisibleStyle`.
- **Selection**: pressing a tab or moving keyboard focus with arrows / Home / End (NSH `Tabs` roving focus, automatic activation, skipping disabled tabs, RTL-aware) selects it; `onChange(id)` is called only when the id differs from `activeId`.
- **Disabled**: a disabled tab refuses presses (`ERR_NSH_TEST_DISABLED`), is not focusable, is announced disabled and dims to 0.45.
- **NSH deviations**: the capsule is a `View` with `role="navigation"` holding `nsh/base` `Tabs`/`Tab` instead of `<nav><button role="tab">`; the traveling active pill is the `Tabs` `indicatorStyle` (native shared indicator spring) instead of a `motion.span layoutId`; the bottom edge feather is a real `-edge` child layer with four `-edge-slice-N` children instead of `.tone-edge-blur-bottom` spans at `z-index: -1`; `fixed` docks through an NSH `Overlay` (no CSS fixed positioning — TONE-021); no `data-tone-glass-*` attributes; the Tone selection haptic is not played because the library does not import the `nsh/mobile` platform target (TONE-024) — pass `haptic` / `sound` for parity and host haptics in the app; disabled opacity is 0.45 (audit floor) rather than Tone's 40%; `persistViewTransition` is accepted and ignored; custom icon nodes are not auto-tinted; `class` / `className` / `testID` / `style` / `ariaLabel` / `locale` are NSH additions.

## Accessibility

- The capsule is a `navigation` landmark named `ariaLabel` or 主导航 / Main navigation; inside it a `tablist` holds one `tab` per item with its selected and disabled state.
- Tab names are their own text content (a numeric badge text joins the name, e.g. `12 Inbox`; a boolean dot is hidden from accessibility). Focus is roving: one tab stop; arrow keys, Home and End move and select.
- The edge feather layer and slices are hidden from accessibility and take no pointer events; the active pill is hidden (indicator).
- The tabs carry the double focus ring and are at least 44pt tall.

## API — `ToneBottomTabBar`

| Prop | Type | Notes |
|---|---|---|
| `items` | `ReadonlyArray<ToneBottomTabItem>` | Tabs in order: `id`, `label`, optional `icon` (bundled Lucide name or node), `badge` (`number \| boolean`), `disabled` |
| `activeId` | `string` | Controlled selected tab id |
| `onChange` | `(id: string) => void` | Called with the newly selected id (not called when re-pressing the active tab) |
| `position` | `"sticky" \| "fixed" \| "static" = "sticky"` | Sticky bottom 0 at `z-index: tone-z-dock`; `fixed` docks through `Overlay`; `static` relative with no edge layer |
| `persistViewTransition` | `boolean = false` | Parity prop; ignored on NSH |
| `ariaLabel` | `string \| null` | Reader name of the navigation landmark (default 主导航 / Main navigation) |
| `locale` | `string` | Locale for the default landmark name (`zh*` → 主导航) and RTL mirroring |
| `haptic` | `boolean` | Parity prop; no library-side haptics |
| `sound` | `boolean` | Parity prop; ignored |
| `class` / `className` | `string` | Extra classes appended to the outer wrapper |
| `testID` | `string` | Root test ID on the wrapper; suffixes below |
| `style` | `ViewStyle` | Extra wrapper style merged last |

### testID suffixes

- Wrapper: the bare `testID`; overlay (fixed only): `-overlay`; edge feather: `-edge`; slices (backdrop platforms): `-edge-slice-0` … `-edge-slice-3`; navigation capsule: `-nav`; tab list: `-tabs`; tab: `-tab-<id>`; icon box: `-tab-<id>-icon`; label: `-tab-<id>-label`; badge dot: `-tab-<id>-badge-dot`; count badge: `-tab-<id>-badge` (text: `-tab-<id>-badge-text`).

## Look exports and pure helpers

`packages/tone/src/looks/bottom-tab-bar.ts`:

- Types: `ToneBottomTabBarPosition`, `BottomTabBarBadgeState`, `BottomTabBarItemState`, `BottomTabBarLookOptions`.
- Constants: `BOTTOM_TAB_BAR_*` (see above).
- Functions: `resolveBottomTabBarPosition`, `resolveBottomTabBarLabel`, `resolveBottomTabBarDirection`, `resolveBottomTabBarBadge`, `bottomTabBarSidePadding`, `bottomTabBarBottomPadding`, `bottomTabBarLook(options)`.
- `packages/tone/src/ui/bottom-tab-bar.tsx` additionally exports `ToneBottomTabBar`, `ToneBottomTabBarProps`, `ToneBottomTabItem`, the `BottomTabBar` / `BottomTabBarProps` aliases and a default export, and re-exports the constants, helpers and types above.
