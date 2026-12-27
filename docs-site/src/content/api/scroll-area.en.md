---
title: Scroll Area
description: "ToneScrollArea — Tone UI's scroll container on nsh Scroll + nsh/base Scrollbar + looks/scroll.ts: plain/outline/raised/subtle surfaces, rounded clipping, content padding, Tone overlay scrollbar (tone-rail track + 6pt muted pill thumb), vertical/horizontal scrolling, scrolling/hover/always modes with fades, native wheel/drag/snap passthrough."
order: 32
group: core
---

# Scroll Area

`ToneScrollArea` wraps `nsh` `Scroll` and `nsh/base` `Scrollbar`, with the look
from `scrollAreaLook` in `looks/scroll.ts`:

- **Native scrolling**: scrolling, flings, bounces, snapping, pinch zoom and
  scroll events stay on `nsh` `Scroll`; the indicator is replaced by a Tone
  overlay `Scrollbar` — a 12pt `tone-rail` pill track inset 4pt with a 6pt
  radius, holding a 6pt rounded thumb in `tone-ink-muted` at 55% alpha that
  sizes to the content share, drags, and jumps on track presses.
- **Surfaces**: `plain` (default) transparent without border; `outline` paper
  `tone-bg-surface` + 1px `tone-border`, 10pt radius; `raised` adds
  `shadowXs`; `subtle` is recessed `tone-bg-subtle` + 1px `tone-border`, 10pt
  radius. Non-plain surfaces clip with `overflow: hidden`.
- **Padding**: `padding` applies to the content view that scrolls with the
  content (default 0), not to the viewport.
- **Axis**: vertical by default; `horizontal` scrolls sideways with the track
  along the bottom edge (12pt tall, inset 4pt left/right).
- **Modes**: `mode="scrolling"` (default; shows while scrolling and fades after
  `idle`), `"hover"` (on bar hover or while scrolling) or `"always"`.
  `motion` defaults to `TONE_SCROLLBAR_MOTION = { enter: 160, exit: 220, idle:
  1200 }`, and `reduceMotion()` zeroes enter/exit for instant show/hide.
  `minThumbLength` defaults to 36pt.
- **Passthrough**: `fadingEdgeLength`, `bounces`, `smoothWheel`,
  `pagingEnabled`, `snapToInterval`, `snapToOffsets`, `contentInset`,
  `contentOffset` and `onScroll`, `onScrollEnd`, `onScrollDragStart`,
  `onScrollDragEnd`, `onMomentumStart`, `onMomentumEnd` go straight to `nsh`
  `Scroll`.
- **Bar toggle and label**: `scrollbar={false}` hides Tone's bar (the platform
  indicator stays off for a consistent cross-platform look);
  `accessibilityLabel` names the bar for screen readers (e.g. "Inbox").

> The container must be bounded: pass `{ height: 180 }`, `{ width, height }`,
> or `{ flex: 1 }` in a flex parent through `style`; without a bounded height
> the viewport collapses to 0.

## Usage

```tsx
import { signal, Text, View } from "nsh";
import { ToneScrollArea } from "nsh-tone";

const offset = signal(0);

<ToneScrollArea
  accessibilityLabel="Inbox"
  variant="outline"
  padding={8}
  mode="always"
  style={{ width: 220, height: 180 }}
  onScroll={(e) => offset.set(Math.round(e.offset.y))}
>
  {messages.map((m) => (
    <View style={{ paddingVertical: 6 }}>
      <Text>{m.from}</Text>
      <Text>{m.text}</Text>
    </View>
  ))}
</ToneScrollArea>

<ToneScrollArea accessibilityLabel="Build log" variant="subtle" scrollbar={false} style={{ height: 120 }}>
  <Text>{log}</Text>
</ToneScrollArea>

<ToneScrollArea accessibilityLabel="Recent files" horizontal variant="raised" padding={8} style={{ height: 96 }}>
  <View style={{ flexDirection: "row", gap: 8 }}>{cards}</View>
</ToneScrollArea>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `JSX.Element` | — | Scrollable content |
| `variant` | `Live<"plain" \| "outline" \| "raised" \| "subtle">` | `"plain"` | Container surface |
| `padding` | `Live<number>` | `0` | Content padding (scrolls with content) |
| `horizontal` | `boolean` | `false` | Horizontal scroll (track along the bottom) |
| `scrollbar` | `boolean` | `true` | Render Tone's overlay scrollbar |
| `mode` | `"scrolling" \| "hover" \| "always"` | `"scrolling"` | When the bar shows |
| `motion` | `ScrollbarMotion` | `TONE_SCROLLBAR_MOTION` | Show/hide timing (instant under reduceMotion) |
| `minThumbLength` | `number` | `36` | Shortest thumb length (pt) |
| `fadingEdgeLength` | `number \| { start?, end? }` | — | Content fade at edges |
| `bounces` | `boolean` | `true` (base) | Overscroll bounce |
| `smoothWheel` | `boolean` | `false` (base) | Desktop smooth wheel |
| `pagingEnabled` | `boolean` | `false` | Page snapping |
| `snapToInterval` / `snapToOffsets` | `number` / `number[]` | — | Snap step / offsets |
| `contentInset` / `contentOffset` | `Partial<Edges>` / `Partial<{x,y}>` | — | Content inset / start offset |
| `accessibilityLabel` | `string \| null` | — | Reader name for the scrollbar |
| `testID` | `string` | — | Root id; viewport `${testID}-viewport`, bar `${testID}-bar` |
| `style` / `class` | style / class | — | Extra root style / classes (size, flex) |
| `onScroll` / `onScrollEnd` / `onScrollDragStart` / `onScrollDragEnd` / `onMomentumStart` / `onMomentumEnd` | callbacks | — | Passed to `nsh` `Scroll` |

## States and tokens

| Part | Rule |
|---|---|
| `plain` | Transparent, no border or shadow, positioning context only |
| `outline` | `tone-bg-surface` + 1px `tone-border`, `radii.md` 10pt radius |
| `raised` | outline + `shadowXs` |
| `subtle` | `tone-bg-subtle` + 1px `tone-border`, 10pt radius |
| Bar track | Absolute; vertical 12pt wide inset 4pt top/bottom/right; horizontal 12pt tall inset 4pt left/right/bottom; padding 3, radius 6, `tone-rail` |
| Bar thumb | 6pt pill (width 6 vertical / height 6 horizontal), radius 3, `tone-ink-muted` at 55% alpha |

- Light tokens: surface `#ffffffff`, border `#e8e8ebff`, subtle `#fafafaff`,
  `tone-rail` `#09090b11` (rgba 0.065 quantized).
- Dark tokens: surface `#171719ff`, border `#262629ff`, subtle `#121213ff`,
  `tone-rail` `#ffffff14` (rgba 0.08 quantized).
- Measured layout: 220×180 plain root and viewport match; 8pt padding puts the
  first row at root + 8 x/y, 204 wide; outline 200×160 with 1px border and 12pt
  padding puts the first row at root + 13, 174 wide, the vertical bar at
  right − 1 − 4 and y = root + 1 + 4, 150 tall; horizontal 360×110 outline
  track is 350 wide, 12 tall, inset 1 + 4 at the bottom.

## Accessibility and interaction

- Native `Scroll` keeps scroll semantics and keyboard/touch scrolling;
  `Scrollbar` is named by `accessibilityLabel` (e.g. "Inbox"), with dragging
  and track presses implemented by `nsh/base`.
- Desktops support the mouse wheel (testable with `app.wheel`); touch screens
  drag and fling; scroll events carry `{ offset, contentSize, size, zoomScale }`.
- Content participates in the accessibility tree; `scrollbar={false}` hides
  only the bar without affecting readability or scrolling.
- With `reduceMotion()`, the default `motion` enter/exit durations are 0, so
  the bar shows and hides instantly.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (the new
  `looks/scroll.ts` only uses tokens).
- Component tests: `tests/components/scroll-area.test.tsx` — 2 NSH tests:
  - light/touch: plain root 220×180 transparent with no border/shadow, same
    viewport, 8pt padding puts row 0 at root + 8 with width 204 and 28pt row
    pitch; overlay bar 12 wide, 172 tall, 4pt inset right and top, background
    `#09090b11`, radius 6, reader label "Rows"; outline background `#ffffffff`,
    border `#e8e8ebff`, radius 10, no shadow, 12pt padding puts row 0 at
    root + 13, width 174, bar inset border + 4; raised has `shadowXs`; subtle
    `#fafafaff` and no `-bar` when `scrollbar={false}`; wheel y=120 gives
    `y:120`, logs `scroll:120`, moves row 0 up 120 with `clipped: true`;
    horizontal track 12 tall, 350 wide, bottom inset, wheel x=150 gives
    `x:150`, logs `x:150`, moves column 0 left 150 with unchanged y;
  - dark/live: outline/raised `#171719ff`, border `#262629ff`, subtle
    `#121213ff`, bar `#ffffff14`; wheel y=90 works and hovering the bar is
    accepted; switching to light gives outline `#ffffffff`, subtle `#fafafaff`,
    bar `#09090b11`, raised border `#e8e8ebff`; switching back restores dark,
    proving reactive theming.
- Screenshots: `docs/screenshots/scroll-area/light.png`, `dark.png` (760×260;
  outline inbox, subtle build log, raised horizontal cards, all
  `mode="always"` so tracks and thumbs show).
- Demo: `gallery/src/demos/scroll-area.tsx` (Buttons card; outline inbox +
  subtle build log + outline horizontal recent files + offset status line);
  gallery tests assert `demo-scroll-inbox-bar` label "Inbox", initial
  `Inbox 0 · Recent 0`, and updated status after wheel y=96 and x=120; gallery
  height is now 1100×3860.
