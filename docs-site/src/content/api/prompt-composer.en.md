---
title: Prompt Composer
description: "TonePromptComposer — Tone UI's AI chat prompt card (bucket B: View/Text + Canvas + Input(multiline) + Button): 14pt-padded card, focus/drag edge and input-focus halo, in-flow slash/mention completion listbox (/ and @ filtered live at the caret, glass surface, heading and option rows), attachment chips (image preview/file/audio, name, size, remove), mention chips (neutral mono badges with kind icon and remove), borderless auto-growing multiline input (<640pt 16pt, 44–200pt, Enter sends / Shift+Enter newlines / IME commit does not send), footer ghost attach control, model picker menu, context-percent ring and primary send/stop button, with dark tokens and zh/en copy."
order: 89
group: core
---

# Prompt Composer

`TonePromptComposer` is Tone's AI chat prompt card, composed on NSH from
**View/Text + Canvas + `nsh/base` Input(multiline)/Button + ToneBadge +
ToneButton + ToneDropdownMenu**.

**Root card**: `tone-bg-card`, 1pt edge, 16pt continuous corners, `shadowCard`,
14pt padding and zero gaps (children carry explicit margins). While the input
is focused the border turns `tone-control-accent` and the shadow swaps to
`toneInputFocusShadow()` (3pt halo); while files drag over it the border turns
`tone-accent` with a 1pt `tone-ring` halo; border and shadow transition over
110ms.

**In-flow completion menu**: rendered above the input inside the card
(`marginBottom: 8`) rather than overlaying content. It opens when the text
before the caret ends with a `/` or `@` trigger (at start or after whitespace)
and filters `slashCommands` / `mentionCandidates` live by case-insensitive
substring. The menu is the floating glass surface (`glassSurfaceLook("floating")`,
16pt corners, 1pt `tone-border`, clipped, 6pt inner padding)
inside a `Scroll` with `maxHeight: 224`; its heading is 13pt/500 muted
(`Commands (/)` / `Mentions (@)`, Chinese `命令 (/)` / `引用 (@)`). Options are
full-width `Button`s (`role="option"`, `accessibilityState.selected`) with
10/6pt padding, 8pt radius, 8pt gap and 44pt touch min-height; the active row
uses `tone-bg-selected`, hover `tone-bg-hover`, keyboard focus `focusRing()`.
Slash options show an optional JSX icon, a mono 13pt/600 command (`/` prefixed)
and a 13pt muted description (fallback label); mention options show a 12pt
kind icon (file→`file-text`, skill→`cpu`, plugin→`plug`, command→`terminal`), a
mono 13pt/500 label and a 13pt muted kind name. Enter commits the active option
(the hovered row, else index 0); Escape closes an open menu (or calls `onStop`
while streaming).

**Attachment bar** (rendered when `attachments` is non-empty; 8pt bottom
margin, wrapping row, gap 8): each chip has a `tone-bg-subtle` fill, 8pt
radius, 200pt max width, 4pt padding and 8pt end padding; a 28×28 tile (an
`Image` cover preview when `kind="image"` and `previewUrl` is given, else a
`tone-bg-surface` box holding a 16pt `file-text` or the Canvas volume glyph for
audio), a single-line 13pt/500 ink name, an optional single-line 13pt tabular
muted size, and a 20×20 remove button (X 11pt with 8pt hitSlop; hover
`tone-bg-hover`).

**Mention bar** (rendered when `mentions` is non-empty; 8pt bottom margin,
wrapping row, gap 6): neutral `ToneBadge`s (pill, `tone-bg-subtle` style, 1pt
border) holding a 12pt kind icon, a mono 12pt/600 secondary label and a 16×16
remove button.

**Input**: borderless transparent multiline `Input`, 100% width, 44–200pt
height (auto-grown from `onContentSizeChange`), `padding: 0`; font size 16pt
when the window is narrower than 640pt, else `text.base` (15pt); line height
`fontSize × leadingBody`, ink text, faint placeholder, `submitBehavior="submit"`
(Enter sends, Shift+Enter inserts a newline, IME commits do not send). While a
completion menu is open Enter commits the option first; otherwise it calls
`onSubmit` when `!streaming` and the text is non-empty or attachments exist.

**Footer** (`marginTop: 8`, `paddingTop: 4`, wrapping space-between row, gap
8): on the left, a ghost attach button (28×28, 14pt Canvas paperclip; calls
`onAddAttachment` when given, otherwise `Picker.pickFiles` with
`multiple: true` and `accept` extension filters for `onFilesAdded`), an
optional model picker (only when `models`, `model` and `onModelChange` are all
given; ToneButton ghost sm trigger + `chevron-down`, upward `ToneDropdownMenu`
radio menu with `role="menuitemradio"` rows, group label rows, `checked` /
`disabled` and a `badge ?? provider` short badge, always showing the active
label), an optional `footerAccessory` slot rendered right after the model
picker in the same left cluster, an optional context-percent badge (`contextPercent` clamped 0–100;
`role="progressbar"` with `accessibilityValue { min: 0, max: 100, now, text }`;
16pt Canvas ring with a `tone-bg-muted` track and an arc from −π/2 in
`tone-accent`, turning `tone-warning` above 80%; 13pt/500 tabular muted text);
on the right, the primary send/stop button (28×28 primary `icon-sm`, labelled
Stop/停止 with a 10×10 stop square while `streaming`, otherwise Send/发送 with
a 14pt `send` icon; disabled with 0.45 opacity when there is no text and no
attachment).

Drop and paste: when `onFilesAdded` is given the root View handles
`onFileDragEnter/Leave/Drop` and the `Input` forwards files from `onPaste` as
`File[]`.

```tsx
import { signal } from "nsh";
import { TonePromptComposer, type ToneMentionChip, type ToneSlashCommand } from "nsh-tone";

function Composer() {
  const value = signal("");
  const commands: ReadonlyArray<ToneSlashCommand> = [
    { id: "summarize", command: "summarize", label: "Summarize the thread" },
  ];
  const files: ReadonlyArray<ToneMentionChip> = [{ id: "h", label: "handbook.md", kind: "file" }];
  return (
    <TonePromptComposer
      value={value()}
      onChange={(v) => value.set(v)}
      onSubmit={() => value.set("")}
      slashCommands={commands}
      mentionCandidates={files}
      contextPercent={42}
    />
  );
}
```

## Types

```ts
export type ToneMentionKind = "file" | "skill" | "command" | "plugin";
export type ToneAttachmentKind = "image" | "file" | "audio";

export interface ToneMentionChip { id: string; label: string; kind: ToneMentionKind }
export interface TonePromptAttachment {
  id: string; name: string; kind?: ToneAttachmentKind;
  previewUrl?: string | ImageAsset; size?: string;
}
export interface ToneSlashCommand {
  id: string; command: string; label: string;
  description?: string; icon?: JSX.Element;
}
export interface ToneModelOption {
  value: string; label: string; group?: string; provider?: string;
  description?: string; contextWindow?: string; badge?: string; disabled?: boolean;
}
export interface ToneModelParams { temperature?: number; reasoning?: boolean }
```

## API — TonePromptComposer

`TonePromptComposer` (default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | required | Controlled text (read reactively) |
| `onChange` | `(val: string) => void` | required | Text change callback |
| `onSubmit` | `() => void` | required | Enter / Send press (Enter picks an option when a menu is open) |
| `onStop` | `() => void` | — | Stop button and Escape (no menu) callback |
| `streaming` | `boolean` | `false` | Streaming state: primary button becomes Stop/停止 |
| `placeholder` | `string` | localized | Placeholder; also the default input accessible label |
| `mentions` | `ReadonlyArray<ToneMentionChip>` | `[]` | Mention chips |
| `onRemoveMention` | `(id: string) => void` | — | Mention remove press |
| `attachments` | `ReadonlyArray<TonePromptAttachment>` | `[]` | Attachment chips |
| `onAddAttachment` | `() => void` | — | Custom attach handler (takes precedence over the built-in picker) |
| `onFilesAdded` | `(files: File[]) => void` | — | Files from picker / paste / drop |
| `accept` | `string` | — | Picker extension filter (e.g. `.md,.png`) |
| `onRemoveAttachment` | `(id: string) => void` | — | Attachment remove press |
| `slashCommands` | `ReadonlyArray<ToneSlashCommand>` | — | Enables `/` completion |
| `mentionCandidates` | `ReadonlyArray<ToneMentionChip>` | — | Enables `@` completion |
| `onSelectSlashCommand` | `(command: ToneSlashCommand) => void` | — | Selection callback; no text is inserted when given |
| `onSelectMention` | `(mention: ToneMentionChip) => void` | — | Selection callback; no text is inserted when given |
| `models` / `model` / `onModelChange` | `ReadonlyArray<ToneModelOption>` / `string` / `(m: string) => void` | — | Model picker shown when all three are given |
| `modelParams` / `onModelParamsChange` | `ToneModelParams` / `(next: ToneModelParams) => void` | — | Accepted for parity; temperature/reasoning tuning lives in the standalone `ToneModelSwitcher` |
| `footerAccessory` | `JSX.Element \| JSX.Element[] \| string` | — | Extra footer control(s) placed after the attach/model controls, before the context badge |
| `contextPercent` | `number` | — | Context usage percent (clamped 0–100) |
| `stickyKeyboard` | `boolean` | — | Accepted for parity (NSH keeps focused inputs above the keyboard) |
| `locale` | `string` | NSH `locale()` | `zh*` prefix → Chinese copy |
| `accessibilityLabel` | `string \| null` | — | Root accessible label override |
| `class` / `className` | `string` | — | Extra root classes |
| `style` | `ViewStyle` | — | Merged over the root style |
| `testID` | `string` | — | Root `testID`; suffixes below |

Test id suffixes: `-menu` (`-menu-heading`, `-menu-option-${index}` with
`-option-${index}-icon`/`-command`/`-description`/`-label`/`-kind`),
`-attachments` (`-attachment-${id}`: `-preview`/`-icon` (`-file-icon`/
`-audio-icon`)/`-name`/`-size`/`-remove`), `-mentions` (`-mention-${id}`:
`-icon`/`-label`/`-remove`), `-input`, `-footer`, `-attach` (`-attach-icon`),
`-model-trigger`, `-model-menu` (rows `-model-menu-opt-${value}`, group rows
`-model-menu-group-${index}`), `-context` (`-context-ring`, `-context-text`),
`-send` (`-send-icon` / `-stop-icon`).

## Look exports (`looks/prompt-composer.ts`)

- Types: `ToneMentionKind`, `ToneAttachmentKind`, `PromptComposerLookOptions
  { focused?, dragOver?, style? }`; constant `PROMPT_COMPOSER_MONO_FONT`.
- `promptComposerLook(options)` returns: `rootStyle` (card + focus/drag edge
  and shadow + 110ms transition + style); `menuStyle`, `menuScrollStyle`,
  `menuInnerStyle`, `menuHeadingStyle`, `optionStyle(active)`,
  `optionHoverStyle`, `optionFocusVisibleStyle`, `optionLeftStyle`,
  `optionIconStyle`, `commandStyle`, `optionDescriptionStyle`,
  `mentionLabelOptionStyle`, `optionKindStyle`; `attachmentsStyle`,
  `attachmentChipStyle`, `attachmentIconStyle`, `attachmentPreviewStyle`,
  `attachmentBodyStyle`, `attachmentNameStyle`, `attachmentSizeStyle`,
  `chipRemoveStyle`, `chipRemoveHoverStyle`, `chipRemoveFocusVisibleStyle`;
  `mentionsStyle`, `mentionBadgeStyle`, `mentionContentStyle`,
  `mentionIconStyle`, `mentionLabelStyle`, `mentionRemoveStyle`;
  `inputStyle()` (including the <640pt 16pt switch); `footerStyle`,
  `footerLeftStyle`, `contextStyle`, `ringStyle`, `contextTextStyle`,
  `stopGlyphStyle`.

## Behavior and accessibility

- **Menu semantics**: the menu is a `role="listbox"` labelled `Slash
  commands` / `Mention suggestions` (Chinese `斜杠命令` / `引用候选项`); options
  are focusable `Button`s with `role="option"` and `selected` on the active
  row. The query filters commands by `command`/`label`/`description` and
  mentions by `label`/`kind` (lowercased substring).
- **Insertion**: slash replaces the trigger token before the caret with
  `/command `, mentions with `@label `; when `onSelectSlashCommand` /
  `onSelectMention` is given the token is removed (empty insertion) and the
  callback owns the result. The input is focused and the menu closes. Escape
  closes the open menu and remembers that trigger key until the text changes
  again.
- **Files**: without `onAddAttachment`, the attach button calls
  `Picker.pickFiles`; comma-separated `accept` extensions become a `Supported
  files` filter; pasted/dropped files use the same `onFilesAdded`.
- **Context**: `contextPercent` clamps to 0–100 and rounds into the progressbar
  `accessibilityValue` and text; the arc uses `tone-warning` above 80%.
- **Theme**: card, edge/shadow, glass menu, chips, badges, input and text all
  read theme tokens reactively and follow light/dark and accent.

## Measurements (900pt desktop, linux platform, light)

- Main card (520pt wide, single handbook.md mention): x=20, y=140, 520×144;
  fill `#ffffffff`, 1pt edge `#e8e8ebff`, 16pt corners, two-layer shadow.
  Mention bar 490×22 at x=35, y=155; mention badge 129×22 at x=35, y=155
  (fill `#09090b0b`, 9999 pill, edge `#e8e8ebff`); label 73×16 at x=62, y=158,
  mono 12pt/600, line height 16, `#323236ff`; remove 16×16 at x=141, y=158.
  Input 490×44 at x=35, y=185. Footer 490×32 at x=35, y=237; attach 28×28 at
  x=35, y=241 with icon 14×14 at x=42, y=248; model trigger 82×28 at x=71,
  y=241; context 60×28 at x=161, y=241 (ring 16×16 at x=169, y=247, text
  22×20 at x=191, y=245, 13pt/500 line height 19.5, `#505056ff`); send 28×28
  at x=497, y=241 (disabled opacity 0.45, fill `#09090bff`, 6pt corners) with
  icon 14×14 at x=504, y=248.
- Accessibility: main card composed name `handbook.md GPT-5 42%`; input label
  `Ask, type / command, or @mention...`; send `button[Send]` disabled; attach
  `Add attachment`; model `Select model`; context
  `progressbar[Context 42%]` value `42%`; mention remove
  `Remove handbook.md`.
- Streaming card (no mentions/attachments): 520×114 at x=20, y=296; send
  28×28 at x=497, y=367 enabled (non-empty value); context 60×28 at x=35,
  y=367 `Context 85%` / `85%`. With `streaming` on, the send label becomes
  Stop and the icon a 10×10 square; pressing Stop calls `onStop`; turning
  streaming on again and pressing Escape in the focused input also calls
  `onStop`.
- Zh callback card (attachments/mentions/context 120→100): 520×199 at x=20,
  y=422; attachment bar 490×47 at x=35, y=437; image chip 155×47 at x=35,
  y=437 (preview 28×28 at x=39, y=447 labelled diagram.png); document chip
  134×47 at x=198, y=437 (icon tile 28×28 at x=202, y=447, file-text 16×16 at
  x=208, y=453, name 58×20 at x=238, y=441 13pt/500 line height 19.5, size
  58×19 at x=238, y=461 13pt/400 muted, remove 20×20 at x=304, y=451); audio
  chip 134×36 at x=340, y=443 (tile 28×28 at x=344, y=447, volume glyph 13×13
  at x=352, y=454, name 58×19 at x=380, y=451); chip fill `#fafafaff`, 10pt
  corners. Mention bar 490×22 at x=35, y=492 with four badges at
  x=35/170/292/394 (widths 129/116/96/83). Input 490×44 at x=35, y=522; attach
  28×28 at x=35, y=578; context 67×28 at x=71, y=578 (text 29×20 at x=101,
  y=582, label `上下文 100%`, value `100%`). Chinese labels: placeholder,
  `添加附件`, `移除附件 spec.pdf`, `移除 handbook.md`.
- Completion menu: typing `/sum` grows the card to 520×225; menu 490×73 at
  x=35, y=155 (fill `#ffffffff`, 16pt corners, edge `#e8e8ebff`); first option
  476×31 at x=42, y=190, `role="option"`, selected, `/summarize Summarize the
  thread`; picking inserts `/summarize `, closes the menu and restores
  520×144. Typing `@` shows 5 mention options (file/skill/plugin/command kinds
  and icons), `hand` filters to one, Enter inserts `@handbook.md `. Escape
  closes the `/rev` menu and blurs, restoring edge `#e8e8ebff` and the
  two-layer shadow; typing ` hello` then Enter submits.
- Picker/paste: pressing attach records the picker request `{ kind: "files",
  multiple: true, limit: 100, filters: [{ name: "Supported files", extensions:
  ["md", "png"] }], maxSize: 536870912 }`; picking notes.md makes a 134×47 chip
  (text `notes.md12 KB`); pasting a PNG file appends a 177×47 image chip
  (preview 28×28) via `onFilesAdded`; removals collapse the bars and restore
  the card to 520×169. Model menu rows are `role="menuitemradio"`: Claude
  enabled, Legacy disabled; selecting updates the trigger text to `Claude`.
- Auto-grow: five lines grow the input to 490×122 and the card to 520×247;
  clearing restores 490×44 / 520×169.
- Dark: card fill `#171719ff`, edge `#262629ff`; attachment chip fill
  `#121213ff`; mention badge fill `#ffffff13`, edge `#262629ff`; send fill
  `#fafafaff`; context text `#b4b4baff`; document name `#fafafaff`; focus edge
  `#fafafaff` with 3pt halo `#fafafa38`; paper menu fill `#1d1d20ff`, edge
  `#262629ff`, 2-layer popover shadow; switching back restores `#ffffffff` /
  `#e8e8ebff`.

## Differences from Tone

- **Menu placement**: Tone floats the completion menu over the card with
  `absolute bottom-full`; NSH absolute positioning accepts only numeric
  `left/top/bottom` and has no overflow-overlay mechanism, so the menu renders
  in flow above the input (`marginBottom: 8`) and grows the card.
- **Keyboard navigation**: NSH `Input` owns editing keys (ArrowUp/Down/Tab/
  Enter) and ancestors cannot intercept them, so there is no active-descendant
  arrow navigation; Enter commits the hovered option (default index 0), and
  the options themselves are focusable `Button`s activatable by Tab or click.
- **Escape**: Escape is reported through `onKeyPress` and also blurs the input
  on desktop/web (NSH behavior) with no `preventDefault`; there is no
  outside-press dismissal or modal stack — the menu closes when the trigger
  token disappears, on the next edit, or on blur.
- **Model parameter panel**: Tone's full model switcher includes
  temperature/reasoning controls; NSH uses an inline `ToneDropdownMenu` radio
  menu for model selection and accepts `modelParams`/`onModelParamsChange`
  for parity — the standalone `ToneModelSwitcher` (model-switcher) provides
  the searchable grouped list and temperature/reasoning parameter block.
- **Context ring**: Tone uses the standalone ProgressRing component; NSH draws
  a local 16pt Canvas ring (ProgressRing is a separate pending atom).
- **Glyphs**: the bundled Lucide subset lacks paperclip, volume-2, square and
  circle, so the paperclip, volume glyph and stop square are drawn with Canvas
  Path2D/View; file attachments use `file-text` uniformly (no extension
  colors) instead of Tone's per-type icons.
- **File entry**: Tone uses a hidden `<input type="file">`; NSH uses
  `Picker.pickFiles` plus `onFileDragEnter/Leave/Drop` and `onPaste` file
  events — no HTML DOM.
- **Motion and sticky keyboard**: no enter/exit animations for menu or chips;
  `stickyKeyboard` is accepted for parity (NSH keeps focused inputs above the
  software keyboard); no HTML rest/`ref`/`data-*`/`key` passthrough and no
  duplicate aliases.
