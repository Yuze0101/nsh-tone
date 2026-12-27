---
title: Hover Card
description: "ToneHoverCard — Tone UI's hover preview card on nsh/base HoverCard + looks/hover-card.ts: 256pt paper card (16pt corners, hairline edge, matte shadow), 160ms open / 140ms close delays, bottom/start placement with 6pt offset, a 360pt-capped scrollable body, controlled/uncontrolled state and touch press toggling."
order: 45
group: core
---

# Hover Card

`ToneHoverCard` is Tone's rich hover preview card: it wraps `nsh/base`
`HoverCard`, which owns placement, pointer-rest/leave timing, Escape and
outside-press dismissal, and touch press toggling. The Tone layer supplies
the look through `hoverCardLook` in `looks/hover-card.ts`: the wider floating
paper card (**256pt** by default, Tone's `w-64`), **16pt** `radii.lg` corners,
1px `tone-border` edge, `tone-bg-popover` surface, `shadowPopover`, 16pt
padding and 8pt gaps. As in Tone, the card carries no fixed profile layout —
`children` is app-composed content (avatar tile, name/role, bio, meta, stats
and actions can all be built with ToneButton / ToneIcon / tokens; see the
example below).

- **Opening and closing**: on desktops the card opens after the pointer rests
  on `trigger` for `openDelay` (default **160ms**), stays open while the
  pointer is on the trigger or the card, and closes `closeDelay` (default
  **140ms**) after the pointer leaves both; Escape and an outside press close
  it at once (`reason: "cancel"` / `"pressOutside"`, and an outside press
  still reaches the pressed control). Keyboard focus does not open the card;
  the card takes no focus and traps none. It takes the pointer and presses,
  so buttons and links inside work. On touch/no-pointer platforms a press on
  `trigger` toggles the card (`reason: "triggerPress"`) and a press outside
  closes it; `trigger` keeps its own role, presses and styles.
- **Placement**: defaults to `placement="bottom"`, `align="start"`,
  `offset={6}`, `margin={8}` (safe-area margin); the base flips to the other
  side when only that one has room, and `onPosition` reports the final side,
  bounds and available room. The card is 256pt wide by default (`width`
  overrides) and sizes its height to the content.
- **Height cap and scrolling**: `children` are wrapped by default in a
  `Scroll` (`scrollbar={false}`) that shrinks via `flexShrink: 1` +
  `minHeight: 0` under `maxHeight` (default **360pt**, Tone's
  `max-h-[min(360px,…)]`), so long previews scroll inside the card.
  `scrollable={false}` switches to a plain `View` (keeping the same cap and
  padding, without the scroll container). `bodyStyle` extends the body.
- **Open state**: `open` controlled or internal (seeded by `defaultOpen`);
  every open/close request reports through
  `onOpenChange({ open, reason })` (`hover` / `triggerPress` /
  `pressOutside` / `cancel`), and controlled apps mirror `open` there.
  `onOpen` fires once shown; `onClose` fires after the exit transition.
- **Motion**: the popup fades in and scales from 0.96 over 160ms with
  `cubic-bezier(0.23, 1, 0.32, 1)`, and fades/scales out on close. The card
  re-reads tokens when the theme changes.

## Usage

```tsx
import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneHoverCard } from "nsh-tone";

const open = signal(false);
<ToneHoverCard
  width={272}
  openDelay={120}
  closeDelay={120}
  open={open()}
  onOpenChange={(e) => open.set(e.open)}
  trigger={
    <View role="link" testID="mention-mira">
      <Text style={{ color: String(token("tone-info-ink")) }}>@mira</Text>
    </View>
  }
>
  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
    <View
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: String(token("tone-bg-subtle")),
        borderWidth: 1,
        borderColor: String(token("tone-border")),
      }}
    >
      <Text style={{ fontWeight: 600, color: String(token("tone-ink")) }}>MC</Text>
    </View>
    <View style={{ gap: 2 }}>
      <Text style={{ fontSize: 15, fontWeight: 600, color: String(token("tone-ink")) }}>Mira Chen</Text>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Design lead · Platform</Text>
    </View>
  </View>
  <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>
    Shapes the components teams build on.
  </Text>
  <ToneButton size="sm" label="Follow" />
</ToneHoverCard>;

// Top/center, 240pt wide, 180pt body cap; an app can pin it fully controlled
<ToneHoverCard
  open={pinned()}
  onOpenChange={(e) => pinned.set(e.open)}
  placement="top"
  align="center"
  offset={10}
  width={240}
  maxHeight={180}
  scrollable
  onPosition={(e) => console.log(e.placement)}
>
  {rows}
</ToneHoverCard>;

// Static preview without the scroll wrapper
<ToneHoverCard scrollable={false} openDelay={0} closeDelay={0} trigger={chip}>
  <Text>Quick preview</Text>
</ToneHoverCard>;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `trigger` | `JSX.Element` | — | The previewed trigger: resting the pointer on it opens the card (press toggles on touch) and the card is placed against it; keeps its own role and presses. |
| `children` | `JSX.Element` | — | Card content, made on each opening; inside the capped scroll area by default. |
| `open` | `boolean` | — | Controlled visibility; without it the card owns state (from `defaultOpen`). |
| `defaultOpen` | `boolean` | `false` | Open at first while uncontrolled. |
| `openDelay` | `number` | `160` | Pointer rest before opening (ms; `Infinity` only opens from the app or a touch press). |
| `closeDelay` | `number` | `140` | Time after the pointer leaves trigger and card before closing (ms; `Infinity` only closes on Escape/outside press/app). |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | Side of the trigger; flips when only the other has room. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Alignment along that side. |
| `offset` | `number` | `6` | Gap between trigger and card (pt). |
| `margin` | `number` | `8` | Distance kept from safe-area edges (pt). |
| `width` | `number` | `256` | Card width (pt). |
| `maxHeight` | `number` | `360` | Body height cap (pt). |
| `scrollable` | `boolean` | `true` | Wrap content in the scroll viewport; `false` uses a plain View. |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | Open/close requests with reason (`hover`, `triggerPress`, `pressOutside`, `cancel`). |
| `onOpen` / `onClose` | `() => void` | — | After appearing / after removal on close. |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | Popup placed: final side, root bounds and available room. |
| `testID` | `string` | — | Card id; body is `${testID}-body`. |
| `accessibilityLabel` | `string` | — | Accessible label on the card. |
| `style` | `Live<ViewStyle>` | — | Extra card style over `hoverCardLook`. |
| `bodyStyle` | `ViewStyle` | — | Extra body style (scroll viewport or plain View). |
| `class` | `string` | — | Card class. |

Exports: `ToneHoverCard` (also default), `ToneHoverCardProps`,
`ToneHoverCardPlacement`, `ToneHoverCardAlign`. Look: `hoverCardLook({ width,
maxHeight, style })` in `looks/hover-card.ts`, returning `cardStyle`,
`bodyStyle` (`flexShrink: 1`, `minHeight: 0`, `maxHeight`) and
`bodyContentStyle` (`gap: 8`); exported from `nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Card surface | `tone-bg-popover` → `#ffffffff`, 1px `tone-border` → `#e8e8ebff`, 16pt corners, `shadowPopover` | `#1d1d20ff` / `#262629ff` |
| Example avatar tile (app-composed) | 40×40 circle, `tone-bg-subtle` `#fafafaff` + `tone-border` `#e8e8ebff` | `#121213ff` / `#262629ff` |
| Example title/body (app-composed) | `tone-ink` `#09090bff`, title 15pt/600 | `#fafafaff` |
| Example secondary copy (app-composed) | `tone-ink-muted` `#505056ff`, 12pt | `#b4b4baff` |
| Example link trigger | `tone-info-ink` `#1d5796ff` | `#70b8ffff` |

Measured (900×700 desktop Linux): the default card is **256pt** wide with
corners `[16, 16, 16, 16]`, 1px on all four edges and a shadow;
`placement="bottom" align="start" offset={6}` puts the card's left edge on
the trigger's left edge and its top at trigger bottom + 6pt;
`placement="top" align="end" offset={10}` with `width={220}` aligns the card's
right edge to the trigger's right edge with a **10pt** gap above the trigger.
With `maxHeight={160}` the 20-row body viewport is **≤160pt** tall (card
≤196pt) and wheel `y=120` moves the first row up; the default cap is 360pt.
Default 160ms/140ms delays were verified through a 280ms/180ms fixture: still
hidden at 100ms of rest, still shown 80ms after leaving, then gone;
`scrollable={false}` renders `-body` as a plain View.

## Accessibility & keyboard

- The trigger keeps its own role (link/button) and presses: on desktops a
  press still reports the trigger's `onPress` and a hover can open the card;
  on touch a press toggles it (`triggerPress`). The card does not take or trap
  focus and keyboard focus does not open it; controls inside are focusable
  and work normally (measured: Follow inside the card becomes Following and
  increments the count, Message fires, and the card stays open while the
  pointer is on it).
- Escape and outside presses close immediately (`cancel` / `pressOutside`);
  outside presses still reach the pressed control (measured: pressing the
  scheme toggle closes the card and toggles the theme). When controlled, hover
  requests go through `onOpenChange` so an app can pin the card open (it stays
  after the pointer leaves) and close it itself; app-driven closes do not
  report a base reason.
- `accessibilityLabel` is set on the card container; readers see the text and
  buttons inside. The body scroll area stays uncluttered with
  `scrollbar={false}` while `Scroll` handles wheel/touch scrolling.

## Audit & verification

- Component tests: `tests/components/hover-card.test.tsx` **4/4** (fixture
  `tests/components/entries/hover-card.tsx`, light/dark 900×700 desktop
  Linux):
  1. Profile hover: opens after the default delay (`profile:true:hover`),
     256pt wide, 16pt corners, `#ffffffff` surface/`#e8e8ebff` edge/1px/
     shadow, default bottom/start placement with 6pt gap, 40×40 circle avatar
     `#fafafaff`/`#e8e8ebff`, name 15pt/600 `#09090bff`, role 12pt
     `#505056ff`, body 13pt, body box ≤360pt; hovering into the card keeps
     it open after 180ms, Follow updates the count to `follows:1` and
     `1205 Followers` with the Following label, Message logs; leaving closes
     and logs `profile:false:hover`.
  2. Delays and placement: 280ms open delay (hidden at 100ms), 180ms close
     delay (still shown 80ms after leaving); Escape logs `false:cancel`; an
     outside button press logs `false:pressOutside` and still fires; top/end
     alignment on a 220pt card matches the trigger's right edge with a 10pt
     gap above.
  3. Long body and controlled: `maxHeight={160}` body ≤160pt and card ≤196pt,
     wheel y=120 moves row 1 up, leaving closes; the pinned controlled card
     opens from an outside toggle and stays 160ms after the pointer leaves,
     and Close preview inside closes it from the app (`app-close`); hovering
     the controlled trigger opens via `onOpenChange` (`true:hover`) and
     Escape asks to close (`false:cancel`).
  4. Trigger press and scheme: pressing the role link reports `press` and a
     hover can open the card; in dark the card is `#1d1d20ff`/`#262629ff`,
     name `#fafafaff`, role `#b4b4baff`, tile `#121213ff`/`#262629ff`; back
     in light it is `#ffffffff`/`#09090bff`/`#fafafaff`.
- Gallery: `gallery/src/demos/hover-card.tsx` in the **Overlays & Menus card**
  (between PopoverDemo and DropdownDemo): a preview card with status line
  `demo-hover-status` and mention trigger `@mira` (`role="link"`) that shows
  Mira Chen's profile card (avatar tile, name/role, bio, place and followers,
  Follow/Message) on hover or press; the touch press-toggle path is covered
  by `gallery/App.test.tsx` **3/3** (press trigger opens → Follow →
  `Following Mira Chen` → press trigger again closes → `Preview closed`).
  Gallery headless height 5900→**6000**, web screenshot 1100×5600→
  **1100×5750** (footer checked visible).
- Screenshots: `docs/screenshots/hover-card/{light,dark}.png` (760×440): the
  @mira profile card floating below the preview card (left-aligned to the
  trigger with a 6pt gap, 272pt wide), paper edge, 16pt corners, avatar tile,
  title/role, two-line bio, place and 1,204 Followers, solid Follow and
  secondary Message buttons; both schemes reviewed by eye, and
  `docs/screenshots/gallery/{light,dark}.png` recaptured with the footer
  checked.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **179 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot.
  Full harness `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
