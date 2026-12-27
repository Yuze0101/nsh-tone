---
title: Preset Tile
description: "TonePresetTile + TonePresetTileGroup — Tone UI's tactile squircle preset tiles on NSH Button / Radio + RadioGroup + looks/preset-tile.ts: 72pt-minimum centered icon / 14pt/500 label / optional 13pt tabular meta, 16pt corners and 1pt border, active surface overlay with shadowXs, neutral/accent/warm icon tint, idle hover surface/edge/ink, 2–4 equal-column grid with roving arrows, 45% disabled and zh/en default reader names; all colours from tone-* tokens."
order: 68
group: form
---

# Preset Tile

`TonePresetTile` is Tone's tactile squircle preset tile for scene, mode and
quick-configuration grids: at least 72pt tall, a centered stack of icon +
14pt/500 label + optional 13pt tabular meta, 16pt corners, a 1pt border and
10pt horizontal / 12pt vertical padding. When active it raises an absolutely
positioned `tone-bg-surface` + `shadowXs` overlay inside a
`tone-border-strong` edge and `tone-bg-subtle` fill, tinting its icon by
`tone`: `neutral` → `tone-ink`, `accent` → `tone-accent`, `warm` →
`tone-spectrum-warm`. Idle tiles show a `tone-ink-muted` icon and hover to a
`tone-bg-surface` fill, `tone-border-hover` edge and `tone-ink` icon/label.
`TonePresetTileGroup` lays options out in 2 / 3 / 4 equal columns with 8pt
gaps on `nsh/base` `RadioGroup` + `Radio`, giving it `radiogroup` semantics,
one Tab stop and roving arrow keys that skip disabled tiles and wrap
around; its default reader name is `Presets` / `预设`.

```tsx
import { signal } from "nsh";
import { TonePresetTileGroup, type TonePresetTileOption } from "nsh-tone";

const ROOMS: TonePresetTileOption[] = [
  { value: "morning", label: "Morning", icon: "sun-moon" },
  { value: "focus", label: "Focus", icon: "zap" },
  { value: "lounge", label: "Lounge", icon: "heart" },
  { value: "dusk", label: "Dusk", icon: "clock" },
];

function RoomPresets() {
  const room = signal("morning");
  return (
    <TonePresetTileGroup
      ariaLabel="Room presets"
      options={ROOMS}
      value={room()}
      onValueChange={(next) => room.set(next)}
      columns={4}
      tone="warm"
    />
  );
}
```

## API — TonePresetTile

`TonePresetTile` (aliases `PresetTile`, `PresetTileProps`; also the default
export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` | bundled Lucide icon name \| `JSX.Element` | — | Leading icon: icon names render through `ToneIcon` at 16pt and follow the tone/state tint; custom JSX renders as-is |
| `label` | `string` | — | Visible label (14pt/500, single-line centered, truncated when long) |
| `meta` | `string` | — | Subtle secondary line under the label (13pt tabular, single line) |
| `active` | `Live<boolean \| undefined>` | `false` | Active/selected state: strong edge, surface overlay and tinted icon; maps to `pressed` reader state standalone and `checked` inside a group |
| `tone` | `Live<"neutral" \| "accent" \| "warm" \| undefined>` | `"neutral"` | Accent hint for the active icon only: `tone-ink` / `tone-accent` / `tone-spectrum-warm` |
| `disabled` | `Live<boolean \| undefined>` | `false` | Disabled: 45% opacity, no hover/press feedback, presses throw `ERR_NSH_TEST_DISABLED` |
| `role` | `"button" \| "radio"` | `"button"` | `button` (standalone toggle on `nsh/base` `Button`) or `radio` (inside a group on `nsh/base` `Radio`, with `RadioGroup` roving focus) |
| `haptic` | `boolean` | `true` | Accepted for Tone API parity; NSH has no haptic engine, no effect |
| `sound` | `boolean` | `false` | Accepted for Tone API parity; NSH has no Tone sound engine, no effect |
| `accessibilityLabel` | `string \| null` | `label` | Reader name |
| `onPress` | `() => void` | — | Press handler (NSH name) |
| `onClick` | `() => void` | — | Press handler (Tone alias; both are called) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged into the tile root (layout, width, flex) |
| `class` / `className` | `string` | — | Root classes (`className` wins) |
| `testID` | `string` | — | Root test ID; overlay `${testID}-overlay`, icon wrapper `-icon`, label `-label`, meta `-meta` |

## API — TonePresetTileGroup

`TonePresetTileGroup` (aliases `PresetTileGroup`, `PresetTileGroupProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | `ReadonlyArray<TonePresetTileOption<T>>` | — | Options: `{ value, label, icon, meta?, disabled?, testID? }` |
| `value` | `Live<T>` | — | Controlled selected value |
| `onValueChange` | `(value: T) => void` | — | Fired when an unchecked tile is pressed or arrow focus moves to one |
| `columns` | `Live<2 \| 3 \| 4 \| undefined>` | `4` | Column count: rows are chunked, each cell `flexGrow 1` / `flexBasis 0`; short last rows get placeholder cells so widths match |
| `tone` | `Live<"neutral" \| "accent" \| "warm" \| undefined>` | `"neutral"` | Active icon tint shared by every tile |
| `haptic` / `sound` | `boolean` | `true` / `false` | Accepted for Tone API parity; NSH has no haptics or sound, no effect |
| `ariaLabel` / `aria-label` / `accessibilityLabel` | `string \| null` | — | `radiogroup` reader name; defaults to `Presets` / `预设` by `locale` |
| `locale` | `Live<string \| undefined>` | `"en"` | Language of the default reader name (`zh*` selects "预设") |
| `class` / `className` | `string` | — | Grid classes (`className` wins) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged into the `RadioGroup` root (width, margin) |
| `testID` | `string` | — | `RadioGroup` test ID; items default to `${testID}-item-${value}` (non-alphanumerics become `_`) |

## Look exports (`looks/preset-tile.ts`, also from the root entry)

- `PresetTileTone` (`"neutral" | "accent" | "warm"`).
- `presetTileLook({ active?, disabled?, hovered?, tone?, grow?, pulse?,
  style? })`: `style` (`position: relative`, 72pt minimum height,
  `overflow: hidden`, centered column gap 6, padding 10/12, `radii.lg` 16,
  1pt edge, `tone-border` + `tone-bg-subtle`, transitions; `grow` adds
  `flexGrow 1`), `checkedStyle` (`tone-border-strong` +
  `tone-bg-subtle`), `hoverStyle` (idle enabled only: `tone-border-hover`
  + `tone-bg-surface`), `activeStyle` (scale 0.99), `focusVisibleStyle`
  (`focusRing()`), `disabledStyle` (opacity 0.45), `overlayStyle`
  (absolute fill, 16pt corners, `tone-bg-surface` + `shadowXs`, opacity 1
  active / 0 idle; in full motion active uses a `tactile` spring enter at
  scale 1 and idle scale 0.95 with the 120ms exit curve, reduced animates
  opacity only for 120ms, instant is 0ms), `motionReduced`, `iconStyle`
  (`pulse` scale + 220ms out transition), `iconTint` (tone when active,
  `tone-ink` on hover, otherwise `tone-ink-muted`), `labelStyle`
  (14pt/500, line height 17.08, single line, centered, `tone-ink` when
  active/hovered, otherwise `tone-ink-secondary`), `metaStyle`
  (13pt/tabular, `tone-ink-muted`, single line).
- `presetTileGroupLook()`: `gridStyle` (full-width column gap 8),
  `rowStyle` (row, stretch, gap 8), `cellStyle` (`flexGrow 1` /
  `flexBasis 0` / minWidth 0 column), `class` (selection disabled on
  touch).

## Behaviour and measurements

- **Structure and accessibility (light, 900 wide, 860 content)**: `pt-room`
  is `role="radiogroup"` named `Presets` with four `radio` children
  (Morning / Focus / Lounge / Dusk, Morning `checked`); `pt-plan` with
  `locale="zh-CN"` is named "预设" with Calm / Balance (`disabled`) /
  Boost; `pt-scene` overrides the default with `ariaLabel="Quick scenes"`.
  Standalone tiles are `role="button"` reporting `pressed: "true"` when
  active and `"false"` when idle; the disabled one reports `disabled` and
  `enabled` is false.
- **Tile geometry and layering**: the 4-column grid gives four 209×72 tiles
  at x 20/237/454/671 (8pt gaps, right edge 880); the 2-column grid is 426
  wide (x 20/454) and its second-row Boost tile is also 426 wide, 8pt below
  Calm; the 3-column grid is 281/282/281 wide at x 20/309/599 on one y.
  Corners `[16,16,16,16]`, border widths `[1,1,1,1]`; the active overlay
  sits 1pt inside the tile (207×70) with 16pt corners.
- **Light tokens**: active tile fill `#fafafaff` with `#d4d4d8ff` edge,
  overlay `#ffffffff` at opacity 1 with shadow `{ x: 0, y: 1, blur: 2,
  spread: 0, color: "#09090b0a" }`; idle tile fill `#fafafaff` with
  `#e8e8ebff` edge and overlay opacity 0; disabled tiles/options sit near
  0.45 opacity. Active label is 14pt/500/`#09090bff` (line height 17.08),
  idle label `#323236ff`; meta is 13pt/`#505056ff`. Icons are 16×16; tint
  previews: active neutral/accent `#09090bff`, warm `#da702cff`; idle
  `#505056ff`; hover `#09090bff`.
- **Hover**: hovering an idle tile changes its edge to `#717176ff`, fill
  to `#ffffffff`, and icon/label to `#09090bff`; moving to the disabled
  tile or another control restores `#e8e8ebff` and `#323236ff`; hovering an
  active tile keeps the `#d4d4d8ff` strong edge.
- **Interaction**: pressing Focus updates the mirror to
  `Room focus · log start | focus`, marks Focus `checked` with the strong
  edge and overlay opacity 1, and returns Morning's overlay to 0, edge to
  `#e8e8ebff` and label to `#323236ff`; pressing Dusk appends to the log.
  Pressing disabled group and standalone tiles throws
  `ERR_NSH_TEST_DISABLED` and leaves the disabled count at 0. Standalone
  `pt-solo` toggles `pressed false ↔ true`, overlay opacity 0 ↔ 1 and edge
  `#e8e8ebff ↔ #d4d4d8ff`.
- **Roving keyboard**: the first Tab enters the first group at its active
  radio Morning; ArrowRight selects Focus, another ArrowRight selects
  Lounge, ArrowLeft returns to Focus. The next Tab enters the plan group
  (Calm), ArrowRight skips disabled Balance to reach Boost, ArrowDown wraps
  to Calm. The next Tab enters the scene group (Reading) and ArrowLeft
  wraps to Coding. Every move fires `onValueChange` and updates mirror and
  log.
- **Dark tokens**: active tile fill `#121213ff` with `#3f3f44ff` edge; idle
  fill `#121213ff` with `#262629ff` edge; overlay `#171719ff` with shadow
  `{ x: 0, y: 1, blur: 2, spread: 0, color: "#00000047" }`; disabled tile
  fill `#121213ff` at 0.45 opacity; active label `#fafafaff`, idle label
  `#d4d4d8ff`, meta `#b4b4baff`; tint previews: active neutral/accent
  `#fafafaff`, warm `#da702cff`, idle `#b4b4baff`, hover `#fafafaff`; dark
  idle hover gives an `#86868dff` edge, `#171719ff` fill and `#fafafaff`
  label.

## Differences from Tone

- **Shared layout animation**: Tone uses Framer Motion `layoutId` (through
  `TonePresetTileGroupContext`) so one active overlay travels between
  tiles, with `AnimatePresence` enter/exit. NSH has no shared-layout
  element animation, so each tile keeps a persistent overlay `View` whose
  opacity and scale transition (full motion: `tactile` spring 290ms enter,
  120ms exit on leave; reduced: opacity only for 120ms; instant: 0ms) with
  no cross-tile travel.
- **Icon pulse**: Tone plays a one-shot `[0.88, 1.1, 1]` scale keyframe on
  the icon when `active` changes after mount in full motion; NSH
  approximates `0.88 → 1.1 → 1` with short timers and a transform
  transition on the icon wrapper, and skips it under reduced/instant.
- **Overlay shadow token**: Tone uses `--tone-control-thumb-shadow` (light
  `0 1px 2px rgba(9,9,11,.09), 0 .5px 1px rgba(9,9,11,.05)`); that shadow
  is not in NSH's theme schema, so NSH uses
  `finishes.elevation.shadowXs` (light `0 1px 2px rgba(9,9,11,.04)`, dark
  `0 1px 2px rgba(0,0,0,.28)`), making the overlay shadow lighter.
- **Grid and responsiveness**: Tone uses CSS Grid with Tailwind container
  breakpoints (3 columns: 1 by default, 3 at `@xs`; 4 columns: 2 by
  default, 4 at `@md`); NSH chunks explicit `columns` into equal-width rows
  (`flexGrow 1` / `flexBasis 0`) with placeholder cells on a short last row
  and does not change column count with container width.
- **Content types and icons**: Tone accepts arbitrary `ReactNode` for
  `icon` / `label` / `meta`; NSH accepts a bundled Lucide icon name (16pt,
  `ToneIconName`) or custom `JSX.Element` for `icon`, and strings for
  `label` / `meta`.
- **Base components and keyboard**: Tone's group uses native
  `<button role="radio">` with its own arrows, Home / End and RTL checks;
  NSH builds on `nsh/base` `RadioGroup` + `Radio`, which provides one Tab
  stop, both arrow pairs, skipping disabled tiles, wrapping and platform
  RTL handling, but no Home / End. Standalone tiles use `nsh/base` `Button`
  with `pressed` reader state rather than an `aria-pressed` DOM attribute;
  pressing an already-selected group tile does not fire `onValueChange`
  (base `Radio` only emits `Change(true)` when unchecked), while Tone's
  `onClick` still calls it.
- **Haptics and sound**: Tone triggers `selection` haptics and an optional
  `tick` sound on press, selection and arrow changes; NSH has no haptics
  or Tone sound engine, so `haptic` / `sound` are accepted only for API
  parity and have no effect.
- **NSH extras**: option `testID` (default `${group testID}-item-${value}`),
  component `accessibilityLabel`, standalone `onPress` (alongside
  `onClick`), `style` / `class` / `className`, `locale`-driven default
  "预设", and `Live` reactivity for `value` / `columns` / `tone` /
  `active`. Tiles expose `-overlay` / `-icon` / `-label` / `-meta` test
  IDs for tests.
