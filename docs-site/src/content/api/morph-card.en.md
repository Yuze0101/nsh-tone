---
title: Morph Card
description: "ToneMorphCard — Tone UI's shared-element morphing card (bucket C: View/Text + NSH Dialog + sharedBounds + LayoutAnimation spring): a `.tone-card` trigger (14pt title, 13pt mono tabular meta, 14pt muted summary, optional badge) expands into a centered floating dialog (popover paper, 22pt continuous corners, shadowPopover, 16pt viewport gutter, max width 384/448/512/576); under full motion a two-phase sharedBounds clone inside the Dialog root (gentle 320/34/1 spring, 370ms settle) glides and crossfades content; source/target aspect divergence over 1.25x switches automatically to a clip/scale guardrail (0.96→1 / 0.97 exit); 180/120ms scrim, 6pt rise + 40ms stagger detail; reduced motion fades 120ms, instant cuts; role dialog, focus trap and return, Escape/back/scrim/close button dismiss, controlled open, RTL, light/dark tokens."
order: 103
group: core
---

# Morph Card

`ToneMorphCard` is Tone's shared-element morphing card: a `.tone-card`
trigger that expands into a centered floating dialog. On NSH it is built from
**View/Text + `nsh/base` `Dialog` + `sharedBounds` spring** (bucket C).

**Trigger card**: `.tone-card` surface — `tone-bg-card`, 1pt `tone-border`,
16pt (`radii.lg`) continuous corners, `cardP` padding (20pt), `shadowCard`,
`text-start`. The header is a space-between row (8pt gap, top-aligned): the
leading info stack (2pt gap) holds the title (14pt `caption` / 600 /
`tone-ink`, line-height 22.68, one line truncated) and optional meta (13pt
`sm` / 400 / `tone-text-muted`, monospace, tabular numerals, line-height
21.06, one line truncated); the trailing side holds the optional badge. Below
the header, 10pt down, sits the summary (14pt / 400 / muted, line-height
22.68; strings go through a styled `Text`, JSX renders as-is). The whole
trigger is `role="button"`, focusable, with
`accessibilityState = { hasPopup: true, expanded: false }` and a name composed
from title, meta, badge and summary. Hover deepens the edge to
`tone-border-hover` and swaps to `shadowSm` (160ms transition); under full
motion presses scale to 0.99; focus draws a double ring (`shadowCard` +
`focusRing()`).

**Dialog**: NSH `Dialog` (`animation="none"`, `role="dialog"`, named by
`title` or `accessibilityLabel`, `autoFocus={false}`) hosting a full-window
layer (16pt viewport gutter, centered content). Behind it sits the
`tone-scrim` scrim (light `rgba(9,9,11,0.24)`, dark `rgba(0,0,0,0.58)`) whose
press closes the card. The panel is floating paper — `tone-bg-popover`, 1pt
`tone-border`, 22pt (`radii.xl`) continuous corners, `shadowPopover`,
`width: 100%` with `maxWidth` (sm 384 / md 448 / lg 512 / xl 576, default md),
clipping its content and narrowing inside the 16pt gutter on narrow windows.
The panel header has 24pt sides, 20pt top, 16pt bottom padding, a 12pt gap
and a 1pt `tone-border` bottom hairline: the leading info stack (2pt gap)
carries the title (15pt `base` / 600 / ink, line-height 24.3, untruncated)
and the same 13pt mono muted meta; the trailing action cluster (8pt gap)
holds the badge and a 28×28pt ghost `icon-sm` close button (6pt corners,
14pt `x` glyph at 1.5 absolute stroke, hover `tone-bg-hover`, press 0.98,
focus ring, label "关闭" / "Close", any `zh*` reads Chinese). The detail body
has 24pt sides and 16pt top/bottom padding with 14pt / 400 / secondary copy,
line-height 22.68 (strings styled, JSX as-is). Pressing empty panel space
does not dismiss the dialog.

```tsx
import { signal } from "nsh";
import { ToneMorphCard } from "nsh-tone";

function AuditCards() {
  const open = signal(false);
  return (
    <ToneMorphCard
      id="token-audit"
      title="Design token audit"
      meta="Updated today"
      summary="Unified optical tokens and keyboard polish across every surface."
      detail="All semantic colour, radius, shadow and motion parameters derive from a single schema."
      open={open()}
      onOpenChange={open.set}
    />
  );
}
```

## API — ToneMorphCard

`ToneMorphCard` (default export; alias `MorphCard`; prop type
`ToneMorphCardProps` / `MorphCardProps`; content type `ToneMorphCardContent` /
`MorphCardContent`; width type `ToneMorphCardMaxWidth` / `MorphCardMaxWidth`;
mode type `ToneMorphCardMode` / `MorphCardMode`; phase type
`ToneMorphCardPhase` / `MorphCardPhase`):

| Prop | Type | Default | Notes |
|---|---|---|---|
| `id` | `string` | — | Shared-bounds key for this card (automatically scoped per component instance) |
| `title` | `string` | — | Trigger and dialog title; dialog accessible name unless `accessibilityLabel` is set |
| `meta` | `string` | — | 13pt mono tabular muted metadata under the title |
| `summary` | `string \| JSX.Element` | — | Trigger summary; strings styled, JSX rendered as-is |
| `detail` | `string \| JSX.Element` | — | Expanded dialog body; strings styled, JSX rendered as-is |
| `badge` | `string \| JSX.Element` | — | Trailing header badge on both card and dialog; strings styled 13pt/500 secondary |
| `open` | `Live<boolean \| undefined>` | — | Controlled open state; the card manages it when omitted |
| `onOpenChange` | `(open: boolean) => void` | — | Called on trigger press open and close requests (close button, scrim, Escape/back); external controlled `open` changes do not call it |
| `maxWidth` | `Live<"sm" \| "md" \| "lg" \| "xl" \| undefined>` | `"md"` | Dialog panel max width 384/448/512/576pt |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Close copy (any `zh*` → 关闭, otherwise "Close") and RTL language inference |
| `rtl` | `Live<boolean \| undefined>` | inferred from `locale` | Force RTL direction and mirrored header (NSH addition) |
| `className` / `class` | `string` | — | Extra classes on the root wrapper |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the root wrapper style (NSH addition; typically width) |
| `accessibilityLabel` | `string \| null` | — | Reader name override for both trigger and dialog |
| `testID` | `string` | — | Root/trigger test ID; suffixes below |

`maxWidth`, `locale`, `rtl`, `style` and `open` accept plain values or
reactive getters (`Live<T>`).

Test ID suffixes: `-root` (outer wrapper), `-dialog` (Dialog host), `-layer`,
`-backdrop`, `-source` (layout-mode source clone), `-panel`, `-panel-header`,
`-panel-title`, `-panel-meta`, `-panel-badge`, `-panel-actions`, `-close`,
`-detail`; the trigger card itself is `testID`, with `-header`, `-title`,
`-meta`, `-badge`, `-summary` inside.

## Look exports (`looks/morph-card.ts`)

- **Types**: `ToneMorphCardMaxWidth` (`"sm" | "md" | "lg" | "xl"`),
  `ToneMorphCardMode` (`"layout" | "clip"`), `ToneMorphCardPhase`
  (`"closed" | "pre" | "open" | "closing"`), `MorphCardRect { x, y, width,
  height }`, `ToneMorphCardLookOptions { maxWidth?, locale?, rtl?, style? }`.
- **Constants**: `MORPH_CARD_WIDTH_PX = { sm: 384, md: 448, lg: 512, xl: 576 }`,
  `MORPH_CARD_MAX_ASPECT_DELTA = 1.25`, `MORPH_CARD_SCRIM_PADDING = 16`,
  `MORPH_CARD_MIN_VIEWPORT_WIDTH = 320`, `MORPH_CARD_MAX_HEIGHT_RATIO =
  0.72`, `MORPH_CARD_MIN_TARGET_HEIGHT = 320`, `MORPH_CARD_TARGET_GROWTH =
  1.45`, `MORPH_CARD_MIN_SOURCE_WIDTH = 80` /
  `MORPH_CARD_MIN_SOURCE_HEIGHT = 40`, `MORPH_CARD_CLIP_ENTER_SCALE = 0.96`,
  `MORPH_CARD_CLIP_EXIT_SCALE = 0.97`, `MORPH_CARD_DETAIL_ENTER_OFFSET = 6`,
  `MORPH_CARD_DETAIL_EXIT_OFFSET = 4`, `MORPH_CARD_STAGGER_MS = 40`,
  `MORPH_CARD_ENTER_PHASE_MS = 16`, `MORPH_CARD_GENTLE_SPRING = { type:
  "spring", stiffness: 320, damping: 34, mass: 1 }`,
  `MORPH_CARD_SPRING_SETTLE_MS = 370`, `MORPH_CARD_EXIT_MS = 120`,
  `MORPH_CARD_REDUCED_MS = 120`, `MORPH_CARD_PRESS_SCALE = 0.99`.
- **Pure functions**:
  - `resolveMorphCardMaxWidth(maxWidth?)` — valid tiers pass through, else
    `"md"`.
  - `resolveMorphCardWidth(maxWidth?)` — 384 / 448 / 512 / 576.
  - `resolveMorphCardCloseLabel(locale?)` — any `zh*` → 关闭, otherwise
    "Close".
  - `resolveMorphCardMode(sourceWidth, sourceHeight, viewportWidth,
    viewportHeight, maxWidth?)` — `"layout"` when the source is smaller than
    80×40 or non-finite; otherwise estimates `targetW = min(max(320,
    viewportWidth − 32), widthPx)` and `targetH = min(viewportHeight × 0.72,
    max(sourceHeight × 1.45, 320))`, returning `"clip"` when either source or
    target aspect ratio differs by more than 1.25×, else `"layout"`.
- **`morphCardLook(options)`** exposes getters/methods: `maxWidth`,
  `maxWidthPx`, `isZh`, `rtl`, `isRtl`, `closeLabel`, `motionState`,
  `reduced`, `instant`, `sharedMotion`, `rootStyle`, `cardStyle`,
  `placeholderStyle`, `triggerHoverStyle`, `triggerActiveStyle`,
  `triggerFocusVisibleStyle`, `cardHeaderStyle`, `infoStackStyle`,
  `titleStyle`, `metaStyle`, `summaryStyle`, `summaryWrapStyle`,
  `trailingStyle`, `badgeTextStyle`, `dialogStyle`, `layerStyle`,
  `scrimStyle`, `scrimMotionStyle(phase)`, `panelStyle`,
  `panelMotionStyle(phase, shared)`, `panelHeaderStyle`, `panelTitleStyle`,
  `panelMetaStyle`, `panelTrailingStyle`, `detailStyle`, `detailTextStyle`,
  `detailMotionStyle(phase, shared)`, `sourceStyle(rect)`,
  `closeButtonStyle`, `closeHoverStyle`, `closeActiveStyle`,
  `closeFocusVisibleStyle`, `closeHitSlop`, `closeGlyphSize`,
  `closeGlyphTint`.

## Behavior and accessibility

- **Two-phase sharedBounds expansion** (full motion and `"layout"` mode):
  1. Pressing the trigger reports `onOpenChange(true)`, measures the trigger
     window rect (`ViewRef.measure()` `pagePosition` and `bounds.size`) and
     resolves the mode.
  2. `pre` phase: `Dialog` opens (`animation="none"`, `autoFocus={false}`);
     the full-window layer renders an inaccessible **source clone** card
     absolutely at the trigger rect, with the `sharedBounds` key and
     `MORPH_CARD_GENTLE_SPRING`. The real trigger becomes an
     `opacity: 0; pointerEvents: none` placeholder to keep layout height and
     is hidden from assistive technology.
  3. One frame later (`MORPH_CARD_ENTER_PHASE_MS = 16ms`) `open` renders the
     panel View with the same `sharedBounds` key and spring. NSH pairs the two
     Views within the same Dialog layout root: bounds glide from the card
     rect to the centered panel, corners from 16pt to 22pt, and old/new
     content crossfades. On `open` focus moves to the close button.
  4. Layout-mode close: `open` → `closing` swaps the panel for the source
     clone at the trigger rect inside the Dialog (reverse pairing); the scrim
     fades out over 120ms; after the gentle spring settles (370ms) the phase
     goes `closed`, the Dialog unmounts and the trigger becomes visible
     again.
- **Anti-distortion guard (`clip` mode)**: when source/target aspect ratios
  diverge past 1.25× (a 480×120 wide strip, or a 260×188 card in a 360×600
  viewport), no `sharedBounds` key is attached. The panel fades in and scales
  0.96 → 1 over 220ms `out`; detail content rises from 6pt below after a 40ms
  stagger over 160ms `out`. Closing fades the panel and scales to 0.97 over
  110ms `exit` and drops detail 4pt; the scrim enters over 180ms `out` and
  exits over 120ms `exit`; the Dialog unmounts after 120ms. The
  `clip-path: inset()` corner interpolation is not reproduced — only
  opacity/scale.
- **Controlled `open`**: turning `open` true (including from an external
  button) runs the same measure + expansion without calling `onOpenChange`;
  turning it false externally plays the close. Trigger presses and close
  button/scrim/Escape/back requests call `onOpenChange`; unmount waits until
  the effective `open` is false.
- **Reduced/instant motion**: reduced motion never mounts a source clone or
  glides — the panel appears in place and cross-fades opacity over 120ms; close
  fades without a clone. Instant motion shows/unmounts directly (0ms).
- **Dismissal**: close button, scrim press, Escape and Android back
  (`Dialog` `onCancel`). The Dialog's `closeOnEscape`,
  `closeOnBackdropPress` and `closeOnSwipe` are all false so the native
  dialog can never hide the panel before the reverse morph runs; the
  component drives the exit phase itself. `role="dialog"` and its name come
  from `Dialog`. The panel and scrim are `accessible={false}` and the scrim
  is hidden from assistive technology; the panel swallows presses so they
  never reach the scrim.
- **Focus**: once the panel exists after opening, focus moves to the close
  button (visible keyboard ring); NSH Dialog supplies the modal focus trap
  (Tab cycles inside the dialog) and returns focus to the trigger on close.
  While closing, the trigger placeholder is unfocusable/inaccessible; on
  unmount it restores `role="button"`, `focusable`,
  `accessibilityState { hasPopup: true, expanded: false }` and its full name.
- **RTL**: `locale` in an RTL base language (ar/he/iw/fa/ur/ps/sd/ug/yi) or an
  explicit `rtl` sets `direction: rtl` on card and panel; the header mirrors
  (close button on the physical left, info stack on the right) and text is
  start-aligned.
- **Light/dark tokens**: trigger `#ffffffff` → `#171719ff`, border
  `#e8e8ebff` → `#262629ff`, card shadow `#09090b09/#09090b06` →
  `#00000052`; panel `#ffffffff` → `#1d1d20ff`, same border, shadow
  `#09090b0d/#09090b1c` → `#0000008f/#00000057`; scrim
  `rgba(9,9,11,0.24)` (`#09090b3d`) → `rgba(0,0,0,0.58)` (`#00000094`); ink
  `#09090bff` → `#fafafaff`; secondary `#323236ff` → `#d4d4d8ff`; muted
  `#505056ff` → `#b4b4baff`; hover edge `#717176ff`.

## Measurements (1000×900 desktop pointer viewport)

- **Trigger cards**: the basic card is 260×188 at (20,65); content starts at
  (41,86), header 218×46 (title 183×22, meta 183×22, badge 27×14 at x232,
  summary 218×90 at y142); 16pt corners, 1pt border, `shadowCard` two layers
  (`#09090b09`, `#09090b06`); title 14/600 line-height 22.68 ink, meta
  13/400 line-height 21.06 mono muted, summary 14/400 line-height 22.68
  muted. Hover edge `#717176ff` and `shadowSm` (y4 blur10 spread−3
  `#09090b0f`); keyboard focus uses 5 shadow layers (`shadowCard` + white
  2pt / ink 4pt / ink 18% 6pt ring). Chinese card 260×143 at x300 (summary
  218×45); RTL card 260×166 at x580 (summary 218×68); controlled card 280×166
  at (20,269) (string badge 22×21); wide strip 480×120 at (320,269); xl card
  240×189 at (300,451); JSX-slot card 260×129 at (20,451).
- **md expansion**: panel 448×186 centered at (276,357), 22pt corners,
  `shadowPopover` (y2 blur6 spread−1 `#09090b0d`, y12 blur28 spread−8
  `#09090b1c`); header 446×84 at (277,358), title 323×24 at (301,378)
  15/600 line-height 24.3, meta 323×21 at (301,404) 13/400 line-height 21.06
  mono, close 28×28 at (671,378) 6pt corners, JSX badge preserved; detail
  446×100 at (277,442), copy 14/400 line-height 22.68 secondary `#323236ff`.
  Full-window scrim `#09090b3d`. Pressing the panel body does not close;
  pressing close logs `basic:true|basic:false`, immediately shows the reverse
  clone `-source` at the trigger rect (20,65,260×188, panel unmounted), and
  after ~370ms unmounts the Dialog and restores trigger opacity 1 and the
  accessible button.
- **Clip guard**: the wide card expands to a 448×144 panel at (276,378); Esc
  closing shows no `-source` clone (panel exits in place); scrim dismissal
  logs `wide:true|wide:false|wide:true|wide:false`. The Chinese sm card's
  panel is 384×164 at (308,368) with close label 关闭 and Escape closes it.
- **Controlled / width / RTL / JSX**: an external press opens the controlled
  card without writing the log; the lg panel is 512×164 at (244,368) (string
  badge 22×21 at x673 y393); pressing close logs `controlled:false` and the
  card closes when the parent's `open=false` arrives. The xl panel is 576×164
  at (212,368) (header 574). RTL panel 448×142 at (276,379): close on the left
  (301,400), title block on the right (341,400, 358 wide). JSX summary/detail
  text renders as passed.
- **Keyboard**: Tab ×2 (scheme → basic card) shows the 5-layer focus ring;
  Enter opens and the close button is auto-focused (3 layers: white 2pt, ink
  4pt, ink 18% 6pt); Space closes and logs `basic:false`; focus returns to
  the trigger and Enter reopens; Tab keeps focus on the dialog's close
  button; Escape closes and returns focus; the trigger's accessibility node
  is null the whole time the dialog is open.
- **Reduced motion**: opens with no `-source` clone, the panel appears in
  place and fades to opacity 1 (scrim opacity 1); Escape closes without a
  clone and unmounts.
- **Dark**: trigger `#171719ff`, border `#262629ff`, single shadow
  `#00000052`; panel `#1d1d20ff`, border `#262629ff`, shadow
  `#0000008f/#00000057`; scrim `#00000094`; title `#fafafaff`, meta
  `#b4b4baff`, detail `#d4d4d8ff`; corners stay 16/22pt.

## Differences from Tone

- **No motion/react `layoutId` / `LayoutGroup` / `AnimatePresence`**: Tone
  morphs a `motion.div layoutId` within one DOM tree (with per-title/meta
  `layout="position"` keys) and holds exiting nodes through `AnimatePresence`.
  NSH shared elements only pair within one layout root, and `nsh/base`
  `Dialog` is its own layout root, so views cannot pair across it. This
  implementation therefore renders an invisible source clone placed on the
  measured trigger rect for one frame inside the Dialog, then swaps to the
  panel with the same `sharedBounds` key and gentle spring — bounds and
  corners glide and the contents crossfade (titles do not get their own
  position-only morph). Scrim and detail transparency use style transitions
  instead of `AnimatePresence`, with timer-driven unmount. Keeping both ends
  inside the Dialog preserves the native modal focus trap, focus return and
  dialog semantics.
- **No clip-path animation**: Tone's clip guard animates `clipPath: inset(6%
  4% …)` alongside scale; NSH animates opacity and scale (0.96 → 1 enter,
  0.97 exit) plus the staggered detail rise, without interpolating
  `clip-path`. Corner interpolation and content crossfade in layout mode are
  still handled natively by `sharedBounds`.
- **No `data-tone-morph-mode` DOM attribute**: NSH writes no arbitrary
  `data-*`; the guard selection is exported as `resolveMorphCardMode` and
  visible in behavior (layout mode renders a `-source` clone while closing;
  clip mode does not). Controlled opens from outside also rerun the aspect
  guard (Tone only runs it from the trigger click).
- **No React Portal / `useDialogA11y` / DOM ref**: `nsh/base` `Dialog`
  provides the modal layer, `role="dialog"`, name, focus trap, focus return
  and Escape/Android back `onCancel`; no forwarded DOM ref, rest attributes or
  `aria-*` exist. `closeOnEscape/closeOnBackdropPress/closeOnSwipe` are off so
  the component can own the reverse morph before unmount. Backgrounds are kept
  out of the accessibility tree by the modal Dialog and the trigger's
  `accessibilityElementsHidden` / `importantForAccessibility=
  "no-hide-descendants"` (no manual `inert` on siblings).
- **Props / exports**: keeps Tone's `id`, `title`, `meta`, `summary`,
  `detail`, `badge`, `open`, `onOpenChange`, `maxWidth`, `locale`,
  `className`, and adds `rtl`, `class`, `style`, `testID`,
  `accessibilityLabel` plus `Live` reactivity for
  `open`/`maxWidth`/`locale`/`rtl`/`style`; aliases export `MorphCard`,
  `MorphCardProps`, `MorphCardMaxWidth`, `MorphCardMode`,
  `MorphCardPhase`.
- **Locale / RTL**: Tone only treats `"zh"`/`"zh-tw"` as Chinese; NSH treats
  every `zh*` as Chinese (`isChineseLocale`) and maps RTL base languages (or
  an explicit `rtl`) to direction and header mirroring.
- **JSX `summary`/`detail`/`badge`**: Tone's JSX nodes inherit Tailwind text
  styles; NSH renders JSX as-is inside the slot (`summary`/`detail` do not
  get the 14pt font or colors automatically, and `badge` is not auto-centered)
  — pass styled `Text` yourself. Strings are still styled with the typography
  above.
- **Close button**: built on `nsh/base` `Button` with the ghost `icon-sm`
  look (28×28pt on pointer, 6pt corners, 14pt `x` glyph, 3-layer focus ring)
  — same behavior as Tone's ghost icon-sm ToneButton, and directly focusable
  via `ref.focus()` for initial focus. The trigger opens via native
  Space/Enter (Tone handles keydown itself).
- **Initial open**: when `open` starts true the card mounts directly in the
  panel state (no entrance morph), matching Tone's initial `portalActive`;
  external controlled opens play the full entrance.
