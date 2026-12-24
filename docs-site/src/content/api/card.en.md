---
title: Card
description: ToneCard — Tone UI's card surface on a View (or base Button when pressable) with raised/outline/subtle/ghost variants, 36pt icon header, title/description/actions, optional divider footer and interactive hover/press/focus/disabled states.
order: 20
group: core
---

# Card

`ToneCard` is a surface composite (bucket B: `View`, or `nsh/base` `Button`
when pressable) built from the card looks in `looks/surface.ts`:

- **Variants**
  - `raised` (default): `tone-bg-card`, 1px `tone-border`, continuous
    `radii.lg` (16pt), `elevation.shadowCard`.
  - `outline`: same paper + hairline without the shadow (flat).
  - `subtle`: recessed paper `tone-bg-subtle`, hairline, no shadow.
  - `ghost`: transparent background, no border, no shadow (padding and layout
    stay); when pressable it takes a `tone-bg-hover` fill on hover.
- **Layout**: default padding `metrics.cardP` (20pt, overridable with
  `padding`), column stack with `gap: gapInline + 2`.
- **Header**: optional 36pt icon tile (`tone-bg-muted`, `radii.md` 10,
  `tone-ink` 18pt icon), `title` (15pt, 600, `tone-ink`), `description` (13pt,
  `tone-ink-muted`), trailing `actions`, laid out as a top-aligned row with
  10pt gap.
- **Footer**: optional `footer` row (wrap, 8pt gap) below an optional hairline
  (`footerDivider`, default true).
- **Pressable**: with `onPress`, the whole card is a base `Button` with
  `cardLook` states: hover swaps the edge to `tone-border-hover` and tightens
  the shadow to `shadowSm` (160ms transition), press scales to 0.99, keyboard
  focus shows `shadowCard + focusRing`, `disabled` dims to 45% and refuses
  presses.

## Usage

```tsx
import { Text } from "nsh";
import { ToneBadge, ToneButton, ToneCard } from "nsh-tone";

<ToneCard
  title="Design tokens"
  description="362 classified tokens"
  icon="layers"
  actions={<ToneBadge tone="success" label="Live" />}
  footer={
    <>
      <ToneBadge tone="neutral" variant="outline" label="v1.3" />
      <ToneButton size="sm" variant="secondary" label="Open" />
    </>
  }
>
  <Text>4 canvases × 6 accents × light/dark.</Text>
</ToneCard>

<ToneCard variant="outline" title="Pressable card" onPress={open}>
  <Text>Whole card is a button</Text>
</ToneCard>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `JSX.Element` | — | Body content between header and footer |
| `variant` | `"raised" \| "outline" \| "subtle" \| "ghost"` | `"raised"` | Surface recipe |
| `padding` | `number` | `metrics.cardP` (20) | Inner padding in points |
| `title` | `string` | — | 15pt, 600, `tone-ink` |
| `description` | `string` | — | 13pt, `tone-ink-muted`, normal leading |
| `icon` | `ToneIconName` | — | Leading 36pt tile with an 18pt ink icon |
| `actions` | `JSX.Element` | — | Trailing header content (badge, menu, switch…) |
| `footer` | `JSX.Element` | — | Footer row below the body |
| `footerDivider` | `boolean` | `true` | 1px `tone-border` hairline above the footer |
| `onPress` | `() => void` | — | Makes the whole card a button |
| `disabled` | `boolean` | `false` | Pressable card dimmed 45%, refuses presses |
| `accessibilityLabel` | `string \| null` | — | Reader name for a pressable card |
| `testID` | `string` | — | Root id; header `-header`, icon `-icon`, title `-title`, description `-description`, divider `-divider`, footer `-footer` |
| `style` / `class` | style / class | — | Extra root style / classes |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Raised | `tone-bg-card`, 1px `tone-border`, `radii.lg` 16 continuous, `shadowCard` |
| Outline | `tone-bg-card`, 1px `tone-border`, no shadow |
| Subtle | `tone-bg-subtle`, 1px `tone-border`, no shadow |
| Ghost | transparent, 0 border, no shadow; pressable hover `tone-bg-hover` |
| Header | row, `alignItems: flex-start`, `gap: 10`; icon tile 36pt `tone-bg-muted` `radii.md`; title `tone-ink` 15/600; description `tone-ink-muted` 13 |
| Footer | 1px `tone-border` divider (optional); wrap row `gap: 8` |
| Pressable | Hover `tone-border-hover` + `shadowSm` (160ms); active scale 0.99; focus `shadowCard + focusRing`; disabled `opacity 0.45` |

- The style getter is read in JSX, so theme switches repaint the surface,
  border, title and description simultaneously (`#ffffffff` / `#e8e8ebff` /
  `#09090bff` / `#505056ff` light → `#171719ff` / `#262629ff` / `#fafafaff` /
  `#b4b4baff` dark; subtle `#fafafaff` → `#121213ff`).

## Accessibility

- A non-pressable card is plain content: it takes no focus or presses and its
  text reads in order.
- With `onPress` the root is a base `Button` (`role="button"`) with focus and
  keyboard activation; its accessible name comes from the content unless
  `accessibilityLabel` is given. `disabled` reports dimmed and refuses presses.
- The header icon and dividers are decorative.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/card.test.tsx` — 3 NSH tests (desktop `platform: "linux"`):
  - surfaces: raised `#ffffffff` / border `#e8e8ebff` / corners `[16,16,16,16]`
    with a shadow; title `#09090bff` 15pt 600 and description `#505056ff` 13pt;
    36pt icon tile; header, footer and divider present; outline paper + border
    with no shadow; subtle `#fafafaff` no shadow; ghost has no background or
    border; explicit `padding={24}` places the title 25pt from the card edge
    (1pt border + 24pt padding); `footerDivider={false}` hides the divider;
  - pressable: card with `onPress` is a `role="button"` named with its content;
    two presses log `Presses: 1` then `Presses: 2`; a ghost pressable logs
    `Presses: 12`; disabled card reports `disabled`, opacity 45% and throws
    `ERR_NSH_TEST_DISABLED` on press;
  - theme toggle: raised `#ffffffff` → `#171719ff`, border → `#262629ff`, title
    → `#fafafaff`, description → `#b4b4baff`, subtle → `#121213ff`.
- Screenshots: `docs/screenshots/card/light.png`, `dark.png` (760×360; raised,
  outline, subtle and ghost pressable cards).
- Demo: `gallery/src/demos/card.tsx` (Surfaces & Scope section); gallery tests
  press the demo card and check `Pressable card presses: 1`. Gallery screenshots
  are now 1100×3520.
