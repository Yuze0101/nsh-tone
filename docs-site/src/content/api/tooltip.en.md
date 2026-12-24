---
title: Tooltip
description: ToneTooltip — Tone UI's tooltip on nsh/base Tooltip with a wrapped trigger, hover delay/keyboard-focus show, label + shortcut hint or rich content, placement/align/offset/margin/delay, controlled/uncontrolled open state, Tone paper bubble and accessibility semantics.
order: 13
group: core
---

# Tooltip

`ToneTooltip` wraps its trigger in a shrink-wrapped view and attaches
`nsh/base` `Tooltip` to that view's `tooltip` prop (NSH hints attach to the
element itself): the pointer resting on the trigger for `delay` or keyboard
focus moving to it shows the bubble; leaving, pressing or blurring hides it.
Touch screens do not show it on their own; the app opens it through `open`.

- **Bubble**: `tooltipLook` (`tone-bg-popover` paper, 1px `tone-border` edge,
  `radii.sm` 6pt corners, 8pt horizontal / 4pt vertical padding, `gap: 8`,
  `elevation.shadowMd`); `rich` switches to a column with 10pt vertical
  padding.
- **Content**: by default renders `label` (`tooltipText`: `text.xs`,
  `popover-foreground`) plus optional `shortcut` (`tooltipNote`: `text.xs`,
  `tone-ink-muted`); `content` supplies arbitrary rich content.
- **Placement**: `placement` (default `top`, flips when no room), `align`
  (default `center`), `offset` (default 6), `margin` (default 8); `onPosition`
  comes from the base (not wrapped here).
- **Motion**: 120ms `opacity` fade in/out with
  `cubic-bezier(0.23, 1, 0.32, 1)`, starting/ending at `opacity: 0`.
- **Wrapper view**: defaults to `alignSelf: "flex-start"` to shrink-wrap the
  trigger; adjust with `wrapperStyle` (e.g. to make the trigger full-width).

## Usage

```tsx
import { ToneButton, ToneTooltip } from "nsh-tone";

<ToneTooltip label="Copy link" shortcut="⌘K" delay={400}>
  <ToneButton size="sm" variant="secondary" label="Copy" />
</ToneTooltip>

<ToneTooltip
  placement="right"
  rich
  content={
    <View style={{ gap: 2 }}>
      <Text style={{ fontSize: 13 }}>Shipped yesterday</Text>
      <Text style={{ fontSize: 12 }}>Arriving Friday</Text>
    </View>
  }
>
  <ToneButton variant="ghost" label="Order 1024" />
</ToneTooltip>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `JSX.Element` | required | Trigger element (button, icon, …) the hint wraps |
| `label` | `string` | — | Bubble text (used when `content` is omitted) |
| `content` | `JSX.Element` | — | Custom bubble content replacing `label`/`shortcut` |
| `shortcut` | `string` | — | Keyboard hint after the label (e.g. `⌘K`) |
| `open` | `boolean` | — | Controlled visibility; without it the base owns it |
| `defaultOpen` | `boolean` | `false` | Uncontrolled initial visibility |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | Preferred side (flips automatically) |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Alignment along that side |
| `offset` | `number` | `6` | Gap between trigger and bubble |
| `margin` | `number` | `8` | Distance kept from the safe-area edges |
| `delay` | `number` | `500` | Pointer rest milliseconds; keyboard focus shows at once; `Infinity` only via `open` |
| `disabled` | `boolean` | `false` | No hint on hover/focus (`open` can still force it) |
| `rich` | `boolean` | `false` | Column layout for richer content (`tooltipLook({ rich: true })`) |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | Hover/focus open/close (`reason` `hover` or `focus`) |
| `onOpen` / `onClose` | `() => void` | — | Shown / gone (including app close) |
| `testID` | `string` | — | Trigger wrapper `${testID}-trigger`; bubble `${testID}`; label text `${testID}-label` |
| `wrapperStyle` | `ViewStyle` | `{ alignSelf: "flex-start" }` | Trigger wrapper style |
| `style` / `class` | style / class | — | Extra bubble style over `tooltipLook` / classes |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Bubble | `tone-bg-popover`, 1px `tone-border`, `radii.sm` (6pt), `borderCurve: continuous`, `paddingHorizontal: 8`, `paddingVertical: 4`, `gap: 8`, `elevation.shadowMd` |
| Rich bubble | `flexDirection: column`, `paddingVertical: 10` |
| Label | `tooltipText`: `text.xs`, `popover-foreground` (alias of `tone-ink`) |
| Shortcut | `tooltipNote`: `text.xs`, `tone-ink-muted` |
| Motion | 120ms `opacity`, `cubic-bezier(0.23, 1, 0.32, 1)` |

- The bubble style is evaluated inside JSX through `bubbleStyle()`, so it
  recolours immediately on a theme switch.
- The trigger wrapper shrink-wraps (`alignSelf: "flex-start"`) so the whole
  row does not trigger the hint.

## Accessibility

- The base `Tooltip` is a hint only: it takes no pointer and intercepts no
  presses, so the trigger's own press behavior is unchanged.
- Keyboard focus moving to the trigger shows the hint immediately (ignoring
  `delay`) until focus leaves; this holds on desktop/web and most platforms
  (macOS/iOS outside a terminal follow the pointer only, by system behavior).
- The bubble text is readable by screen readers; `shortcut` is a separate note
  text; `disabled` suppresses all hints.
- Touch screens do not auto-show hints (they would cover content); the app can
  open one with `open`.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/tooltip.test.tsx` — 3 NSH tests (desktop `platform: "linux"`):
  - hover: nothing initially; hovering `Copy` shows `id:tip-copy` with `Copy link` and
    `⌘C`, bubble `#ffffffff` fill / `#e8e8ebff` edge / radius `[6,6,6,6]`, above the
    trigger; `Delete` with `placement="bottom"` and `offset=10` lands below with the
    gap; `Order` rich content shows both lines (`Shipped yesterday` / `Arriving Friday`);
    the disabled hint stays hidden after 250ms of hover;
  - focus and controlled: Tab focus on `Copy` shows at once, Tab to `Delete` exits
    `Copy`'s bubble and shows `Delete`; `toggle-pin` opens/closes it through app `open`;
    controlled hover reports `pin true hover` and `pin false hover`;
  - theme toggle: light bubble `#ffffffff` and text `#09090bff`; after switching to dark
    the same hover gives `#1d1d20ff` fill / `#262629ff` edge / `#fafafaff` text.
- Screenshots: `docs/screenshots/tooltip/light.png`, `dark.png` (760×220).
- Demo: `gallery/src/demos/tooltip.tsx` (Overlays & Menus section: `Hover · ⌘K`
  trigger + `Pin tooltip`).
