---
title: Lightbox
description: "ToneLightbox — Tone UI's fullscreen always-dark image viewer on NSH (bucket B: base Dialog + Image): dark 92% scrim, glass header with counter/title/caption and close button, centered stage with circular prev/next controls, computed image fit (90% width / 72% height) with 16pt corners and large shadow, loading ring and error alert fallback, floating glass control capsule (prev/next, zoom out, reset 1:1/%, zoom in, rotate 90°, download), thumbnail tab rail, 0.5–4× zoom, wheel/pinch/drag gestures, keyboard shortcuts, Chinese/English copy; all colours from dark-scheme Tone tokens regardless of the app scheme."
order: 74
group: core
---

# Lightbox

`ToneLightbox` is Tone's fullscreen image viewer, built on NSH as a **base
`Dialog` modal + `Image` composition**. It is intentionally always dark like
Tone's `data-tone-mode="dark"` portal: the full-window root fills with the dark
`tone-bg` at 92% (`#0a0a0beb`) and every colour reads the dark token set through
`toneDarkColor`/`toneFinishes("dark")`/`toneGlassStyle("floating", { polarity:
"dark" })`, so switching the app between light and dark never changes the
lightbox palette. The header (58pt on a 900pt desktop window) holds a glass
counter pill `index / count` (only with multiple items), a 14pt/500 title and
13pt muted caption column, and a 36pt circular glass close button. The stage
takes the remaining height with 40pt circular glass prev/next buttons pinned at
the side centers (20pt desktop / 12pt touch insets). The image is fitted into
at most 90% of the window width and 72% of its height, never upscaled past its
natural size, with 16pt rounded corners and `shadowLg`; while loading it is
hidden behind a 24pt spinning ring, and a failure swaps in a `role="alert"`
card (`tone-bg-surface`, `tone-border-strong`, 16pt corners, centered `circle-x`
and 14pt/500 ink text).

The bottom footer holds the floating paper control capsule (`role="toolbar"`,
pill radius, 6pt padding, dark `popover` paper, 1pt `tone-border-strong` and
the dark `shadowPopover`) with prev/next (only when multiple), zoom out, a 52pt reset button
showing `1:1` or the zoom percentage, zoom in, rotate 90°, and download (when
allowed), followed by a horizontal thumbnail tab rail (44pt rounded tiles,
active ink border at 100% and 1.05 scale, inactive hairline border at 55%).
Zoom is bounded to 0.5–4× in 0.25 steps; rotation increments 90°; reset returns
to 1×, 0° and zero pan. Wheel and touchpad pinch zoom, a double click toggles
2× and back, dragging pans a zoomed image within bounds, and at 1× a horizontal
drag swipes to the next/previous slide while a downward drag closes. Keyboard
shortcuts are bound through the NSH keymap while open: Left/Right, Home/End,
+/-, 0 and R. Navigation is controlled (`index` / `onIndexChange`) or
uncontrolled (`defaultIndex`), wraps by default (`loop`), and resets
zoom/rotation/pan and media state whenever the open slide source changes.

```tsx
import { signal } from "nsh";
import { ToneLightbox, type ToneLightboxItem } from "nsh-tone";
import photo1 from "./photo-1.png";
import photo2 from "./photo-2.png";

const ITEMS: ToneLightboxItem[] = [
  { src: photo1, title: "Mountain lake", caption: "Dawn over the ridge", alt: "Mountain lake at dawn" },
  { src: photo2, title: "Forest path", caption: "Light through the pines", alt: "Forest path" },
];

function Viewer() {
  const open = signal(false);
  const index = signal(0);
  return (
    <ToneLightbox
      open={open()}
      onClose={() => open.set(false)}
      items={ITEMS}
      index={index()}
      onIndexChange={(next) => index.set(next)}
    />
  );
}
```

## Types

```ts
export interface ToneLightboxItem {
  src: string | ImageAsset;
  alt?: string;
  title?: string;
  caption?: string;
  thumbnail?: string | ImageAsset;
  downloadUrl?: string;
  downloadName?: string;
}
```

## API — ToneLightbox

`ToneLightbox` (aliases `Lightbox`, `LightboxItem`, `LightboxProps`; default
export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Controlled visibility; the viewer closes when no item renders (empty `items`) |
| `onClose` | `() => void` | — | Close request from the close button, empty stage press, swipe down, Escape/back, or the base dialog's close change |
| `items` | `ReadonlyArray<ToneLightboxItem>` | — | Slides in order; `src` accepts a URL, `asset:/…` path, or imported `ImageAsset` |
| `index` | `number` | — | Controlled active slide index (clamped to the item range) |
| `defaultIndex` | `number` | `0` | Initial slide index while uncontrolled |
| `onIndexChange` | `(index: number) => void` | — | Called with the next active index on every navigation change |
| `loop` | `boolean` | `true` | Wrap from last to first and first to last; `false` hides/ disables edge navigation |
| `showThumbnails` | `boolean` | `true` | Show the thumbnail tab rail when there is more than one item |
| `allowDownload` | `boolean` | `true` | Show the download button in the control capsule |
| `onDownload` | `(item: ToneLightboxItem, index: number) => void` | — | Custom download action; without it an http/https `downloadUrl ?? src` is opened with `openUrl` |
| `closeOnBackdropClick` | `boolean` | `true` | A press on the empty stage or a downward drag closes; `false` leaves only the close button/Escape |
| `locale` | `Live<string \| undefined>` | `"en"` | Default copy and reader labels (`zh*` → Chinese) |
| `accessibilityLabel` | `string \| null` | — | NSH extension: override the dialog reader label (default item title → alt → `Image lightbox` / `图片预览`) |
| `style` | `Live<ViewStyle \| undefined>` | — | NSH extension: extra style merged over the fullscreen root |
| `class` / `className` | `string` | — | Root classes (`className` wins) |
| `testID` | `string` | — | Dialog test ID; derives `-root`, `-header`, `-counter`, `-title`, `-caption`, `-close`, `-stage`, `-prev`/`-next`, `-frame`, `-image`, `-loading`/`-loading-ring`, `-error`, `-footer`, `-toolbar`, `-toolbar-prev`/`-toolbar-next`, `-zoom-out`/`-zoom-reset`/`-zoom-in`, `-rotate`, `-download`, `-thumbs`, `-thumb-${index}` |

## Look exports (`looks/lightbox.ts`)

- `LightboxLookOptions { style?: Live<ViewStyle | undefined> }`
- `lightboxLook(options)` returns forced-dark getters and methods:
  - Tints: `ink`, `inkMuted`, `accent` (dark tokens).
  - Root/header: `rootStyle` (flex 1, 100% width, column space-between,
    overflow hidden, dark `tone-bg` at 92% `#0a0a0beb`), `headerStyle` (row
    space-between, gap 12, 16 horizontal, top `max(14, safeArea.top)`,
    bottom 8), `headerInfoStyle` (row gap 10, minWidth 0), `counterStyle`
    (dark glass-floating pill, 10/2 padding, 1pt border), `counterTextStyle`
    (13pt/500 dark ink tabular), `titleGroupStyle`, `titleStyle` (14pt/500
    dark ink single line), `captionStyle` (13pt dark ink-muted single line).
  - Buttons: `iconButtonStyle(size)` (dark glass-floating circle of `size`,
    1pt border, 110ms transform/opacity transition), `iconButtonActiveStyle`
    (scale 0.95), `iconButtonFocusVisibleStyle` (dark focus halo: 2pt dark bg,
    4pt dark accent, 6pt 22% accent); `toolbarButtonStyle` (36×36 transparent
    circle), `toolbarResetButtonStyle` (minWidth 52, height 36, pill),
    `toolbarButtonHoverStyle` (dark `tone-bg-hover`), `toolbarButtonActiveStyle`
    (scale 0.95), `toolbarButtonFocusVisibleStyle` (dark focus halo),
    `toolbarButtonDisabledStyle` (0.45), `toolbarResetTextStyle` (13pt/500 dark
    ink tabular), `dividerStyle` (1×16 dark `tone-border`).
  - Stage/media: `stageStyle` (grow/shrink, minHeight 0, center, overflow
    hidden, horizontal padding 56 pointer / 16 touch, 8 vertical, relative),
    `navWrapStyle(side)` (absolute vertical center, left/right 20 or 12, 40
    wide, zIndex 20), `frameStyle(width, height)` (computed box, min 200×160),
    `imageStyle` (100% width/height, `objectFit: "contain"`, 16pt rows corners,
    dark `shadowLg`, 160ms opacity), `loadingStyle` (absolute fill center,
    pointerEvents none), `loadingRingStyle` (24×24, radius 12, 2pt dark ink
    ring at 22% with an opaque top arc), `errorStyle` (column center gap 8,
    16pt corners, 1pt dark `tone-border-strong`, dark `tone-bg-surface`,
    32/40 padding), `errorTextStyle` (14pt/500 dark ink centered).
  - Footer/toolbar: `footerStyle` (column center gap 10, 16 horizontal, top 8,
    bottom `max(16, safeArea.bottom)`), `toolbarStyle` (dark glass-floating
    pill, row gap 6 pointer / 4 touch, 6pt padding, maxWidth 100%, overflow
    hidden), `thumbScrollStyle` (maxWidth 100%), `thumbRailStyle` (row gap 6,
    8/2 padding), `thumbStyle(active)` (44×44, 6pt corners, 1pt dark ink edge
    at 100% + scale 1.05, or dark `tone-border` at 55% + scale 1, 110ms
    transition), `thumbHoverStyle(active)` (0.9 when inactive),
    `thumbFocusVisibleStyle`, `thumbImageStyle` (fill cover), `dashStyle`
    (10×1.5 zoom-out bar).
- `theme.ts` adds `toneDarkToken(name)` / `toneDarkColor(name)`: resolve a token
  for the dark scheme without changing the app's appearance (derived dark map
  cached per theme config).

## Behaviour, keyboard and context

- **Modal presentation**: the base `nsh/base` `Dialog` owns the modal layer,
  focus trap/return, Escape/back and fade animation. The dialog popup style is
  `{ flex: 1 }` and the inner root fills the window with the dark scrim. Focus
  moves to the close button on open (so shortcuts work immediately);
  `closeOnEscape` closes through `onOpenChange`, returning `onClose`. Backdrop
  press is disabled on the base dialog; the stage's own press (empty area,
  controlled by `closeOnBackdropClick`) closes instead, while header/footer
  presses and button presses do not. The fullscreen root is an always-dark
  surface regardless of the app's color scheme.
- **Navigation**: `goTo` wraps with positive modulo when `loop` is true or
  clamps when false, skips no-op moves, updates the uncontrolled index or
  calls `onIndexChange`, and optionally restores focus to the active thumbnail
  (when navigation came from the thumbnail rail). Changing index or source
  resets zoom, rotation, pan and — when the source changes or the viewer closed
  — media state (`loading`, natural size). Counter `1 / 4` shows only when
  `items.length > 1`; stage prev/next buttons are rendered only when canPrev /
  canNext; toolbar prev/next stay present while multiple and disable at edges
  (45% opacity). Thumbnails are `role="tab"` with `selected`, active one
  `focusable`, and jump directly on press.
- **Zoom / rotate / pan**: zoom steps by 0.25 within 0.5–4×; `zoom-out` disables
  at 0.5, `zoom-in` at 4; reset button text is `1:1` only when zoom is 1 and
  rotation is a multiple of 360°, otherwise the rounded zoom percentage (so a
  quarter turn at 1× reads `100%`). Rotation adds 90°. Pan clamps to
  `max(80, (zoom - 1) × windowWidth × 0.45)` horizontally and
  `max(80, (zoom - 1) × windowHeight × 0.36)` vertically, and returns to zero at
  zoom ≤ 1.
- **Gestures**: wheel over the stage zooms one 0.25 step per event (smaller for
  fine touchpad deltas, sign from `delta.y`); touchpad pinch (`onPinch`) scales
  by `1 + delta` per move; native finger pinch (`pinch`) is read on gesture end
  and multiplied into the zoom. A double click (even click counts 2, 4, …)
  toggles 2× and reset. Panning a zoomed image moves it natively and settles
  within bounds; at 1× a horizontal drag past 64pt (or fast horizontal velocity
  past 16pt) navigates next/previous when available, and a downward drag past
  96pt (or fast downward velocity past 24pt) closes when
  `closeOnBackdropClick` is true.
- **Keyboard**: shortcuts are bound through `keymap.bind` while open (with
  `when: "always"` and `overFocused: true`, removed on close/unmount):
  `ArrowLeft`/`ArrowRight` navigate, `Home`/`End` jump when multiple, `plus`/`=`
  zooms in 0.25, `minus` zooms out 0.25, `0` resets, `r`/`R` rotates 90°.
  Thumbnail focus is tracked so arrow navigation keeps focus on the active
  thumbnail. Escape and the Android back button close via the base Dialog.
  Outside the keymap, the close button and toolbar/thumbnail controls are
  ordinary pressable focus stops; the stage and image frame are not tab stops.
- **Download**: `onDownload(item, index)` is called when provided. Otherwise
  `downloadUrl` (or a string `src`) is opened with NSH `openUrl` only for
  http/https URLs (other schemes and bundled `asset:` sources are ignored
  without a callback). `downloadName` is accepted for Tone parity; NSH's
  `openUrl` does not set a filename.
- **Media states**: the stage starts in `loading` (spinner ring, image opacity
  0). `Image.onLoad` stores natural pixel size and sets `loaded`, fading the
  image in over 160ms; `Image.onError` swaps in the error card (`role="alert"`,
  `Failed to load image` / `图片加载失败`). The natural size fits the box with
  `min(maxW / w, maxH / h, 1)` — never upscaled — where `maxW` is
  `min(stageWidth − 112 (pointer) or 32 (touch), 90% × windowWidth)` and `maxH`
  is `min(stageHeight − 16, 72% × windowHeight)`; while no size is known the
  frame uses a 320×200 fallback clamped to those bounds. The loading ring spins
  with `animate-spin` unless `reduceMotion()` is on.
- **Locale**: `locale` starting with `zh` selects Chinese copy and reader
  labels: `图片预览`, `关闭预览`, `上一张`/`下一张`, `缩小`, `重置 1:1 比例`,
  `放大`, `顺时针旋转 90°`, `下载原图`, `图片控制栏`, `缩略图列表`, `第 N 张图片`
  and `图片加载失败`; otherwise English (`Image lightbox`, `Close lightbox`,
  `Previous image`/`Next image`, `Zoom out`, `Reset zoom to 1:1`, `Zoom in`,
  `Rotate 90 degrees`, `Download image`, `Image controls`, `Thumbnails`,
  `Image N`, `Failed to load image`). Toolbar prev/next use `Previous`/`Next`
  (`上一张`/`下一张`).

## Measurements

- **Light structure (linux pointer, 900×650, app light scheme)**: dialog
  `role="dialog"` label `Mountain lake`; root 900×650 at (0,0) with
  `#0a0a0beb` scrim. Header 900×58; counter 58×22 at (16,21) with dark popover
  paper `#1d1d20ff`, pill corners, 1pt `#3f3f44ff` border and the two-layer
  dark popover shadow `{0,12,32,-8,#0000008f}`, `{0,4,10,-2,#00000057}`; title 136×17 at (84,16)
  14pt/500 `#fafafaff`; caption 136×15 at (84,33) 13pt/400 `#b4b4baff`; close
  36×36 at (848,14), radius 18, same glass (`Close lightbox`). Stage 900×460 at
  y=58; prev 40×40 at (20,268), next 40×40 at (840,268), radius 20, same
  glass. Loading fallback frame/image 320×200 at (290,188); image opacity 0,
  16pt corners, shadow `{0,18,42,-10,#000000a3,inset:false}`; loading ring 2pt
  border, top `#fafafaff` and sides `#fafafa38`. Footer 900×132 at y=518;
  toolbar 340×50 at (280,526) with dark glass and pill corners; action buttons
  36×36 at y=533, x 287 / 329 / 382 / 482 / 535 / 577; reset 52×36 at x=424
  with 13pt/500 `#fafafaff` `1:1`; thumbnails 210×48 at (345,586); thumb 0
  44×44 at (353,588), opacity 1, 1pt `#fafafaff` edge, 6pt corners; thumb 1 at
  (403,588), opacity 0.55, 1pt `#262629ff` edge; tablist `Thumbnails`, 4 tabs.
  Close button ends the dialog and reports `closed gallery`.
- **Navigation**: next → `2 / 4`, `Forest path` / `Light through the pines`,
  `onIndexChange(1)`; thumb 1 selected, thumb 0 opacity 0.55. Prev returns to
  1; prev at slide 0 wraps to `4 / 4 Ocean cliffs` (index 3). Thumb 2 jumps to
  `3 / 4 Desert dunes`. With focus inside the dialog Right/Home/End/Left move
  indices; a −120pt horizontal drag at 1× advances from slide 0 to 1; a +140pt
  downward drag closes (`closed gallery`).
- **Zoom and rotation**: zoom-in 125%, zoom-out back to `1:1`; zoom-out twice
  reaches 50% with zoom-out disabled; twelve zoom-ins reach 400% with zoom-in
  disabled (still zoomable out); reset restores `1:1`. Rotate at 1× shows
  `100%` (not `1:1`), reset restores `1:1`. Wheel −120 → 125%, +120 → 1:1.
  Keys `plus`/`minus`/`r`/`0` match the buttons. Two clicks on the frame toggle
  200%, the next pair returns to `1:1`.
- **Backdrop/Escape/no-chrome/single**: a press at the stage's top-left corner
  (4,4) and Escape both close the dialog and report `closed gallery`. With
  `loop={false}`, `showThumbnails={false}`, `allowDownload={false}` and
  `closeOnBackdropClick={false}` on 900×650: at slide 1 no prev button, next
  present, no thumbs/download, toolbar 298×50 at (301,584), toolbar-prev
  disabled at opacity 0.45; pressing the frame does not close; after two nexts
  the slide is 3/3, stage next absent, toolbar-next disabled at 0.45. Single
  item: no counter, thumbs, stage arrows or toolbar prev/next; text `SoloOne
  image1:1`; download opens `https://example.com/solo.png` through `openUrl`.
- **Chinese and error**: `locale="zh-CN"` gives dialog label `雪山湖泊`,
  `1 / 2雪山湖泊清晨的山脊1:1`, labels `关闭预览`, `上一张`, `下一张`,
  `图片控制栏`, `缩小`, `重置 1:1 比例`, `放大`, `顺时针旋转 90°`, `下载原图`,
  `缩略图列表`, tabs `雪山湖泊`/`森林小径`; next reaches `2 / 2森林小径松林透光1:1`.
  Failing `https://example.com/missing.png` (via `failImages`) shows
  `role=alert` `Failed to load image`; error card 220×130 at (340,252) on
  900×650, `#171719ff` fill, 16pt corners, 1pt `#3f3f44ff` edge, 14pt/500
  `#fafafaff` text; loading view gone.
- **Theme independence**: adding/opening in the light app scheme and again
  after switching the app to dark both give root `#0a0a0beb`, close `#1d1d20ff`,
  toolbar `#1d1d20ff`, title `#fafafaff` and reset text 13pt `#fafafaff`;
  `onDownload` logs `Mountain lake:0` and `Desert dunes:2`.
- **Web shot (760×820)**: root 760×820; header 760×58; stage 630 high; image
  box 648×432 at (56,157) (960×640 natural fitted to 90% width / 72% height);
  footer 760×132 at y=688; toolbar 340×50 at (210,696); thumbs 210×48 at
  (275,756); image opacity 1 after load. Light screenshot is slide 1/4
  `Mountain lake`; dark-app screenshot advances to slide 2/4 `Forest path` —
  both use the same forced-dark palette. Gallery card `Lightbox 媒体灯箱` adds
  a 478×72 demo row (73 on web) without changing the gallery height (13920
  headless / 13240 web).

## Differences from Tone

- **Presentation**: Tone renders through `TonePortal` + Framer Motion with
  fade/scale/slide enter/exit, drag-coupled backdrop opacity and dismiss scale;
  NSH uses the base `Dialog` (`animation="fade"`, style `flex: 1`) with no
  slide/scale enter or drag-coupled scrim animation. Focus is placed on the
  close button when opened (Tone's dialog a11y trap), and shortcuts are bound
  through the NSH keymap while open.
- **Gestures**: Tone's `@use-gesture` drag/pinch has live spring-back and
  velocity handling; NSH uses native pan/pinch animated values plus `onWheel`
  and click counts. A zoomed drag settles to clamped pan; at 1× a drag snaps
  the image back before navigating/closing; finger pinch applies on gesture end
  (no live preview during the pinch), while touchpad pinch tracks deltas live.
  The backdrop does not fade or shrink while dragging down.
- **Always-dark palette**: Tone forces `.dark` tokens through its portal; NSH
  computes the dark token map from the current theme config via
  `toneDarkColor`/`toneDarkToken` and explicit `toneFinishes("dark")`. The
  scrim is dark `tone-bg` at 92% (`#0a0a0beb`), unblurred like Tone's
  `tone-modal-scrim`.
- **Glass surfaces**: floating controls use the same dark solid-first
  `.tone-glass-floating` recipe as `glassSurfaceLook("floating")`: `popover`
  fill (`#1d1d20`), 1pt `tone-border-strong` (`#3f3f44`), dark `shadowPopover`
  (`0 12px 32px -8px rgba(0,0,0,0.56), 0 4px 10px -2px rgba(0,0,0,0.34)`) and no
  backdrop blur; no `ToneGlassSurfaceProvider` tier context is needed.
- **Icons**: Tone uses Lucide `ChevronLeft`, `ZoomIn`, `ZoomOut`, `ImageOff`;
  NSH's bundled subset has no `chevron-left`, zoom or image-off glyphs, so
  prev uses `chevron-right` rotated 180°, zoom-out is a 10×1.5 bar, zoom-in is
  `plus`, rotate is `refresh-cw`, download is `download`, error is `circle-x`
  and close is `x`.
- **Image sizing and states**: Tone's `<img>` is CSS `object-contain` with
  `max-h-[72vh] max-w-[90vw]` and intrinsic sizing; NSH measures the stage
  (`onLayout`), reads natural pixel size from `Image.onLoad`, computes the
  fitted box (never upscaling, 320×200 fallback until known) and fades the
  image in over 160ms only after `loaded`. Loading uses a 24pt spinning ring
  styled with dark tokens (Tone uses `ToneSpinner`); error uses the same card
  copy and dark tokens. Images can be HTML `ImageAsset` imports in addition to
  strings.
- **Download**: Tone creates a browser anchor with `downloadName`; NSH calls
  `onDownload` when given, otherwise `openUrl` for http/https URLs only.
  `downloadName` is accepted but has no effect without a callback, and
  `asset:` sources do nothing without `onDownload`.
- **Locale and extensions**: Tone uses `ToneLocale`; NSH takes
  `locale?: Live<string | undefined>` (`zh*` → Chinese). NSH adds `testID`,
  `class`/`className`, `style`, `accessibilityLabel`, `ImageAsset` sources and
  derived test IDs; thumbnail focus restoration uses `setTimeout(0)` refs
  instead of DOM `scrollIntoView` and `requestAnimationFrame`.
- **No sounds/haptics**: Tone's tick sound and selection/impact haptics are
  not triggered by the NSH viewer.
- **Disabled toolbar actions**: Tone dims disabled capsule actions to 35%; NSH uses 45% to satisfy the TONE-022 audit floor.
