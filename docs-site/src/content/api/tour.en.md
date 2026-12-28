---
title: Tour
description: "ToneTour — Tone UI's spotlight feature tour (modal coachmark): a full-window layer inside an NSH modal Dialog dims everything outside the active target with four scrim slabs and draws a rounded cutout with a 1pt accent edge + double focus halo and radius min(12, w/2, h/2); targets are a ViewRef measured asynchronously with measure(), a static rect, or a resolver, expanded by 8pt and clipped to the viewport; a 340pt floating glass card (xl 22pt radius, 16pt padding + safe-area bottom, 12pt gap) holds a tabular counter, 15pt semibold title, 14pt secondary description, step dots (6pt inactive / 16pt active ink pill, 160ms background transition, 44pt touch hit-slop) and ghost Skip / secondary Back / primary Next·Done buttons; card placement follows the right / left / bottom / top algorithm with fallbacks clamped to a 16pt viewport gutter and centers target-less steps; keymap binds Left/Right and Escape globally; enter fades the scrim 220ms ease-out with a snappy-spring card from scale 0.96 / +6pt, exit runs 110ms exit curve to 0.97 / +4pt, reduced motion fades 120ms, instant mode cuts; English / Chinese copy."
order: 108
group: core
---

# Tour

`ToneTour` is Tone's **feature tour / spotlight coachmark**: when open it
renders a full-window layer inside an NSH modal `Dialog`, dims the background
with four `tone-scrim` slabs, leaves only a rounded cutout (1pt
`tone-accent` edge + `focusRing()` double halo) around the active target, and
floats a 340pt glass coachmark card next to it. Steps target a `ViewRef`
(measured asynchronously with `measure()`), a static rect, or a resolver
returning either; a step without a target hides the cutout and slabs, shows
the full scrim and centers the card. The card holds a counter, title,
description, step dots and Skip / Back / Next / Done buttons.

Tone's implementation uses a DOM portal, `position: fixed`, a
`box-shadow: 0 0 0 9999px` spotlight scrim, `querySelector` /
`scrollIntoView`, `ResizeObserver`, window `keydown` listeners and CSS
transitions. NSH has none of those DOM facilities: the host is the native
modal `Dialog` (focus trap/return, Escape / Android back → `onCancel`, and
background isolation built in), the cutout is drawn with four absolutely
positioned scrim slabs plus a 1pt ring, targets are measured through
`ViewRef.measure()` (after `reveal({ animated: false })`, reading
`pagePosition` and `bounds`), the viewport comes from NSH's reactive
`windowSize()`, keys bind through `nsh/keymap`, and card / scrim animation
runs on `createMotion()` opacity / scale / translateY channels.

## Layout and geometry

| Element | Value |
|---|---|
| host | `nsh/base` `Dialog`: `role="dialog"`, `animation="none"` (motion self-managed), `closeOnEscape/closeOnBackdropPress/closeOnSwipe={false}`, `autoFocus`, `onCancel` requests close, `style={{ flex: 1 }}`; the root view is `relative` and fills the window (`flexGrow/Shrink 1`, `flexBasis 0`, 100% width and height) |
| layer | absolute full-fill `layer` inside the root; at the bottom is an `onPress` press catcher (transparent with a spotlight, full `tone-scrim` without), above it the scrim slabs, the spotlight cutout and the card |
| scrim slabs | four `tone-scrim` absolute slabs above, below, left and right of the target box (`pointerEvents: none`); with no target the full `tone-scrim` is drawn instead and slabs are omitted |
| spotlight | target rect expanded by `spotlightPadding` (default 8pt, can be 0) and clipped to the viewport; `borderWidth 1`, `borderColor tone-accent`, `boxShadow focusRing()`, `borderRadius max(0, min(12, width/2, height/2))`, `pointerEvents: none` |
| card width | `min(340, viewportWidth - 32)`, floored at 0 (`resolveTourCardWidth`, Tone's `min(340px, calc(100vw - 32px))`) |
| card placement | `resolveTourLayout`: `right` / `left` requests sit beside the cutout when they fit (14pt gap, vertically centered on the cutout and clamped to the 16pt top/bottom gutter); otherwise `placement === "bottom"` (or unspecified `top` when below fits) chooses below, else above (`bottom` stays below even when clamped); horizontally centered on the cutout and clamped to the 16pt left/right gutter; estimated height is `max(120, measured height or 180)`; target-less steps center both axes within the 16pt gutter |
| card surface | floating paper surface `glassSurfaceLook("floating")`: solid `popover` fill + 1pt `tone-border` (dark `tone-border-strong`) + `shadowPopover`, `xl` 22pt corners, `padding 16pt`, `paddingBottom max(16, safeArea().bottom)`, column layout, 12pt gap |
| header | row, space-between, `alignItems: flex-start`, 12pt gap; heading column `flexGrow/Shrink 1`, `minWidth 0`, 4pt gap; close button `ghost` `icon-sm` (28pt) X glyph (shown by default, hide with `showCloseButton={false}`) |
| counter | 12pt medium `tone-ink-muted`, line height `12×1.35`, `tabular-nums`, format `"1 / 4"` (1-based) |
| title | 15pt semibold `tone-ink`, tracking `-0.015 × 15pt`, line height `15×1.32`; accepts a string or arbitrary TSX |
| description | 14pt `tone-ink-secondary`, line height `14×1.625`; accepts a string or arbitrary TSX |
| footer | wrapping row, `space-between`, 8pt gap, `paddingTop 4pt`; step dots on the left, action group on the right (6pt gap, `flexShrink 0`) |
| step dots | group `role="group"`, `accessibilityLabel` `Tour steps` / `导览步骤`; each dot is a button (`Go to step N` / `跳转到第 N 步`), 20pt tall, 2pt horizontal padding, pill hit area; inner mark 6pt tall, inactive 6pt wide in `tone-border-strong`, active 16pt wide in `tone-ink`, 9999 corners; background transitions over 160ms ease-out; touch hit-slop widens to 44pt; the active dot sets `accessibilityState.current="step"` |
| action buttons | `ToneButton` `sm` (28pt pointer / 40pt touch): Skip `ghost` (only when `onSkip` is provided and not on the last step, using `skipLabel` or localized `Skip` / `跳过`); Back `secondary` (not on the first step, local rotated-180° `arrow-right` 13pt glyph + `Back` / `上一步`); Next `primary` (on the last step the text is `Done` / `完成` with the right arrow glyph hidden, otherwise `Next` / `下一步` + 13pt `arrow-right`); button content gap 6pt pointer / 8pt touch |

## Targets, measurement and placement

- `ToneTourTarget`: a `ToneTourRect` (`{ x, y, width, height }` in root points), a `ViewRef`, or a function returning either (or nothing).
- Target rects go through `resolveTourBox(rect, padding, viewport)` which expands and clips to `[0, viewport]` with a 0 floor on width/height. A missing target or failed measurement falls back to `null`: slabs and cutout are hidden and the full scrim is used.
- The `ViewRef` path first tries `reveal({ animated: false })` (catching views outside a scroll view), then calls `measure()`, which resolves `pagePosition.x/y` and `bounds.size.width/height`. Measurement is asynchronous: a run counter discards stale results, and viewport changes (reactive `windowSize()`) recompute the target box and card layout.
- Placement is a pure function `resolveTourLayout({ box, viewport, cardWidth, cardHeight, placement })`: requested `right` / `left` first; otherwise top/bottom fallbacks (`bottom` prefers below and clamps; `top` prefers above; unspecified picks below when it fits, else above), all clamped to a 16pt viewport gutter. The card's measured height is fed back from `onLayout` (rounded up) to drive later layouts (initial estimate 180, minimum 120).
- Per-step `placement` accepts `"top" | "bottom" | "left" | "right"` and is ignored without a target.

## Interaction and close semantics

- Steps: controlled `step` + `onStepChange`, or uncontrolled `defaultStep` (default 0); indices go through `clampTourStep` into `0..steps.length-1` (0 for an empty list).
- Keyboard: while open and `phase === "open"`, `nsh/keymap` binds `left` / `right` / `escape` globally with `when: "always"` and `overFocused: true`: left moves back one step, right forward one (no wrapping at the ends), Escape requests close. The binding does not depend on focus sitting inside the dialog.
- Next / Done: advances on earlier steps; on the last step it calls `onFinish?.()` then `onOpenChange(false)`.
- Skip: calls `onSkip?.()` then `onOpenChange(false)`; hidden on the last step.
- Dots: pressing any dot calls `goStep(index)` directly (reported through `onStepChange`, updating controlled/uncontrolled state).
- Back: steps back one.
- Close button, scrim press, `Dialog`'s `onCancel` (Escape / Android back) and `onOpenChange` with `!open` all request `onOpenChange(false)`; `requestClose` dedupes within one open cycle so a native cancel and the keymap binding cannot double-report. Presses on the card itself are absorbed by the card and do not close.
- `lockScroll` and `inertBackground` are accepted for Tone API parity: NSH's modal `Dialog` already isolates and locks the background.

## Motion

| Phase | Behavior |
|---|---|
| enter (full motion) | scrim opacity 0→1 over 220ms on `TONE_EASINGS.out`; the card springs in parallel from `scale 0.96`, `translateY +6pt` to `scale 1` / `y 0` on `TONE_SPRINGS.snappy` (520 / 38 / 0.9) |
| exit (full motion) | scrim opacity→0, card `scale 0.97`, `translateY +4pt` over 110ms on the `TONE_EASINGS.exit` curve, then unmounts |
| reduced motion | scrim fades in/out over 120ms only (no scale or travel), card stays at `scale 1` / `y 0`; unmounts after the 120ms exit |
| instant | channels snap to their end values and open/close immediately (0ms) |
| step changes | card and cutout positions update immediately from data; dot backgrounds transition over 160ms ease-out (NSH does not support a `width` transition, so widths snap) |

Channels come from `createMotion()` `.opacity`, `.scale` and `.translateY`; `Easing.bezier` uses the easing points from Tone's motion schema; `look.axis.motion.state()` supplies the `{ instant, reduced }` decision. Cleanup stops every channel and invalidates in-flight enter/exit runs with an `alive` flag and run counters.

## Accessibility and locale

- The modal `Dialog` exposes `role="dialog"` named by the active step's string title; TSX titles or empty titles fall back to the localized `Feature tour` / `功能导览` (`resolveTourDialogLabel`).
- The dots group has `role="group"` and the label `Tour steps` / `导览步骤`; each dot is labelled `Go to step N` / `跳转到第 N 步` and the current step sets `accessibilityState={{ current: "step" }}`. Decorative scrim slabs, the cutout and dot marks are hidden from assistive tech (`accessibilityElementsHidden` / `importantForAccessibility="no-hide-descendants"`).
- The close button is named `Close tour` / `关闭导览`; action labels come from `ToneButton`; focus-visible styling comes from the button's own double ring and the dots' `focusVisibleStyle`; touch dot hit areas extend to 44pt.
- `locale` selects Chinese defaults (`跳过` / `上一步` / `下一步` / `完成` / `关闭导览` / `导览步骤` / `功能导览`) when it starts with `zh`, English otherwise; an explicit `skipLabel` overrides Skip. Defaults to NSH's locale.

## API — ToneTour

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Controlled visibility |
| `onOpenChange` | `(open: boolean) => void` | — | Called with `false` when the user closes (scrim, Escape, close button, Skip, Done) |
| `steps` | `ReadonlyArray<ToneTourStep>` | — | Step list; an empty list never opens |
| `step` | `number` | — | Controlled 0-based step index |
| `defaultStep` | `number` | `0` | Initial step for uncontrolled use |
| `onStepChange` | `(index: number) => void` | — | Step change callback (dots, keyboard, Back, Next) |
| `onFinish` | `() => void` | — | Called on the last step's Done before closing |
| `onSkip` | `() => void` | — | When supplied, Skip shows before the last step and this runs before closing |
| `skipLabel` | `string` | localized `Skip` / `跳过` | Skip button text |
| `showCloseButton` | `boolean` | `true` | Whether the header close button is shown |
| `lockScroll` | `boolean` | — | Tone parity; NSH's modal Dialog already locks background |
| `inertBackground` | `boolean` | — | Tone parity; NSH's modal Dialog already isolates background |
| `spotlightPadding` | `number` | `8` | Padding around the target cutout in points |
| `locale` | `string` | NSH locale | Copy language (`zh*` Chinese, otherwise English) |
| `className` / `class` | `string` | — | Extra classes merged onto the root view |
| `style` (look option) | `ViewStyle` | — | Merged over the card by `tourLook({ style })` (NSH extension) |
| `testID` | `string` | — | Dialog test ID; derived IDs listed below |

`ToneTourStep`:

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Step identifier |
| `target` | `ToneTourRect \| ViewRef \| (() => ToneTourRect \| ViewRef \| null \| undefined)` | Optional spotlight target; omit to center the card |
| `title` | `string \| JSX.Element` | Title (strings also name the dialog) |
| `description` | `string \| JSX.Element` | Description |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | Preferred side; falls back when it does not fit |

Aliases: `ToneTour` (also default export), `ToneTourStep`, `ToneTourProps`, `ToneTourPlacement`, `ToneTourRect`, `TourStep`, `TourProps`, `Tour`.

## testIDs

| Suffix (prefixed by `testID`) | Element |
|---|---|
| (`testID` itself) | modal `Dialog` |
| `-root` | full-window root view |
| `-layer` | layer (press catcher / slabs / spotlight / card) |
| `-scrim` | press-to-close catcher (transparent or scrim-filled) |
| `-scrim-slab-0..3` | four scrim slabs (top / bottom / left / right; with a target) |
| `-spotlight` | spotlight cutout |
| `-card` | glass coachmark card |
| `-counter` / `-title` / `-description` | counter, title, description |
| `-close` | header close button (when `showCloseButton` is true) |
| `-footer` / `-dots` / `-dot-N` / `-dot-mark-N` | footer, dots group, Nth dot button and its mark |
| `-actions` / `-skip` / `-back` / `-back-icon` / `-back-text` | actions group, Skip, Back and its glyph/text |
| `-next` / `-next-icon` / `-next-text` | Next / Done button and its glyph/text |

## look exports and pure helpers

`packages/tone/src/looks/tour.ts`:

- Constants: `TOUR_CARD_WIDTH 340`, `TOUR_VIEWPORT_GUTTER 16`, `TOUR_CARD_PLACEMENT_GAP 14`, `TOUR_SPOTLIGHT_PADDING 8`, `TOUR_ESTIMATED_CARD_HEIGHT 180`, `TOUR_MIN_CARD_HEIGHT 120`, `TOUR_MAX_SPOTLIGHT_RADIUS 12`, `TOUR_ENTER_MS 220`, `TOUR_EXIT_MS 110`, `TOUR_REDUCED_MS 120`, `TOUR_CARD_ENTER_SCALE 0.96`, `TOUR_CARD_ENTER_Y 6`, `TOUR_CARD_EXIT_SCALE 0.97`, `TOUR_CARD_EXIT_Y 4`, `TOUR_SPRING_SNAPPY` (`TONE_SPRINGS.snappy`: 520/38/0.9), `TOUR_CARD_PADDING 16`, `TOUR_CARD_INNER_GAP 12`, `TOUR_HEADER_GAP 12`, `TOUR_COUNTER_GAP 4`, `TOUR_FOOTER_GAP 8`, `TOUR_ACTIONS_GAP 6`, `TOUR_DOTS_GAP 4`, `TOUR_DOT_SIZE 6`, `TOUR_DOT_ACTIVE_WIDTH 16`, `TOUR_DOT_HEIGHT 20`, `TOUR_DOT_PAD_X 2`, `TOUR_DOT_TRANSITION_MS 160`, `TOUR_DESCRIPTION_LEADING 1.625`, `TOUR_TITLE_TRACKING -0.015`.
- Pure helpers: `clampTourStep`, `resolveTourCardWidth`, `resolveTourBox`, `resolveTourSpotlightRadius`, `resolveTourLayout`, `resolveTourStepLabel`, `resolveTourCopy`, `resolveTourDialogLabel`, `resolveTourCounter`.
- `tourLook(options?)` returns `axis`, `rootStyle`, `layerStyle`, `catcherStyle(hasSpotlight)`, `scrimStyle`, `scrimSlabs(box)`, `spotlightStyle(box)`, `cardStyle(layout)`, `headerStyle`, `headingStyle`, `counterStyle`, `titleStyle`, `descriptionStyle`, `closeStyle`, `footerStyle`, `dotsStyle`, `dotButtonStyle`, `dotMarkStyle(active)`, `dotHitSlop(active)`, `dotFocusStyle`, `actionsStyle`, `actionContentStyle` and `motion` (durations, easing points, spring).

## Measurements

- `tests/components/tour.test.tsx` 5/5 pass: helpers/constants (boundaries, clipping, four-side fallback and clamping, copy/counters), render & navigation (Dialog semantics, ViewRef-measured 8pt spotlight expansion, four slab geometries, glass card placement/colors/radius, counter & typography colors, close/dots/buttons, Left/Right step changes, target-less centered step with JSX title/description, Skip/Done/close/scrim/Escape, zh copy), controlled step + custom Skip label + no close button + `spotlightPadding 0`, dark palette + reduced motion + 360×640 narrow viewport (card width 328, centered inside the 16pt gutter), plus gallery demo navigation/finish/skip/Escape.
- Component assertions: light card `#ffffffff`, edge `#e8e8ebff`, scrim `#09090b3d`, title `#09090bff`, description `#323236ff`, counter `#505056ff`, active dot `#09090bff`, inactive dot `#d4d4d8ff`; dark card `#1d1d20ff`, edge `#3f3f44ff`, scrim `#00000094`, title `#fafafaff`, description `#d4d4d8ff`, counter `#b4b4baff`, active dot `#fafafaff`, inactive dot `#3f3f44ff`.
- Screenshots: `docs/screenshots/tour/{light,dark}.png` (760×460, web target, explicit `locale="en"`) show a ViewRef-targeted spotlight cutout, the card below it with Skip / Next and the 4-dot step row; the gallery gains a Tour card beside Signature Pad without changing height (headless 20475 / web 19601).

## Differences from Tone

- **Host and scrim**: Tone portals to `document.body` with a fixed layer, simulates the spotlight scrim with `box-shadow: 0 0 0 9999px` and locks scrolling with `overflow: hidden`; NSH uses a modal `Dialog` (`animation="none"`) with four scrim slabs plus a 1pt ring instead of the giant shadow; `lockScroll` / `inertBackground` remain as accepted compatibility props (NSH's Dialog already isolates the background).
- **Target measurement**: Tone reads elements with `getBoundingClientRect()` / `scrollIntoView()` / `querySelector`; NSH takes a `ToneTourRect`, `ViewRef` (`reveal({ animated: false })` + async `measure()`) or resolver, discarding stale measurements with a run counter and reacting to viewport changes through reactive `windowSize()` rather than a `resize` listener.
- **Keyboard and events**: Tone listens to window `keydown` and ignores inputs/editable elements; NSH binds Left/Right/Escape through `nsh/keymap` (`always`, `overFocused`), independent of focus location, sharing a deduped `requestClose` with the Dialog's native `onCancel`.
- **Motion**: Tone's AnimatePresence / motion transitions become `createMotion()` channels with Tone duration/easing/spring tokens; reduced motion fades 120ms only, instant mode cuts immediately.
- **Card styling**: `cardStyle` reuses `glassSurfaceLook("floating")` and the `xl` 22pt radius directly; an extra `tourLook({ style })` override is an NSH extension.
- **Dot transition**: Tone transitions both `width` and `background-color`; NSH has no `width` transition (and warns on it), so only the background transitions over 160ms and the width snaps.
- **Visual details**: Back draws via a local rotated-180° `arrow-right` (ToneIcon has no `arrow-left`); spotlight position/size/radius update immediately without a CSS transition; card height is measured back through `onLayout` (initial 180, minimum 120).
