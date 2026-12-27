---
title: Kbd
description: "ToneKbd — Tone UI's keyboard shortcut keycaps on View + Text: keycap/outline/flat variants, 18/22/26pt sizes, key combinations with optional separators, kbd font role, tabular numerals and grouped reader labels."
order: 22
group: core
---

# Kbd

`ToneKbd` renders keyboard shortcut hints as one or more keycaps on `View` +
`Text` (no base Kbd; bucket B composite) with the look in `looks/kbd.ts`:

- **Variants**
  - `keycap` (default): raised paper cap — `tone-bg-card`, 1px `tone-border`,
    continuous `radii.sm` 6pt corners, `elevation.shadowXs`, text
    `tone-ink-secondary`.
  - `outline`: transparent fill, 1px `tone-border-strong`, no shadow, text
    `tone-ink-secondary`.
  - `flat`: `tone-bg-muted` fill, no border or shadow, text `tone-ink-muted`.
- **Sizes**: `sm` 18pt high (min width 18, 5pt side padding, 11pt text, 3pt
  gap), `md` 22pt (22, 6, 12, 4 — default), `lg` 26pt (26, 8, 13, 4).
- **Text**: `font-kbd` class (Tone's kbd font role, "Tone Sans" in the default
  Tailwind config), weight 500, tabular numerals; the row is `flex-start`
  aligned with its size gap.
- **Content**: `label` or custom `children` renders one cap (`-cap-0`); `keys`
  renders a cap per key (`-cap-0`, `-cap-1`, …) with an optional `separator`
  text (`-sep-N`, 11pt 500 `tone-ink-muted` in the kbd font) between them.
  An empty `keys` array falls back to the single label.

## Usage

```tsx
import { ToneKbd } from "nsh-tone";

<ToneKbd label="Esc" />
<ToneKbd keys={["⌘", "K"]} />
<ToneKbd keys={["Ctrl", "Shift", "P"]} separator="+" />
<ToneKbd keys={["⌘", "⌥", "Space"]} />
<ToneKbd variant="outline" label="Enter" />
<ToneKbd variant="flat" size="sm" label="Tab" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | — | Single key label |
| `children` | `JSX.Element` | — | Custom content inside a single cap (overrides `label`) |
| `keys` | `ReadonlyArray<string>` | — | Shortcut as separate caps; overrides `label`/`children` |
| `separator` | `string` | — | Text between `keys` caps (e.g. `"+"`) |
| `variant` | `"keycap" \| "outline" \| "flat"` | `"keycap"` | Cap surface recipe |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 18 / 22 / 26pt caps |
| `accessibilityLabel` | `string \| null` | keys joined by spaces | Reader label for the grouped shortcut |
| `testID` | `string` | — | Root id; caps `-cap-${index}`, separators `-sep-${index}` |
| `style` / `class` | style / class | — | Extra row wrapper style / classes |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Keycap | `tone-bg-card`, 1px `tone-border`, `radii.sm` 6 continuous, `shadowXs`, text `tone-ink-secondary` |
| Outline | 1px `tone-border-strong`, transparent fill, no shadow, text `tone-ink-secondary` |
| Flat | `tone-bg-muted`, no border/shadow, text `tone-ink-muted` |
| Cap metrics | height / minWidth / paddingHorizontal / fontSize = 18/18/5/11, 22/22/6/12, 26/26/8/13 |
| Separator | 11pt, 500, `tone-ink-muted`, kbd font |

- Cap and text styles are read in JSX, so theme switches recolour keys, borders,
  shadows and separators immediately.

## Accessibility

- Keycaps are static: no press handler, no focus stop, no button role.
- A single `label`/`children` cap reads its text naturally.
- A `keys` row groups into one accessible element whose label is the keys
  joined by spaces (e.g. "⌘ K"); give `accessibilityLabel` for a spoken form
  such as "Command Shift K". Separators are decorative punctuation inside the
  group.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/kbd.test.tsx` — 2 NSH tests (desktop `platform: "linux"`):
  - keycaps: keycap `#ffffffff`, border `#e8e8ebff` `[1,1,1,1]`, corners
    `[6,6,6,6]`, shadow present, 22pt high; text `#323236ff` 12pt 500 with
    `Tone Sans` in the resolved family; combined keys lay out as ordered caps
    (first ≥ 22pt, second 22pt high) with root label `⌘ K`; the CTRL row renders
    its `+` separator in `#505056ff` and exposes `Command Shift K`; outline has
    no background, border `#d4d4d8ff` and no shadow; flat is `#09090b0b` with no
    border and `#505056ff` text; sizes 18pt (11pt text) and 26pt (13pt text);
  - theme toggle: keycap background `#171719ff`, border `#262629ff`, text
    `#d4d4d8ff`; flat text `#b4b4baff`; outline border `#3f3f44ff`.
- Screenshots: `docs/screenshots/kbd/light.png`, `dark.png` (760×180;
  combinations, separators, sizes and variants).
- Demo: `gallery/src/demos/kbd.tsx` (Status & Icons card); gallery tests check
  the demo's first keycap.
