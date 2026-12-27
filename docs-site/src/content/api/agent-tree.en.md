---
title: Agent Tree
description: "ToneAgentTree — Tone UI's multi-agent execution tree adapted to NSH Views, `nsh/base` Button, ToneIcon, ToneSpinner, ToneCopyButton and `nsh` Scroll: a 22pt-radius `surface` panel (1pt `tone-border`, 12pt padding) with a ruled header (sans 14pt/600 title and tabular mono `Total N.NNs` clock) over a recursive node list. Each row pairs an indented 20pt branch toggle (12pt chevron turning 90° with a micro transition) with a jitter-free status glyph (running spinner, done check, error circle-x, queued clock), the selectable agent name (14pt/500, single-line ellipsis), optional mono role chip and token count, and a 208pt waterfall timing button (8pt pill track, absolutely positioned status-coloured bar and 48pt tabular duration). Selecting a node with input, output or error payload opens an indented subtle JSON inspector with a `Copy JSON` button and capped scrollable input / output boxes; expansion defaults to every node with children; selection is controlled or uncontrolled."
order: 135
group: core
---

# Agent Tree

`ToneAgentTree` is Tone's **multi-agent execution tree**: nested agent runs shown as an indented list with status glyphs, role chips, token totals, waterfall timing bars and a per-node JSON inspector. Tone builds it with React state, `ToneCollapse`, animated waterfall bars and Tailwind grid classes; on NSH the look layer holds all pure tree / timing / formatting / serialization logic, copy and token styles, while `ui/agent-tree.tsx` composes `View`, `Text`, `Button` (`nsh/base`), `ToneIcon`, `ToneSpinner`, `ToneCopyButton` and `Scroll`.

`looks/agent-tree.ts` exports the types, constants, pure helpers and `agentTreeLook`; `ui/agent-tree.tsx` renders the tree and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root panel | Full-width column: `surface` fill (`#ffffff` light / `#171719` dark), 1pt `tone-border` edge, `radii.xl` (22) corners, 12pt padding, `style` merged last |
| Header | Row (centre, space-between, 8pt gap), 10pt horizontal padding, 8pt bottom padding, 8pt bottom margin, 1pt `tone-border-subtle` bottom rule; sans 14pt/600 `tone-ink` title (line 21) on the left, mono 13pt/19.5 tabular `tone-text-faint` `Total N.NNs` clock on the right |
| Node list | Column, 2pt gap; each node wrapper is a column with a 4pt gap |
| Node row | Wrapped row (centre, space-between, 6pt row-gap, 8pt column-gap), 10×8pt padding, 16pt corners, transparent or `selected` fill, micro `background-color` transition; hover uses `hover` fill (or keeps `selected` when selected) |
| Row left | Row (centre, 6pt gap), `flexGrow: 1`, `flexShrink: 1`, `flexBasis: 180`, `minWidth: 0`, left padding `depth × 18` |
| Branch toggle | 20×20pt centred button, 6pt corners, transparent fill, `muted` fill on hover, focus ring; 12pt `chevron-right` glyph rotated 90° when expanded with a micro `transform` transition, tinted `tone-ink` on hover else `tone-text-muted`; leaves render an identical 20×20pt spacer |
| Select button | Row (centre, 8pt gap), `flexGrow: 1`, `minWidth: 0`, transparent, focus ring; 12×12pt status glyph wrapper + sans 14pt/500/21 `tone-ink` single-line ellipsis name + optional mono 13pt/19.5 `tone-text-muted` role chip (`subtle` fill, 1pt `tone-border`, 6pt corners, 6×2pt padding) + optional mono 13pt/19.5 tabular `tone-text-faint` token count (`N tok`, grouped per locale) |
| Status glyphs | 12×12pt wrapper (hidden from accessibility): `running` → `ToneSpinner` size 12, `done` → `check` `ToneIcon` tinted `tone-text-secondary`, `error` → `circle-x` tinted `tone-danger`, `queued` / unknown → `clock` tinted `tone-text-faint` (stroke 1.5, absolute stroke width) |
| Timing button | Row (centre, 10pt gap), fixed width 208pt, `flexShrink: 0`, transparent, focus ring; 8pt-tall pill track (`flexGrow: 1`, 9999 corners, overflow hidden, `muted` fill) with an absolutely positioned pill bar (`left: leftPct%`, `width: widthPct%`) + 48pt right-aligned mono 13pt/19.5 tabular `tone-text-muted` duration |
| Bar colours | `error` → `tone-danger`, `running` → `tone-chart-4` (orange), root depth 0 → `tone-chart-1`, deeper nodes → the neutral 600 bar token (`#52525b` light / `#a1a1aa` dark) |
| Children | Column, 4pt gap, rendered only when the branch is expanded and the node has children |
| Inspector wrapper | Left padding `min(48, depth × 18 + 24)` |
| Inspector panel | Column, 8pt gap, 4pt vertical margin, 16pt corners, `subtle` fill (`#fafafa` light / dark subtle), 12pt padding, `minWidth: 0`; header row (centre, space-between, 8pt gap) with sans 13pt/600/19.5 `tone-text-muted` title + sm `ToneCopyButton` (`Copy JSON`); wrapped grid (8pt gap, `flex-start`) of 240pt-basis columns, each a 4pt-gap column with sans 13pt/500/19.5 `tone-text-faint` label + capped 144pt-tall vertical `Scroll` (10pt corners, `surface` fill) wrapping a horizontal `Scroll` and mono 13pt/19.5 `tone-text-secondary` single-line JSON lines (8pt padding); errors render as a mono 13pt/19.5 `tone-danger-ink` text on `tone-danger-soft`, 10pt corners, 10×6pt padding |

## Timing, serialization, expansion and selection logic

- **Tree collection** (`collectAgentTreeMaxEndMs`, `collectAgentTreeDefaultExpanded`, `resolveAgentTreeTotalMs`): `collectAgentTreeMaxEndMs` recursively takes the maximum `startMs + durationMs` across the tree, floored at `1`. `collectAgentTreeDefaultExpanded` returns, in pre-order, every node id that has at least one child. `resolveAgentTreeTotalMs` returns `totalDurationMs` when it is a positive finite number, otherwise the collected maximum (so `0`, negative or non-finite values fall back to the computed span). `formatAgentTreeTotalLabel` renders `${total} ${formatAgentTreeTotalDuration(ms)}` → `Total 1.40s` / `总耗时 1.40s`.
- **Duration / token formatting** (`formatAgentTreeDuration`, `formatAgentTreeTotalDuration`, `formatAgentTreeTokens`): node durations ≥ 1000ms render `(ms / 1000).toFixed(1)s` (`1.0s`, `1.4s`, `2.5s`), otherwise `${ms}ms`; the header total always uses `(ms / 1000).toFixed(2)s` (`1.40s`, `0.00s`). Token counts use `formatToneNumber(value, { locale })` plus ` tok`, so `2450` → `2,450 tok` and `1234` (zh) → `1,234 tok`.
- **Waterfall geometry** (`computeAgentTreeBar`): `denom = totalMs > 0 && Number.isFinite(totalMs) ? totalMs : 1`; `leftPct = min(96, (startMs / denom) × 100)`; `widthPct = max(3, min(100 − leftPct, (durationMs / denom) × 100))`. Bars therefore never overflow the track and have a 3% minimum width; a zero or non-finite scale falls back to `denom = 1`.
- **Status and bar colours** (`resolveAgentTreeStatusIcon`, `resolveAgentTreeBarColorToken`): running → `spinner`, done → `check`, error → `circle-x`, queued or missing/unknown → `clock`. Bar token priority is `error` → `tone-danger`, `running` → `tone-chart-4`, root depth 0 → `tone-chart-1`, deeper nodes → the neutral 600 bar token.
- **Indentation** (`computeAgentTreeIndent`, `computeAgentTreeInspectorIndent`): row left padding is `depth × 18`; inspector left padding is `min(48, depth × 18 + 24)` (24 at depth 0, 42 at depth 1, capped at 48 from depth 2).
- **Expansion**: `expanded` is component state seeded once from `defaultExpandedIds` or `collectAgentTreeDefaultExpanded(nodes)`; the toggle writes the node id in or out of the set. Toggling does not change selection and does not call `onSelectNode`; collapsed children (including their inspectors) unmount. There is no collapse animation (Tone's `ToneCollapse` is not reproduced).
- **Selection** (`resolveAgentTreeSelectedId`): controlled `selectedNodeId` wins when it is not `undefined` (`null` means nothing selected), otherwise internal state (initially `null`). Pressing the select button or the timing button of the currently selected node deselects it; pressing any other node selects it. Internal state is written only when `selectedNodeId` is omitted; `onSelectNode(next)` is always called with the toggled node or `null`. Selection is also cleared from the external view when the selected node is collapsed out of the tree only insofar as the node is unmounted (the id itself is retained).
- **Payload and inspector** (`agentTreeNodeHasPayload`, `agentTreeInspectorPayload`): a node has a payload when `input !== undefined`, `output !== undefined` or `error` is a non-empty string. The inspector renders only for the selected node with a payload: the grid renders when either `input` or `output` is defined, each column showing `safeAgentTreeJsonStringify(value)` split into lines; the error box renders when `error` is truthy. `agentTreeInspectorPayload` packages `{ input, output, error }` for the `Copy JSON` button.
- **Safe JSON** (`safeAgentTreeJsonStringify(value, maxChars = 64000)`): clones Tone's serializer — `JSON.stringify` with a 2-space indent, `BigInt` values stringified as `"123n"`, repeated or circular object references replaced by `"[Circular]"` via a `WeakSet`, top-level `undefined` (or functions) → `"undefined"`; output longer than `maxChars` is cut to `maxChars` characters plus `\n… [truncated N chars]`; if serialization throws it falls back to `String(value)` (also capped, suffix `\n… [truncated]`), and if `String` also throws → `"[Unserializable payload]"`.
- **Reader labels** (`agentTreeNodeAriaLabel`): `${name}` + optional ` ${role}` + optional ` ${formatAgentTreeTokens(tokens, locale)}`, e.g. `docs-coordinator planner 2,450 tok`; nodes without role or tokens read as just the name.
- **Copy** (`resolveAgentTreeCopy`): `zh*` → title `Multi-Agent 执行树`, total label `总耗时`, `展开分支` / `收起分支`, `输入 / 输出检查器`, `复制 JSON` / `已复制`, `输入` / `输出`; otherwise `Multi-Agent Execution Tree`, `Total`, `Expand branch` / `Collapse branch`, `Input / Output Inspector`, `Copy JSON` / `Copied`, `Input` / `Output`. `locale` defaults to NSH `locale()`.
- **Deviations**: branch and inspector collapse are instantaneous (no `ToneCollapse` height / opacity animation); the waterfall bar renders at its final geometry (no `scaleX` roll-in); the toggle chevron uses a micro CSS transform transition rather than Tone's spring; role and token chips are always rendered (no responsive breakpoint hiding); the input / output inspector grid is a wrapped flex row with 240pt-basis columns instead of Tailwind `sm:grid-cols-2`; the status spinner is a 12pt `ToneSpinner` inside a hidden 12×12pt wrapper; haptic and sound triggers are no-ops; `className` / `class` / `testID` / `style` are NSH additions; `data-slot` and arbitrary HTML attributes do not apply.

## Accessibility

- Each branch toggle is a `Button` (`role="button"`) with label `Collapse branch` / `Expand branch` (`收起分支` / `展开分支`) reflecting its state, plus a focus ring; leaves render a non-interactive spacer instead.
- The select button and timing button are `Button`s (`role="button"`) whose accessible label is `agentTreeNodeAriaLabel(node, locale)` and the formatted duration (`620ms`, `1.4s`) respectively; both toggle selection and expose a focus ring.
- Status glyphs are hidden decoration (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`); status is conveyed by the glyph visually and by color on the waterfall bar as a redundant cue.
- The `Copy JSON` inspector control is a sm `ToneCopyButton` (`role="button"`, label `Copy JSON` / `复制 JSON`, announces `Copied` / `已复制` after copying); JSON lines are separate single-line `Text` nodes in reading order inside scrollable boxes; the error text is plain readable text.

## API — `ToneAgentTree`

| Prop | Type | Notes |
|---|---|---|
| `nodes` | `ReadonlyArray<ToneAgentTreeNode>` | Root nodes of the tree |
| `totalDurationMs` | `number` | Explicit waterfall scale; defaults to the deepest `startMs + durationMs` (floored at 1; non-positive / non-finite falls back) |
| `defaultExpandedIds` | `ReadonlyArray<string>` | Initial expanded branch ids; defaults to every node with children |
| `selectedNodeId` | `string \| null` | Controlled selected node id (`null` = nothing selected) |
| `onSelectNode` | `(node: ToneAgentTreeNode \| null) => void` | Called on every select / deselect (including timing-button presses) |
| `locale` | `string` | Copy and number locale (`zh*` → Chinese); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes for the root |
| `testID` | `string` | Root test ID; slot suffixes listed below |
| `style` | `ViewStyle` | Root style merged last |

`ToneAgentTreeNode`: `{ id: string; name: string; role?: string; status: "queued" | "running" | "done" | "error"; startMs: number; durationMs: number; tokens?: number; input?: unknown; output?: unknown; error?: string; children?: ToneAgentTreeNode[] }`.

### testID suffixes

Root slots: `-header`, `-title`, `-total`, `-nodes`. Per node, using the node `id` directly:

- `-node-${id}`, `-row-${id}`, `-left-${id}`, `-toggle-${id}` (branch nodes only), `-toggle-icon-${id}`, `-toggle-spacer-${id}` (leaves only), `-select-${id}`, `-status-icon-${id}`, `-name-${id}`, `-role-${id}` (when role is set), `-tokens-${id}` (when tokens is defined), `-timing-${id}`, `-track-${id}`, `-bar-${id}`, `-duration-${id}`, `-children-${id}` (when expanded with children).
- Inspector, only while selected with a payload: `-inspector-wrap-${id}`, `-inspector-${id}`, `-inspector-head-${id}`, `-inspector-title-${id}`, `-inspector-copy-${id}`, `-inspector-grid-${id}` (when input or output is defined).
- Input / output columns, when defined: `-input-${id}`, `-input-label-${id}`, `-input-box-${id}`, `-input-code-${id}` and the `-output-…` equivalents; `-error-${id}` when `error` is truthy.

## Look exports and pure helpers

`packages/tone/src/looks/agent-tree.ts`:

- Types: `ToneAgentTreeNodeStatus`, `ToneAgentTreeStatusIcon`, `ToneAgentTreeNode`, `ToneAgentTreeBarPlacement`, `ToneAgentTreeCopy`, `AgentTreeLookOptions`.
- Constants: `AGENT_TREE_MAX_INDENT_DEPTH_PX = 18`, `AGENT_TREE_INSPECTOR_INDENT_BASE = 24`, `AGENT_TREE_INSPECTOR_INDENT_MAX = 48`, `AGENT_TREE_BAR_MAX_LEFT_PCT = 96`, `AGENT_TREE_BAR_MIN_WIDTH_PCT = 3`, `AGENT_TREE_BAR_TRACK_HEIGHT = 8`, `AGENT_TREE_BAR_WIDTH = 208`, `AGENT_TREE_BAR_GAP = 10`, `AGENT_TREE_DURATION_WIDTH = 48`, `AGENT_TREE_ROW_PAD_X = 10`, `AGENT_TREE_ROW_PAD_Y = 8`, `AGENT_TREE_ROW_GAP = 6`, `AGENT_TREE_ROW_COLUMN_GAP = 8`, `AGENT_TREE_LEFT_BASIS = 180`, `AGENT_TREE_LEFT_GAP = 6`, `AGENT_TREE_NAME_GAP = 8`, `AGENT_TREE_NODE_GAP = 4`, `AGENT_TREE_NODES_GAP = 2`, `AGENT_TREE_ROOT_PAD = 12`, `AGENT_TREE_HEADER_PAD_X = 10`, `AGENT_TREE_HEADER_PAD_BOTTOM = 8`, `AGENT_TREE_HEADER_MARGIN_BOTTOM = 8`, `AGENT_TREE_HEADER_GAP = 8`, `AGENT_TREE_TOGGLE_SIZE = 20`, `AGENT_TREE_TOGGLE_ICON_SIZE = 12`, `AGENT_TREE_STATUS_ICON_SIZE = 12`, `AGENT_TREE_ROLE_PAD_X = 6`, `AGENT_TREE_ROLE_PAD_Y = 2`, `AGENT_TREE_INSPECTOR_PAD = 12`, `AGENT_TREE_INSPECTOR_GAP = 8`, `AGENT_TREE_INSPECTOR_MARGIN_Y = 4`, `AGENT_TREE_INSPECTOR_BLOCK_GAP = 4`, `AGENT_TREE_INSPECTOR_COLS_GAP = 8`, `AGENT_TREE_INSPECTOR_COL_BASIS = 240`, `AGENT_TREE_INSPECTOR_CODE_PAD = 8`, `AGENT_TREE_INSPECTOR_CODE_MAX_HEIGHT = 144`, `AGENT_TREE_ERROR_PAD_X = 10`, `AGENT_TREE_ERROR_PAD_Y = 6`, `AGENT_TREE_JSON_MAX_CHARS = 64_000`.
- Pure functions: `resolveAgentTreeCopy`, `collectAgentTreeMaxEndMs`, `collectAgentTreeDefaultExpanded`, `resolveAgentTreeTotalMs`, `formatAgentTreeDuration`, `formatAgentTreeTotalDuration`, `formatAgentTreeTotalLabel`, `formatAgentTreeTokens`, `resolveAgentTreeStatusIcon`, `resolveAgentTreeBarColorToken`, `computeAgentTreeBar`, `agentTreeNodeHasPayload`, `computeAgentTreeIndent`, `computeAgentTreeInspectorIndent`, `resolveAgentTreeSelectedId`, `agentTreeNodeAriaLabel`, `safeAgentTreeJsonStringify`, `agentTreeInspectorPayload`, `agentTreeLook(options)` (reactive `rootStyle`, `headerStyle`, `titleStyle`, `totalStyle`, `nodesStyle`, `nodeWrapStyle`, `rowStyle(selected)`, `rowHoverStyle(selected)`, `leftStyle(depth)`, `toggleStyle`, `toggleHoverStyle`, `toggleFocusVisibleStyle`, `toggleIconStyle(expanded)`, `toggleIconTint(hovered)`, `toggleSpacerStyle`, `nameButtonStyle`, `nameButtonFocusVisibleStyle`, `statusIconWrapStyle`, `nameStyle`, `roleStyle`, `tokensStyle`, `timingButtonStyle`, `timingFocusVisibleStyle`, `trackStyle`, `barStyle(status, depth, startMs, durationMs, totalMs)`, `durationStyle`, `childrenStyle`, `inspectorWrapStyle(depth)`, `inspectorPanelStyle`, `inspectorHeaderStyle`, `inspectorTitleStyle`, `inspectorGridStyle`, `inspectorColStyle`, `inspectorLabelStyle`, `jsonScrollStyle`, `jsonLinesStyle`, `jsonLineStyle`, `errorStyle`, `ink`, `secondaryInk`, `mutedInk`, `faintInk`, `dangerInk`).
- `packages/tone/src/ui/agent-tree.tsx` additionally exports `ToneAgentTree`, `ToneAgentTreeProps`, the `AgentTree` / `AgentTreeProps` aliases and re-exports the constants, helpers and types above.
