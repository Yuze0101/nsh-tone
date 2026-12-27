---
title: Tree Select
description: "ToneTreeSelect — Tone UI's searchable hierarchical single/multi select on NSH (bucket B: View/Text tree + Combobox trigger + nsh/base Popover / ToneSheet): recessed field trigger (path display, multi chips +N, clear button, rotating chevron), 248pt-min paper popup on desktop and bottom Sheet on touch, inline search filter that auto-expands matching branches, 20/40pt chevron slots, 16pt checkbox indicators, badges, selected/hover/disabled states, multi footer count and Clear, keyboard arrows/Home/End/Right/Left/Enter/Space skipping disabled rows, ToneField/ToneFieldset/ToneForm context; all colours from tone-* tokens."
order: 72
group: form
---

# Tree Select

`ToneTreeSelect` is Tone's hierarchical picker, built on NSH as a **Tree +
Combobox composition**: the trigger is Tone's opaque recessed field surface
(sm 32 / md 36 / lg 42pt, 10pt corners, 1pt `tone-border-control-soft` edge,
`tone-bg-input` fill and input trough, `tone-control-accent` edge + 3pt ring
when open/focused, `tone-danger` edge + danger ring when invalid, and
`tone-bg-disabled` fill / `tone-ink-disabled` ink when disabled). It shows a
single value (optionally the full ancestor path with `showPath`) or up to
`maxTagCount` multi-select chips collapsing into a `+N` badge, plus a clear
button and a rotating chevron. On desktops (`platform.idiom === "desktop"`) an
`nsh/base` `Popover` presents the paper popup (at least 248pt wide, matching
the trigger width, 16pt corners, 1pt `tone-border` edge, popover shadow, 160ms
opacity/scale enter/exit); on touch screens (non-desktop idiom or
`forceMobileSheet`) a `ToneSheet` bottom sheet holds the same tree.

Inside the popup a search row sits on top (hairline underline on desktop, a
recessed field well on touch). Typing filters by `label` case-insensitively:
a matching node keeps all its children, a matching child keeps its ancestors,
and every branch auto-expands while searching. Below it a `role="tree"` scroll
area (max 240pt desktop; 48vh clamped to 220–480pt on touch) renders
`role="treeitem"` rows: 14pt pointer / 18pt touch indent per level, 20pt
(40pt touch) chevron slots rotating 90° when open (leaves keep a spacer), a
`check` icon on the selected single row, and 16pt checkbox indicators in
multiple mode (`tone-accent-solid` fill with a subtle bevel, or
`tone-bg-surface` + `tone-border-control` + trough). `selectable={false}`
branches expand only (no selected state, no checkbox); nodes can carry a
`badge` and a 14pt icon (`ToneIconName` or a custom element). Disabled nodes
dim to 45% and cannot be selected or focused, but their chevron still expands;
selected rows use `tone-bg-selected`, hover `tone-bg-hover`. Multiple mode
adds a footer with the selected count and Clear.

```tsx
import { signal } from "nsh";
import { ToneTreeSelect, type ToneTreeSelectNode } from "nsh-tone";

const NODES: ToneTreeSelectNode[] = [
  {
    value: "core",
    label: "Core System",
    selectable: false,
    icon: "layers",
    children: [
      { value: "tokens", label: "Tokens", badge: "L0" },
      { value: "primitives", label: "Primitives", badge: "L1" },
    ],
  },
  {
    value: "design",
    label: "Design",
    icon: "folder",
    children: [
      { value: "button", label: "Button", badge: "Stable" },
      { value: "input", label: "Input", disabled: true },
    ],
  },
];

function ComponentPicker() {
  const value = signal("primitives");
  return (
    <ToneTreeSelect
      label="Component"
      required
      description="Core, Design and utilities"
      nodes={NODES}
      showPath
      defaultExpandAll
      value={value()}
      onChange={(v) => value.set(String(v))}
    />
  );
}
```

## Types

```ts
export type ToneTreeSelectSize = "sm" | "md" | "lg";

export interface ToneTreeSelectNode {
  value: string;
  label: string;
  icon?: ToneIconName | JSX.Element;
  badge?: string;
  disabled?: boolean;
  selectable?: boolean;
  children?: ReadonlyArray<ToneTreeSelectNode>;
}
```

## API — ToneTreeSelect

`ToneTreeSelect` (aliases `TreeSelect`, `TreeSelectProps`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `nodes` | `ReadonlyArray<ToneTreeSelectNode>` | — | Hierarchical nodes in order; any `children` make a branch |
| `value` | `string \| string[]` | — | Controlled value (string single, array multiple) |
| `defaultValue` | `string \| string[]` | `""` single / `[]` multiple | Initial uncontrolled value |
| `onChange` | `(value: string \| string[]) => void` | — | Tone-style callback: string in single mode, array in multiple mode |
| `onValueChange` | `(value: string \| string[]) => void` | — | NSH convenience alias (same signature) |
| `multiple` | `boolean` | `false` | Multi-select: chips in trigger, row checkbox indicators and footer |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | sm 32 / md 36 / lg 42pt trigger |
| `searchable` | `boolean` | `true` | Inline search row; filters and auto-expands matching branches |
| `clearable` | `boolean` | `true` | Clear button while something is selected (hidden when disabled) |
| `showPath` | `boolean` | `false` | Single trigger shows the full ancestor path |
| `pathSeparator` | `string` | `" / "` | Path separator |
| `maxTagCount` | `number` | `2` | Visible chips before collapsing into `+N` |
| `defaultExpanded` | `ReadonlyArray<string>` | `[]` | Branch values expanded initially |
| `defaultExpandAll` | `boolean` | `false` | Expand every branch initially |
| `placeholder` | `string` | `Select item...` / `选择节点...` | Placeholder when empty and default sheet title |
| `searchPlaceholder` | `string` | `Search tree...` / `搜索层级节点...` | Search placeholder and reader name |
| `emptyLabel` | `string` | `No matching nodes` / `无匹配节点` | Empty / no-match copy |
| `mobileSheet` | `boolean` | `true` | Use the bottom sheet on non-desktop platforms (`false` always uses Popover) |
| `mobileTitle` | `string` | `placeholder` | Bottom sheet title |
| `forceMobileSheet` | `boolean` | `false` | Force the bottom sheet on desktop too |
| `locale` | `Live<string \| undefined>` | `"en"` | Default copy and reader-label language (`zh*` → Chinese) |
| `id` | `string` | — | Trigger `nativeID`; inside `ToneField` defaults to the field `controlId` |
| `name` | `string` | — | Form field name: registers the value (string single / array multiple) with `ToneForm` and resolves its error; inside `ToneField` defaults to the field name |
| `disabled` | `boolean` | `false` | Disabled trigger (disabled fill/ink, cannot open or focus, clear hidden); also inherits `ToneField` / `ToneFieldset` disabled state |
| `required` | `boolean` | `false` | Appends ` *` to the label (inherits `ToneField.required` inside a field) |
| `error` | `string \| boolean \| null` | — | Non-empty string shows a `role="alert"` row and marks the field invalid; `true` is invalid only; `false` suppresses inherited form/field errors |
| `invalid` | `boolean` | `false` | NSH extension: mark invalid without a message |
| `label` | `string` | — | NSH extension: visible label above the field (13pt/500 `tone-ink`, required appends `*`); not rendered inside `ToneField` |
| `description` | `string` | — | NSH extension: help line under the field (12pt/400/line-height 19.8 `tone-ink-muted`); not rendered inside `ToneField` |
| `open` | `boolean \| null` | — | NSH extension: controlled popup visibility; the component owns it when omitted |
| `defaultOpen` | `boolean` | `false` | NSH extension: open at first while uncontrolled |
| `onOpenChange` | `(e: { open: boolean; reason?: OpenChangeReason }) => void` | — | Called when opening/closing (trigger, outside press, Escape, back, single selection, clear) |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Invalid-state alias (no error row) |
| `aria-describedby` | `string` | — | Becomes the trigger `accessibilityDescription` when no error/description text exists |
| `aria-labelledby` | `string` | — | Accepted for Tone parity (NSH has no DOM id association; the reader name resolves `accessibilityLabel` → `aria-label` → `label`) |
| `aria-required` | `boolean \| "true" \| "false"` | — | Accepted for Tone parity |
| `accessibilityLabel` / `aria-label` | `string \| null` | `label` | Trigger reader name |
| `accessibilityHint` | `string \| null` | — | Trigger reader hint |
| `class` / `className` | `string` | — | Root wrapper classes (`className` wins) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the trigger style |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Merged over the root wrapper style |
| `testID` | `string` | — | Root test ID; derives trigger `-trigger`, value text `-value`, clear `-clear`, chip `-chip-${value}` / `-chip-${value}-remove`, popup content `-content`, search row `-search-row`, search `-search`, search clear `-search-clear`, tree `-tree`, tree scroll `-tree-scroll`, row `-node-${value}`, chevron `-chevron-${value}`, label `-label-${value}`, group `-group-${value}`, checkbox mark `-mark-${value}`, footer `-footer` / `-footer-clear`, error `-error`, sheet `-sheet` |

## Look exports (`looks/tree-select.ts`)

- `treeSelectLook(options)` (`size`, `open`, `invalid`, `disabled`, `multiple`,
  `style` all `Live`):
  - Trigger: `rootStyle` (column, gap 6, minWidth 0), `triggerStyle` (row,
    justify-between, gap 6; fixed height for single, minHeight + 4pt vertical
    padding for multiple; 12pt horizontal; `radii.md` corners; 1pt edge
    `tone-border-control-soft` → `tone-control-accent` open / `tone-danger`
    invalid; fill `tone-bg-input`, disabled `tone-bg-disabled`; shadow trough /
    input focus ring / danger focus ring), `triggerHoverStyle`,
    `triggerFocusStyle`, `triggerContentStyle` (wrapping chips + gap 4),
    `valueTextStyle(placeholder)` (sm 13 / md 14 / lg 15, placeholder
    `tone-ink-faint`, disabled `tone-ink-disabled`), `trailingStyle`,
    `triggerChevronStyle(open)` (14×14, rotates 180°, 160ms transform).
  - Multi: `chipStyle` (13pt/500 chip, row gap 4, 8/2 padding, 6pt corners,
    1pt `tone-border`, `tone-bg-subtle` fill), `chipTextStyle` (13pt/500/18.2
    line height), `chipRemoveStyle` (16pt pointer / 24pt touch),
    `chipRemoveFocusVisibleStyle`, `chipRemoveDisabledStyle`,
    `chipRemoveHitSlop` (4 on touch), `overflowBadgeStyle` /
    `overflowBadgeTextStyle` (`+N` 12pt/500 muted).
  - Clear: `clearButtonStyle` (16 / 24pt), `clearHoverStyle`,
    `clearFocusVisibleStyle`, `clearHitSlop` (6 on touch).
  - Search: `searchRowStyle()` (desktop row gap 8, 10/8 padding, 1pt
    `tone-border-subtle` bottom line; touch recessed field well 1pt
    `tone-border-control-soft`, 10pt corners, `tone-bg-input`, trough),
    `searchRowFocusWithinStyle()` (desktop bottom border accent; touch accent
    edge + input focus ring), `searchInputStyle()` (borderless transparent
    Input: 13pt/height 20 pointer, 16pt/height 22 touch), `searchClearStyle` /
    `searchClearHoverStyle` / `searchClearFocusVisibleStyle` (20×20).
  - Tree: `treeViewportStyle` (padding 4), `treeScrollStyle(maxHeight)`,
    `treeListStyle` (column gap 2), `emptyStyle` / `emptyTextStyle`,
    `rowStyle(depth, selected, disabled, hovered, touch)` (width 100%, row gap
    4, indent `depth × (14|18) + 6`, right 8, `radii.md`, touch minHeight 44;
    selected `tone-bg-selected`, hover `tone-bg-hover`, disabled opacity 0.45),
    `rowFocusVisibleStyle` (`focusRing()`), `chevronSlotStyle(touch, hot)`
    (20 / 40pt, hover `tone-bg-active`), `rowChevronStyle(open)` (13×13 rotates
    90°), `leafSpacerStyle`, `contentStyle(touch)` (row, space-between, gap 8,
    6 padding vertical / touch 8 and minHeight 44), `contentMainStyle` (row gap
    8), `nodeLabelStyle(selected, hovered, touch)` (14pt pointer / 15pt touch,
    selected 500 `tone-ink`, otherwise 400 `tone-ink-secondary`, hover
    `tone-ink`), `iconWrapStyle` (0.75 opacity), `indicatorStyle(selected)`
    (16×16, 6pt corners, 1pt edge, selected `tone-accent-solid` + bevel,
    otherwise `tone-bg-surface` + `tone-border-control` + trough),
    `rowTrailingStyle` / `badgeStyle` / `badgeTextStyle` (12pt/500 muted,
    `tone-bg-subtle` fill, 6pt corners).
  - Footer and popup: `footerStyle` (1pt `tone-border` top, 10/6 padding),
    `footerCountStyle` (13pt muted tabular), `footerClearStyle` /
    `footerClearHoverStyle` / `footerClearFocusVisibleStyle` /
    `footerClearTextStyle` (13pt/500 `tone-ink-secondary`), `popupStyle(width)`
    (`tone-bg-popover` fill, 1pt `tone-border`, `radii.lg` 16 corners
    continuous, padding 0, minWidth 248, width `max(248, width)`, overflow
    hidden, `shadowPopover`, 160ms opacity/transform transition),
    `popupBodyStyle` (gap 4).

## Behaviour, keyboard and context

- **Values**: single `onChange` emits a string (`""` on clear); multiple
  `onChange` emits an array (toggling appends new values, unchecking keeps the
  rest; `[]` on clear). Multi chips show node `label`s and collapse past
  `maxTagCount` into `+N`. Single `showPath` shows
  `pathLabels.join(pathSeparator)`. Controlled `value` drives the display;
  uncontrolled state lives in the component; unknown values keep the selection
  array but render no label (Tone parity).
- **Selection semantics**: `selectable={false}` branches omit the selected
  state and the multiple checkbox and only toggle expansion; other branches
  and leaves are selectable. Single selection closes the popup immediately
  and returns focus; multiple selection keeps it open and retains row focus.
  Chip remove, clear button and footer Clear are nested pressables and never
  open the popup.
- **Search**: filters immediately by case-insensitive label substring; while
  searching every matching path auto-expands, and clearing restores manual
  expansion. A non-empty query shows a 20×20 clear-search button (`Clear
  search` / `清空搜索`); no matches render centred `No matching nodes` /
  `无匹配节点`.
- **Open/close presentation**: desktop `nsh/base` `Popover` (`placement="bottom"`,
  `align="start"`, `offset=6`, `margin=8`, opacity + scale 0.96 transition);
  touch `ToneSheet` (`side="bottom"`, title `mobileTitle ?? placeholder`, with
  close button and grabber by default; back/Escape close). Trigger press
  toggles; outside press/Escape close; closing clears query, hover and focus
  state and unbinds the search keymap. With controlled `open`, every change
  calls `onOpenChange({ open, reason })`.
- **Keyboard**: a focused trigger opens with `ArrowDown`/`ArrowUp` while
  closed. On open the search field takes focus (or the selected/first enabled
  row when `searchable=false`). Because NSH native Inputs keep arrow keys, a
  `keymap.bind("down", …, { when: "always", forFocus: true })` binding (active
  while the search field is focused) hands Down to the tree; it is ignored
  during IME composition. Tree rows support `ArrowDown`/`ArrowUp` (skipping
  disabled rows), `Home`/`End`, `ArrowRight` (expand or enter the first enabled
  child) and `ArrowLeft` (collapse or move to the parent). `Enter`/`Space` use
  NSH native press activation (single select, multiple toggle, branch-only
  expand) without duplicate keydown handling. After focus moves, a
  `setTimeout(0)` focus restore keeps the row focused across reactive
  re-renders. Disabled triggers and nodes are not focusable; pressing a
  disabled trigger throws `ERR_NSH_TEST_DISABLED`.
- **Form context**: reads `ToneFormContext`, `ToneFieldContext` and
  `ToneFieldsetContext`. `name ?? field.name` registers a live value with the
  form through `useToneFormValue` (string or `""` single, array multiple).
  Error resolution prefers an explicit non-empty `error`, honors `error={false}`
  suppression, then the field error, then form `errors[name]`. `invalid` also
  includes the `invalid` prop, field invalid state and `aria-invalid`;
  `disabled` merges `props.disabled`, field and fieldset disabled state;
  `required` inherits from the field; `nativeID` is `id ?? field.controlId`.
  Inside a `ToneField` the component does not render its own label/description
  and suppresses its inline error row when the field already shows one.
  `accessibilityDescription` picks the error message, `description`, field
  description, then `aria-describedby`.

## Measurements

- **Light structure and styles (420-wide fields, linux pointer, 900×1700)**:
  single trigger 420×36 (x=20, y=42), `#ffffffff` fill, `#8c8c91ff` edge,
  corners `[10,10,10,10]`, 1pt edge, trough `{0,1,2,0,#09090b06}`; sm 200×32,
  lg 220×42. Label `Component *` 13pt/500 `#09090bff`, description 12pt/400/
  line-height 19.8 `#505056ff`. Trigger role `combobox`, name `Component`,
  value `Primitives`, description `Pick a component`. Error trigger edge
  `#ce2d32ff` + 3pt ring `#ce2d322e`; alert `Choose a node` 420×20, error text
  12pt/400/19.8 `#bf2328ff`. Disabled trigger `#09090b0a` fill, `#e8e8ebff`
  edge, opacity 1, `enabled=false`, press throws `ERR_NSH_TEST_DISABLED`.
  Multi trigger height 36, chip 81×24 (x=33) with `#fafafaff` fill,
  `#e8e8ebff` edge and 6pt corners, remove button 16×16 (`Remove Tokens`),
  clear 16×16; reader value `Tokens, Primitives`. Chinese `locale="zh-CN"`
  path value `工程 / 前端`.
- **Desktop popup (420-wide trigger)**: opening sets `expanded=true`, accent
  edge `#09090bff` and 3pt ring `#09090b29`; popup content x=21, width 418,
  height 201 (y=85); search row 418×37 with 1pt bottom border (accent
  `#09090bff` while focused), search input 377×20 (x=52), tree x=25 width 410
  height 152. Five top-level rows: Core System 410×29 (x=25), 10pt corners,
  label 14pt/400 `#323236ff`, 20×20 chevron slot (x=31), level 1, branch-only
  with no selected state. Expanding Core renders Tokens 410×30 at level 2 with
  an L0 badge (12pt/500 `#505056ff`) and a 410-wide group; Primitives is
  `selected=true` with `#09090b0f` fill and 14pt/500 `#09090bff` label.
  Searching `gam` leaves `Design / Gamma Child / Gamma` with Design
  `expanded=true`; clearing the search restores the full top-level rows.
  Expanding Design shows the disabled Input row at opacity 0.45; pressing
  Button sets the single value `Button`, sets `expanded=false` and lets the
  popup exit, and shows the 16×16 clear button. Clearing does not open the
  popup, restores the placeholder `Select component`, and empties
  `accessibilityValue`. A 200-wide (sm) trigger yields a 246-wide content
  (248 popup minimum).
- **Multiple and footer**: pressing the Tokens chip remove button while closed
  removes Tokens (value `primitives`) without opening the popup. Expanded Core
  shows the unchecked Tokens mark (`#ffffffff` fill, `#8c8c91ff` edge, 6pt
  corners, trough `#09090b06`) and the checked Primitives mark (fill/edge
  `#09090bff`, bevel `#09090b17`); Primitives is `selected=true`. Adding Button
  and Alpha makes the value `primitives,button,alpha`, chips
  `PrimitivesButton+1`, and the footer `3 selected` / `Clear`. Footer Clear
  empties to `[]`, restores placeholder `Pick layers`, hides the footer and
  keeps the tree open; Escape closes.
- **Keyboard**: opening the no-search field focuses the selected Gamma row;
  Up skips disabled Blocked to Alpha, Up to Design, Right expands Design
  (Button/Input/Gamma Child appear); Down reaches Button, Down skips disabled
  Input to Gamma Child, Space selects single and closes (value `Gamma Child`).
  Reopening focuses Gamma Child; Up×2 to Design, Left collapses, Right expands,
  Home to Core System, Right expands and enters Tokens, End to Gamma, Space
  selects; trigger Down reopens after focus returns. In a searchable field
  (search focused), Down enters the first enabled row Core System, Right
  expands Core, Down×2/Up lands on Tokens, Space selects Tokens and closes.
- **Touch sheet**: on non-desktop platforms opening shows `role=dialog` named
  `Select component`, title `Select component` and a Close button; rows are 44
  high and 858 wide, chevron slots 40×40. The search row is a recessed field
  well 866×40 (10pt corners, 1pt edge, `#ffffffff` fill, accent edge + 3pt
  ring `#09090b29` when focused) with an 819×22 input (x=51). Typing `prim`
  leaves `Core System / Primitives / L1`; picking Primitives closes the sheet
  and sets value `Primitives`. Reopening then pressing back closes the sheet
  with `expanded=false`.
- **Dark tokens**: trigger `#121213ff` fill, `#6d6d73ff` edge, trough
  `{0,1,1.5,0,#0000003d,inset}`; disabled `#ffffff0b` fill, `#262629ff` edge;
  chip `#121213ff` fill, `#262629ff` edge, 13pt/500/line-height 18.2
  `#fafafaff` text; label `#fafafaff`, description `#b4b4baff`; error text
  12pt `#ff9592ff`, error edge `#cb3c41ff` + ring `#cb3c413d`; unselected row
  label `#d4d4d8ff`, selected row `#ffffff1a` fill and 14pt/500 `#fafafaff`
  label; badge 12pt/500 `#b4b4baff`; unchecked mark `#171719ff` fill,
  `#6d6d73ff` edge, inset trough; checked mark `#fafafaff` fill/edge; footer
  top edge `#262629ff`, count 13pt `#b4b4baff`, Clear 13pt/500 `#d4d4d8ff`;
  the popup follows `tone-bg-popover` / `tone-border` / `shadowPopover`.
- **Form integration**: inside a `ToneForm` (`errors={{ component: "Pick from
  form" }}`) and `ToneField name="component"`, the trigger inherits the danger
  edge `#ce2d32ff` + ring `#ce2d322e` and description `Pick from form`, with
  only the ToneField alert on the page (2 alerts total: field + standalone
  Target). Picking Alpha sets the value `Alpha`; clearing the form error
  restores the `#8c8c91ff` edge and field description `Pick a form node`, and
  submitting the form yields `{"component":"alpha"}`.

## Differences from Tone

- **Foundation**: Tone's `ToneTreeSelect` builds on native button/div markup,
  Framer Motion, TonePortal/ToneGlassSurface/ToneSheet/ToneCollapse; NSH builds
  it as bucket B from `View`/`Text` rows (`role="treeitem"`, `accessibilityLevel`
  depth, `accessibilityState` expanded/selected/disabled) plus `nsh/base`
  `Popover` (desktop) and `ToneSheet` (touch). There are no nested DOM buttons,
  no glass material, and no Framer Motion chip/clear enter-exit or
  ToneCollapse branch animations (chips/clear appear immediately, branches
  mount/unmount immediately).
- **Popup surface and sizing**: Tone uses a glass floating surface
  (`tone-glass-floating`, 16pt corners); NSH uses the solid `tone-bg-popover`
  paper with 1pt `tone-border`, 16pt corners and `shadowPopover`, measuring the
  trigger through `onLayout` to set `max(248, trigger width)` (Tone uses
  matchWidth). There is no viewport `max-w-[calc(100vw-16px)]`; Popover margin 8
  keeps it on screen. The tree scroll caps at 240pt desktop and 48vh clamped to
  220–480pt touch (Tone uses 48vh without clamp).
- **Search row border**: Tone uses `tone-glass-border` on the desktop underline;
  NSH uses `tone-border-subtle` and switches to `tone-control-accent` through
  `focusWithinStyle`. The touch search row uses the field-well tokens
  (`tone-border-control-soft`, `tone-bg-input`, trough, inputFocusRing).
- **No hidden inputs or DOM attributes**: Tone renders hidden `<input>`s when
  `name` is set (one per value in multiple mode); NSH has no DOM form and
  instead registers live values with `ToneForm` through `useToneFormValue`
  (string single / array multiple), using `name` only as the field name outside
  a form. `id` sets the trigger `nativeID` (the field `controlId` inside a
  field); `aria-labelledby` is accepted only (reader name resolves
  `accessibilityLabel` → `aria-label` → `label`); `aria-describedby` becomes
  `accessibilityDescription` when there is no error/description; `aria-invalid`
  / `aria-required` feed state; `aria-selected` is omitted on
  `selectable=false` branches (as in Tone).
- **Keyboard implementation**: Tone handles Enter/Space inside treeitem
  `onKeyDown` with `preventDefault`; NSH relies on native Enter/Space
  activation of a focusable pressable `View` (avoiding double firing) and only
  handles arrows/Home/End/Right/Left on rows. Native Inputs keep arrow keys, so
  the focused search field hands Down to the tree through `keymap.bind("down",
  …, { when: "always", forFocus: true })` (ignored during IME composition)
  rather than input `onKeyDown`. NSH desktop clicks do not focus, so pressing a
  row focuses it explicitly and a trailing focus restore survives reactive
  re-renders.
- **Touch detection and Sheet**: Tone uses a `useToneIsMobile` viewport check;
  NSH checks `platform.idiom !== "desktop"` (disabled by `mobileSheet=false`,
  forced by `forceMobileSheet`). The sheet is `ToneSheet` (close button,
  grabber, title as dialog reader name).
- **Form-field integration**: Tone inherits name/disabled/required/controlId/
  describedBy from `ToneFieldContext` and calls `useToneFormError`; NSH uses its
  own `form-context` (`ToneFormContext` / `ToneFieldContext` /
  `ToneFieldsetContext`) with value registration, error resolution (explicit
  `error` wins, `false` suppresses), merged field/fieldset disabled state,
  required inheritance and duplicate error-row suppression. `label` /
  `description` are NSH extensions (Tone relies on an outer `ToneField`) and are
  hidden inside a `ToneField`.
- **No haptics or sound**: Tone fires `triggerToneHaptic` and
  `triggerToneSound("tick")` on select/expand/clear; NSH plays no sound and has
  no haptics.
- **Error row**: NSH keeps the existing `fieldErrorStyle` (12pt/400/line-height
  19.8, `#bf2328ff` / `#ff9592ff`) rendered immediately — no `ToneCollapse` or
  `lastErrorRef` latch; Tone's row uses `pt-1 text-sm font-medium` with a 12pt
  `circle-alert`. **Icons/nodes**: Tone accepts `icon?: ReactNode`; NSH accepts
  `icon?: ToneIconName | JSX.Element` (strings render a 14pt `ToneIcon` tinted
  `tone-ink-muted`, custom elements sit in a 0.75-opacity wrapper). Row labels
  are 14pt pointer / 15pt touch with 29–30pt / 44pt row heights matching Tone's
  `text-caption` / `text-base`.
- **NSH extras**: `onValueChange` alias, controlled `open`/`defaultOpen`/
  `onOpenChange`, `label`/`description`/`invalid`, `accessibilityLabel`/`Hint`/
  `aria-label`, `class`/`className`/`style`/`wrapperStyle`, derived `testID`s,
  `TreeSelect` / `TreeSelectProps` aliases and a default export.
