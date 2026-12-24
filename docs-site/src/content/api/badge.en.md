---
title: Badge
description: ToneBadge — Tone UI's compact badge built on View + Text with soft, solid and outline variants, seven tone families, 18/22/26pt sizes, pill or rounded shapes, status dot, icon, numeric count with max overflow and custom content.
order: 19
group: core
---

# Badge

`ToneBadge` is a non-interactive status pill / count badge composed from
`View` and `Text` (no base primitive; bucket B composite) with the Tone badge
look in `looks/badge.ts`:

- **Variants**
  - `soft` (default): translucent tone fill with a 1px semantic hairline.
    Neutral uses `tone-bg-muted` + `tone-ink-secondary` + `tone-border`; accent
    uses `alphaOf(tone-accent-solid, 0.12)` + `tone-accent-ink` +
    `tone-accent-border`; semantic tones use `alphaOf(tone-<tone>-ink, 0.12)` +
    `tone-<tone>-ink` + `tone-<tone>-border`.
  - `solid`: opaque fill with the matching on-colour ink — neutral
    `tone-primary` / `tone-ink-on-primary`, accent `tone-accent-solid` /
    `tone-ink-on-accent`, semantic `tone-<tone>-solid` / `tone-ink-on-<tone>`;
    no border.
  - `outline`: transparent background, semantic ink and 1px border (same
    tokens as the soft variant's ink and border).
- **Tones**: `neutral` (default), `accent`, `success`, `warning`, `danger`,
  `info`, `ai`.
- **Sizes**: `sm` 18pt high (6pt side padding, 11pt text, 5pt dot, 12pt icon),
  `md` 22pt (8pt, 12pt, 6pt, 14pt), `lg` 26pt (10pt, 13pt, 6pt, 16pt).
- **Shape**: `pill` (default, 9999 radius) or `rounded` (`radii.sm` 6pt).
- **Content**: `children`, else `label`, else numeric `count` formatted by
  `formatBadgeCount(count, max)` (`max` default 99: 120 → "99+"); optional
  leading `dot` (circle in the tone ink) and/or leading `icon` (tinted ink).
  Text is 600 weight with tabular numerals.

## Usage

```tsx
import { ToneBadge } from "nsh-tone";

<ToneBadge tone="success" dot label="Active" />
<ToneBadge tone="warning" label="Pending" />
<ToneBadge tone="danger" variant="solid" count={3} />
<ToneBadge tone="neutral" variant="outline" count={120} />
<ToneBadge tone="info" variant="outline" icon="info" label="Beta" />
<ToneBadge tone="ai" icon="cpu" label="AI" />
<ToneBadge tone="accent" shape="rounded" size="lg" label="New" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | — | Text label |
| `count` | `number` | — | Numeric count; shown above `max` as `${max}+` |
| `max` | `number` | `99` | Overflow ceiling for `count` |
| `children` | `JSX.Element` | — | Custom content; wins over `label` and `count` |
| `tone` | `ToneBadgeTone` | `"neutral"` | `neutral` / `accent` / `success` / `warning` / `danger` / `info` / `ai` |
| `variant` | `"soft" \| "solid" \| "outline"` | `"soft"` | Fill / ink / border recipe |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 18 / 22 / 26pt height and matching type, padding, dot, icon |
| `shape` | `"pill" \| "rounded"` | `"pill"` | 9999 vs 6pt corners |
| `dot` | `boolean` | `false` | Leading status dot in the tone ink |
| `icon` | `ToneIconName` | — | Leading Lucide icon in the tone ink |
| `accessibilityLabel` | `string \| null` | — | Groups the badge and names it for readers (e.g. dot-only) |
| `testID` | `string` | — | Root id; dot `${testID}-dot` |
| `style` / `class` | style / class | — | Extra root style / classes |

- `formatBadgeCount(count, max)` exports the count formatter (non-finite
  values become 0; counts below 0 clamp to 0; max under 0 falls back to 99).

## States and tokens

| Part | Tokens / styles |
|---|---|
| Soft fill | neutral `tone-bg-muted`; accent `alphaOf(tone-accent-solid, 0.12)`; semantic `alphaOf(tone-<tone>-ink, 0.12)` |
| Solid fill | `tone-primary` / `tone-accent-solid` / `tone-<tone>-solid` |
| Outline fill | transparent (no background) |
| Border | 1px: neutral `tone-border`, accent `tone-accent-border`, semantic `tone-<tone>-border`; solid has no border |
| Ink | neutral `tone-ink-secondary`; accent `tone-accent-ink`; semantic `tone-<tone>-ink`; solid uses `tone-ink-on-primary` / `tone-ink-on-accent` / `tone-ink-on-<tone>` |
| Text | 11 / 12 / 13pt, 600, tabular numerals |
| Dot / icon | dot 5–6pt circle in ink; icon 12 / 14 / 16pt tinted ink |
| Shape | `pill` 9999 or `rounded` `radii.sm` 6; padding 6 / 8 / 10 |

- Everything is evaluated inside JSX in the component, so theme switches
  recolour fills, hairlines, text, dots and icons immediately.

## Accessibility

- The badge is static content: no press target, no focus stop, no button
  role. Its text is read normally.
- With `accessibilityLabel`, the badge becomes one accessible element named by
  that label (useful for a dot-only status indicator or a richer description).
- Leading dots and icons are decorative; counts keep tabular digits for
  stability.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/badge.test.tsx` — 3 NSH tests (desktop `platform: "linux"`):
  - variants and sizes: soft success fill `#156f571f`, border `#cde8dbff`,
    corners `[9999,9999,9999,9999]`, text `#156f57ff` 600 12pt; neutral soft
    `#09090b0b` / `#e8e8ebff` / `#323236ff`; AI ink `#524ec2ff`; solid success
    `#1a7e64ff` with no border and `#ffffffff` text; solid warning `#ffc53dff`
    / `#09090bff`; solid neutral `#09090bff` / `#ffffffff`; outline success has
    no background, border `#cde8dbff` `[1,1,1,1]` and `#156f57ff` text; heights
    18 / 22 / 26pt, fonts 11 / 13pt; rounded corners `[6,6,6,6]`; style
    override `borderWidths [2,2,2,2]`;
  - indicators and counts: dot background `#156f57ff`, 6pt wide; dot-only
    badge reachable as `label:Offline`; counts render `7`, `99+` (120 with max
    99) and `4+` (5 with max 4); custom child `v1.3`; icon badge text
    `#524ec2ff`;
  - theme toggle: success soft text `#1fd8a4ff`, soft fill `#1fd8a41f`, solid
    fill `#17785eff`, solid warning ink `#0a0a0bff`.
- Screenshots: `docs/screenshots/badge/light.png`, `dark.png` (760×360; soft,
  solid and outline tone rows, sizes/shapes and indicators).
- Demo: `gallery/src/demos/badge.tsx` (Status & Icons section); gallery tests
  check the badge row and the `99+` count.
