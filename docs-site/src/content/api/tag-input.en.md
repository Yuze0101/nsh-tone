---
title: Tag Input
description: "ToneTagInput — Tone UI's chip/tag editor on NSH Input + View + looks/tag-input.ts: recessed Tone field surface (sm 32 / md 36 / lg 42, accent focus-within halo, danger invalid ring, disabled fill), 10pt concentric chips (13pt/500, optional Backspace armed danger-soft state), 16pt remove button, Enter / comma / paste commit, duplicate and blank skipping, maxTags cap with n/max counter, stripHash, live-region announcements, zh/en placeholders and remove labels; all colours from tone-* tokens."
order: 69
group: form
---

# Tag Input

`ToneTagInput` is Tone's chip-style tag editor: a recessed
`tone-field-surface` well holds existing tag chips and a borderless inline
input. Pressing Enter or a comma (`,` / `，`) commits the draft; pasting
text with `, ， ; ； \n` separators commits every tag at once (text without
a separator is inserted into the draft as usual). With an empty draft,
Backspace first arms the last chip in the danger colors (`tone-danger`
edge, `tone-danger-soft` fill, `tone-danger-ink` text) and a second
Backspace removes it. Blanks and duplicates are skipped; `maxTags` (default
12) caps the list and shows an `n/max` tabular counter plus a "Max N" /
"已达上限 N" placeholder at the cap; `stripHash` trims one leading `#` from
committed values; changes are announced through an `aria-live="polite"`
region in English or Chinese. Controlled `value` or uncontrolled
`defaultValue`, sm / md / lg sizes, an inline error row, disabled state,
`aria-*` aliases and English / Chinese placeholders, remove labels and
announcements are supported.

```tsx
import { signal } from "nsh";
import { ToneTagInput } from "nsh-tone";

function StackTags() {
  const tags = signal<string[]>(["react", "tailwind", "base-ui"]);
  return (
    <ToneTagInput
      value={tags()}
      onChange={(next) => tags.set(next)}
      placeholder="Add tag and press Enter..."
    />
  );
}
```

## API — ToneTagInput

`ToneTagInput` (aliases `TagInput`, `TagInputProps`; also the default
export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Live<ReadonlyArray<string> \| undefined>` | — | Controlled tag array; internal uncontrolled state is used while absent |
| `defaultValue` | `ReadonlyArray<string>` | `[]` | Uncontrolled initial tags; not cleaned by `stripHash` (matching Tone) |
| `onChange` | `(next: string[]) => void` | — | Tag array change callback (Enter / comma / paste / Backspace / remove button) |
| `placeholder` | `Live<string \| undefined>` | — | Custom placeholder while empty; with tags below the cap it shows `Add...` / `添加...`, and at the cap `Max N` / `已达上限 N` |
| `size` | `Live<"sm" \| "md" \| "lg" \| undefined>` | `"md"` | Well minimum height `32 / 36 / 42`; inline input text is 14pt on pointer and 16pt on touch |
| `maxTags` | `Live<number \| undefined>` | `12` | Maximum tag count (invalid/negative falls back to 12); at the cap shows the counter and cap placeholder, truncates commits and announces the limit |
| `stripHash` | `Live<boolean \| undefined>` | `false` | Removes one leading `#` from each committed value |
| `disabled` | `Live<boolean \| undefined>` | `false` | Disables the input and remove buttons; the well switches to `tone-bg-disabled` fill and `tone-border` edge |
| `required` | `Live<boolean \| undefined>` | `false` | Accepted for Tone API parity only (NSH has no hidden form inputs; no visual/reader effect) |
| `error` | `Live<string \| boolean \| null \| undefined>` | — | A truthy value or `aria-invalid` puts the well in the danger state; a non-empty string also renders the inline `role="alert"` row (`pt-1`, gap 6, 13pt/500 danger-ink + 12pt circle-alert icon) |
| `id` | `string` | — | Input `nativeID` (well `nativeID` is `${id}-field`) |
| `name` | `string` | — | Accepted for Tone API parity only (NSH has no hidden form inputs) |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | Input reader name |
| `accessibilityHint` | `string \| null` | — | Input reader hint |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Invalid-state alias (no error message) |
| `aria-describedby` | `string \| null` | — | Becomes the input's `accessibilityDescription` when there is no error message |
| `aria-labelledby` | `string \| null` | — | Accepted for Tone API parity only (NSH has no DOM id association) |
| `locale` | `Live<string \| undefined>` | `"en"` | Language for placeholders, remove labels and announcements (`zh*` selects Chinese) |
| `class` / `className` | `string` | — | Well classes (`className` wins) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the well style |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Merged over the outer wrapper column |
| `testID` | `string` | — | Input test ID; well `${testID}-field`, chips `${testID}-chip-${safeTag}` (non-alphanumerics become `_`), remove buttons `-chip-${safeTag}-remove`, counter `-count`, error row `-error`, live region `-live` |

## Look exports (`looks/tag-input.ts`, also from the root entry)

- `ToneTagInputSize` (`"sm" | "md" | "lg"`), `TagInputLookOptions`.
- `tagInputLook({ size?, invalid?, disabled?, style? })`: `rootStyle`
  (full-width column, minWidth 0), `style` (well: row wrap, centered,
  gap 6, full width, minWidth 0, size minimum heights 32/36/42, padding
  12/4, `radii.md` 10 corners, 1pt edge `tone-border` (disabled) /
  `tone-danger` (invalid) / `tone-border-control`, `tone-bg-disabled`
  (disabled) or `tone-bg-input` fill, `inputTrough`, transitions),
  `hoverStyle` (`tone-border-hover` when enabled and valid),
  `focusWithinStyle` / `focusStyle` (invalid: `tone-danger` +
  `dangerFocusRing()`; otherwise `tone-control-accent` +
  `inputFocusRing()`), `chipStyle(armed?)` (row, center, gap 4, maxWidth
  100%, padding 8/2, `radiusConcentric` 10 corners, 1pt edge, armed
  `tone-danger` edge + `tone-danger-soft` fill, otherwise `tone-border` +
  `tone-bg-subtle`, colour transitions), `chipTextStyle(armed?)`
  (`text.sm` 13pt/500/line height 18.2/single line/armed
  `tone-danger-ink` or `tone-ink`), `removeStyle` (16×16, 16 minimum, zero
  padding, `radii.sm` 6 corners, centered, transparent),
  `removeFocusVisibleStyle` (`inputFocusRing()`), `removeDisabledStyle`
  (opacity 1), `removeHitSlop` (8pt on touch), `inputStyle` (`InputStyle`:
  grow 1/shrink 1/basis 0, minWidth 88, pointer height 20 / touch height
  24, zero padding, borderless transparent, font 14pt pointer / 16pt touch,
  ink or disabled ink-disabled color, placeholder ink-faint, caret
  control-accent), `countStyle` (`text.xs` 12pt, `marginStart: "auto"`,
  tabular, `tone-ink-muted`, single line), `errorRowStyle` (row, center,
  gap 6, paddingTop 4), `errorTextStyle` (13pt/500/line height 18.85/
  `tone-danger-ink`), `liveStyle` (1×1 absolute clipped container),
  `liveTextStyle` (single line).

## Behaviour and measurements

- **Well and chips (light, 420 wide, pointer platform)**: the `ti-stack`
  well is 420×36 with `#ffffffff` fill, `#8c8c91ff` edge,
  `[10,10,10,10]` corners, border widths `[1,1,1,1]` and trough shadow
  `{ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06" }`. The three chips
  are 24pt tall at y=25: `react` is 74 wide at x=33, `tailwind` 96 wide at
  x=113, `base-ui` 89 wide at x=215 (6pt gaps); chips have
  `[10,10,10,10]` corners, a 1pt `#e8e8ebff` edge and `#fafafaff` fill. The
  inline input is 117×20 at x=310, y=27 (6pt after the last chip). Remove
  buttons are 16×16 with `[6,6,6,6]` corners, role `button`, name
  `Remove react`. With no tags the placeholder is `Type tag and press
  Enter...` (or Chinese `输入标签后回车...`), changing to `Add...` once
  tags exist.
- **Sizes**: empty wells on pointer are 32 / 36 / 42pt tall for sm / md /
  lg (10pt corners). On touch the inline input is 16pt with 24pt height,
  so the sm well is 34pt tall, md 36, lg 42; `ti-zh`'s empty input is 24pt
  tall on touch.
- **Invalid and accessibility**: a well with
  `error="At least one valid tag is required"` draws a `#ce2d32ff` edge on
  `#ffffffff` fill; the error row is `role="alert"` named by the message,
  its text 13pt/500/line height 18.85/`#bf2328ff`, and the input's
  `accessibilityDescription` is the message. `aria-invalid="true"` also
  puts the well in the danger edge without an error row; `aria-label=
  "Keywords"` becomes the reader name; `aria-label="Free tags"` +
  `aria-describedby="Type comma to split"` maps the description. The page
  has exactly one `role="alert"`.
- **Disabled**: the `ti-disabled` well has `#09090b0a` (`tone-bg-disabled`)
  fill and `#e8e8ebff` edge; the input reports `enabled=false`; chips keep
  `#fafafaff`/`#e8e8ebff`. With `locale="zh-CN"` the remove button is named
  `移除 locked`, reports `disabled=true` and throws
  `ERR_NSH_TEST_DISABLED` on press.
- **Hover and focus**: hovering an idle well changes its edge to
  `#717176ff`; hovering an invalid well keeps `#ce2d32ff` and a disabled
  well keeps `#e8e8ebff`. When the input takes focus the well edge becomes
  `#09090bff` with a two-layer shadow (trough + 3pt-spread halo
  `#09090b29`); an invalid well keeps the `#ce2d32ff` edge with the trough
  plus a 3pt-spread `#ce2d322e` halo.
- **Commit and removal (controlled)**: typing `motion` + Enter updates the
  tags to `react,tailwind,base-ui,motion`, clears the draft to `""`,
  announces `Added motion`, and shows the new chip. Typing `one` then a
  separate `,` appends `one` and announces `Added one`; pressing the
  `react` chip's remove button removes `react` and announces
  `Removed react` while focus-within remains on the field. Backspace with
  a non-empty draft deletes characters; on an empty draft the first
  Backspace arms the last chip (`#fdf1f2ff` fill, `#ce2d32ff` edge) and the
  second removes it with `Removed one`.
- **Paste and uncontrolled**: in uncontrolled `ti-free`, pasting the single
  value `Zed` inserts it into the draft (value `Zed`); Enter commits
  `alpha,Zed` and announces `Added Zed`. Pasting
  `red;green\nblue,red` splits into `red,green,blue` (duplicate `red`
  skipped) with `Added red, green, blue`; removing `alpha` leaves
  `Zed,red,green,blue`. Pressing the empty well area focuses the input
  (typing `focus` yields draft `focus` and an `#09090bff` edge).
- **Cap and `stripHash`**: with `maxTags={2}` and `stripHash`, `#design`
  commits as `design` (`Added design`); pasting `#alpha, #beta, #gamma`
  adds only `alpha` (`beta`/`gamma` cut by the cap), announces
  `Added alpha. Reached maximum of 2 tags`, shows counter `2/2` and
  placeholder `Max 2`. Pasting `gamma` + Enter adds nothing and announces
  `Maximum of 2 tags reached` with the draft cleared; removing `alpha`
  hides the counter and announces `Removed alpha`.
- **Chinese and touch**: with `locale="zh-CN"` the default placeholder is
  `输入标签后回车...`; typing `标签` + Enter announces `已添加 标签`; the
  remove button is named `移除 标签`, and pressing it announces
  `已移除 标签` before disappearing.
- **Dark tokens**: well `#121213ff` fill with `#6d6d73ff` edge and inset
  trough `{ x: 0, y: 1, blur: 1.5, spread: 0, color: "#0000003d",
  inset: true }`; chip `#121213ff` fill with `#262629ff` edge; disabled
  well `#ffffff0b` fill with `#262629ff` edge; invalid / `aria-invalid`
  well `#cb3c41ff` edge on `#121213ff`; error text `#ff9592ff`.

## Differences from Tone

- **No chip enter/exit layout animation**: Tone animates chips with Framer
  Motion `AnimatePresence` `mode="popLayout"`, snappy spring / exit
  transitions scaling 0.9 → 1 and reflowing; NSH has no such animation
  layer, so chips mount/unmount immediately as the value changes and only
  keep a micro colour/border transition. Tone's post-commit
  `scrollIntoView({ block: "nearest" })` call is also omitted.
- **No hidden form inputs**: Tone renders hidden `<input>` elements named
  `name` (with `required` when there are no tags) for form submission; NSH
  has no form submission mechanism, so `name` and `required` are accepted
  for API parity only, with no DOM/form effect and no visible required
  marker.
- **No ToneFieldContext**: Tone inherits name/disabled/required/label/
  invalid/error and the error id from `ToneFieldContext` /
  `useToneFormError`; NSH does not have a field context yet, so every state
  is an explicit prop.
- **No collapse animation on the error row**: Tone wraps the alert in
  `ToneCollapse` with `lastErrorRef` to animate and keep the last string
  while collapsing; NSH renders the `role="alert"` row directly from the
  current error string (no collapse motion and no last-message latch;
  `null` / `false` / `true` / empty string render no message).
- **ARIA mapping**: Tone writes `aria-label` / `aria-labelledby` /
  `aria-describedby` / `aria-invalid` as DOM attributes; NSH has no DOM
  attributes, so `aria-label` and `accessibilityLabel` become the input
  reader name, `aria-invalid` feeds the danger state, `aria-describedby`
  becomes `accessibilityDescription` when there is no error, and
  `aria-labelledby` is accepted only.
- **Input event path**: Tone intercepts Enter / comma / Backspace in an
  outer div `onKeyDown` and calls `preventDefault`; NSH uses `nsh/base`
  `Input`'s native events: Enter goes through `onSubmit`
  (`submitBehavior="submit"` keeps focus), Backspace through `onKeyPress`
  (the native input owns ordinary keys), and commas are split in
  `onChange` (`，` and ASCII `,` both separate). Paste sets
  `pasteBehavior="report"`: separator text commits every tag, while
  separator-free text is inserted into the draft through
  `InputRef.insertText`. `onCompositionChange` tracks IME composition so
  composing never commits, splits commas or handles Backspace.
- **Live region**: Tone uses an `sr-only` span; NSH uses a 1×1 absolute
  clipped `View` (`accessibilityLiveRegion="polite"`) wrapping a
  single-line `Text` for readers and tests.
- **Font size and touch height**: Tone uses a 16px inline input on mobile
  to avoid iOS zoom and 14pt from `sm` up; NSH mirrors that across the
  pointer / touch axis, so the touch `sm` well's content is 34pt tall
  (16px line + 8pt vertical padding + 2pt border), above Tone's 32
  minimum.
- **Remove button and hit target**: Tone expands the button to 24×24 on
  touch with negative margins; NSH keeps a 16×16 layout and widens the
  touch target with an 8pt `hitSlop`, switches the icon from
  `tone-ink-muted` to `tone-ink` on hover via `onMouseEnter` /
  `onMouseLeave`, and uses `inputFocusRing()` for the focus ring.
- **NSH extras**: `value` / `placeholder` / `size` / `maxTags` /
  `stripHash` / `disabled` / `error` / `locale` / `style` / `wrapperStyle`
  accept `Live`; added `accessibilityLabel`, `accessibilityHint`, `class` /
  `className`, `wrapperStyle`, `testID` (with derived child test IDs) and
  `id` mapped to `nativeID`. Non-ASCII tag values become `_` in derived
  test IDs.
