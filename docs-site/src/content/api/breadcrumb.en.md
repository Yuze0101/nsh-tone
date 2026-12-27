---
title: Breadcrumb
description: "ToneBreadcrumb — Tone UI's trail navigation (bucket B: View + Link/Button): navigation landmark, 13/14pt wrapping trail, 13pt hairline chevrons mirrored in RTL, safe-href filtering (sanitizeBreadcrumbHref), base Link / Button / static text / current-page aria-current, 4/2pt padded hover/press/focus crumbs, 75% icons, 45% disabled, maxItems≥3 collapsing middle crumbs into a 24pt ellipsis + ToneDropdownMenu menu (onNavigate / onClick / openUrl); every colour from tone-* tokens."
order: 78
group: core
---

# Breadcrumb

`ToneBreadcrumb` is Tone's trail navigation, composed on NSH from **View +
`nsh/base` Link / Button + ToneDropdownMenu**. The root is a `role="navigation"`
landmark (named `Breadcrumb` / `面包屑导航` by default; `ariaLabel` /
`accessibilityLabel` override), wrapping a 4pt-gap horizontal trail: 13pt
`chevron-right` separators in `tone-ink-faint` sit between crumbs (mirrored
horizontally for right-to-left locales; `separator` replaces them with a
custom node).

Crumbs follow Tone's priority:

- The last crumb is the current page: a non-interactive View with
  `accessibilityState.current = "page"`, 13pt/500 `tone-ink` (14pt in md),
  single-line truncated with a `min(240, 60vw)` maximum width.
- Other crumbs whose `href` passes sanitization use `nsh/base` `Link`
  (`role="link"`): only `#hash`, `?query`, `./`, `../`, root paths that are not
  `//`, and `http` / `https` / `mailto` / `tel` are allowed; `javascript:`,
  `data:`, `//host` and the like are rejected. `onClick` still runs on press.
- Crumbs without a safe `href` but with `onClick` use `nsh/base` `Button`
  (`role="button"`).
- Crumbs with neither `href` nor `onClick` are static text
  (`tone-ink-secondary`, no padding or hover).

Interactive crumbs are 4pt horizontal / 2pt vertical padded, 6pt-radius rows in
400 weight: `tone-ink-secondary` at rest, `tone-bg-hover` with `tone-ink` text
on hover, `tone-bg-active` while pressed, a double-ring keyboard focus halo,
and a 44pt touch target via hit slop; `disabled` (an NSH extension) dims to
45% and refuses presses. The optional `icon` accepts a bundled icon name or
any JSX and sits in a shrink-wrapped 75%-strength box (14pt; 15pt in md).

**Collapsing**: when `maxItems` is a number ≥3 and `items.length > maxItems`, the
first crumb stays, the middle collapses into a 24×24 three-dot ellipsis trigger
(`role="button"`, named `More breadcrumbs` / `更多路径`), and the last
`maxItems − 2` crumbs stay. Pressing the ellipsis opens `ToneDropdownMenu`
(`presentation="auto"`: anchored popup on desktop, bottom sheet on touch) with
the hidden crumbs in order (icons kept); choosing one calls its `onClick`
first, otherwise sends its safe `href` to `onNavigate(href, item)`, or calls
NSH `openUrl(href)` when `onNavigate` is absent. As in Tone, `onNavigate` is
only for collapsed middle crumbs.

```tsx
import { ToneBreadcrumb } from "nsh-tone";

function Trail() {
  return (
    <ToneBreadcrumb
      items={[
        { label: "Workspace", href: "#workspace", icon: "folder" },
        { label: "Components", href: "/components", onClick: () => {} },
        { label: "Guides" },
        { label: "Button" },
      ]}
    />
  );
}
```

## Types

```ts
export type ToneBreadcrumbSize = "sm" | "md";

export interface ToneBreadcrumbItem {
  label: string;
  href?: string;
  icon?: ToneIconName | JSX.Element;
  onClick?: () => void;
  /** NSH extension: disables an interactive crumb (45%, refuses presses). */
  disabled?: boolean;
}
```

## API — ToneBreadcrumb

`ToneBreadcrumb` (aliases `Breadcrumb`, `BreadcrumbProps`; default export); also
exports `sanitizeBreadcrumbHref(raw)`:

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneBreadcrumbItem>` | — | Trail from root to current page (reactive when passed a function) |
| `maxItems` | `number` | — | When ≥3 and `items.length > maxItems`, collapses the middle into the ellipsis menu: first + ellipsis + last `maxItems − 2` crumbs |
| `separator` | `JSX.Element` | 13pt `chevron-right` | Custom separator node replacing the default chevron |
| `size` | `"sm" \| "md"` | `"sm"` | 13pt (line height 18) / 14pt (line height 20); separators stay 13pt |
| `onNavigate` | `(href: string, item: ToneBreadcrumbItem) => void` | — | A collapsed middle crumb with a safe `href` was chosen (avoids opening it externally) |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Built-in copy and direction: `zh*` → `面包屑导航` / `更多路径`; RTL base languages (ar, he, fa, ur, …) mirror the chevron |
| `ariaLabel` | `string` | `Breadcrumb` / `面包屑导航` | Overrides the landmark's accessible name (wins) |
| `accessibilityLabel` | `string \| null` | — | NSH alias used when `ariaLabel` is unset |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the root landmark style |
| `class` / `className` | `string` | — | Extra classes on the root landmark |
| `testID` | `string` | — | Root `testID`; crumbs `-item-${index}`, current `-current`, interactive `-link-${index}`, static `-text-${index}`, labels `-label-${index}`, separators `-separator-${index}` / `-separator-ellipsis`, ellipsis `-ellipsis`, menu `-menu` (rows `-menu-crumb-${n}`) |

## Look exports (`looks/breadcrumb.ts`)

- `ToneBreadcrumbSize`, `BreadcrumbLookOptions { size?, rtl?, style? }`
- `breadcrumbLook(options)` returns: `size`; `rootStyle` (`width: "fit-content"`,
  `maxWidth: "100%"`, merged `style`); `listStyle` (row, wrap, centre, gap 4);
  `itemRowStyle` (row, gap 4); `currentStyle` / `currentLabelStyle` (13/14pt,
  line height 18/20, 500, `tone-ink`, `maxWidth = min(240, 60vw)`, single line);
  `staticStyle` / `staticLabelStyle` (400, `tone-ink-secondary`); `linkStyle`
  (4/2pt padding, `radii.sm` 6pt radius, transparent fill, micro colour
  transition); `linkLabelStyle` (400, `tone-ink-secondary`);
  `linkHoverLabelStyle` (`tone-ink`); `linkHoverStyle` (`tone-bg-hover`);
  `linkActiveStyle` (`tone-bg-active`); `linkFocusVisibleStyle` (double-ring
  focus); `linkDisabledStyle` (0.45); `hitSlop` (44pt on touch); `iconStyle`
  (0.75-strength shrink-wrapped box); `iconSize` (14/15); `separatorStyle`
  (shrink-wrapped; `scaleX(-1)` in RTL); `separatorTint` (`tone-ink-faint`);
  `separatorSize` (13); `ellipsisStyle` (24×24, `radii.sm`, gap 2);
  `ellipsisHoverStyle` / `ellipsisActiveStyle` / `ellipsisFocusVisibleStyle`;
  `ellipsisDotStyle` (3×3 dots, `tone-ink-secondary`); `ellipsisHitSlop` (44pt
  touch target).

## Behavior, keyboard and accessibility

- **Landmark and semantics**: the root View is `role="navigation"` with an
  accessible name; base `Link` / `Button` give interactive crumbs
  `role="link"` / `role="button"`, Enter/Space activation and native press
  semantics, with `accessibilityLabel` set to the crumb `label` (icon + text
  still reads the full name); the current-page View sets
  `accessibilityState={{ current: "page" }}`.
- **Safe links**: `sanitizeBreadcrumbHref` strips control characters and trims;
  `#`, `?`, `./`, `../`, single-slash root paths and `http:` / `https:` /
  `mailto:` / `tel:` are accepted; anything else returns `undefined` and the
  crumb falls back to an `onClick` Button or static text.
- **Opening**: visible crumbs use `Link openWith="system"` — external URLs go
  through NSH `openUrl`, paths/anchors are reported by the platform (the web
  renders a link with `href`); app routes can also supply `onClick` or use the
  collapsed menu's `onNavigate`.
- **Collapsed menu**: base `Menu` owns the ellipsis trigger's press (no extra
  `onPress`); `ToneDropdownMenu` provides arrow navigation, typeahead, Enter
  selection, Escape/outside-press dismissal and automatic popover / sheet
  presentation; row `testID`s are `${testID}-menu-crumb-${n}`; choosing a row
  closes the menu and runs its callback.
- **Icons**: bundled names render as ToneIcon (14/15pt, default ink); custom
  JSX renders as given; both sit in a 75%-strength box. Menu row icons also
  accept names or JSX (the `icon` of ToneDropdownMenu, ContextMenu and Menubar
  is now `ToneIconName | JSX.Element`).
- **RTL**: when `locale` (or NSH `locale()`) is a base RTL language the default
  chevron is mirrored with `transform: scaleX(-1)`; a custom `separator` is not
  mirrored automatically.
- **Disabled**: `item.disabled` dims an interactive crumb to 45% and refuses
  presses (`ERR_NSH_TEST_DISABLED`); disabled hidden items are unselectable in
  the menu.
- **Narrow screens**: the trail wraps within the available width; the current
  label is capped at `min(240, 60vw)` and truncated to one line.

## Measurements (900pt desktop, linux platform, light)

- Basic trail (Workspace icon+href, Components custom JSX icon+href, Guides
  static, Button current): root width <860; interactive crumbs 22pt tall (sm:
  13pt, line height 18 + 2/2pt padding), 24pt in md (14pt, line height 20);
  labels 13pt/400 `tone-ink-secondary` `#323236ff`, current 13pt/500
  `tone-ink` `#09090bff`; md label 14pt / line height 20.
- Separators 13×13 in `tone-ink-faint`; an RTL locale (`ar`) renders the trail
  and its separators (the transform is not exposed by `viewStyle`).
- Interactive crumb hover: background `#09090b0a` (`tone-bg-hover`), label
  `#323236ff` → `#09090bff`; restores after leaving. Pressing links runs
  `onClick` (`workspace` / `components`).
- Safe hrefs: `javascript:alert(1)` and `//evil.com` render as buttons
  (`role="button"`) and still call `onClick`; `https://example.com` renders as a
  link (`role="link"`).
- Custom separator replaces the default chevron: default separator test ids
  are absent and the trail text contains `/`.
- Name override: `ariaLabel="You are here"` wins over `accessibilityLabel`.
- Disabled crumbs have opacity 0.45; both link and button presses throw
  `ERR_NSH_TEST_DISABLED`.
- Collapse (6 items, `maxItems=4`): item 0 + ellipsis row + items 4 and 5 are
  shown; hidden items 1–3 are absent. The ellipsis is 24×24,
  `role="button"`, named `More breadcrumbs` (Chinese `更多路径`) with three 3pt
  dots; menu rows `Docs` / `Guides` / `API` appear in order: choosing Guides
  calls `onNavigate("/guides", Guides)` and closes; Docs calls `onClick`; API
  calls `onNavigate("https://example.com/api", API)`. `maxItems=3` on 4 items
  collapses to first + ellipsis + last; `maxItems=2` never collapses.
- Narrow (390pt): root width ≤358; the long trail wraps (the last interactive
  crumb falls below the first); the current label is ≤234 wide (60vw), 18pt
  tall, with `current="page"`.
- Dark: link `#d4d4d8ff`, current `#fafafaff`; hover background `#ffffff11`
  and hovered label `#fafafaff`; switching back restores `#323236ff` /
  `#09090bff` immediately.

## Differences from Tone

- **No `renderLink`**: Tone accepts a SPA link renderer; NSH has no CSS class
  system, so visible crumbs use base `Link` directly (external URLs open via
  the system; the web renders `href`) and app routes use `onClick`; the
  collapsed menu keeps `onNavigate` (the same scope as Tone).
- **Native path opening**: Tone falls back to `window.location.assign(href)`
  for hidden middle crumbs; NSH falls back to `openUrl(href)` (no browser page
  navigation, only system URL opening). Visible relative paths are only
  reported on native platforms; the web base `Link` still carries `href`.
- **Ellipsis glyph**: the 41-icon subset has no `MoreHorizontal`, so the
  ellipsis is three 3pt dots (24×24 button, gap 2, `tone-ink-secondary`) rather
  than a Lucide icon; JSX icons in menu rows rely on the extended `icon` type.
- **RTL**: Tone flips via the `.tone-rtl-flip` class driven by the document
  direction; NSH Tone checks base RTL languages from `locale` / NSH `locale()`
  and applies `transform: scaleX(-1)` to the default chevron; a custom
  `separator` is not mirrored.
- **Disabled crumbs**: Tone has no `disabled`; NSH adds `item.disabled` (45% +
  refused presses + disabled hidden menu rows).
- **Icon forms**: Tone accepts only `ReactNode`; NSH accepts a bundled icon
  name (automatic ToneIcon 14/15) or any JSX.
- **Other**: adds `ariaLabel` / `accessibilityLabel`, `style`, `class` /
  `className`, full derived `testID`s and the `sanitizeBreadcrumbHref` export;
  no ref forwarding, `title` or `data-*`; the current page is always
  non-interactive (as in Tone, even when given `href` / `onClick`).
