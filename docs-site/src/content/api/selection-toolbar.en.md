---
title: Selection Toolbar
description: "ToneSelectionToolbar — Tone UI's viewport-clamped overlay glass text selection action bar on NSH (`nsh/base` `Input` and `Button`, `nsh` `Overlay`, `View` + `signal`): a selectable host View reports the selected text and box; when the trimmed selection reaches `minLength` and dragging ends, a floating glass capsule (`ToneGlass` tier floating, `md` 10pt corners, 4pt padding, 2pt gap, interactive glint) appears anchored above the selection box through `Overlay` (`placement=\"top\"`, `align=\"center\"`, `offset` default 10, `margin` 12, flipping below when there is no room); actions are 28pt-tall buttons (6pt corners, 10pt padding, 13pt/500 label, optional icon, optional `ToneKbd` shortcut, `dividerBefore` 1×16pt rule, destructive `danger-ink`/`danger-soft`, disabled dimmed 0.45); an action with `inlineInput` morphs the capsule into inline input mode (28pt back `arrow-left`, optional icon in `accent-ink`, 28pt borderless `Input` 200/240pt wide, 28pt primary Apply/Send button with `corner-down-left` glyph; Enter submits trimmed input with the selected text, Escape backs out, press-outside closes); enter/exit `opacity 0 / scale 0.96 / translateY ±5pt→∓4pt` on the snappy spring 240ms with 110ms exit, inner row swap 75ms exit, reduced 120ms, instant cuts."
order: 150
group: core
---

# Selection Toolbar

`ToneSelectionToolbar` is Tone's **viewport-clamped overlay glass text selection bar** (catalog "Selection Toolbar" 划词悬浮工具栏, export `ToneSelectionToolbar`, registry item `fluid`, source module `fluid.tsx` with `ToneFluidTray` and `ToneDynamicPill`). Tone listens to DOM `selectionchange` / `mouseup` / `keyup`, snapshots the `Range` rect as a virtual element, floats an overlay glass capsule above it via `useToneVirtualFloating` (flip + shift inside a 12pt pad), holds action buttons and morphs into an inline input (`inlineInput`) for prompts such as AI rewrite or annotation notes. On NSH, `looks/selection-toolbar.ts` holds the selection gating, copy, motion specs, inline-input geometry and styles; `ui/selection-toolbar.tsx` composes a selectable host `View` (`onSelectionChange`), NSH `Overlay` anchored to the selection box, `ToneGlass`, `Button`/`Input` (`nsh/base`), `ToneButton`, `ToneKbd`, `ToneIcon` and `signal`. Two Lucide glyphs were added for this entry: `arrow-left` and `corner-down-left` (subset now 62 icons).

`looks/selection-toolbar.ts` exports the types, constants, pure helpers and `selectionToolbarLook`; `ui/selection-toolbar.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root wrapper (`testID`) | Relative container holding the selectable host and (when shown) the overlay; extra `class` / `className` appended |
| Selectable host (`-host`) | Only when `children` is given: `View` with `selectable={!disabled}`, `onSelectionChange`, full width; reports `text`, `bounds`, `pageBounds`, `dragging` |
| Overlay | `anchor` = selection `pageBounds` (or `bounds`); `placement="top"`, `align="center"`, `offset` (default 10), `margin` 12, `closing` while exiting, `onCancel` (Escape), `onPressOutside`, `onPosition` (flips the enter/exit travel when the side changes) |
| Toolbar frame (`-bar`) | `role="toolbar"`, `aria-label` "Text selection actions" / "文本选区快捷操作"; z `tone-z-popover` (60); enter/exit transform `translateY(±5px) scale(0.96)`, exit `translateY(∓4px) scale(0.96)`; opacity 0→1; full enter on `spring(520, 38, 0.9)` over 240ms, exit 110ms on the exit curve |
| Glass capsule (`-glass`) | `ToneGlass` `tier="floating"`, `rounded="md"` (10pt corners), `interactive` (glint + press scale under full motion): `popover` fill (`#ffffffff` / `#1d1d20ff`), 1pt `tone-border` (`#e8e8ebff`) or dark `tone-border-strong` (`#3f3f44ff`), popover shadow, **layout row**: 4pt padding (`p-1`), 2pt gap (`gap-0.5`), centred; extra `style` merged last |
| Actions row (`-actions`) | Row, 2pt gap; enters `scale(0.97)` on the snappy spring; exits to `scale(0.97)` + opacity 0 over 75ms on the `out` curve |
| Action button (`-action-${id}`) | `Button` (`role="button"`, `accessibilityLabel` = label, `disabled` state): 28pt tall, `radii.sm` (6) corners, 10pt horizontal padding, 6pt gap, 13pt/500 single-line ink label; optional leading icon (caller node, `shrink-0`); optional `ToneKbd` `size="sm"` shortcut (18pt, 2pt start margin); hover fill `hover` (destructive: `danger-soft`), text ink (destructive: `danger-ink`); transition 110ms `out`; focus ring; disabled actions dimmed to 0.45 and refuse presses |
| Divider (`-divider-${id}`) | When `dividerBefore`: 1pt × 16pt `tone-border` bar, 2pt horizontal margin, hidden from accessibility |
| Inline input row (`-input-row`) | Shown when the active action has `inlineInput`: row, 6pt gap, 2pt end padding; enters `scale(0.96)` on the snappy spring, exits 75ms `out` |
| Back button (`-input-back`) | 28×28pt `Button`, `radii.sm` corners, transparent fill → `hover` on hover, 13pt `arrow-left` in `tone-text-muted` → ink on hover, focus ring, label "Back to actions" / "返回操作条" |
| Input icon (`-input-icon`) | When the action has an icon: shrink-wrapped slot in `tone-accent-ink` |
| Inline field (`-input`) | `nsh/base` `Input`: 28pt tall, width 240pt at ≥ 640pt else 200pt, 4pt horizontal padding, 13pt (16pt narrow window) ink, `faint` placeholder, `tone-control-accent` caret, transparent fill, no border, focus ring (`focusStyle`), `autoFocus`, `submitBehavior="submit"`; accessible name = placeholder |
| Submit (`-submit`) | Primary `ToneButton` (`size="sm"`, 28pt tall on desktop, 10pt padding, 6pt gap, non-shrinking) with 13pt/600 `on-primary` label and 11pt `corner-down-left` glyph; label = `submitLabel ??` 发送 / Apply; disabled while the trimmed input is empty |

## Logic, copy and behaviour

- **Constants**: `SELECTION_TOOLBAR_DEFAULT_OFFSET = 10`, `SELECTION_TOOLBAR_MARGIN = 12`, `SELECTION_TOOLBAR_PAD = 4`, `SELECTION_TOOLBAR_GAP = 2`, `SELECTION_TOOLBAR_ACTION_H = 28`, `SELECTION_TOOLBAR_ACTION_PAD_X = 10`, `SELECTION_TOOLBAR_ACTION_GAP = 6`, `SELECTION_TOOLBAR_DIVIDER_W = 1`, `SELECTION_TOOLBAR_DIVIDER_H = 16`, `SELECTION_TOOLBAR_DIVIDER_MX = 2`, `SELECTION_TOOLBAR_INPUT_BTN = 28`, `SELECTION_TOOLBAR_INPUT_ICON = 13`, `SELECTION_TOOLBAR_INPUT_H = 28`, `SELECTION_TOOLBAR_INPUT_W = 200`, `SELECTION_TOOLBAR_INPUT_W_WIDE = 240`, `SELECTION_TOOLBAR_INPUT_NARROW = 640`, `SELECTION_TOOLBAR_INPUT_PAD_X = 4`, `SELECTION_TOOLBAR_INPUT_GAP = 6`, `SELECTION_TOOLBAR_SUBMIT_H = 28`, `SELECTION_TOOLBAR_SUBMIT_PAD_X = 10`, `SELECTION_TOOLBAR_SUBMIT_ICON = 11`, `SELECTION_TOOLBAR_ENTER_SCALE = 0.96`, `SELECTION_TOOLBAR_ENTER_TRAVEL = 5`, `SELECTION_TOOLBAR_EXIT_TRAVEL = 4`, `SELECTION_TOOLBAR_ACTIONS_SCALE = 0.97`, `SELECTION_TOOLBAR_INPUT_SCALE = 0.96`, `SELECTION_TOOLBAR_SNAPPY_MS = 240`, `SELECTION_TOOLBAR_EXIT_MS = 110`, `SELECTION_TOOLBAR_INNER_EXIT_MS = 75`, `SELECTION_TOOLBAR_REDUCED_MS = 120`, `SELECTION_TOOLBAR_SNAPPY_SPRING` (520/38/0.9).
- **Selection gating** (`selectionMeetsMinLength`, `acceptSelectionText`, `resolveSelectionMinLength`, `resolveSelectionOffset`, `shouldShowSelectionToolbar`): the trimmed text must reach `minLength` (default 1); `resolveSelectionMinLength` keeps finite non-negative numbers, else 1; `resolveSelectionOffset` keeps finite non-negative numbers, else 10. The toolbar shows when enabled, the text passes, the selection is not `dragging` and a box is known (or inline input mode is active). `resolveSelectionCanSubmit(input)` is trimmed non-empty.
- **Copy** (`resolveSelectionToolbarCopy`): `zh*` → toolbar name `文本选区快捷操作`, back `返回操作条`, fallback submit `发送`, placeholder `输入{label}指令...`; otherwise `Text selection actions`, `Back to actions`, `Apply`, `{label}...`.
- **Motion** (`resolveSelectionMotion`, `resolveSelectionToolbarTravel`, `resolveSelectionInputWidth`, `selectionToolbarLook().barMotionStyle/actionsRowMotionStyle/inputRowMotionStyle`): full — toolbar 240ms snappy enter from `scale 0.96` and `translateY(+5)` (toolbar above, moving down toward the selection) or `translateY(−5)` (below), exit 110ms to `∓4pt`; rows enter from `scale 0.97` / `0.96` on the snappy spring, exit in 75ms on the `out` curve. Reduced: 120ms opacity fades, no transforms. Instant: cut. First render of an already-visible toolbar is settled.
- **Action press**: disabled actions do nothing. With `inlineInput`, the capsule morphs into input mode (input cleared, composed state reset). Otherwise `action.onSelect(text)` then `onAction(id, text)` run; with `clearOnAction` the host selection is cleared (`host.clearSelection()`) and the toolbar hides, otherwise it stays anchored to the live selection.
- **Inline input submit** (`handleSubmitInlineInput`): ignores IME composition and empty trimmed values; runs `inlineInput.onSubmit(trimmed, text)`, `action.onSelect(text)`, `onAction(id, text)`, then returns to actions and clears selection state (and clears the host selection when `clearOnAction`).
- **Keyboard / dismissal**: Enter in the field submits; Escape in the field (bound with `keymap.bind("escape", …, { when: "always", forFocus: true })` while input mode is up) leaves input mode back to the actions row keeping the same anchor; Escape at toolbar level (Overlay `onCancel`) or a press outside while in input mode dismisses input mode and clears the selection state. Actions are focusable `Button`s (Enter / Space press).
- **NSH deviations**: there is no DOM selection or range rect — the component owns a selectable host wrapper (`children`) or accepts an external `selection` snapshot `{ text, pageBounds, dragging }`; `containerRef` is accepted for parity only; no `window.getSelection` / `mouseup` / `keyup` listeners and no `raf` coalescing (NSH `onSelectionChange` fires as the selection changes, and `dragging` suppresses mid-drag display); a press on a toolbar `Button` cannot `preventDefault` a browser range clear, so an empty selection event is honoured after a 150ms grace window that an action press cancels; `pointerdown` outside handling is replaced by `Overlay` `onPressOutside` (closing in both modes); the inner row swap animates only the entering row (no exiting ghost row); `TonePortal` is replaced by `Overlay`; haptics/sound are not built; `clearOnAction` clears via the host `ViewRef.clearSelection()`; `class` / `className` / `testID` / `style` / `selection` are NSH additions.

## Accessibility

- The toolbar frame is a `toolbar` role named "Text selection actions" / "文本选区快捷操作"; each action is a `Button` (`role="button"`) labelled by its visible label and exposes disabled state; the shortcut chip is plain text; dividers are hidden from accessibility (`accessibilityElementsHidden`).
- In inline input mode the field is an `Input` named by its placeholder ("New title", "Ask about this...", "Rename..."), the back button is labelled "Back to actions" / "返回操作条", and the submit button is labelled `submitLabel` (default "Apply" / "发送") with disabled state while the input is empty.
- The selectable host lets native selection gestures work; the toolbar is an `Overlay`, so `onPressOutside` / `onCancel` give pointer-outside and Escape dismissal. Focus rings are drawn on actions, the back button, the field and the submit button.

## API — `ToneSelectionToolbar`

| Prop | Type | Notes |
|---|---|---|
| `actions` | `ReadonlyArray<ToneSelectionAction>` | Action buttons: `{ id, label, icon?, shortcut?, dividerBefore?, destructive?, disabled?, onSelect?, inlineInput? }` |
| `onAction` | `(actionId: string, selectedText: string) => void` | Unified action callback (also called after inline input submit) |
| `selection` | `ToneSelectionSnapshot \| null` | NSH addition: externally drive the selection (`{ text, pageBounds: { origin, size }, dragging? }`) instead of wrapping selectable `children` |
| `containerRef` | `unknown` | Accepted for parity only; not used |
| `minLength` | `number = 1` | Minimum trimmed characters before showing the toolbar |
| `offset` | `number = 10` | Gap (points) between the selection box and the toolbar |
| `disabled` | `boolean = false` | Disable selection tracking (toolbar never shows) |
| `clearOnAction` | `boolean = false` | Clear the host selection after an action or inline submit |
| `locale` | `string` | Copy locale (`zh*` → Chinese); default NSH `locale()` |
| `class` / `className` | `string` | Extra classes on the root wrapper |
| `style` | `ViewStyle` | Extra style merged over the capsule's layout row |
| `testID` | `string` | Root test ID; suffixes below |
| `children` | `JSX.Element \| JSX.Element[]` | Selectable content the toolbar observes (omit when using `selection`) |

### testID suffixes

- Root wrapper: the bare `testID`.
- Selectable host (when `children` is given): `-host`.
- Toolbar: `-bar` (frame, `role="toolbar"`), `-glass` (ToneGlass capsule), `-actions`, `-action-${id}`, `-divider-${id}` (when `dividerBefore`), `-shortcut-${id}` (when `shortcut`).
- Inline input mode: `-input-row`, `-input-back`, `-input-icon` (when the action has an icon), `-input`, `-submit`.

## Look exports and pure helpers

`packages/tone/src/looks/selection-toolbar.ts`:

- Types: `ToneSelectionToolbarPlacement`, `FluidSelectionInlineInputCopy`, `FluidSelectionMotionSpec`, `FluidSelectionLookOptions`.
- Constants: `SELECTION_TOOLBAR_*` (see above).
- Functions: `resolveSelectionToolbarCopy`, `selectionMeetsMinLength`, `acceptSelectionText`, `resolveSelectionMinLength`, `resolveSelectionOffset`, `shouldShowSelectionToolbar`, `resolveSelectionMotion`, `resolveSelectionToolbarTravel`, `resolveSelectionInputWidth`, `resolveSelectionCanSubmit`, `selectionToolbarLook(options)` (reactive `placement`, `copy`, `dark`, `motion`, `barStyle`, `actionsRowStyle`, `inputRowStyle`, `actionButtonStyle(destructive, disabled)`, `actionHoverStyle(destructive, disabled)`, `actionLabelStyle(destructive)`, `actionIconTint(destructive)`, `shortcutStyle`, `dividerStyle`, `backButtonStyle(hovered)`, `backIconTint(hovered)`, `inputIconSlotStyle`, `inputIconTint`, `inputStyle(windowWidth)`, `inputFocusStyle`, `submitButtonStyle`, `submitTextStyle`, `submitIconTint`, `focusVisibleStyle`, `barMotionStyle(phase, placement)`, `actionsRowMotionStyle(phase)`, `inputRowMotionStyle(phase)`, `overlayChildStyle`, `safeAreaBottom`, `rtl`).
- `packages/tone/src/ui/selection-toolbar.tsx` additionally exports `ToneSelectionToolbar`, `ToneSelectionToolbarProps`, `ToneSelectionAction`, `ToneSelectionInlineInput`, `ToneSelectionSnapshot`, `ToneSelectionBox`, the `SelectionToolbar` / `SelectionToolbarProps` aliases and a default export, and re-exports the constants, helpers and types above.
