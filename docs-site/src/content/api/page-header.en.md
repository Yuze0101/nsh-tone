---
title: Page Header
description: "TonePageHeader — Tone UI's standard page heading on NSH `View` and `Text` (catalog \"Page Header\" 页头, registry item `navigation`): an 8pt-gap column with optional breadcrumb row, then a main row (wrapping to a column below the 640pt `sm` breakpoint) holding a flex-1 left column — title row with the 25pt `2xl` / 600 / ink display heading (−0.022em tracking, 1.12 leading) and an optional status slot, plus a 13pt muted tabular metadata row — and a right-aligned wrapping actions row, with 20pt bottom padding and a 1pt `tone-border` bottom rule when `bordered` (default)."
order: 169
group: core
---

# Page Header

`TonePageHeader` is Tone's **standard page heading** (catalog "Page Header" 页头, registry item `navigation`, Tone `shells.tsx` `TonePageHeader`): a page-level heading block with breadcrumb, title with optional status badge, metadata line and right-aligned action bar that stacks below the `sm` breakpoint. `looks/page-header.ts` holds the constants, heading-level helper, narrow check and `pageHeaderLook`; `ui/page-header.tsx` composes `View` and `Text`. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root (`testID`) | `View` column, `alignItems: stretch`, 8pt gap, `width: 100%`, `minWidth: 0`; when `bordered` (default true): `paddingBottom: 20` and 1pt `tone-border` bottom rule (`borderBottomColor` = `tone-border`, light `#e8e8ebff`, dark `#262629ff`); extra `style` merged last; `class` / `className` on the root |
| Breadcrumb (`-breadcrumb`) | Rendered only when `breadcrumb !== undefined`: a `minWidth: 0` `View` wrapping the slot (e.g. `ToneBreadcrumb`) |
| Main row | Wide (≥ 640pt): row, `alignItems: flex-start`, `justifyContent: space-between`, 12pt gap; narrow (< 640pt): column, `alignItems: stretch`, 12pt gap |
| Left column | `flexGrow: 1`, `flexShrink: 1`, `flexBasis: 0` (wide) / `flexBasis: undefined` (narrow), `minWidth: 0`, column with 4pt gap |
| Title row | Row, wrapping, `alignItems: center`, 10pt gap, `minWidth: 0` |
| Title (`-title`) | `Text` `role="header"`, `accessibilityLevel` from `headingAs` (`h1` → 1, `h2` → 2, `h3` → 3; default `h1`); `fontSize` = `metrics.text["2xl"]` (25), `fontWeight: 600`, `lineHeight` = round(size × 1.12), `letterSpacing` = size × −0.022, `color` `tone-ink` (light `#09090bff`, dark `#fafafaff`), `flexShrink: 1`, `minWidth: 0` |
| Status (`-status`) | Rendered when `status !== undefined`: non-shrinking row slot beside the title (badge / `ToneBadge` provided by the caller) |
| Meta (`-meta`) | Rendered when `meta !== undefined`: wrapping row, 12pt gap; a string becomes a 13pt (`metrics.text.sm`) / `lineHeight: 20` `tone-ink-muted` `fontVariant: ["tabular-nums"]` `Text`; JSX items render as given |
| Actions (`-actions`) | Rendered when `actions !== undefined`: non-shrinking wrapping row, 8pt gap, centred (buttons provided by the caller) |

## Logic and behaviour

- **Constants**: `PAGE_HEADER_SM_BREAKPOINT = 640`, `PAGE_HEADER_GAP = 8`, `PAGE_HEADER_PAD_BOTTOM = 20`, `PAGE_HEADER_TITLE_GAP = 10`, `PAGE_HEADER_LEFT_GAP = 4`, `PAGE_HEADER_META_GAP = 12`, `PAGE_HEADER_ACTIONS_GAP = 8`, `PAGE_HEADER_TITLE_TRACKING = -0.022`.
- **Responsive breakpoint**: `pageHeaderLook({ viewportWidth })` reads the explicit `viewportWidth` prop when given, else `windowSize().width`; `isPageHeaderNarrow(width)` is true for finite widths below 640. Narrow windows stack the left column and the actions row.
- **Heading level**: `resolvePageHeaderHeadingLevel(headingAs)` maps `"h1"` / undefined → 1, `"h2"` → 2, `"h3"` → 3; the title is always `role="header"` with that `accessibilityLevel`.
- **Slots**: `breadcrumb`, `status`, `meta`, `actions` accept `JSX.Element | JSX.Element[] | string`; string breadcrumb / status / actions are rendered inside a `View` slot; string `title` renders as `Text`, JSX `title` inside a `View`; string `meta` gets the muted tabular style, JSX `meta` items are rendered as-is.
- **Purely presentational**: no state; buttons, badges and breadcrumbs are supplied by the caller (`ToneButton`, `ToneBadge`, `ToneBreadcrumb`, `ToneStatusPill`).

## Accessibility

- The title is a `role="header"` node whose `accessibilityLevel` (1–3) comes from `headingAs`, giving readers a proper page heading; the breadcrumb, status, meta and actions are ordinary containers around caller-provided accessible content.
- NSH deviations: Tone's `sm:` breakpoint is a CSS media query; NSH reads `windowSize().width` or the `viewportWidth` prop. `headingAs` sets `accessibilityLevel` on a `Text` instead of rendering an HTML `<h1>`–`<h3>`. `class` / `className`, `testID`, `style`, `viewportWidth` and `locale` are NSH additions.

## API — `TonePageHeader`

| Prop | Type | Notes |
|---|---|---|
| `breadcrumb` | `JSX.Element \| JSX.Element[] \| string` | Optional breadcrumb row above the main row |
| `title` | `JSX.Element \| JSX.Element[] \| string` | Required page heading |
| `headingAs` | `"h1" \| "h2" \| "h3" = "h1"` | Maps to `role="header"` + `accessibilityLevel` 1–3 |
| `status` | `JSX.Element \| JSX.Element[] \| string` | Optional status badge beside the title |
| `meta` | `JSX.Element \| JSX.Element[] \| string` | Optional metadata row (counts, environment, time) |
| `actions` | `JSX.Element \| JSX.Element[] \| string` | Right-aligned (wide) / wrapped (narrow) action row |
| `bordered` | `boolean = true` | 20pt bottom padding + 1pt `tone-border` bottom rule |
| `locale` | `Live<string \| undefined>` | Accepted for parity (no built-in copy) |
| `viewportWidth` | `number` | Override for the 640pt `sm` breakpoint (NSH addition) |
| `class` / `className` | `string` | Extra classes on the root |
| `style` | `Live<ViewStyle \| undefined>` | Extra root style merged last |
| `testID` | `string` | Root id; suffixes below |

### testID suffixes

- `-breadcrumb`, `-title`, `-status`, `-meta`, `-actions`.

## Look exports and pure helpers

`packages/tone/src/looks/page-header.ts`:

- Types: `TonePageHeaderHeadingAs`, `PageHeaderLookOptions`, `Live` (re-export).
- Constants: `PAGE_HEADER_*` (above).
- Functions: `resolvePageHeaderHeadingLevel(headingAs?)`, `isPageHeaderNarrow(windowWidth?)`, `pageHeaderLook({ bordered?, viewportWidth?, style? })`.
- Look members: `axis`, `narrow`, `rootStyle`, `breadcrumbStyle`, `rowStyle`, `leftStyle`, `titleRowStyle`, `titleStyle`, `statusStyle`, `metaStyle`, `metaRowStyle`, `actionsStyle`.
- `packages/tone/src/ui/page-header.tsx` additionally exports `TonePageHeader`, `TonePageHeaderProps`, alias `PageHeader` / `PageHeaderProps`, default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/page-header.test.tsx` (3 NSH tests): foundation (constants, heading level, narrow check, look styles); light rendering (breadcrumb, title role/level, status, meta, actions, bordered rule); narrow stacking, `bordered={false}`, `headingAs` levels, JSX slots and dark tokens.
- Screenshots: `docs/screenshots/page-header/light.png`, `dark.png` (800×260); full gallery `docs/screenshots/gallery/{light,dark}.png` (1100×45660).
- Demo: `gallery/src/demos/page-header.tsx` ("Page header": breadcrumb + title + status badge + meta + Preview / Publish actions with an action log; prefix `demo-pgh-`), gallery card in `gallery/App.tsx`; focused test in `gallery/App.test.tsx`.
- Docs: `docs-site/src/content/api/page-header.{zh,en}.md`.
