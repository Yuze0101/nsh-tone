---
title: Alert
description: "ToneAlert — Tone UI's inline notice surface (bucket B: View/Text): six semantic tones (neutral/info/success/warning/destructive/danger alias/ai), three variants (default/outline/soft), 14/10pt padded paper with 16pt continuous corners, 15pt glyph + 14pt/600 title + 14pt/400 body, optional action and 28×28 ghost dismiss, base Collapsible spring close, controlled/uncontrolled open, alert/status roles (static omits role), Chinese dismiss copy and dark tokens."
order: 82
group: core
---

# Alert

`ToneAlert` is Tone's inline notice strip (the `.tone-alert-surface` paper),
composed on NSH from **View/Text + `nsh/base` Collapsible + ToneButton**. The
root is the notice paper (its `data-slot="alert"` semantics are expressed
through `role`): 1pt edge, 16pt continuous corners (`radii.lg`),
`tone-bg-subtle` fill (transparent for `outline`; semantic soft fills for
`soft`), 14pt horizontal / 10pt vertical padding, and a 12pt gap between the
content row and trailing actions. The surface is space-between and top-aligned
(`flex-start`) when both title and body exist, vertically centred when only
one block is present.

**Content row**: a 10pt-gap row (`flexGrow: 1`, `flexShrink: 1`,
`minWidth: 0`). At the start sits a 15×15pt glyph box (`flexShrink: 0`, hidden
from screen readers): by default it picks a bundled Lucide glyph by tone
(`neutral`/`info` → `info`, `success` → `circle-check`, `warning` →
`triangle-alert`, `destructive` → `circle-alert`, `ai` → `cpu`; 15pt, 1.5
absolute stroke). `icon` may also be another `ToneIconName` (still tinted by
tone) or arbitrary JSX (rendered as given, untinted). In multi-block alerts
(title + body) the glyph box shifts down by `max(0, (1.375 × caption − 15) /
2)` (default caption 14 → 2.125pt), and the text column gets the complementary
top margin (0 by default). The text column stacks with a 2pt gap:

- **Title**: 14pt/600 (`tone-ink`; `tone-danger-ink` for `destructive`), line
  height `1.5 × caption` (default 21), heading tracking `−0.015em` (default
  −0.21); strings get the Tone style, JSX renders as given.
- **Body**: 14pt/400 `tone-ink-secondary`, line height `caption × leadingBody`
  (default 22.68, matching Tone's `leading-relaxed`); strings get the Tone
  style, JSX renders as given.

**Tones** (`tone`): `destructive` is canonical; `danger` is a backward-compatible
alias resolved to `destructive`. All tones share the same paper and differ
only in glyph tint, danger edge/title colour and `soft` tint:

| Tone | Default glyph | Glyph tint | Default edge | Default fill | Title colour | `soft` edge / fill |
|---|---|---|---|---|---|---|
| `neutral` | `info` | `tone-ink-muted` | `tone-border` | `tone-bg-subtle` | `tone-ink` | `tone-border` / `tone-bg-subtle` |
| `info` | `info` | `tone-ink-secondary` | `tone-border` | `tone-bg-subtle` | `tone-ink` | `tone-info-border` / `tone-info-soft` |
| `success` | `circle-check` | `tone-ink-secondary` | `tone-border` | `tone-bg-subtle` | `tone-ink` | `tone-success-border` / `tone-success-soft` |
| `warning` | `triangle-alert` | `tone-warning` | `tone-border` | `tone-bg-subtle` | `tone-ink` | `tone-warning-border` / `tone-warning-soft` |
| `destructive` (`danger`) | `circle-alert` | `tone-danger` | `tone-danger-border` | `tone-bg-subtle` | `tone-danger-ink` | `tone-danger-border` / `tone-danger-soft` |
| `ai` | `cpu` | `tone-ink-secondary` | `tone-border` | `tone-bg-subtle` | `tone-ink` | `tone-border-strong` / `tone-bg-subtle` |

**Variants** (`variant`): `default` uses the `tone-bg-subtle` fill
(`destructive` edge `tone-danger-border`); `outline` is transparent
(`destructive` keeps the danger edge, others use `tone-border`); `soft` applies
the semantic fills and edges above (`neutral` and `ai` stay on subtle paper,
`ai` gets the strong edge; `destructive` uses `tone-danger-soft` + danger edge).
Font size is `text-caption` (14pt by default) and follows the fontSize axis.

**Trailing actions**: when `action` or `dismissible` is present, a centred
6pt-gap row (`flexShrink: 0`, top-aligned in multi-block alerts) renders: the
app's `action` first (custom JSX such as Undo or Upgrade), then for
`dismissible` a ghost close button — `ToneButton` `size="icon-sm"` (28×28, `x`
14pt glyph, touch hit slop via ToneButton), named `Dismiss` / `关闭提示` (`zh*`
locale). Pressing it sets the internal `open` to false when uncontrolled (a
controlled alert leaves the display alone), then calls `onOpenChange(false)`
and `onDismiss()` in that order.

**Close animation and controlled mode**: without `dismissible` and without an
`open` prop the paper renders directly. With `dismissible` or a controlled
`open`, the paper sits inside `nsh/base` `Collapsible` (`open` + `reveal`):
closing clips the height with the native spring (off under reduced motion) and
drops the content once closed; reopening keeps its inner state. A controlled
`open` wins; `defaultOpen` (default `true`) only seeds the uncontrolled state.

**Roles and accessibility**: the default role is `alert` for `destructive`,
otherwise `status` when `live`, and **no role** for static notices (Tone
defaults to `note`, but NSH `AccessibilityRole` has no `note`, so it is
omitted to keep initial loads quiet). `role="alert" | "status" | "none"`
overrides it; `accessibilityLabel` replaces the composed accessible name
(title + body text). The glyph box is hidden from screen readers; the dismiss
button is a base Button via ToneButton (focus, Enter/Space and focus ring).

```tsx
import { ToneAlert, ToneButton } from "nsh-tone";

function Notices() {
  return (
    <>
      <ToneAlert tone="info" title="Heads up">
        Changes take effect after saving.
      </ToneAlert>
      <ToneAlert
        tone="destructive"
        title="Archived"
        action={<ToneButton size="xs" variant="secondary" label="Undo" />}
      >
        handbook-v3 archived; public links paused.
      </ToneAlert>
      <ToneAlert tone="warning" title="Quota" dismissible onDismiss={() => undefined}>
        Monthly export quota has reached 85%.
      </ToneAlert>
    </>
  );
}
```

## Types

```ts
export type ToneAlertTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "danger"
  | "ai";

export type ToneAlertVariant = "default" | "outline" | "soft";
export type ToneAlertRole = "alert" | "status" | "none";
```

## API — ToneAlert

`ToneAlert` (aliases `Alert`, `AlertProps`; `ToneAlertTone` alias `AlertTone`,
`ToneAlertVariant` alias `AlertVariant`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `ToneAlertTone` | `"neutral"` | Semantic tone; `danger` resolves to `destructive` |
| `variant` | `ToneAlertVariant` | `"default"` | `default` paper / `outline` transparent / `soft` semantic tint |
| `title` | `string \| JSX.Element` | — | Title; strings take the 14pt/600 style, JSX renders as given |
| `icon` | `ToneIconName \| JSX.Element` | per tone | Leading glyph; bundled names render 15pt tone-tinted, JSX as given |
| `children` | `string \| JSX.Element` | — | Body; strings take the 14pt/400 secondary style, JSX as given |
| `action` | `JSX.Element` | — | Trailing action (Undo/Upgrade etc.) |
| `dismissible` | `boolean` | `false` | Show the ghost close button and enable the reveal collapse |
| `open` | `boolean` | — | Controlled visibility; wraps in Collapsible even without dismissible |
| `defaultOpen` | `boolean` | `true` | Initial visibility while uncontrolled (only with dismissible/controlled) |
| `onOpenChange` | `(open: boolean) => void` | — | Fired by dismiss with `false` |
| `onDismiss` | `() => void` | — | Fired after dismiss (after `onOpenChange`) |
| `live` | `boolean` | `false` | Non-destructive dynamic alerts announce with `role="status"` |
| `role` | `ToneAlertRole` | by tone/live | Override the accessibility role (`alert` / `status` / `none`) |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Copy locale for the dismiss label (`zh*` → `关闭提示`) |
| `accessibilityLabel` | `string \| null` | — | Accessible name for the alert region |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the paper style |
| `class` / `className` | `string` | — | Extra classes on the paper |
| `testID` | `string` | — | Root `testID`; glyph `-icon`, text column `-body-wrap`, title `-title`, body `-body`, trailing `-trailing`, dismiss `-dismiss` |

## Look exports (`looks/alert.ts`)

- `ToneAlertTone`, `ResolvedAlertTone` (excludes `danger`), `ToneAlertVariant`, `AlertLookOptions { tone?, variant?, style? }` (all Live)
- `alertLook(options)` returns: `tone` (resolved), `variant`; `surfaceStyle(multiline)`
  (full width, space-between, top-aligned multi-block / centred single-block,
  gap 12, 14/10pt padding, 1pt semantic edge, `radii.lg` continuous corners,
  semantic or transparent fill, merged `style`); `rowStyle(multiline)`
  (horizontal, grow/shrink 1, `minWidth: 0`, gap 10, alignment);
  `iconWrapStyle(multiline)` (15×15 centred, non-shrinking, shifted down
  `(caption×1.375−15)/2` in multi-block); `iconSize` (15); `iconTint(tone?)`
  (neutral muted, warning `tone-warning`, destructive `tone-danger`, others
  `tone-ink-secondary`); `bodyWrapStyle(multiline)` (column, gap 2, grow/shrink 1,
  `minWidth: 0`, complementary top margin); `titleStyle(tone?)` (`caption`,
  600, line height `caption×1.5`, tracking `−0.015×caption`, ink or danger ink
  for destructive); `bodyTextStyle` (`caption`, 400, line height
  `caption×leadingBody`, `tone-ink-secondary`); `trailingStyle` (centred row,
  gap 6, non-shrinking).

## Behavior and accessibility

- **Tone alias**: `danger` matches `destructive` in edge, title colour, glyph
  tint and `soft` fill; `look.tone` resolves to `destructive`.
- **Glyphs**: default glyphs and custom `ToneIconName` values draw at 15pt,
  1.5 absolute stroke, tinted by tone; JSX icons render as given inside the
  15×15 box (uncoloured; supply your own size/style if needed).
- **Multi-block layout**: when `title` and `children` are both present
  (non-empty string or renderable node) the surface top-aligns and offsets the
  glyph; single-block alerts centre glyph and text.
- **Dismiss flow**: an uncontrolled `dismissible` alert sets its internal
  `open` false and unmounts after the reveal closes. A controlled alert never
  changes its own display on dismiss; it reports `onOpenChange(false)` and
  `onDismiss()`, and the app hides it by setting `open=false` and reopens it
  with `open=true`. `Collapsible`'s `reveal` degrades to immediate show/hide
  under reduced motion. `dismissible={false}` with a controlled `open` still
  wraps in Collapsible (`open=false` hides).
- **Roles**: default destructive → `alert`, otherwise live → `status`,
  otherwise none; `role="none"` also yields no role in the test tree. An
  explicit `accessibilityLabel` wins over the composed content name.
- **Keyboard and focus**: the dismiss button is a `ToneButton` (ghost
  icon-sm) with Enter/Space, Tab focus and the double-ring halo; nothing else
  is interactive.
- **Narrow screens**: the paper is full width, the content row shrinks and the
  trailing actions keep their size; title and body wrap (text width = surface −
  borders/padding − trailing − gap − glyph − gap).
- **Theme**: every colour comes from `tone-*` tokens; dark/light and all six
  tones × three variants follow the scheme (soft tokens use translucent washes
  in dark).

## Measurements (900pt desktop, linux platform, light; narrow 390×700)

- Default paper (560pt wide): neutral corners `[16,16,16,16]`, 1pt edge
  `#e8e8ebff`, fill `#fafafaff`, x=20, height 67–68; info/success/warning/ai
  share the neutral paper; destructive and danger take edge `#f4d1d2ff` with
  fill `#fafafaff`; warning keeps edge `#e8e8ebff`.
- Geometry (neutral): glyph box 15×15 at x=20+15=35, y=99; title column
  x=20+40=60, y=97, height 21; body y=120 (23 below title = 21+2), height 22;
  text column (`-body-wrap`) x=60, height 45. Title only: height 43, text
  column 21, glyph centred lower; body only: height 45, text column 23, glyph
  centred lower.
- Typography: title 14pt/600, line height 21, tracking −0.21, `#09090bff`;
  destructive title `#bf2328ff`; body 14pt/400, line height 22.68,
  `#323236ff`.
- Roles: neutral none; destructive / danger `role="alert"`; live
  `role="status"`; explicit `role="alert"` overrides; `role="none"` none;
  `accessibilityLabel="Storage notice"` names it `Storage notice` (default name
  composes title + body, e.g. `Destructive handbook-v3 archived; public links
  paused.`).
- Custom content: JSX glyph box 15×15; JSX title/body render as given; `action`
  button 55×28; trailing width equals the action width; pressing the action
  logs `action undo`; `icon="zap"` glyph box 15×15.
- Variants: outline neutral/warning transparent with `#e8e8ebff` edge; outline
  destructive transparent with `#f4d1d2ff` edge; soft neutral
  `#fafafaff`/`#e8e8ebff`; soft ai `#fafafaff`/`#d4d4d8ff`; soft info
  `#f2f6fbff`/`#d7e4f2ff`; soft success `#eef8f3ff`/`#cde8dbff`; soft warning
  `#fcf8e3ff`/`#eedfa4ff`; soft destructive `#fdf1f2ff`/`#f4d1d2ff`; corners
  16 throughout.
- Dismiss: `al-dismiss` shows; the close button is 28×28, x = paper right − 15
  (14pt padding + 1pt border), y = paper y + 11 (10pt padding + 1pt border),
  named `Dismiss`; pressing hides it once the reveal finishes and logs
  `open false · dismissed`. Controlled: pressing dismiss keeps it visible and
  logs `open false · dismissed`; setting `open=false` hides/removes it and
  `open=true` shows it again. Chinese close label `关闭提示` dismisses as well.
- Dark: neutral/info/success/warning/ai fill `#121213ff`, edge `#262629ff`;
  destructive fill `#121213ff`, edge `#e5484d57`; soft info
  `#0070cc29`/`#0090ff57`; soft success `#1b7f6529`/`#29a38357`; soft warning
  `#ffc53d26`/`#ffc53d52`; soft destructive `#cf2e3329`/`#e5484d57`; soft ai
  `#121213ff`/`#3f3f44ff`; outline neutral transparent with `#262629ff` edge;
  title `#fafafaff`, destructive title `#ff9592ff`, body `#d4d4d8ff`; switching
  back restores the `#fafafaff`/`#e8e8ebff` paper and `#09090bff`/`#323236ff`
  text.
- Narrow (390pt): paper x=16, 358 wide, 246 tall; title x=56, 180 wide, 63
  tall (3 lines); body x=56, 180 wide, 159 tall (7 lines); trailing x=248, 111
  wide, 28 tall (action 77 + 6 gap + 28 dismiss), right edge = paper right − 15;
  soft success fill `#eef8f3ff`, 358 wide.

## Differences from Tone

- **No `note` role**: Tone defaults static non-destructive alerts to
  `role="note"` and allows any ARIA role through `role`; NSH
  `AccessibilityRole` has no `note`, so static alerts omit the role entirely
  (no `role` field in the test tree) and the `role` prop accepts only
  `"alert" | "status" | "none"`. Destructive stays `alert` and `live` stays
  `status`.
- **Close animation**: Tone uses `ToneCollapse open={isOpen} unmountOnExit`;
  NSH Tone uses `nsh/base` `Collapsible` (`reveal` native spring height,
  immediate under reduced motion) and unmounts the content after closing; no
  Framer motion presence fade.
- **Icon and content types**: Tone's `icon`/`title`/`children`/`action` are
  ReactNode; NSH Tone's `icon` accepts `ToneIconName | JSX.Element` (bundled
  names render 15pt tone-tinted, JSX as given), `title`/`children` accept
  `string | JSX.Element` (strings take the Tone styles, JSX as given), and
  `action` is JSX. JSX titles/bodies do not inherit Tone's title/body text
  styles; callers style them.
- **Typography details**: Tone's body uses Tailwind `leading-relaxed` (1.625)
  and the title inherits the global line height; NSH Tone uses theme metrics:
  body line height `caption × leadingBody` (22.68 by default ≈ 1.62) and title
  line height `caption × 1.5` (21 by default), tracking `−0.015em` (matching
  Tone's `--tone-tracking-heading` default).
- **Dismiss button**: Tone uses `ToneButton icon-sm` + `tone-overlay-close
  tone-touch-target`; NSH uses `ToneButton variant="ghost" size="icon-sm"
  icon="x"` (28×28, touch hit slop through ToneButton), named `Dismiss` /
  `关闭提示` (`zh*` prefix rather than only `zh`/`zh-tw`).
- **Container and props**: NSH cannot spread HTML attributes (no `...rest`,
  `ref` or `data-*`); NSH Tone exposes explicit `accessibilityLabel`, `style`
  (Live), `class`/`className` and derived `testID`s (`-icon`, `-body-wrap`,
  `-title`, `-body`, `-trailing`, `-dismiss`); no inline `fontFamily` (NSH
  theme fonts apply).
- **Other**: the `danger` alias is identical to `destructive`; `soft`/`outline`
  mapping matches Tone (neutral/ai stay on subtle paper, AI uses the strong
  edge); no `key` prop, no haptics; `defaultOpen` only applies when dismissible
  or controlled (as in Tone).
