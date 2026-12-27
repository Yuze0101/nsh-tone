---
title: Transfer
description: "ToneTransfer — Tone UI's dual-pane transfer card on NSH (bucket B: two listbox panes of checkbox-indicator option rows around a middle action bar): 16pt-corner card surface with shadowCard, responsive two-column row at ≥420pt and stacked column below (search row, select-all header toggle with mixed state and count, 220pt scroll list, 45% disabled), 32pt recessed search well with accent focus ring, 32pt paper move buttons with rotated chevrons, keyboard arrows/Home/End wrapping past disabled rows, Space/Enter activation, live target ids registered with ToneForm; all colours from tone-* tokens."
order: 73
group: form
---

# Transfer

`ToneTransfer` is Tone's dual-pane transfer card, built on NSH as a **two
`role="listbox"` panes + action bar composition**. The root is Tone's card
surface (`tone-bg-card` fill, 1pt `tone-border` edge, `radii.lg` 16pt corners
continuous, `shadowCard`, 45% opacity when disabled) and switches layout from a
vertical stack (source pane, horizontal action bar, target pane) to a
two-column row (source pane, vertical action bar, target pane) when its measured
width reaches 420pt — Tone's `@[420px]:flex-row` container query, driven here
by `onLayout` since NSH has no container queries. Both panes use
`tone-bg-surface`, a 38pt header (16pt checkbox-indicator select-all toggle
with checked / indeterminate dash / unchecked states and a 14pt/500 title, plus
a 12pt tabular count `checked / total`, numerator only when visible rows are
checked, denominator always the unfiltered pane total), an optional inline
search row (1pt `tone-border-subtle` rule around a 32pt recessed field well:
`tone-border-control-soft` edge, 10pt corners, trough, `tone-control-accent`
edge + 3pt input ring while focused) and a 6pt-padded scroll list of
`role="option"` rows (10pt corners, gap 10, 10/8 padding, 16pt indicator, 14pt/
500 label, 12pt muted description, minHeight 44 on touch; selected
`tone-bg-selected`, hover `tone-bg-hover`, disabled 45%). The middle
`tone-bg-subtle` bar carries two 32×32 paper buttons (`tone-bg-surface`, 1pt
`tone-border-strong`, `shadowXs`, hover, press scale 0.97, focus ring, disabled
45%) that move checked *visible* enabled items to the target or back to the
source; the bar's 1pt `tone-border` rules sit top/bottom when stacked and
left/right side by side, and the chevrons rotate 90° (stacked) / mirror 180°
(back in row layout).

```tsx
import { signal } from "nsh";
import { ToneTransfer, type ToneTransferItem } from "nsh-tone";

const ITEMS: ToneTransferItem[] = [
  { id: "tokens", label: "Design Tokens", description: "Read & export" },
  { id: "deploy", label: "Production Deploy", description: "Cloudflare Pages" },
  { id: "audit", label: "Visual Audit", description: "Automated gate" },
  { id: "drafts", label: "Drafts", description: "Not ready", disabled: true },
];

function ScopePicker() {
  const target = signal<string[]>(["tokens"]);
  return (
    <ToneTransfer
      items={ITEMS}
      value={target()}
      onChange={(next) => target.set(next)}
      style={{ width: 520 }}
    />
  );
}
```

## Types

```ts
export interface ToneTransferItem {
  id: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export type ToneTransferTitles = readonly [string, string];
```

## API — ToneTransfer

`ToneTransfer` (aliases `Transfer`, `TransferItem`, `TransferProps`; default
export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTransferItem>` | — | Every item available to move between the source and target panes, in display order |
| `value` | `ReadonlyArray<string>` | — | Controlled ids currently in the target (right / bottom) pane |
| `defaultValue` | `ReadonlyArray<string>` | `[]` | Initial target ids when uncontrolled |
| `onChange` | `(nextTargetIds: string[]) => void` | — | Called with the next target id array whenever items move to the target or back |
| `titles` | `readonly [string, string]` | `Available` / `Selected`, or `可选列表` / `已选列表` | `[sourceTitle, targetTitle]`; also used as listbox and toggle reader labels |
| `searchable` | `boolean` | `true` | Show an inline search field in both panes; filters by label or description, case-insensitive |
| `listHeight` | `number` | `220` | List body height in points |
| `disabled` | `boolean` | `false` | Disables search fields, header toggles, option rows and move buttons; dims the root to 45% |
| `locale` | `Live<string \| undefined>` | `"en"` | Default copy and reader labels (`zh*` → Chinese): titles, search placeholder/labels, `No items` / `暂无项目`, move button labels |
| `name` | `string` | — | NSH extension: registers the live target id array with the nearest `ToneForm` through `useToneFormValue` |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | NSH extension: reader label on the root card (no role added) |
| `class` / `className` | `string` | — | Root classes (`className` wins) |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra style merged over the root card |
| `testID` | `string` | — | Root test ID; derives pane `-source` / `-target`, header `-source-header` / `-target-header`, toggle `-source-toggle` / `-target-toggle`, toggle indicator `-source-toggle-indicator` / `-target-toggle-indicator`, count `-source-count` / `-target-count`, search row `-source-search-row` / `-target-search-row`, field `-source-search-field` / `-target-search-field`, input `-source-search` / `-target-search`, list `-source-list` / `-target-list`, scroll `-source-scroll` / `-target-scroll`, option `-source-item-${id}` / `-target-item-${id}`, option indicator `-source-item-${id}-indicator` / `-target-item-${id}-indicator`, actions `-to-target` / `-to-source`, action icon wrappers `-to-target-icon` / `-to-source-icon` |

## Look exports (`looks/transfer.ts`)

- `TransferLookOptions { wide?: Live<boolean>; disabled?: Live<boolean>; style?: Live<ViewStyle> }`
- `TransferOptionState { checked: boolean; itemDisabled: boolean; rootDisabled: boolean }`
- `transferLook(options)` returns:
  - Card and panes: `rootStyle` (100% width, minWidth 0, column or row by
    `wide`, overflow hidden, `radii.lg` 16 corners continuous, 1pt
    `tone-border`, `tone-bg-card`, `shadowCard`, 0.45 disabled opacity, merged
    `style`), `paneStyle` (column, `tone-bg-surface`; equal `flexGrow 1` /
    `flexBasis 0` in row layout, `width 100%` stacked).
  - Header: `headerStyle` (row, space-between, gap 8, 12/10 padding, 1pt
    `tone-border` bottom rule), `headerToggleStyle` (row gap 8, minWidth 0,
    `radii.sm`), `headerToggleFocusVisibleStyle` (`focusRing()`),
    `headerToggleDisabledStyle` (0.45), `headerTitleStyle` (14pt/500
    `tone-ink`, one line), `headerCountStyle` (12pt `tone-ink-muted`, tabular
    numerals).
  - Search: `searchRowStyle` (10/8 padding, 1pt `tone-border-subtle` bottom
    rule), `searchFieldStyle` (32pt height, row gap 6, 10pt horizontal padding,
    `radii.md` 10 corners, 1pt `tone-border-control-soft`, `tone-bg-input`,
    input trough, color/box-shadow transition), `searchFieldFocusWithinStyle`
    (`tone-control-accent` edge + `inputFocusRing()`), `searchInputStyle()`
    (borderless transparent Input: 13pt/height 20 pointer, 16pt/height 22
    touch, `tone-ink` ink, `tone-ink-faint` placeholder, `tone-control-accent`
    caret).
  - List and rows: `listViewportStyle(height)`, `listScrollStyle(height)`,
    `listContentStyle` (column gap 2, padding 6), `emptyStyle(height)` /
    `emptyTextStyle` (13pt `tone-ink-faint`, centered), `optionStyle(state)`
    (100% row gap 10, 10/8 padding, `radii.md` 10 corners continuous, touch
    minHeight 44, checked `tone-bg-selected` else transparent, 0.45 opacity when
    item-disabled outside a disabled root, color/opacity transition),
    `optionHoverStyle(state)` (`tone-bg-hover` when enabled and unchecked),
    `optionFocusVisibleStyle` (`focusRing()`), `optionBodyStyle` (column,
    grow/shrink, minWidth 0), `optionLabelStyle` (14pt/500 `tone-ink`, one
    line), `optionDescriptionStyle` (12pt `tone-ink-muted`, one line),
    `indicatorStyle(checked)` (16×16, 6pt corners continuous, 1pt edge;
    checked `tone-accent-solid` fill/edge + `bevelSolid`; unchecked
    `tone-bg-surface` + `tone-border-control` + input trough; color/box-shadow
    transition), `indicatorDashStyle` (8×2 dash, 1pt corners,
    `tone-ink-on-accent`).
  - Actions: `actionBarStyle` (column or row, center/center, gap 6 row or 12
    stacked, 10/8 padding, `tone-bg-subtle`, 1pt `tone-border` left/right in
    row layout or top/bottom stacked), `actionButtonStyle` (32×32, `radii.md`
    10 corners continuous, 1pt `tone-border-strong`, `tone-bg-surface`,
    `shadowXs`, transition), `actionHoverStyle` (`tone-bg-hover`),
    `actionActiveStyle` (scale 0.97), `actionFocusVisibleStyle` (`focusRing()`),
    `actionDisabledStyle` (0.45), `actionIconStyle("forward" | "back")` (15×15
    wrapper, transform `rotate(0/90/180/270deg)` by layout + direction, 160ms
    transform transition).

## Behaviour, keyboard and context

- **Target membership**: the target pane lists every `items` entry whose id is
  in the target ids, in the original `items` order; the source pane lists the
  rest, also in `items` order. Moving to the target appends checked visible ids
  to the target id array; moving back filters them out. Controlled `value`
  drives membership; uncontrolled state starts from `defaultValue`. `onChange`
  receives the next target id array after every move.
- **Checkboxes vs membership**: row/header checkboxes are transfer selection
  state, not membership — rows in both panes start unchecked. Each pane keeps
  its own checked ids. A source/target option press toggles that id; the header
  toggle checks all enabled *visible* rows (all-select) or clears them when
  every enabled visible row is already checked; disabled rows are always
  skipped. Count shows `checkedVisible / totalItems` (numerator only when
  nonzero; denominator ignores the search query). Moving prunes moved ids from
  the corresponding checked set; checked ids hidden by a filter stay checked
  but do not count, cannot be moved, and disable the move button until visible.
- **Search**: both panes have independent queries; matching is case-insensitive
  over `label` and `description` after trim. No matches show `No items` /
  `暂无项目`; the header toggle is disabled when no schema-enabled row is
  visible. Clearing a query restores hidden rows and any still-checked
  selections.
- **Layout**: the root measures its width with `onLayout`; at ≥420pt panes sit
  side by side around a vertical action bar (bar rules left/right, forward
  chevron unrotated, back chevron rotated 180°), below 420pt panes stack around
  a horizontal bar (bar rules top/bottom, chevrons rotated 90° / 270°). The
  initial pre-layout width is 0 (stacked) and reflows on the first layout pass.
  Icons use the bundled `chevron-right` (rotated for back/up) because the
  Lucide subset has no `chevron-left`.
- **Keyboard**: option rows are focus stops (`focusable={!itemDisabled}`);
  header toggles, search inputs and enabled action buttons are native focus
  stops; disabled rows/controls are not. `ArrowDown`/`ArrowUp` wrap through
  enabled visible rows, `Home`/`End` jump to the first/last, skipping disabled
  rows and ignoring IME composition. `Space`/`Enter` use NSH native press
  activation: options toggle checked, the header toggles all, action buttons
  move. Keyboard option activation restores focus to the toggled row after the
  reactive list update via `setTimeout(0)`; forwarded presses do not steal
  focus.
- **Disabled**: root `disabled` dims the card to 0.45, disables search inputs,
  header toggles, every row and both action buttons, and reports disabled
  state; pressing a disabled row/toggle/action throws `ERR_NSH_TEST_DISABLED`.
  A single disabled item dims to 0.45 within an enabled root, cannot be checked
  or moved, and is skipped by toggle-all and keyboard navigation. Disabled
  root + disabled control compounds opacity (0.45 × 0.45 ≈ 0.2025), matching
  Tone's nested disabled classes.
- **Form context**: NSH extension — `name` registers the live target id array
  through `useToneFormValue`, so `ToneForm` submission and `onFormSubmit` see
  it. Other ToneForm/field integration (error, field disabled) is not wired in
  this component.
- **Accessibility**: panes expose `role="listbox"` named by the pane title;
  options expose `role="option"`, label, description, `selected` (checked) and
  `disabled`; header toggles expose `role="button"` named by the title plus
  `pressed` (`true` / `false` / `mixed`) and disabled; action buttons expose
  `role="button"` with `Move selected to target` / `Move selected back to
  source` (or `移入已选列表` / `移回可选列表`). Search inputs are named
  `Filter ${title}` / `筛选${title}`.

## Measurements

- **Light structure (linux pointer, 900×3000)**: 520-wide card at x=20, y=49,
  520×309 (row layout), `#ffffffff` fill, corners 16, 1pt `#e8e8ebff` edge,
  shadows `{0,1,2,0,#09090b09}` + `{0,1,3,-1,#09090b06}`, opacity 1. Source
  pane 232×307 (x=21, y=50), target pane 232×307 (x=307, y=50), both
  `#ffffffff`. Action buttons 32×32: to-target at x=264, y=168; to-source at
  x=264, y=206 (38pt apart), 10pt corners, 1pt `#d4d4d8ff` edge, `#ffffffff`
  fill, shadow `{0,1,2,0,#09090b0a}`, disabled opacity 0.45. Header 232×38,
  bottom rule `#e8e8ebff`; toggle 94×17 at x=33, y=60, title 14pt/500
  `#09090bff`, count `4` 12pt/400 `#505056ff`; unchecked indicator 16×16
  `#ffffffff` fill, `#8c8c91ff` edge, 6pt corners, trough `#09090b06`. Search
  row 232×49 at y=88 with bottom rule `#09090b0e`; field well 212×32 at x=31,
  y=96, `#ffffffff` fill, 10pt corners, `#8c8c91ff` edge, trough; input 171×20
  at x=61, y=102. List 232×220 at y=137; option 220×47 at x=27, y=143, 10pt
  corners; label 14pt/500 `#09090bff`, description 12pt/400 `#505056ff`;
  indicator 16×16 at x=37, y=158; disabled Drafts row opacity 0.45; target pane
  starts with Design Tokens unchecked (`selected=false`). Typing in search
  focuses the field: edge `#09090bff`, shadows trough + `{0,0,0,3,#09090b29}`.
- **Selection and moves**: checking Production Deploy fills its row
  `#09090b0f` and its indicator `#09090bff` with bevel
  `{0,1,2,0,#09090b17}`, sets header `pressed="mixed"`, count `1 / 4`, enables
  to-target (opacity 1). Header toggle selects the 3 enabled visible rows
  (Drafts skipped): `pressed="true"`, count `3 / 4`; pressing again clears:
  `pressed="false"`, count `4`. Moving prunes the moved ids from the
  source checked set and leaves target rows unchecked (checks are not
  membership); `onChange` logs `tokens+deploy+whatsnew`; target list order is
  `Design Tokens`, `Production Deploy`, `What's New`; target count `3`,
  source count `2`.
- **Filter**: source query `cloud` matches description `Cloudflare Pages` and
  shows only Production Deploy; undo restores the hidden checked item; `zzz`
  shows `No items`, disables the header toggle (`pressed="false"`) and
  to-target while the checked item is hidden; clearing restores both. Target
  query `read` leaves Design Tokens; header toggle checks only it (`1 / 2`,
  `pressed="true"`), and moving back removes only tokens.
- **Narrow stack (360 wide)**: card 360×506 at x=20, y=398; source 358×227
  (x=21, y=399), target 358×227 (x=21, y=676); action buttons 32×32 at y=635,
  x=162 and x=206 (44pt apart), bar between them 50pt high with top/bottom
  rules. Custom titles `Available` / `Assigned`; target defaults to unchecked
  Production Deploy; uncontrolled move logs `deploy+tokens` and the target
  shows Design Tokens then Production Deploy. `searchable={false}` removes
  both search rows and target shows `No items`.
- **Keyboard (520 wide, searchable=false)**: Tab twice reaches first option
  Production Deploy; Space checks (`1 / 4`, mixed); Down → Visual Audit Space
  checks; Down skips disabled Drafts → What's New Space checks (`3 / 4`,
  pressed true); Down wraps to Deploy, Space unchecks (`2 / 4`, mixed); Up/Up
  wrap and step, Home → Deploy, End → What's New; Tab reaches to-target; Enter
  moves checked Visual Audit + What's New (`tokens+audit+whatsnew`), target
  list `Design Tokens / Visual Audit / What's New`, source left `Production
  Deploy / Drafts`, source count `2`, to-target disabled.
- **Locale and form**: `locale="zh-CN"` titles `可选列表` / `已选列表`, labels
  `筛选可选列表` / `筛选已选列表`, move labels `移入已选列表` /
  `移回可选列表`, items `设计令牌` / `生产部署` / `视觉审计`, counts `2` / `1`.
  `ToneForm` with `name="layers"` and `defaultValue={["deploy"]}`, moving
  Design Tokens and submitting yields `{"layers":["deploy","tokens"]}`.
- **Dark tokens**: card `#171719ff` fill, `#262629ff` edge, shadow
  `{0,1,2,0,#00000052}`, panes `#171719ff`; header bottom rule `#262629ff`,
  search row bottom rule `#ffffff0f`, search well `#121213ff` fill,
  `#6d6d73ff` edge, inset trough `{0,1,1.5,0,#0000003d}`; title 14pt/500
  `#fafafaff`, count 12pt/400 `#b4b4baff`, option label `#fafafaff`, option
  description 12pt/400 `#b4b4baff`; unchecked indicator `#171719ff` fill,
  `#6d6d73ff` edge, inset trough; checked indicator `#fafafaff` fill/edge,
  bevel `{0,1,2,0,#00000057}`; checked option row `#ffffff1a`; action button
  `#171719ff` fill, `#3f3f44ff` edge, shadow `{0,1,2,0,#00000047}`; disabled
  action opacity 0.45; disabled root opacity 0.45; empty text `#94949bff`.

## Differences from Tone

- **Container query → measured width**: Tone uses CSS `@[420px]:flex-row`;
  NSH has no container queries, so the root measures width through `onLayout`
  and switches layout at ≥420pt (0 before first layout → stacked first frame).
- **No DOM/ref forwarding**: Tone extends `div` attributes and forwards a ref;
  the NSH component accepts `class`/`className`, `style`,
  `accessibilityLabel`/`aria-label` and `testID`, and uses `View`/`Text`/
  `nsh/base` `Input`/`Scroll`. `titles` is `readonly [string, string]`.
- **Icons**: Tone uses `chevron-left` for the move-back button; NSH's bundled
  Lucide subset has only `chevron-right`, so the back arrow is that glyph
  rotated 180° (row layout) or 270° (stacked); the forward arrow rotates 90°
  when stacked.
- **RTL**: Tone flips chevrons and container borders under `dir="rtl"`; NSH
  has no direction context, so LTR geometry only.
- **Checkbox indicator**: Tone's `ToneCheckboxIndicator` is reproduced through
  the transfer look's own 16pt indicator styles (same tokens, bevel/trough,
  check icon 11pt and 8×2 dash), so it needs no extra checkbox import.
- **Keyboard/IME**: Tone's search only guards Enter during IME composition;
  NSH option navigation guards `e.isComposing` and adds Home/End, focus
  restoration after keyboard toggles, and native Space/Enter activation.
- **Extensions**: `name` form registration (`useToneFormValue`), `locale`
  accepting a `Live` string, `style` merging over the root card, root
  `accessibilityLabel`, and derived `testID` slots. Tone's `locale`
  (`ToneLocale`) is replaced by `Live<string | undefined>` (`zh*` → Chinese)
  and default copy matches Tone's English/Chinese strings.
- **Disabled compounding**: inner disabled controls keep their own 0.45
  opacity inside a 0.45-opacity disabled root (effective ≈0.2025), matching
  Tone's nested `disabled:opacity-*` classes.
