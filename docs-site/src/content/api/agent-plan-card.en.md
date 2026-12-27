---
title: Agent Plan Card
description: "ToneAgentPlanCard — Tone UI's agent task checklist adapted to NSH Views, `nsh/base` Button, ToneIcon, ToneSpinner, ToneButton, ToneInput and `signal`: a 22pt-radius `surface` panel (1pt `tone-border`, clipped) whose header (16×12pt padding, 10pt vertical gap, 1pt bottom rule) stacks a space-between row — 14pt muted `layers` glyph, 14pt/600 tabular ink title (`Execution Plan` / `执行计划`) and non-shrinking mono 13pt tabular muted `done / total` count — over a 4pt pill hairline track (`muted` fill) with a `tone-primary` fill scaled from the left; the 8pt-padded body lists step rows (1pt border, `radii.lg` 16 corners, 10×8pt padding, 10pt gap; `subtle` fill and `tone-border` edge while `in_progress`, `hover` fill on hover) with a bare toggle button holding a 16pt status circle (2pt top margin; primary fill + 10pt on-primary check when done, accent ring + 12pt spinner while running, border-strong ring when pending/skipped), a 14pt/500 title (struck through and faint when done or skipped), an optional 13pt/500 muted \"Running\" label and a 14pt muted detail; editable plans add a hover-revealed 20pt ghost trash button (44pt touch target) and a 12×8pt `subtle` add-step row (1pt top rule) with a growing `ToneInput` (Enter submits) and a sm secondary `ToneButton` with a `plus` glyph."
order: 138
group: core
---

# Agent Plan Card

`ToneAgentPlanCard` is Tone's **agent task checklist**: a rounded surface panel with a hairline progress header (`Execution Plan`, `done / total`, primary fill), a checklist of status rows (done check, running spinner + "Running" label, pending/skipped ring, struck titles, optional detail) and, when `editable`, trailing remove buttons plus an add-step row that submits on Enter or the Add button. Tone builds it with React state, Framer Motion enter/exit + layout animations, a spring-scaled progress fill, an animated SVG check path, a gradient shimmer "Running" label and Tailwind utilities; on NSH the look layer holds all pure copy / progress / label logic and token styles, while `ui/agent-plan-card.tsx` composes `View`, `Text`, `Button` (`nsh/base`), `ToneIcon`, `ToneSpinner`, `ToneButton`, `ToneInput` and `signal`.

`looks/agent-plan-card.ts` exports the types, constants, pure helpers and `agentPlanCardLook`; `ui/agent-plan-card.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root panel | `surface` fill, 1pt `tone-border` edge, `radii.xl` (22) corners, `overflow: hidden`; extra `style` merges last |
| Header | 16×12pt padding, 10pt gap between row and progress track, 1pt `tone-border` bottom rule |
| Header row | Row (centre, space-between, 12pt gap, `minWidth: 0`): shrinking left group (8pt gap) + non-shrinking count |
| Header glyph | 14×14pt non-shrinking wrapper (hidden from accessibility) holding a 14pt `tone-text-muted` `layers` glyph |
| Title | 14pt/600/21 `tone-ink` single-line ellipsis, growing and shrinking (`minWidth: 0`); text is the `title` prop or `Execution Plan` / `执行计划` |
| Count | Mono 13pt/19.5 `tone-text-muted` tabular non-shrinking `done / total` (e.g. `1 / 4`, `0 / 0`) |
| Progress hairline | 4pt-tall full-width pill track (9999 corners, clipped, `muted` fill) with a `tone-primary` fill layer scaled horizontally with `scaleX(roundedPct / 100)` from `left center` over the surface motion duration; wrapper hidden from accessibility |
| Body | 8pt padding; rows stack with no gap |
| Step row | Row (flex-start, space-between, 10pt gap), 1pt border, `radii.lg` (16) corners, 10×8pt padding; `subtle` fill and `tone-border` edge while `in_progress`, transparent otherwise; `hover` fill on hover; micro `background-color, border-color` transition |
| Step toggle | Bare flex button (row, flex-start, 10pt gap, `flexGrow: 1`, `flexShrink: 1`, `minWidth: 0`, no padding, transparent, focus ring) holding indicator + text column |
| Status circle | 16×16pt, 2pt top margin, circle (radius 8), 1pt border, non-shrinking, centred content; `done`: `tone-primary` fill and edge; `in_progress`: `tone-accent` edge, transparent fill; `pending` / `skipped`: `tone-border-strong` edge, transparent fill; micro `border-color, background-color` transition; hidden from accessibility |
| Status glyphs | `done`: 10pt `check` glyph at 2pt stroke in `on-primary`; `in_progress`: 12pt `ToneSpinner` in `accent` (wrapped, hidden from accessibility); otherwise none |
| Step text column | Growing/shrinking column (`minWidth: 0`); title row wraps with 8pt gaps |
| Step title | 14pt/500/21, `tone-ink` normally, `tone-text-faint` with `text-decoration: line-through` when `done` or `skipped`; micro `color` transition |
| Running label | Only for `in_progress`: 13pt/500/19.5 `tone-text-muted` `Running` / `执行中` |
| Step detail | Only when `detail` is set: 14pt/21 `tone-text-muted`, 2pt top margin |
| Remove button | Only when `editable` and `onRemoveStep` is set: 20pt ghost button (12pt `trash` glyph + 4pt padding, `radii.sm` 6 corners, centred, non-shrinking), `tone-text-faint` glyph turning `tone-ink` while hovered; hover-revealed (opacity 0 on pointer devices until the row or button is hovered or the button is focus-visible; 0.85 on touch), micro `background-color, opacity` transition, `hover` fill while hovered, focus ring that also forces opacity 1, `hitSlopFor(20)` (44pt on touch) |
| Add row | Only when `editable` and `onAddStep` is set: row (centre, 8pt gap), 1pt `tone-border-subtle` top rule, `subtle` fill, 12×8pt padding; a growing `ToneInput` (md, placeholder and accessible label `Add a plan step and press Enter...` / `添加新执行步骤，回车确认...`) plus a sm secondary `ToneButton` with a 13pt `plus` glyph labelled `Add` / `添加`, disabled while the trimmed draft is empty |

## Logic, copy and behaviour

- **Copy** (`resolveAgentPlanCardCopy`): `zh*` → `执行计划` / `执行中` / `待办` / `已完成` / `已跳过` / `添加新执行步骤，回车确认...` / `添加` / `移除步骤`; otherwise `Execution Plan` / `Running` / `Pending` / `Done` / `Skipped` / `Add a plan step and press Enter...` / `Add` / `Remove step`. `locale` defaults to NSH `locale()`.
- **Title** (`resolveAgentPlanCardTitle`): returns the supplied `title` verbatim when defined (including an empty string), otherwise the localized default `Execution Plan` / `执行计划`.
- **Progress** (`agentPlanDoneCount`, `resolveAgentPlanProgress`, `formatAgentPlanProgress`): `done` counts steps with status `done` (skipped, in-progress and pending do not count); `pct` is `Math.round(done / total * 100)` and `0` for an empty list; the header label is `${done} / ${total}`. An empty plan still renders the header with `0 / 0` and an 8pt-padded empty body.
- **Struck states** (`isAgentPlanStepStruck`): `done` and `skipped` both strike the title through and paint it `tone-text-faint`; `pending` and `in_progress` stay `tone-ink`.
- **Accessible labels** (`resolveAgentPlanStepStatusLabel`, `resolveAgentPlanStepLabel`): the status word (`Pending` / `Running` / `Done` / `Skipped`; zh `待办` / `执行中` / `已完成` / `已跳过`), a colon, the step title and, when present, ` — ${detail}`; e.g. `Running: Verify cursor cap & reconnect debounce — Keeps at most 100 keyset rows and waits 90s before reconnecting.`
- **Toggle**: every step toggle button is always pressable and calls `onToggleStep(step.id)`; the card is controlled and does not change step status itself (the parent cycles or updates `steps`).
- **Editable controls**: remove buttons render only when `editable` and `onRemoveStep` are set and call `onRemoveStep(step.id)`; the add row renders only when `editable` and `onAddStep` are set. Submitting trims the draft, ignores an empty result or missing `onAddStep`, calls `onAddStep(trimmed)` and clears the input. Enter in the `ToneInput` and pressing the Add button share this path, and `ToneInput`'s IME guard prevents Enter during composition from submitting.
- **Deviations**: row enter/exit and layout animations (`AnimatePresence mode="popLayout"`, y/opacity transitions) are instant; the `.tone-shimmer-text` muted → ink gradient shimmer on the "Running" label becomes a static 13pt/500 muted label; the animated SVG check path becomes a `ToneIcon` `check` 10pt at 2pt stroke in `on-primary`; Tone's spinner `xs` (12pt, 2.5pt stroke, `accent-ink` currentColor) maps to `ToneSpinner` size 12 in `accent` (12pt ring, 2pt thickness); the progress fill uses a surface-duration `transform: scaleX` transition (`transform-origin: left center`) instead of the gentle spring; the remove button's hover reveal is driven by a row/button hover signal plus a focus-visible opacity override (pointer devices hide it at opacity 0, touch keeps 0.85) with a 44pt touch `hitSlop`; the `group-hover` and layout animations do not apply; `className` / `class` / `testID` / `style` are NSH additions; `data-slot` and arbitrary HTML attributes do not apply.

## Accessibility

- The header is plain text (title and mono `done / total` count in reading order); the decorative `layers` glyph and the progress track/fill are hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`), so screen readers hear the title and the numeric fraction once.
- Each step toggle is a `Button` (`role="button"`) with an explicit accessible label starting with the localized status word, then the title and optional detail (see above); it has a focus ring. The status circle (check glyph or spinner) is hidden from accessibility so it is not announced twice.
- Remove buttons are `Button`s labelled `Remove step` / `移除步骤` with focus rings; focusing them forces them visible (opacity 1) on pointer devices, and touch devices always keep them at 0.85 opacity with a 44pt hit area.
- The add-step `ToneInput` carries the localized placeholder as its accessible label; the Add `ToneButton` exposes its visible localized label (`Add` / `添加`) and disabled state while the draft is blank.
- Titles, Running labels and details are plain text; strike-through is visual only and is conveyed to screen readers through the status word in the toggle label.

## API — `ToneAgentPlanCard`

| Prop | Type | Notes |
|---|---|---|
| `title` | `string` | Header title; defaults to `Execution Plan` / `执行计划` |
| `steps` | `ReadonlyArray<ToneAgentPlanStep>` | Plan steps in display order (`{ id, title, detail?, status }`; status `pending \| in_progress \| done \| skipped`) |
| `onToggleStep` | `(id: string) => void` | Called when a step row toggle is pressed |
| `onAddStep` | `(title: string) => void` | With `editable`, renders the add-step row and receives the trimmed title |
| `onRemoveStep` | `(id: string) => void` | With `editable`, renders trailing remove buttons and receives the removed id |
| `editable` | `boolean = false` | Show add row (with `onAddStep`) and remove buttons (with `onRemoveStep`) |
| `locale` | `string` | Copy locale (`zh*` → Chinese); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes for the root panel |
| `testID` | `string` | Root test ID; slot suffixes listed below |
| `style` | `ViewStyle` | Extra root style merged last |

`ToneAgentPlanStep`: `{ id: string; title: string; detail?: string; status: "pending" | "in_progress" | "done" | "skipped" }`.

### testID suffixes

- Root panel: the bare `testID` (no suffix).
- Header: `-header`, `-header-row`, `-header-left`, `-icon`, `-title`, `-progress`, `-progress-track`, `-progress-fill`.
- Body: `-body`.
- Per step: `-step-${id}` (row View), `-step-${id}-toggle` (Button), `-step-${id}-indicator`, `-step-${id}-spinner` and `-step-${id}-spinner-ring` (only while `in_progress`; `ToneSpinner` test IDs), `-step-${id}-text`, `-step-${id}-title-row`, `-step-${id}-title`, `-step-${id}-running` (only while `in_progress`), `-step-${id}-detail` (only when `detail` is set), `-step-${id}-remove` (only when `editable` and `onRemoveStep` is set).
- Add row (only when `editable` and `onAddStep` is set): `-add-row`, `-input` (`ToneInput`; the inner field is `-input-field`), `-add` (`ToneButton`).

## Look exports and pure helpers

`packages/tone/src/looks/agent-plan-card.ts`:

- Types: `TonePlanStepStatus`, `ToneAgentPlanStep`, `ToneAgentPlanCardCopy`, `AgentPlanCardLookOptions`.
- Constants: `AGENT_PLAN_HEADER_PAD_X = 16`, `AGENT_PLAN_HEADER_PAD_Y = 12`, `AGENT_PLAN_HEADER_GAP = 10`, `AGENT_PLAN_HEADER_ROW_GAP = 12`, `AGENT_PLAN_HEADER_LEFT_GAP = 8`, `AGENT_PLAN_ICON_SIZE = 14`, `AGENT_PLAN_PROGRESS_HEIGHT = 4`, `AGENT_PLAN_BODY_PAD = 8`, `AGENT_PLAN_STEP_GAP = 10`, `AGENT_PLAN_STEP_PAD_X = 10`, `AGENT_PLAN_STEP_PAD_Y = 8`, `AGENT_PLAN_INDICATOR_SIZE = 16`, `AGENT_PLAN_INDICATOR_MARGIN_TOP = 2`, `AGENT_PLAN_CHECK_SIZE = 10`, `AGENT_PLAN_SPINNER_SIZE = 12`, `AGENT_PLAN_INDICATOR_GAP = 10`, `AGENT_PLAN_TITLE_GAP = 8`, `AGENT_PLAN_DETAIL_GAP = 2`, `AGENT_PLAN_REMOVE_ICON_SIZE = 12`, `AGENT_PLAN_REMOVE_PAD = 4`, `AGENT_PLAN_ADD_PAD_X = 12`, `AGENT_PLAN_ADD_PAD_Y = 8`, `AGENT_PLAN_ADD_GAP = 8`, `AGENT_PLAN_PLUS_SIZE = 13`, `AGENT_PLAN_REMOVE_TOUCH_OPACITY = 0.85`.
- Pure functions: `resolveAgentPlanCardCopy`, `resolveAgentPlanCardTitle`, `agentPlanDoneCount`, `resolveAgentPlanProgress`, `formatAgentPlanProgress`, `isAgentPlanStepStruck`, `resolveAgentPlanStepStatusLabel`, `resolveAgentPlanStepLabel`, `agentPlanCardLook(options)` (reactive `rootStyle`, `headerStyle`, `headerRowStyle`, `headerLeftStyle`, `layersIconWrapStyle`, `layersIconTint`, `titleStyle`, `countStyle`, `trackStyle`, `fillStyle(pct)`, `bodyStyle`, `stepRowStyle(status, hovered?)`, `stepHoverStyle`, `stepToggleStyle`, `stepToggleFocusVisibleStyle`, `indicatorWrapStyle(status)`, `indicatorCheckTint`, `spinnerStyle`, `stepTextWrapStyle`, `stepTitleRowStyle`, `stepTitleStyle(status)`, `runningLabelStyle`, `stepDetailStyle`, `removeButtonStyle(revealed, hovered)`, `removeButtonHoverStyle`, `removeButtonFocusVisibleStyle`, `removeIconTint(hovered)`, `removeHitSlop`, `addRowStyle`, `addInputWrapperStyle`, `ink`, `mutedInk`, `faintInk`).
- `packages/tone/src/ui/agent-plan-card.tsx` additionally exports `ToneAgentPlanCard`, `ToneAgentPlanCardProps`, the `AgentPlanCard` / `AgentPlanCardProps` aliases and a default export, and re-exports the constants, helpers and types above.
