---
title: Brand Mark
description: "ToneMark + ToneSealDot — Tone UI's Brand House emblem (Monolith T / 分体丁字) on NSH Canvas paths (Path2D + roundRect fills) and looks/mark.ts markLook / sealDotLook: surface (ink T + accent cap) and mono (inverted squircle container) variants, default 28pt with live size/style, decorative or image-role title; ToneSealDot with seven semantic status tones (danger aliasing destructive), sm 6 / md 8 / lg 10 (or numeric), ping pulse dropped under reduced motion, 2pt surface cutout ring box-shadow, and status-role standalone labels."
order: 62
group: core
---

# Brand Mark

`ToneMark` is Tone's Brand House emblem — the "Monolith T / 分体丁字":
an architectural Swiss T with a centred stem and a detached right accent
cap — and `ToneSealDot` is the matching semantic status/accent indicator dot
(neutral, accent, info, success, warning, destructive/danger, ai). Tone
ships them as SVG elements with Tailwind sizing and CSS `animate-ping`;
the NSH version lives in `ui/mark.tsx` + `looks/mark.ts`: `ToneMark` draws
the same two pieces of geometry onto an NSH `Canvas` with `Path2D` and
`roundRect` fills in `surface` (paper ink T + accent cap) and `mono`
(inverted squircle shell + `ink-on-primary` T and cap) variants;
`ToneSealDot` is a plain `View` pair (dot + optional absolute ping ring)
coloured from `tone-*` tokens. Both follow `setColorScheme` /
`ToneThemeScope` live and use no colour literals.

```tsx
import { View } from "nsh";
import { ToneMark, ToneSealDot } from "nsh-tone";

function BrandBar() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <ToneMark variant="surface" size={28} />
      <ToneMark variant="mono" size={36} title="Tone" />
      <ToneSealDot tone="success" size="md" pulse label="System healthy" />
      <ToneSealDot tone="destructive" size="lg" ring />
    </View>
  );
}
```

## API — ToneMark

`ToneMark` (aliases `Mark`, `MarkProps`; also the default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `Live<"surface" \| "mono" \| undefined>` | `"surface"` | `surface` draws the ink T body plus a detached accent cap directly on paper; `mono` draws an inverted squircle container (`tone-primary`) with the T body and cap in `tone-ink-on-primary` |
| `size` | `Live<number \| undefined>` | `28` | Square edge length in points (Tone's default `h-7 w-7`); non-positive / non-finite values fall back to 28 |
| `title` | `string \| null` | — | Optional accessible label when the mark stands alone without adjacent brand text; exposes `role="image"` and that label. Without it the mark is decorative (no role, empty name) |
| `accessibilityLabel` | `string \| null` | — | Alias for `title` |
| `class` / `className` | `string` | — | Classes on the root Canvas (`className` wins in `mark.tsx`; Tone's `className` maps here) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged last on the root Canvas: may override width/height (the drawing scales to the actual canvas size, centred in the shorter side) |
| `testID` | `string` | — | Root Canvas test ID |

## API — ToneSealDot

`ToneSealDot`:

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `Live<ToneSealDotTone \| undefined>` | `"accent"` | Semantic status tone: `neutral`, `accent`, `info`, `success`, `warning`, `destructive`, `danger` (alias of `destructive`) or `ai` |
| `size` | `Live<ToneSealDotSize \| number \| undefined>` | `"sm"` | `sm` 6, `md` 8, `lg` 10, or a positive number of points (radius = diameter ÷ 2) |
| `pulse` | `Live<boolean \| undefined>` | `false` | Subtle live-status ping ring behind the dot: an 8pt-class absolute copy at 55% opacity with `animate-ping`; dropped (display none) under `reduceMotion()` |
| `ring` | `Live<boolean \| undefined>` | `false` | Surface cutout ring for overlaying cleanly on avatars/thumbnails: a `2pt` spread `box-shadow` in `tone-bg-surface` (`#ffffff` light, `#171719` dark) |
| `label` | `string \| null` | — | Accessible status label when standalone: exposes `role="status"` and that label; without it the dot is decorative (no role, empty name) |
| `accessibilityLabel` | `string \| null` | — | Alias for `label` |
| `class` / `className` | `string` | — | Classes on the root View |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged last on the root View (positioning/alignment); the dot keeps its diameter |
| `testID` | `string` | — | Root View test ID; parts are `${testID}-pulse` and `${testID}-dot` |

Look / helper exports (`looks/mark.ts`, also exported from the root entry):

- `MARK_DEFAULT_SIZE` (`28`), `MARK_VIEWBOX` (`32`),
  `MARK_T_BODY_PATH` (Tone's T body path in the 32-unit viewBox) and
  `MARK_SQUIRCLE_PATH` (Tone's 30 × 30 squircle path).
- `SEAL_DOT_SIZE_PX` (`{ sm: 6, md: 8, lg: 10 }`),
  `SEAL_DOT_TONE_TOKEN` (`neutral → tone-ink-muted`, `accent → tone-accent`,
  `info → tone-info`, `success → tone-success`, `warning → tone-warning`,
  `destructive → tone-danger`, `ai → tone-ai`), `SEAL_RING_WIDTH` (`2`).
- `resolveMarkSize(size)`, `resolveSealDotSize(size)`,
  `resolveSealDotTone(tone)` (maps `danger → destructive`, unknown → `neutral`).
- `markLook({ variant?, size?, style? })` → `{ variant, size, rootStyle,
  surfaceInk, surfaceAccent, monoShell, monoInk, monoAccent }`; `rootStyle`
  is `{ width, height, flexShrink: 0, ...style }`; fills are
  `toneColor("tone-ink")`, `toneColor("tone-accent")`,
  `toneColor("tone-primary")`, and `toneColor("tone-ink-on-primary")`
  (both mono fills).
- `sealDotLook({ tone?, size?, pulse?, ring?, style? })` → `{ diameter,
  tint, pulseEnabled, rootStyle, dotStyle, pulseStyle }`; `pulseStyle` is
  an absolute full-size circle at 55% opacity; `dotStyle` adds
  `boxShadow: "0 0 0 2px <tone-bg-surface>"` when `ring` is true.
- Types `ToneMarkVariant`, `ToneSealDotTone`, `ToneSealDotSize`,
  `MarkLookOptions`, `SealDotLookOptions`.

### Geometry and drawing

`ToneMark` sizes its `Canvas` to `size × size` and maps the 32-unit viewBox
onto it (`scale(side / 32)`), centring if `style` overrides width/height:

- **surface**: fill `MARK_T_BODY_PATH` with `tone-ink`, then fill
  `roundRect(21.5, 6, 6.5, 6, 1.5)` with `tone-accent`.
- **mono**: translate `(1, 1)` and fill `MARK_SQUIRCLE_PATH` with
  `tone-primary`; restore, then translate `(3.84, 3.84)`, scale `0.76` and
  fill the T body and accent rounded rect with `tone-ink-on-primary`
  (both pieces share the inverted ink).

In the default themes the look wires resolve to `#09090bff` for surface
ink and accent, `#09090bff` for the mono shell and `#ffffffff` for the mono
fills in light; `#fafafaff` for surface ink, accent and mono shell and
`#0a0a0bff` for the mono fills in dark.

## Behaviour and measurements

- **Mark sizes and a11y**: default marks measure 28×28, `size={40}` → 40×40,
  mono 28×28 / 48×48; `style={{ width: 52, height: 52 }}` overrides the
  `size={24}` box to 52×52. An untitled mark has no role and an empty
  accessible name; `title="Tone brand"` exposes `role="image"` with label
  `Tone brand`, and `variant="mono" title="Tone mono"` likewise.
- **Live updates**: `variant={variant()} size={size()}` re-renders the mark;
  pressing the demo toggles (surface → mono, 28 → 44) updates the layout to
  44×44 and the state line (`mono 44`, then `surface 44`).
- **Seal dot tones (light → dark)**: neutral `#505056ff` → `#b4b4baff`,
  accent `#09090bff` → `#fafafaff`, info `#2563a8ff` → `#1273c4ff`,
  success `#1a7e64ff` → `#237f66ff`, warning `#b87700ff` → `#ffc53dff`,
  destructive/danger `#ce2d32ff` → `#cb3c41ff`, ai `#5b5bd6ff` → `#6262d5ff`.
- **Sizes and corners**: sm 6×6 (radius 3), md 8×8 (4), lg 10×10 (5); a
  numeric `size={14}` gives 14×14 with radius 7.
- **Pulse**: with `pulse` and motion enabled the pulse View overlaps the
  dot at the same origin (`8×8` for md), background in the tone colour
  (`#1a7e64ff` for success) and 55% opacity, animated with `animate-ping`.
  Under `reducedMotion: true` the pulse View is display `none` (no layout,
  no style); the dot itself is unchanged.
- **Ring**: `ring` on a destructive lg dot adds one 2pt spread, non-inset
  box-shadow in `tone-bg-surface` — `#ffffffff` in light and `#171719ff`
  in dark — while the dot stays 10×10 at `#ce2d32ff` / `#cb3c41ff`.
- **Standalone labels**: `label="Degraded"` and
  `accessibilityLabel="Syncing"` expose `role="status"` with that name;
  unlabelled dots expose no role and an empty name.

## Differences from Tone

- **Rendering**: Tone emits SVG `<path>` / `<rect>` with `viewBox="0 0 32 32"`;
  NSH draws on a `Canvas` using `Path2D` for the T body and squircle and
  `roundRect` for the accent cap. There is no SVG DOM, `data-slot` or
  `data-variant` attribute, and no SVG ref forwarding.
- **Sizing**: Tone takes Tailwind classes (`h-7 w-7` default); the NSH
  component takes an explicit `size` number (default 28) and still merges
  `style` last so callers can override width/height.
- **Accessibility**: `title` maps to `role="image"` + `accessibilityLabel`
  (there is no SVG `<title>` node); unlabelled marks and dots are marked
  `accessible={false}` instead of `aria-hidden`, and `ToneSealDot`'s
  `label` maps to `role="status"` + label.
- **Mono variant transforms**: the squircle translate `(1, 1)` and glyph
  translate `(3.84, 3.84) scale(0.76)` are applied with Canvas transforms
  rather than an SVG `transform` attribute on a `<g>`.
- **Pulse**: `animate-ping` runs on a native View class with a 55% opacity
  absolute pair; the `motion-reduce:` Tailwind variant is replaced by a
  `reduceMotion()` check that sets display `none`, and pausing/resuming
  follows NSH's native animation host.
- **Ring**: the cutout `ring-2` utility is a 2pt spread `box-shadow` in
  `tone-bg-surface` computed from `SEAL_RING_WIDTH`, so the ring is
  visual-only and does not change the dot's layout box.
- **Extra API**: numeric dot sizes, `accessibilityLabel` aliases,
  `class` / `className`, `style` and `testID` parts are NSH additions;
  `danger` remains an alias of `destructive` for Tone parity, and unknown
  tones fall back to `neutral`.
