---
title: Rich Text Editor
description: "ToneRichTextEditor — Tone UI's rich text editor on nsh/base RichEditor + looks/rich-text-editor.ts: recessed editor frame, wrapping formatting toolbar (marks, headings, lists, quote, code block, undo/redo), default StarterKit session, Markdown/HTML/text seed content, heading/body/quote/code typography, label/description/error/invalid/required, read-only/disabled and external editor sessions."
order: 42
group: core
---

# Rich Text Editor

`ToneRichTextEditor` wraps `nsh/base` `RichEditor`, with its look from
`looks/rich-text-editor.ts` (`richTextEditorLook`) and a formatting toolbar
assembled from `ToneToolbar` / `ToneToolbarGroup` / `ToneToolbarSeparator`,
`ToneToggle` and `ToneButton`. The base owns the document model, editing,
keyboard, input methods, selection, dragging, clipboard and screen-reader
semantics; Tone adds:

- **Recessed editor frame**: `tone-bg-input` surface, 1px
  `tone-border-control` edge, 10pt radius (`radii.md`, continuous curve),
  `inputTrough` inner shadow and `overflow: hidden` clipping the toolbar and
  document to the radius. Hover uses `tone-border-hover`; when the editor or
  toolbar receives focus (`RichEditor.onFocus` / frame `onFocusIn`) the border
  turns `tone-control-accent` and adds a 3pt `inputFocusRing` (two shadows
  total); `invalid` uses a `tone-danger` edge plus 3pt `dangerFocusRing`
  (focus keeps the danger edge and halo); `disabled` uses `tone-bg-disabled`,
  `tone-border` and 50% opacity. Read-only (`editable={false}`) does not dim
  the frame; it only disables editing and the toolbar.
- **Formatting toolbar**: a `tone-bg-subtle` strip at the top of the frame
  with a 1px `tone-border` bottom hairline, 6pt horizontal / 4pt vertical
  padding and 2pt gap. `ToneToolbar` uses ghost + sm + wrap + fullWidth and
  groups its actions into `Text style` (B / I / U / S / `</>`), `Blocks`
  (H1 / H2 / H3 / • / 1. / Quote / `{}`) and `History` (Undo / Redo) with
  `ToneToolbarSeparator size="sm"` between groups. Groups wrap as units at
  narrow widths. Every button has a full accessible name (Bold, Italic,
  Underline, Strikethrough, Inline code, Heading 1–3, Bullet list, Numbered
  list, Blockquote, Code block, Undo, Redo). Toggle buttons report `pressed`
  from the live selection; all actions disable when `can()` is false or the
  editor is not editable. Hide the toolbar with `toolbar={false}`, narrow the
  action set with `toolbarActions`, and rename the toolbar with
  `toolbarLabel` (default `"Formatting"`).
- **Document typography**: `RichEditor` `styles` (mergeable through
  `editorStyles`):
  - Content box: 12pt / 10pt padding; body 14pt / 22pt line height in
    `tone-ink`.
  - Paragraph: 14/22 with `marginBottom: 6`.
  - Headings: H1 24/32, H2 20/28, H3 16/24 at weight 600 (TONE-003 caps bold
    at 600); 4/6pt vertical spacing.
  - Lists: bullet list `paddingLeft: 22`, ordered list `paddingLeft: 24`,
    items at 0 spacing, 6pt below the list; `tone-ink-muted` markers with
    `tabular-nums` ordered numbers.
  - Blockquote: 2pt `tone-border-strong` left rule, `paddingLeft: 12`, 6pt
    bottom margin, text inherits `tone-ink-muted`.
  - Code block: `tone-bg-subtle` fill, 1px `tone-border` edge, `radii.sm`
    radius, 12/8pt padding, 6pt bottom margin, monospace 13/20pt in
    `tone-ink`.
  - Marks: `bold` 600, `italic` italic, `underline` underline, `strike`
    line-through, `code` monospace 13pt on `tone-bg-subtle`, `link`
    `tone-info-ink` underlined.
  - Parts: caret and gap/drop cursors `tone-primary`, selection and selected
    node `tone-bg-selected`, placeholder `tone-ink-faint`, composition
    underlined, `bulletMarker` weight 600 muted, `orderedMarker` muted
    `tabular-nums`, task checkbox 16×16 / 4pt radius with
    `tone-border-control` edge, task checkmark 12pt at 600.
- **Sessions and seed content**: without `editor`, Tone creates its own
  `createRichEditor({ extensions: [StarterKit.configure()], content, format,
  editable })` (`format`: `"text"` default, `"markdown"`, `"html"`) and
  disposes it on unmount. Passing an external `editor` shares that session
  (never disposed) and ignores `content`/`format`; external `setContent`,
  `insertContent` and commands flow straight back through `revision` /
  `selectionUpdate` subscriptions into the document and toolbar state.
  Toolbar command mapping: marks → `toggleMark(name)`; H1/H2/H3 →
  `toggleNode("heading", "paragraph", { level })`; bullet/ordered lists →
  `toggleList(list, "listItem")`; blockquote → `toggleWrap("blockquote")`;
  code block → `command("toggleCodeBlock")` (requires `StarterKit`); undo/redo
  → core `undo()` / `redo()`. Unknown commands or a session missing the
  extension degrade safely to disabled rather than throwing.
- **Field frame**: optional `label` (13pt/500 `tone-ink`, `required` appends
  ` *`), `description` (12pt/400 `tone-ink-muted`) and `error`/`invalid` (an
  error row with a 12pt `circle-alert` icon + 12pt `tone-danger-ink` text and
  `role="alert"`; a string error replaces the description, while
  `error={true}`/`invalid` only marks the frame invalid and keeps the
  description). The outer column has a 6pt gap; `minHeight` defaults to 120pt
  and optional `maxHeight` scrolls the document inside the editor.
- **Placeholder**: `placeholder` defaults to `"Write something…"`; `null`
  hides it. It shows in an editable empty block, controlled by the base
  `showOnlyWhenEditable` / `showOnlyCurrent` / `includeChildren` options.

## Usage

```tsx
import { signal } from "nsh";
import { ToneRichTextEditor, type ToneRichTextEditorAction } from "nsh-tone";

const revision = signal("0");

<ToneRichTextEditor
  label="Release notes"
  required
  description="Markdown content · live formatting toolbar"
  format="markdown"
  content={"# Release notes\n\nA **short** summary with *emphasis*."}
  minHeight={140}
  maxHeight={280}
  onChange={({ change }) => revision.set(String(change.revision))}
/>;
```

### Custom toolbar

```tsx
const actions: ToneRichTextEditorAction[] = ["bold", "italic", "heading2", "undo"];

<ToneRichTextEditor
  label="Summary"
  toolbarActions={actions}
  placeholder="Write a note…"
  accessibilityLabel="Summary editor"
  error="Add a title"
/>
```

### External session and ref

```tsx
import { createRichEditor, StarterKit, type RichEditorRef } from "nsh/base";
import { ToneRichTextEditor } from "nsh-tone";

const editor = createRichEditor({
  extensions: [StarterKit.configure()],
  content: "## Draft\n\nShared **session**.",
  format: "markdown",
});

let ref: RichEditorRef | null = null;
<ToneRichTextEditor
  label="Shared document"
  editor={editor}
  editorRef={(r) => { ref = r; }}
  onChange={({ change }) => console.log(change.revision)}
/>;

// Outside the editor: editor.setContent(...), editor.insertContent(...), ref.focus()/blur()
```

### Read-only, disabled and toolbar-less

```tsx
<ToneRichTextEditor label="Readonly" editable={false} content="Selectable but fixed" />
<ToneRichTextEditor label="Locked" disabled format="markdown" content="> Read-only excerpt" />
<ToneRichTextEditor label="Quote" toolbar={false} format="markdown" content="> Quoted only" />
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `editor` | `RichEditorSession \| null` | — | External session; without it Tone owns a `StarterKit` session and disposes it. Use a `key` to switch sessions. |
| `content` | `string` | `""` | Seed content of the owned session (ignored with `editor`). |
| `format` | `"text" \| "markdown" \| "html"` | `"text"` | How `content` is parsed. |
| `placeholder` | `string \| null` | `"Write something…"` | Placeholder for empty blocks; `null` hides it. |
| `editable` | `boolean` | `true` | Whether the document can be edited; `false` still selects and copies. |
| `disabled` | `boolean` | `false` | Disables editing and the toolbar and dims the frame. |
| `label` | `string` | — | Field label; `required` appends ` *`. |
| `description` | `string` | — | Help line (replaced visually by a string error). |
| `error` | `string \| boolean \| null` | — | Error message or bare invalid flag; a string renders a `role="alert"` row. |
| `invalid` | `boolean` | `false` | Marks the frame invalid independently (keeps description). |
| `required` | `boolean` | `false` | Appends the required star to `label`. |
| `minHeight` | `number` | `120` | Minimum editing area height in points. |
| `maxHeight` | `number` | — | Maximum editing area height in points; the document scrolls inside. |
| `toolbar` | `boolean` | `true` | Show the formatting toolbar strip. |
| `toolbarActions` | `readonly ToneRichTextAction[]` | all 14 | Action subset (kept in Text style / Blocks / History group order). |
| `toolbarLabel` | `string` | `"Formatting"` | Accessible toolbar name. |
| `accessibilityLabel` | `string \| null` | `label` → `placeholder` → `"Rich text editor"` | Accessible editor name. |
| `onChange` | `(e: { change: { revision: number } }) => void` | — | Document/revision change (base event). |
| `onSelectionChange` | `(e: { selection }) => void` | — | Selection change. |
| `onFocus` / `onBlur` | `() => void` | — | Editor focus/blur (also drives the frame focus ring). |
| `onCompositionChange` | `(e: { composing: boolean }) => void` | — | Input method composition start/end. |
| `onReadonlyInput` | `() => void` | — | Typing while read-only. |
| `onPasteFiles` | `(e: { paste: RichEditorPastedFiles }) => void` | — | Pasted files for the app to insert. |
| `onContentSizeChange` | `(e: { contentSize }) => void` | — | Laid-out document size changes. |
| `onScroll` | `(e: { offset, contentSize, size }) => void` | — | Scroll state changes. |
| `autoFocus` | `boolean` | `false` | Focus the editor when mounted. |
| `autoCorrect` / `autoCapitalize` | `boolean` / `AutoCapitalize` | base default | Forwarded input options. |
| `showOnlyWhenEditable` / `showOnlyCurrent` / `includeChildren` | `boolean` | base default | Forwarded placeholder display rules. |
| `focusMode` | `string \| null` | `"all"` | Which blocks receive the `focusedNode` part. |
| `editorRef` | `RichEditorRef \| ((ref) => void)` | — | Forwards the base ref (focus/blur/docJson/selection/scrollToPosition, …). |
| `editorStyles` / `editorClasses` | `RichEditorStyles` / `RichEditorClasses` | — | Merged onto / appended to Tone's document styles and classes. |
| `wrapperStyle` | `Live<ViewStyle>` | — | Extra style on the outer label/editor/help column. |
| `style` / `class` | `Live<ViewStyle>` / `string` | — | Extra style/class on the editor frame. |
| `testID` | `string` | — | Root id; derives `-label`, `-frame`, `-toolbar`, `-editor`, `-error`, `-description` and action ids (`-bold`, `-heading1`, `-undo`, …). |

Exports: `ToneRichTextEditor` (also default), `TONE_RICH_TEXT_ACTIONS`,
`ToneRichTextAction`, `ToneRichTextEditorProps`, `RichTextFormat`. The look is
`richTextEditorLook` from `looks/rich-text-editor.ts` (exported from
`nsh-tone`).

## States & tokens (measured)

Measured light / dark values from the component tests and `nsh-tone` tokens:

| Part | Light | Dark |
| --- | --- | --- |
| Frame surface | `#ffffffff` | `#121213ff` |
| Frame edge (rest) | `#8c8c91ff` | `#6d6d73ff` |
| Frame edge (focus) | `#09090bff` (+ 3pt ring) | `#fafafaff` (+ ring `#fafafa38`) |
| Frame edge (invalid) | `#ce2d32ff`; focus ring `#ce2d322e` | `#cb3c41ff` |
| Disabled frame | bg `#09090b0a`, edge `#e8e8ebff`, opacity 0.5 | bg `#ffffff0b`, edge `#262629ff`, opacity 0.5 |
| Toolbar strip | bg `#fafafaff`, bottom edge `#e8e8ebff` | bg `#121213ff`, bottom edge `#262629ff` |
| Body / headings | `#09090bff` | `#fafafaff` |
| Quote text / description | `#505056ff` | `#b4b4baff` |
| Placeholder | `#64646bff` | `#94949bff` |
| Link | `#1d5796ff` | `#70b8ffff` |
| Error text | `#bf2328ff` | `#ff9592ff` |

Measured layout: a 420pt frame gives a 418pt editor; the toolbar is 67pt
(two wrapped group rows); the editor is 186pt tall for the six-block Markdown
sample, 120pt minimum when empty, and exactly 220pt with `maxHeight={220}`
on the long document (scrolling inside). A 220pt narrow frame wraps the
toolbar to 97pt. Toolbar groups wrap as units.

## Accessibility & keyboard

- The base renders a `role="textbox"` named by `accessibilityLabel` → `label`
  → `placeholder` → `"Rich text editor"`; `value` is the plain text of the
  blocks joined by newlines (empty string for an empty document, with the
  placeholder drawn after a zero-width prefix).
- The toolbar is `role="toolbar"` named `Formatting` by default, with
  `Text style`, `Blocks` and `History` `role="group"` children; toggle buttons
  are `role="button"` reporting `pressed: "true" | "false"`, and Undo/Redo
  report `disabled: true` when history is unavailable. In read-only/disabled
  states every button is `disabled: true` and pressing a disabled control
  throws `ERR_NSH_TEST_DISABLED`.
- The error row is `role="alert"` containing the message; a string error does
  not render the description.
- Focusing the editor paints the accent edge plus 3pt halo; `blur()` through
  the ref restores the resting edge. Pressing a toolbar button takes focus off
  the editor (base button semantics); `type` or a press in the document
  refocuses it.
- All editing keys, Markdown input rules, undo/redo shortcuts, IME
  composition, selection and clipboard behavior come from the base
  `RichEditor`; toolbar roving focus, arrows and Enter/Space activation come
  from `nsh/base` `Toolbar` / `Toggle` / `Button`.

## Audit & verification

- Component tests: `tests/components/rich-text-editor.test.tsx` **5/5**
  (fixture `tests/components/entries/rich-text-editor.tsx`, light
  1600×2600, Linux; 13 state/format fixtures):
  1. Render: label/description/error/placeholder, layout across the 13
     fixtures (420/220pt toolbar heights 67/97pt, 120pt minimum, 220pt cap,
     quote x=47 vs paragraph x=33), frame/toolbar/disabled/read-only tokens,
     toolbar groups and accessible names, custom/hidden toolbars, HTML and
     text formats, H1/H2/H3 sizes and line heights, bold/italic/underline/
     strike/inline code/link styles, monospace 13/20 code block, muted quote.
  2. Interaction: focus ring, stored bold mark applied to typed `X` (weight
     600), `onChange` revision, undo/redo restoring values, ref blur/focus
     ring toggling, disabled press error, read-only and disabled typing leave
     the document unchanged.
  3. Block toolbar: H1/H2 toggles, bullet/ordered list on/off, blockquote
     wrap/lift (x=47↔33, muted↔ink), code block on/off (mono 13/20), active
     states and lift/re-wrap on existing quote and list item.
  4. External session: toolbar Bold/Italic/Underline/Strike/Code and
     H2/BulletList/OrderedList/Blockquote/CodeBlock markdown and state mirrors
     (`# **External**`, `~~***External***~~`, `- Open **boldword** and
     tail.`, fenced code block), undo/redo depths, external `setContent` /
     `insertContent` syncing, select-all `sel:all`.
  5. Invalid focus ring `#ce2d322e` and dark theme flip (frame/toolbar/text/
     quote/link/code/error/placeholder/disabled frame/dark focus ring).
- Gallery: `gallery/src/demos/rich-text-editor.tsx` sits in the **Textarea
  card** below TextareaDemo behind a divider (hint updated to `counter ·
  error · ghost · auto-grow · rich text`): Markdown seed content, required
  label, description, full toolbar and revision status line `Draft · revision
  N`. `gallery/App.test.tsx` **3/3** passes; interactions assert H1 toggling
  24↔14pt, quote color `#505056ff`↔ink, typing `!` and the revision status
  changing. Gallery headless height 5260→**5560**, web screenshot
  1100×4960→**1100×5260**; light/dark recaptured and the footer checked
  unclipped.
- Screenshots: `docs/screenshots/rich-text-editor/{light,dark}.png`
  (760×520): left column `Release notes` main editor auto-focused (focus
  ring, active H1, three toolbar rows, heading/bold+italic/inline code/lists/
  quote typography); right column `Summary` required error with placeholder
  and compact toolbar, plus the `Locked` disabled state; both schemes
  reviewed by eye.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **167 files, 0
  violations** (0 MUST · 0 SHOULD); heading and bold weights are 600 (TONE-003);
  no color literals in source, demo or shot. The full harness `node
  scripts/run-tests.ts` reports **ALL PASS 17/17**.
