---
title: Sheet
description: ToneSheet — Tone UI's edge sheet on nsh/base Sheet with bottom/top/left/right panels, paper corners, scrim backdrop, grabber handle, title/description/body/footer slots, controlled/uncontrolled open state, Escape/backdrop/swipe cancel, detents and accessibility semantics.
order: 11
group: core
---

# Sheet

`ToneSheet` wraps `nsh/base` `Sheet` (edge panel over a backdrop, slide/fade
motion, focus trap and return, Escape/Android back/backdrop press/swipe cancel,
detents and grabber handle, screen-reader dialog semantics) in Tone's drawer:

- **Panel**: `sheetPanelStyle` (`tone-bg-popover` paper, 1px `tone-border`
  edge, `radius-lg` 16pt inner corners, 16pt padding, `gap: 12`,
  `shadowPopover`); bottom/top panels span the full width, left/right panels
  are 320/360/custom wide (default 360, `maxWidth: "90%"`, capped to window −48pt).
- **Backdrop**: `tone-scrim` (`backdropStyle` appends); a press, Escape and
  Android back all cancel.
- **Grabber**: bottom sheets show a grabber by default (`sheetGrabberHitStyle`
  touch area + `sheetGrabberStyle` 36×5 `tone-border-strong` rounded pill);
  with `detents` screen readers adjust it (named `Sheet handle` by default,
  `grabberLabel` overrides), and a press cycles the detents.
- **Header/body/footer**: `title` (`dialogTitleStyle`) + `description`
  (`dialogTextStyle`) + ghost `icon-sm` close button (`x`, named `Close` by
  default); `children` is the body; `footer` feeds the base sheet's footer at
  the panel's bottom, trailing-aligned (`gap: 8`), staying visible at every
  detent.

## Usage

```tsx
import { signal } from "nsh";
import { ToneButton, ToneSheet, ToneInput } from "nsh-tone";

const open = signal(false);
<ToneButton label="Filters" onPress={() => open.set(true)} />
<ToneSheet
  open={open()}
  title="Filters"
  description="Refine the list"
  onOpenChange={(e) => open.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => open.set(false)} />
      <ToneButton label="Apply" onPress={() => open.set(false)} />
    </>
  }
>
  <ToneInput label="Search" placeholder="Search notes…" leadingIcon="search" />
</ToneSheet>

// Right side details panel
<ToneSheet
  side="right"
  width={320}
  open={details()}
  title="Details"
  description="Right side panel"
  onOpenChange={(e) => details.set(e.open)}
>
  <Text>Owner · Ada Lovelace</Text>
</ToneSheet>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` | — | Controlled visibility; without it the sheet owns state |
| `defaultOpen` | `boolean` | `false` | Uncontrolled initial open |
| `side` | `"bottom" \| "top" \| "left" \| "right"` | `"bottom"` | Edge the panel slides from |
| `title` | `string` | — | Header title; also the reader name unless `accessibilityLabel` is set |
| `description` | `string` | — | Supporting copy under the title |
| `children` | `JSX.Element` | — | Sheet body |
| `footer` | `JSX.Element` | — | Footer actions (trailing-aligned row; pinned to the visible panel at every detent) |
| `showClose` | `boolean` | `true` | Show the header close button |
| `closeLabel` | `string` | `"Close"` | Reader name of the close button |
| `showGrabber` | `boolean` | `true` on bottom, else `false` | Show the grabber pill |
| `grabberLabel` | `string` | `"Sheet handle"` | Reader name of the grabber |
| `width` | `number` | `360` | Left/right panel width (clamped by window −48 and 90%) |
| `closeOnEscape` | `boolean` | `true` | Escape / Android back closes it (`onCancel` still fires either way) |
| `closeOnBackdropPress` | `boolean` | `true` | Backdrop press closes it (`onCancel` still fires either way) |
| `closeOnSwipe` | `boolean` | `false` | Bottom sheet follows a downward swipe and closes past 30% height or 800pt/s |
| `autoFocus` | `boolean` | `true` | Focus enters the first control on open |
| `detents` | `SheetDetent[]` | — | Bottom sheet rest heights (`"medium"` / `"large"` / `{ height }` / `{ fraction }`) |
| `detent` / `defaultDetent` | `SheetDetent` | — | Controlled rest detent / initial rest detent (default smallest) |
| `onDetentChange` | `(e: { detent: SheetDetent }) => void` | — | The user moved it to another detent |
| `onOpen` / `onClose` | `() => void` | — | Finished appearing / went away |
| `onCancel` | `() => void` | — | The user tried to dismiss (Escape, back, backdrop, swipe), allowed or not |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | Close request or close button (reason `"cancel"`); sync `open` when controlled |
| `accessibilityLabel` | `string \| null` | `title` | Reader dialog name |
| `testID` | `string` | — | Sheet root id; content `${testID}-content`, title `${testID}-title`, description `${testID}-description`, close `${testID}-close`, footer `${testID}-footer` |
| `style` / `class` | style / class | — | Extra panel style over `sheetPanelStyle` / panel classes |
| `backdropStyle` | `ViewStyle` | — | Extra style over the `tone-scrim` backdrop |
| `footerStyle` / `grabberStyle` | `ViewStyle` | — | Extra style for the footer / grabber touch area |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Panel | `tone-bg-popover`, 1px `tone-border`, `radii.lg` (16pt inner corners, `borderCurve: continuous`), `padding: 16`, `gap: 12`, `elevation.shadowPopover` |
| Backdrop | `tone-scrim` |
| Grabber | Touch area `paddingVertical: 8`, `paddingHorizontal: 32`; pill 36×5, radius 3, `tone-border-strong` |
| Title / description | `dialogTitleStyle` / `dialogTextStyle` |
| Close button | `ToneButton` `variant="ghost"` `size="icon-sm"` (`x`) |
| Footer | Row, `justify-content: flex-end`, `gap: 8`; caller picks buttons |

- Bottom/top panels: the two inner corners are 16pt round and the panel spans
  the width. Left/right panels fill the height and are
  `min(width, max(240, windowWidth − 48))` wide with `maxWidth: "90%"`.
- The panel style is evaluated inside JSX, so text, icons and backdrop recolour
  immediately on a theme switch.

## Accessibility

- The base `Sheet` is a modal dialog: `accessibilityLabel` defaults to `title`,
  focus enters the first control (`autoFocus` default true) and wraps inside,
  returning on close; `children` are rebuilt on each opening.
- Escape, Android back, backdrop press and swipe call `onCancel` first and then
  report `onOpenChange({ open: false, reason })` when the matching `closeOn*`
  flag allows (`cancel` for Escape, `backdropPress`, `swipe`).
- The grabber has the `adjustable` role: readers change `detents` with its
  increment/decrement actions and a press cycles rest heights; without
  `detents` it still shows as an operable handle.
- The close button is its own `button` (named `Close` by default); with
  `showClose={false}` the sheet still closes through footer actions, the
  backdrop or Escape.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/sheet.test.tsx` — 3 NSH tests:
  - light uncontrolled `defaultOpen`: `role:dialog[Welcome sheet]`, title/description/
    body/footer, `Close` button, grabber `adjustable` (`Sheet handle`); bottom panel
    content at x=17, width 866 (full width minus border and padding) and near the bottom;
    closing reports `default false cancel`;
  - controlled interactions: bottom sheet Escape fires `onCancel` and
    `bottom false cancel`; footer Cancel/Apply close and report; right sheet is 320pt
    wide (content x=597, width 286) with no grabber and Done closes; with
    `closeOnEscape={false}` Escape is refused but still counts `onCancel`, the header
    close button closes; on the `detents` sheet pressing the `Resize sheet` grabber
    moves to `large`;
  - dark and theme toggle: dark title `#fafafaff`, toggling back to light then opening a
    bottom sheet gives title `#09090bff`.
- Screenshots: `docs/screenshots/sheet/light.png`, `dark.png` (760×560).
- Demo: `gallery/src/demos/sheet.tsx` (Overlays & Menus section: bottom Filters and
  right Details triggers).
