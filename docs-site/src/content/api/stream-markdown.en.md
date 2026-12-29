---
title: Stream Markdown
description: "ToneStreamMarkdown — Tone UI's streaming AI-reply Markdown adapted to NSH: `TextView` (nsh/base) parses CommonMark + GitHub Markdown incrementally (tables, task lists, footnotes, alerts, formulas) with `options.streaming` repairing incomplete trailing syntax while the reply arrives and a pulsing inline caret (`block` 0.5 × 1.05em bar or `circle` dot, 4pt margin, −0.15em baseline shift) following the end of the text; `size` `sm` (14pt / 1.75 leading) or `base` (15pt) with zh 1.82 leading and 0.012em tracking; Tone's Streamdown chrome over `.tone-prose` typography — accent-ink medium underlined links, bordered subtle inline code at 0.86em, surface tables (16pt radius, `tone-border` frame, subtle header row, 13pt/600 secondary headers, 14pt cells, 12×8 padding), a 2pt `tone-border-strong` blockquote rule with 14pt start padding and 16pt rule margins; fenced code blocks render through `ToneCodeBlock` (language label, copy + wrap controls, `codeBlockMaxHeight` default 360, `lineNumbers` default off); `citations` register a Markdown extension turning `[n]` / `[^n]` markers outside code into 20pt bordered subtle chips (13pt/600 secondary, role=\"button\", localized \"Source n: title\" label) that call `onSelectCitation` (markers without a source stay literal)."
order: 131
group: core
---

# Stream Markdown

`ToneStreamMarkdown` is Tone's **streaming AI-reply renderer**: Markdown that grows chunk by chunk shows its formatting as it arrives without flickering, with a streaming caret at the end and inline `[1]` / `[^1]` citation markers rendered as tappable chips. Tone wraps Streamdown + `.tone-prose`; on NSH there is no DOM or SVG, so the look layer maps Tone's typography and overrides onto `TextView` parts and the UI composes `TextView` (incremental Markdown parsing, incomplete-syntax repair, native block reuse) with `ToneCodeBlock` for fenced code blocks and a citation custom node.

`looks/stream-markdown.ts` holds copy, resolution helpers, the citation map/extension, typography parts (reusing `proseLook`) and citation/caret styles; `ui/stream-markdown.tsx` renders `TextView` with `renderCodeBlock` (`ToneCodeBlock`), `renderCustom` (citation chips), `streamingCaret` and the resolved `MarkdownOptions`. Exported from `nsh-tone` (and the looks/ui barrels).

## Typography and chrome tokens

| Part | Value |
|---|---|
| Root | `font-sans`, width `100%`, `minWidth: 0`; `sm` body 14pt (`text.caption`), `base` 15pt (`text.base`); leading 1.75 (24.5pt / 26.25pt) with zh 1.82 (25.48pt) and 0.012em tracking; colour `tone-ink`; `style` merged last |
| Headings / lists / paragraphs | `proseLook` scale with `measure: false` (h1 25, h2 21, h3 17, h4 15, h5 14, h6 13; semibold ink with heading tracking; paragraphs 12pt bottom margin; list gaps and markers from prose) |
| Strong / emphasis | semibold `tone-ink` / italic |
| Link | `tone-accent-ink`, 500 weight, underline with `tone-border-strong` decoration, offset 3, 1pt thickness, 110ms colour/decoration transition |
| Inline code | mono, 0.86em of body (12.04pt at sm, 12.9pt at base), `tone-ink`, 1pt `tone-border`, `subtle` fill, `radii.sm` (6) corners, padding 6×2 |
| Blockquote | 12pt margins, 2pt `tone-border-strong` start rule, 14pt start padding, `tone-text-secondary`, no fill/radius (Tone's Streamdown override) |
| Rule | 16pt vertical margins, 1pt `tone-border` top rule |
| Table | 12pt margins; `tableGrid` 1pt `tone-border` frame, `radii.lg` (16) corners, `surface` fill; header row `subtle` fill; cells 12×8 padding, 14pt `tone-ink` tabular-nums on 1.65 leading with `tone-border-subtle` bottom rules; header cells 13pt / 600 `tone-text-secondary` on 1.5 leading with a `tone-border` bottom rule, start-aligned |
| Code blocks | Rendered by `ToneCodeBlock`: mono 13pt / 22pt lines, language label (`bash`, `ts`, …), `Wrap` and `Copy` (`复制` / `换行` in zh) header controls, `codeBlockMaxHeight` (default 360) vertical scroll and optional line numbers; outer 12pt vertical margins |
| Citation chip | Inline middle-aligned `View`: height 20, padding 6, 1pt `tone-border`, `radii.sm` corners, `subtle` fill, hover border `tone-border-hover`; text `[index]` 13pt / 600 tabular `tone-text-secondary`; `role="button"`, focusable, accessible label `"Source 1: title"` / `"来源 1: title"` |
| Caret | Inline at the end of the last block while `isAnimating`: `block` 0.5em × 1.05em (7 × 14.7pt at sm) radius 1.5, `circle` 1.05em square radius pill; `tone-ink`, 4pt start margin, `verticalAlign: −0.15em`; pulses with `animate-pulse` unless reduced motion |

## Streaming, citations and content logic

- **Content**: `children ?? content ?? ""`; `sm` is the default size (`size="base"` for long-form).
- **Streaming repair**: `options.streaming` is `parseIncompleteMarkdown !== false && mode !== "static"`. In streaming mode `**Stre`, unfinished inline code, half-written links and tables show as if closed; `mode="static"` or `parseIncompleteMarkdown={false}` parses verbatim. `TextView` keeps completed blocks by position, so growing replies only re-parse the tail.
- **Caret**: `resolveStreamMarkdownCaret(caret, isAnimating)` returns `"block"` for `"block"`/`true`, `"circle"` for `"circle"`, and `null` unless `isAnimating` is true; the caret is passed as `TextView.streamingCaret` and gets the `-caret` test ID.
- **Code blocks**: every fenced block goes through `renderCodeBlock` → `ToneCodeBlock` with the normalized language (`resolveStreamMarkdownCodeLanguage`: `shell`/`zsh`/`console` → `bash`, `typescript` → `ts`, `yml` → `yaml`, unknown → `text`), `showLineNumbers={lineNumbers === true}`, `copyable`/`showWrapToggle` from `controls` (default `true`) and `maxHeight` from `codeBlockMaxHeight` (positive finite, default 360).
- **Citations**: `buildStreamCitationMap(citations)` indexes sources by `index` (later duplicates win); `streamCitationExtensions(citations)` returns `[{ name: "citation", pattern: "\\[\\^?(\\d+)\\]" }]` when at least one source exists, so markers outside code and links become custom nodes. `renderCustom` looks up the captured index: with a source it renders the chip and calls `onSelectCitation(source)` on press; without a source it renders the original marker text (e.g. `[9]` stays literal). Inline code such as `` `code [1]` `` is never touched by the extension.
- **Copy** (`resolveStreamMarkdownCopy`): `zh*` → `{ codeCopyLabel: "复制代码", citationSource: "来源" }`; otherwise `{ Copy code, Source }`. `locale` defaults to the NSH `locale()`.
- **Deviations**: `tableMaxHeight` (default 280) is accepted for API parity but `TextView` tables grow with their rows; `lineNumbers` is implemented by `ToneCodeBlock`; citation chips have no hover preview card (press selects the source); Streamdown's download button, line-number gutter animation, DOM `data-tone-stream-markdown`/`data-streaming` attributes and HTML pass-through do not apply.

## Accessibility

- The root is a `TextView` (a column of native text blocks); citation chips are `role="button"`, `focusable`, with a localized `Source n: title` / `来源 n: title` label updated from the citation list.
- Links are reported through `onLinkPress` (`links="report"` default; `"open"` asks the platform to open external URLs); text is selectable by default (`selectable={false}` to opt out).
- The streaming caret is hidden from assistive technology (`accessible={false}`, `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`); code block copy/wrap controls are localized `ToneButton`s from `ToneCodeBlock` (`Copy`/`Wrap`, `复制`/`换行`).

## API — `ToneStreamMarkdown`

| Prop | Type | Notes |
|---|---|---|
| `children` | `string` | Markdown content (primary slot) |
| `content` | `string` | Alternative content alias; `children` wins |
| `mode` | `"streaming" \| "static" = "streaming"` | Streaming repairs incomplete trailing Markdown; static parses verbatim |
| `isAnimating` | `boolean = false` | Reply is still arriving; shows `caret` while true |
| `caret` | `"block" \| "circle" \| boolean` | Caret shape while animating (`true` → block) |
| `parseIncompleteMarkdown` | `boolean = true` | Repair incomplete syntax in streaming mode |
| `controls` | `boolean = true` | Show code block copy and wrap controls |
| `codeBlockMaxHeight` | `number = 360` | Max height of a code block's scroll body |
| `tableMaxHeight` | `number = 280` | Accepted for parity; tables grow with content |
| `lineNumbers` | `boolean = false` | Show line numbers in code blocks |
| `size` | `"sm" \| "base" = "sm"` | 14pt chat/side-panel scale or 15pt long-form |
| `density` | `"compact" \| "default" \| "spacious"` | Density tier (defaults to the scope density axis): leading, block rhythm, heading scale and reading measure (compact 1.42/1.52 leading, 72ch/40em cap, 6pt blocks and 14pt/12pt/6pt heading margins; default 1.75/1.82, 80ch/48em; spacious 1.9/2, 88ch/56em) |
| `citations` | `ToneStreamCitation[]` | Inline citation sources (`id`, `index`, `title`, `domain`, `url?`, `excerpt`, `confidence?`, `publishedAt?`) |
| `onSelectCitation` | `(source: ToneStreamCitation) => void` | Called when a citation chip is pressed |
| `locale` | `string` | Copy/language locale (`en` / `zh*`); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes for the root |
| `testID` | `string` | Root test ID; children use `-caret` and `-citation-<index>` |
| `style` | `ViewStyle` | Root style merged last |
| `selectable` | `boolean = true` | Texts can be selected and copied |
| `links` | `"report" \| "open" = "report"` | What a link press does |
| `onLinkPress` | `(event: { url }) => void` | Link press callback |
| `options` | `MarkdownOptions` | Extra TextView Markdown options; `streaming` defaults to the mode resolution |

## Look exports and pure helpers

`packages/tone/src/looks/stream-markdown.ts`:

- Types: `ToneStreamMarkdownSize`, `ToneStreamMarkdownDensity`, `ToneStreamMarkdownMode`, `ToneStreamCaret`, `ToneStreamCitation`, `ToneStreamMarkdownCopy`, `StreamMarkdownLookOptions`.
- Constants: `STREAM_MARKDOWN_DEFAULT_SIZE = "sm"`, `STREAM_MARKDOWN_DEFAULT_DENSITY = "default"`, `STREAM_MARKDOWN_DEFAULT_MODE = "streaming"`, `STREAM_MARKDOWN_DEFAULT_CODE_MAX_HEIGHT = 360`, `STREAM_MARKDOWN_DEFAULT_TABLE_MAX_HEIGHT = 280`, `STREAM_MARKDOWN_CITATION_PATTERN = "\\[\\^?(\\d+)\\]"`, `STREAM_MARKDOWN_CITATION_NODE = "citation"`, `STREAM_MARKDOWN_INLINE_CODE_SCALE = 0.86`, `STREAM_MARKDOWN_BLOCK_MARGIN = 12`, `STREAM_MARKDOWN_RULE_MARGIN = 16`, `STREAM_MARKDOWN_BLOCKQUOTE_PAD = 14`, `STREAM_MARKDOWN_BLOCKQUOTE_RULE = 2`, `STREAM_MARKDOWN_TABLE_CELL_PAD_X = 12`, `STREAM_MARKDOWN_TABLE_CELL_PAD_Y = 8`, `STREAM_MARKDOWN_CITATION_HEIGHT = 20`, `STREAM_MARKDOWN_CITATION_PAD_X = 6`, `STREAM_MARKDOWN_CITATION_BORDER = 1`, `STREAM_MARKDOWN_CARET_WIDTH = 0.5`, `STREAM_MARKDOWN_CARET_HEIGHT = 1.05`, `STREAM_MARKDOWN_CARET_VERTICAL = -0.15`, `STREAM_MARKDOWN_CARET_MARGIN = 4`.
- Pure functions: `resolveStreamMarkdownCopy`, `resolveStreamMarkdownSize`, `resolveStreamMarkdownDensity`, `resolveStreamMarkdownMode`, `resolveStreamMarkdownContent`, `resolveStreamMarkdownStreaming`, `resolveStreamMarkdownControls`, `resolveStreamMarkdownCaret`, `resolveStreamMarkdownCodeMaxHeight`, `resolveStreamMarkdownTableMaxHeight`, `buildStreamCitationMap`, `streamCitationSource`, `streamCitationExtensions`, `streamCitationAriaLabel`, `streamMarkdownLook(options)` (reactive `locale`, `zh`, `size`, `density`, `copy`, `bodySize`, `rootStyle`, `classes`, `styles`, `blockMargin`, `citationChipStyle`, `citationHoverStyle`, `citationTextStyle`, `caretStyle`).
- `packages/tone/src/ui/stream-markdown.tsx` additionally exports `resolveStreamMarkdownCodeLanguage`, `ToneStreamMarkdown`, `ToneStreamMarkdownProps`, and the `StreamMarkdown` / `StreamMarkdownProps` aliases.
