---
title: Density Toggle
description: "ToneDensityToggle — Tone UI's compact / default / spacious density switcher on ToneToggleGroup (ToggleGroup + ToneToggle ghost track) and theme density types: controlled density + onChange, showSpacious default, legacy comfortable latching (normalized to default, emitted back as comfortable), size sm/md, disabled, en/zh labels, Interface density group name, live reactive options/locale, dark tokens, pair with ToneThemeScope density or ToneThemeController.setDensity."
order: 64
group: core
---

# Density Toggle

`ToneDensityToggle` chooses the interface density tier — Compact, Default
or Spacious — and hands the choice to the app (usually a local
`ToneThemeScope density` or `ToneThemeController.setDensity`). Tone wraps
`ToneSegmentedControl`; NSH has not yet built that separate segmented
control, so this component is built on `ToneToggleGroup` (`nsh/base`
`ToggleGroup` + `ToneToggle` with the recessed `ghost` track and its
`looks/toggle.ts` styles) while keeping Tone's full API: controlled
`density` + `onChange`, `showSpacious`, the legacy `comfortable` latch
(rendered as `default`, emitted back as `comfortable` when `default` is
chosen), `size` sm/md, `disabled`, localized labels and the default
"Interface density" / "界面密度" reader name. All props can be reactive
(`Live`), so a density signal and locale/showSpacious signals update the
options, labels and pressed state live.

```tsx
import { signal } from "nsh";
import { ToneDensityToggle, ToneThemeScope, type ToneDensity } from "nsh-tone";

function DensitySection(props: { children: JSX.Element }) {
  const density = signal<ToneDensity>("default");
  return (
    <ToneThemeScope density={density()}>
      <ToneDensityToggle density={density()} onChange={(d) => density.set(d)} />
      {props.children}
    </ToneThemeScope>
  );
}
```

## API

`ToneDensityToggle<T extends ToneDensityValue = ToneDensity>` (aliases
`DensityToggle`, `ToneDensityToggleProps` / `DensityToggleProps`; also the
default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `density` | `Live<T>` | — | Current density step (controlled): `compact`, `default` or `spacious`; legacy `comfortable` renders as `default` and latches legacy mode |
| `onChange` | `(density: T) => void` | — | Called with the next value when a different option is pressed; in legacy mode choosing `default` emits `comfortable`. Pressing the already-active option is a no-op |
| `showSpacious` | `Live<boolean \| undefined>` | `true` unless legacy | Include the `spacious` option. When `false`, the options are `Default` then `Compact` (Tone's order). Defaults to `!legacy` |
| `size` | `Live<"sm" \| "md" \| undefined>` | `"sm"` | Control size: `sm` (32pt toggles on touch, 28pt with a pointer) or `md` (36pt touch, 32pt pointer) |
| `disabled` | `Live<boolean \| undefined>` | `false` | Disables every option; presses throw `ERR_NSH_TEST_DISABLED` and do not call `onChange` |
| `ariaLabel` | `string \| null` | localized | Reader name override; default `Interface density` (en) / `界面密度` (zh) |
| `accessibilityLabel` | `string \| null` | — | Alias of `ariaLabel` (NSH) |
| `locale` | `Live<string \| undefined>` | `"en"` | `zh*` (including `zh-tw`) selects Chinese labels (`紧凑` / `标准` / `舒展`) and group name; anything else is English |
| `class` / `className` | `string` | — | Classes appended to the toggle group track (`className` wins) |
| `testID` | `string` | — | Root test ID; options default to `${testID}-item-${value}` (e.g. `-item-default`) |

Types: `ToneDensity` (`"compact" | "default" | "spacious"`, from the theme
module) and `ToneDensityValue` (`ToneDensity | "comfortable"`).

### Behaviour and measurements

- **Track and items (light, touch)**: the default `sm` track is 238×40 with
  `backgroundColor` `#09090b0b`, `cornerRadii` `[10,10,10,10]` and a 1pt
  `#e8e8ebff` edge; items are 73×32 (`Compact` 73, `Default` 73, `Spacious`
  80) with radius `[6,6,6,6]` and a transparent 1pt border. The selected
  item uses `tone-bg-selected` (`#09090b0f` light, `#ffffff1a` dark); the
  dark track is `#ffffff13` with a `#262629ff` edge.
- **Semantics**: the group is a `toolbar` labelled `Interface density`
  containing three `button` children in order `Compact`, `Default`,
  `Spacious` with pressed states `false`, `true`, `false` (the active tier
  is pressed). The toggle group is a single non-collapsible selection.
- **Controlled presses**: pressing `Compact` once emits `compact` (log
  `compact`), moves pressed state from `Default` to `Compact` and updates
  the controlled value; pressing `Compact` again emits nothing. Setting the
  controlled density externally to `spacious` moves the pressed state to
  `Spacious`.
- **showSpacious=false**: only `Default` then `Compact` render (track
  156×40), with `Default` pressed; pressing `Compact` emits `compact`.
- **Size and name overrides**: `size="md"` yields a 260×44 track with 80×36
  items; `ariaLabel="UI density"` replaces the group name.
- **Chinese labels**: `locale="zh"` and `locale="zh-tw"` both render
  `紧凑`, `标准`, `舒展` under the `界面密度` group name; a `zh` toggle with
  `density="spacious"` presses `舒展`.
- **Reactive options and labels**: toggling `showSpacious` live changes the
  item list from 3 to 2 (`Default`, `Compact`) while keeping the selected
  `Compact` pressed; toggling `locale` live changes the group name to
  `界面密度` and labels to `标准`, `紧凑`, and the next press emits `default`
  without losing the controlled selection.
- **Disabled**: every item reports `disabled: true`; pressing throws
  `ERR_NSH_TEST_DISABLED` and leaves the value and log untouched.
- **Legacy `comfortable`**: an initial `comfortable` value selects
  `Default` and shows only `Default` + `Compact` by default; pressing
  `Compact` emits `compact`, pressing `Default` afterwards emits
  `comfortable` again. With `showSpacious={true}` all three options show,
  and the sequence Compact → Default → Spacious emits `compact`,
  `comfortable`, `spacious`. If `density` becomes `comfortable` later, the
  legacy mode latches: `Spacious` disappears, `Default` is pressed, and
  choosing Compact then Default emits `compact`, `comfortable`.
- **Theme pairing**: the control is controlled like Tone's and does not
  mutate the theme itself. In the gallery demo the density signal drives a
  local `ToneThemeScope density`, so the preview card changes live: compact
  `card p 14 · gap 8 · row py 6 · control 30`, default `card p 20 · gap 12 ·
  row py 10 · control 36`, spacious `card p 24 · gap 16 · row py 14 ·
  control 44`, with the measured card height shrinking for compact and
  growing for spacious.

## Differences from Tone

- **Segmented control substitute**: Tone wraps `ToneSegmentedControl`
  (radiogroup of radios with a floating liquid pill and haptic/sound
  ticks). NSH builds the toggle from `ToneToggleGroup` (`toolbar` +
  `Toggle` buttons with `pressed` state, tinted `tone-bg-selected` fill on
  a `tone-bg-muted` track), because the separate `segmented-control` item
  is still queued. Single-select, non-collapsible behaviour matches
  (pressing the active option is a no-op).
- **Semantics**: the group is `role="toolbar"` with `button` children
  exposing `pressed` instead of `role="radiogroup"` with `role="radio"` and
  `aria-checked`. Arrow-key navigation comes from `ToggleGroup`'s toolbar
  keyboard handling rather than the segmented control's radio roving loop.
- **Visuals and motion**: the ghost track uses the theme
  `tone-bg-muted` / `tone-border` pair with 3pt padding and 2pt gaps and the
  selected toggle uses `tone-bg-selected`; there is no raised white pill
  thumb, no liquid-pill spring travel, no overflow scrolling indicators and
  no `fullWidth` / `variant="floating" | "track"` props (those belong to
  `ToneSegmentedControl`).
- **No haptics or sound**: `triggerToneHaptic("selection")` and
  `triggerToneSound("tick")` are not emitted.
- **Locale**: `locale` is a live string prop (`zh*` prefix selects Chinese)
  instead of Tone's `useToneLocale` context; changing it re-renders labels
  and the default group name live.
- **Legacy latch**: the once-seen `comfortable` latch is a signal plus an
  `effect` instead of a React ref; semantics (normalize to `default`, hide
  `spacious` unless `showSpacious` is set, map `default` back to
  `comfortable`) are preserved. NSH's theme density type has only
  `compact` / `default` / `spacious`, so pass the normalized value to
  `ToneThemeScope` when using `comfortable`.
- **NSH extras**: `Live` props for `density` / `showSpacious` / `size` /
  `disabled` / `locale`, `accessibilityLabel` alias for `ariaLabel`,
  `class` / `className`, and `testID` with `${testID}-item-${value}` parts.
  The shared `ToneToggleGroup` now also reads its `accessibilityLabel` live
  so the localized default group name follows `locale` changes.
