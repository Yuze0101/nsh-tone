---
title: Reasoning Panel
description: "ToneReasoningPanel — Tone UI's collapsible AI reasoning card adapted to NSH Views, `nsh/base` Button/Collapsible, ToneSpinner and ToneIcon: a framed card (variant: 'card', default) or a borderless inline disclosure (variant: 'plain') with a full-width header button (14/10pt padding, 12pt gap, 44pt touch min-height, focus ring) showing a 14pt muted spinner and a pulsing single-line 14pt/500 tabular label that ticks `Reasoning · N.Ns` (zh `深度推理中 · N.Ns`) every 100ms from `durationSec` while `thinking`, or a 14pt muted check and `Thought for N.Ns` (zh `已思考 N.N 秒`) when `done`; an explicit `title` replaces the elapsed label; the header toggles a revealed body (1pt `tone-border-subtle` top edge, 360pt max-height vertical scroll, 16/12pt padding, 2pt `tone-border` start rule, 14pt indent, 8pt gaps) holding two-digit numbered steps (`01.` tabular faint, 14pt muted 1.625-leading text, 6pt gaps) and an optional content slot; uncontrolled panels open automatically when entering `thinking` and collapse 240ms after `thinking` → `done`."
order: 132
group: core
---

# Reasoning Panel

`ToneReasoningPanel` is Tone's **collapsible reasoning card** for AI-native surfaces: it summarizes a reasoning run in one expandable header (live elapsed spinner while thinking, check + duration when done) and reveals the step-by-step trace underneath. Tone builds it from React state/effects, Motion and a CSS collapse; on NSH the look layer holds copy, status/elapsed helpers and all token styles, while `ui/reasoning-panel.tsx` composes `nsh/base` `Button` + `Collapsible`, `ToneSpinner`, `ToneIcon`, `Scroll` and NSH `signal` / `effect` / `cleanup` timers.

`looks/reasoning-panel.ts` exports the copy, status/duration/elapsed/transition resolvers and `reasoningPanelLook`; `ui/reasoning-panel.tsx` renders the card and re-exports the constants, pure helpers and types. Exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root card | Full-width column, `minWidth: 0`, `radii.xl` (22), 1pt `tone-border` edge, `surface` fill (`#ffffff` light / `#171719` dark), `style` merged last; `variant: "plain"` drops the frame, radius and fill (transparent) |
| Header button | `nsh/base` `Button` row (space-between, centre, 12pt gap), 14×10pt padding (0×6pt plain), transparent fill, `minHeight: 44` on touch platforms (none with a pointer), focus-visible `toneFocusShadow` ring, `background-color` micro transition |
| Header left group | Row, 8pt gap, `flexGrow/flexShrink: 1`, `minWidth: 0`; 14×14 non-shrinking glyph box (thinking: `ToneSpinner` `sm` `muted` inside an accessibility-hidden wrapper; done: `ToneIcon` `check` 14pt, 1.5 stroke, absolute stroke width, `tone-text-muted` tint) |
| Header label | 14pt (`text.caption`), 500 weight, 21pt line height, `tabular-nums`, single line with ellipsis; `tone-text-muted` while thinking, `tone-text-secondary` when done; thinking pulses via `animate-pulse` unless reduced motion |
| Chevron | 14pt `chevron-down` icon in `tone-text-faint`, rotating 0° / 180° over a micro `transform` transition while open |
| Revealed panel | Card: 1pt `tone-border-subtle` top edge, 16×12pt body padding; plain: no top edge or body padding; vertical `Scroll` capped at 360pt |
| Inner rail | Column, 8pt gaps, `minWidth: 0`; card adds a 2pt `tone-border` start rule and 14pt start padding |
| Steps list | Column, 6pt gaps; each row is a baseline-aligned row: index `01.` 14pt tabular `tone-text-faint` with 6pt end margin, then 14pt `tone-text-muted` text on 1.625 relaxed leading (23pt rounded) |
| Content slot | String → 14pt `tone-text-muted` text on the same 23pt relaxed leading; JSX → full-width column below the steps |

## State, elapsed and transition logic

- **Header copy** (`resolveReasoningPanelCopy`): English default `Reasoning · N.Ns` / `Thought for N.Ns`; `zh*` → `深度推理中 · N.Ns` / `已思考 N.N 秒` (note the thinking suffix stays `s`, matching Tone). `locale` defaults to the NSH `locale()`; any `zh*` tag counts as Chinese (NSH deviation from Tone's exact `zh`/`zh-tw`).
- **Title override**: an explicit `title` (including `""`) renders verbatim; otherwise `resolveReasoningPanelTitle` falls back to the localized elapsed label.
- **Elapsed clock**: initialised to `resolveReasoningPanelDuration(durationSec)` (default 0; negative/non-finite → 0). On every `status` or `durationSec` change the clock resets to the base duration; while `thinking` a 100ms interval computes `Math.max(0.1, (now − start) / 1000)` where `start = now − durationSec × 1000` (`reasoningStartMs`, `reasoningElapsedAt`), formatted with one decimal (`formatReasoningSeconds`). When `done`, the label settles at the base duration (`Thought for N.Ns`).
- **Open state**: uncontrolled initial value is `defaultOpen ?? (status === "thinking")`; a controlled `open` prop always wins. The header toggles the internal value when uncontrolled and always calls `onOpenChange(next)`.
- **Auto transitions (uncontrolled only)**: `resolveReasoningPanelAutoTransition(prev, next)` returns `"open"` for any non-thinking → `thinking`, `"close"` for `thinking` → `done` (scheduled after 240ms, cancelled if status changes again or the component unmounts), and `"none"` otherwise. Automatic transitions never call `onOpenChange`; controlled panels ignore them entirely.
- **Body reveal**: `nsh/base` `Collapsible` with `reveal` springs the body height from zero and back (native layout animation), keeping the content mounted until the close spring settles; reduced motion skips the spring.
- **Steps and content**: steps render only when the array is non-empty (`reasoningHasSteps`); the content slot renders only when truthy (`reasoningHasContent`); an open panel with neither still shows the bordered body with its rail. Step indices use `reasoningStepNumber(index)` (`01.`, `02.`, …).
- **Deviations**: Tone's thinking gradient sweep (`tone-shimmer-text`) becomes a muted `animate-pulse` label (same treatment as `ToneThinkingShimmer`); Motion's height collapse and spring chevron become the `Collapsible` native reveal and a micro CSS transform transition; `className`/`class` map onto the root View; the component adds optional `testID`, `class` and `style`; DOM attributes such as `data-tone-*` do not apply.

## Accessibility

- The header is an `nsh/base` `Button` (`role="button"`) with `expanded` reflecting the open state (ARIA `aria-expanded`), named by the current header label text; focus-visible shows the Tone double-ring halo.
- The thinking spinner is hidden from assistive technology (`accessible={false}`, `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"` on its wrapper); the header label is plain text without a live region so the 100ms tick does not spam screen readers (Tone parity).
- Steps are plain views/text in reading order (index then step), with no extra roles; the `Scroll` region is the only scrollable area (360pt cap).

## API — `ToneReasoningPanel`

| Prop | Type | Notes |
|---|---|---|
| `status` | `"thinking" \| "done"` | `thinking` ticks elapsed + spinner; `done` settles with check + fixed duration |
| `title` | `string` | Header label override; omitted → localized elapsed label |
| `durationSec` | `number = 0` | Base elapsed seconds; ticks live while thinking; resets on status/duration change |
| `steps` | `ReadonlyArray<string>` | Numbered steps rendered in the revealed body (hidden when empty/omitted) |
| `content` | `JSX.Element \| string` | Optional content below the steps (string or JSX; hidden when falsy) |
| `defaultOpen` | `boolean` | Uncontrolled initial open state (default: open while thinking, closed when done) |
| `open` | `boolean` | Controlled open state; toggles only report via `onOpenChange` |
| `onOpenChange` | `(open: boolean) => void` | Called when the header toggles the panel (not on automatic transitions) |
| `variant` | `"card" \| "plain"` | `"card"` (default) framed card, `"plain"` borderless inline disclosure |
| `locale` | `string` | Copy locale (`zh*` → Chinese); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes for the root |
| `testID` | `string` | Root test ID; slot suffixes listed below |
| `style` | `ViewStyle` | Root style merged last |

### testID suffixes

`-header` (Button, `expanded`), `-header-left`, `-spinner-wrap` + `-spinner` (thinking), `-done-icon` (done), `-label`, `-chevron`, `-panel`, `-scroll`, `-body`, `-rail`, `-steps` (when steps exist), `-step-<i>`, `-step-<i>-number`, `-step-<i>-text`, `-content-text` (string content) or `-content` (JSX wrapper). The root uses `testID` itself.

## Look exports and pure helpers

`packages/tone/src/looks/reasoning-panel.ts`:

- Types: `ToneReasoningPanelStatus`, `ToneReasoningPanelAutoTransition`, `ToneReasoningPanelCopy`, `ReasoningPanelLookOptions`.
- Constants: `REASONING_PANEL_PLAIN_HEADER_PAD_X = 0`, `REASONING_PANEL_PLAIN_HEADER_PAD_Y = 6`, `REASONING_PANEL_MAX_HEIGHT = 360`, `REASONING_PANEL_CLOSE_DELAY_MS = 240`, `REASONING_PANEL_TICK_MS = 100`, `REASONING_PANEL_MIN_ELAPSED = 0.1`, `REASONING_PANEL_HEADER_PAD_X = 14`, `REASONING_PANEL_HEADER_PAD_Y = 10`, `REASONING_PANEL_HEADER_GAP = 12`, `REASONING_PANEL_HEADER_ICON_GAP = 8`, `REASONING_PANEL_BODY_PAD_X = 16`, `REASONING_PANEL_BODY_PAD_Y = 12`, `REASONING_PANEL_RAIL_GAP = 8`, `REASONING_PANEL_RAIL_RULE = 2`, `REASONING_PANEL_RAIL_INDENT = 14`, `REASONING_PANEL_STEP_GAP = 6`, `REASONING_PANEL_STEP_NUMBER_GAP = 6`, `REASONING_PANEL_TOUCH_TARGET = 44`, `REASONING_PANEL_CAPTION_LEADING = 1.5`, `REASONING_PANEL_RELAXED_LEADING = 1.625`.
- Pure functions: `resolveReasoningPanelVariant`, `resolveReasoningPanelStatus`, `resolveReasoningPanelDuration`, `formatReasoningSeconds`, `isReasoningPanelZh`, `resolveReasoningPanelCopy`, `formatReasoningHeaderLabel`, `resolveReasoningPanelTitle`, `resolveReasoningPanelInitialOpen`, `resolveReasoningPanelOpen`, `resolveReasoningPanelAutoTransition`, `reasoningStartMs`, `reasoningElapsedAt`, `reasoningHasSteps`, `reasoningHasContent`, `reasoningStepNumber`, `reasoningPanelLook(options)` (reactive `rootStyle`, `headerStyle`, `headerFocusVisibleStyle`, `headerLeftStyle`, `statusIconStyle`, `headerLabelStyle(status)`, `chevronStyle(open)`, `panelStyle`, `scrollStyle`, `bodyStyle`, `railStyle`, `stepsStyle`, `stepRowStyle`, `stepNumberStyle`, `stepTextStyle`, `contentStyle`, `contentTextStyle`, `mutedInk`, `faintInk`).
- `packages/tone/src/ui/reasoning-panel.tsx` additionally exports `ToneReasoningPanel`, `ToneReasoningPanelProps`, the `ReasoningPanel` / `ReasoningPanelProps` aliases and re-exports the constants, pure helpers and types above.
