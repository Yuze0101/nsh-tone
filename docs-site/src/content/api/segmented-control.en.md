---
title: Segmented Control
description: "ToneSegmentedControl — Tone UI's pill segmented switcher on NSH (bucket B: role=radiogroup + role=radio + shared-element capsule): floating (default; transparent host with a solid-paper active capsule) and track (control-track trough + inputTrough shadow) variants, sm/md/lg sizes (32/36/42pt), icon + string label, hidden bold sizer preventing layout shift, pointer/touch padding, 44pt touch hit slop, 45% disabled states, double-ring focus, equal-width fullWidth, horizontal overflow with native 12pt fading edges, arrow/Home/End wrapping that skips disabled segments and selects plus focuses, Space/Enter selection, English/Chinese group label; every colour comes from tone-* tokens."
order: 75
group: core
---

# Segmented Control

`ToneSegmentedControl` is Tone's pill segmented switcher, built on NSH as a
**`role="radiogroup"` host + `role="radio"` segments + a shared-element active
capsule**. It keeps both of Tone's appearances: `floating` (default) has a
transparent host with 2pt top/bottom row inset and a solid-paper capsule inside
the active segment (`tone-bg-elevated`, 1pt `tone-border` / dark
`tone-border-strong`, `shadowXs`, pill radius); `track` uses a
`tone-control-track` trough (`rgba(9,9,11,0.055)` light,
`rgba(255,255,255,0.08)` dark), `inputTrough` shadow and 4pt inset on all
sides. The three sizes are 32 / 36 / 42pt tall segments with 13 / 14 / 15pt
labels, 14 / 15 / 16pt icons and a 6pt icon-label gap; horizontal padding is
12 / 16 / 20pt with a pointer and tightens to 10 / 12 / 16pt on touch, where
segments shorter than 44pt get top/bottom hit slop. The active label is 600 ink,
inactive labels are 500 `tone-ink-secondary`, hovering an enabled inactive
segment fills `tone-bg-hover` and raises its label to ink; a disabled option
dims to 45% and leaves focus order, while a disabled group dims once at 45% on
the root and reports disabled to assistive tech. Keyboard focus draws Tone's
double ring (2pt background cutout + 4pt accent + 6pt 18%/22% halo).

Segments sit in one row (gap 2 for sm, 4 for md/lg) and read the same `value`
(controlled) or an internal signal (uncontrolled, defaulting to the first
option); `fullWidth` gives each segment `flex: 1` to share the whole row. The
label stacks a hidden `fontWeight: 600` copy in a one-column grid under the
visible text, so switching 500 ↔ 600 never changes the row width or nudges
neighbours. When the selection changes, the active capsule moves from the old
segment to the new one as an NSH shared element (`sharedElement` +
`SEGMENTED_PILL_SPRING`, a 380/39 physical spring); `reduceMotion()` or a
scope's reduced/instant motion mode mounts it in place. When the row overflows,
the host is an `nsh` `Scroll` (`horizontal`, `scrollbar={false}`,
`bounces={false}`, `fadingEdgeLength={12}`) constrained by its parent, fading
12pt natively on whichever side has more content; keyboard moves keep the
target visible through `ViewRef.reveal({ horizontal: "nearest", animated:
false })`.

```tsx
import { signal } from "nsh";
import { ToneSegmentedControl, type ToneSegmentedOption } from "nsh-tone";

const VIEWS: ReadonlyArray<ToneSegmentedOption> = [
  { value: "day", label: "Day", icon: "sun-moon" },
  { value: "week", label: "Week", icon: "calendar" },
  { value: "month", label: "Month", icon: "clock" },
];

function PeriodPicker() {
  const view = signal("week");
  return (
    <ToneSegmentedControl
      options={VIEWS}
      value={view()}
      onChange={(next) => view.set(next)}
    />
  );
}
```

## Types

```ts
export interface ToneSegmentedOption<T extends string = string> {
  value: T;
  label: string;
  icon?: ToneIconName | JSX.Element;
  disabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
}
```

## API — ToneSegmentedControl

`ToneSegmentedControl<T extends string = string>` (aliases `SegmentedControl`,
`SegmentedOption`, `SegmentedControlProps`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | `ReadonlyArray<ToneSegmentedOption<T>>` | — | Segments in order; `label` is a string (also the default reader name), `icon` a bundled Tone icon name or a custom JSX node |
| `value` | `T` | — | Controlled selected value |
| `defaultValue` | `T` | first option | Initial value when uncontrolled |
| `onChange` | `(value: T) => void` | — | Called with the new value when selection changes (Tone's value callback, not an event object) |
| `onValueChange` | `(value: T) => void` | — | Same-signature alias of `onChange` (NSH extension) |
| `size` | `Live<"sm" \| "md" \| "lg" \| undefined>` | `"sm"` | Segment height / type / icon / padding scale (32/36/42pt) |
| `variant` | `Live<"floating" \| "track" \| undefined>` | `"floating"` | Transparent host + paper capsule, or a `tone-control-track` trough |
| `fullWidth` | `Live<boolean \| undefined>` | `false` | Segments share the full width with `flex: 1` (`width: 100%`) |
| `disabled` | `Live<boolean \| undefined>` | `false` | Disables every segment; the root dims to 45% and reports disabled |
| `haptic` | `boolean` | `true` | Accepted for Tone API parity; NSH has no built-in haptic engine, so it has no effect |
| `sound` | `boolean` | `true` | Accepted for Tone API parity; NSH has no built-in Tone sound engine, so it has no effect |
| `ariaLabel` | `string \| null` | — | Group reader-name override (Tone prop) |
| `"aria-label"` | `string \| null` | — | Group reader-name override (Tone HTML spelling, highest precedence) |
| `accessibilityLabel` | `string \| null` | — | Group reader-name override (NSH spelling) |
| `locale` | `Live<string \| undefined>` | `"en"` | Default group reader name: `zh*` → `分段控制`, otherwise `Segmented control` |
| `testID` | `string` | — | Root test ID; segments `${testID}-item-${value}` (overridable with `option.testID`), label `${itemId}-label`, capsule `${testID}-pill` |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra style merged over the host root (margin, width, etc.) |
| `class` / `className` | `string` | — | Classes appended to the host |

`ToneSegmentedOption` fields: `value` stable value; `label` visible string label;
`icon` optional bundled icon name or arbitrary JSX; `disabled` dims the segment to
45% and removes it from focus/selection; `accessibilityLabel` overrides the reader
name (defaults to `label`); `testID` overrides the segment test ID.

## Look exports (`looks/segmented-control.ts`)

- `ToneSegmentedSize = "sm" | "md" | "lg"`, `ToneSegmentedVariant = "floating" | "track"`
- `SegmentedControlLookOptions { size?, variant?, fullWidth?, disabled?, style? }`
- `SegmentedItemState { active, disabled, rootDisabled?, hovered? }`
- `SEGMENTED_PILL_SPRING = { type: "spring", stiffness: 380, damping: 39 }`
- `segmentedControlLook(options)` returns:
  - `rootStyle`: the `Scroll` host (maxWidth 100%, `alignSelf` stretch when
    fullWidth else flex-start, `flexGrow` 1 when fullWidth else 0, pill radius,
    track fill `tone-control-track` + `inputTrough` shadow or transparent,
    disabled 45%, merged `style`).
  - `rowStyle`: horizontal row, centered, gap 2 for sm / 4 for md and lg,
    vertical padding 4 for track / 2 for floating, horizontal padding 4 for
    track, width 100% when fullWidth.
  - `itemStyle(state)`: relative row, centered, gap 6, height 32/36/42,
    horizontal padding 12/16/20 with a pointer or 10/12/16 on touch, pill
    radius, flexShrink/flexGrow (fullWidth: flexBasis 0 + minWidth 0), opacity
    0.45 on an individually disabled option, background/opacity/shadow
    transition (micro 110ms).
  - `itemHoverStyle(state)`: `tone-bg-hover` for an enabled inactive segment.
  - `itemFocusVisibleStyle`: double `focusRing()`.
  - `pillStyle`: absolute fill, zIndex 0, pill radius, 1pt border (`tone-border`
    light / `tone-border-strong` dark), `tone-bg-elevated` fill, `shadowXs`,
    `pointerEvents: "none"`.
  - `pillMotion`: true unless the effective motion is reduced/instant (enables
    the shared-element spring).
  - `contentStyle` (relative, zIndex 1, row, gap 6), `labelStackStyle`
    (one-column grid), `labelSizerStyle()` (600 bold, opacity 0, unselectable),
    `labelStyle(state)` (13/14/15pt, 600 active / 500 inactive, ink when
    active/hovered/enabled, otherwise `tone-ink-secondary`, color transition),
    `iconSize()` (14/15/16), `iconTint(state)`, `iconWrapStyle`, `hitSlop`
    (top/bottom `(44 - height) / 2` on touch).

## Behavior, keyboard and accessibility

- **Selection**: pressing an enabled segment selects it and focuses it;
  pressing the current value again emits nothing. Controlled mode only calls
  `onChange` / `onValueChange`; uncontrolled mode updates its internal signal
  first. A disabled group refuses every selection.
- **Roving tab stop**: only the active segment is a Tab stop (`focusable` true).
  When no enabled active segment exists (for example a controlled value absent
  from the options, or all options disabled), the first enabled segment becomes
  the Tab stop; disabled segments are never focusable or in Tab order.
- **Keyboard**: on a focused segment, `ArrowRight` / `ArrowDown` moves forward,
  `ArrowLeft` / `ArrowUp` backward, and `Home` / `End` jump to the first/last
  enabled segment; movement wraps around the enabled-option list and skips
  disabled options; moving also selects and focuses the target, then
  `reveal({ horizontal: "nearest", animated: false })` scrolls the target into
  view inside an overflowing host. `Space` / `Enter` select the focused segment
  (a no-op when it is already active). A disabled group or a set with no
  enabled options ignores movement keys.
- **Pointer hover**: an enabled inactive segment shows a `tone-bg-hover` fill
  and its label and icon rise to ink; active and disabled segments have no
  hover fill.
- **Accessibility**: the host is `role="radiogroup"` with `accessibilityLabel`
  (default `Segmented control` / `分段控制`) and `accessibilityState.disabled`;
  every option is `role="radio"` with `accessibilityState.checked` and
  `disabled`, and `accessibilityLabel` (`option.accessibilityLabel ?? label`).
  The hidden bold sizer `Text` is marked `accessible={false}` and
  `accessibilityElementsHidden`, so assistive tech never sees it.
- **Overflow**: the host scrolls horizontally with `fadingEdgeLength={12}`
  (native fade on edges that still have content) and `bounces={false}`;
  `fullWidth` splits the available width equally.

## Measurements (900pt desktop, linux platform, light)

- Default `sg-default` (floating sm, three icon options): root height 36 (32 +
  2 top/bottom); the active capsule matches the active segment x/y/width/height;
  capsule fill `#ffffffff`, border `#e8e8ebff`, radius 9999, `shadowXs`
  `0 1px 2px #09090b0a`; active label 600 `#09090bff`, inactive 500
  `#323236ff`, 13pt.
- Sizes: sm root 36 / segment 32 / text 13; md root 40 / segment 36 / text 14;
  lg root 46 / segment 42 / text 15; segment width grows with label and padding
  (lg Month > sm Day).
- `sg-track` (track md): root height 44, fill `#09090b0e`, `boxShadow` is
  inputTrough, radius 9999; the first segment sits at (4, 4) inside the root and
  is 36 tall; neighbours are 4pt apart.
- `sg-full` (floating sm fullWidth 300): root width 300; three segments are
  equal within 1.5pt with no horizontal inset; the first starts at the root's
  left edge and the last ends at its right edge.
- `sg-disabled`: root opacity 0.45, accessibility disabled true, segments
  disabled true, press throws `ERR_NSH_TEST_DISABLED`. An all-disabled-options
  group keeps root opacity 1, marks the active option `checked=true`, and dims
  each option to 0.45.
- `sg-zh`: group reader name `分段控制`; option labels `日` / `周` / `月`.
- Dark: root fill `#0a0a0bff`; floating host stays transparent; capsule fill
  `#222225ff`, border `#3f3f44ff`; active label `#fafafaff`, inactive
  `#d4d4d8ff`; track fill `#ffffff14`; hover fill `#ffffff11`, hover label
  `#fafafaff`.
- Keyboard focus (light): newly focused segment `boxShadow` has 3 layers —
  `spread 2 #ffffffff`, `spread 4 #09090bff`, `spread 6 #09090b2e`.
- Overflow: with a 180pt parent the root stays 180 wide (the 460pt content row
  never widens it); the wheel scrolls sideways; `End` selects Billing and
  reveals it unclipped; `Home` returns to Overview flush with the root's left
  edge.

## Differences from Tone

- **Pointer-dragged capsule not replicated**: Tone's `useToneLiquidPill`
  lets a press drag the liquid capsule, magnifies labels near it and suppresses
  clicks after a drag; NSH moves the shared-element capsule inside the active
  segment with a physical spring on selection changes, with no press-drag or
  proximity lens, and expresses pointer hover with `tone-bg-hover` plus an ink
  label. Shared-element motion mounts in place under reduced/instant motion.
- **String labels only**: Tone's `label: React.ReactNode` narrows to `string`
  (so the 600 bold sizer and default reader name stay consistent); `icon` still
  accepts a bundled icon name or any JSX node.
- **Overflow fade implementation**: Tone uses a CSS `mask-image` 12px gradient;
  the NSH version uses `Scroll`'s native `fadingEdgeLength={12}`, fading only
  the side that still has content. Keyboard scrolling uses
  `reveal(nearest, animated: false)` and selects the target segment.
- **haptic / sound are no-ops**: the props remain for Tone API parity; NSH Tone
  ships no built-in haptic or sound engine.
- **RTL and arrow keys**: DOM `direction` is not read; `ArrowRight`/`ArrowDown`
  always move forward and `ArrowLeft`/`ArrowUp` backward (NSH exposes no
  computed direction).
