---
title: Drawer
description: "ToneDrawer — Tone UI's bottom drawer on nsh/base Sheet + looks/drawer.ts: top-rounded paper panel, 88% default height cap, grabber, optional 36pt icon header + close button, scrollable body, fixed footer, swipe-to-close by default, detents and controlled/uncontrolled open state."
order: 44
group: core
---

# Drawer

`ToneDrawer` is the mobile-first bottom drawer alongside `ToneSheet`: it wraps
`nsh/base` `Sheet` (`side="bottom"`) directly, reuses the panel paper, grabber
pill and grabber hit area from `looks/overlay.ts` (`sheetPanelStyle("bottom")`,
`sheetGrabberStyle`, `sheetGrabberHitStyle`), and takes its drawer-specific
layout from `drawerLook` in `looks/drawer.ts`. The base owns the modal layer,
focus trap and return, Escape/Android back/backdrop cancel, downward drag and
detents; Tone adds:

- **Bottom panel**: `sheetPanelStyle("bottom")` paper (`tone-bg-popover`
  surface, 1px `tone-border` edge, 16pt `radii.lg` top corners, square bottom
  corners, 16pt padding, `gap: 12`, `shadowPopover`), with `drawerLook`
  tightening the top padding to **8pt** for the grabber and defaulting
  **`maxHeight` to `"88%"`** (a number in points or a percentage is accepted)
  so the scrim stays visible under tall drawers. `style`/`class` extend the
  panel; `backdropStyle` extends `tone-scrim`.
- **Grabber**: shown by default (`showGrabber={false}` hides it), a centered
  36×5 `tone-border-strong` pill inside a hit area padded 8pt vertically and
  32pt horizontally. Readers see it as `adjustable`, named `"Drawer handle"`
  by default (`grabberLabel` renames it); with `detents`, pressing advances
  the rest height. `closeOnSwipe` defaults to **`true`** (unlike ToneSheet's
  default): dragging down on the grabber/non-scrolling area past 30% of the
  panel height or 800pt/s closes with `reason: "swipe"`, shorter drags spring
  back.
- **Header**: optional `icon` in a 36×36 neutral tile (`tone-bg-subtle` fill +
  `tone-border` edge + 10pt corners, 18pt `tone-ink-muted` icon; light
  `#fafafaff`/`#e8e8ebff`, dark `#121213ff`/`#262629ff`) 12pt before the
  title/description column. `title` uses `dialogTitleStyle` (17pt/600
  `tone-ink`, −0.015em) and `description` `dialogTextStyle` (13pt
  `tone-ink-secondary`); a ghost `icon-sm` close button (`x`, reader name
  `"Close"` by default, hidden by `showClose={false}`) sits on the trailing
  edge. With no title/description/icon and no close button the header is not
  rendered.
- **Scrollable body**: `children` are wrapped by default in a `Scroll`
  (`scrollbar={false}`) that shrinks inside the panel height cap via
  `flexShrink: 1` + `minHeight: 0`, with a 12pt content gap; long lists scroll
  inside the drawer while the header and footer stay fixed.
  `scrollable={false}` renders a plain `View` (`gap: 12`, `flexShrink: 1`) in
  normal flow. `bodyStyle` extends the scroll viewport or plain body box.
- **Fixed footer**: `footer` renders at the bottom of the panel outside the
  scroll area as a trailing-aligned, wrapping row with `gap: 8` and
  `flexShrink: 0`; `footerStyle` extends it. Buttons are the app's own
  `ToneButton`s (measured 32pt tall in the desktop fixture).
- **State and callbacks**: `open` controlled or internal (`defaultOpen`
  seeds it); `closeOnEscape` defaults `true`, `closeOnBackdropPress` `true`
  and `closeOnSwipe` `true`. The header close button calls
  `onOpenChange({ open: false, reason: "cancel" })` and closes the
  uncontrolled drawer; Escape/back/backdrop/swipe are first reported through
  `onCancel()` (whether or not closing is allowed), then forwarded through
  `onOpenChange({ open, reason })` (`cancel` / `backdropPress` / `swipe`)
  when allowed. Footer buttons close `open` and record outcomes in their own
  `onPress` (as with ToneSheet/ToneDialog). `detents`, `detent`,
  `defaultDetent`, `onDetentChange`, `onOpen` and `onClose` pass through to
  the base `Sheet`.
- **Accessible name**: `accessibilityLabel ?? title ?? "Drawer"`, so untitled
  action drawers still read as `Drawer`; the reader role is `dialog` with
  `adjustable` grabber, close button, body inputs and footer actions.

## Usage

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDrawer, ToneInput } from "nsh-tone";

const open = signal(false);
<ToneButton label="Filter notes" icon="sliders-horizontal" onPress={() => open.set(true)} />
<ToneDrawer
  open={open()}
  title="Filter notes"
  description="Refine the list · bottom drawer"
  icon="sliders-horizontal"
  onCancel={() => console.log("cancelled")}
  onOpenChange={(e) => open.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => open.set(false)} />
      <ToneButton label="Apply" onPress={() => open.set(false)} />
    </>
  }
>
  <ToneInput label="Search" placeholder="Search notes…" leadingIcon="search" />
</ToneDrawer>;

// Detents: medium/tall rest heights switched by the handle or drag; swipe-to-close on by default
<ToneDrawer
  open={snap()}
  title="Activity"
  description="Drag or press the handle"
  detents={["medium", "large"]}
  defaultDetent="medium"
  grabberLabel="Resize drawer"
  onDetentChange={(e) => detent.set(e.detent)}
  onOpenChange={(e) => snap.set(e.open)}
>
  <ToneScrollArea style={{ maxHeight: 260 }}>{rows}</ToneScrollArea>
</ToneDrawer>;

// Untitled action drawer with a 420pt cap
<ToneDrawer
  open={bare()}
  showClose={false}
  showGrabber={false}
  maxHeight={420}
  onOpenChange={(e) => bare.set(e.open)}
>
  <Text>Quick actions</Text>
</ToneDrawer>;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Controlled visibility; without it the drawer owns its state (closed unless `defaultOpen`). |
| `defaultOpen` | `boolean` | `false` | Open at first while uncontrolled. |
| `title` | `string` | — | Header title; also the accessible name unless `accessibilityLabel` is set. |
| `description` | `string` | — | Supporting copy under the title. |
| `icon` | `ToneIconName` | — | Lucide icon in the 36pt neutral header tile. |
| `children` | `JSX.Element` | — | Body content (inside the scroll viewport by default). |
| `footer` | `JSX.Element` | — | Fixed footer content (trailing row, `gap: 8`, wraps). |
| `showClose` | `boolean` | `true` | Show the header close button. |
| `closeLabel` | `string` | `"Close"` | Accessible close-button name. |
| `showGrabber` | `boolean` | `true` | Show the top grabber handle. |
| `grabberLabel` | `string` | `"Drawer handle"` | Accessible grabber name. |
| `closeOnEscape` | `boolean` | `true` | Escape / Android back closes (still reports `onCancel`). |
| `closeOnBackdropPress` | `boolean` | `true` | Backdrop press closes (still reports `onCancel`). |
| `closeOnSwipe` | `boolean` | `true` | Swipe-down close (on by default for drawers; past 30% height or 800pt/s). |
| `autoFocus` | `boolean` | `true` | Move focus to the first control on open. |
| `detents` | `SheetDetent[]` | — | Rest heights (`"medium"` / `"large"` / `{ height }` / `{ fraction }`). |
| `detent` / `defaultDetent` | `SheetDetent` | — | Controlled rest detent / initial detent (smallest by default). |
| `onDetentChange` | `(e: { detent: SheetDetent }) => void` | — | User moved the drawer to another detent. |
| `maxHeight` | `number \| \`${number}%\`` | `"88%"` | Panel height cap in points or a window percentage. |
| `scrollable` | `boolean` | `true` | Wrap `children` in a vertical shrinking scroll viewport. |
| `onOpen` / `onClose` | `() => void` | — | After appearing / after going away. |
| `onCancel` | `() => void` | — | Dismiss attempt (Escape, back, backdrop, swipe) whether or not closing is allowed. |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | Close request or close button; sync `open` when controlled. |
| `accessibilityLabel` | `string \| null` | `title` → `"Drawer"` | Accessible dialog name. |
| `testID` | `string` | — | Sheet root id; content `${testID}-content`, header `-header`, icon `-icon`, copy column `-copy`, title `-title`, description `-description`, body `-body`, footer `-footer`, close `-close`. |
| `style` / `class` | `Live<ViewStyle>` / `string` | — | Extra panel style (over `sheetPanelStyle("bottom")` + `drawerLook`) / panel class. |
| `backdropStyle` | `ViewStyle` | — | Extra style over `tone-scrim`. |
| `footerStyle` / `grabberStyle` / `bodyStyle` | `ViewStyle` | — | Extra style on the footer / grabber hit area / body (scroll viewport or plain View). |

Exports: `ToneDrawer` (also default), `ToneDrawerProps`,
`ToneDrawerMaxHeight`, `ToneDrawerDetent`, `OpenChangeReason`. Look:
`drawerLook` in `looks/drawer.ts` (`panelStyle`, `contentStyle`,
`headerStyle`, `iconTileStyle`, `iconTint`, `copyStyle`, `bodyStyle`,
`bodyScrollStyle`, `bodyContentStyle`, `footerStyle`), exported from
`nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Panel | `tone-bg-popover` fill, 1px `tone-border`, 16pt top corners, `shadowPopover` | same tokens' dark values (`#1d1d20` / `#262629`) |
| Scrim | `tone-scrim` | same token's dark value |
| Title | `#09090bff` 17pt / 600 | `#fafafaff` 17pt / 600 |
| Description | `#323236ff` 13pt / line-height 21.06 | `#d4d4d8ff` 13pt |
| Icon tile | bg `#fafafaff` / edge `#e8e8ebff` / radius 10 / 36×36 | bg `#121213ff` / edge `#262629ff` |
| Primary button (Apply/Send) | `#09090bff` | `#fafafaff` |
| Grabber | `tone-border-strong` 36×5 pill with 16/32pt hit area | same token's dark value |

Measured layout (900×900, Linux desktop): default drawer content x=17 width 866
(panel 1px border + 16pt horizontal padding); content y=765 height 74 (title
20pt at y=765, description 21pt at y=789), close button 28×28 at x=855 y=765;
footer y=851 height 32 width 866, Got it 77×32 flush with the footer's
trailing edge. With the 36×36 icon tile, Share content y=740 height 99, body
scroll viewport y=799 height 40, footer y=851. The long drawer with
`maxHeight={300}` has content y=642 height 197, body viewport y=699 height
140 (16 list rows clipped and scrollable; wheel y=120 moves row 1 up), footer
y=851 height 32 fully visible; `scrollable={false}` puts the plain body View
at y=822 height 17. Touch platforms use 32pt buttons; in the 760×440 shot the
filter drawer body is y=296 height 83 and footer y=391 height 32, flush with
the window bottom.

## Accessibility & keyboard

- The base `Sheet` presents the drawer as a modal `dialog` named
  `accessibilityLabel` → `title` → `"Drawer"`; focus enters the panel on open
  and returns to the trigger on close, Tab loops inside. The reader tree holds
  the `adjustable` grabber (name `grabberLabel`, default `Drawer handle`), the
  close `button` (`Close`), body controls and footer action buttons.
- With `detents`, the grabber's adjustable action/press switches rest heights
  (measured pressing `Resize drawer` moves the mirror from `detent:none` to
  `detent:large`); without `detents` it remains adjustable but pressing does
  not change a detent.
- `closeOnSwipe` is true by default: dragging `label:Drawer handle` down 220pt
  closes the drawer and reports `swipe:cancel|open:false:swipe` (`onCancel`
  before `onOpenChange`). With `closeOnEscape={false}`, Escape only reports
  `guarded:cancel` and the drawer stays open; its header close button still
  closes with `open:false:cancel`. A bare drawer with `showClose={false}` and
  `showGrabber={false}` is named `Drawer` and exposes only its footer button.
- The body scroll viewport keeps the base gesture arbitration: inner scroll
  regions scroll, the grabber/non-scrolling area swipes down to close; close
  and footer buttons are ordinary `ToneButton`s (Enter/Space activation).

## Audit & verification

- Component tests: `tests/components/drawer.test.tsx` **6/6** (fixture
  `tests/components/entries/drawer.tsx`, light/dark 900×900 desktop Linux; 8
  fixtures):
  1. Uncontrolled bottom drawer: role/name/child order (`adjustable:Drawer
     handle`, `button:Close`, `button:Got it`), content/title/description/
     close/footer coordinates, title 17/600 `#09090bff` and description 13pt
     `#323236ff`, Got it `#09090bff` trailing alignment; close closes with
     `default:open:false:cancel`.
  2. Controlled icon header + scroll body + footer: 36×36 neutral tile
     (`#fafafaff`/`#e8e8ebff`/radius 10), body viewport x17 width 866 height
     40, footer y851, Send `#09090bff`; Escape →
     `share:cancel|open:false:cancel`; Cancel and Share close and log
     `cancelled` / `sent`.
  3. Height cap and scrolling: `maxHeight={300}` content y642 height 197, body
     viewport y699 height 140, footer y851 height 32 within 900; wheel y=120
     moves row 1 up; `scrollable={false}` body View y822 height 17 with
     content height 74.
  4. Detents / guarded / bare: pressing `Resize drawer` switches to
     `detent:large`; refused Escape only logs `guarded:cancel` and keeps it
     open, header close closes; untitled grabber-less close-less drawer is
     named `Drawer` with only the Done button.
  5. Default swipe-to-close: dragging the grabber 220pt down closes and logs
     `swipe:cancel|open:false:swipe`.
  6. Dark and live toggle: dark title `#fafafaff`, description `#d4d4d8ff`,
     tile `#121213ff`/`#262629ff`, primary button `#fafafaff`; back in light
     the tile is `#fafafaff`/`#e8e8ebff`, title `#09090bff`, description
     `#323236ff`, primary `#09090bff`.
- Gallery: `gallery/src/demos/drawer.tsx` sits in the **Overlays & Menus
  card** between SheetDemo and PopoverDemo: a preview card with status line
  `demo-drawer-status` and triggers Filter notes (`icon="sliders-horizontal"`,
  search field, Cancel/Apply) and Share note (`icon="send"`).
  `gallery/App.test.tsx` **3/3** passes (Filter notes opens with the
  adjustable grabber → Apply → `Filters applied`; Share note → Cancel →
  `Share cancelled`). Gallery headless height 5720→**5900**, web screenshot
  1100×5420→**1100×5600**; light/dark recaptured and the footer checked
  unclipped.
- Screenshots: `docs/screenshots/drawer/{light,dark}.png` (760×440): the
  filter drawer open over the preview card (title area, two trigger buttons
  and status line dimmed behind the scrim): top-rounded panel, centered
  grabber, neutral icon tile, Filter notes title/description, close button,
  Search input, supporting copy and trailing Cancel/Apply; both schemes
  reviewed by eye.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **175 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot.
  Full harness `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
