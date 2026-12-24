---
title: Popover
description: TonePopover — Tone UI's anchored popover on nsh/base Popover with a floating paper card, placement/align/offset/margin positioning and flipping, optional title/description/close button/footer, controlled/uncontrolled open state, Escape/outside-press close, 160ms fade-scale and accessibility semantics.
order: 12
group: core
---

# Popover

`TonePopover` wraps `nsh/base` `Popover` (anchored to its trigger, flips
automatically inside the safe area, toggled by the trigger, closed by an
outside press or Escape/Android back, placement reporting, enter/exit
transition) in Tone's floating card:

- **Card**: `popoverLook` (`tone-bg-popover` paper, 1px `tone-border` edge,
  `radius-md` 10pt corners, 14pt padding with a pointer / 16pt on touch,
  `gap: 8`, `elevation.shadowPopover`; `compact` uses 12pt padding and 4pt
  gap; `width` fixes the width).
- **Header**: optional `title` (`popoverTitleStyle`: 13pt semibold
  `tone-ink`) and `description` (`popoverDescriptionStyle`: 12pt
  `tone-ink-muted`, body leading); with `showClose` a ghost `icon-xs` close
  button (`x`, reader name `Close`) sits at the top right.
- **Body and footer**: `children` is the content; `footer` renders a
  trailing-aligned row (`gap: 8`).
- **Positioning**: `placement` (default `bottom`, flips when no room),
  `align` (default `center`), `offset` (default 8), `margin` (default 8 from
  the safe area), and `onPosition` reports the actual side.
- **Motion**: the popup fades and scales from 0.96 over 160ms with
  `cubic-bezier(0.23, 1, 0.32, 1)`; exit uses the same starting style.

## Usage

```tsx
import { signal } from "nsh";
import { ToneButton, TonePopover } from "nsh-tone";

const open = signal(false);
<TonePopover
  trigger={<ToneButton variant="secondary" label="Dimensions" />}
  open={open()}
  width={240}
  title="Dimensions"
  description="Set the layout constraints"
  showClose
  onOpenChange={(e) => open.set(e.open)}
  footer={
    <ToneButton size="sm" label="Done" onPress={() => open.set(false)} />
  }
>
  <Text>Width 100%</Text>
  <Text>Height Auto</Text>
</TonePopover>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `trigger` | `JSX.Element` | required | Element that toggles the popover; the popup is anchored to it |
| `children` | `JSX.Element` | — | Card body |
| `open` | `boolean` | — | Controlled visibility; without it the popover owns state (from `defaultOpen`) |
| `defaultOpen` | `boolean` | `false` | Uncontrolled initial open |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | Preferred side (flips to the other when only that has room) |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Alignment along that side |
| `offset` | `number` | `8` | Gap between trigger and popup |
| `margin` | `number` | `8` | Distance kept from the safe-area edges |
| `width` | `number` | — | Fixed card width (default content width) |
| `compact` | `boolean` | `false` | Tighter padding (12pt) and gap (4pt) |
| `title` | `string` | — | Header title |
| `description` | `string` | — | Copy under the title |
| `footer` | `JSX.Element` | — | Footer content (trailing-aligned row) |
| `showClose` | `boolean` | `false` | Show the top-right close button |
| `closeLabel` | `string` | `"Close"` | Reader name of the close button |
| `closeOnEscape` | `boolean` | `true` | Escape / Android back closes it (`onCancel` still fires either way) |
| `closeOnPressOutside` | `boolean` | `true` | Outside press closes it (`onCancel` still fires either way) |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | Open/close event (trigger is `triggerPress`, close button `cancel`); sync `open` when controlled |
| `onOpen` / `onClose` | `() => void` | — | Shown / gone (including app close) |
| `onCancel` | `() => void` | — | The user tried to close (Escape, back, outside press), allowed or not |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | Where the popup was placed and the room on that side |
| `testID` | `string` | — | Card id; title `${testID}-title`, description `${testID}-description`, close `${testID}-close`, footer `${testID}-footer` |
| `style` / `class` | style / class | — | Extra card style over `popoverLook` / card classes |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Card | `tone-bg-popover`, 1px `tone-border`, `radii.md` (10pt), `borderCurve: continuous`, `elevation.shadowPopover`, `padding: 14` (pointer) / `16` (touch), `gap: 8` |
| Compact card | `padding: 12`, `gap: 4` |
| Title | `popoverTitleStyle`: `text.sm` × 600, `tone-ink` |
| Description | `popoverDescriptionStyle`: `text.xs`, `tone-ink-muted`, `lineHeight: xs × leadingBody` |
| Close button | `ToneButton` `variant="ghost"` `size="icon-xs"` (`x`, 12pt icon) |
| Enter/exit | 160ms `opacity` + `scale(0.96)`, `cubic-bezier(0.23, 1, 0.32, 1)` |

- The card style is evaluated inside JSX through `cardStyle()`, so it recolours
  immediately when the theme changes.
- When controlled, the app drives `open`; the internal mode updates from the
  base `onOpenChange` or the close button.

## Accessibility

- The trigger keeps the base behavior: it toggles the popover and reports
  `expanded` to screen readers while open (keeping its own role, e.g. `button`).
- The content mounts on open and unmounts on close; the close button is its
  own `button` (named `Close` by default).
- Escape, Android back and an outside press call `onCancel` first and, when
  closing is allowed, report the reason through `onOpenChange` (`cancel`,
  `pressOutside`). On touch screens a transparent layer outside the popup only
  closes it; on desktop/web the outside press continues to what is under the
  pointer (as in the base).
- Focus stays within the trigger/content and returns on close (base-managed);
  `placement` flips as needed and keeps the `margin` from the safe area.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/popover.test.tsx` — 3 NSH tests:
  - light: nothing rendered initially; pressing the trigger shows `id:pop-basic` with
    title/description/body/footer text and `expanded: true` on the trigger; card
    `#ffffffff` fill / `#e8e8ebff` edge / radius 10, positioned below the trigger inside
    the viewport; Done closes it, reporting `done` with `expanded: false`;
  - desktop interactions (`platform: "linux"`): Escape closes the controlled card and
    reports `basic false cancel` (`Cancels: 1`); outside press closes the uncontrolled
    card and reports `plain false pressOutside` while the outside button receives one
    press; the close button closes an uncontrolled card and reports `close false cancel`;
    a `placement="right" align="start" offset={12}` 200pt card lands 12pt right of its
    trigger with `onPosition` reporting `right`, and Escape reports `pos false cancel`;
  - theme toggle: light card `#ffffffff`, title `#09090bff`; after switching to dark the
    same trigger reopens it with `#1d1d20ff` fill / `#262629ff` edge / `#fafafaff` title.
- Screenshots: `docs/screenshots/popover/light.png`, `dark.png` (760×420).
- Demo: `gallery/src/demos/popover.tsx` (Overlays & Menus section: Dimensions trigger).
