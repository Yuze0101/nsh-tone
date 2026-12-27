---
title: Button Group
description: "ToneButtonGroup — Tone UI's button group on NSH View + context and looks/button-group.ts buttonGroupLook: attached paper host (tone-bg-card, 1pt tone-border, 10pt radius, 4pt padding, shadowXs), 1×16 hairline dividers between buttons (tone-border-strong, fading over 110ms next to an active button), horizontal/vertical orientation, detached gap-6 mode, group size/disabled propagation to ToneButton, attached variants and compact sizes, live dark palette."
order: 58
group: core
---

# Button Group

`ToneButtonGroup` arranges a set of `ToneButton`s in one row or column. By
default (`attached`) every button sits inside one raised paper host with
hairline dividers between them; with `attached={false}` there is no host or
divider chrome and buttons are spaced 6pt apart. The group can hand its
`size` and `disabled` state to `ToneButton` children that do not set their
own. All styling comes from `buttonGroupLook` in `looks/button-group.ts`
and the attached branch of `looks/button.ts` (only `tone-*` tokens, no
colour literals), following `setColorScheme` / `ToneThemeScope` live.

```tsx
import { signal } from "nsh";
import { ToneButton, ToneButtonGroup } from "nsh-tone";

function RangePicker() {
  const range = signal("day");
  return (
    <ToneButtonGroup accessibilityLabel="View range">
      <ToneButton
        label="Day"
        variant="ghost"
        selected={range() === "day"}
        onPress={() => range.set("day")}
      />
      <ToneButton
        label="Week"
        variant="ghost"
        selected={range() === "week"}
        onPress={() => range.set("week")}
      />
      <ToneButton
        label="Month"
        variant="ghost"
        selected={range() === "month"}
        onPress={() => range.set("month")}
      />
    </ToneButtonGroup>
  );
}
```

## API

`ToneButtonGroup` (alias `ButtonGroup`, also the default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Lay out as a row or a column |
| `attached` | `boolean` | `true` | Use the attached paper host with hairline dividers |
| `size` | `ToneButtonSize` | unset (children default to `md`) | Passed to `ToneButton` children without their own `size`; a child's own `size` wins |
| `disabled` | `boolean` | `false` | Disables every `ToneButton` in the group (a child's own `disabled` / `loading` semantics still apply) |
| `children` | `JSX.Element` | — | Use `ToneButton`s; active-aware dividers rely on `ToneButton` registering through context |
| `class` / `className` | `string` | — | Classes appended to the root View (`class` wins) |
| `style` | `ViewStyle` | — | Merged over the host style (padding, margin, alignSelf, …) |
| `testID` | `string` | — | Root View test ID; dividers derive `${testID}-divider-${index}` (index starts at 1) |
| `accessibilityLabel` | `string \| null` | — | Root View accessibility label; the root carries `role="group"` |

Also exported:

- `ToneButtonGroupContext`: `context<ToneButtonGroupContextValue>` whose
  value carries `attached()`, `orientation()`, `size()`, `disabled()` and
  `register(entry: { active: () => boolean })`. `ToneButton` consumes it;
  custom child components may consume or register active state too.
- `ToneButtonGroupOrientation`.

`ToneButton` additions inside a group:

- Size resolution: own `size` → group `size` → `"md"`.
- Disabled is the OR of group `disabled` and own `disabled`; a disabled
  group renders children at `opacity: 0.45` and refuses presses
  (`ERR_NSH_TEST_DISABLED`); the host itself does not dim.
- Each `ToneButton` registers `active = selected() || variant() === "primary" || variant() === "accent"`;
  a bare `ToneButton` defaults to `primary`, so in an attached group it is
  filled and counts as active (same as Tone — pass `ghost` / `secondary`
  for segmented pickers).

## Look and styling

### Attached host (`attached` default)

`buttonGroupLook` returns `groupStyle` and `dividerStyle(orientation, hidden)`:

- Root: `position: "relative"`, `alignSelf: "flex-start"` (our inline-flex
  approximation), `overflow: "visible"`, `flexDirection` following
  orientation (row for horizontal, column for vertical), `alignItems`
  `center` horizontally / `stretch` vertically.
- Host chrome: `padding: 4`, `borderWidth: 1`, `borderColor: tone-border`
  (light `#e8e8ebff`, dark `#262629ff`), `borderRadius: radii.md` (10),
  `borderCurve: "continuous"`, `backgroundColor: tone-bg-card` (light
  `#ffffffff`, dark `#171719ff`), `boxShadow: shadowXs` (measured light:
  one layer `{ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b0a" }`).
- Measured default (md) group height 42pt = 32pt button + 4pt top/bottom
  padding + 2pt border; a three-button horizontal ghost group is 204pt
  wide. This mirrors Tone's `rounded-[var(--tone-radius-md)] border
  border-[var(--tone-border)] bg-[var(--tone-bg-card)] p-1
  shadow-[var(--tone-shadow-xs)]`.
- `style` is merged last (for example `style={{ padding: 8 }}` yields a
  50pt host).

### Dividers

Inserted only in attached mode, between adjacent children (N children →
N-1 dividers, index starting at 1):

- Horizontal: `width: 1`, `height: 16`, `marginHorizontal: 2`
  (Tone `h-4 w-px mx-0.5`); measured `y` is centred between buttons.
- Vertical: `height: 1`, `alignSelf: "stretch"`, `marginVertical: 2`,
  `marginHorizontal: 8` (Tone `h-px mx-2 my-0.5`); measured width = content
  width (host width − 2 border − 8 padding − 16 margins).
- Color `tone-border-strong` (light `#d4d4d8ff`, dark `#3f3f44ff`);
  `flexShrink: 0`, `pointerEvents: "none"`, `accessibilityElementsHidden`.
- Active hiding: if the previous or current child button is active the
  divider gets `opacity: 0`, otherwise `1`, with a 110ms `opacity`
  transition (Tone `duration-[var(--tone-dur-micro)]`). The 1pt layout
  width stays; only the paint fades.
- Detection uses `ToneButtonGroupContext` registration: inside the provider
  the group first reads `children` so `ToneButton`s execute and register,
  then interleaves dividers with the child nodes. When children are not
  `ToneButton`s (or the registered count does not match the child count,
  e.g. mixed plain Views or conditional children) dividers fall back to
  always visible without erroring. Pressing/selecting updates adjacent
  divider opacity reactively (measured Day→Week→Month: divider-1 / divider-2
  track 0/1 as selection moves).
- Detached mode (`attached={false}`) inserts no divider Views and paints no
  host border/background/shadow; the root is just `flexDirection` +
  `alignItems` (`center` horizontal / `stretch` vertical), `gap: 6`,
  `alignSelf: "flex-start"`, `overflow: "visible"`.

## Variants and sizes when attached

Grouped buttons take `buttonLook`'s attached branch: a 1pt transparent
border, no bevel/own shadow (the host supplies it), and group surfaces for
hover / press / selected:

| variant | Rest | Hover | Selected / pressed | Label color | Weight |
|---|---|---|---|---|---|
| `primary` | solid `tone-primary` | `tone-primary-hover` | selected `tone-primary-active`; pressed `tone-primary-active` + scale 0.98 | `tone-ink-on-primary` | 600 |
| `accent` | solid `tone-accent-solid` | `tone-accent-solid-hover` | selected/pressed `tone-accent-active` (pressed scales 0.98) | `tone-ink-on-accent` | 600 |
| `secondary` / `ghost` | transparent | `tone-bg-hover` (none when selected) | selected `tone-bg-selected`; pressed `tone-bg-active` + scale 0.98 | `tone-ink-secondary` resting, `tone-ink` selected | 500 |
| `destructive` | transparent | `tone-danger-soft` | selected/pressed `tone-danger-soft` (pressed scales 0.98) | `tone-danger-ink` | 500 |
| `link` | transparent, 4pt horizontal padding | none | none | `tone-accent-ink` | 500 |

Measured light: `primary` background `#09090bff`, border `#00000000`;
`secondary` transparent background/border; `Delete` label `#bf2328ff`,
`Cancel` label `#323236ff`; selected ghost `Day` background `#09090b0f`,
label `#09090bff`. Dark: host `#171719ff`, border `#262629ff`, divider
`#3f3f44ff`, primary `#fafafaff`, label `#0a0a0bff`, secondary label
`#d4d4d8ff`, destructive `#ff9592ff`, selected ghost `#ffffff1a`.

### Size ladder (attached)

Attached buttons use "touch control height − 4pt" on every platform,
regardless of pointer/touch (matching Tone's attached size classes):

| size | Height | Horizontal padding | Font | Icon | Radius | Content gap |
|---|---|---|---|---|---|---|
| `xs` / `icon-xs` | 28 (controlHSm 32 − 4) | 10 | 13 | 12 | 6 | 4 |
| `sm` / `icon-sm` | 28 (controlHSm 32 − 4) | 12 | 13 | 14 | 6 | 6 |
| `md` / `icon` | 32 (controlHMd 36 − 4) | 14 | 14 | 15 | 6 | 6 |
| `lg` / `icon-lg` | 38 (controlHLg 42 − 4) | 18 | 15 | 18 | 10 | 8 |

Icon-only sizes are square (`minWidth = height`, no horizontal padding);
link keeps horizontal padding 4. Detached mode keeps the regular
`buttonLook` rules (pointer heights are another 4pt shorter: sm 28, md 32,
lg 38; touch sm 32, md 36, lg 38).

## Differences from Tone

- **No shared-layout animation**: Tone uses `motion`'s `LayoutGroup` /
  `layoutId` so the active pill and hover highlight slide between buttons;
  the NSH version uses static buttons with a `bg-selected` selected fill and
  a 110ms divider opacity transition, keeping the 90ms press scale, with no
  sliding thumb.
- **Active detection**: Tone inspects DOM `aria-pressed`, `aria-selected`,
  `data-active`, `data-pressed` or variant; NSH has `ToneButton` register
  `selected || primary || accent` through context, so non-`ToneButton`
  children do not participate.
- **Glass pill approximation**: Tone's active ghost/secondary uses a frosted
  pill (`tone-glass-pill-active-bg` + backdrop blur); NSH uses a flat
  `tone-bg-selected` translucent fill without backdrop blur.
- **Hover text color**: attached ghost/secondary only change background to
  `tone-bg-hover` on hover; the label does not turn `tone-ink` until
  selected, and there is no cross-button `hoveredId` clearing logic.
- **No DOM data attributes**: `data-orientation` /
  `data-tone-button-group="attached"` are not emitted; orientation is
  expressed by Flex direction, while `role="group"` and
  `accessibilityLabel` are kept.
- **Style merge and alias**: supports the `className` alias and `style`
  overrides on the host; `ToneButtonGroupContext` is exported for custom
  child components.
