---
title: Fluid Tray
description: "ToneFluidTray — Tone UI's family-style single-surface height-morphing tray on NSH Views (`nsh/base` View, `Button` and `Dialog` from `nsh/base`, `signal` + `createAnimatedValue`): one surface morphs between views (`viewKey`), the new scene cross-sliding from +14pt (mirrored on back and in RTL) and fading in over the 180ms enter tween while the outgoing scene slides −12pt and fades over the 120ms exit tween; `placement=\"inline\"` is the solid card paper (`card` fill, 1pt tone-border, 22pt continuous corners, `shadowLg`) entering with translateY 6pt / scale 0.98 on the fluid spring; `placement=\"bottom\"` (default) and `\"center\"` present a modal `Dialog` over the `tone-scrim` backdrop with floating glass paper (`popover` fill, 1pt `tone-border` / dark `tone-border-strong`, popover shadow) or solid card paper, bottom-anchored 16pt above the safe area or centred, capped to `maxWidth` 420; a 36×4pt drag handle on dismissible bottom trays swipes down to close past 90pt or 400pt/s; header has a 28pt back button, 15pt/600 title with −0.015em tracking, 14pt muted subtitle and 28pt ghost close; copy is localized zh/en."
order: 148
group: core
---

# Fluid Tray

`ToneFluidTray` is Tone's **family-style single-surface height-morphing tray** (catalog "Fluid Tray" 流体多级托盘, export `ToneFluidTray`, registry item `fluid`, source module `fluid.tsx` with `ToneDynamicPill` and `ToneSelectionToolbar`). One surface steps through views (`root → keys → confirm`): the header title swaps, an optional back button reverses the cross-slide, and the content height morphs. Tone implements it with motion/react `layout` + `AnimatePresence` in a portal; on NSH, `looks/fluid-tray.ts` holds the placements, surface resolution, dismissal rules, copy, directional view offsets and motion specs, and `ui/fluid-tray.tsx` composes `View`, `Dialog` and `Button` (`nsh/base`), an animated `animateLayout` height morph on the fluid spring (420/34/0.85), and `createAnimatedValue` scene channels. No icons were added (subset stays 59; the tray uses `chevron-left` and `x`).

`looks/fluid-tray.ts` exports the types, constants, pure helpers and `fluidTrayLook`; `ui/fluid-tray.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Floating layer (`-layer`) | Full window; `alignItems: center`, `justifyContent: flex-end` (bottom) or `center` (center); 16pt horizontal gutters; bottom padding `max(16, safe-area bottom)` for bottom placement. Inline renders no layer |
| Backdrop (`-backdrop`) | Absolute full-bleed `tone-scrim` (`rgba(9,9,11,0.24)` light / `rgba(0,0,0,0.58)` dark), press dismisses when `closeOnBackdrop` and can dismiss; opacity fades in over 180ms (`out`) and out over 110ms (`exit`) |
| Panel wrapper (`testID`) | `width: 100%`, `maxWidth` (default 420) while floating; inline adds the placement's enter/exit transform (`translateY(6px) scale(0.98)`); floating swipes use `translate: [0, dragY]` on the panel |
| Surface paper (`-surface`) | `overflow: hidden`, 1pt border, `radii.xl` (22) continuous corners. Glass (floating default): `popover` fill (`#ffffffff` / `#1d1d20ff`), `tone-border` (`#e8e8ebff`) or dark `tone-border-strong` (`#3f3f44ff`), `finishes.elevation.shadowPopover`. Solid (inline always, or `surface="solid"`): `card` fill (`#ffffffff` / `#171719ff`), `tone-border` (`#e8e8ebff` / `#262629ff`), `shadowLg` (`0 4px 10px -2px #09090b0e, 0 20px 44px -12px #09090b21` light) |
| Body (`-content`) | 20pt padding, 10pt top padding when the drag handle shows |
| Drag handle (`-handle-row`, `-handle`) | Only bottom placement with `dismissible` and `onOpenChange`: centring row 4pt vertical padding, 12pt bottom margin, 36×4pt pill (9999 corners) in `tone-border-strong`; hidden from accessibility |
| Header (`-header`, `-header-left`) | Row, top aligned, 12pt gap, 16pt bottom margin; left group row centred with 8pt gap, growing/shrinking; title stack growing/shrinking |
| Title (`-title`) | 15pt (`text.base`) / 600 ink, heading tracking `−0.015em`, single line |
| Subtitle (`-subtitle`) | `text.caption` (14pt) muted, single line, 2pt above |
| Back button (`-back`) | Only when `onBack` is supplied: 28×28pt square, `radii.sm` corners, 1pt `tone-border`, `surface` fill, `chevron-left` 15pt in `tone-text-secondary` turning ink on hover with `hover` fill; surface transition 110ms; focus ring; touch hit slop to 44pt |
| Close button (`-close`) | Shown when `showClose ?? (floating && canDismiss)`: 28×28pt ghost square, `x` 15pt in `tone-text-muted` turning ink on hover with `hover` fill; focus ring; 44pt touch hit slop |
| View area (`-view`, `-scene-N`) | `position: relative`, full width; current and entering scenes in flow (`width: 100%`), exiting scenes popped out of layout (`position: absolute`, `top/left/right: 0`, `pointerEvents: "none"`, hidden from accessibility) with `opacity` and `translate: [x, 0]` animated values |

## Logic, copy and behaviour

- **Constants**: `FLUID_TRAY_DEFAULT_MAX_WIDTH = 420`, `FLUID_TRAY_PAD = 20`, `FLUID_TRAY_PAD_TOP_HANDLE = 10`, `FLUID_TRAY_HANDLE_W = 36`, `FLUID_TRAY_HANDLE_H = 4`, `FLUID_TRAY_HANDLE_PAD_Y = 4`, `FLUID_TRAY_HANDLE_MB = 12`, `FLUID_TRAY_HEADER_MB = 16`, `FLUID_TRAY_HEADER_GAP = 12`, `FLUID_TRAY_HEADER_LEFT_GAP = 8`, `FLUID_TRAY_SUBTITLE_MT = 2`, `FLUID_TRAY_ICON_BTN = 28`, `FLUID_TRAY_ICON_SIZE = 15`, `FLUID_TRAY_HEADING_TRACKING = -0.015`, `FLUID_TRAY_BOTTOM_INSET = 16`, `FLUID_TRAY_BACKDROP_GUTTER = 16`, `FLUID_TRAY_SWIPE_DISTANCE = 90`, `FLUID_TRAY_SWIPE_VELOCITY = 400`, `FLUID_TRAY_VIEW_ENTER_TRAVEL = 14`, `FLUID_TRAY_VIEW_EXIT_TRAVEL = 12`, `FLUID_TRAY_VIEW_ENTER_MS = 180`, `FLUID_TRAY_VIEW_EXIT_MS = 120`, `FLUID_TRAY_EXIT_MS = 110`, `FLUID_TRAY_REDUCED_MS = 120`, `FLUID_TRAY_FLUID_SPRING` (420/34/0.85), `FLUID_TRAY_OUT_EASING` ([0.23, 1, 0.32, 1]), `FLUID_TRAY_EXIT_EASING` ([0.4, 0, 1, 1]).
- **Placement and surface** (`resolveFluidTrayFloating`, `resolveFluidTraySurface`): `inline` is never floating and always solid; floating placements default to glass and accept `solid`.
- **Dismissal** (`resolveFluidTrayCanDismiss`, `resolveFluidTrayShowClose`, `resolveFluidTrayShowDragHandle`, `resolveFluidTrayCanSwipeDismiss`, `shouldFluidTrayDismissBySwipe`): can dismiss = `dismissible` (default true) and `onOpenChange` supplied; close defaults to floating and can dismiss; drag handle only on bottom and can dismiss; swipe only with the handle under non-reduced motion; release past 90pt down or 400pt/s closes. Locked trays (`dismissible={false}`) ignore Escape and the backdrop but still close when `open` turns false externally.
- **Copy** (`resolveFluidTrayCopy`): `zh*` → `返回` / `关闭` / fallback name `流体操作托盘`; otherwise `Back` / `Close` / `Fluid action tray`; the dialog's accessible name is the string `title` when given, else the fallback.
- **Motion** (`resolveFluidTrayMotion`, `resolveFluidTrayPanelTransform`, `resolveFluidTrayViewMotion`, `resolveFluidTrayViewDirection`, `resolveFluidTrayViewOffset`, `resolveFluidTrayViewExitOffset`): full motion — panel enters on the fluid spring `spring(420, 34, 0.85)` over 260ms and exits in 110ms on the exit curve; view enter 180ms `out` from `opacity 0` and `±14pt`, exit 120ms `exit` to `opacity 0` and `∓12pt`; scrim 180ms in / 110ms out. Enter/exit transforms: inline `translateY(6px) scale(0.98)` both ways; bottom enter `translateY(24px) scale(0.97)`, exit `translateY(20px) scale(0.98)`; center enter `translateY(8px) scale(0.96)`, exit `translateY(6px) scale(0.96)`. Reduced motion fades opacity only over 120ms; instant motion cuts (0ms). The first render of an open tray is settled.
- **View direction and height morph**: pressing back increments a sequence; the next `viewKey` change takes `direction = -1` when a back press happened since the last change (else `1`), mirroring the offsets and RTL travel. On non-reduced changes `anchorRef.animateLayout({ type: "spring", …fluid })` morphs the surface height while scenes cross-slide.
- **Open/close**: internal `open` (or controlled `open`); open mounts, enters on the next frame and settles after `enterDurationMs`; close sets exiting, waits `exitDurationMs` then unmounts. `onOpenChange(false)` fires from the close button, Escape (when can dismiss), backdrop press (when `closeOnBackdrop` and can dismiss) and swipe-down.
- **Deviations**: Tone's motion/react `layout` + `AnimatePresence` inside a portal is replaced by `nsh/base` `Dialog` (modal focus trap/return, native Escape/back) for floating placements and an in-flow clipped wrapper for inline, with NSH `animateLayout` for the height morph and popped-out exiting scene Views; the drag-to-dismiss uses NSH `pan` + `onPanEnd` thresholds rather than framer drag constraints/elastic; the swipe drag does not show a live rubber-band resistance while moving (content follows the pan 1:1 and snaps back on release below the threshold); haptics and sounds are not built; nested `ToneGlassSurfaceProvider` downgrade of glass inside glass is not built (the surface prop is honoured directly); `locale` falls back to NSH `locale()`; `class` / `className` / `contentClass` / `contentClassName` / `testID` / `style` / `defaultOpen` are NSH additions; `data-tone-surface="solid"` is not set; `ToneDynamicPill` and `ToneSelectionToolbar` from the same module are separate registry entries.

## Accessibility

- Floating trays are a modal `Dialog` (`role="dialog"`, `aria-modal`, named by the string title or the localized fallback) with the base focus trap/return; Escape and Android back report a cancel that dismisses when allowed. The backdrop is hidden from accessibility and not focusable.
- Inline trays expose no dialog role: the header title, subtitle and controls are read in order; the back button is labelled `Back` / `返回`, the close button `Close` / `关闭`, and both carry focus rings and 44pt touch hit slop.
- The drag handle row is hidden from accessibility; exiting scenes are hidden (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`) so only the current view is announced.

## API — `ToneFluidTray`

| Prop | Type | Notes |
|---|---|---|
| `open` | `boolean` | Controlled visibility; omit for internal state |
| `defaultOpen` | `boolean = false` | Initial visibility when `open` is unset |
| `onOpenChange` | `(open: boolean) => void` | Dismissal callback (close button, Escape, backdrop, swipe) |
| `viewKey` | `string` | Active view identifier; changes cross-slide the content and morph the height |
| `title` | `string \| JSX.Element` | Header title; a string also names the dialog |
| `subtitle` | `string \| JSX.Element` | Header subtitle |
| `onBack` | `() => void` | Shows the back button; pressing it reverses the next view transition |
| `backLabel` | `string` | Back button accessible label (default `Back` / `返回`) |
| `surface` | `"glass" \| "solid" = "glass"` | Floating glass paper or solid card paper (inline is always solid) |
| `placement` | `"bottom" \| "center" \| "inline" = "bottom"` | Bottom floating tray, centred floating tray or in-flow inline card |
| `maxWidth` | `number = 420` | Maximum width of floating trays (points) |
| `showClose` | `boolean` | Close button visibility (default: floating and can dismiss) |
| `closeOnBackdrop` | `boolean = true` | Backdrop press dismisses floating trays |
| `dismissible` | `boolean = true` | Allow Escape / backdrop / close / swipe dismissal (needs `onOpenChange`) |
| `locale` | `string` | Copy locale (`zh*` → Chinese); default NSH `locale()` |
| `class` / `className` | `string` | Extra classes on the surface paper |
| `contentClass` / `contentClassName` | `string` | Extra classes on the padded content wrapper |
| `testID` | `string` | Root test ID; suffixes below |
| `style` | `ViewStyle` | Extra style merged last on the panel wrapper |
| `children` | `JSX.Element \| JSX.Element[] \| string` | Active view content |

### testID suffixes

- Floating: `-dialog` (Dialog), `-layer`, `-backdrop`, bare `testID` on the panel wrapper; inline: bare `testID` on the wrapper.
- Inside: `-surface`, `-content`, `-handle-row` / `-handle` (when the drag handle shows), `-header`, `-header-left`, `-title`, `-subtitle` (when set), `-back` (when `onBack`), `-close` (when shown), `-view`, `-scene-${id}` (incrementing scene ids across transitions).

## Look exports and pure helpers

`packages/tone/src/looks/fluid-tray.ts`:

- Types: `ToneFluidTraySurface`, `ToneFluidTrayPlacement`, `FluidTrayPhase`, `FluidTrayCopy`, `FluidTrayPanelTransform`, `FluidTrayMotionSpec`, `FluidTrayViewMotion`, `FluidTrayLookOptions`.
- Constants: `FLUID_TRAY_*` (see above).
- Functions: `resolveFluidTrayFloating`, `resolveFluidTraySurface`, `resolveFluidTrayCanDismiss`, `resolveFluidTrayShowClose`, `resolveFluidTrayShowDragHandle`, `resolveFluidTrayCanSwipeDismiss`, `shouldFluidTrayDismissBySwipe`, `resolveFluidTrayViewDirection`, `resolveFluidTrayViewOffset`, `resolveFluidTrayViewExitOffset`, `resolveFluidTrayCopy`, `resolveFluidTrayMotion`, `resolveFluidTrayPanelTransform`, `resolveFluidTrayViewMotion`, `fluidTrayLook(options)` (reactive `placement`, `isFloating`, `surface`, `maxWidth`, `locale`, `copy`, `motionState`, `motion`, `enterDurationMs`, `exitDurationMs`, `dialogStyle`, `layerStyle`, `scrimStyle`, `scrimMotionStyle(phase)`, `panelStyle`, `panelSurfaceStyle`, `inlineRootStyle`, `panelMotionStyle(phase)`, `innerStyle(showHandle)`, `handleRowStyle`, `handlePillStyle`, `headerStyle`, `headerLeftStyle`, `titleStackStyle`, `titleStyle`, `subtitleStyle`, `backButtonStyle(hovered)`, `closeButtonStyle(hovered)`, `focusVisibleStyle`, `hitSlop`, `backIconTint(hovered)`, `closeIconTint(hovered)`, `contentStyle`, `sceneStyle(exiting)`).
- `packages/tone/src/ui/fluid-tray.tsx` additionally exports `ToneFluidTray`, `ToneFluidTrayProps`, the `FluidTray` / `FluidTrayProps` aliases and a default export, and re-exports the constants, helpers and types above.
