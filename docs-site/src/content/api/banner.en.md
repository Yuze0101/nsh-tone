---
title: Banner
description: "ToneBanner — Tone UI's full-width announcement bar (bucket B: View/Text): six semantic tones (neutral/info/success/warning/destructive/danger alias/ai), default/accent/solid variants, sm/md padding, 1pt top and bottom edges with no corners, 15pt glyph + wrapping baseline row of 14pt/600 title and 14pt/400 body, trailing action and 28×28 ghost dismiss, sticky pinning, base Collapsible spring close, controlled/uncontrolled open, alert/region roles (untitled omits role), Chinese dismiss copy and dark tokens."
order: 83
group: core
---

# Banner

`ToneBanner` is Tone's full-width page-level announcement strip (the
`.tone-banner` bar), composed on NSH from **View/Text + `nsh/base`
Collapsible + ToneButton**. The surface is an edge-to-edge horizontal bar:
1pt top and bottom edges (no side edges, `borderRadius: 0`), 16pt horizontal
padding, 6pt (`sm`) or 10pt (`md`, default) vertical padding, a 16pt column gap
and an 8pt row gap because the bar wraps (`flexWrap: "wrap"`), with the leading
row and trailing actions kept on one line until space runs out.

**Leading row**: `flexGrow: 1`, `flexShrink: 1`, `flexBasis: 0`,
`minWidth: 0`, 10pt gap, centred. At the start sits a 15×15pt glyph box
(`flexShrink: 0`, hidden from screen readers): by default it picks a bundled
Lucide glyph by tone (`neutral`/`info` → `info`, `success` → `circle-check`,
`warning` → `triangle-alert`, `destructive` → `circle-alert`, `ai` → `cpu`;
15pt, 1.5 absolute stroke). `icon` may also be another `ToneIconName` (still
tinted by tone) or arbitrary JSX (rendered as given). On `solid` fills the
glyph box is drawn at 90% opacity.

**Copy group**: a wrapping baseline row (`flexDirection: "row"`,
`flexWrap: "wrap"`, `alignItems: "baseline"`, 8pt column gap, 2pt row gap,
`flexGrow: 1`, `flexShrink: 1`, `minWidth: 0`). Title and body sit inline when
they fit each other's line and drop the body onto the next line when they
don't; each text is `flexShrink: 1` with `minWidth: 0` and `maxWidth: "100%"`.

- **Title**: 14pt/600 (`caption`), line height `1.45 × caption` (default 20.3),
  `tone-ink` (`tone-danger-ink` for `destructive`); strings get the Tone style,
  JSX renders as given.
- **Body**: 14pt/400 `tone-ink-secondary`, line height `1.375 × caption`
  (default 19.25, matching Tone's `leading-snug`); strings get the Tone style,
  JSX renders as given.

**Tones** (`tone`): `destructive` is canonical; `danger` is a backward-compatible
alias resolved to `destructive`. All tones share the same paper and differ in
glyph tint, danger edge/title colour and variant fills:

| Tone | Default glyph | Glyph tint | `default` edge / fill | Title colour | `accent` edge / fill | `solid` fill / ink |
|---|---|---|---|---|---|---|
| `neutral` | `info` | `tone-ink-muted` | `tone-border` / `tone-bg-subtle` | `tone-ink` | `tone-border-strong` / `tone-bg-recessed` | `tone-primary` / `tone-ink-on-primary` |
| `info` | `info` | `tone-ink-secondary` | `tone-border` / `tone-bg-subtle` | `tone-ink` | `tone-info-border` / `tone-info-soft` | `tone-primary` / `tone-ink-on-primary` |
| `success` | `circle-check` | `tone-ink-secondary` | `tone-border` / `tone-bg-subtle` | `tone-ink` | `tone-success-border` / `tone-success-soft` | `tone-primary` / `tone-ink-on-primary` |
| `warning` | `triangle-alert` | `tone-warning` | `tone-border` / `tone-bg-subtle` | `tone-ink` | `tone-warning-border` / `tone-warning-soft` | `tone-primary` / `tone-ink-on-primary` |
| `destructive` (`danger`) | `circle-alert` | `tone-danger` | `tone-danger-border` / `tone-bg-subtle` | `tone-danger-ink` | `tone-danger-border` / `tone-danger-soft` | `tone-danger-solid` / `tone-ink-on-danger` |
| `ai` | `cpu` | `tone-ink-secondary` | `tone-border` / `tone-bg-subtle` | `tone-ink` | `tone-border-strong` / `tone-bg-recessed` | `tone-primary` / `tone-ink-on-primary` |

**Variants** (`variant`): `default` uses the subtle paper (destructive swaps to
`tone-danger-border`); `accent` uses the semantic soft fills and edges above;
`solid` fills with `tone-primary` (destructive `tone-danger-solid`), sets a
transparent edge, and draws title/glyph in the on-colour with the body at 90%
opacity. `size="sm"` uses 6pt vertical padding (`md` 10pt).

**Trailing actions**: when `action` or `dismissible` is present, an 8pt-gap
centred non-shrinking row renders: the app's `action` first (custom JSX such as
Undo or Details), then for `dismissible` a ghost close button — `ToneButton`
`size="icon-sm"` (28×28, `x` 14pt glyph, touch hit slop via ToneButton), named
`Dismiss banner` / `关闭横幅` (`zh*` locale). On `solid` fills the button gets a
custom on-colour `x` glyph child so it stays legible. Pressing it sets the
internal `open` to false when uncontrolled (a controlled banner leaves the
display alone), then calls `onOpenChange(false)` and `onDismiss()`.

**Close animation and controlled mode**: without `dismissible` and without an
`open` prop the surface renders directly. With `dismissible` or a controlled
`open`, the surface sits inside a full-width wrapper (`-wrap`) around `nsh/base`
`Collapsible` (`open` + `reveal`): closing clips the height with the native
spring (off under reduced motion) and drops the content once closed; reopening
keeps its inner state. A controlled `open` wins; `defaultOpen` (default `true`)
only seeds the uncontrolled state.

**Sticky**: `sticky` pins the banner to the top of its scroll container
(`position: "sticky"`, `top: 0`, `zIndex: tone-z-sticky` = 20). When the banner
is collapsible the sticky style lives on the `-wrap` wrapper; otherwise it is
merged into the surface.

**Roles and accessibility**: the default role is `alert` for `destructive`,
otherwise `region` whenever a title exists, and **no role** for untitled static
banners (Tone defaults to `note`, but NSH `AccessibilityRole` has no `note`, so
it is omitted). A string title names the landmark (`accessibilityLabel` wins);
a JSX title keeps the localized fallback name `Announcement banner` /
`系统通知横幅`. `role="alert" | "region" | "status" | "none"` overrides the
default. The glyph box is hidden from screen readers; the dismiss button is a
base Button via ToneButton (focus, Enter/Space and focus ring).

```tsx
import { ToneBanner, ToneButton } from "nsh-tone";

function Announcements() {
  return (
    <>
      <ToneBanner tone="info" title="Update available" dismissible onDismiss={() => undefined}>
        v3.4 runtime is live with automatic region failover.
      </ToneBanner>
      <ToneBanner
        tone="destructive"
        title="Sync paused"
        action={<ToneButton size="xs" variant="secondary" label="Undo" />}
      >
        handbook-v3 has unresolved conflicts; publishing paused.
      </ToneBanner>
      <ToneBanner tone="success" variant="accent" sticky title="Release live">
        All 46 handbook pages passed build checks.
      </ToneBanner>
    </>
  );
}
```

## Types

```ts
export type ToneBannerTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "danger"
  | "ai";

export type ToneBannerVariant = "default" | "accent" | "solid";
export type ToneBannerSize = "sm" | "md";
export type ToneBannerRole = "alert" | "region" | "status" | "none";
```

## API — ToneBanner

`ToneBanner` (aliases `Banner`, `BannerProps`; `ToneBannerTone` alias
`BannerTone`, `ToneBannerVariant` alias `BannerVariant`, `ToneBannerSize`
alias `BannerSize`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `ToneBannerTone` | `"neutral"` | Semantic tone; `danger` resolves to `destructive` |
| `variant` | `ToneBannerVariant` | `"default"` | `default` paper / `accent` semantic tint / `solid` filled bar |
| `size` | `ToneBannerSize` | `"md"` | `sm` 6pt / `md` 10pt vertical padding |
| `title` | `string \| JSX.Element` | — | Title; strings take the 14pt/600 style, JSX renders as given |
| `icon` | `ToneIconName \| JSX.Element` | per tone | Leading glyph; bundled names render 15pt tone-tinted, JSX as given |
| `children` | `string \| JSX.Element` | — | Body; strings take the 14pt/400 secondary style, JSX as given |
| `action` | `JSX.Element` | — | Trailing action (Undo/Details etc.) |
| `dismissible` | `boolean` | `false` | Show the ghost close button and enable the reveal collapse |
| `open` | `boolean` | — | Controlled visibility; wraps in Collapsible even without dismissible |
| `defaultOpen` | `boolean` | `true` | Initial visibility while uncontrolled |
| `onOpenChange` | `(open: boolean) => void` | — | Fired by dismiss with `false` |
| `onDismiss` | `() => void` | — | Fired after dismiss (after `onOpenChange`) |
| `sticky` | `boolean` | `false` | Pin to the top of the scroll container at `tone-z-sticky` |
| `role` | `ToneBannerRole` | by tone/title | Override the accessibility role (`alert` / `region` / `status` / `none`) |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Copy locale for the dismiss label and fallback name (`zh*`) |
| `accessibilityLabel` | `string \| null` | — | Accessible name for the landmark |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the surface style |
| `class` / `className` | `string` | — | Extra classes on the surface |
| `testID` | `string` | — | Root `testID`; glyph `-icon`, copy `-copy`, title `-title`, body `-body`, trailing `-trailing`, dismiss `-dismiss`, collapse wrapper `-wrap` |

## Look exports (`looks/banner.ts`)

- `ToneBannerTone`, `ResolvedBannerTone` (excludes `danger`),
  `ToneBannerVariant`, `ToneBannerSize`, `BannerLookOptions { tone?, variant?,
  size?, style? }` (all Live)
- `bannerLook(options)` returns: `tone`/`variant`/`size` (resolved);
  `rootStyle(sticky)` (full width + sticky lift for the collapse wrapper);
  `surfaceStyle(collapsible, sticky)` (full width, wrapping space-between row,
  16pt column / 8pt row gap, 16pt horizontal and 6/10pt vertical padding, 1pt
  top and bottom edges, transparent or semantic edge, variant fill, no corners,
  sticky style when not collapsible, merged `style`); `leadingStyle`
  (grow/shrink 1, basis 0, `minWidth: 0`, gap 10, centred); `iconWrapStyle`
  (15×15 centred, non-shrinking, 90% opacity on solid); `iconSize` (15);
  `iconTint(tone?)` (on-colour on solid; neutral muted, warning
  `tone-warning`, destructive `tone-danger`, others
  `tone-ink-secondary`); `textGroupStyle` (wrapping baseline row, 8pt
  column / 2pt row gap, grow/shrink 1, `minWidth: 0`); `titleStyle(tone?)`
  (`caption`, 600, line height `caption×1.45`, ink / danger ink / on-colour);
  `bodyTextStyle` (`caption`, 400, line height `caption×1.375`, secondary or
  on-colour, 90% on solid); `trailingStyle` (centred row, gap 8,
  non-shrinking); `dismissTint` (on-colour on solid, ink otherwise).

## Behavior and accessibility

- **Tone alias**: `danger` matches `destructive` in edge, title colour, glyph
  tint and variant fills; `look.tone` resolves to `destructive`.
- **Inline flow**: title and body share a baseline row and wrap as flex items;
  the leading row keeps its icon + copy on one line while shrinking beside the
  trailing group, so the body wraps inside the remaining width (narrow 390pt →
  copy width 180pt).
- **Dismiss flow**: an uncontrolled `dismissible` banner sets its internal
  `open` false and unmounts after the reveal closes. A controlled banner never
  changes its own display on dismiss; it reports `onOpenChange(false)` and
  `onDismiss()`, and the app toggles `open`. `Collapsible`'s `reveal` degrades
  to immediate show/hide under reduced motion.
- **Roles**: default destructive → `alert`, otherwise a titled banner →
  `region` (named by a string title or the localized fallback for JSX titles),
  otherwise none; `role="none"` yields no role. An explicit
  `accessibilityLabel` wins.
- **Sticky**: measured in a 700pt scroll viewport at y=16 before scrolling and
  y=0 after a wheel scroll, with the body content scrolling underneath.
- **Narrow screens**: full width 358pt at 390 viewport (16pt side padding),
  trailing actions keep 28pt targets and stay right-aligned at padding 16.
- **Theme**: every colour comes from `tone-*` tokens; dark/light and every
  tone × variant follow the scheme (`solid` swaps primary to `#fafafaff` in
  dark, danger-solid to `#c6292eff`).

## Measurements (900pt desktop, linux platform, light; narrow 390×700)

- Default bar (560pt wide): neutral fill `#fafafaff`, edges `#e8e8ebff` with
  border widths `[1, 0, 1, 0]` (top/bottom only), x=20, height 42; info /
  success / warning / ai share the neutral bar; destructive and danger take
  edge `#f4d1d2ff` with fill `#fafafaff`. `sm` height 35; title-only 42;
  body-only 41.
- Geometry (neutral): glyph box 15×15 at x=36 (20+16), y=99; copy row at
  x=61 (20+16+15+10) width 503; title height 20; body sits 8pt after the title
  and is 19pt tall.
- Typography: title 14pt/600, line height 20.3, tracking 0, `#09090bff`;
  destructive title `#bf2328ff`; body 14pt/400, line height 19.25,
  `#323236ff`.
- Variants: accent neutral/ai `#f4f4f5ff`/`#d4d4d8ff`; accent info
  `#f2f6fbff`/`#d7e4f2ff`; accent success `#eef8f3ff`/`#cde8dbff`; accent
  warning `#fcf8e3ff`/`#eedfa4ff`; accent destructive
  `#fdf1f2ff`/`#f4d1d2ff`. Solid neutral/info/success/warning/ai
  `#09090bff` with transparent edge `#00000000`; solid destructive
  `#ce2d32ff`; solid title and body text `#ffffffff`.
- Roles: neutral `region` named `Neutral`; destructive / danger `alert` named
  `Destructive`; body-only `role` undefined with composed name; title-only
  `region`; JSX title `region` named `Announcement banner` (zh → `系统通知横幅`);
  `accessibilityLabel="Release notice"` names it `Release notice`; explicit
  `role="alert"` overrides; `role="none"` none.
- Custom content: JSX glyph box 15×15; JSX title/body render as given; `action`
  button 77×28; trailing width equals the action width; pressing the action
  logs `action details`; `icon="zap"` glyph box 15×15.
- Dismiss: `bn-dismiss` shows → dismiss button 28×28, right edge = bar right −
  16 (16pt padding), vertically centred; named `Dismiss banner`; pressing hides
  it after the reveal and logs `open false · dismissed`. Controlled: dismiss
  keeps it visible and logs `open false · dismissed`; `open=false` hides and
  `open=true` reopens. Chinese close label `关闭横幅` dismisses as well. Solid
  dismiss keeps 28×28 and dismisses.
- Dark: neutral/info/success/warning/ai fill `#121213ff`, edge `#262629ff`;
  destructive fill `#121213ff`, edge `#e5484d57`; accent neutral fill
  `#0f0f10ff`, edge `#3f3f44ff`; accent info fill `#0070cc29`, edge
  `#0090ff57`; solid neutral `#fafafaff`; solid destructive `#c6292eff`; title
  `#fafafaff`, destructive title `#ff9592ff`, body `#d4d4d8ff`; switching back
  to light restores `#fafafaff`/`#e8e8ebff` and `#09090bff`.
- Narrow (390pt): bar x=16, width 358, height 121; title x=57, width 147,
  height 20; body x=57, width 180, height 77 (4 lines); trailing x=253, width
  105, height 28 (action 69 + gap 8 + dismiss 28), right edge = bar right − 16;
  accent success fill `#eef8f3ff` width 358. Sticky banner wrapper width 358,
  y=16 before scroll → y=0 after `wheel(y: 300)`, while the following banner
  scrolls to y<0.

## Differences from Tone

- **No `note` role**: Tone defaults untitled banners to `role="note"` and
  accepts arbitrary ARIA roles; NSH `AccessibilityRole` has no `note`, so
  untitled static banners omit the role and `role` accepts
  `"alert" | "region" | "status" | "none"`. Destructive still announces as
  `alert`; titled banners are named `region` landmarks.
- **Close animation**: Tone uses `ToneCollapse open={isOpen} unmountOnExit`;
  NSH Tone uses `nsh/base` `Collapsible` (`reveal`, native spring height, off
  under reduced motion) and unmounts once closed — no presence fade.
- **Solid dismiss tint**: Tone overrides the ghost button with
  `text-current hover:bg-current/15`; NSH Tone gives the solid dismiss a custom
  on-colour `x` glyph child and keeps the ghost button's hover token.
- **Typography**: Tone sizes the bar with `text-caption` and relies on
  inherited Tailwind line heights; NSH Tone writes the measured values:
  title `1.45 × caption`, body `1.375 × caption` (`leading-snug`).
- **Content types**: `icon` is `ToneIconName | JSX.Element`, `title`/`children`
  are `string | JSX.Element`, `action` is JSX; JSX title/body are not restyled.
- **Container and props**: no HTML attribute passthrough (`...rest`, `ref`,
  `data-*`); explicit `accessibilityLabel`, `style` (Live), `class`/`className`,
  `testID` derivation (`-icon`, `-copy`, `-title`, `-body`, `-trailing`,
  `-dismiss`, `-wrap`); no `fontFamily` inline; no `key` prop; `defaultOpen`
  seeds the uncontrolled state only when dismissible or controlled.
