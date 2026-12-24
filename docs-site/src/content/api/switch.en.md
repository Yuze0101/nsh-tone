---
title: Switch
description: ToneSwitch — Tone UI's switch on nsh/base Switch with 40×22 (sm 34×18 / lg 48×26) tracks, 2pt inset, spring-timed thumb travel, accent/primary tones, label start/end, controlled/uncontrolled, invalid/disabled and accessibility semantics.
order: 6
group: core
---

# Switch

`ToneSwitch` wraps `nsh/base` `Switch` (presses, keyboard activation, disabled,
switch role and checked state) in Tone's switch. `switchLook` draws the track
and thumb: three sizes (sm 34×18, md 40×22, lg 48×26), 2pt inset, capsule track,
`inputTrough` shadow, unchecked `tone-switch-track`, checked `tone-control-accent`
(accent tone, follows the accent preset) or `tone-primary` (primary tone); the
thumb is 14/18/22pt round, `tone-neutral-0` unchecked, `tone-switch-thumb-checked`
checked (or `tone-ink-on-primary` for primary tone), `shadow-xs`, translating
16/18/22pt with a 230ms transition. Labels/descriptions make the whole row
pressable; a bare switch gets a 44pt touch hit slop.

## Usage

```tsx
import { signal } from "nsh";
import { ToneSwitch } from "nsh-tone";

const on = signal(true);
<ToneSwitch
  label="Notifications"
  description="Email and push"
  checked={on()}
  onChange={(e) => on.set(e.checked)}
/>
<ToneSwitch label="Auto save" defaultChecked={false} onCheckedChange={(v) => save.set(v)} />
<ToneSwitch label="Primary" tone="primary" checked={on()} />
<ToneSwitch label="Label first" labelPosition="start" size="sm" checked={on()} />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `checked` / `defaultChecked` | `boolean` | `false` | Controlled / uncontrolled state (internal signal when uncontrolled) |
| `onChange` | `(e: { checked: boolean }) => void` | — | Same event shape as `nsh/base` `Switch` |
| `onCheckedChange` | `(checked: boolean) => void` | — | Convenience boolean callback |
| `label` / `description` | `string` | — | Label beside the track (13pt ink) and help (12pt muted); the whole row presses |
| `children` | `JSX.Element` | — | Custom label content (replaces label/description) |
| `tone` | `"accent" \| "primary"` | `"accent"` | Track when on: `tone-control-accent` (accent preset) or `tone-primary`; primary thumb uses `tone-ink-on-primary` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Track 34×18 / 40×22 / 48×26, thumb 14/18/22, travel 16/18/22 |
| `labelPosition` | `"end" \| "start"` | `"end"` | Label after (default) or before the track (`row-reverse`; the row stays pressable) |
| `disabled` | `boolean` | `false` | Root 45% opacity, no presses, screen reader disabled |
| `invalid` | `boolean` | `false` | Passed to base `Switch` for invalid state |
| `required` | `boolean` | `false` | Appends `*` to the label |
| `accessibilityLabel` | `string \| null` | `label` | Screen-reader name (required for a bare switch) |
| `accessibilityHint` | `string \| null` | — | Reader hint; `description` fills `accessibilityDescription` |
| `testID` | `string` | — | Root id |
| `style` / `class` | styles | — | Appended after the root row style/classes |
| `hitSlop` | `SwitchProps["hitSlop"]` | `(44 − track height)/2` for a bare touch switch | Widens presses |

## States and tokens

| State | Track / thumb |
|---|---|
| Off | Track `tone-switch-track` (light `#89898e` / dark `#707076`) + `inputTrough`; thumb `tone-neutral-0` + `shadow-xs` |
| On (accent) | Track `tone-control-accent` (obsidian default light `#09090b` / dark `#fafafa`; follows the accent preset) + `inputTrough`; thumb `tone-switch-thumb-checked` (light `#ffffff` / dark `#0a0a0b`) |
| On (primary) | Track `tone-primary`; thumb `tone-ink-on-primary` |
| Disabled | Root `opacity: 0.45`, no presses, reader disabled |
| Focus | Root `focusVisibleStyle` double ring `toneFocusShadow()` |
| Motion | Track `background-color/box-shadow` 160ms; thumb `transform/background-color/box-shadow` 230ms (follows `ToneThemeScope` motion axis; instant when reduced) |

- Root row `flex-direction: row` (`row-reverse` for `labelPosition="start"`), gap 10pt;
  top-aligned with a description; labelled touch rows are at least 44pt tall.
- Press-scale thumb feedback and drag-to-toggle from Tone's web switch are deferred
  (base press + spring travel today; tracked in component notes/backlog).

## Accessibility

- `nsh/base` `Switch` provides the switch role, Space/Return toggle, focus and keyboard
  handling; checked is reported automatically.
- `accessibilityLabel` defaults to `label`; `description` fills `accessibilityDescription`;
  invalid/disabled come from the base.
- A bare switch gets a 44pt touch target via `hitSlop`; labeled rows are targets themselves.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (scans `src/ui` / `src/looks`).
- Component tests: `tests/components/switch.test.tsx` — 3 NSH tests:
  - light: text, switch role/checked/label/description/disabled, track sizes 34×18 / 40×22 /
    48×26, corner radii 11 (22pt height), track colours (accent `#09090bff`, off `#89898eff`,
    primary `#09090bff`), thumb colours (on `#ffffffff`, off `#ffffffff`), label/description/
    disabled colours; after switching the accent to cobalt, the accent track turns `#006fcaff`
    while primary stays `#09090bff`;
  - interaction: controlled true↔false, uncontrolled `onCheckedChange`, disabled press
    `ERR_NSH_TEST_DISABLED`;
  - dark: off track `#707076ff`, accent track `#fafafaff`, on thumb `#0a0a0bff`, off thumb
    `#ffffffff`, label/description colours.
- Screenshots: `docs/screenshots/switch/light.png`, `dark.png` (760×480).
- Demo: `gallery/src/demos/switch.tsx` (gallery Selection section).
