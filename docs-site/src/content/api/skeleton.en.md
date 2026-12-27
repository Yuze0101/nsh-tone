---
title: Skeleton
description: "ToneSkeleton — Tone UI's loading placeholder on a plain View: pulsing muted blocks with a shimmer sheen, text lines (last line shortened), rect / rounded / circle shapes, custom sizes and radii, pulse dropped under reduced motion and an optional busy progressbar role."
order: 26
group: feedback
---

# Skeleton

`ToneSkeleton` is a loading placeholder drawn on a plain `View` (no base
Skeleton; bucket B composite) with the look in `looks/skeleton.ts`:

- **Block**: `tone-bg-muted` fill with a `105deg` linear-gradient sheen that
  peaks at `tone-skeleton-shimmer` (`rgba(255, 255, 255, 0.55)` light /
  `rgba(255, 255, 255, 0.06)` dark). `flexShrink: 0`.
- **Shapes (`variant`)**: `text` (default), `rect`, `rounded` and `circle`.
  Text bars are `height` (or `lineHeight`, default 12pt) tall; `rect` and
  `rounded` default to 48pt tall; `circle` is `size` (default 40pt) square.
- **Text lines**: `lines` 1–12 (default 1; clamped and floored). With several
  lines the root is a column with `gap` (default 8pt) and the last line is
  60% of the width (`width × 0.6` when numeric, else `"60%"`); the other lines
  fill the row. `lines={1}` renders the bar directly as the root.
- **Width and radius**: `width` fills (`"100%"`) by default and accepts points
  or a percentage; circles ignore `width` and use `size`. Radius defaults to
  `radii.sm` (6pt) for text/rect, `radii.md` (10pt) for `rounded`, and
  `size / 2` for `circle`; override with points or `sm` / `md` / `lg` / `pill`
  (9999).
- **Animation**: `animation` is `pulse` (default) or `none`. Pulse adds
  Tailwind `animate-pulse` (opacity fades to half and back) to each block and
  is omitted when `reduceMotion()` is on.

## Usage

```tsx
import { ToneSkeleton } from "nsh-tone";

<ToneSkeleton />
<ToneSkeleton lines={3} />
<ToneSkeleton variant="circle" size={40} />
<ToneSkeleton variant="rounded" width={240} height={96} />
<ToneSkeleton width={120} height={12} radius="pill" animation="none" />
<ToneSkeleton lines={2} accessibilityLabel="Loading inbox" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"text" \| "rect" \| "rounded" \| "circle"` | `"text"` | Placeholder shape |
| `lines` | `number` | `1` | Text lines, clamped to 1–12; other shapes ignore it |
| `size` | `number` | `40` | Circle diameter in points |
| `width` | `number \| "${number}%" \| "auto"` | `"100%"` | Bar width; numeric value is reduced to 60% on the last of several lines |
| `height` | `number` | text 12 / rect & rounded 48 | Block height; for text acts as the line height |
| `lineHeight` | `number` | `12` | Text line height when `height` is not set |
| `gap` | `number` | `8` | Gap between text lines |
| `radius` | `number \| "sm" \| "md" \| "lg" \| "pill"` | shape default | Corner radius override |
| `animation` | `"pulse" \| "none"` | `"pulse"` | Pulse dropped under reduced motion |
| `accessibilityLabel` | `string \| null` | — | Exposes the group as a busy `progressbar`; otherwise decorative |
| `testID` | `string` | — | Root id; multi-line text children are `-line-0…n` |
| `style` / `class` | style / class | — | Extra root style / classes |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Fill | `tone-bg-muted` (`rgba(9, 9, 11, 0.045)` light / `rgba(255, 255, 255, 0.075)` dark) |
| Sheen | `linear-gradient(105deg, transparent 32%, tone-skeleton-shimmer 50%, transparent 68%)` |
| Radii | text/rect `radii.sm` (6pt), rounded `radii.md` (10pt), circle `size / 2` |
| Animation | `animate-pulse` per block, omitted by `reduceMotion()` |
| Text multi-line root | column, `gap` 8pt, `alignSelf: stretch` |

- Blocks read theme tokens in JSX, so a scheme toggle recolours fill and sheen
  immediately (dark `tone-bg-muted` is `rgba(255, 255, 255, 0.075)`).
- Non-positive or non-finite numbers fall back to defaults (`size` 40, `gap` 8,
  `lineHeight` 12, `height` 48); `lines` clamps to 1–12.

## Accessibility

- Decorative by default: root `accessible={false}` (no role, not busy), so
  readers skip the placeholders.
- With `accessibilityLabel` the root becomes `accessible`, `role="progressbar"`,
  `accessibilityState={{ busy: true }}` and is named by the label. For
  multi-line text the role lives on the group, not the line bars.
- Blocks take no presses and no focus.
- Reduced motion removes `animate-pulse`; the blocks stay static.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/skeleton.test.tsx` — 2 NSH tests (desktop `platform: "linux"`):
  - shapes and tokens: default text `#09090b0b`, corners `[6,6,6,6]`, height
    12; three lines height 52 with last line 180/300 wide; custom
    `height={10}` + `gap={6}` height 58 and last line 144/240; `lines={0}`
    clamps to one; rect 180×48 radius 6; rounded 120×32 radius 10; circle
    40×40 radius 20; circle `size={24}` radius 12; pill radius 9999;
    `lines={99}` clamps to 12 (height 140); decorative root has no role and
    `busy: false`; labeled root is `progressbar`, name "Loading inbox",
    `busy: true`;
  - theme toggle: text, circle and line blocks switch to dark `#ffffff13`.
- Screenshots: `docs/screenshots/skeleton/light.png`, `dark.png` (760×290;
  text lines, avatar row, rect/rounded, pill and circle ladder).
- Demo: `gallery/src/demos/skeleton.tsx` (Status & Icons card); gallery tests
  check the multi-line demo.
