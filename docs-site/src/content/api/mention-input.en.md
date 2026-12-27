---
title: Mention Input
description: "ToneMentionInput — Tone UI's caret-anchored mention/autocomplete input on NSH `nsh/base` Input + `Overlay` (bucket C: Input + Popover): detects `@`, `#`, `/` or custom triggers at a word boundary before the caret, filters a static pool (label / value / description / keywords) or dynamic `getItems(trigger, query)`, and opens a floating glass listbox anchored to the input caret's `onCaretMove` page bounds (272pt wide, lg corners, 34pt header, 224pt max / 88pt min list, 44pt touch rows). Pointer press or ArrowUp/Down + Enter/Tab replaces the active token, restores the caret and reports a selection; Escape / outside press closes; IME composition closes and suspends detection; single-line Enter submits, multiline Enter adds a newline and Cmd/Ctrl+Enter submits; form/field contexts register the value with ToneForm and show inline danger-ink errors through ToneCollapse."
order: 106
group: core
---

# Mention Input

`ToneMentionInput` is Tone's **caret-anchored mention/autocomplete input**:
typing `@`, `#`, `/` (or custom triggers) at a word boundary before the
caret opens a floating glass suggestion listbox anchored to the caret.
Suggestions come from a static `items` pool filtered by trigger and query
(label, value, description, keywords) or from a dynamic
`getItems(trigger, query)` provider; picking one replaces the active
`trigger + query` span, restores the caret after the inserted token and
reports a `ToneMentionSelection`. The input integrates with Tone's
field/fieldset/form contexts and renders an inline error row through
`ToneCollapse`.

NSH has no DOM portal or hidden mirror measurement. The field is an
`nsh/base` `Input` (`role="combobox"`), the popup is an NSH `Overlay`
anchored directly to the input's caret `pageBounds` (reported by
`onCaretMove`), and popup motion uses `createMotion()` channels with
`Easing.bezier` (bucket C: Input + Popover).

## Layout and geometry

| Element | Value |
|---|---|
| input font | 16pt on touch (`axis.pointer`), else `sm` 13 / `md` 14 / `lg` 15 |
| input single-line height | `sm` 32 / `md` 36 / `lg` 42 (from `inputLook`) |
| input multiline | `rows` (default 3) → `ceil(rows × fontSize × 1.45 + 16)` min height, 8pt vertical padding, 12 / 14pt horizontal padding, native auto-grow |
| input radius / edge | `md` 10pt corners, recessed `tone-input` well + `inputTrough`, focus ring in `tone-control-accent` |
| popup width | `min(272, max(0, viewportWidth − 16))`; 272 when viewport width is unavailable |
| popup | `glassSurfaceLook("floating")`, 1pt border, `lg` 16pt corners, clipped (`overflow: hidden`) |
| popup placement | anchored to caret bounds, `placement="bottom"`, `align="start"`, 6pt offset, 8pt margin; NSH `Overlay` flips when the other side has room |
| popup header | 34pt minimum height, 10 / 6pt padding, 1pt `tone-border-subtle` bottom hairline |
| list | `maxHeight = resolveMentionPopupListHeight(availableHeight)`: 88..224pt less the 34pt header; 4pt padding, 2pt row gap; no scrollbar |
| option row | 8 / 6pt padding, `md` radius, 8pt gap; 44pt minimum height on touch pointers (`axis.pointer`) |
| error row | 4pt top gap, 12pt alert glyph, 13pt medium danger-ink text |

## Trigger detection and suggestions

- **Trigger detection** (`detectMentionTriggerMatch`): scans backward from
  the caret (clamped to the text) until whitespace (`" "`, `"\n"`, `"\r"`,
  `"\t"`). When it reaches a configured trigger character, the character
  immediately before it must be absent or a boundary:
  `" "`, `"\n"`, `"\r"`, `"\t"`, `(`, `[`, `{`, `（`, `，`, `、`, `。`, `；`,
  `：`, `「`, `『`. Invalid boundaries stop the scan and return `null`. The
  match is `{ trigger, query: text.slice(triggerIndex + 1, caret), start:
  triggerIndex, end: caret }`.
- **Static pool** (`items`, default `[]`): rows whose `trigger` is absent or
  equals the active trigger; a case-insensitive trimmed query matches
  `label`, `value`, `description` or any `keywords` entry; results are capped
  at `maxSuggestions` (default 8). An empty query returns every trigger
  compatible row.
- **Dynamic provider** (`getItems(trigger, query)`): takes precedence over
  `items`, returns the rows directly and is capped at `maxSuggestions`. It
  runs while rendering/reactive reads, so it should be a pure read of its
  inputs.
- **Empty state**: a trigger with no matches still opens the card and shows
  `emptyLabel` (default `"No matches"` / `"无匹配建议"`).
- **Groups**: a row whose `group` differs from the previous row renders a
  group header (`13pt` medium muted, 8pt horizontal padding before the row);
  the header appears before the first row of each new group.
- **Active row**: starts at index 0 and resets to 0 whenever the trigger,
  query or token start changes. `ArrowDown` / `ArrowUp` wrap and skip
  disabled rows; the active row gets the `tone-hover` fill (`tone-surface`
  hover token) and `accessibilityState.selected = true`. Disabled rows read
  `opacity: 0.45`, `cursor: "not-allowed"`, report `disabled` to assistive
  technology and refuse presses.

## Picking, keyboard and IME behaviour

- **Insertion**: picking row `item` for match `m` computes
  `insertedText = formatInsert?.(item, m.trigger) ?? `${m.trigger}${item.value ?? item.label} ``,
  replaces `text.slice(m.start, m.end)` and places the caret at
  `m.start + insertedText.length`. It calls `onChange(next)` (or updates the
  uncontrolled value), closes the popup, focuses the input and calls
  `inputRef.setSelection(caret, caret)` on the next turn. `onSelectMention`
  receives `{ item, trigger, query, insertedText, start: m.start, end:
  caret }`.
- **Pointer**: pressing a row applies it; hovering (`onMouseEnter`) makes a
  non-disabled row active. Pressing outside the overlay closes it through
  `Overlay`'s `onPressOutside`.
- **Keyboard (`nsh/keymap`, `when: "always"`, `forFocus: true`)**: while the
  input is focused and the card is open, `Escape` closes it; while the list
  has rows, `ArrowDown` / `ArrowUp` move the active row, and `Enter` / `Tab` /
  `Shift+Tab` apply the active row (consuming the key so focus does not
  move). With no suggestions, `Tab` keeps its normal focus move.
- **Submit**: single-line (`multiline={false}`) uses `submitBehavior="submit"`:
  Enter calls `onSubmit(current)` when the popup is closed and never blurs;
  while the popup is open the Enter binding consumes the key instead. For
  multiline, Enter inserts a newline (`submitBehavior="newline"`) and
  `Cmd/Ctrl+Enter` (`keymap` `"mod+enter"` while focused) applies the active
  row if the popup is open, else calls `onSubmit(current)`.
- **IME composition**: `onCompositionChange` sets a composing guard that
  closes the card and suspends trigger detection; when composition ends,
  detection resumes on the current text and caret. Enter/Submit never fires
  while composing.
- **Disabled / readOnly**: both clear the popup, ignore changes and suppress
  the popup, and disabled passes both `disabled` and `readonly` to the Input
  so assistive/test drivers cannot edit it.

## Popup motion

The card mounts on open and unmounts after its exit settles; the last match
is retained while exiting so the card does not empty mid-animation.

| Mode | Enter | Exit |
|---|---|---|
| full | `opacity 0, scale 0.96, translateY ±5` (± by side: above uses +5, below −5) → `1, 1, 0` on the Tone snappy spring `{ stiffness: 520, damping: 38, mass: 0.9 }` | 110ms (`TONE_DURATIONS.micro`) on the Tone exit curve to `opacity 0, scale 0.97, translateY ∓3`, then unmount |
| reduced | opacity 0→1 over 120ms ease-out; no scale/travel | opacity 1→0 over 120ms ease-out, then unmount |
| instant | channels set directly | unmount immediately |

A `popRun` counter discards stale exit completions when the card reopens
during an exit. Side (`placement`) comes from `Overlay`'s `onPosition`
(`placement: "top" | "bottom" | "left" | "right"`, default bottom).

## Accessibility and form integration

- The Input has `role="combobox"` with `accessibilityState={{ invalid,
  disabled, expanded: popupOpen, hasPopup: true }}`. `expanded` follows the
  live popup. The listbox is `role="listbox"` with the localized label
  `"Mention suggestions"` / `"提及建议列表"`; rows are `role="option"` with
  `accessibilityState={{ selected, disabled }}`.
- **Accessible label**: explicit `accessibilityLabel` / `ariaLabel` /
  `aria-label` wins; when `aria-labelledby` is set or the surrounding field
  has a label, the input name is left to that label (`undefined`); otherwise
  NSH uses the localized placeholder as the fallback name (Tone leaves
  `aria-label` unset).
- **Description**: the first unique non-empty entries of inline error
  message, field error, `aria-describedby`, field description and
  `accessibilityDescription` are joined with spaces into
  `accessibilityDescription`.
- **Field / fieldset / form**: `ToneFieldContext` supplies `controlId` (as
  the input's native id), `name`, disabled, invalid, required, error
  message and description; `ToneFieldsetContext` supplies group disabled;
  `ToneFormContext` supplies `errorFor(name)` and value registration via
  `useToneFormValue(resolvedName, () => current())`.
- **Errors**: `error` accepts a string message or `true`; `false` suppresses
  an inherited form error message. The inline row shows when an error
  message exists and the field is not itself showing one
  (`!field.errorMessage()`); it renders inside `ToneCollapse`
  (`unmountOnExit`, testID `-error-collapse`) with a `role="alert"` row and
  keeps the last message during the exit. `hasError` combines explicit
  `error`, form error, field invalid and `aria-invalid`.
- `required` / `aria-required` are accepted for parity; NSH has no required
  accessibility state on inputs.
- `locale` picks Chinese defaults for `zh*` locales and English otherwise;
  it falls back to NSH's current locale.

## API — ToneMentionInput

`ToneMentionInput` (alias `MentionInput`, default export; props type
`ToneMentionInputProps` / `MentionInputProps`; item/selection types
`ToneMentionItem`, `ToneMentionSelection`, `ToneMentionTrigger`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Controlled text value |
| `defaultValue` | `string` | `""` | Uncontrolled initial text |
| `onChange` | `(value: string) => void` | — | Text changed (typing, paste, mention insertion) |
| `items` | `ReadonlyArray<ToneMentionItem>` | `[]` | Static suggestion pool filtered by trigger and query |
| `getItems` | `(trigger, query) => ReadonlyArray<ToneMentionItem>` | — | Dynamic provider; takes precedence over `items` |
| `triggers` | `ReadonlyArray<ToneMentionTrigger>` | `["@", "#", "/"]` | Active trigger characters |
| `formatInsert` | `(item, trigger) => string` | `` `${trigger}${value ?? label} ` `` | Custom inserted token |
| `onSelectMention` | `(selection: ToneMentionSelection) => void` | — | Fired when a suggestion is picked |
| `onSubmit` | `(value: string) => void` | — | Single-line Enter (popup closed) or multiline Cmd/Ctrl+Enter (popup closed) |
| `multiline` | `boolean` | `true` | Multiline textarea or single-line input |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Input size |
| `rows` | `number` | `3` | Minimum multiline line count (drives min height) |
| `maxSuggestions` | `number` | `8` | Cap on suggestion rows |
| `placeholder` | `string` | localized | Placeholder text |
| `emptyLabel` | `string` | localized | Empty-state copy |
| `maxLength` | `number` | — | Input character limit |
| `disabled` | `boolean` | `false` | Disable editing, focus and popup |
| `readOnly` | `boolean` | `false` | Focusable but ignores edits and popup |
| `required` | `boolean` | field required | Accepted; reflected only in validation/a11y metadata as supported |
| `error` | `string \| boolean \| null` | — | Error message (also invalid) or invalid flag; `false` clears inherited form error display |
| `id` | `string` | field controlId | Native input id |
| `name` | `string` | field name | Form value key and form error lookup |
| `locale` | `string` | NSH locale | Locale for placeholder/empty/header/listbox defaults |
| `aria-label` | `string` | — | Accessible name override |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Invalid state override |
| `aria-describedby` | `string` | — | Extra description |
| `aria-labelledby` | `string` | field label id | Suppresses placeholder fallback accessible name |
| `aria-required` | `boolean \| "true" \| "false"` | — | Accepted for parity |
| `className` / `class` | `string` | — | Classes on the outer wrapper |
| `inputClassName` / `inputClass` | `string` | — | Classes on the Input |
| `style` / `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Extra wrapper style (merged in order) |
| `inputStyle` | `Live<InputStyle \| undefined>` | — | Extra input style over the look |
| `accessibilityLabel` / `ariaLabel` | `string \| null` | — | NSH spellings of `aria-label` |
| `accessibilityDescription` | `string \| null` | — | Extra reader description fallback |
| `testID` | `string` | — | Input test id; popup/listbox/header/option/group/empty/error suffixes |

`ToneMentionItem`: `{ id, label, value?, trigger?, description?, group?,
meta?, icon?: JSX.Element | ToneIconName, avatar?: JSX.Element, keywords?,
disabled? }`. `ToneMentionSelection`: `{ item, trigger, query, insertedText,
start, end }`.

```tsx
import { signal } from "nsh";
import { ToneMentionInput, type ToneMentionItem } from "nsh-tone";

const items: ToneMentionItem[] = [
  { id: "u1", trigger: "@", label: "Lin Zhixia", description: "Design Systems", group: "People" },
  { id: "t1", trigger: "#", label: "edge-wal", description: "Single-writer WAL", group: "Topics" },
  { id: "c1", trigger: "/", label: "verify", description: "Run regression suite", group: "Commands" },
];

function Composer() {
  const value = signal("Ask ");
  return (
    <ToneMentionInput
      value={value()}
      onChange={(next) => value.set(next)}
      items={items}
      rows={3}
      accessibilityLabel="Message"
      onSelectMention={(sel) => console.log(sel.insertedText)}
      onSubmit={(next) => console.log("submit", next)}
    />
  );
}
```

## testIDs

- `testID` — the Input itself.
- `${testID}-wrap` — outer wrapper View.
- `${testID}-popup` — animated glass card (inside `Overlay`).
- `${testID}-header`, `-header-glyph`, `-header-label`, `-header-hint` — card
  header, trigger character, query/heading and `"↑↓ · ↵"` hint.
- `${testID}-listbox` — scrollable `role="listbox"`; `-empty` empty state.
- `${testID}-option-${safeId(item.id)}` — option row; suffixes `-label`,
  `-desc`, `-meta`, `-icon`, `-avatar`.
- `${testID}-group-${index}` — group header (index of the first row in that
  group).
- `${testID}-error-collapse` — ToneCollapse root; `${testID}-error` alert
  row; `${testID}-error-text` error message text.

## look exports and pure functions

`packages/tone/src/looks/mention-input.ts` exports:

- Types `ToneMentionTrigger`, `MentionFilterItem` (structural item slice for
  the helpers), `MentionActiveMatch`, `MentionInputLookOptions`; re-exports
  `ToneFieldSize`.
- Constants: `MENTION_INPUT_TRIGGERS` (`["@", "#", "/"]`),
  `MENTION_INPUT_DEFAULT_ROWS` (3), `MENTION_INPUT_MAX_SUGGESTIONS` (8),
  `MENTION_INPUT_POPUP_WIDTH` (272), `MENTION_INPUT_POPUP_VIEWPORT_GAP`
  (16), `MENTION_INPUT_POPUP_OFFSET` (6), `MENTION_INPUT_POPUP_MARGIN` (8),
  `MENTION_INPUT_POPUP_MAX_LIST_HEIGHT` (224),
  `MENTION_INPUT_POPUP_MIN_LIST_HEIGHT` (88),
  `MENTION_INPUT_POPUP_HEADER_HEIGHT` (34),
  `MENTION_INPUT_POPUP_ENTER_SCALE` (0.96),
  `MENTION_INPUT_POPUP_EXIT_SCALE` (0.97), `MENTION_INPUT_POPUP_TRAVEL` (5),
  `MENTION_INPUT_POPUP_EXIT_TRAVEL` (3), `MENTION_INPUT_POPUP_EXIT_MS`
  (110), `MENTION_INPUT_POPUP_REDUCED_MS` (120),
  `MENTION_INPUT_POPUP_SPRING` (`{ stiffness: 520, damping: 38, mass: 0.9 }`),
  `MENTION_INPUT_OPTION_MIN_HEIGHT_TOUCH` (44).
- Pure functions: `isMentionBoundary(prev)`;
  `detectMentionTriggerMatch(text, caret, triggers)`;
  `filterMentionItems(items, trigger, query, maxSuggestions?)`;
  `capMentionItems(items, maxSuggestions?)`;
  `formatMentionInsertText(item, trigger, formatInsert?)`;
  `nextMentionCaret(prev, next, oldCaret)`;
  `applyMentionText(text, match, insertedText)` → `{ value, caret }`;
  `nextMentionActiveIndex(currentIndex, items, delta)`;
  `safeMentionActiveIndex(currentIndex, length)`;
  `resolveMentionEmptyLabel(locale?, emptyLabel?)`;
  `resolveMentionPlaceholder(locale?, placeholder?)`;
  `resolveMentionHeaderLabel(query, locale?)`;
  `resolveMentionListboxLabel(locale?)`;
  `resolveMentionPopupListHeight(availableHeight)`;
  `resolveMentionPopupWidth(viewportWidth)`; `mentionInputErrorTextStyle()`.
- `mentionInputLook(options?)` returns `{ axis, wrapperStyle, inputStyle,
  hoverStyle, focusStyle, disabledStyle, iconTint, popupStyle(width),
  headerStyle, headerLeftStyle, triggerGlyphStyle, headerLabelStyle,
  headerHintStyle, listScrollStyle(maxHeight), listContentStyle,
  emptyWrapStyle, emptyTextStyle, groupHeaderStyle,
  optionStyle(highlighted, disabled), optionLeftStyle, optionIconStyle,
  optionAvatarStyle, optionBodyStyle, optionLabelStyle,
  optionDescriptionStyle, optionMetaStyle, errorRowStyle, errorTextStyle,
  errorIconTint, popupMotion, exitEasingPoints, outEasingPoints }`.

## Measurements

- Component tests `tests/components/mention-input.test.tsx` 5/5 (entry
  `tests/components/entries/mention-input.tsx`, 1000×1100, `platform:
  "linux"`):
  - Pure helpers/constants: boundary set, start/after-space/Chinese
    punctuation/newline/invalid-boundary trigger detection, nearest trigger
    and caret clamp, static filtering by trigger/label/value/description/
    keyword/cap, dynamic cap, default/custom insertion formatting, caret
    tracking edits, apply/replace with clamping, active-index wrap/skip
    disabled/all-disabled/empty, popup list height 88..224 and width
    272/234/84, labels and placeholders zh/en.
  - Render/state: controlled/uncontrolled values, 520pt multiline and 320pt
    single-line 32pt layouts, light well tokens, combobox label/expanded,
    invalid field border + inline alert `Name is required`, required error
    description, disabled/readOnly accessibility, zh placeholder as fallback
    accessible name, form-error inline `Fix mentions` and invalid description.
  - Pointer/groups/popup: card 272pt wide with header glyph/label/hint,
    `People` and `General` group headers, option icon/avatar/description/meta,
    disabled option rejected and list stays open, press selects `u1`
    (`hello @Lin Zhixia `, selection `@u1||@Lin Zhixia |6|18`), empty query
    state `No matches` and Escape close, query `li` filter, outside press
    closes while the outside button still fires, `#` shows only Topics and
    universal row and inserts `#edge-wal `.
  - Keyboard/form: ArrowDown skips the disabled row to the universal row,
    ArrowUp/Down wrap, Enter selects `Zhou Mingyuan`; Tab selects `deploy`
    under `/`; single-line Enter submits `draft`, Enter on the open popup
    selects instead, second Enter submits the inserted text; multiline
    Cmd/Ctrl+Enter selects under the open popup and submits when closed;
    dynamic provider returns `result-%` and press inserts it; custom trigger
    `!` with `formatInsert` inserts `[Boost] `; form registration submits
    `form:hi @Lin Zhixia `; readOnly and disabled typing leave values
    untouched.
  - IME/reduced/dark: composition start closes the popup and suspends
    detection; ending composition resumes on the existing `@` token; typing
    `li` filters to `Lin Zhixia` and selects it; reduced motion opens/closes
    the card; dark input uses `#121213`/`#6d6d73` tokens and the popup uses
    the floating glass surface, 16pt corners and 272pt width.
- Screenshots: `gallery/src/shots/mention-input.tsx` 760×434 (web trim
  712×382, content bottom 409, fixed height 434; light/dark captured with
  the shot test typing `@` so the caret-anchored popup with people rows is
  visible; both inspected). `gallery/src/demos/mention-input.tsx`
  interactive composer (Clear, controlled value, selection/submit status
  line) added as a new card after Arc Slider; it shares the row with Arc
  Slider, so gallery height is unchanged (headless 20136 / web 19273; footer
  y headless 20089 / web 19231) and the gallery light/dark screenshots were
  recaptured and bottom-inspected.
- Gates: look-guard 3/3; `node scripts/tone.mjs audit` 0 violations; strict
  gate PASS (117/222).

## Differences from Tone

- **Field and popup machinery**: Tone uses a native `<textarea>` / `<input>`
  with a mirrored DOM measurement (`measureMentionCaretCoords`) and a
  `TonePortal` fixed position; NSH uses `nsh/base` `Input` with
  `onCaretMove` page bounds and an `Overlay` anchored to the caret, using
  NSH's placement/flip/margin engine instead of manual window math and
  viewport clamping. The popup is not wrapped in `useModalStack`/`zIndex`;
  NSH's overlay layer and its Escape/outside-press contract replace it.
- **Motion**: Tone mounts the card in `AnimatePresence` with a
  `motion/react` snappy spring enter and 110ms exit; NSH drives
  `createMotion()` opacity/scale/translateY channels with the Tone snappy
  spring (`520/38/0.9`), 110ms exit (120ms reduced fade, instant cut) and a
  run counter to cancel stale exits. The popup renders inside `Overlay`
  while mounted and unmounts after the exit settles.
- **Keyboard and focus**: Tone handles keydown on the input/DOM; NSH binds
  `nsh/keymap` strokes (`escape`, `down`, `up`, `enter`, `tab`, `shift+tab`,
  `mod+enter`) with `when: "always"` and `forFocus: true` while the input is
  focused and the popup is open. Arrow/Enter/Tab bindings are attached only
  when suggestions exist; hint content and selection semantics match Tone.
- **No subset auto-scroll**: NSH does not call `scrollIntoView` on the active
  option, so keyboard navigation past the visible list area does not scroll
  the listbox automatically (mouse/touch scrolling still works).
- **Trigger glyph**: built-in `@`, `#`, `/` render as 12pt semibold text glyphs
  instead of Lucide `AtSign`/`Hash`/`Slash` icons (custom triggers use text
  as in Tone); the header label/hint typography and colors match.
- **IME**: NSH listens to `onCompositionChange`; starting a composition closes
  the card and suspends detection, and ending it re-evaluates the current
  text and caret. Tone's `composingRef` blocks evaluation while composing and
  leaves existing match state untouched.
- **Accessibility**: `role="combobox"` maps `aria-haspopup`/`aria-expanded` to
  `accessibilityState.hasPopup`/`expanded`; there are no DOM id references
  (`aria-controls`, `aria-activedescendant`), and `required`/`aria-required`
  have no NSH state slot. Inputs expose `accessibilityState.invalid`,
  `disabled`, listbox/option roles and selection state.
- **Haptics and sound**: Tone calls `triggerToneHaptic("selection")` and
  `triggerToneSound("tick")` on insertion; NSH has no haptic/sound engine, so
  insertion is silent.
- **Refs and DOM attributes**: Tone forwards a ref to the input and spreads
  `data-*`/ARIA attributes; NSH has no forwardRef equivalent here, no
  `data-*`, and exposes `class`/`style`/`wrapperStyle`/`inputStyle`,
  `testID` suffixes and `ToneIconName` strings for item `icon` as NSH
  additions.
- **Icon typing**: item `icon` accepts JSX like Tone and additionally a
  `ToneIconName` string rendered as a 14pt `ToneIcon` tinted muted; `avatar`
  is JSX.
- **Inline error**: rendered with `ToneCollapse` (`unmountOnExit`) rather
  than React presence; the alert row keeps the last message during its exit.
