---
title: Sticky Action Bar
description: "ToneStickyActionBar — Tone UI's mobile bottom action bar (bucket B: View + ToneButton + Overlay): a bar-glass surface with 1pt rail top, safe padding and a 672pt-max centered row pairing 44pt-min icon buttons (17pt glyph, 13pt/500 label in secondary/accent ink, dot/count/99+ badges, 0.98 press, hover fill, 45% disabled), an optional summary block and equal-width md CTA buttons (primary/secondary/accent/destructive, loading/disabled); fixed docks through Overlay above the software keyboard, sticky/static render in flow; zh/en region label, RTL direction and badge mirroring, light/dark tokens."
order: 100
group: core
---

# Sticky Action Bar

`ToneStickyActionBar` is Tone's mobile bottom action bar for commerce, booking
and detail pages, composed on NSH from **View/Text + ToneIcon + ToneButton +
`Overlay`** (bucket B).

**Surface**: a `glassSurfaceLook("bar")` bar — bar glass fill, backdrop blur
(18px, 140% saturate), bar shadow — with a 1pt `tone-rail` top hairline, 8pt
top padding, start/end `max(14pt, safe-*)` and bottom `max(10pt, safe-bottom)`
padding, square corners and full width. Content sits in a centered column
capped at 672pt (`max-w-2xl`), laid out as a row with `space-between` and a
10pt gap.

**Leading group** (rendered when `icons` is non-empty or `summary` is set):
a non-shrinking row with 4pt gaps holding:

- **Icon buttons**: 44pt-min square touch targets (10pt corners, 6pt
  horizontal padding), stacked icon + label with 2pt gap, hover
  `tone-bg-hover`, press scale 0.98, double focus ring, 45% opacity and
  disabled state when `disabled`. Labels are 13pt/500 with 13pt line height,
  capped at 80pt and truncated, in `tone-accent-ink` when `active` else
  `tone-text-secondary`; `active` also sets `accessibilityState.pressed`.
  Icons accept a bundled Lucide name (rendered as a 17pt ToneIcon, 1.5 stroke,
  absolute stroke width and tinted by active state) or custom JSX (as given).
  Badges: `true` draws an 8pt accent dot; numbers above 99 show `"99+"`; other
  numbers/strings show a pill (16pt min, 4pt side padding, pill radius) with
  12pt/600 on-accent tabular text at 12pt line height. Badges sit on
  `tone-accent-solid` at -6pt top and -8pt on the end side (right in LTR, left
  under `rtl`).
- **Summary**: an optional JSX block in a shrinkable 6pt-inset box (a price,
  count, etc.).

**Trailing actions**: a flexing end-aligned row with an 8pt gap holding the
required `primaryAction` and optional `secondaryAction` — equal-width md
`ToneButton`s (`flex: 1`, `min-width: 0`) for a width-locked pair, with a
single button filling the row. Variants are restricted to `primary`,
`secondary`, `accent` and `destructive` (default `"primary"` for the primary
slot and `"secondary"` for the secondary slot); `loading` shows the button
spinner and blocks presses, `disabled` dims (45%) and blocks. Buttons have
44pt min height on touch platforms.

**Positioning**:

- `"fixed"` (default): the bar is docked through an NSH `Overlay` at
  `left: 0; right: 0; bottom: keyboardFrame().height` so it sits above the
  software keyboard and spans the window bottom.
- `"sticky"`: rendered in flow with `position: "sticky"`, `bottom: 0` and
  `zIndex: tone-z-dock` (40) inside a scrolling container.
- `"static"`: rendered in flow with `position: "relative"` for embedded
  previews.

```tsx
import { signal } from "nsh";
import { ToneStickyActionBar } from "nsh-tone";

function ProductBar() {
  const liked = signal(false);
  const cart = signal(2);
  return (
    <ToneStickyActionBar
      icons={[
        { id: "save", label: "Save", icon: "heart", active: liked(), onClick: () => liked.set(!liked()) },
        { id: "bag", label: "Bag", icon: "layers", badge: cart(), onClick: openBag },
      ]}
      summary={<Price value={24} />}
      secondaryAction={{ label: "Add to Bag", onClick: addToBag }}
      primaryAction={{ label: "Buy Now", onClick: checkout }}
    />
  );
}
```

## API — ToneStickyActionBar

`ToneStickyActionBar` (default export; alias `StickyActionBar`, type
`StickyActionBarProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `icons` | `ReadonlyArray<ToneStickyActionIcon>` | `[]` | Leading icon actions (44pt touch targets) |
| `summary` | `JSX.Element` | — | Leading price/summary block beside the icons |
| `primaryAction` | `ToneStickyActionButton` | required | Primary trailing CTA |
| `secondaryAction` | `ToneStickyActionButton` | — | Optional secondary CTA paired beside the primary |
| `position` | `"fixed" \| "sticky" \| "static"` | `"fixed"` | Docked overlay, bottom-sticky in flow, or static in flow |
| `haptic` | `boolean` | `true` | Accepted for parity; NSH has no haptic engine (no-op) |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | Region copy locale (`zh*` → "底部操作栏") |
| `rtl` | `boolean` | `false` | Right-to-left row and badge end side (NSH addition) |
| `accessibilityLabel` | `string \| null` | localized | Region name override (NSH addition) |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | Merged over the bar root (NSH addition) |
| `class` / `className` | `string` | — | Extra bar classes |
| `testID` | `string` | — | Root/region testID; parts below |

`ToneStickyActionIcon`: `{ id: string; label: string; icon: ToneIconName |
JSX.Element; badge?: number | string | boolean; active?: boolean; disabled?:
boolean; onClick?: () => void }`.

`ToneStickyActionButton`: `{ label: string; onClick?: () => void; loading?:
boolean; disabled?: boolean; variant?: "primary" | "secondary" | "accent" |
"destructive" }`.

Test id suffixes: `-overlay` (fixed), `-inner`, `-row`, `-leading`,
`-icon-${id}`, `-icon-${id}-glyph`, `-icon-${id}-badge`,
`-icon-${id}-badge-text`, `-icon-${id}-label`, `-summary`, `-actions`,
`-secondary`, `-primary`.

## Look exports (`looks/sticky-action-bar.ts`)

- Types: `ToneStickyActionBarPosition` (`fixed`/`sticky`/`static`, built as a
  template type so no bare fixed literal sits in source),
  `ToneStickyActionButtonVariant` (`primary`/`secondary`/`accent`/
  `destructive`), `StickyActionBadgeDisplay = { kind: "none" } | { kind: "dot"
  } | { kind: "text"; text: string }`, `StickyActionBarLookOptions {
  position?, rtl?, style? }`.
- Constants: `STICKY_ACTION_BAR_FIXED` (runtime `"fixed"` spelling),
  `STICKY_ACTION_BAR_MAX_WIDTH = 672`.
- Pure helpers:
  - `resolveStickyActionBarLabel(locale?, accessibilityLabel?)` — non-empty
    override, else "Sticky action bar" / "底部操作栏" (`isChineseLocale`);
  - `resolveStickyActionBarPosition(position?)` — `"sticky"` / `"static"` /
    docked fixed fallback;
  - `resolveStickyActionButtonVariant(variant, fallback)` — one of the four
    CTA variants or fallback;
  - `resolveStickyActionBadge(badge)` — `undefined`/`false` → none; `true` →
    dot; number > 99 → `"99+"`; any other value → `String(value)` text.
- `stickyActionBarLook(options)` returns: `position`, `isFixed`, `rtl`,
  `overlayStyle` (left/right 0, bottom keyboard height),
  `rootStyle` (bar glass + top rail + safe padding + direction + mode
  position + merged `style`), `innerStyle` (100% width, maxWidth 672,
  centered, minWidth 0), `rowStyle` (row, space-between, gap 10),
  `leadingStyle` (row, gap 4, shrink 0), `iconButtonStyle` (min 44×44,
  column, gap 2, radius md 10, paddingHorizontal 6, press transition),
  `iconButtonHoverStyle`, `iconButtonActiveStyle` (scale 0.98),
  `iconButtonFocusVisibleStyle`, `iconDisabledStyle` (opacity 0.45),
  `iconGlyphStyle` (relative centering anchor), `glyphBoxStyle`, `iconSize`
  (17), `iconTint(active)`, `iconLabelStyle(active)` (13/500, line height
  13, maxWidth 80, single line, centered), `badgeStyle(kind, isRtl)` (dot
  8×8 or pill min 16 with padding 4, accent-solid, absolute top -6, side
  -8), `badgeTextStyle` (12/600, line height 12, on-accent, tabular),
  `summaryWrapStyle` (6pt horizontal padding, shrinkable),
  `actionsStyle` (row, gap 8, flex 1, minWidth 0), `actionButtonStyle`
  (flex 1, minWidth 0, touch minHeight 44).

## Behavior and accessibility

- **Region**: the bar root is `role="region"` with the resolved label
  ("Sticky action bar" / "底部操作栏" or `accessibilityLabel`). Fixed position
  wraps the bar in `Overlay` with the same test id suffix `-overlay`; sticky
  and static render the bar directly in flow.
- **Icon buttons**: `role="button"`, disabled View and `focusable` off while
  disabled, `accessibilityLabel` = item label, `accessibilityState.pressed`
  set when `active` is defined (`pressed` reads `"true"`/`"false"`), disabled
  presses reject with `ERR_NSH_TEST_DISABLED` and never call `onClick`.
- **Badges**: dot vs text sampled from `badge`; text pills show `String(n)` or
  `"99+"` above 99; badges update reactively when the `icons` prop changes
  (e.g. cart 2 → 3 after the secondary action). Dot badges have no text node.
- **Actions**: `ToneButton` md with `loading`/`disabled` pass-through; clicks
  while loading/disabled are ignored. Both slots share the row equally; when
  the secondary action is removed the primary widens to the full actions
  width (and a single CTA fills the bar).
- **Hover**: icon buttons take `tone-bg-hover`; the bar itself does not
  change on hover.
- **RTL**: `rtl` sets `direction: "rtl"` so leading moves right and actions
  left, and mirrors the badge to the left corner.
- **Light/dark**: bar `#ffffffd6` → `#0a0a0bd1` (bar glass 0.84 / 0.82
  alpha), top rail `#09090b11` → `#ffffff14`, bar shadow `#09090b0a` →
  `#ffffff0f`; icon label secondary `#323236ff` → `#d4d4d8ff`, active accent
  ink `#09090bff` → `#fafafaff`; hover `#09090b0a` → `#ffffff11`; badge fill
  `#09090bff` → `#fafafaff`, badge text `#ffffffff` → `#0a0a0bff`; primary
  CTA `#09090bff` → `#fafafaff`; accent variant `#09090bff` → `#fafafaff`;
  destructive `#ce2d32ff` → `#c6292eff`.

## Measurements (1000×900 desktop pointer viewport, 640pt preview)

- Docked bar: Overlay and bar at x=0, y=837, 1000×63 (8pt top + 44pt row +
  10pt bottom + 1pt top rail); with `keyboardHeight: 200` both move to y=637
  (900 − 200 − 63). No `-overlay` exists for static/sticky bars.
- Static bar (within a 640pt preview): root 638×63 at x=17, y=130; inner
  x=31, y=139, 610×44; row same. Leading group x=31, width 310, height 44:
  icon buttons Chat x=31, Save x=79, Bag x=127 (44×44 each, 4pt gaps), Alerts
  x=175 width 55 (label wider than 44), More x=234 (44×44); summary x=282,
  59×17 (6pt side padding). Actions x=351, y=145, 290×32; secondary x=351
  and primary x=500, each 141×32 (8pt gap). Single CTA bar width 638, height
  51 (row 32): Continue button 310×32 at x=31, y=214. Sticky mode renders in
  flow at 638×51 (no Overlay), primary label "Sticky CTA".
- Icon button: 10pt corners, 13/500 label at line height 13, secondary
  `#323236ff`; hover fill `#09090b0a`; disabled opacity 0.45 and press
  rejected. Active Save toggles `pressed` true, label color to accent ink.
- Badges: Bag count 16×16 at x=150, y=139 ("2", turning "3" after pressing
  Add to Bag); Alerts dot 8×8 at x=211, y=139 with no text; More 120 shows a
  28×16 "99+" pill at x=245, y=139; fills `#09090bff`, radius 9999, text
  12pt/600 line height 12 `#ffffffff`.
- CTAs: primary default `#09090bff`; secondary default `#ffffffff`; accent
  variant `#09090bff` with 6pt radius, 1pt transparent border and bevel
  shadow; destructive `#ce2d32ff`. Loading or disabled CTA rejects presses
  with `ERR_NSH_TEST_DISABLED` and opacity 0.45 when disabled; removing the
  secondary action widens the primary to 290pt and restores 141pt on return.
- RTL preview (332pt bar content 310): leading group x=653 width 44, actions
  x=387 width 256, badge x=659 (16×16), pressed state true for active Save.
- Region labels: default "Sticky action bar"; zh-CN "底部操作栏"; explicit
  `accessibilityLabel="Continue bar"` overrides. Dark root `#0a0a0bd1`, rail
  `#ffffff14`, shadow `#ffffff0f`, labels `#d4d4d8ff` / active `#fafafaff`,
  hover `#ffffff11`, badges `#fafafaff`/`#0a0a0bff`, accent `#fafafaff`,
  destructive `#c6292eff`.

## Differences from Tone

- **No haptics**: `haptic` is accepted (default `true`) but NSH has no haptic
  engine; icon and CTA presses do not trigger feedback.
- **Positioning**: Tone portals a CSS `fixed` wrapper and tracks the visual
  viewport/keyboard; NSH uses `Overlay` anchored bottom at
  `keyboardFrame().height` (TONE-021 disallows `position: fixed`). Sticky uses
  NSH's `position: "sticky"` style, static is relative.
- **Bar surface**: NSH maps `.tone-glass-bar` to `glassSurfaceLook("bar")`
  (bar glass fill rgba 0.84 light / 0.82 dark, 18px blur with 140% saturate,
  bar shadow) plus the 1pt `tone-rail` top hairline; Tone's CSS also carries
  an opaque paper override and `data-tone-glass-*` markers, which NSH does
  not emit (no glass provider stack).
- **Icons**: Tone takes `React.ReactNode`; NSH accepts a bundled Lucide name
  (17pt ToneIcon with 1.5 stroke, active tint) or custom JSX. Custom JSX does
  not inherit the active/secondary wrapper color in NSH, so pass a tint (or
  use a name) yourself. Badges use the same dot/pill geometry and 99+
  clamp.
- **Buttons**: CTAs reuse the library's `ToneButton` md (variant restricted
  to primary/secondary/accent/destructive, loading/disabled pass-through)
  with flex-fill styles added; on touch a 44pt min-height is applied. No
  `min-w-0 flex-1` HTML span wrapper around the label; label truncation
  follows ToneButton's single-line label.
- **Props and exports**: keeps `icons`, `summary`, `primaryAction`,
  `secondaryAction`, `position`, `haptic`, `locale`, `className`; adds `class`,
  `rtl`, `accessibilityLabel`, `style`, `testID` and reactive (`Live`)
  position/locale/rtl/style. No `forwardRef`, DOM rest spread, `data-tone-*`
  attributes or `useToneVisualViewport` hook.
- **Locale and labels**: uses the library's `isChineseLocale` (any `zh`
  prefix) rather than only `zh`/`zh-tw`; the region label is overridable via
  `accessibilityLabel`.
