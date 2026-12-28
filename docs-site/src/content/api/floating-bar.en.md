---
title: Floating Bar
description: "ToneFloatingBar — Tone UI's bottom selection/action dock on NSH (bucket B: View + LayoutAnimation): floating glass pill, primary count pill + supporting label, wrapping action row, 24pt ghost clear button, spring enter/exit motion, native LayoutAnimation on count changes, inline / fixed bottom-centre dock above safe area and keyboard, opt-in Escape clear, all colours from tone-* tokens."
order: 77
group: core
---

# Floating Bar

`ToneFloatingBar` is Tone's bottom selection/action dock, composed on NSH from
**View + `LayoutAnimation` + `keymap`**. It is a pill on the `floating` glass
surface (`glassSurfaceLook("floating")`: solid `popover` paper — `#ffffff`
light / `#1d1d20` dark — 1pt `tone-border` / `tone-border-strong` edge and the
two-layer `shadowPopover`) holding an optional primary count pill (20pt
tall, 20pt minimum width, 12pt/600 tabular numerals), 13pt/500 supporting copy
beside the count, the caller's action buttons and an optional 24pt ghost clear
button. The bar shrinks to its content (`width: "fit-content"`), wraps when
wider than the viewport minus 32pt, and spaces its children by 8pt.

`position="inline"` (default) sits in normal flow; `position="fixed"` docks
bottom-centre over the window through NSH's `Overlay` primitive, offset by
`max(bottomOffset + safe-area bottom, 16 + keyboard height)` (default
`bottomOffset = 20`), with layering owned by `Overlay` (the same primitive as
`ToneToaster`, no `position: fixed`). Opening rises from 16pt below at
scale 0.96 and opacity 0 on Tone's snappy spring (`spring(520, 38, 0.9)`, about
240ms); closing fades, drops 10pt and scales to 0.97 over 120ms before
unmounting. Reduced motion keeps a 120ms opacity fade; instant motion lands
immediately. An initially open bar renders at rest and only later toggles
animate. Count changes call `LayoutAnimation.configureNext` with the physical
spring (520/38/0.9) so the count pill and bar resize smoothly (e.g. 9 → 10).

```tsx
import { signal } from "nsh";
import { ToneButton, ToneFloatingBar } from "nsh-tone";

function SelectionDock() {
  const count = signal(3);
  return (
    <ToneFloatingBar
      open={count() > 0}
      count={count()}
      label="selected"
      onClear={() => count.set(0)}
      dismissOnEscape
    >
      <ToneButton size="xs" variant="secondary" label="Archive" />
      <ToneButton size="xs" variant="ghost" label="Tag" />
    </ToneFloatingBar>
  );
}
```

## Types

```ts
export type ToneFloatingBarPosition = "inline" | "fixed";
export type ToneFloatingBarPhase = "hidden" | "entering" | "shown" | "exiting";
export const FLOATING_BAR_FIXED: ToneFloatingBarPosition; // runtime constant for "fixed" (keeps TONE-021 clean)
```

## API — ToneFloatingBar

`ToneFloatingBar` (aliases `FloatingBar`, `FloatingBarProps`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Whether the bar is shown; false→true animates in, true→false animates out (an initially open bar shows at rest) |
| `count` | `number` | — | Selected item count in the primary pill; unset hides the whole count group (including `label`); changes animate the bar resize through LayoutAnimation |
| `label` | `string` | — | Supporting copy beside the count (e.g. `selected` / `项已选`); rendered only when `count` is set |
| `onClear` | `() => void` | — | Shows the ghost clear button and handles its presses; also called by Escape when `dismissOnEscape` is set (never mutates `open`) |
| `dismissOnEscape` | `boolean` | `false` | While open with `onClear` set, binds a window-level Escape → `onClear` (off by default so non-modal bars don't hijack Escape) |
| `ariaLabel` | `string` | `Floating action bar` / `浮动操作栏` | Overrides the region's accessible name |
| `children` | `JSX.Element \| JSX.Element[]` | — | Action buttons and other content after the count group, in a wrapping content row (gap 8) |
| `position` | `ToneFloatingBarPosition` | `"inline"` | Inline flow or a fixed bottom-centred dock over the window |
| `bottomOffset` | `Live<number \| undefined>` | `20` | Base bottom offset of a fixed dock (pt); actual bottom = `max(bottomOffset + safe-area bottom, 16 + keyboard height)` |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Locale for built-in copy; `zh*` uses Chinese (`浮动操作栏` / `清除选择`) |
| `clearLabel` | `string` | `Clear selection` / `清除选择` | Overrides the clear button's accessible name |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the pill surface style (margin, width, background, …) |
| `class` / `className` | `string` | — | Extra classes on the pill surface |
| `testID` | `string` | — | The pill itself; fixed wrapper `-dock`, count group `-count`, count pill `-count-pill`, number `-count-value`, label `-label`, action row `-content`, clear button `-clear` |

## Look exports (`looks/floating-bar.ts`)

- `ToneFloatingBarPosition`, `ToneFloatingBarPhase`
- `FloatingBarLookOptions { position?, bottomOffset?, style? }`
- `floatingBarLook(options)` returns:
  - `position`: resolved `"inline" | "fixed"`; `isFixed`: boolean the UI uses
    to pick the `Overlay` branch without comparing a string literal;
  - `FLOATING_BAR_FIXED`: the runtime constant for `"fixed"`;
  - `enterDurationMs` / `exitDurationMs`: enter/exit durations in the current
    motion setting (full: spring 240 / exit 120; reduced: 120 / 120; instant: 0 / 0);
  - `barStyle`: `glassSurfaceLook("floating")` (solid popover paper, 1pt
    border, `shadowPopover`) + `width: "fit-content"`,
    wrapping row, centred items, gap 8, 12/6pt padding, 1pt edge, 9999 pill
    radius, `maxWidth = window width − 32`, merged with `style`;
  - `dockStyle`: `Overlay` layer style — `left/right/bottom: 0`,
    `alignItems: "center"`, `paddingBottom = max(bottomOffset + safe-area bottom,
    16 + keyboard height)`, 16pt horizontal padding, `pointerEvents: "box-none"`;
  - `countGroupStyle` (row, centred, gap 6, 4pt trailing padding),
    `countPillStyle` (20pt tall, 20pt min width, 6pt side padding, 9999 radius,
    `tone-primary` fill), `countTextStyle` (`text.xs` 12pt, 600,
    `tone-ink-on-primary`, tabular numerals);
  - `labelStyle` (`text.sm` 13pt, 500, `tone-ink`), `contentStyle` (row,
    centred, wrapping, gap 8), `clearStyle` (24×24, min width 24, no horizontal
    padding, 9999 radius);
  - `motionStyle(phase)`: opacity/transform and transition (`opacity, transform`
    + `toneSpringTimingFunction("snappy")`); `entering` is 0 +
    `translateY(16px) scale(0.96)`; `exiting` is 0 + `translateY(10px) scale(0.97)`
    over 120ms on the exit curve `cubic-bezier(0.4, 0, 1, 1)`; `shown` is 1 +
    `translateY(0px) scale(1)`; reduced drops transforms and fades opacity over
    120ms with the `out` curve; instant uses 0 durations; `hidden` is opacity 0.

## Behavior, motion and accessibility

- **Surface**: `glassSurfaceLook("floating")` is Tone's solid-first
  `.tone-glass-floating` paper: `popover` fill (`#ffffff` light / `#1d1d20`
  dark), 1pt `tone-border` (dark `tone-border-strong`) and `shadowPopover`
  (light `0 2px 6px -1px rgba(9,9,11,0.05), 0 12px 28px -8px rgba(9,9,11,0.11)`;
  dark `0 12px 32px -8px rgba(0,0,0,0.56), 0 4px 10px -2px rgba(0,0,0,0.34)`),
  with no gradient fill and no `backdropFilter` on any platform. The frozen
  `tone-glass-floating-*` blur tokens are not applied.
- **Count and label**: when `count !== undefined` the count group renders (the
  primary pill and optional `label`); the number uses tabular numerals to keep
  the pill stable. On count changes the component calls
  `LayoutAnimation.configureNext` before the next update (update = physical
  spring 520/38/0.9; create 160ms / delete 120ms opacity easeOut), then updates
  the displayed count; when `reduceMotion()` is true it updates directly. Going
  from 9 to 10 widens the pill from 20pt to 26pt and the bar with it.
- **Clear button**: ToneButton `ghost` + `icon-sm` + `x`, overridden to 24×24
  pill radius; keeps button semantics, hover/press scale 0.98, double-ring
  focus and the 44pt touch target (hitSlop around the 32pt icon-sm control).
  Pressing calls `onClear`; whether to close is the caller's decision.
- **Motion**: entering switches from the starting style to the resting style
  after 16ms so NSH's style transition runs `spring(520, 38, 0.9)` (about
  240ms to settle); exiting sets the `exiting` style and unmounts after 120ms.
  Reduced motion (`ToneThemeScope motion="reduced"` or system `reduceMotion()`)
  only fades opacity over 120ms; instant switches immediately. An initially
  open instance renders directly in `shown`.
- **Escape**: only when `open && dismissOnEscape && onClear` does it bind
  `keymap.bind("escape", ..., { when: "always", overFocused: true })`;
  opening-state changes unbind/rebind automatically. Firing calls `onClear`
  only and does not close the bar itself.
- **Fixed dock**: with `position="fixed"` the pill sits in an NSH `Overlay`
  layer (`-dock` is its test id), horizontally centred with 16pt side padding and
  `pointerEvents: "box-none"` so empty areas let presses through; the bottom
  offset is `max(bottomOffset + safeArea().bottom, 16 + keyboardFrame().height)`,
  so the bottom safe area and an open software keyboard lift the bar. Stacking
  order is owned by `Overlay`.
- **Accessibility**: the pill is `role="region"`, named `Floating action bar` /
  `浮动操作栏` by default (`ariaLabel` overrides); the clear button is a button
  named `Clear selection` / `清除选择` (`clearLabel` overrides); count and label
  read as ordinary text.
- **Localization**: `locale` falls back to NSH `locale()`; `zh*` uses the
  Chinese built-in copy; explicit `ariaLabel` / `clearLabel` win.

## Measurements (900pt desktop, linux platform, light)

- Basic inline bar (count 3, `selected`, Archive + Tag, clear): 287×42 at
  (20, 130); surface fill `#ffffffff`, edge `#e8e8ebff`, radius 9999; two
  shadow layers (`0 2px 6px -1px #09090b0d`, `0 12px 28px -8px #09090b1c`).
  Count pill 20×20 at
  (33, 141), fill `#09090bff`, radius 9999; number 12pt/600 `#ffffffff`; label
  58×15 (13pt/500 `#09090bff`) at x=59; content row 133×28 at x=129; clear
  button 24×24 at x=270.
- Bar without a count (Retry only): 88×42; the count group, label and clear
  button are not rendered.
- Chinese bar (count 2, `项已选`, 归档): 159×42; region name `浮动操作栏`, clear
  button name `清除选择`.
- Count-only bars (no children): 38pt tall, 110 / 103 wide.
- `style={{ marginLeft: 40 }}` moves x from 20 to 60, proving the merge.
- Fixed dock (count 5, `fixed`, Share, clear): 194×42 at x=353 (centre 450),
  y=1538, bottom 1580 = 1600 − 20; wrapper 900×42. `bottomOffset={44}`: 99×34 at
  y=1522, bottom 1556 = 1600 − 44.
- Closed → open: appears, then transitions to `opacity = 1`; open → closed:
  reaches `opacity = 0`, then `shows` is false after about 120ms.
- Count 9 → 10: pill width 20 → 26 and the bar widens from its 287-class width.
- Narrow (390pt): the multi-action bar wraps to 357×70 with the 331×28 content
  row on a second line; the fixed bar is 127×42 at (132, 638) (centre 195.5,
  bottom 680 = 700 − 20) inside a 390×42 wrapper.
- Dark: bar fill `#1d1d20ff`, edge `#3f3f44ff`; count pill `#fafafaff`; number
  `#0a0a0bff`; label `#fafafaff`; switching back restores the light tokens.

## Differences from Tone

- **Bottom offset prop**: Tone takes a Tailwind class `bottomOffsetClassName`;
  NSH Tone avoids class-driven layout and offers a numeric `bottomOffset`
  (base offset, default 20pt) that always adds the safe area and respects the
  software keyboard (`max(bottomOffset + safeBottom, 16 + keyboard)`).
- **Rolling number**: Tone renders the count with `ToneRollingNumber`
  (`@number-flow/react`) for per-digit rolling; NSH Tone shows static tabular
  numerals here, and `rolling-number` (`ToneRollingNumber`, bucket C, animated
  values) is its own registry item. Count resizes in the bar animate through
  `LayoutAnimation` instead.
- **Initial entrance**: Tone's `AnimatePresence` also plays the entrance for an
  initially `open` bar; NSH Tone renders an initially open bar at rest (stable
  first paint and screenshots) and animates only later open/close transitions;
  the exit duration and curve match (120ms exit curve).
- **Fixed dock and overlay**: Tone portals a fixed bar to the viewport with
  `TonePortal`; NSH Tone uses the NSH `Overlay` primitive (like `ToneToaster`:
  a root overlay layer with no portal, avoiding the `position: fixed` that
  TONE-021 forbids), centring the pill above a bottom `paddingBottom`, with
  `pointerEvents: "box-none"` letting empty areas through.
- **Escape stack**: Tone gates Escape through `useModalStack` so only the
  topmost modal handles it; NSH Tone binds a window-scoped `keymap` Escape
  (`overFocused`) while the conditions hold and unbinds on close, without
  consulting other modal stacks — nested modals may both react; turn
  `dismissOnEscape` off where that matters.
- **Glass surface**: Tone relies on `data-tone-glass-*` + the
  `.tone-glass-floating` class; NSH Tone expands the same solid-first recipe
  through `glassSurfaceLook("floating")` (`popover` fill, 1pt `tone-border` /
  dark `tone-border-strong`, `shadowPopover`) and emits no `data-*` attributes.
  Because the surface is opaque paper, platforms without backdrop blur (Linux,
  terminals, GPUI) render it identically.
- **Content grouping**: Tone's `children` take part directly in the outer flex
  wrap; NSH Tone groups `children` in a wrapping content row with gap 8 while
  the outer gap stays 8 — visually equivalent, plus a `-content` test id.
- **Other**: no ref forwarding and no `title`; adds NSH-style `class`,
  `className`, derived `testID`s, `style` merging, `ariaLabel` / `clearLabel`
  overrides and a `locale` fallback to NSH `locale()`. `clearLabel` overrides
  only the clear button copy; default copy still follows `locale`.
