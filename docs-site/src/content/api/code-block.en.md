---
title: Code Block
description: "ToneCodeBlock — Tone UI's syntax-highlighted code viewer on NSH View/Text/Scroll + looks/code-block.ts codeBlockLook: subtle surface with 22pt continuous corners, language label or pill tabs (roving tablist), wrap toggle and copy button, line numbers and diff gutter, highlight and added/removed line bars, a lightweight tokenizer mapped to Tone's syntax palette, 48pt bottom scrim with expand/collapse bar, and maxHeight two-axis scrolling."
order: 55
group: core
---

# Code Block

`ToneCodeBlock` is Tone's code viewer panel. NSH has no Shiki-equivalent
highlighting pipeline, so the component builds the surface and code lines
from `View` / `Text` / `Scroll` and approximates Tone's Shiki CSS-variable
palette with a zero-dependency lightweight tokenizer
(`ui/code-block-tokens.ts`). Visuals come from `codeBlockLook` in
`looks/code-block.ts` and use only `tone-*` theme tokens, so they follow
`setColorScheme` live and contain no colour literals.

- **Surface**: the root View is `width: "100%"`, `minWidth: 0`,
  `overflow: "hidden"`, `tone-bg-subtle`, a 1pt `tone-border`, 22pt
  `borderRadius` (`radii.xl`) with `borderCurve: "continuous"`. Measured
  light: `#fafafaff` fill, `#e8e8ebff` border, radii `[22,22,22,22]`; dark:
  `#121213ff` fill, `#262629ff` border.
- **Header**: `width: "100%"`, row, `space-between`, centered, `gap: 8`,
  12/6 padding, 1pt `tone-border` bottom edge. Single-snippet mode shows a
  language label (mono 13pt/500 `tone-ink-secondary`, single line, 4pt
  horizontal padding, testID `${testID}-label`); multi-tab mode shows a
  pill tab strip (`role="tablist"`, label `"Code tabs"` / `"代码标签页"`,
  testID `${testID}-tabs`). The trailing actions row (`gap: 6`) holds a
  wrap-toggle `ToneButton` (ghost, sm, `selected={wrapped}`, label `"Wrap"`
  / `"换行"`, accessibility label `"Toggle line wrap"` / `"切换自动换行"`,
  testID `${testID}-wrap`) and a `ToneCopyButton` (ghost, sm, label
  `"Copy"` / `"复制"`, copied `"Copied"` / `"已复制"`, testID
  `${testID}-copy`, copying the active tab's full source; measured: after
  switching to the CSS tab the clipboard starts with `/* Tone tokens */`,
  after switching to JSON it holds the JSON source).
  `showWrapToggle={false}` / `copyable={false}` hide the corresponding
  button.
- **Tabs**: with `tabs: ToneCodeTab[]` (`{ id, label, code, language?,
  highlightLines?, addedLines?, removedLines? }`), each item is a pill View
  with `role="tab"`, `focusable`, `accessibilityState.selected` (testID
  `${testID}-tab-${id}`): 12/4 padding, minimum height 28 on pointer / 44
  on touch, `borderRadius: 9999`, active `tone-bg-selected` + mono 13pt/600
  `tone-ink` text, inactive mono 13pt/500 `tone-ink-secondary` text,
  110ms background transition, `tone-bg-hover` hover, 86% active opacity,
  `focusRing()` focus. Clicking/`onPress` selects and restores focus;
  keyboard supports ArrowRight/ArrowLeft cycling plus Home/End with IME
  guard. Switching tabs resets the collapse state. The code area is wrapped
  in `role="tabpanel"` (testID `${testID}-panel`). Single-snippet mode uses
  `code` with optional `title` / `language` and has no tabpanel wrapper.
- **Code lines**: the active snippet splits on `\n`; each line View
  (testID `${testID}-line-${i}`, 0-based) is a top-aligned row with 14pt
  right padding; normal lines have 14pt left padding, marked lines
  (highlighted/added/removed) have 12pt left padding plus a 2pt left
  border. Code text is mono 13pt with **22pt** line height and `tone-ink`
  (testID `${testID}-code-${i}`); by default it does not wrap
  (`flexShrink: 0` + `numberOfLines: 1`) and scrolls horizontally. With
  wrapping on it uses `flexGrow: 1 / flexShrink: 1 / minWidth: 0` and wraps
  inside the surface width (measured: a long line grows from 22pt to
  multiple rows and narrows below 640pt). Empty lines render an inline
  space to keep line height. Tokens nest `<Text>` spans with incremental
  styles and concatenate back to the exact source line (the tokenizer
  verifies reconstruction per line with a whole-line plain fallback).
  The code body is an NSH `selectable` view by default (`selectable={false}`
  turns it off): drag to select text and `Ctrl/Cmd+C` or the native context
  menu copies it, with `tone-selection-bg` as the selection highlight.
- **Line numbers and diff gutter**: `showLineNumbers` defaults to true;
  `startingLineNumber` defaults to 1. Line-number Text (testID
  `${testID}-lineno-${i}`) is mono 12pt, line-height 22, right-aligned,
  tabular numbers, minimum width `max(2, widest line number digits) ×
  7.2pt`, 12pt right margin; colour by line kind is `tone-ink-faint`
  (light `#64646b` / dark `#94949b`), `tone-success-ink`, `tone-danger-ink`
  or `tone-accent-ink`. When a snippet sets `addedLines` / `removedLines`
  or uses the `diff` language a diff gutter appears (testID
  `${testID}-diff-${i}`, 12pt wide, 8pt right margin, centered, weight
  600): added `+` (`tone-success-ink`), removed `−` (`tone-danger-ink`),
  normal lines a transparent space. `highlightLines` / `addedLines` /
  `removedLines` use **displayed line numbers** (1-based file lines aligned
  with `startingLineNumber`; measured: `startingLineNumber={10}` +
  `highlightLines={[11]}` highlights the second line, shown as 11). The
  `diff` language also classifies `+` / `-` lines as added/removed and
  treats `@@`, `diff `, `index `, `+++`, `---` as meta. Per-tab mark lists
  take precedence over component props.
- **Highlighted/added/removed line styles**: highlighted has a 2pt
  `tone-accent` left bar + `tone-accent-soft` fill (light `#f4f4f5ff` /
  dark `#fafafa1a`); added `tone-success` + `tone-success-soft` (light
  `#eef8f3ff` fill, `#1a7e64ff` bar); removed `tone-danger` +
  `tone-danger-soft` (light `#fdf1f2ff` fill, `#ce2d32ff` bar).
- **Syntax palette (`tokenStyle`)**: measured light / dark:

  | Token kind | Token | Light | Dark |
  |---|---|---|---|
  | plain | `tone-ink` | `#09090b` | `#fafafa` |
  | keyword / meta | `tone-ai-ink` | `#524ec2` | `#b1a9ff` |
  | string / add | `tone-success-ink` | `#156f57` | `#1fd8a4` |
  | comment (italic) | `tone-ink-faint` | `#64646b` | `#94949b` |
  | number / constant | `tone-warning-ink` | `#8a4f00` | `#ffca16` |
  | function / type / tag / property | `tone-info-ink` | `#1d5796` | `#70b8ff` |
  | attribute / parameter / remove | `tone-danger-ink` | `#bf2328` | `#ff9592` |
  | punctuation / operator | `tone-ink-muted` | `#505056` | `#b4b4ba` |
  | link | `tone-accent-ink` | `#09090b` | `#fafafa` |

  `highlight={false}` skips the tokenizer and renders each whole line with
  `tokenStyle("plain")`. Built-in tokenizer languages: `tsx/ts/jsx/js`,
  `css`, `html`, `json`, `yaml`, `markdown/md`, `bash/sh`, `python/py`,
  `sql`, `go`, `rust/rs`, `swift`, `kotlin/kt`, `diff`, `text`. Without an
  explicit `language`, inference uses the tab file name (e.g. `card.tsx`,
  `tokens.css`, `change.diff`, `notes.txt`) or the first source line
  (`{`→json, `SELECT`→sql, `def`→python, `fn`→rust, …, falling back to
  `text`). The tokenizer tracks line comments, cross-line block comments
  and HTML comments, JSX/HTML tag names, attributes and strings, Python
  triple quotes, Markdown headings/inline code/bold/links and diff meta,
  and always reconstructs every source line character for character.
- **Collapse and expand**: `maxVisibleLines` sets the visible line count
  while collapsed (clamped to at least 1); `collapsible` alone defaults to
  **16** visible lines. The collapse bar appears only when the snippet has
  more lines than the limit. While collapsed only the first N lines render
  (overflow lines are not mounted; measured: line 6 hidden); a 48pt scrim
  overlays the bottom of the code area (testID `${testID}-scrim`,
  `linear-gradient(to top, tone-bg-subtle 0%, transparent 100%)`,
  `pointerEvents: "none"`, `accessibilityElementsHidden`). Below is a
  full-width collapse bar (testID `${testID}-collapse`, `role="button"`,
  `focusable`, `accessibilityState.expanded`, minimum height 36 on
  pointer / 44 on touch, 12/6 padding, 1pt `tone-border` top edge,
  `tone-bg-subtle`, `tone-bg-hover` hover, 86% active opacity,
  `focusRing()`, 110ms background transition) containing a 13pt
  `chevron-down` icon (rotating 180deg when expanded, 110ms transform
  transition) and 13pt/500 `tone-ink-secondary` text: collapsed `"Show all
  N lines"` / `"展开全部 N 行"`, expanded `"Collapse code"` / `"收起代码"`.
  Expanding renders every line and hides the scrim; pressing again
  collapses. There is no grid-row height animation; lines are added or
  removed directly.
- **Max height**: with `maxHeight` (number or numeric px string parsed by
  `parseFloat`), the code area sits inside an outer vertical `Scroll`
  (testID `${testID}-vscroll`, `width: "100%"`, `maxHeight`) around the
  inner horizontal `Scroll` (testID `${testID}-scroll`), giving two-axis
  scrolling with a fixed header (measured: a 132pt maxHeight yields a
  132pt vscroll box).
- **Accessibility and testIDs**: root `${testID}`; derived `${testID}-header`,
  `-label`, `-tabs`, `-tab-${id}`, `-panel`, `-wrap`, `-copy`, `-body`,
  `-scroll`, `-vscroll`, `-line-${i}`, `-lineno-${i}`, `-diff-${i}`,
  `-code-${i}`, `-scrim`, `-collapse`. `locale` starting with `zh`
  switches to Chinese labels (measured: `换行`, `复制`, `展开全部 20 行`).
- **Differences from Tone**:
  - No Shiki; the tokenizer is a lightweight per-line implementation.
    Block comments and HTML comments keep cross-line state, but multi-line
    template/ordinary strings do not; unknown languages fall back to
    `text`. Colours approximate Tone's Shiki CSS-variable mapping and a few
    details may differ from Shiki (e.g. CSS keywords such as `solid`/`top`
    are classified as tag colour, TS destructured parameters are not
    coloured).
  - No `ToneTransitionPanel` slide animation between tabs; switching tabs
    resets the collapse state.
  - The wrap toggle is a labelled ghost button (the icon subset lacks
    `wrap-text`); collapse/expand is discrete show/hide plus chevron
    rotation without a CSS grid-rows height animation.
  - Code is built from View/Text rather than `<pre><code>`; line numbers and
    the diff gutter are Text rather than pseudo-elements; `maxHeight`
    accepts only numbers or numeric px strings; the copy button copies the
    active tab's full source.
  - The collapse bar and tabs follow Tone's 110ms hover/press conventions
    and `focusRing()`; the tab strip has no automatic overflow scrolling.

## Usage

```tsx
import { ToneCodeBlock } from "nsh-tone";

<ToneCodeBlock
  tabs={[
    { id: "tsx", label: "card.tsx", code: tsxSource, highlightLines: [4], addedLines: [9] },
    { id: "css", label: "tokens.css", code: cssSource },
  ]}
/>;

<ToneCodeBlock
  title="motion.ts"
  language="ts"
  code={source}
  collapsible
  maxVisibleLines={6}
  maxHeight={240}
/>
```

## Verification record

- Component tests `tests/components/code-block.test.tsx` **5/5** (entry
  `tests/components/entries/code-block.tsx`, 760×3000, Linux desktop,
  light/dark toggle): surface/header/tab roles and selection, line numbers
  and token colours (keyword, number, function, string, punctuation,
  comment, plain), highlighted/added/removed fills and 2pt left bars, diff
  gutter and dark toggle restore; tab switching to CSS/JSON, CSS
  property/variable/number colours, clipboard updating with the active tab,
  Home/End/ArrowRight/ArrowLeft keys; starting line 10/11/12 and highlight
  by displayed line, inline added/removed/highlighted lines, `diff`
  language meta/`-`/`+`, plain mode (no numbers/no highlight/no buttons);
  default wrap and line height/width after toggling; collapse renders only
  6 lines + scrim + `Show all 20 lines`/`Collapse code` + expanding all
  lines and `expanded` state, maxHeight vscroll height 132, Chinese labels.
- Gallery `gallery/src/demos/code-block.tsx` lives in the new **Code Block
  card** after Data Table: a three-tab TSX/CSS/JSON snippet (highlight +
  inline add/remove) plus a collapsed `motion.ts`. `gallery/App.test.tsx`
  **3/3** (section scan includes `Code Block 代码块`; CSS tab switch;
  expand/collapse `motion.ts`). The new card changes flex-wrap packing:
  gallery headless height 7680→**8770** (measured footer bottom 8748), web
  screenshot 1100×7330→**1100×8260** (measured footer bottom 8239).
- Screenshots: `docs/screenshots/code-block/{light,dark}.png` (760×780)
  show the tab strip, language label, line numbers, syntax colours,
  highlighted line 4, added/removed diff lines 8/9, the 48pt scrim and
  expand bar; both schemes checked by eye, and
  `docs/screenshots/gallery/{light,dark}.png` recaptured.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` full repo 219 files **0
  violations** (0 MUST · 0 SHOULD); full `node scripts/run-tests.ts` passes;
  strict progress gate passes.
