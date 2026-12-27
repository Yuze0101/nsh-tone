---
title: Toggle
description: "ToneToggle — Tone UI's on/off button on nsh/base Toggle + looks/toggle.ts: ghost or outline variants, sm/md/lg pointer and touch sizes, icon + label or icon-only, controlled/uncontrolled pressed value, muted-off/ink-on styling, 45% disabled and 44pt hit slop."
order: 29
group: core
---

# Toggle

`ToneToggle` wraps `nsh/base` `Toggle` (presses, keyboard activation, button
role, pressed state, disabled) with the look in `looks/toggle.ts`:

- **Variants**: `ghost` (default) is bare while off and takes the selected
  fill (`tone-bg-selected`) with an ink label/icon while on; `outline` is a
  raised paper control while off (`tone-bg-surface`, `tone-border-strong`,
  `shadowXs`) and the same selected fill with `tone-border-hover` while on.
- **Sizes**: `sm` / `md` (default) / `lg` — 28 / 32 / 38pt tall with a
  pointer, 32 / 36 / 42pt on touch; square (`width === height`) when `label`
  is absent (icon-only), padded at the sides when it carries a label; font
  13 / 14 / 15pt 500 weight; icon 14 / 15 / 18pt; radius `radii.sm` (6pt) for
  sm/md, `radii.md` (10pt) for lg; gap 6pt (pointer) / 8pt (touch).
- **Content**: leading `icon` (`ToneIconName`), visible `label`, or custom
  `children` replacing the default row. When `label` is omitted the reader
  name comes from `accessibilityLabel` (required for icon-only toggles).
- **Value**: controlled with `pressed` + `onChange(pressed)` (and alias
  `onPressedChange`), or uncontrolled with `defaultPressed` (default false).
  Both callbacks receive the next boolean.
- **States**: off ink `tone-ink-muted`, on ink `tone-ink`; hover
  `tone-bg-hover` (suppressed while on); press `tone-bg-active` + scale 0.98;
  focus-visible double-ring halo; disabled 45% opacity and refuses presses;
  touch hit slop widens to 44pt.

## Usage

```tsx
import { signal } from "nsh";
import { ToneToggle } from "nsh-tone";

const bold = signal(false);
<ToneToggle label="Bold" pressed={() => bold()} onChange={(v) => bold.set(v)} />
<ToneToggle label="Italic" defaultPressed />
<ToneToggle label="Favorite" icon="heart" defaultPressed />
<ToneToggle label="Pinned" icon="bookmark" variant="outline" defaultPressed />
<ToneToggle icon="bookmark" accessibilityLabel="Bookmark" />
<ToneToggle label="Locked" icon="lock" disabled />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | — | Visible label; omit with `icon` for icon-only |
| `icon` | `ToneIconName` | — | Leading bundled Lucide icon |
| `children` | `JSX.Element` | — | Custom content replacing the default icon + label row (not auto-styled) |
| `pressed` | `Live<boolean>` | — | Controlled value; omit for uncontrolled |
| `defaultPressed` | `boolean` | `false` | Initial value when uncontrolled |
| `onChange` | `(pressed: boolean) => void` | — | Fired with the next value on press |
| `onPressedChange` | `(pressed: boolean) => void` | — | Alias of `onChange`, both called |
| `variant` | `"ghost" \| "outline"` | `"ghost"` | Off appearance; on is always the selected fill |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Height and type scale |
| `disabled` | `Live<boolean>` | `false` | 45% opacity, no presses |
| `accessibilityLabel` | `string \| null` | `label` | Reader name (required when icon-only) |
| `style` / `class` | style / class | — | Extra root style / classes |
| `testID` | `string` | — | Root toggle id |

## States and tokens

| State | Ghost | Outline | Ink |
|---|---|---|---|
| off | transparent | `tone-bg-surface` + `tone-border-strong` + `shadowXs` | `tone-ink-muted` |
| on (`pressed`) | `tone-bg-selected` | `tone-bg-selected` + `tone-border-hover` | `tone-ink` |
| hover | `tone-bg-hover` (off only) | `tone-bg-hover` + `tone-border-hover` (off only) | — |
| press | `tone-bg-active`, scale 0.98 | `tone-bg-active` + `tone-border-hover`, scale 0.98 | — |
| focus-visible | double focus halo (`focusRing`) | same | — |
| disabled | 45% opacity | 45% opacity | — |

- Light tokens: surface `#ffffffff`, border strong `#d4d4d8ff`, border hover
  `#717176ff`, selected `#09090b0f`, hover `#09090b0a`, active `#09090b14`;
  ink `#09090bff`, muted `#505056ff`.
- Dark tokens: surface `#171719ff`, border strong `#3f3f44ff`, border hover
  `#86868dff`, selected `#ffffff1a`, hover `#ffffff11`, active `#ffffff1c`;
  ink `#fafafaff`, muted `#b4b4baff`.
- Content styles (`toggleLabel` / `toggleGlyph`) read the pressed signal so
  text and icons re-ink live; the look reads theme tokens in JSX.

## Accessibility

- `nsh/base` `Toggle` owns the `button` role and the pressed state
  (`accessibilityState.pressed` / `aria-pressed`), Space/Return/click/tap
  activation, keyboard focus and disabled semantics; inside `ToneToggleGroup`
  (next entry) arrow keys move between toggles.
- The accessible name is `accessibilityLabel`, else `label`; icon-only toggles
  must set `accessibilityLabel`.
- Disabled toggles refuse presses (`ERR_NSH_TEST_DISABLED` in tests) and are
  reported disabled. Touch targets are widened to 44pt via `hitSlop` without
  changing layout.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (new
  `looks/toggle.ts` uses only tokens/finishes).
- Component tests: `tests/components/toggle.test.tsx` — 2 NSH tests:
  - light interaction/states: controlled `Bold` starts `pressed:"false"`,
    muted ink `#505056ff`, transparent fill; press → `pressed:"true"`,
    events `bold:true|bold2:true`, selected fill `#09090b0f`, ink `#09090bff`;
    second press resets; uncontrolled `defaultPressed` icon+label starts on
    and flips off; `Favorite` logs `fav:false`; outline off `#ffffffff` /
    `#d4d4d8ff`, outline on `#09090b0f` / `#717176ff`; touch sizes 32/36/42,
    icon-only squares, label wider than tall, fonts 13/14/15pt 500 weight,
    icon-only names "Bookmark"/"Lock"; disabled 45% opacity and
    `ERR_NSH_TEST_DISABLED` without callback;
  - pointer/dark: desktop heights 28/32/38 and 32×32 icon square; dark muted
    ink `#b4b4baff`, outline surface `#171719ff` / `#3f3f44ff`, outline on
    `#ffffff1a` / `#86868dff`; pressing Bold gives `#ffffff1a` fill and
    `#fafafaff` ink.
- Screenshots: `docs/screenshots/toggle/light.png`, `dark.png` (760×190; ghost
  and outline rows, icon-only and labeled sizes).
- Demo: `gallery/src/demos/toggle.tsx` (Buttons card; controlled Bold/Italic/
  Underline/Preview plus outline/icon toggles); gallery tests check
  `demo-toggle-bold`.
