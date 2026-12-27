---
title: Aspect Ratio
description: "ToneAspectRatio — Tone UI's aspect-ratio frame on NSH View native aspectRatio + looks/aspect-ratio.ts aspectRatioLook: full-width shrinkable (minWidth 0) relative clipping frame, ratio defaulting to 16/9 (invalid values safely fall back to 16/9), rounded ladder (none/sm/md/lg/xl from theme radii), overflow-hidden clipping and absolute child anchoring, style merged last (overriding ratio/border/background/padding), aspectRatioFitStyle media helper, reactive ToneThemeScope radius axis."
order: 59
group: core
---

# Aspect Ratio

`ToneAspectRatio` is Tone's responsive fixed-ratio media/surface frame: it
sizes a box from `ratio` (width ÷ height). Tone uses CSS `aspect-ratio` on
the web; NSH's native layout already supports `aspectRatio`, so this
component renders a `View` using `aspectRatioLook` from
`looks/aspect-ratio.ts`: full width (`width: 100%`), shrinkable
(`minWidth: 0`), relatively positioned (`position: relative`) and clipping
overflow (`overflow: hidden`), with `rounded` mapped to the theme radius
ladder. `style` merges last so callers can add borders, backgrounds,
padding or even override the ratio. No colour literals are involved (any
colour comes from the caller's `style` using `tone-*` tokens); radii read
`ToneMetrics.radii` and follow `ToneThemeScope`'s radius axis and
`ToneThemeController` live.

```tsx
import { Text, View } from "nsh";
import { ToneAspectRatio } from "nsh-tone";

<ToneAspectRatio
  ratio={16 / 9}
  rounded="lg"
  style={{ borderWidth: 1, borderColor: String(token("tone-border")) }}
>
  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
    <Text>16 : 9</Text>
  </View>
</ToneAspectRatio>
```

## API

`ToneAspectRatio` (alias `AspectRatio`; `AspectRatioProps` aliases
`ToneAspectRatioProps`; also the default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `ratio` | `Live<number \| undefined>` | `16 / 9` | Width ÷ height (e.g. `16 / 9`, `4 / 3`, `1`, `21 / 9`); only finite values > 0 apply, otherwise falls back to `16 / 9`. Pass a reactive getter (e.g. `ratio={ratio()}`) to change it live |
| `rounded` | `Live<"none" \| "sm" \| "md" \| "lg" \| "xl" \| undefined>` | `"none"` | Radius ladder mapped to theme `radii`: sm 6, md 10, lg 16, xl 22 (default theme); `none` sets no radius |
| `fit` | `Live<"cover" \| "contain" \| undefined>` | — | Kept for Tone API parity; NSH has no CSS descendant selectors, so it does not restyle children. Pass `aspectRatioFitStyle(fit)` in the direct `Image`/`Video` child's `style` (see below) |
| `children` | `JSX.Element` | — | Frame content; normal flow children can fill with `flex: 1`; absolutely positioned children use the frame as containing block and are clipped |
| `class` / `className` | `string` | — | Classes appended to the root View (`class` wins) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged last over the look: borders/background/margin/width, and can override `aspectRatio`, `borderRadius`, `padding` |
| `testID` | `string` | — | Root View test ID |
| `accessibilityLabel` | `string \| null` | — | Root View accessibility label |

Look / helper exports (`looks/aspect-ratio.ts`, also exported from the root
entry):

- `aspectRatioLook({ ratio?, rounded?, style? })` → `{ rootStyle }`:
  `position: "relative"`, `width: "100%"`, `minWidth: 0`,
  `overflow: "hidden"`, `aspectRatio: safeAspectRatio(ratio)`, a
  `borderRadius` from `rounded`, then `style` spread last.
- `safeAspectRatio(ratio)` and `DEFAULT_ASPECT_RATIO` (`16 / 9`):
  non-number / `NaN` / `Infinity` / `<= 0` fall back to 16/9.
- `aspectRatioFitStyle(fit)`: returns an `ImageStyle`:
  `{ width: "100%", height: "100%", objectFit: fit === "contain" ? "contain" : "cover" }`
  (import from the root `nsh-tone`).
- Types `ToneAspectRatioRounded`, `ToneAspectRatioFit`, `AspectRatioLookOptions`.

### `fit` and media children

Tone's `fit` applies `h-full w-full object-cover` (or `object-contain`)
through `[&>img]` / `[&>video]` selectors on direct image/video children.
NSH children are opaque native view objects whose props the parent cannot
read or rewrite, so there are no descendant selectors; the equivalent is
passing `aspectRatioFitStyle(fit)` in the direct media child's `style`:

```tsx
import { Image } from "nsh";
import { ToneAspectRatio, aspectRatioFitStyle } from "nsh-tone";

<ToneAspectRatio ratio={4 / 3} rounded="md" fit="contain">
  <Image src={cover} style={aspectRatioFitStyle("contain")} />
</ToneAspectRatio>
```

The `fit` prop itself is retained for Tone API shape parity and future
forwarding and does not alter child styles on its own; the fill is done by
`aspectRatioFitStyle`'s `width/height/objectFit` (`cover` fills and crops,
`contain` fits completely with letterboxing).

## Behaviour and measurements

- **Size math**: with a 320-wide parent, default (no ratio) → 320×180
  (16/9); `ratio={4/3}` → 320×240; `ratio={1}` → 320×320;
  `ratio={21/9}` → 320×137 (NSH layout rounds to integers); invalid `0`,
  `-2`, `NaN` all fall back to 320×180. `minWidth: 0` holds: a 400×400
  view inside the 320-wide frame does not widen it (frame stays 320×180;
  child `clipped: true`).
- **Relative positioning and clipping**: an absolutely positioned 40×30
  child at `left: 12, top: 8` lands at frame origin + (12, 8) (+ (13, 9)
  with a 1pt border); the overflowing 400×400 child is clipped by
  `overflow: hidden`.
- **Radius ladder**: in the default theme `rounded="sm"` → `[6,6,6,6]`,
  `md` → `[10,10,10,10]`, `lg` → `[16,16,16,16]`, `xl` →
  `[22,22,22,22]`; `rounded="none"` leaves `cornerRadii` unset. Radius
  reads the active `ToneMetrics.radii`, so `ToneThemeScope` radius-axis
  changes update it live.
- **`style` overrides**: `ratio={1}` + `style={{ aspectRatio: 2, borderRadius: 4, padding: 6 }}`
  in a 320-wide parent yields 320×160, corners `[4,4,4,4]`, and padding 6
  makes the `flex: 1` child 308×148; `style={{ aspectRatio: 4 }}`
  overrides `ratio={2}` → 80 high. Outer border/background/width (e.g.
  `width: 420` centred) also come from `style`.
- **Live updates**: when `ratio={ratio()}` and `rounded={rounded()}` getters
  change (press a button to switch to 1, xl, then back to 16/9, none), the
  frame size and `cornerRadii` update immediately (measured height
  180→320→180). `accessibilityLabel` is forwarded to the root View's
  accessibility label.

## Differences from Tone

- **Mechanism**: Tone compiles CSS `aspect-ratio: "<ratio>"`; NSH hands
  the number to the native layout `aspectRatio`, which rounds to integer
  pixels (e.g. 320 ÷ 21/9 → 137; a 420-wide 16/9 with a 1pt border → 237).
- **`fit` forwarding**: no DOM descendant selectors, so the parent cannot
  add `object-cover`/`object-contain` and full width/height to direct
  `img`/`video` children; `fit` stays for API shape only, and
  `aspectRatioFitStyle(fit)` is applied to NSH `Image`/`Video` child
  `style`.
- **No DOM wrapper**: no `<div data-slot="aspect-ratio">` and no full
  `HTMLAttributes` passthrough (only `class`/`className`/`style`/`testID`/
  `accessibilityLabel`); no `ref` forwarding (NSH function components have
  no React ref).
- **Radius and theme**: corners use `ToneMetrics.radii` directly
  (following `ToneThemeScope` / the radius axis), matching Tone's
  `--tone-radius-*` variables; `style.borderRadius` can override, and
  `rounded` uses circular corners rather than a superellipse curve.
