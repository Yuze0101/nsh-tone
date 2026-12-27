---
title: Carousel
description: "ToneCarousel — Tone UI's slide gallery on the nsh/base Carousel family + looks/carousel.ts: declarative slides, subtle/surface/plain frames, raised circular arrows (28/32pt), dot pagination with a sliding ink pill, horizontal/vertical, looping, controlled index, onChange/onIndexChange, native swipe/wheel/keyboard, autoPlay paused on hover/focus/drag."
order: 34
group: core
---

# Carousel

`ToneCarousel` wraps `nsh/base` `Carousel`, `CarouselContent`, `CarouselItem`,
`CarouselPrevious`, `CarouselNext`, `CarouselPagination` and
`CarouselPaginationItem`, with the look from `carouselLook` in
`looks/carousel.ts`:

- **Declarative slides**: `slides` lists `{ id?, label?, accessibilityLabel?,
  content, testID? }` in order. Each slide renders as a framed Tone card
  (default `subtle`: `tone-bg-subtle` + 1px `tone-border` + 10pt radius + 16pt
  padding). The screen-reader group name is `<n> of <count>: <label>` (or
  `accessibilityLabel`); pagination items are named by `label` or `Slide <n>`.
- **Native behavior**: swiping, touchpad/wheel scrolling, per-slide snapping,
  looping, arrow keys (Left/Right horizontal, Up/Down vertical), Home/End,
  keyboard navigation while focus is in the carousel, disabled arrows at the
  ends and focus handoff are all owned by the base `Carousel`.
- **Axis and loop**: `orientation="horizontal"` (default) or `"vertical"`;
  `looping` defaults to false — when on, the ends wrap seamlessly and the
  arrows are never disabled. Both are fixed when the carousel is made.
- **Index**: controlled `index` / uncontrolled `defaultIndex` (default 0). A
  swipe, arrow press, pagination press or key fires `onChange({ index })` and
  the Tone-style `onIndexChange(index)` (both called); a controlled parent
  updates `index`.
- **Arrows**: shown by default; `controls={false}` hides them. Circular raised
  buttons: `tone-bg-surface` + 1px `tone-border-strong` + `shadowXs`; hover
  `tone-bg-hover` + `tone-border-hover`; press `tone-bg-active` + scale 0.96;
  focus adds the double `focusRing`; disabled 45%. They are 28pt pointer / 32pt
  touch with 14 / 16pt icons (`chevron-right` horizontal, previous rotated
  180°; `chevron-down` vertical). Reader names default to "Previous slide" /
  "Next slide" (`previousLabel`/`nextLabel` override).
- **Pagination**: shown by default; `pagination={false}` hides it. Each item is
  a 6pt dot in `tone-border-strong` inside a 20pt pointer / 28pt touch hit
  area, with `tone-bg-hover` on hover and `focusRing` on keyboard focus; the
  selected item carries a 12×6pt `tone-ink` pill indicator that slides natively
  between items. The group name defaults to "Choose a slide"
  (`paginationLabel` override) and each item reports `selected`.
- **Auto play**: `autoPlay` defaults to false; `autoPlayInterval` defaults to
  4000ms (minimum 300ms). Each tick advances one slide and wraps past the end
  to 0; hovering, focus or dragging pauses it and leaving restarts the full
  interval; the timer is cleaned up on unmount. Pair with `looping`.
- **Size and style**: `height` sets the viewport height (default 180pt, both
  axes); `slideVariant` chooses `subtle` / `surface` / `plain`; `style` extends
  the root, `slideStyle` merges into every slide frame, `class` appends root
  classes.

## Usage

```tsx
import { signal } from "nsh";
import { ToneCarousel, type ToneCarouselSlide } from "nsh-tone";

const current = signal(0);
const slides: ToneCarouselSlide[] = [
  { id: "design", label: "Design tokens", content: <Text>362 classified tokens</Text> },
  { id: "theme", label: "Theme pipeline", content: <Text>Light and dark canvases</Text> },
  { id: "gallery", label: "Gallery shell", content: <Text>Native NSH components</Text> },
];

<ToneCarousel
  accessibilityLabel="Tone features"
  slides={slides}
  index={current()}
  onChange={({ index }) => current.set(index)}
  looping
  height={180}
/>

<ToneCarousel
  slides={slides}
  orientation="vertical"
  height={150}
  pagination={false}
/>

<ToneCarousel slides={slides} autoPlay autoPlayInterval={4000} looping controls={false} />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `slides` | `ReadonlyArray<ToneCarouselSlide>` | required | Slides in order |
| `index` / `defaultIndex` | `number` | — / `0` | Controlled / initial slide (0-based) |
| `onChange` | `(event: { index: number }) => void` | — | User moved to another slide |
| `onIndexChange` | `(index: number) => void` | — | Tone-style callback; both fire |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Scroll axis and arrow-key axis (fixed at mount) |
| `looping` | `boolean` | `false` | Wrap around the ends (fixed at mount) |
| `height` | `number` | `180` | Viewport height (pt) |
| `slideVariant` | `Live<"subtle" \| "surface" \| "plain">` | `"subtle"` | Slide frame look |
| `controls` | `boolean` | `true` | Show previous/next arrows |
| `pagination` | `boolean` | `true` | Show pagination dots |
| `autoPlay` | `boolean` | `false` | Advance automatically (wraps at the end) |
| `autoPlayInterval` | `number` | `4000` | Auto-play interval in ms (≥300) |
| `accessibilityLabel` | `string \| null` | — | Carousel region reader name |
| `previousLabel` / `nextLabel` | `string` | `"Previous slide"` / `"Next slide"` | Arrow reader names |
| `paginationLabel` | `string` | `"Choose a slide"` | Pagination group reader name |
| `testID` | `string` | — | Root id; `-content`, `-prev`, `-next`, `-dots`, `-slide-<i>`, `-slide-<i>-frame`, `-dot-<id|i>`, `-dot-<id>-frame` (slide frame) |
| `style` / `slideStyle` / `class` | style / class | — | Extra root style / extra slide-frame style / root classes |
| `onDragStart` / `onDragEnd` / `onFocus` / `onBlur` | `() => void` | — | Base carousel events (auto-play pauses on them) |

`ToneCarouselSlide`: `id?` (used in pagination test ids), `label?` (short
name), `accessibilityLabel?` (full slide reader name override), `content:
JSX.Element`, `testID?` (slide test id override).

## States and tokens

| Part | Rule |
|---|---|
| Slide frame `subtle` | `tone-bg-subtle` + 1px `tone-border`, 10pt radius, 16pt padding |
| Slide frame `surface` | `tone-bg-surface` + 1px `tone-border`, 10pt radius, 16pt padding |
| Slide frame `plain` | Transparent, no border or padding, 10pt radius |
| Arrows | 28/32pt circle (radius = side/2), `tone-bg-surface` + 1px `tone-border-strong` + `shadowXs`; hover `tone-bg-hover`/`tone-border-hover`; press `tone-bg-active` + scale 0.96; focus adds `focusRing`; disabled 45% |
| Pagination items | 20pt pointer / 28pt touch hit area; 6pt dot in `tone-border-strong`; hover `tone-bg-hover`; focus `focusRing`; selected item has a centered 12×6pt `tone-ink` pill, radius 3 |
| Carousel focus | Root keyboard focus draws the `focusRing` halo (10pt radius) |

- Measured light tokens: subtle frame `#fafafaff` / border `#e8e8ebff`; surface
  frame `#ffffffff` / border `#e8e8ebff`; arrow `#ffffffff` / border `#d4d4d8ff`;
  disabled arrow 45%; pagination items 28×28 (touch) or 20×20 (pointer),
  radii 14/10.
- Measured dark tokens: subtle frame `#121213ff` / border `#262629ff`; surface
  frame `#171719ff` / border `#262629ff`; arrow `#171719ff` / border `#3f3f44ff`;
  disabled 45%.

## Accessibility and keyboard

- The root is a `region` named by `accessibilityLabel`; each slide is a
  `group` named `<n> of <count>: <label>` by default; arrows and pagination
  items are `button`s reporting `disabled` and `selected` (the current
  pagination item is `selected: true`); the pagination is a named `group`.
- While focus is in the carousel (root, arrows, pagination items or focusable
  slide content), Left/Right (horizontal) or Up/Down (vertical) change slides,
  and Home/End jump to the first/last. A non-looping carousel stops at the
  ends, disables the end arrow and hands focus back to the carousel.
- Swipe on touch screens, touchpad/wheel on desktops; when the content comes
  to rest the new slide is reported through `onChange`.
- `autoPlay` pauses while hovered, focused or dragged so slides never move out
  from under the user.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (the new
  `looks/carousel.ts` only uses tokens and finishes).
- Component tests: `tests/components/carousel.test.tsx` — 3 NSH tests:
  - light touch: region "Featured slides"; child order of four `group:1 of 4:
    Design` … `4 of 4: Tokens`, `button:Previous slide`, `group:Choose a
    slide`, `button:Next slide`; 320×150 viewport with slide and frame filling
    it; subtle frame `#fafafaff` / `#e8e8ebff` / 1px border / radius 10, title x
    = frame + 17 (1px border + 16pt padding); touch arrows 32×32 with
    `prev.x = content.x`, Next right-aligned, `#ffffffff` / `#d4d4d8ff` /
    radius 16 / shadow, prev disabled at 45%; pagination group label, items
    `Design:true` …, 28×28 hit areas; Next advances to page 2 logging
    `basic:1`, dot Theme selected, Prev enabled, slide 1 at content.x; Prev
    returns to 0 with events `basic:1|basic:0` and disables Prev; dot Gallery
    → 2, dot Tokens → 3 with Next disabled at 45% and throwing
    `ERR_NSH_TEST_DISABLED`; swiping back to 2 then forward to 3; looping
    2→0→2 with arrows always enabled; vertical 260×150 viewport with
    slide 1 at content.y + 150 and slide 2 clipped, Next reaches vertical:1
    with slide 1 at content.y; minimal hides arrows and dots, plain frame has
    no background or border, swipe still yields minimal:1; controlled c-ctl
    Next updates parent and logs `ctlIndex:1`, external Go 2 gives `ctl:2` with
    dot c selected and Next disabled, surface frame `#ffffffff`;
  - dark linux: pointer arrows 28×28 radius 14, pagination dots 20×20; subtle
    `#121213ff` / `#262629ff`, surface `#171719ff` / `#262629ff`, arrows
    `#171719ff` / `#3f3f44ff` with shadow, disabled 45%; two Tabs enter the
    carousel and Right → 1, End → 3, Home → 0, Left stays 0 at the first slide;
  - auto play (manual clock, linux): starts at auto:2, 3900ms does nothing,
    4000ms wraps to auto:0 and logs the event, another 4100ms reaches auto:1;
    hovering the carousel content for 9000ms keeps auto:1, moving outside and
    waiting 4100ms reaches auto:2.
- Screenshots: `docs/screenshots/carousel/light.png`, `dark.png` (760×350;
  default slide 2 "Theme pipeline", four dots with the second as an ink pill,
  raised arrows on both sides).
- Demo: `gallery/src/demos/carousel.tsx` (its own Carousel card; four Tone
  feature slides, looping, status line); gallery tests assert region "Tone
  features", initial `Slide 1 / 4 · Design tokens`, Next to
  `Slide 2 / 4 · Theme pipeline`, dot Gallery to
  `Slide 4 / 4 · Gallery shell`, then Next wraps back to
  `Slide 1 / 4 · Design tokens`; gallery screenshot height is 1100×3970
  (headless App tests lay out at 4340 so every card shows).
