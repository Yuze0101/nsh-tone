---
title: Prose
description: "ToneProse — Tone UI's long-form Markdown and AI response typography on NSH nsh/base TextView + looks/prose.ts proseLook: Tone's 65ch reading measure (40ic for zh), 1.75 leading (1.82 for zh), heading scale and tracking, paragraphs with strong/emphasis/strikethrough/underline/mark, inline code, kbd, quotes and alerts, lists and task lists, code blocks, tables, rules and footnotes, sm/base/lg sizes and optional measure."
order: 56
group: core
---

# Prose

`ToneProse` is Tone's long-form typography container. In Tone, `.tone-prose`
is a CSS container that styles nested HTML headings, paragraphs, quotes,
lists, inline code, code blocks, `kbd`, tables and rules with a consistent
reading scale, leading, tracking, spacing and palette. NSH has no CSS
element selectors, so `ToneProse` renders `nsh/base` `TextView` (Markdown /
HTML / structured document parsing and layout live in Rust) and maps the
same tokens onto each TextView part through `proseLook` in
`looks/prose.ts`. Every colour comes from `toneColor` theme tokens, with no
colour literals, and follows `setColorScheme` / `ToneThemeScope` live.

- **Content**: `markdown` (CommonMark plus GitHub tables, task lists,
  footnotes, alerts, formulas and inline HTML), `html` (reader HTML) or
  `document` (`TextViewDocument` blocks), with the same precedence as
  `TextView`. Unlike Tone's CSS container, `ToneProse` does not wrap
  arbitrary HTML children — without element selectors there is no way to
  style arbitrary child views; supply Markdown/HTML or document blocks.
  `onLinkPress` (`links="report"` by default, `"open"` optional) receives
  `{ url }` (heading anchors `#…`, footnotes `#footnote-…`); task box
  presses report `{ index, checked }` through `onTaskPress` without
  mutating the document; `selectable`, `options` (including `streaming`),
  `searchMatches`/`currentSearchMatch`, `streamingCaret`,
  `codeBlockActions`, `render*` callbacks and all other TextView props pass
  straight through.
- **Sizes (`size`)**: `sm` → 14pt (`tone-text-caption`), `base` (default) →
  15pt (`tone-text-base`, following `ToneThemeScope` font size), `lg` →
  17pt (`tone-text-lg`). Root leading is body size × **1.75** (sm 24.5 /
  base 26.25 / lg 29.75). Chinese (`lang` or `locale` starting with `zh`)
  uses × **1.82** (15pt → 27.3) and root tracking `0.012em` (15pt → 0.18pt).
- **Measure (`measure`)**: on by default. NSH has no CSS `ch`/`ic` units,
  so `proseLook` approximates: base 65ch × 0.55em × body size (15pt →
  **536.25**, sm → 500.5, lg → 607.75); Chinese 40ic × body size (15pt →
  **600**). `measure={false}` or `style={{ maxWidth: ... }}` relaxes or
  overrides it; root is `width: "100%"`, `minWidth: 0`. Changes to `size`,
  `measure` or `lang` recompute the width reactively.
- **Headings H1–H6**: `font-display` family, weight 600, `tone-ink`;
  Chinese headings use `-0.005em` tracking (overriding Latin tracking).

  | Level | Size | Leading | Tracking | Top / bottom margin | Colour and extras |
  |---|---|---|---|---|---|
  | H1 | 25 | 30.5 (1.22) | -0.7 (-0.028em) | 32 / 12 | — |
  | H2 | 21 | 25.62 (1.22) | -0.38 (-0.018em) | 24 / 8 | 6pt bottom padding + 1pt `tone-border-subtle` bottom border (light `#09090b0e`) |
  | H3 | 17 | 23.46 (1.38) | -0.31 (-0.018em) | 20 / 8 | — |
  | H4 | 15 | 20.7 (1.38) | 0 | 16 / 6 | — |
  | H5 | 14 | 19.32 (1.38) | 0 | 16 / 4 | `tone-ink-secondary` |
  | H6 | 13 | 17.94 (1.38) | 0 | 12 / 4 | `tone-ink-muted` |

- **Paragraphs and inline styles**: paragraphs have 0 top margin and **12**
  bottom margin; body is 15pt/400 `tone-ink` in `font-sans`. `strong` is
  600 `tone-ink`; `emphasis` is italic; `strikethrough` uses
  `tone-ink-muted` with a `tone-border-hover` line-through; `underline`
  underlines; `mark` has a `tone-warning-soft` fill (light `#fcf8e3`),
  3pt radius and 3/1 padding. Inline `code`: `font-mono`, size
  `max(13, 0.875em)` (15pt → **13.13**), tracking 0, `tone-bg-muted` fill
  (light `#09090b0b` / dark `#ffffff13`), 1pt `tone-border-subtle`, 6pt
  radius, 5/1 padding, `tone-ink`, `slashed-zero` and `"zero" 1, "ss03" 1`
  features. `kbd`: `font-kbd`, `max(12, 0.82em)`, 2/5 padding, 6pt radius,
  1pt `tone-border-control` + 2pt `tone-border` bottom edge (approximating
  Tone's `inset 0 -1px 0`), `tone-bg-subtle` fill, `tone-ink-secondary`.
  Links: `tone-accent-ink`, underlined, decoration colour accent-ink at
  38% alpha, 1pt thickness, `0.22em` underline offset (15pt → 3.3pt), with
  a 110ms `color` / `text-decoration-color` transition (`transitionStyle`
  honouring the motion axis).
- **Quotes and alerts**: `blockquote` has 16 top/bottom margin, 8/16
  padding, a 2pt `tone-border-strong` left bar, `tone-bg-recessed` fill
  (light `#f4f4f5` / dark `#0f0f10`), 10pt right corners and
  `tone-ink-secondary` text; measured content inset is 2+16=18pt. GitHub
  alerts layer semantic fills and left bars by kind: NOTE `tone-info-soft` +
  `tone-info`, TIP `tone-success-soft` + `tone-success`, IMPORTANT
  `tone-ai-soft` + `tone-ai`, WARNING `tone-warning-soft` + `tone-warning`,
  CAUTION `tone-danger-soft` + `tone-danger`, with
  `tone-ink-secondary` text.
- **Lists and task lists**: `list` has 12 bottom margin and overrides
  TextView's default column gap to **0** (otherwise items are spaced too
  far apart), `listItem` has **6** bottom margin, `listMarker` is
  `tone-ink-faint`; nested lists follow the same rule. Because TextView
  list item content is block paragraphs, each item also carries the
  paragraph's 12pt bottom margin, giving about 44pt between 15pt items
  (26.25 line height + 12 + 6, matching Tone's loose list rhythm). Task
  boxes are drawn by TextView and presses report through `onTaskPress`;
  markers and nesting indentation follow TextView.
- **Code blocks**: `codeBlock` has 16 top/bottom margin, 12/16 padding,
  `tone-bg-subtle` fill, 1pt `tone-border`, 22pt radius (`tone-border`);
  `codeBlockCode` is mono 13pt / 21.45 line height (1.65) / `tone-ink` /
  tracking 0 / `slashed-zero`; the language label and copy actions follow
  TextView (`codeBlockLanguageLabel`, `codeBlockActions`,
  `codeBlockScrollbar`). Note that TextView's built-in syntect syntax
  highlighting (Allsum palette) colours fenced code with a language and
  wins over `codeBlockCode`'s text colour, while Tone's prose CSS leaves
  `pre` plain. For full control pass `renderCodeBlock` (for example to use
  `ToneCodeBlock`), or omit the fence language to keep code plain.
- **Tables**: `table` has 16 top/bottom margin, 14pt / 23.1 line height
  (1.65), tabular numerals; `tableHead` is `tone-bg-recessed`;
  `tableCell` has 8/12 padding, 1pt `tone-border` bottom edge, 14pt
  tabular, `tone-ink`; `tableHeaderCell` is weight 500,
  `tone-ink-secondary`, with a `tone-border-strong` bottom edge.
  Horizontal scrolling and content-sized columns come from TextView's
  `tableScroll`; measured cell inset is 13pt from the root (1pt grid line +
  12pt padding).
- **Rules / images / footnotes / details**: `rule` has 24 top/bottom margin
  plus a 1pt `tone-border` top edge; `image` has 16pt radius + 1pt
  `tone-border`; footnote labels are `tone-ink-faint` and footnote
  references `tone-accent-ink`; `summary` is weight 500 `tone-ink` and
  `summaryMarker` `tone-ink-muted`; `details`, formulas, custom nodes and
  other parts keep TextView's reading defaults (theme-token coloured).
- **Accessibility and semantics (`as`)**: Tone's `as="div" | "article" |
  "section" | "main"` only swaps the HTML tag (the CSS does not depend on
  it); NSH has no HTML landmark roles, so `ToneProse` maps `article` →
  `role="group"`, `section` / `main` → `role="region"`, and `div` (default)
  adds no role; name it with `accessibilityLabel` if needed. Heading, task,
  table and link semantics come from TextView natively (headings `header`,
  tasks `checkbox`, links focusable and reporting through `onLinkPress`).
- **Differences from Tone**:
  - ToneProse is a CSS container around arbitrary HTML children; the NSH
    version renders TextView from `markdown` / `html` / `document` and
    cannot style arbitrary child views.
  - No CSS `ch`/`ic` units: 65ch/40ic become approximate widths from
    0.55em/body size; no `:first-child` / `:last-child` outer-margin
    stripping, so the first block keeps its top margin and the last block
    its bottom margin; no `text-wrap: balance/pretty`, `text-autospace`,
    `text-spacing-trim`, `line-break`, `overflow-wrap`, `font-optical-sizing`
    or OpenType `cv02–cv04`; Chinese italics rely on the font's italic
    (Tone drops quote italics for `zh`, this implementation does not);
    link hover to `tone-accent-hover` and a focus ring cannot be attached
    through TextView part styles (the 110ms transition and underline stay).
  - Nested lists share `list`'s bottom margin; code-block language
    highlighting uses TextView's built-in syntect instead of plain colour;
    tables use TextView's grid (top/left lines, right/bottom cell edges)
    rather than a `display: block` HTML table.
  - `measure` is a boolean (Tone's source is boolean; the catalog's
    narrow/default/wide was never implemented); `lang`/`locale` starting
    with `zh` enables the Chinese rules; `as` maps to NSH accessibility
    roles rather than HTML tags.

## Usage

```tsx
import { ToneProse } from "nsh-tone";

const notes = `# Release notes

Ship faster with **Tone UI**. Read the [migration guide](https://tone.example).

> [!NOTE]
> Alerts stay tinted in both schemes.

- [x] Streaming replies
- [ ] Your own syntax`;

<ToneProse markdown={notes} size="base" lang="zh" onLinkPress={({ url }) => open(url)} />;

<ToneProse
  html={shippingHtml}
  measure={false}
  as="article"
  accessibilityLabel="Shipping notes"
/>;
```

## Props at a glance

| Prop | Type | Default | Description |
|---|---|---|---|
| `markdown` / `html` / `document` | `string` / `string` / `TextViewDocument` | — | Content source, first non-empty wins |
| `size` | `"sm" \| "base" \| "lg"` | `"base"` | Body size 14 / 15 / 17 (token-scaled) |
| `measure` | `boolean` | `true` | 65ch (40ic for zh) reading measure |
| `lang` / `locale` | `string` | — | `zh*` enables Chinese leading, tracking, measure and heading tracking |
| `as` | `"div" \| "article" \| "section" \| "main"` | `"div"` | Maps to accessibility role `group` / `region` |
| `selectable`, `links`, `onLinkPress`, `options`, `extensions`, `searchMatches`, `currentSearchMatch`, `streamingCaret`, `codeBlockActions`, `onCodeBlockAction`, `render*`, `on*` | same-named TextView props | — | Passed through (links, tasks, selection, streaming, footnotes, code actions, …) |
| `class` / `className` / `style` / `testID` / `accessibilityLabel` | — | — | Root style, test and accessibility hooks (`style` merges last) |

## Verification record

- Component tests `tests/components/prose.test.tsx` **2/2** (entry
  `tests/components/entries/prose.tsx`, 800×6400 Linux desktop, light/dark
  toggle): measure widths 536.25 / sm 500.5 / lg 607.75 / off 720 / zh 600;
  body 15pt/26.25/400 `#09090bff` sans, H1 25/30.5/-0.7 600 display, H2
  21/25.62/-0.38 + 1pt bottom edge `#09090b0e`, H3 17/23.46/-0.31, H4
  15/20.7/0, H5 14 `#323236ff`, H6 13 `#505056ff`; strong 600, emphasis
  italic, inline code mono 13.13 / fill `#09090b0b`, link underline,
  strikethrough line-through `#505056ff`; quote `#323236ff`, alert text,
  table header 14/500, cells 14/400, block geometry (quote inset 18, table
  inset 13, list rhythm), code block 13/21.45 mono; HTML `mark` fill
  `#fcf8e3ff`, `kbd` family, `article` → `group`; document text, `main` →
  `region`; dark toggle `#fafafaff` / `#d4d4d8ff` / `#b4b4baff` /
  `#ffffff13` and restore; Chinese body 15/27.3/0.18, H1 25/30.5/-0.12,
  H2 -0.105; sm 14/24.5, lg 17/29.75; link press reports URL, task press
  `task:1:true`; dynamic size/measure width and size updates.
- Gallery `gallery/src/demos/prose.tsx` lives in the final **Prose 排版正文
  card** (after Sound): a Markdown article (H3/H4, paragraph, inline code,
  link, quote, list), Small/Base/Large buttons and a link-press status line
  `demo-prose-status`; `gallery/App.test.tsx` **3/3** (section scan, link
  status, lg/sm body size 15→17→14). The new card changes packing: gallery
  headless height 8770→**9380** (measured footer bottom 9347), web
  screenshot 1100×8260→**1100×8860** (measured footer bottom 8831).
- Screenshots: `docs/screenshots/prose/{light,dark}.png` (760×840) checked
  by eye for headings, inline code, underlined link, quote box, list
  rhythm, emphasis and italics; both schemes look right; and
  `docs/screenshots/gallery/{light,dark}.png` recaptured.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` full repo 223 files 0
  violations (0 MUST · 0 SHOULD); full `node scripts/run-tests.ts` ALL PASS
  17/17; strict gate 0 violations.
