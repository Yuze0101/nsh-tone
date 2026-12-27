---
title: Sidebar Nav
description: "ToneSidebarNav — Tone UI's sidebar navigation (bucket B: View + Scroll): group labels, 14pt/500 rows, 10pt-radius active/hover shared-element fills, icon + badge pill + turning chevron, collapsible submenu (base Collapsible spring reveal, active child auto-expands its parent), collapsed 32pt icon rail (right-side ToneTooltip + right TonePopover flyout), zh/RTL/dark tokens."
order: 80
group: core
---

# Sidebar Nav

`ToneSidebarNav` is Tone's vertical sidebar navigation, composed on NSH from
**View/Text + `nsh/base` Button + `Collapsible` + NSH `Scroll`**. The root is a
hidden-scrollbar `Scroll` (`scrollbar={false}`, `bounces={false}`) with
`role="navigation"` (named `Sidebar navigation` / `侧边导航`; `ariaLabel` /
`accessibilityLabel` override) around a column of groups spaced 16pt apart.

**Groups and rows**: an optional group label (hidden when collapsed) is
13pt/500 `tone-ink-muted` with line height 18, 10pt horizontal inset and 4pt
below; rows within a group sit 2pt apart. Expanded rows are 33pt-tall base
`Button`s with 10/6.5pt padding, 10pt corners, a transparent fill and a
space-between content row with an 8pt gap:

- Leading (`leadingStyle`, relative `zIndex: 1`): a 14pt icon (`icon` as a
  bundled Lucide name renders a 14pt `ToneIcon`, `tone-ink` when active and
  `tone-ink-muted` otherwise; arbitrary JSX renders as given) and a 14pt/500
  single-line truncated label (line height 20; `tone-ink` when active or
  hovered, `tone-ink-secondary` otherwise).
- Trailing (`trailingStyle`): an optional badge pill (6pt radius, `tone-bg-subtle`
  fill, 6/2pt padding, 12pt/500 tabular `tone-ink-secondary`) and an optional
  13pt chevron (1.5 absolute stroke, `tone-ink-faint`; turns to 90° when open
  in LTR and to −90° mirrored in RTL over 240ms `springSnappyFallback`, 120ms
  `out` under reduced motion).

**Active and hover fills**: the active row draws an absolutely positioned
`tone-bg-selected` overlay (10pt radius, continuous corner curve); a hovered
inactive row draws `tone-bg-hover`. Both travel between rows through NSH
`sharedElement` + `sharedTransition` with `SIDEBAR_NAV_SPRING` (`{ type:
"spring", stiffness: 520, damping: 38, mass: 0.9 }`) and mount in place under
reduced or instant motion.

**Parents and children**: an item with non-empty `children` becomes a
disclosure. In expanded mode the parent row exposes `expanded`; pressing it
only toggles the disclosure (no `onSelect`), and the submenu opens through
`nsh/base` `Collapsible` (`reveal` native spring height): `marginStart: 16`,
`marginTop: 2`, 1pt `borderStart` in `tone-border`, `paddingStart: 10` and a 2pt
gap between sub rows. Sub rows are 27pt-tall base `Button`s with 8/4.5pt
padding, 10pt corners, a 13pt/500 single-line truncated label (line height 18)
and an optional plain-text badge at the end (13pt tabular `tone-ink-muted`).
The active sub row uses `tone-bg-selected` + `tone-ink`; inactive rows are
transparent with `tone-ink-secondary` and lift to `tone-bg-hover` + `tone-ink`
on hover; pressing calls `onSelect(sub.id)`. When `activeId` lands on a child
(including controlled updates from outside), the parent auto-expands and shows
the active fill; manually collapsing the active child's parent sticks until
`activeId` changes again. Sub rows carry `accessibilityState.current = "page"`.

**Collapsed rail** (`collapsed`): group labels, row labels, badges, chevrons
and the submenu panel are hidden; the container sets the width and every row is
32pt tall (`controlHMd - 4`), centered, showing only the 14pt icon. Row
`accessibilityLabel` is the item label and leaves keep `current="page"`;
touch platforms get 6pt hit slop to reach 44pt. Leaves wrap in `ToneTooltip`
(right side, `delay={280}`, `wrapperStyle alignSelf: stretch`). Parents hand
their button to `TonePopover`: right side, `align="start"`, `offset={10}`,
192pt wide with 6pt card inset and a 2pt gap, a 13pt/600 `tone-ink-muted`
header (8/4pt padding), and 30pt sub rows (8/6pt padding, 13pt/500, 10pt
corners, active `tone-bg-selected` + ink, hover `tone-bg-hover` + ink, 44pt
touch target). Choosing a sub item calls `onSelect`, clears hover and closes
the flyout; Escape or an outside press closes it; the collapsed parent keeps
the active fill. Expanding the nav closes an open flyout.

```tsx
import { signal } from "nsh";
import { ToneSidebarNav } from "nsh-tone";

function Sidebar() {
  const active = signal("inbox");
  return (
    <ToneSidebarNav
      activeId={active()}
      onSelect={active.set}
      groups={[
        {
          label: "Workspace",
          items: [
            { id: "inbox", label: "Inbox", icon: "bell", badge: 4 },
            {
              id: "projects",
              label: "Projects",
              icon: "layers",
              children: [
                { id: "website", label: "Website" },
                { id: "mobile", label: "Mobile", badge: 2 },
              ],
            },
            { id: "settings", label: "Settings", icon: "settings" },
          ],
        },
      ]}
    />
  );
}
```

## Types

```ts
export interface ToneSidebarNavSubItem {
  id: string;
  label: string;
  badge?: string | number;
}

export interface ToneSidebarNavItem {
  id: string;
  label: string;
  icon?: ToneIconName | JSX.Element;
  badge?: string | number;
  children?: ReadonlyArray<ToneSidebarNavSubItem>;
}

export interface ToneSidebarNavGroup {
  label?: string;
  items: ReadonlyArray<ToneSidebarNavItem>;
}
```

## API — ToneSidebarNav

`ToneSidebarNav` (aliases `SidebarNav`, `SidebarNavProps`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `groups` | `ReadonlyArray<ToneSidebarNavGroup>` | — | Group definitions (reactive); `label` is hidden when collapsed |
| `activeId` | `string` | — | Active row or child id (reactive); a parent whose child is active highlights too |
| `onSelect` | `(id: string) => void` | — | Reports a chosen leaf, sub item or flyout entry; the app owns `activeId` |
| `collapsed` | `Live<boolean \| undefined>` | `false` | Icon-only rail with tooltips and flyouts |
| `ariaLabel` | `string` | `Sidebar navigation` / `侧边导航` | Accessible name of the navigation landmark (wins) |
| `accessibilityLabel` | `string \| null` | — | NSH alias used when `ariaLabel` is unset |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Copy and direction locale; `zh*` switches the landmark name to Chinese; RTL base languages (ar/he/fa/ur/…) set `direction: rtl` on the root and mirror the chevron |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the root `Scroll` style |
| `class` / `className` | `string` | — | Extra classes on the root `Scroll` |
| `testID` | `string` | — | Root `testID`; groups `${testID}-groups`, `-group-${index}`, `-group-label-${index}`; items `${testID}-item-${id}`, `-label`, `-badge`, `-badge-text`, `-icon`, `-chevron`; fills `${testID}-active` / `-hover`; submenu panel `${testID}-sub-${parentId}`, sub rows `${testID}-sub-${subId}`, `-label`, `-badge`; flyouts `${testID}-flyout-${parentId}`, `-header`; tooltips `${testID}-tooltip-${id}` (trigger `-trigger`, bubble label `-label`) |

`ToneSidebarNavSubItem`, `ToneSidebarNavItem` and `ToneSidebarNavGroup` are also
exported as `SidebarNavSubItem`, `SidebarNavItem` and `SidebarNavGroup`.

## Look exports (`looks/sidebar-nav.ts`)

- `SidebarNavLookOptions { collapsed?, rtl?, style? }`, `SidebarNavRowState { collapsed? }`, `SidebarNavTextState { active?, hovered? }`, `SidebarNavSubRowState { active?, hovered?, flyout? }`
- `SIDEBAR_NAV_SPRING = { type: "spring", stiffness: 520, damping: 38, mass: 0.9 }`
- `sidebarNavLook(options)` returns: `collapsed`; `rtl`; `rootStyle` (root
  direction + column + merged `style`); `groupsStyle` (16pt gap, 100% width);
  `groupStyle` (gap 4); `groupLabelWrapStyle` (10/4pt); `groupLabelStyle`
  (13pt/500, line height 18, muted); `itemsStyle` (gap 2); `rowStyle(state)`
  (33pt expanded row / 32pt collapsed square, 10pt radius, transparent fill,
  micro colour transition); `rowFocusVisibleStyle` (double-ring focus);
  `rowHitSlop(isCollapsed)` (collapsed rows reach 44pt); `overlayMotion` (true
  for full motion only); `activeSurfaceStyle` / `hoverSurfaceStyle` (absolute
  inset-0, 10pt radius, continuous curve, `tone-bg-selected` / `tone-bg-hover`,
  `pointerEvents: "none"`); `leadingStyle` / `trailingStyle` (relative
  `zIndex: 1`); `iconWrapStyle`; `iconSize` (14); `iconTint(active)`;
  `labelStyle(state)` (14pt/500, line height 20, single-line clipped, hover /
  active ink); `badgeStyle` / `badgeTextStyle` (pill + 12pt/500 tabular);
  `chevronStyle(open)` (14pt box, rotation + RTL mirror, 240ms
  `springSnappyFallback`); `chevronTint`; `chevronSize` (13); `subPanelStyle`
  (16/2pt indent, 1pt `borderStart`, 10pt `paddingStart`, gap 2); `flyoutStyle`
  (6pt inset / gap 2); `flyoutHeaderWrapStyle` (8/4pt); `flyoutHeaderStyle`
  (13pt/600, line height 20, muted); `subRowStyle(state)` (27/30pt row, 10pt
  radius, active/hover/transparent fill, micro transition);
  `subRowFocusVisibleStyle`; `subRowHitSlop(flyout)`; `subLabelStyle(state)`
  (13pt/500, line height 18, single-line clipped); `subBadgeStyle` (13pt
  tabular muted).

## Behavior and accessibility

- **Controlled selection**: `ToneSidebarNav` never mutates `activeId`; pressing
  a leaf, a sub item or a flyout entry only calls `onSelect(id)`. Pressing an
  expanded parent toggles its disclosure without calling `onSelect`. Pressing a
  collapsed parent is handled by the base `Popover` trigger to open or close the
  flyout.
- **Auto-expand**: on mount and whenever `activeId` or `groups` change, every
  parent owning the active child expands. Manually collapsing that parent
  sticks until the next `activeId` / `groups` change; choosing a sub item keeps
  the parent expanded.
- **Accessibility**: the root is `role="navigation"` with a landmark name; rows
  and sub rows are `role="button"`. An active leaf carries
  `accessibilityState.current = "page"`; expanded parents expose
  `aria-expanded` through base `Button`'s `expanded` (collapsed parents report
  `expanded` false/true through the base `Popover` trigger). Collapsed rows set
  an explicit `accessibilityLabel` (the item label); expanded rows compose
  their name from visible text and badge (e.g. `Inbox 4`, `Billing Pro`);
  text inside a custom JSX icon joins the name (e.g. `A Docs`). Active and
  hover fills are hidden from screen readers (`accessible={false}`,
  `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`).
  The submenu has no string `aria-controls` id (NSH `accessibilityControls`
  accepts `ViewRef`, not a string id); `expanded` carries the state.
- **Keyboard and focus**: base `Button` supplies Tab focus, Enter/Space
  activation and the double-ring focus halo (`focusRing()`); base `Popover`
  supplies Escape dismissal; base `Collapsible`'s native spring reveal turns
  off under reduced motion and drops its content after closing.
- **Tooltips**: hovering a collapsed leaf shows a right-side `ToneTooltip`
  after about 280ms (default 6pt offset, 8pt margin); leaving hides it and the
  tooltip never blocks row presses.
- **Touch**: collapsed rows and every sub row (expanded panel and flyout) carry
  hit slop widening the 32/27/30pt targets to 44pt; expanded main rows keep
  their 33pt layout without slop.
- **Theme and locale**: every colour comes from `tone-*` tokens; `locale`
  starting with `zh` switches the landmark name; RTL base languages set
  `direction: rtl` on the root so logical indent / `borderStart` /
  `paddingStart` mirror automatically, and the chevron flips with
  `rotate(-90deg) scaleX(-1)` open / `scaleX(-1)` closed.

## Measurements (900pt desktop, linux platform, light)

- Expanded basic nav (240pt wide, Workspace with four rows + Manage with two,
  Inbox active, Projects with children): root `role="navigation"` named
  `Sidebar navigation`; root 240×253; all six rows 33pt tall with 10pt corners;
  Inbox named `Inbox 4` with `current="page"`; Projects named `Projects`,
  `expanded: false`, no `current`; Billing named `Billing Pro`.
- Active fill `#09090b0f`, corners `[10,10,10,10]`, sharing Inbox's x/y; hovering
  Members shows a `#09090b0a` fill at the row's y and lifts its label from
  `#323236ff` to `#09090bff`, reverting `#323236ff` when leaving; hovering the
  active row shows no hover fill.
- Group labels 13pt/500, line height 18, `#505056ff`; row labels 14pt/500, line
  height 20, active `#09090bff` / inactive `#323236ff`; icons 14×14 (at row x+10,
  label x = row x+32); badge pill `#fafafaff`, radius 6, 19×20, text 12pt/500
  `#323236ff`; the Projects chevron is 14×14 to the right of the badge.
- Pressing Members logs `active members · log select members`, moves the active
  fill to the Members row, sets Members `current="page"`, clears Inbox's
  `current` and swaps their label colours.
- Nested (Projects with Website / Mobile 2, initial `activeId="mobile"`): parent
  `expanded: true`, no `current`; Mobile sub row named `Mobile 2` with
  `current="page"`; active fill shares the parent row's y. The submenu panel
  sits at parent x+16, 224 wide and 56 tall; sub rows at panel x+11, 213 wide
  and 27 tall. Active sub row fill `#09090b0f`, inactive transparent, hover
  `#09090b0a`; sub labels 13pt/500, line height 18, active `#09090bff` /
  others `#323236ff`; sub badges 13pt `#505056ff`. Pressing the parent gives
  `expanded: false`, keeps log `none` and unmounts the panel; setting
  `activeId="website"` from outside re-expands it (`expanded: true`, Website
  `current="page"`, Mobile no `current`) and swaps the fills; pressing Website
  logs `select website`; collapsing the parent again and switching to Mobile
  from outside re-expands it.
- Collapsed rail (60pt wide): root 60×216; Inbox row 60×32 with a 60×32
  `#09090b0f` fill; group labels, row labels and badges are not rendered; Inbox
  reports `name`/`label` `Inbox` and `current="page"`; Projects reports
  `Projects` with `expanded: false` (`true` while its flyout is open). Hovering
  Members shows a 60pt-wide `#09090b0a` fill and, after 280ms, a right-side
  tooltip reading `Members` at root right + 6, fill `#ffffffff`, edge
  `#e8e8ebff`, radius 6. Pressing Projects opens its flyout at root right + 10,
  192 wide, header `Projects` 13pt/600 `#505056ff`; sub rows are 30 tall with a
  transparent inactive fill, hovering Website gives `#09090b0a` + label
  `#09090bff`. Pressing Mobile logs `active mobile · log select mobile`, closes
  the flyout, leaves Projects `expanded: false`, moves the 60×32 active fill to
  the Projects row and leaves the parent without `current`; reopening shows
  Mobile with `#09090b0f`, label `#09090bff` and `current="page"` while Website
  stays transparent; Escape closes the flyout. Pressing collapsed leaves Inbox
  and Members selects and logs them.
- Chinese landmark `侧边导航`; RTL (`locale="ar"` with explicit
  `ariaLabel="التنقل الجانبي"`) takes `ariaLabel`, puts the Inbox label's x
  greater than its badge's x (mirrored content) and keeps the `#09090b0f`
  active fill; a custom JSX icon `A` renders and the Docs row is named
  `A Docs` with `current="page"`.
- Dark: root fill `#0a0a0bff`, active fill `#ffffff1a`, active label `#fafafaff`,
  inactive `#d4d4d8ff`, group label `#b4b4baff`, badge fill `#121213ff`, badge
  text `#d4d4d8ff`, active sub row `#ffffff1a` with label `#fafafaff`, hover fill
  `#ffffff11`; switching back restores the `#09090b0f` active fill.
- Narrow (390pt, 16pt root padding → 358 content): the nav is 358 wide; the very
  long Inbox label stays one line at height 20 within the row's right edge (row
  358 wide) while the accessible name keeps the full text; the submenu panel is
  342 wide (358−16) and sub rows 331 (further minus the 1pt border and 10pt
  padding); pressing Website updates the status to `active website`.

## Differences from Tone

- **No Framer Motion / LayoutGroup**: Tone animates active and hover fills
  between rows with `motion` `layoutId` + `LayoutGroup` spring layout; NSH Tone
  uses `sharedElement` + `sharedTransition` (`SIDEBAR_NAV_SPRING`) for the same
  spring travel and mounts them in place under reduced/instant motion (no
  travel). The chevron rotation is a CSS `transform` transition with
  `springSnappyFallback` (240ms, 120ms `out` under reduced motion) instead of a
  Framer spring.
- **Submenu reveal**: Tone wraps a div in `ToneCollapse` (`unmountOnExit`); NSH
  Tone uses `nsh/base` `Collapsible`'s native spring `reveal` (the base turns
  the spring off under reduced motion) and drops the content after closing. The
  visual indent, start border, gaps and sub-row styling match.
- **Layout / scrolling**: Tone's root is a bare `<nav>`; NSH Tone's root is a
  vertical hidden-scrollbar `Scroll` (`scrollbar={false}`, `bounces={false}`)
  around the 16pt group column so tall rails scroll inside a constrained frame;
  no fading edges.
- **Hover implementation**: Tone uses a Framer shared hover fill on main rows
  and CSS `hover:` on sub rows; NSH Tone drives main rows with a shared signal
  fill and writes the same `hoveredId` for sub-row keys, giving deterministic
  `tone-bg-hover` + ink labels with the same micro colour transition.
- **Flyout and tooltips**: Tone wraps the whole collapsed rail in
  `ToneTooltipProvider` (280ms delay / 80ms close delay); NSH Tone passes
  `delay={280}` to each collapsed leaf's `ToneTooltip` (base Tooltip default
  close) and controls the flyout with `TonePopover` (right, `offset=10`, 192
  wide, 6pt inset / 2pt gap).
- **Accessibility differences**: Tone sets `aria-controls={subGroupId}` on
  expanded parents; NSH `accessibilityControls` only accepts `ViewRef`, not a
  string id, so `aria-controls` is omitted while `expanded` stays. Collapsed
  parents get `aria-expanded` false/true automatically from the base `Popover`
  trigger (Tone omits it there); sub rows use stable `testID`s instead of
  `data-slot`. Sub menu panels, tooltips and flyouts expose fuller test and
  screen-reader hooks.
- **RTL**: Tone uses logical classes (`ms-4`, `border-s`, `ps-2.5`) plus
  `tone-rtl-flip`; NSH Tone sets `direction: rtl` on the root, uses logical
  `marginStart` / `paddingStart` / `borderStart*`, and combines
  `rotate(-90deg) scaleX(-1)` for the mirrored chevron.
- **Other**: adds `ariaLabel` / `accessibilityLabel`, a reactive `locale`
  (`Live`), `style` / `class` / `className`, a reactive `collapsed` `Live`, and
  full derived `testID`s; `icon` accepts `ToneIconName` or JSX (Tone takes a
  ReactNode); `badge` accepts `string | number` on main and sub items; no ref
  forwarding and no `key` prop.
