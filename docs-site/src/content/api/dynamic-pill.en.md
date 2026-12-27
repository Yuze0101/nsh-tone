---
title: Dynamic Pill
description: "ToneDynamicPill — Tone UI's Dynamic-Island-style morphing status capsule on NSH Views (`nsh/base` View, `Button`, `nsh` Overlay, `signal`): a floating paper capsule (pill corners, 1pt `tone-border` / dark `tone-border-strong`, popover shadow) holding a 20pt status glyph (14pt accent spinner while loading, 18pt `success-soft`/`danger-soft` badge with `check` / `circle-alert`, 8pt muted idle dot or custom icon), a 13pt/500 heading-tracked label, inline detail and mono percentage, a 2pt hairline progress bar (accent / success / danger), an optional `1/N` queue pager (20pt prev/next) and trailing action; when expandable it morphs to a 360pt `xl`-corner card revealing a 16/12/14pt panel with detail + mono percent, 2pt progress bar, expanded content and the task queue list (current row highlighted); Escape collapses; enter/exit `opacity 0 / scale 0.94 / translateY ∓6pt` (6pt gentle spring in, 110ms exit), 220ms progress scaleX, 120ms reduced, instant cuts; `position=\"top\" | \"bottom\"` anchors in an `Overlay` (z 70, 14/16pt safe-area insets) and `autoDismissMs` dismisses collapsed non-hovered idle / success pills."
order: 149
group: core
---

# Dynamic Pill

`ToneDynamicPill` is Tone's **Dynamic-Island-style morphing status capsule** (catalog "Dynamic Pill" 灵动状态胶囊, export `ToneDynamicPill`, registry item `fluid`, source module `fluid.tsx` with `ToneFluidTray` and `ToneSelectionToolbar`). Tone builds it with motion/react `AnimatePresence`, `ToneGlass` (`tier="floating"`), `ToneCollapse`, `ToneSpinner`, `ToneButton` and Lucide glyphs; on NSH, `looks/dynamic-pill.ts` holds the status glyphs, copy, queue math, progress tokens, motion specs and style helpers, and `ui/dynamic-pill.tsx` composes `View`, `Button` (`nsh/base`), `Overlay`, `ToneSpinner`, `ToneCollapse`, `ToneIcon` and `signal`. One Lucide glyph was added for the queue pager: `chevron-up` (subset now 60 icons).

`looks/dynamic-pill.ts` exports the types, constants, pure helpers and `dynamicPillLook`; `ui/dynamic-pill.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Pill root (`testID`) | Floating paper: `popover` fill (`#ffffffff` / `#1d1d20ff`), 1pt `tone-border` (`#e8e8ebff`) or dark `tone-border-strong` (`#3f3f44ff`), popover shadow (`0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c` light; `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057` dark), continuous corners: pill 9999 when collapsed, `radii.xl` (22) and `width: 360` (max 100%) when expanded, transitioning `border-radius` over 160ms `out`; extra `style` merged last; full-motion enter/exit transform `translateY(±6px) scale(0.94)` |
| Inner clip | `overflow: hidden` with the same corner radius as the pill (pill when collapsed, `radii.xl` when expanded) so the progress hairline and panel follow the corners |
| Row (`-row`) | `role="status"`, `aria-live="polite"`; row centred, 8pt gap, 16×10pt padding; the capsule is 40pt tall without progress (399×44 for the queue host) and 42pt with the 2pt hairline (148pt wide for the plain idle pill) |
| Toggle (`-toggle`) | `Button` filling the remaining width (row, centred, 8pt gap, clipping): status glyph container, label, optional inline detail (hidden when expanded), optional mono percent (hidden when expanded), optional 13pt `chevron-down` chevron pushed to the end (rotates 180° with the snappy spring; hidden when nothing can expand); disabled and unlabelled when not expandable; `accessibilityLabel` `Expand status details` / `Collapse status details` (zh 展开/收起状态详情) and `expanded` state when expandable |
| Status glyph (`-glyph`) | 20pt circle: loading → 14pt accent `ToneSpinner`; success → 18pt `success-soft` (`#eef8f3`) circle with 11pt `check` in `success-ink`; error → 18pt `danger-soft` (`#fdf1f2`) circle with 12pt `circle-alert` in `danger-ink`; idle → optional custom icon in `text-secondary`, else 8pt muted dot (`-idle-dot`) |
| Label (`-label`) | `text.sm` (13pt) / 500 ink, heading tracking `−0.015em` (line 18), single line, shrinkable |
| Inline detail (`-detail`) | `text.sm` 13pt tabular muted, single line; shown only while collapsed |
| Inline percent (`-percent`) | `text.sm` 13pt tabular muted mono; shown while a progress value exists and collapsed |
| Hairline progress (`-hairline`, `-progress-fill`) | Collapsed only: 2pt `tone-border-subtle` track, full inner width; fill `scaleX(percent / 100)` from `left center` (`right center` in RTL), colour `tone-accent` (loading / idle), `tone-success`, `tone-danger`; transition `transform` 220ms `out` (120ms reduced, none instant) |
| Queue pager (`-queue-pager`) | Only when the queue has more than one item: row 4pt gap, 1pt `tone-border-subtle` left divider with 6pt start padding; `-queue-chip` (`1/N` mono 13pt/500 secondary on `subtle`, 6pt corners, 6×2pt padding); 20×20pt `-queue-prev` (`chevron-up`) / `-queue-next` (`chevron-down`) buttons (6pt corners, `hover` fill + ink on hover, focus ring, labels Previous/Next task or 上一个/下一个任务); pressing wraps along the queue |
| Trailing action (`-action`) | When `action` (or the active queue item's action) is set: shrink-wrapped slot after the pager |
| Expanded panel (`-panel`, `-panel-body`) | Inside `ToneCollapse` (height/opacity reveal): 1pt `tone-border-subtle` top rule, 16 / 12 / 14pt padding, 10pt gaps. Summary row (`-panel-summary`, space-between, 6pt gap): `-panel-detail` 13pt tabular muted (single line) and `-panel-percent` 13pt/500 secondary mono pushed to the end; `-panel-progress` `role="progressbar"` with `accessibilityValue { min: 0, max: 100, now, text: "N%" }` and the same 2pt rounded track + scaleX fill (`-panel-progress-fill`); `-expanded-content` 13pt secondary text or custom node; queue section (`-queue`): 1pt top rule 10pt above, `-queue-title` 13pt/500 muted `Task Queue (N)` / `任务队列 (N)`, `-queue-list` (max height 176pt): one `-queue-row-${id}` `Button` per item (row, 8pt gap, 8×6pt padding, `radii.md` corners, 1pt border; current: `tone-border` + `selected` fill, hover: `hover` fill; `selected` state; accessible name `label[ detail][ N%]`), each with a 16pt compact status glyph, 13pt/500 ink label, optional 13pt muted detail and optional mono percent |

## Logic, copy and behaviour

- **Progress** (`clampDynamicPillProgress`): `undefined` / non-finite → no progress; otherwise rounded and clamped 0–100. **Expansion** (`canDynamicPillExpand`): expanded content, a detail, a progress value or a queue with more than one item allows expanding; otherwise the toggle is disabled and no chevron shows.
- **Queue** (`resolveDynamicPillQueueIndex`, `wrapDynamicPillQueueIndex`, active queue item): when a queue is given, the active item (controlled `activeQueueId` looked up by id, missing → first; otherwise an uncontrolled index clamped to the queue) overrides status / label / detail / progress / expanded content / action. Prev/next wrap modulo the queue length; a row press selects that index. Changing the item calls `onActiveQueueChange(id)` (controlled id stays with the caller).
- **Dismissal** (`isDynamicPillDismissibleStatus`, `shouldDynamicPillAutoDismiss`): a countdown runs only for `success` / `idle`, when `autoDismissMs` is finite and positive, the pill is collapsed, not hovered and not already dismissed; firing marks the pill dismissed and calls `onDismiss`. A change of effective status, active item id, queue length or primitive label re-surfaces a dismissed pill. Dismissed pills unmount after the exit duration.
- **Progress tokens** (`resolveDynamicPillProgressToken`): error → `tone-danger`, success → `tone-success`, otherwise `tone-accent`.
- **Copy** (`resolveDynamicPillCopy`): `zh*` → `展开状态详情` / `收起状态详情` / `上一个任务` / `下一个任务` / `任务队列 (N)`; otherwise the English strings above.
- **Motion** (`resolveDynamicPillMotion`, `resolveDynamicPillTransform`, `dynamicPillLook().pillMotionStyle(phase)`, `progressFillStyle`, `chevronStyle`): enter `opacity 0 → 1` from `translateY(±6px) scale(0.94)` on the gentle spring (320/34/1) over 370ms; exit to the same transform in 110ms on the `exit` curve; reduced motion fades opacity over 120ms with no transform; instant cuts; progress `transform` over 220ms `out`; radius over 160ms; chevron rotation on the snappy spring (520/38/0.9). Phases: `hidden` → `entering` → `shown` → `exiting` → `hidden`.
- **Positions** (`position`): `inline` (default) renders in flow; `top` / `bottom` render inside an NSH `Overlay` layer (`-layer`) pinned `top: max(14, safe-area top)` or `bottom: max(16, safe-area bottom)`, `left: 0`, `right: 0`, centred, 16pt gutters, `zIndex: tone-z-toast` (70), `pointerEvents: "box-none"`.
- **Escape**: while expanded and not dismissed, hooking `keymap.bind("escape")` again collapses the panel (after removing the bound keymap when collapsed or dismissed).
- **NSH deviations**: motion/react `AnimatePresence` and motion spans are replaced by NSH `signal` phases + `pillMotionStyle` transitions and the `ToneCollapse` height reveal; the status glyph crossfade/scale swap is not animated (the glyph updates in place); `useModalStack` z-index stacking for multiple expanded pills is not built (Escape collapse uses `keymap.bind`); `TonePortal` is replaced by `Overlay`; haptics/sound triggers are not built (no audio layer on the pill); the narrow-screen hiding of the inline detail is not implemented (the detail stays inline and shrinks); the `sm:inline-block` breakpoint is not modelled; `ToneGlass` glint/press scale is not layered (the pill root itself carries the floating paper and border transition); empty queue rows are not interactively focusable for accessibility ordering beyond each row's own `Button`; `class` / `className` / `testID` / `style` / `locale` default NSH `locale()` are NSH additions.

## Accessibility

- The capsule row is a `status` live region (`role="status"`, `accessibilityLiveRegion="polite"`), so status text changes are announced politely.
- The expanding area is a `button` with `accessibilityLabel` "Expand status details" / "Collapse status details" (zh 展开/收起状态详情) and `expanded` state; when nothing can expand it is disabled and has no label, and its text names it. The loading spinner is a `progressbar` (busy) inside the row; success/error badges are decorative glyphs; the idle dot/icon carries no role.
- The expanded progress bar is a `progressbar` named "Progress" / "进度" with `accessibilityValue` text `N%`. Queue pager buttons are labelled "Previous task" / "Next task" (zh 上一个任务 / 下一个任务) and have focus rings. Queue rows are buttons with `selected` for the current task and names `label[ detail][ N%]`.
- The queue pager, chevron, hairline progress and fill are decorative (no labels) or hidden from accessibility; the trailing action is whatever the caller renders.

## API — `ToneDynamicPill`

| Prop | Type | Notes |
|---|---|---|
| `status` | `"idle" \| "loading" \| "success" \| "error"` | Operational status reflected by the leading glyph and progress colour |
| `label` | `string` | Compact primary label |
| `detail` | `string` | Optional secondary metadata; enables expanding when set |
| `icon` | `JSX.Element` | Optional custom icon for `idle` status instead of the dot |
| `queue` | `ReadonlyArray<ToneDynamicPillQueueItem>` | Multi-task queue (`{ id, status, label, detail?, progress?, expandedContent?, action? }`): shows the pager, overrides content with the active item and lists the tasks when expanded |
| `activeQueueId` | `string` | Controlled active queue id (missing id → first) |
| `onActiveQueueChange` | `(id: string) => void` | Called when the active queue item changes |
| `progress` | `number` | 0–100 progress: 2pt hairline + mono percentage; allows expanding |
| `autoDismissMs` | `number` | Countdown for collapsed, non-hovered `success` / `idle` pills |
| `onDismiss` | `() => void` | Called when the countdown fires |
| `expanded` | `boolean` | Controlled expanded state |
| `defaultExpanded` | `boolean = false` | Initial expanded state when uncontrolled |
| `onExpandedChange` | `(expanded: boolean) => void` | Called on expand/collapse (toggle or Escape) |
| `expandedContent` | `JSX.Element \| string` | Detail content revealed when expanded |
| `action` | `JSX.Element` | Trailing action inside the capsule |
| `position` | `"top" \| "bottom" \| "inline" = "inline"` | In-flow or viewport-anchored through `Overlay` |
| `locale` | `string` | Copy locale (`zh*` → Chinese); default NSH `locale()` |
| `class` / `className` | `string` | Extra classes appended after the look's |
| `testID` | `string` | Root test ID; suffixes below |
| `style` | `ViewStyle` | Extra pill style merged last |

### testID suffixes

- Layer (floating positions only): `-layer`.
- Pill: bare `testID`; `-row`, `-toggle`, `-glyph`, `-spinner` (loading), `-glyph-badge` (success / error), `-idle-dot` (idle without icon), `-label`, `-detail`, `-percent`, `-chevron-wrap`, `-chevron`, `-action`, `-hairline`, `-progress-fill`.
- Expanded panel: `-panel` (ToneCollapse), `-panel-body`, `-panel-summary`, `-panel-detail`, `-panel-percent`, `-panel-progress`, `-panel-progress-fill`, `-expanded-content`.
- Queue (only when multi-item): `-queue-pager`, `-queue-chip`, `-queue-chip-text`, `-queue-prev`, `-queue-next`, `-queue`, `-queue-title`, `-queue-list`, `-queue-row-${id}` (plus `-queue-glyph-badge` / `-queue-idle-dot` / `-queue-spinner` inside compact rows).

## Look exports and pure helpers

`packages/tone/src/looks/dynamic-pill.ts`:

- Types: `ToneDynamicPillStatus`, `ToneDynamicPillPosition`, `DynamicPillPhase`, `FluidPillQueueItemView`, `FluidPillMotionSpec`, `FluidPillLookOptions`.
- Constants: `DYNAMIC_PILL_EXPANDED_WIDTH = 360`, `DYNAMIC_PILL_PAD_X = 16`, `DYNAMIC_PILL_PAD_Y = 10`, `DYNAMIC_PILL_ROW_GAP = 8`, `DYNAMIC_PILL_GLYPH = 20`, `DYNAMIC_PILL_GLYPH_BADGE = 18`, `DYNAMIC_PILL_GLYPH_COMPACT = 16`, `DYNAMIC_PILL_GLYPH_ICON = 11`, `DYNAMIC_PILL_GLYPH_ICON_COMPACT = 10`, `DYNAMIC_PILL_GLYPH_ALERT = 12`, `DYNAMIC_PILL_GLYPH_ALERT_COMPACT = 10`, `DYNAMIC_PILL_SPINNER = 14`, `DYNAMIC_PILL_SPINNER_COMPACT = 12`, `DYNAMIC_PILL_IDLE_DOT = 8`, `DYNAMIC_PILL_COLLAPSED_RADIUS = 9999`, `DYNAMIC_PILL_PROGRESS_H = 2`, `DYNAMIC_PILL_CHEVRON = 13`, `DYNAMIC_PILL_QUEUE_BTN = 20`, `DYNAMIC_PILL_QUEUE_ICON = 12`, `DYNAMIC_PILL_QUEUE_CHIP_PAD_X = 6`, `DYNAMIC_PILL_QUEUE_CHIP_PAD_Y = 2`, `DYNAMIC_PILL_QUEUE_DIVIDER_PAD = 6`, `DYNAMIC_PILL_QUEUE_GAP = 4`, `DYNAMIC_PILL_PANEL_PAD_X = 16`, `DYNAMIC_PILL_PANEL_PAD_TOP = 12`, `DYNAMIC_PILL_PANEL_PAD_BOTTOM = 14`, `DYNAMIC_PILL_PANEL_GAP = 10`, `DYNAMIC_PILL_PANEL_ROW_GAP = 6`, `DYNAMIC_PILL_QUEUE_LIST_MAX_H = 176`, `DYNAMIC_PILL_QUEUE_ROW_PAD_X = 8`, `DYNAMIC_PILL_QUEUE_ROW_PAD_Y = 6`, `DYNAMIC_PILL_QUEUE_ROW_GAP = 8`, `DYNAMIC_PILL_QUEUE_ROW_GLYPH = 16`, `DYNAMIC_PILL_QUEUE_HEADER_PT = 10`, `DYNAMIC_PILL_HEADING_TRACKING = -0.015`, `DYNAMIC_PILL_EXIT_SCALE = 0.94`, `DYNAMIC_PILL_TRAVEL = 6`, `DYNAMIC_PILL_MORPH_MS = 160`, `DYNAMIC_PILL_EXIT_MS = 110`, `DYNAMIC_PILL_PROGRESS_MS = 220`, `DYNAMIC_PILL_REDUCED_MS = 120`, `DYNAMIC_PILL_SNAPPY_SPRING` (520/38/0.9).
- Functions: `clampDynamicPillProgress`, `canDynamicPillExpand`, `isDynamicPillDismissibleStatus`, `shouldDynamicPillAutoDismiss`, `resolveDynamicPillProgressToken`, `resolveDynamicPillQueueIndex`, `wrapDynamicPillQueueIndex`, `resolveDynamicPillCopy`, `resolveDynamicPillMotion`, `resolveDynamicPillTransform`, `dynamicPillLook(options)` (reactive `position`, `expanded`, `copy`, `dark`, `pillStyle()`, `innerStyle`, `rowStyle`, `toggleStyle`, `toggleFocusVisibleStyle`, `glyphWrapStyle`, `compactGlyphWrapStyle`, `glyphBadgeStyle(status, compact?)`, `glyphIconTint(status)`, `idleDotStyle`, `idleIconTint`, `labelStyle`, `detailStyle`, `percentStyle(strong?)`, `chevronWrapStyle`, `chevronStyle(expanded)`, `chevronTint`, `queuePagerStyle`, `queueChipStyle`, `queueChipTextStyle`, `queueButtonStyle(hovered)`, `queueButtonTint(hovered)`, `actionSlotStyle`, `progressTrackStyle`, `panelProgressTrackStyle`, `progressFillStyle(percent, status)`, `panelStyle`, `panelSummaryStyle`, `panelDetailStyle`, `panelPercentWrapStyle`, `expandedContentStyle`, `queueSectionStyle`, `queueHeaderStyle`, `queueListStyle`, `queueRowStyle(current, hovered)`, `queueRowFocusVisibleStyle`, `queueRowTextStackStyle`, `queueRowLabelStyle`, `queueRowDetailStyle`, `pillMotionStyle(phase)`, `floatingLayerStyle`, `snappyTiming`).
- `packages/tone/src/ui/dynamic-pill.tsx` additionally exports `ToneDynamicPill`, `ToneDynamicPillProps`, `ToneDynamicPillQueueItem`, the `DynamicPill` / `DynamicPillProps` aliases and a default export, and re-exports the constants, helpers and types above.
