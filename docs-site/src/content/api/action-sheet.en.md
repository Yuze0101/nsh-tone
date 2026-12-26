---
title: Action Sheet
description: "ToneActionSheet — Tone UI's bottom action sheet on NSH `nsh/base` `Sheet` and `Button` (bucket A): a bottom paper (`popover` fill, 1pt top `tone-border` light / `tone-border-strong` dark edge, `radii.xl` 22pt top-only continuous corners, `shadowPopover`, at most 672pt wide, 85% of the window tall) holding a 36×4pt `tone-border-strong` grabber pill, an optional header (15pt/600 ink title, 14pt muted description, ghost `x` close button, 1pt `tone-border` bottom rule) and a scrolling body: the action group (1pt `tone-border`, `radii.lg` 16pt continuous corners, `surface` fill, clipped) of full-width 48pt-min buttons — 16×12pt padding, 10pt gap, a 16pt icon and a 15pt/500 label in ink (`tone-danger-ink` when destructive), hairline `tone-border-subtle` dividers between rows, `tone-hover` on hover, `tone-active` while pressed, 0.45 dim and no presses when disabled — plus the Cancel button (secondary paper: `surface`, 1pt `tone-border-strong`, `shadowXs`, `radii.md` 10pt corners, 46pt min height, 15pt/600 ink label 取消 / Cancel). Without `contained` it is a modal `nsh/base` `Sheet` (`side=\"bottom\"`, centred, 672pt cap) with its own slide/fade motion, `tone-scrim` backdrop, focus trap/return, Escape/back/backdrop dismissal and dialog naming; with `contained` it fills the nearest positioned ancestor (an `absolute` layer at `tone-z-dock` 40 over a `tone-scrim` backdrop): the panel slides up from 100% (opacity 0.92 → 1) over the 300ms drawer curve and exits to 100% (opacity 0.85) over 220ms `exitSpatial` while the backdrop fades in over 220ms `out` and out over 110ms `exit` before unmounting; reduced motion fades opacity only over 120ms, instant cuts. Escape (through NSH `keymap`) and a backdrop press call `onClose`. Picking an enabled action calls `onClose()` then `onSelect()`."
order: 156
group: core
---

# Action Sheet

`ToneActionSheet` is Tone's **bottom action sheet** (catalog "Action Sheet" 底部操作表, export `ToneActionSheet`, registry item `mobile`, source module `mobile.tsx`). Tone renders its content inside `ToneSheet side="bottom"` (or inline in the nearest `relative` ancestor when `contained`): a `space-y-2.5` column holding a `divide-y` + `tone-radius-lg` + `border` + `surface` action group of `<button>` rows (min height 48pt, centred, `gap-2.5`, `px-4 py-3`, `font-medium`, 15pt base size, `--tone-ink` / destructive `--tone-danger-ink`, `hover` fill, `active` fill, disabled 40% + `cursor-not-allowed`, optional 16pt leading icon, `truncate` label) and a full-width `ToneButton variant="secondary" size="lg"` Cancel (min height 46pt, `font-semibold`); destructive picks fire Tone's warning haptic, then the sheet closes and the action runs. On NSH, `looks/action-sheet.ts` holds the constants, copy / bottom-padding / motion resolvers and `actionSheetLook`; `ui/action-sheet.tsx` composes `View`, `Scroll`, `nsh/base` `Sheet` and `Button`, `ToneButton`, `ToneIcon` and `signal`. One Lucide icon was added for the demo's Archive action: `archive` (subset now 68 icons).

`looks/action-sheet.ts` exports the types, constants, helpers and `actionSheetLook`; `ui/action-sheet.tsx` renders the component and re-exports them. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Panel paper (modal: `-root`; contained: `-panel`) | `popover` fill (`#ffffffff` light / `#1d1d20ff` dark), 1pt top edge (`tone-border` `#e8e8ebff` light / `tone-border-strong` `#3f3f44ff` dark), `radii.xl` 22pt top-only continuous corners, `shadowPopover` (`0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c` light; `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057` dark), `overflow: hidden`, height cap 86% contained / 85% floating, `maxWidth: 672` when floating; default `width: "100%"` inside the contained layer |
| Contained layer (bare `testID`) | `position: absolute` filling the relative ancestor (`left/right/top/bottom: 0`), `zIndex: tone-z-dock` (40), `flexDirection: row`, `alignItems: flex-end`, `justifyContent: center` |
| Contained backdrop (`-backdrop`) | Absolute fill, `tone-scrim` (`#09090b3d` light / `#00000094` dark), `backdropStyle` appends; a press calls `onClose`; hidden from accessibility |
| Contained panel (`-panel`) | `role="dialog"`, named by the non-empty `title`, else 操作表 / `Action sheet`; carries the slide/exit motion style by phase; inside sits `-handle-area` (36 wide, 10pt top / 4pt bottom padding, `alignSelf: center`, holding the `-handle` 36×4pt pill with 9999 corners in `tone-border-strong`) and the body column `-root` |
| Modal `Sheet` | `nsh/base` `Sheet` (`side="bottom"`, `autoFocus={false}`, `closeOnEscape`, `closeOnBackdropPress`, `closeOnSwipe={false}`): the popup style is `maxWidth: 672`, `width: "100%"`, `marginHorizontal: "auto"`, column, `flexShrink: 1` (no fill); the paper lives on `-root` (`modalPaperStyle`, as above, 85% floating cap); the base grabber uses `handleAreaStyle` with the `handleStyle` pill and is named 操作表手柄 / `Action sheet handle`; backdrop `tone-scrim`; `onOpenChange` closing calls `onClose`; dialog name as above |
| Body column (`-root`) | `position: relative` (inside the popup when modal), column, `flexShrink: 1`, `minHeight: 0`, `overflow: hidden` |
| Header (`-header`, when `title` or `description` is given) | Row, top-aligned, `justifyContent: space-between`, 12pt gap, non-shrinking, 1pt `tone-border` bottom rule, 20pt sides, 8pt top / 12pt bottom; `-header-copy` (`flexGrow: 1`, `flexShrink: 1`, `minWidth: 0`, 2pt gap); `-title` base 15pt / 600 ink, `letterSpacing −0.015em` (−0.225pt), single line ellipsis; `-description` caption 14pt muted (`#505056ff` / `#b4b4baff`), 1.75 leading; `-close` ghost `icon-sm` `x` button named 关闭操作表 / `Close action sheet` |
| Floating close without header (`-close-slot` / `-close`) | `-close-slot` absolutely placed at the top end corner, `12pt` inset (`end: 12, top: 12, zIndex: 20`), holding the same ghost `x` button |
| Scrolling body (`-body`) | `Scroll` (scrollbar hidden, `bounces={false}`) shrinking inside the height cap (`-body` viewport `flexShrink: 1, minHeight: 0`); content 10pt gap, 20pt start padding, end padding 20pt with header / 56pt without, 16pt top padding, bottom padding `max(16, safe-area bottom, keyboard height)` |
| Action group (`-group`) | `overflow: hidden`, `radii.lg` 16pt continuous corners, 1pt `tone-border`, `surface` fill (`#ffffffff` light / `#171719ff` dark) |
| Action row (`-action-<id>`) | `Button`: full width, row centred, 10pt gap, 48pt min height, 16×12pt padding, transparent fill, content `-action-content` (row centred, 10pt gap, `maxWidth: 100%`); rows after the first take a 1pt `tone-border-subtle` top divider (`#09090b0e` light / `#ffffff0f` dark); enabled rows fill `tone-hover` on hover and `tone-active` while pressed with a `background-color, color` 110ms `out` transition; disabled rows sit at `opacity: 0.45`, take no hover/press fill and refuse presses; `-action-<id>-icon` is a 16×16 slot: bundled Lucide names draw a 16pt `ToneIcon` (stroke 1.5, absolute, ink / `tone-danger-ink` when destructive), custom nodes render as given; `-action-<id>-label` is base 15pt / 500, ink or `tone-danger-ink` (`#bf2328ff` light / `#ff9592ff` dark), single line ellipsis, shrinkable |
| Cancel button (`-cancel`, label `-cancel-label`) | Secondary paper button: full width, row centred, 46pt min height, 20pt sides, `radii.md` 10pt continuous corners, 1pt `tone-border-strong`, `surface` fill, `shadowXs`; `tone-hover` on hover, `tone-active` + `scale: 0.98` while pressed; label base 15pt / 600 ink, centred, single line; named by the resolved Cancel copy |
| Focus halo | `focusVisibleStyle` on actions and Cancel is `focusRing()` |

## Logic and behaviour

- **Constants**: `ACTION_SHEET_GAP = 10`, `_MAX_WIDTH = 672`, `_ACTION_MIN_HEIGHT = 48`, `_ACTION_PAD_X = 16`, `_ACTION_PAD_Y = 12`, `_ACTION_GAP = 10`, `_ICON_SIZE = 16`, `_DISABLED_OPACITY = 0.45`, `_CANCEL_MIN_HEIGHT = 46`, `_CANCEL_PAD_X = 20`, `_PRESS_SCALE = 0.98`, `_TRANSITION_MS = 110`, `_PANEL_PAD_X = 20`, `_BODY_PAD_TOP = 16`, `_BODY_MIN_PAD_BOTTOM = 16`, `_BODY_CLOSE_END_PAD = 56`, `_HEADER_PAD_TOP = 8`, `_HEADER_PAD_BOTTOM = 12`, `_HEADER_GAP = 12`, `_HEADER_COPY_GAP = 2`, `_CLOSE_INSET = 12`, `_HANDLE_W = 36`, `_HANDLE_H = 4`, `_HANDLE_RADIUS = 9999`, `_HANDLE_PAD_TOP = 10`, `_HANDLE_PAD_BOTTOM = 4`, `_HANDLE_PAD_X = 32`, `_CONTAINED_MAX_HEIGHT = "86%"`, `_FLOATING_MAX_HEIGHT = "85%"`, `_HEADING_TRACKING = -0.015`, `_DESCRIPTION_LEADING = 1.75`.
- **Copy resolvers**: `resolveActionSheetCancelLabel(cancelLabel, locale)` (explicit value wins even when empty; else `zh*` → 取消 / `Cancel`), `resolveActionSheetCloseLabel(locale)` (关闭操作表 / Close action sheet), `resolveActionSheetHandleLabel(locale)` (操作表手柄 / Action sheet handle), `resolveActionSheetLabel(title, locale)` (non-empty title first, else 操作表 / Action sheet).
- **Bottom padding**: `actionSheetBodyPaddingBottom(safeBottom, keyboardHeight)` = `max(16, safe bottom, keyboard height)` (non-finite values ignored); `ui` reads NSH `safeArea().bottom` and `keyboardFrame()?.height` reactively.
- **Motion**: `resolveActionSheetMotion(state)` returns `{ reduced, instant, enterMs, exitMs, backdropEnterMs, backdropExitMs }`: normal `300 / 220 / 220 / 110` (`tone-dur-sheet`, `tone-dur-surface`, `tone-dur-surface`, `tone-dur-micro`); reduced `120` for all; instant `0` for all.
- **Look** (`actionSheetLook(options)`): reactive `contained`, `hasHeader`, `title`, `description`, `cancelLabel`, `closeLabel`, `handleLabel`, `dialogLabel`, `layerStyle`, `backdropStyle`, `sheetBackdropStyle`, `panelStyle`, `modalPanelStyle`, `modalPaperStyle`, `motion`, `exitDurationMs`, `panelMotionStyle(phase)`, `backdropMotionStyle(phase)`, `rootStyle`, `handleAreaStyle`, `handleStyle`, `headerStyle`, `headerCopyStyle`, `titleStyle`, `descriptionStyle`, `closeSlotStyle`, `bodyScrollStyle`, `bodyContentStyle`, `groupStyle`, `actionStyle(state)`, `actionHoverStyle(state)`, `actionActiveStyle(state)`, `actionContentStyle`, `actionIconStyle`, `actionIconTint(state)`, `actionLabelStyle(state)`, `cancelStyle`, `cancelHoverStyle`, `cancelActiveStyle`, `cancelTextStyle`, `focusVisibleStyle`; extra `style` merges last on the paper, `backdropStyle` appends over the scrim.
- **Contained phase machine**: mounts at `entering` (a frame later, 16ms, `shown`; instant 0ms), closes through `exiting` and unmounts after `exitDurationMs` at `hidden`. `hidden` → `{ opacity: 0 }`; entering is `translateY(100%)` + opacity 0.92 over 300ms `cubic-bezier(0.32, 0.72, 0, 1)` on `opacity, transform`; `shown` is `opacity: 1`, `translateY(0%)`; exiting is `translateY(100%)` + opacity 0.85 over 220ms `cubic-bezier(0.55, 0, 1, 0.45)`; reduced motion transitions `opacity` only over 120ms `out`; instant cuts `opacity` in 0ms linearly. Backdrop enters from `opacity: 0` to 1 over 220ms `out` and exits to 0 over 110ms `exit`; reduced 120ms `out`; instant 0ms.
- **Interaction**: choosing an enabled action calls `onClose()` and then `onSelect()` (inside `untracked` so it runs once); disabled actions refuse presses (`ERR_NSH_TEST_DISABLED` in tests) without closing or logging. Cancel, the header or floating close button, modal Escape/back/backdrop press, and contained backdrop press / Escape (`keymap.bind("escape", …, { when: "always", overFocused: true })` while mounted) all call `onClose`. The modal passes `autoFocus={false}` so the sheet does not grab focus on open.
- **NSH deviations**: action rows and Cancel are `nsh/base` `Button`s (press/keyboard activation/disabled semantics built in) styled by `hoverStyle` / `activeStyle` instead of CSS `:hover` / `:active`; disabled opacity 0.45 (audit floor) rather than Tone's 40%; Tone's warning haptic for destructive picks is not played (the library does not import `nsh/mobile`, TONE-024); the contained mode is a `View` absolute layer with a `tone-scrim` backdrop of our own (Tone reuses the inline ToneSheet's `AnimatePresence` + `motion.div` drag) with no downward drag dismissal; the modal `Sheet` delegates slide/fade, drag (this component turns `closeOnSwipe` off), focus trap and dialog role to `nsh/base` `Sheet`; no `data-tone-glass-*` attributes; `class` / `className` / `testID` / `style` / `backdropStyle` / `locale` are NSH additions.

## Accessibility

- Modal and contained panels are `dialog`s named by the non-empty `title` (操作表 / `Action sheet` without one); the modal base keeps focus inside and returns it on close; the contained backdrop is unnamed and hidden from accessibility.
- Each action row is a `button` named by its label text; disabled rows report `disabled`; destructive rows keep the same readable name.
- Cancel is a `button` named by the Cancel copy (取消 / Cancel or `cancelLabel`); the close button is named 关闭操作表 / `Close action sheet`; the modal grabber is an `adjustable` named 操作表手柄 / `Action sheet handle`.
- Actions and Cancel carry the focus halo; the modal base tabs within the panel and closes on Escape/back.

## API — `ToneActionSheet`

| Prop | Type | Notes |
|---|---|---|
| `open` | `boolean` | Controlled visibility |
| `onClose` | `() => void` | Close requested: Cancel, close button, Escape/back, a backdrop press, or an action was picked |
| `title` | `string` | Header title; also the dialog's accessible name when non-empty |
| `description` | `string` | Supporting copy under the title |
| `actions` | `ReadonlyArray<ToneActionSheetItem>` | Rows in order: `id`, `label`, optional `icon` (bundled Lucide name or node), `destructive`, `disabled`, `onSelect` |
| `cancelLabel` | `string` | Cancel label (default 取消 / Cancel) |
| `contained` | `boolean = false` | Render inside the nearest positioned ancestor (absolute layer + `tone-scrim`) instead of a modal `Sheet` |
| `locale` | `string` | Locale for built-in copy (`zh*` → Chinese) |
| `class` / `className` | `string` | Extra classes (modal popup) |
| `testID` | `string` | Panel test id; suffixes below |
| `style` | `ViewStyle` | Extra paper style merged last (contained panel or modal `-root`) |
| `backdropStyle` | `ViewStyle` | Extra style over the `tone-scrim` backdrop |

### testID suffixes

- Contained: the bare `testID` is the absolute layer; `-backdrop` backdrop; `-panel` panel; `-handle-area` / `-handle` grabber area and pill; `-root` body column; `-header` / `-header-copy` / `-title` / `-description`; `-close-slot` (no header) and `-close`; `-body`; `-group`; `-action-<id>` / `-action-<id>-icon` / `-action-<id>-label`; `-cancel` / `-cancel-label`.
- Modal: `testID` is given to the base `Sheet` (its resulting root is not addressable by ID); content suffixes: `-root` (paper), `-header`, `-header-copy`, `-title`, `-description`, `-close-slot`, `-close`, `-body`, `-group`, `-action-<id>`, `-action-<id>-icon`, `-action-<id>-label`, `-cancel`, `-cancel-label`.

## Look exports and pure helpers

`packages/tone/src/looks/action-sheet.ts`:

- Types: `ActionSheetPhase`, `ActionSheetItemState`, `ActionSheetMotionSpec`, `ActionSheetLookOptions`, `ActionSheetLook`.
- Constants: `ACTION_SHEET_*` (above).
- Functions: `resolveActionSheetCancelLabel`, `resolveActionSheetCloseLabel`, `resolveActionSheetHandleLabel`, `resolveActionSheetLabel`, `actionSheetBodyPaddingBottom`, `resolveActionSheetMotion`, `actionSheetLook(options)`.
- `packages/tone/src/ui/action-sheet.tsx` additionally exports `ToneActionSheet`, `ToneActionSheetProps`, `ToneActionSheetItem`, the `ActionSheet` / `ActionSheetProps` / `ActionSheetItem` aliases and a default export, and re-exports the constants, helpers and types above.

## Icon subset

Lucide `archive` (lucide-static 1.96.0) was added for the demo's Archive action; `theme/icons/lucide/` and the generated files were rebuilt to 68 icons / 42 native keys. The component itself uses the existing `x` (close) and, in the demo, `copy`, `archive`, `trash`, `lock`, `send`, `download`, `globe`, `check`.

## Verification

- Component tests `tests/components/action-sheet.test.tsx` (5 NSH tests): constants / copy / bottom padding / motion / every look style; contained light geometry (338×438 layer in a 340×440 relative frame, bottom-aligned panel, 1pt top edge and `popover` paper, `radii.xl` top corners, 36×4 pill, header 8/12 with 1pt rule, 298-wide group, 48pt rows and dividers, disabled 0.45, `danger-ink`, 46pt Cancel with `radii.md` / `shadowXs`); contained interactions (pick closes then selects, disabled refuses, hover fill, Cancel/close/backdrop/Escape close, Chinese copy); modal (centred 672 cap, dialog and grabber names, row geometry, Escape/Cancel/pick close, floating close button without header and 56pt end padding, custom `cancelLabel`); dark tokens and reduced motion.
- Screenshots: `docs/screenshots/action-sheet/light.png`, `dark.png` (800×578).
- Demo: `gallery/src/demos/action-sheet.tsx` (340×380 file-card stage: grid backdrop band, file info, Actions and Open as modal sheet triggers, last-action line; `demo-acts-` prefix) with two interaction tests in `gallery/App.test.tsx`; `docs/screenshots/gallery/{light,dark}.png` (1100×40100).
- Docs: `docs-site/src/content/api/action-sheet.{zh,en}.md`.
