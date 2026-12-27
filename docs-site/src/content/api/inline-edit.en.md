---
title: Inline Edit
description: "ToneInlineEdit — Tone UI's click-to-edit inline text primitive on NSH Button + Input (keymap/effect/signal) and looks/inline-edit.ts inlineEditLook: transparent rest trigger (hover tint, edit cue, success flash), Tone input well while editing (1pt control-accent edge + double focus ring, danger edge when invalid), sm/md/lg/display type ladder, hidden mirror width for single-line, multiline rows minimum and onContentSizeChange auto-grow, validation/trim/allowEmpty, sync or async onSave (spinner lock + error pill), Escape/Cancel, Enter/Cmd+Ctrl+Enter/blur commit rules, IME composition guard, zh/en labels and accessibility, inline cancel/save pill (24pt pointer / 44pt touch)."
order: 60
group: core
---

# Inline Edit

`ToneInlineEdit` is Tone's click-to-edit inline text primitive: at rest it is
a line of clickable text (with an optional edit cue and hover tint); pressing
it swaps in an input in place, and committing returns to text with a brief
success tint. Tone builds it with React, CSS grid mirrors and a Portal
floating bar; the NSH version rebuilds it on `nsh/base` `Button` + `Input`,
reactive `signal`/`effect`/`keymap` and `inlineEditLook` in
`looks/inline-edit.ts`: a `Button` trigger (hover/focus/disabled states from
the look), a hidden `Text` mirror sizing the single-line input (the input
fills it absolutely), and multiline auto-growth driven by
`onContentSizeChange`. Validation errors and the cancel/save buttons sit in
a controls row under the field instead of a Portal floating bar. Only
`tone-*` tokens are used (no colour literals) and everything follows
`setColorScheme` / `ToneThemeScope` live.

```tsx
import { signal, Text, View } from "nsh";
import { ToneInlineEdit } from "nsh-tone";

function DocumentHeader() {
  const title = signal("Q3 Infrastructure Roadmap");
  const summary = signal("Multi-region database failover and edge cache rollout.");
  return (
    <View style={{ gap: 6 }}>
      <ToneInlineEdit
        size="lg"
        value={title()}
        selectAllOnFocus
        validate={(next) => (next.length < 3 ? "Title needs at least 3 chars" : null)}
        onSave={title.set}
        placeholder="Enter document title..."
      />
      <ToneInlineEdit
        multiline
        rows={2}
        value={summary()}
        onSave={summary.set}
        placeholder="Add summary..."
      />
    </View>
  );
}
```

## API

`ToneInlineEdit` (alias `InlineEdit`; `InlineEditProps` aliases
`ToneInlineEditProps`; also the default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Controlled text; the `draft` is separate from `value` while editing and displays the new value after a successful commit (or when the parent updates it in `onSave`); external `value` changes sync while resting |
| `defaultValue` | `string` | `""` | Uncontrolled initial text |
| `onChange` | `(value: string) => void` | — | Called on every draft change while editing (including IME commits at composition end) |
| `onSave` | `(value: string) => void \| Promise<void>` | — | Commit callback after validation/trim. If it returns a Promise the component enters saving (spinner, controls and input disabled) until resolve; a rejection shows its error and stays editing (`Error.message`, else localized "Failed to save" / "保存失败，请重试") |
| `onCancel` | `() => void` | — | Called when cancelled via Escape or the Cancel button |
| `onEditingChange` | `(editing: boolean) => void` | — | Called when edit mode toggles |
| `validate` | `(value: string) => string \| null \| undefined` | — | A non-empty string blocks commit and shows that error; typing again clears it |
| `multiline` | `boolean` | `false` | Multi-line editing |
| `rows` | `number` | auto (one row minimum) | Initial minimum rows when multiline; min height = `max(1, floor(rows)) × lineHeight + 2×padY + 2` (md two rows: 57pt) |
| `submitOnEnter` | `boolean` | `false` | Multiline only: `true` commits on plain Enter and inserts a newline on Shift+Enter; `false` inserts a newline on Enter and commits on `Cmd/Ctrl+Enter` |
| `submitOnBlur` | `boolean` | `true` | Commit when focus leaves the input (except while saving or pressing a control button) |
| `showControls` | `boolean` | `true` | Shows the cancel/save icon pill while editing; `false` still shows the error row when there is an error |
| `showEditIcon` | `boolean` | `true` | Rest edit cue: always shown on touch; on pointer platforms only on trigger hover/focus; always hidden when disabled/readOnly |
| `trim` | `boolean` | `true` | Trim leading/trailing whitespace before commit |
| `allowEmpty` | `boolean` | `true` | Allow committing an empty string; `false` shows the localized "Value cannot be empty" / "内容不能为空" error |
| `selectAllOnFocus` | `boolean` | `false` | Select all text when entering edit mode; otherwise the caret goes to the end |
| `size` | `"sm" \| "md" \| "lg" \| "display"` | `"md"` | Type ladder and padding (see below) |
| `placeholder` | `string` | — | Input placeholder; also the rest empty fallback when `emptyText` is unset |
| `emptyText` | `string` | — | Rest text shown when empty; precedence `emptyText` → `placeholder` → localized "Click to edit..." / "点击输入内容..." |
| `maxLength` | `number` | — | Forwarded to `Input` max length |
| `disabled` | `boolean` | `false` | Rest trigger disabled (45% opacity, refuses presses) |
| `readOnly` | `boolean` | `false` | Trigger does not enter editing and has no hover tint or edit cue; still focusable |
| `id` | `string` | — | Forwarded as `nativeID` on trigger/input; the error pill uses `${id}-err` |
| `name` | `string` | — | Kept for Tone API parity; NSH has no hidden form field |
| `"aria-label"` / `accessibilityLabel` | `string` | — | Trigger reads `"${label}: ${value}"` (localized "Click to edit: …" / "点击编辑：…"); the input reads the label itself (default "Edit text" / "编辑内容") |
| `"aria-describedby"` / `accessibilityHint` | `string` | — | Becomes the input's `accessibilityDescription` and the trigger's `accessibilityHint`; an error message takes precedence |
| `locale` | `string` | `"en"` | `zh*` switches labels, empty text and errors to Chinese |
| `class` / `className` | `string` | — | Appended to the root View |
| `displayClassName` | `string` | — | Appended to the rest trigger button |
| `inputClassName` | `string` | — | Appended to the input |
| `style` | `Live<ViewStyle>` | — | Merged onto the root View (margin/flex/width) |
| `testID` | `string` | — | Shared by the rest trigger and editing input (so `app.press(id)` / `app.type(id)` work directly); root `${testID}-root`, edit box `${testID}-edit`, text `${testID}-text`, edit cue `${testID}-pencil`, controls row `${testID}-controls`, cancel/save `${testID}-cancel` / `${testID}-save`, error `${testID}-error`, saving spinner `${testID}-spinner` |

### Exports and look

`looks/inline-edit.ts` exports:

- `ToneInlineEditSize` (`sm` / `md` / `lg` / `display`).
- `inlineEditDimensions(size, metrics)`: `{ font, lineHeight, fontWeight, letterSpacing, padX, padY, icon }`.
- `InlineEditLookOptions` and `inlineEditLook(options)`: `rootStyle`,
  `triggerStyle`, `triggerHoverStyle`, `triggerFocusVisibleStyle`,
  `triggerDisabledStyle`, `displayText(filled)`, `pencilGlyph`,
  `pencilStyle`, `editBoxStyle`, `mirrorStyle`, `multilineMinHeight`,
  `inputStyle`, `controlsStyle`, `errorPillStyle`, `errorTextStyle`,
  `controlsPillStyle`, `hintStyle`, `cancelButtonStyle`/`cancelHoverStyle`/
  `cancelActiveStyle`, `saveButtonStyle`/`saveHoverStyle`/`saveActiveStyle`,
  `controlFocusVisibleStyle`, `controlDisabledStyle`, `controlGlyph`,
  `saveGlyph`, `spinnerStyle`.

The root `nsh-tone` entry also exports `InlineEdit`, `InlineEditProps`,
`InlineEditSize`, `ToneInlineEdit`, `ToneInlineEditProps` and
`ToneInlineEditSize` (the look and UI type names come from the same source).

## Measured sizes and colours

| size | Font | Line height | Weight | Tracking | Pad X / Y | Edit cue | Rest trigger height | Radius |
|---|---|---|---|---|---|---|---|---|
| `sm` | 13 | 17.94 | 400 | 0 | 6 / 2 | 12 | 24pt | 10 |
| `md` | 14 | 23.1 | 400 | 0 | 8 / 4 | 13 | 33pt | 10 |
| `lg` | 17 | 23.46 | 600 | -0.255 | 8 / 4 | 15 | 33pt | 10 |
| `display` | 25 | 30.5 | 600 | -0.6 | 10 / 4 | 16 | 40pt | 10 |

- Rest trigger (`Button`): `radii.md` (10) corners, 1pt transparent border,
  transparent background; filled text `tone-ink`, empty
  (`emptyText`/`placeholder`/localized empty) `tone-ink-faint` (light
  `#64646bff`, dark `#94949bff`); hover (unless disabled/readOnly)
  `tone-bg-hover`; keyboard focus `focusRing()`; disabled `opacity: 0.45`;
  300ms `tone-success-soft` flash after a successful save (skipped when
  `reduceMotion()`).
- Editing input: `radii.md` 10 corners, 1pt border, `tone-bg-input` fill
  (light `#ffffffff`, dark `#121213ff`), 1pt `tone-control-accent` border
  (light `#09090bff`, dark `#fafafaff`) plus `inputFocusRing()` (measured
  two layers: 1pt inputTrough + 3pt 25% focus ring); invalid uses
  `tone-danger` (`#ce2d32ff`) plus `dangerFocusRing()`; placeholder
  `tone-ink-faint`, caret `tone-control-accent`, text `tone-ink`; transition
  `border-color, box-shadow` (110ms / per motion axis).
- Single-line width comes from a hidden mirror `Text` (transparent text,
  same font/line height/padding/border, minimum 4ch ≈ `4 × 0.55em` + padding
  + border) with the `Input` absolutely filling it; empty uses `\u200b`;
  height matches the trigger (md 33pt).
- Multiline input is 100% wide; `rows` sets the minimum and content grows
  it: md `rows={2}` starts at 57pt; adding two lines measured 103pt
  (content height + 2×padY + 2 border).
- Controls row (while editing and `showControls || error`): `marginTop: 6`,
  `justifyContent: space-between` for multiline and right-aligned for
  single-line. Error pill (`role="alert"`): `padding 8/2`, `radii.sm` 6
  corners, 1pt `tone-danger` at 25% alpha border, `tone-bg-surface` fill,
  `shadowSm`, max width 280, `tone-danger-ink` 13/500 text. Controls pill:
  `gap: 4`, `padding: 4`, `radii.md` 10 corners, 1pt `tone-border`,
  `tone-bg-surface`, `shadowSm`; multiline hint text `tone-ink-muted` 13pt
  (`⌘/Ctrl+↵ save · Esc cancel` or `↵ save · ⇧↵ newline`; Chinese
  `⌘/Ctrl+↵ 保存 · Esc 取消` / `↵ 保存 · ⇧↵ 换行`).
- Cancel button: `tone-bg-subtle` fill, 1pt `tone-border` edge,
  `tone-ink-secondary` 12pt icon; hover `tone-bg-hover`, active
  `tone-bg-active` + scale 0.95. Save button: `tone-primary` fill,
  `bevelPrimary`, `tone-ink-on-primary` 12pt icon; hover `tone-primary-hover`,
  active `tone-primary-active` + `bevelPressed` + scale 0.98. Both use
  `radiusConcentric` (10), are 24×24pt with a pointer and 44×44pt on touch,
  and disable while saving while the save button shows a 12pt spinning ring
  (`animate-spin`, still when `reduceMotion()`).

## Behaviour

- **Entering edit mode**: pressing/activating the rest trigger copies the
  current `committed` value into the draft, clears errors and calls
  `onEditingChange(true)`; the input focuses automatically and sets the
  caret (end by default, all selected with `selectAllOnFocus`).
  Disabled/readOnly/saving never enter editing.
- **Committing**: candidate = trimmed per `trim` → `allowEmpty` check →
  `validate` check → if equal to the current value, exit editing without
  calling `onSave`; otherwise call `onSave` (Promise enters saving). On
  success the uncontrolled value updates, `onEditingChange(false)` fires,
  the 300ms success tint plays, and focus returns to the trigger (when
  `restoreFocus`). Sync throws and Promise rejections stay editing and show
  the error pill.
- **Cancelling**: Escape or Cancel restores the draft to `committed`, clears
  errors, fires `onEditingChange(false)` and `onCancel()`, and returns focus
  to the trigger; `onSave` is not called.
- **Keyboard**: single-line Enter commits (native `Input`
  `submitBehavior="submit"`). Multiline with `submitOnEnter` commits on
  Enter and inserts a newline on Shift+Enter (native
  `submitBehavior="submit"`); otherwise Enter inserts a newline and
  `Cmd/Ctrl+Enter` commits. Escape and `mod+enter` are bound during editing
  with `keymap.bind(..., { when: "always", overFocused: true })` and
  consumed by the look; while composing (`composing`) Escape and
  `mod+enter`/submit are ignored.
- **Blur**: `onBlur` commits (without restoring trigger focus) when
  `submitOnBlur` is true, not saving, and no control button is being pressed
  (control `onPressDown` sets the skip flag, `onPressUp` resets it while
  still editing) so clicking Cancel/Save does not commit first.
- **Multiline auto-grow**: `onContentSizeChange` updates `contentHeight`;
  input height is `max(minHeight, ceil(contentHeight + 2×padY + 2))`,
  growing for both controlled and uncontrolled values.
- **Error clearing**: any input change clears the error; the danger border
  and error pill update immediately.
- **IME**: `onCompositionChange` tracks `composing`; native `onSubmit` and
  keymap commit/cancel are suppressed while composing; the committed text
  reaches the draft through `onChange` at composition end.
- **Success flash**: after a successful save (and with reduced motion off)
  the rest trigger background becomes `tone-success-soft` for 300ms.

## Differences from Tone

- **Controls bar placement**: Tone portals a floating bar below the field
  with `motion` enter/exit (y/scale/opacity) and a frosted glass pill; the
  NSH version renders the error and controls pills inline below the field
  (`marginTop: 6`), approximating glass with solid `tone-bg-surface` +
  `tone-border` + `shadowSm`, without enter/exit animation.
- **Edit cue icon**: Tone uses Lucide `Pencil` toggled by CSS
  `group-hover` / `focus-visible`; the bundled 41-icon Lucide subset has no
  Pencil, so NSH uses `file-text` as the edit cue, shown on pointer platforms
  through `onMouseEnter/Leave` and `onFocusIn/Out` state and always on touch.
- **Key capture**: Tone handles Escape/Enter/Cmd+Enter in DOM `onKeyDown`;
  NSH routes single/multiline Enter through native `Input` `onSubmit` +
  `submitBehavior`, and binds Escape and `Cmd/Ctrl+Enter` with `keymap`
  while editing (`when: "always"`, `overFocused: true`). Multiline `rows`
  minimum height uses the real line height (Tone uses
  `calc(rows * 1.5em + 0.5rem)`); single-line width uses a transparent
  `Text` mirror instead of CSS inline-grid.
- **Auto-grow**: NSH computes height from `onContentSizeChange` rather than
  a CSS grid mirror; the initial one-row minimum is also line height +
  padding + border.
- **No mobile 16px floor**: Tone raises sm/md input font size to 16px under
  640px to prevent iOS Safari zoom; NSH native inputs have no browser zoom,
  so sizes stay 13/14/17/25.
- **Focus and blur**: Tone uses `onMouseDown.preventDefault()` to keep input
  focus and `relatedTarget` to detect control-bar focus; NSH has no
  `relatedTarget` and uses control `onPressDown/onPressUp` skip flags;
  clicking a control focuses the button (focus returns to the trigger after
  commit/cancel).
- **Form and accessibility mapping**: no hidden
  `<input type="hidden" name>` (`name` is kept for API shape); `id` →
  `nativeID`, `aria-label`/`aria-describedby` → NSH `accessibilityLabel` /
  `accessibilityDescription` / `accessibilityHint`, with
  `accessibilityLabel`/`accessibilityHint` aliases; no React
  `forwardRef`/full `HTMLAttributes` passthrough, plus `class`/`className`/
  `style`/`displayClassName`/`inputClassName`.
- **No haptics/sound**: Tone calls `triggerToneHaptic("selection")` and
  `triggerToneSound("confirm")` on save; NSH does not trigger haptics or
  sound (apps can wire their own).
- **Saving spinner**: Tone reuses `ToneSpinner` (presentation/aria-hidden);
  NSH draws a 12pt spinning ring View from the look, avoiding an extra
  progressbar role inside the save button.
