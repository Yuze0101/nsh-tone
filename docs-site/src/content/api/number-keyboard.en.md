---
title: Number Keyboard
description: "ToneNumberKeyboard — Tone UI's custom mobile numeric keypad (bucket B: View + Button grid on NSH with Overlay): a 48pt-tall key grid in default 3-column or sidebar 4-column mode (right-hand Delete + primary bevel Confirm CTA), optional title/close header, extra key (default \".\"), hide-key fallback, Fisher–Yates digit shuffling for PIN entry, 420ms/75ms long-press backspace repeat, 45% disabled state, inline or bottom-docked overlay with safe-area padding, zh/en copy and light/dark tokens."
order: 98
group: core
---

# Number Keyboard

`ToneNumberKeyboard` is Tone's native-grade custom numeric keypad for PINs,
currency amounts and verification codes, composed on NSH from **View/Text +
Canvas glyphs + `Overlay`** (bucket B). It renders a `role="group"` panel on
`tone-bg-subtle` with a 1pt `tone-border` hairline (inline: all-round border,
22pt continuous corners) and 8pt/10pt padding, showing by mode:

- **Default mode**: a 3-column grid with 6pt gaps — the first nine digits in
  three rows, then a bottom row with the extra key (or a hide-keyboard
  chevron key when `extraKey` is hidden and `onClose` exists, or an invisible
  spacer), the last digit (`0` in base order) and the backspace key.
- **Sidebar mode**: the same 3-column digit area on the left (3 of 4 grid
  columns) and a right column with the backspace key (48pt) above a primary
  bevel Confirm CTA that fills the remaining height (156pt in a 210pt grid).
  The last digit spans the full left row when no extra key is shown, or two
  columns beside the extra key.

**Keys**: 48pt tall, 10pt corners (inline: concentric radius), surface fill
`tone-bg-surface`, 1pt-xs shadow, 19pt/500 tabular numerals in `tone-ink`,
press scale 0.98 with `tone-bg-active` fill and the double focus ring.
Default-mode extra key, hide key and backspace are transparent with no shadow
and a `tone-bg-hover` hover fill (the hide glyph turns ink). In sidebar mode
the backspace key is a surface key; the extra key is a regular surface key.
Digit keys call `onInput(key)`; the extra key calls `onInput(extraKey)`.

**Backspace**: tap calls `onDelete` once. Pressing and holding starts a
420ms timer that sets the long-press flag, calls `onDelete` once, then
repeats `onDelete` every 75ms while held (stopped on press up, pointer leave
or blur). A long-press suppresses the following tap; the next press resets
the flag so a normal tap deletes once again.

**Header**: shown when `title` or `onClose` is set, with 6pt horizontal
padding, 4pt bottom padding and a 6pt bottom margin. It holds a 13pt/500
muted title (line height 19.5) and a 36×28 close button (10pt corners,
`chevron-down` 16pt, secondary glyph turning ink with a hover fill); pressing
it calls `onClose`. The group label is `accessibilityLabel` if given, else
`title`, else "Number keyboard" / "数字键盘".

**Shuffle**: with `shuffle`, the ten digits are re-permuted with Fisher–Yates
whenever the keyboard opens or the prop changes; turning it off restores
`1 2 3 4 5 6 7 8 9 0`. A press always reports the digit it shows.

**Layout**: `inline` renders the panel in flow and mounts nothing while
`open` is false. Without `inline`, the panel is bottom-docked inside an NSH
`Overlay` spanning the full width at the bottom with the popover shadow; it
is mounted only while `open`. Docked padding uses safe areas: start/end
`max(8pt, safe-*)` and bottom `max(10pt, safe-bottom)`; inline uses 8pt all
round. `disabled` dims the panel to 0.45 opacity, disables the View and
blocks every key, close and confirm action.

```tsx
import { signal, Text, View } from "nsh";
import { ToneNumberKeyboard } from "nsh-tone";

function PinPad() {
  const pin = signal("");
  return (
    <View style={{ gap: 8 }}>
      <Text>{`PIN: ${"•".repeat(pin().length)}`}</Text>
      <ToneNumberKeyboard
        inline
        title="Payment PIN"
        mode="sidebar"
        locale="en"
        confirmDisabled={pin().length < 4}
        onInput={(key) => pin.set(pin() + key)}
        onDelete={() => pin.set(pin().slice(0, -1))}
        onConfirm={() => submit(pin())}
        onClose={() => pin.set("")}
      />
    </View>
  );
}
```

## API — ToneNumberKeyboard

`ToneNumberKeyboard` (default export; aliases `NumberKeyboard`,
`NumberKeyboardProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `true` | Visibility of the panel (docked overlay or inline) |
| `onClose` | `() => void` | — | Close handler; shows the header chevron and, without an extra key in default mode, the bottom-left hide key |
| `onInput` | `(key: string) => void` | required | Fired for digit and extra-key presses |
| `onDelete` | `() => void` | — | Fired on backspace tap or as repeated long-press |
| `onConfirm` | `() => void` | — | Fired by the sidebar Confirm CTA (when not disabled) |
| `mode` | `"default" \| "sidebar"` | `"default"` | 3-column pad, or pad plus right-hand Delete + Confirm column |
| `extraKey` | `string \| null` | `"."` | Bottom-left extra key (default mode) / trailing key (sidebar); `null` or `""` hides it; sidebar extra key is a regular surface key, default-mode extra key is transparent |
| `shuffle` | `boolean` | `false` | Randomize the ten digit positions on open / change |
| `title` | `string` | — | Header title and default group label |
| `confirmLabel` | `string` | localized | Confirm CTA label (default "Done" / "完成") |
| `confirmDisabled` | `boolean` | `false` | Dims (45%) and disables the sidebar Confirm CTA |
| `inline` | `boolean` | `false` | Render in flow instead of the bottom overlay |
| `disabled` | `boolean` | `false` | Dims the whole panel to 45% and blocks all input |
| `haptic` | `boolean` | `true` | Accepted for parity; NSH has no haptic engine (no-op) |
| `sound` | `boolean` | `false` | Accepted for parity; NSH has no sound engine (no-op) |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | Copy locale (`zh*` → Chinese) |
| `class` / `className` | `string` | — | Extra root classes |
| `accessibilityLabel` | `string \| null` | title / localized | Group label override (NSH addition) |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | Merged over the panel root (NSH addition) |
| `testID` | `string` | — | Root `testID`; suffixes below |

Test id suffixes: `-overlay`, `-header`, `-title`, `-close`, `-grid`,
`-row-1`…`-row-4`, `-sidebar-left`, `-sidebar-right`, `-key-${digit}`,
`-key-${digit}-text`, `-key-extra`, `-key-extra-text`, `-key-close`,
`-key-spacer`, `-key-delete`, `-key-delete-glyph`, `-key-confirm`,
`-key-confirm-text`.

## Look exports (`looks/number-keyboard.ts`)

- Types: `ToneNumberKeyboardMode = "default" | "sidebar"`,
  `NumberKeyboardBottomLeft = "extra" | "close" | "spacer"`,
  `NumberKeyboardLookOptions { mode?, inline?, disabled?, confirmDisabled?,
  style? }`.
- Constants: `NUMBER_KEYBOARD_BASE_DIGITS` (`1`…`9`,`0`),
  `NUMBER_KEYBOARD_HOLD_MS = 420`, `NUMBER_KEYBOARD_REPEAT_MS = 75`,
  `NUMBER_KEYBOARD_KEY_HEIGHT = 48`, `NUMBER_KEYBOARD_GAP = 6`.
- Pure helpers:
  - `shuffleNumberKeyboardDigits(random?)` — Fisher–Yates over the ten
    digits (deterministic when a RNG is passed; non-finite rolls clamp to 0);
  - `resolveNumberKeyboardDigits(shuffle, random?)` — shuffled copy or base
    order copy;
  - `resolveNumberKeyboardCloseLabel(locale?)` — "Hide keyboard" / "收起键盘";
  - `resolveNumberKeyboardDeleteLabel(locale?)` — "Delete" / "删除";
  - `resolveNumberKeyboardGroupLabel(locale?, title?)` — `title` (even
    empty) else "Number keyboard" / "数字键盘";
  - `resolveNumberKeyboardConfirmLabel(locale?, confirmLabel?)` —
    `confirmLabel` (even empty) else "Done" / "完成";
  - `shouldShowNumberKeyboardHeader(title, hasClose)` — truthy title or close;
  - `resolveNumberKeyboardBottomLeft(extraKey, hasClose)` — truthy extra key
    → `"extra"`, else close → `"close"`, else `"spacer"`;
  - `resolveNumberKeyboardSidebarWidths(contentWidth)` — 4-column grid with
    three 6pt gaps; `{ left: 3 columns + 2 gaps, right: 1 column }`, or
    `{ left: 0, right: 0 }` for non-positive / non-finite input.
- `numberKeyboardLook(options)` returns: `mode`, `inline`, `rootStyle`
  (subtle fill, top hairline or all-round border + 22pt corners, safe
  padding, disabled 45% + no pointer events, merged `style`), `overlayStyle`
  (bottom-anchored full width + popover shadow), `headerStyle`, `titleStyle`,
  `closeButtonStyle` / `closeButtonHoverStyle` /
  `closeButtonFocusVisibleStyle` / `closeIconTint(hovered)`, `gridStyle`
  (column vs row), `rowStyle`, `columnStyle`, `sidebarLeftStyle(width)` /
  `sidebarRightStyle(width)`, `keyStyle`, `keySpanStyle(span, width)` (exact
  grid span when the sidebar width is measured), `extraKeyStyle`,
  `deleteKeyStyle`, `sidebarDeleteKeyStyle`, `flatKeyHoverStyle`,
  `keyActiveStyle`, `keyFocusVisibleStyle`, `flatKeyFocusVisibleStyle`,
  `spacerStyle`, `keyTextStyle`, `deleteIconTint`, `confirmKeyStyle`,
  `confirmHoverStyle`, `confirmActiveStyle`, `confirmFocusVisibleStyle`,
  `confirmTextStyle`.

## Behavior and accessibility

- **State**: digits default to base order; an `effect` re-resolves them
  whenever `open` is true and `open`/`shuffle` change. `open` false unmounts
  the inline panel or the docked `Overlay`; timers are cleared on cleanup.
- **Backspace**: `onPressDown` starts the 420ms timer and sets
  `longPressFired`; the timeout fires once and starts a 75ms interval
  (both are cleared on `onPressUp`, mouse leave or blur); `onPress` ignores a
  press that followed a long-press, otherwise it calls `onDelete` once. All
  paths bail out while disabled or when `onDelete` is missing.
- **Confirm / close**: Confirm calls `onConfirm` unless `confirmDisabled` or
  the root is disabled; the close button and hide key call `onClose` unless
  disabled. The sidebar renders Confirm even without `onConfirm` (no-op).
- **Accessibility**: root is a `role="group"` with the title/label above and
  `accessibilityState.disabled` plus the View `disabled` flag; keys are
  `role="button"` elements named by their text/digit; backspace and hide
  controls are labelled "Delete"/"删除" and "Hide keyboard"/"收起键盘";
  Confirm is a `role="button"` with `disabled` state and label from its text.
  Digits keep the same test ids after shuffling because ids follow the digit.
- **Light/dark**: panel `#fafafaff` → `#121213ff`, border `#e8e8ebff` →
  `#262629ff`, keys `#ffffffff` → `#171719ff`; digit ink `#09090bff` →
  `#fafafaff`, muted header title `#505056ff` → `#b4b4baff`; primary Confirm
  `#09090bff` → `#fafafaff` with on-primary text `#ffffffff` → `#0a0a0bff`.

## Measurements (1000×900 viewport, linux pointer platform)

- Inline default pad (320pt column, title "PIN", extra `.`): root 320×266
  (border 1 + 8pt padding, 32pt header row with 6pt margin, 210pt grid),
  header height 32, close button 36×28; keys 97×48 with 6pt gaps (3 columns
  in a 302pt content width), text 19pt/500 `#09090bff`; extra and backspace
  transparent with no shadow; title 13pt/500 `#505056ff`; group label "PIN",
  backspace label "Delete", close label "Hide keyboard".
- With `extraKey={null}` and no `onClose`: no header, invisible 97×48 spacer
  in the bottom-left cell, fallback group label "Number keyboard"; with
  `onClose` the header appears (empty title + close) and the bottom-left cell
  is a hide key labelled "Hide keyboard".
- Inline sidebar (360pt column, zh, title "金额"): content grid 342pt → left
  column 255pt, right column 81pt (6pt gap); keys 81×48; last digit spans
  168×48 beside an 81×48 regular extra key (sidebar extra key has surface
  fill and xs shadow); backspace 81×48 surface key; Confirm 81×156 at the
  right column offset (top of backspace + 48 + 6), primary `#09090bff`,
  label "完成" 14pt/500 `#ffffffff`, delete label "删除", close label
  "收起键盘".
- Docked overlay: full window width, bottom edge at the viewport bottom,
  popover shadow on the overlay; panel border widths `[1, 0, 0, 0]` (top
  hairline only), height 267 with header / 229 without (8pt top + 10pt bottom
  padding, 1pt top border, grid 210, header 38).
- Disabled root: opacity 0.45, `app.enabled` false and key presses log
  nothing; disabled Confirm: opacity 0.45 and press rejects with
  `ERR_NSH_TEST_DISABLED`.
- Long-press: `app.longPress` (500ms hold on a manual clock) fires Delete at
  420ms and 495ms (twice), no further calls after release; a subsequent tap
  fires once. Shuffle keeps all ten digits a permutation and restored base
  order after toggling off; extra key hidden with `onClose` turns the
  bottom-left cell into a hide key that closes the dock.
- Dark: root `#121213ff`, border `#262629ff`, key `#171719ff`, digit
  `#fafafaff`, title `#b4b4baff`, Confirm `#fafafaff` with `#0a0a0bff` text;
  shadows remain.

## Differences from Tone

- **No haptics/sound**: Tone calls `triggerToneHaptic`/`triggerToneSound`
  for key selection and Confirm; NSH has no such engines, so `haptic` and
  `sound` are accepted as no-ops (defaults preserved).
- **No motion**: the docked wrapper does not run Tone's slide-up/opacity
  enter/exit animation (`AnimatePresence`), the inline panel mounts/unmounts
  without `ToneCollapse`, and shuffled digit keys do not animate positions
  with a Motion `layout` spring; they reorder immediately. Press scale and
  colour transitions remain on the look's `activeStyle`.
- **Backspace glyph**: Tone uses Lucide `Delete`; the bundled Lucide subset
  has no `delete`/`backspace` icon, so the 19pt backspace glyph is drawn
  locally on a Canvas with the same 24-grid geometry and 1.5 stroke. The
  header/hide chevron uses the bundled `chevron-down` icon.
- **Overlay and safe areas**: Tone portals a `fixed` bottom wrapper with a
  modal-stack z-index; NSH uses its `Overlay` layer anchored left/right/
  bottom at 0 with the popover shadow, reading `safeArea()` for start/end/
  bottom padding. No `forwardRef`, DOM rest attributes or `data-tone-*`
  attributes are emitted; NSH adds `style`, `accessibilityLabel`, `testID`
  and reactive (`Live`) props.
- **Locale**: uses the library's `isChineseLocale` (any `zh` prefix) instead
  of Tone's narrow zh check, falling back to NSH `locale()`; copy overrides
  use `??` so empty strings are kept.
- **Root disabled**: Tone only adds `pointer-events-none` + 45% opacity;
  NSH also sets the View `disabled` flag and `accessibilityState.disabled`,
  and handlers guard disabled/confirm-disabled states.
- **Reactive extras**: `mode`, `extraKey`, `shuffle`, `title`, `inline`,
  `open`, `disabled`, `confirmDisabled` and `locale` accept live values; the
  sidebar columns use the measured grid width to place keys on the same
  4-column/6pt-gap tracks as Tone's CSS grid (including the 2-column last
  digit span).
