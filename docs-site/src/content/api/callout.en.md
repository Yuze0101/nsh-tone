---
title: Callout
description: "ToneCallout — Tone UI's knowledge-base callout (bucket B: View/Text): six semantic tones (neutral/info/success/warning/destructive/danger alias/ai) + variant alias, shared notice paper with 16pt continuous corners, localized default headings (Note/Info/Tip/Warning/Critical/AI Note; 备注/信息/提示/警告/严重/智能建议), optional JSX title or title={null} untitled row, 14pt/600 tracked title + 14pt/400 body + 13pt/500 muted upright citation, collapsible heading trigger with rotating chevron (Collapsible reveal, controlled/uncontrolled open), header action and 28×28 ghost dismiss, alert/status roles and dark tokens."
order: 85
group: core
---

# Callout

`ToneCallout` is Tone's knowledge-base callout on the shared notice paper
(the same `.tone-alert-surface` as Alert), composed on NSH from **View/Text +
`nsh/base` Collapsible + Button + ToneButton**. The root is full width with a
1pt edge (`tone-border`, `tone-danger-border` for destructive), 16pt
continuous corners (`radii.lg`), `tone-bg-subtle` fill and 14pt horizontal /
10pt vertical padding. Tones (`tone`, or `variant` as an alias when `tone` is
omitted; `danger` resolves to `destructive`) differ only in glyph tint and
destructive title/edge:

| Tone | Glyph | Glyph tint | Title colour | Default heading (en / zh) |
|---|---|---|---|---|
| `neutral` | `info` | `tone-ink-muted` | `tone-ink` | Note / 备注 |
| `info` | `info` | `tone-ink-secondary` | `tone-ink` | Info / 信息 |
| `success` | `circle-check` | `tone-ink-secondary` | `tone-ink` | Tip / 提示 |
| `warning` | `triangle-alert` | `tone-warning` | `tone-ink` | Warning / 警告 |
| `destructive` (`danger`) | `circle-alert` | `tone-danger` | `tone-danger-ink` | Critical / 严重 |
| `ai` | `cpu` | `tone-ink-secondary` | `tone-ink` | AI Note / 智能建议 |

**Titled layout** (default, or any `title` other than `null`): a 10pt-gap
top-aligned header row holds a 15×15pt glyph (hidden from screen readers) in a
column inset 2pt, beside the content column (`flexGrow/Shrink: 1`,
`minWidth: 0`). The column's first row is an 8pt-gap space-between row:

- **Title**: 14pt/600, heading tracking `−0.015em` (default −0.21), line height
  `caption × 1.5` (21), ink (danger ink for destructive), growing and
  shrinking to fill the title slot; strings take the Tone style, JSX renders
  inside a flexible wrapper. `title={undefined}` uses the localized heading
  above; `title={null}` switches to the untitled layout.
- **Collapsible trigger** (`collapsible`): the title becomes a borderless
  `nsh/base` Button spanning the title slot (flex 1, 8pt gap, 4/2pt padding
  with −4/−2pt margins, `radii.sm` corners, focus ring, `expanded` state, 44pt
  minimum height on touch) with a 14pt muted `chevron-down` at its end that
  rotates 180° over the control transition when open. Pressing flips the open
  state and calls `onOpenChange(next)`; `open` makes it controlled,
  `defaultOpen` (default `true`) seeds the uncontrolled state.
- **Trailing**: an `action` slot followed by the 28×28 ghost dismiss button
  (`x` 14pt, `Dismiss callout` / `关闭标注`), 4pt gap, non-shrinking.
- **Body**: below the title row inside a 6pt top inset (`pt-1.5`), 14pt/400
  `tone-ink-secondary` at body leading (`caption × leadingBody`, 22.68).
  Strings take the Tone style, JSX renders as given. When collapsible, the body
  sits in `nsh/base` `Collapsible` (`reveal`): closing springs the height shut
  and removes the content once closed; reopening restores it.
- **Citation** (`cite`): below the body with an 8pt top margin — `— {cite}` as
  13pt/500 muted, upright text; JSX citations render after an em-dash prefix in
  a centred row.

**Untitled layout** (`title={null}`): a single 10pt-gap top-aligned row with
the 15pt glyph shifted down `max(0, (1.375 × caption − 15) / 2)` (2.125pt) and
the body column filling the width, followed by the trailing `action` / dismiss
row when present. `collapsible` has no trigger here, so the body is always
rendered.

**Dismiss**: when `dismissible`, the whole callout sits inside `nsh/base`
`Collapsible` (`open={!dismissed}`, `reveal`). Pressing the close button marks
it dismissed and calls `onDismiss()`; the card springs shut and unmounts.
`dismissible` composes with `collapsible` (the trigger hides the body; the
close button hides the card).

**Roles and accessibility**: the default role is `alert` for `destructive`
(and `danger`), and **no role** for the other tones (Tone uses `note`, which
NSH `AccessibilityRole` lacks). `role="alert" | "status" | "none"` overrides
it; `accessibilityLabel` replaces the composed name. The collapsible trigger is
a base Button exposing `expanded`; the glyph box is hidden from screen readers.

```tsx
import { ToneCallout } from "nsh-tone";

function Docs() {
  return (
    <>
      <ToneCallout tone="info" title="Caching tip" collapsible>
        Pass ETag headers on polling endpoints to avoid transferring unchanged payloads.
      </ToneCallout>
      <ToneCallout tone="neutral" cite="Release Runbook · v2.4">
        Only measurable latency belongs in an SLO.
      </ToneCallout>
    </>
  );
}
```

## Types

```ts
export type ToneCalloutTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "danger"
  | "ai";

export type ToneCalloutVariant = ToneCalloutTone;
export type ToneCalloutRole = "alert" | "status" | "none";
```

## API — ToneCallout

`ToneCallout` (aliases `Callout`, `CalloutProps`; `ToneCalloutTone` alias
`CalloutTone`, `ToneCalloutVariant` alias `CalloutVariant`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `ToneCalloutTone` | `"neutral"` | Semantic tone; `danger` resolves to `destructive` |
| `variant` | `ToneCalloutVariant` | — | Alias for `tone`, used when `tone` is omitted |
| `title` | `string \| JSX.Element \| null` | localized tone label | Heading; `null` hides the heading row and uses the untitled layout |
| `icon` | `ToneIconName \| JSX.Element` | per tone | Leading glyph; bundled names render 15pt tone-tinted, JSX as given |
| `action` | `JSX.Element` | — | Trailing action on the header (or untitled) row |
| `cite` | `string \| JSX.Element` | — | Citation rendered beneath the body as `— cite` |
| `children` | `string \| JSX.Element` | — | Body; strings take the 14pt/400 secondary style, JSX as given |
| `collapsible` | `boolean` | `false` | Titled layouts: heading acts as a trigger for the body |
| `open` | `boolean` | — | Controlled open state when collapsible |
| `defaultOpen` | `boolean` | `true` | Initial open state while uncontrolled |
| `onOpenChange` | `(open: boolean) => void` | — | Trigger asked to open/close with `next` |
| `dismissible` | `boolean` | `false` | Show the ghost close button and collapse the whole card |
| `onDismiss` | `() => void` | — | Close button pressed (the card collapses after) |
| `role` | `ToneCalloutRole` | alert for destructive | Override the accessibility role |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Copy locale for headings and `Dismiss callout` (`zh*`) |
| `accessibilityLabel` | `string \| null` | — | Accessible name override |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the surface style |
| `class` / `className` | `string` | — | Extra classes on the surface |
| `testID` | `string` | — | Root `testID`; glyph `-icon`, title `-title`, trigger `-trigger` (`-chevron`), trailing `-trailing`, dismiss `-dismiss`, body wrapper `-body-wrap`, body `-body`, citation `-cite` |

## Look exports (`looks/callout.ts`)

- `ToneCalloutTone`, `ResolvedCalloutTone` (excludes `danger`),
  `ToneCalloutVariant`, `CalloutLookOptions { tone?, style? }` (Live)
- `calloutLook(options)` returns: `tone` (resolved); `surfaceStyle` (full
  width, column, 1pt semantic edge, `radii.lg` continuous corners, subtle
  fill, 14/10pt padding, merged `style`); `headerRowStyle` (top-aligned row,
  gap 10); `headerIconColStyle` (`paddingTop: 2`); `iconWrapStyle(withTitle)`
  (15×15 centred, non-shrinking; 2.125pt top margin in the untitled layout);
  `iconSize` (15); `iconTint(tone?)` (neutral muted, warning `tone-warning`,
  destructive `tone-danger`, others `tone-ink-secondary`);
  `columnStyle` (column, grow/shrink 1, `minWidth: 0`); `titleRowStyle` (row,
  centred, space-between, gap 8); `triggerStyle` (row, gap 8, grow/shrink 1,
  `minWidth: 0`, 4/2pt padding, −4/−2pt margins, `radii.sm`, transparent,
  44pt min height on touch); `triggerFocusVisibleStyle` (double focus ring);
  `titleStyle(tone?)` (14/600, line height 21, tracking −0.21, ink or danger
  ink, grow/shrink 1, `minWidth: 0`); `titleWrapStyle` (grow/shrink 1 for JSX
  titles); `chevronWrapStyle(open)` (14×14, rotate 0/180 with the control
  transition); `chevronSize` (14) / `chevronTint` (muted); `trailingStyle`
  (centred row, gap 4, non-shrinking); `bodyWrapStyle` (`paddingTop: 6`);
  `bodyTextStyle` (14/400, line height `caption×leadingBody`, secondary);
  `citeStyle` (13/500, line height 19.5, muted, 8pt top margin); `citeRowStyle`
  / `citeDashStyle` (JSX citation row; 8pt top margin; the em-dash); `noTitleRowStyle`
  (top-aligned row, gap 10, full width); `noTitleBodyStyle` (column,
  grow/shrink 1, `minWidth: 0`, complementary top inset).

## Behavior and accessibility

- **Tone resolution**: `tone ?? variant ?? "neutral"`, `danger` →
  `destructive`; `look.tone` resolves the alias.
- **Collapsible**: only titled layouts render the trigger. Pressing it flips
  the internal state (or only reports when controlled), updates the trigger's
  `expanded` state, rotates the chevron and collapses/expands the body through
  `Collapsible`'s native reveal (immediate under reduced motion). The body is
  removed from the tree once closed; the header stays.
- **Dismiss**: `dismissible` wraps the card in `Collapsible`
  (`open={!dismissed}`, `reveal`); the card is removed after the spring
  closes and `onDismiss()` fires on press. Dismiss does not call
  `onOpenChange`.
- **No `note` role**: static callouts omit the role (destructive is `alert`);
  `role="none"` also yields no role in the test tree.
- **Narrow screens**: the title shrinks inside the trigger or beside trailing
  actions and wraps; the body and citation fill the content width.
- **Theme**: every colour is a `tone-*` token; destructive edge/title and all
  text follow light/dark.

## Measurements (900pt desktop, linux platform, light; narrow 390×900)

- Paper (560pt wide): fill `#fafafaff`, 1pt edge on all sides `#e8e8ebff`
  (destructive, danger and variant `#f4d1d2ff`), corners `[16,16,16,16]`;
  heights: neutral + cite 122, info 94, warning 71, destructive/danger/variant
  72, ai 94.
- Neutral geometry: glyph 15×15 at x=35, y=196; title x=60, y=194, 505×21;
  body-wrap x=60, y=215, 505×79; body x=60, y=221, 505×46 (2 lines); citation
  x=60, y=275, 505×19.
- Typography: title 14pt/600, line height 21, tracking −0.21, `#09090bff`
  (destructive `#bf2328ff`); body 14pt/400, line height 22.68, `#323236ff`;
  citation 13pt/500, line height 19.5, `#505056ff`, upright.
- Headings: Note / Info / Tip / Warning / Critical / Critical (danger) / AI
  Note; variant alias → Critical; Chinese 备注 and 智能建议.
- Roles/names: static neutral/info omit role; destructive/danger/variant
  `alert`; name composes heading + body + `— cite`; explicit `role="alert"`
  overrides, `role="none"` none, `accessibilityLabel="Design note"` names it.
- Untitled: height 45 (glyph 15×15 x=35 y=952; body-wrap x=60 y=950 505×23);
  with cite 72; dismissible 50 with close 28×28 at x=537 y=1003. Header
  action: root 102, title 435×21 at x=60 y=1224, trailing/action 62×28 at
  x=503 y=1220; pressing logs `action apply`. JSX: glyph box 15×15, action
  55×28, cite 19pt, logs `action swap`; JSX citation row 19pt; title dismiss
  card 79 with close 28×28 at x=537 y=1545, name `Dismiss callout`, pressing
  hides the card and logs `dismiss dismissed`.
- Collapsible: trigger 513×25 at x=56 y=1789 (role button, name `Collapsible
  callout`, expanded true), title 483×21 at x=60 y=1791, chevron 14×14 at
  x=551 y=1795, body-wrap 505×29 at x=60 y=1812, body 505×23 at y=1818, root
  height 72. Closed: body removed, root height 43, expanded false, log
  `collapse open false`; reopened 71–72, log `collapse open true`. Starting
  closed: 43 → opens to 71–72. Controlled: trigger press reports `open false`
  while the body stays and expanded stays true; `open=false` hides and
  `open=true` restores; the trigger then reports `open true` while still
  closed.
- Dark: paper fill `#121213ff`, edge `#262629ff` (destructive `#e5484d57`),
  title `#fafafaff` (destructive `#ff9592ff`), body `#d4d4d8ff`, citation
  `#b4b4baff`; switching back restores `#fafafaff` / `#e8e8ebff` /
  `#09090bff` / `#323236ff` / `#505056ff`.
- Narrow (390pt): card 358×166 at x=16 y=16; glyph 15×15 x=31 y=29; title
  179×42 (2 lines) at x=56 y=27; trigger 209×46 at x=52 y=25; chevron 14×14
  at x=243 y=41; trailing 94×28 at x=265 y=34 (action 62 + gap 4 + dismiss
  28); body-wrap 303×102 at x=56 y=69; body 303×68 at y=75; citation 303×20
  at y=151; untitled card 358×44 at y=194 with glyph at x=31 y=207 and body
  wrap 303×22 at x=56 y=205. Trigger closes body and citation (card shrinks);
  dismiss then removes the card.

## Differences from Tone

- **No `note` role**: Tone uses `role="note"` on static callouts and
  `role="alert"` for destructive; NSH has no `note`, so static callouts omit
  the role and `role` accepts `"alert" | "status" | "none"`.
- **Collapse animation**: Tone uses `ToneCollapse`; NSH uses `nsh/base`
  `Collapsible` (`reveal`, native spring, immediate under reduced motion) and
  removes the body once closed.
- **Types**: `title` accepts `string | JSX.Element | null`, `cite` accepts
  `string | JSX.Element`, `icon` accepts `ToneIconName | JSX.Element`
  (JSX icons render as given, not tinted); JSX titles/bodies are not restyled.
- **No haptics**: Tone fires `triggerToneHaptic("selection")` on collapse
  toggle; NSH Tone has no haptic call.
- **Container and props**: no HTML attribute passthrough (`...rest`, `ref`,
  `data-*`); explicit `accessibilityLabel`, `style` (Live), `class`/`className`,
  `testID` derivation; no `fontFamily` inline; no `key` prop.
- **Touch target**: the trigger gets a 44pt minimum height on non-pointer
  platforms instead of Tone's `tone-touch-target` utility.
