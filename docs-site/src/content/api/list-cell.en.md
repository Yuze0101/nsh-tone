---
title: List Cell
description: "ToneListGroup and ToneListCell — Tone UI's iOS Inset Grouped / Settings list (bucket B: View + Text with base Link): an inset `.tone-card` (or plain rail) group with 13pt muted header/footnote and hairline dividers between rows, and 40/52/64pt-density rows with optional 32×32 leading tile, 15pt/500 title + 13pt/400 muted description (truncate or wrap), 14pt tabular value, custom trailing sibling and 15pt chevron; interactive rows stretch a transparent absolute action layer (View button or safe-href Link) with hover/active fills and focus ring, destructive danger-ink, 45% disabled, RTL mirroring, zh/en-neutral tokens."
order: 99
group: core
---

# List Cell

`ToneListGroup` and `ToneListCell` are Tone's iOS Inset Grouped / Settings
list container and row, composed on NSH from **View/Text + base `Link` +
ToneIcon** (bucket B).

**`ToneListGroup`** stacks an optional header, the items surface and an
optional footnote with 6pt vertical rhythm, full width and `minWidth: 0`.
The header is 13pt/500 muted ("Account" in the sample), the footnote 13pt/400
muted; both are inset 14pt and accept a string (styled Text) or JSX (rendered
as given inside a 14pt-inset wrapper). The items surface is either:

- **Inset** (default): a `.tone-card` surface — `tone-bg-card`, 1pt
  `tone-border`, 16pt continuous corners, `shadowCard`, clipped.
- **Plain**: edge-to-edge `tone-bg-surface` with 1pt `tone-border-subtle`
  top and bottom rails and no rounding.

Rows given as children are separated by 1pt `tone-border-subtle` dividers
(inserted between siblings; no divider before the first or after the last).

**`ToneListCell`** is a relative flex row with 12pt gaps, `position:
relative`, density-driven padding and a minimum height:

| Density | Min height | Padding (start/end, top/bottom) |
|---|---|---|
| `compact` | 40pt | 14pt / 6pt |
| `default` | 52pt | 16pt / 10pt |
| `spacious` | 64pt | 16pt / 14pt |

Parts, left to right (mirrored under `rtl`):

- **Leading icon**: optional 32×32 centered tile; `iconSurface` (default
  `true`) gives it a `tone-bg-subtle` fill and 10pt radius. `iconSurface={false}`
  leaves it transparent for avatars/radios. Content is any JSX.
- **Body**: flexing column with 2pt vertical padding. Title is 15pt/500
  `tone-ink` (or `tone-danger-ink` when destructive), 22.5pt line height
  (20.63pt snug when wrapped); description 2pt below is 13pt/400 muted,
  19.5pt line height (21.13pt relaxed when wrapped). Without `wrap` both are
  single-line truncated; with `wrap` they flow freely. Strings use the styled
  Text; JSX renders as given.
- **Trailing cluster**: non-shrinking row with 6pt gaps. Value is 14pt/400
  tabular muted, end-aligned, capped at 140pt (180pt when wrapped), single
  line unless wrapped. A custom `trailing` slot sits beside it (pointer-active
  sibling so controls like buttons/switches work without nesting in the
  action). A 15pt `chevron-right` glyph (1.5 stroke, absolute stroke width)
  shows by default when the row is interactive and has no trailing slot
  (`showChevron` overrides); it is `tone-text-faint`, turns
  `tone-text-secondary` and shifts 2pt toward the end while the action layer
  is hovered, and mirrors with `scaleX(-1)` under `rtl`.

**Interactive action layer**: when `onClick` is set or `href` sanitizes to a
safe URL (same rule as `sanitizeBreadcrumbHref`: hash/query/relative/root
paths plus `http`/`https`/`mailto`/`tel`), and not disabled, the row stretches
a transparent absolute layer over its bounds under the content:
`role="button"` View for `onClick`, or an NSH base `Link` (`openWith="system"`)
for a safe `href` (a Link also calls `onClick` on press). It takes
`tone-bg-hover` while hovered, `tone-bg-active` while pressed and the double
focus ring. Everything except the custom `trailing` slot is pointer-transparent
above it. A safe `href` is ignored while disabled; `onClick` still renders a
disabled action so the row reports disabled (`ERR_NSH_TEST_DISABLED` on
press). Unsafe hrefs are dropped (unless `onClick` exists, which renders the
button). `destructive` colors the title and (for ToneIcon callers) the
leading glyph `tone-danger-ink`; `disabled` dims the whole row to 45% opacity
and marks it disabled.

```tsx
import { signal } from "nsh";
import { ToneIcon, ToneListCell, ToneListGroup, toneColor } from "nsh-tone";

function Settings() {
  const deletes = signal(0);
  return (
    <ToneListGroup title="Account" footer="Changes sync instantly">
      <ToneListCell
        title="Profile"
        description="Name, photo and preferences"
        value="Ada"
        leadingIcon={<ToneIcon name="settings" size={16} tint={toneColor("tone-ink-secondary")} />}
        onClick={() => openProfile()}
      />
      <ToneListCell
        title="Notifications"
        trailing={<ToneButton label="Edit" size="xs" variant="secondary" onPress={edit} />}
        onClick={() => openNotifications()}
      />
      <ToneListCell
        title="Delete account"
        destructive
        onClick={() => deletes.update((n) => n + 1)}
      />
    </ToneListGroup>
  );
}
```

## API — ToneListGroup

`ToneListGroup` (alias `ListGroup`, type `ListGroupProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string \| JSX.Element` | — | Header above the items (13pt/500 muted when a string) |
| `footer` | `string \| JSX.Element` | — | Footnote below the items (13pt/400 muted when a string) |
| `variant` | `"inset" \| "plain"` | `"inset"` | Rounded card surface or edge-to-edge plain rails |
| `rtl` | `boolean` | `false` | Right-to-left layout direction (NSH addition) |
| `children` | `JSX.Element` | — | Rows; 1pt dividers are inserted between siblings |
| `accessibilityLabel` | `string \| null` | string title | Reader name for the group landmark (NSH addition) |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | Merged over the root stack |
| `class` / `className` | `string` | — | Extra root classes |
| `testID` | `string` | — | Root testID; parts `-title`, `-items`, `-footer`, `-divider-${index}` |

## API — ToneListCell

`ToneListCell` (default export of the module; alias `ListCell`, type
`ListCellProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string \| JSX.Element` | required | Primary label (string: 15pt/500 ink, truncated unless wrapped) |
| `description` | `string \| JSX.Element \| null` | — | Supporting line (string: 13pt/400 muted); empty/missing hides it |
| `value` | `string \| number \| JSX.Element` | — | Trailing value (string/number: 14pt tabular muted, end-aligned, capped) |
| `leadingIcon` | `JSX.Element` | — | Leading glyph/content in the 32×32 tile |
| `iconSurface` | `boolean` | `true` | Subtle fill + 10pt radius behind the leading icon |
| `trailing` | `JSX.Element` | — | Custom trailing slot rendered as a pointer-active sibling |
| `wrap` | `boolean` | `false` | Multi-line wrapping for title/description and wider value cap |
| `density` | `"compact" \| "default" \| "spacious"` | `"default"` | Row height/padding preset (unknown values fall back to default) |
| `showChevron` | `boolean` | interactive & no trailing | Disclosure chevron override |
| `destructive` | `boolean` | `false` | Danger-ink title styling |
| `disabled` | `boolean` | `false` | 45% opacity, action disabled |
| `href` | `string` | — | Destination; safe URLs render a base `Link` action layer |
| `onClick` | `() => void` | — | Row action handler (button layer, or alongside a Link) |
| `haptic` | `boolean` | `true` | Accepted for parity; NSH has no haptic engine (no-op) |
| `rtl` | `boolean` | `false` | Right-to-left layout and chevron mirroring (NSH addition) |
| `accessibilityLabel` | `string \| null` | string title | Action reader name override (NSH addition) |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | Merged over the row |
| `class` / `className` | `string` | — | Extra root classes |
| `testID` | `string` | — | Root testID; parts `-action`, `-leading`, `-body`, `-title`, `-description`, `-trailing-wrap`, `-value`, `-trailing`, `-chevron` |

## Look exports (`looks/list-cell.ts`)

- Types: `ToneListCellDensity = "compact" | "default" | "spacious"`,
  `ToneListGroupVariant = "inset" | "plain"`, `ListCellDensityMetrics {
  minHeight, paddingHorizontal, paddingVertical }`,
  `ListGroupLookOptions { variant?, rtl?, style? }`,
  `ListCellLookOptions { density?, interactive?, disabled?, destructive?,
  wrap?, iconSurface?, rtl?, style? }`.
- Constants: `LIST_CELL_DENSITIES` (compact 40/14/6, default 52/16/10,
  spacious 64/16/14).
- Pure helpers:
  - `resolveListCellDensity(density?)` — known density or `"default"`;
  - `listCellDensityMetrics(density?)` — metrics for the resolved density;
  - `resolveListCellInteractive(disabled, hasAction)` — `!disabled &&
    hasAction`;
  - `shouldShowListCellChevron(showChevron, interactive, hasTrailing)` —
    explicit value wins, else `interactive && !hasTrailing`.
- `listGroupLook(options)` returns: `variant`, `rtl`, `rootStyle`
  (full-width column, 6pt gap, `direction` from `rtl`, merged `style`),
  `titleStyle` (14pt inset, 13/500, line height 19.5, muted),
  `titleWrapStyle`, `footerStyle` (14pt inset, 13/400, line height 19.5,
  muted), `footerWrapStyle`, `itemsStyle` (inset card tokens or plain rails),
  `dividerStyle` (1pt `tone-border-subtle`).
- `listCellLook(options)` returns: `density`, `metrics`, `rootStyle`
  (relative row, 12pt gap, density padding/min-height, `direction`, 45%
  disabled, opacity transition, merged `style`), `actionStyle` (absolute
  inset 0, zIndex 0, `background-color` transition), `actionHoverStyle`,
  `actionActiveStyle`, `actionFocusVisibleStyle`, `leadingStyle` (32×32 tile,
  zIndex 10, `pointerEvents: "none"`, optional subtle fill + 10pt radius),
  `bodyStyle` (flex 1 column, 2pt vertical padding, zIndex 10,
  `pointerEvents: "none"`), `titleStyle` (15/500 ink or danger-ink, line
  height 22.5 or snug 20.63, single line unless wrap), `titleWrapStyle`,
  `descriptionStyle` (13/400 muted, marginTop 2, line height 19.5 or relaxed
  21.13), `descriptionWrapStyle`, `valueStyle` (14/400 lh 21 tabular muted,
  maxWidth 140/180, end-aligned, `pointerEvents: "none"`), `valueWrapStyle`,
  `trailingGroupStyle` (row, 6pt gap, zIndex 10, `pointerEvents:
  "box-none"`), `trailingSlotStyle` (`pointerEvents: "auto"`),
  `chevronTint(hovered)`, `chevronStyle(hovered)` (2pt hover shift via
  `transform`; `scaleX(-1)` + shift under RTL).

## Behavior and accessibility

- **Group**: root is `role="group"` with `accessibilityLabel` (defaults to a
  non-empty string title). Header/footer strings render as Text; JSX renders
  inside a padded View. Dividers are separate 1pt Views marked
  `accessibilityElementsHidden`, inserted between non-null children.
- **Action layer**: `onClick` renders `<View role="button" disabled={disabled}
  onPress>`; a safe `href` (when not disabled) renders base `Link` with
  `openWith="system"` and `onPress={handleActivate}`. Buttons handle Return /
  Space natively; the Link exposes the link role. Accessibility name is
  `accessibilityLabel` (non-empty) or a non-empty string title; description is
  a non-empty string description. JSX titles/descriptions have no automatic
  name/description — provide `accessibilityLabel`.
- **Trailing isolation**: the action layer sits at zIndex 0; leading/body/
  value/chevron are at zIndex 10 with pointer events off, while the custom
  trailing slot is zIndex 10 with pointer events auto. A trailing ToneButton
  receives its own press without firing the row action.
- **Hover**: the action's `onMouseEnter`/`onMouseLeave` also drive the
  chevron hover tint/shift (faint → secondary, ±2pt). Pressing shows
  `tone-bg-active`; keyboard focus shows the double focus ring.
- **RTL**: `rtl` sets `direction: "rtl"` on both group and cell roots (pass it
  to both, calls do not inherit it automatically across components) and
  mirrors the chevron; row children lay out right-to-left (leading on the
  right, trailing on the left).
- **Light/dark**: inset card `#ffffffff` → `#171719ff`, border `#e8e8ebff` →
  `#262629ff`, card shadow 2 layers → 1 layer; plain/divider hairlines
  `#e8e8ebff` / `#09090b0e` → `#ffffff0f`; titles `#09090bff` → `#fafafaff`;
  muted labels/descriptions/values `#505056ff` → `#b4b4baff`; destructive
  `#bf2328ff` → `#ff9592ff`; leading tile `#fafafaff` → `#121213ff`;
  action hover `#09090b0a` → `#ffffff11`.

## Measurements (900×1400 viewport, 380pt column, linux pointer platform)

- Inset group: root 380×503 at x=20, y=51; title 380×19; items 380×452 at
  y=76 (`.tone-card` 16pt corners, 1pt border, 2-layer shadow); dividers
  378×1 at x=21 (inside the 1pt border); footer 380×20 at y=534. Group title
  13/500 line height 19.5 `#505056ff`; footer 13/400 line height 19.5
  `#505056ff`.
- Default cell with description + value: 378×68 at x=21, y=77; action layer
  exactly the same 378×68; 32×32 leading tile at x=37, y=95
  (`#fafafaff`, 10pt corners); title 245×23 at x=81, y=89 (15/500, line
  height 22.5, `#09090bff`); description 245×19 at y=114 (13/400, line
  height 19.5, `#505056ff`); value 24×21 at x=338, y=101 (14/400, line
  height 21, `#505056ff`); chevron 15×15 at x=368, y=104. Action button
  label/name "Profile", description "Name, photo and preferences".
- Trailing row: 378×68 at y=146 with the xs secondary "Edit" button 55×28 at
  x=328, y=166; no chevron by default. Non-interactive "Plan" row 378×52 with
  no action and no chevron. Safe-href row renders a link action named "Help
  center" with description "Opens the docs"; unsafe `javascript:` href
  renders neither action nor chevron.
- Destructive title `#bf2328ff`; disabled row opacity 0.45, action disabled
  (`ERR_NSH_TEST_DISABLED` on press, no log).
- Plain group: items background `#ffffffff`, border widths `[1, 0, 1, 0]`
  with `#09090b0e` top/bottom, no corner radii. Compact row 380×40 at y=594;
  spacious row with description/icon 380×76 at y=635 (content exceeds the
  64pt minimum); flat icon tile 32×32 with no fill at x=352 (RTL leading on
  the right), title 232×23 at x=108, value 39×21 at x=57; wrapped row 380×193
  with title > 40pt tall and description > 30pt tall.
- Hover: action layer transparent at rest, `#09090b0a` after `hover`, cleared
  on leave. Dark hover `#ffffff11`. Custom JSX title/description/value render
  as given; avatar cell with `iconSurface={false}` has no tile fill and no
  chevron when `showChevron={false}`.

## Differences from Tone

- **No haptics**: `haptic` is accepted (default `true`) but NSH has no haptic
  engine, so row activation does not trigger feedback.
- **Action layer**: Tone renders an HTML `<button>`/`<a>` with
  `aria-labelledby`/`aria-describedby`; NSH uses a stretched absolute
  `View role="button"` or base `Link` and carries the name/description
  directly (`accessibilityLabel`/`accessibilityDescription` from a string
  title/description). No `forwardRef`, DOM rest spread, `data-slot`,
  `data-density`, `data-tone-list-cell` or `type="button"` attributes;
  NSH adds `style`, `rtl`, `accessibilityLabel`, `testID` and reactive
  (`Live`) density/flags.
- **Chevron hover**: Tailwind `group-has-[>[data-slot=list-cell-action]:hover]`
  selectors are replaced by a hovered signal fed from the action's mouse
  enter/leave handlers; the 2pt shift is a `transform` string (unsupported
  `translateX` style avoided) and RTL mirrors with `scaleX(-1)`. Focus uses
  the library `focusRing()` rather than Tone's outline.
- **Leading icon tint**: Tone colors the leading wrapper and lets SVG
  `currentColor` inherit (`secondary` / `danger-ink`). NSH custom JSX does
  not inherit a wrapper color; pass the tint to `ToneIcon` (or your glyph)
  yourself. The tile fill/radius remain automatic.
- **RTL**: Tone uses logical `text-start`/`text-end` and composed RTL
  selectors from an ambient `dir`; NSH exposes an explicit `rtl` prop on both
  group and cell (set it on both) and lays the row out with `direction:
  "rtl"` plus a mirrored chevron.
- **Text wrapping and JSX**: title/description strings use NSH's
  `numberOfLines` truncation and explicit line heights (22.5/19.5, snug
  20.63, relaxed 21.13); JSX title/description/value render as given (wrap and
  caps apply only to the wrapper/string paths). Group header/footer JSX
  renders in a 14pt-inset View.
- **Dividers**: rendered as explicit 1pt Views between children rather than
  Tailwind `divide-y`, so they are inspectable and hidden from accessibility.
