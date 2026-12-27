---
title: Tool Trace
description: "ToneToolTrace — Tone UI's collapsible tool-call trace (bucket B: View/Text + Button/Collapsible + ToneSpinner + ToneIcon + ToneCodeBlock): full-width trigger row (terminal glyph, 14/500 summary or pulsing running label, rotating chevron), 8pt-indented ruled steps panel with 1pt border, 14×14 status glyphs (running spinner / pending clock / cancelled slash / error circle-alert / done check), mono tool name, single-line 13pt label, tabular duration, input/output code wells revealed per step (160pt max height) and highlighted diff code block, localized zh/en copy and dark tokens."
order: 91
group: core
---

# Tool Trace

`ToneToolTrace` is Tone's AI tool-call trace, composed on NSH from **View/Text
+ `nsh/base` Button/Collapsible + ToneSpinner + ToneIcon + ToneCodeBlock**.
The root is a full-width column.

**Trigger** (`Button` whose `expanded` reflects the open state): full width,
space-between, gap 8, 10pt corners (`radii.md`), 6/4pt padding, transparent
fill; hover `tone-bg-hover`, keyboard focus `focusRing()`, 44pt min height on
non-pointer environments; background transitions over 110ms. On the left, a
non-shrinking 13pt muted `terminal` glyph followed by:
- when a step has `status === "running"`: that step's `label` as pulsing
  running text (14pt/500, `role="status"` polite live region, disabled under
  reduced motion);
- otherwise `title`, defaulting to the localized `N steps` / `N 个步骤`
  (14pt/500 secondary, line height 21, single-line ellipsis).

On the right, a 14pt muted `chevron-down` rotates 180° while open (110ms
transform transition).

**Steps panel** (`Collapsible` reveal): `marginStart: 8`, `marginTop: 4`, 8pt
between steps, a 1pt `tone-border` start rule and `paddingStart: 16`. Each step
is a column; the row's left group holds a 14×14 status box, the mono 13pt/500
muted `tool` name (non-shrinking) and a single-line truncated 13pt `label`; the
right group holds an optional tabular 13pt muted duration (`ms` or one-decimal
`s`) and, when `input` or `output` is given, a 12pt `faint` chevron that
rotates 180° when expanded. Steps use an explicit 6pt top margin for the
revealed panel and diff so a closed Collapsible adds no gap.

| `status` | glyph | tint | label |
|---|---|---|---|
| `running` | `ToneSpinner` sm (14pt, 2pt ring) | muted | pulsing 13pt/500 running text |
| `pending` | `clock` 12pt | `tone-faint` | muted |
| `cancelled` | Canvas slash 12pt (1.5 absolute stroke) | muted | muted |
| `error` | `circle-alert` 13pt | `tone-danger-ink` | secondary |
| `done` (default) | `check` 13pt | `tone-success-ink` | secondary |

**IO panel**: steps with `input` or `output` turn their row into a full-width
`Button` (`expanded` reflects that step's panel, 4/2pt padding, 6pt corners,
hover `tone-bg-hover`, focus `focusRing()`); rows without IO are plain Views
with no padding. Revealing renders a 6pt-gap column with 10pt corners, 1pt
`tone-border-subtle`, `tone-bg-subtle` and 8pt padding; each block has a
12pt/500 muted label (`Input` / `Output`, Chinese `输入` / `输出`, 4pt bottom
margin) above a `tone-bg-surface` 6pt-radius code well (8pt inner padding, a
`Scroll` capped at 160pt) with mono 12pt/400 secondary code at 18pt leading.
Strings print as given; everything else uses `traceJsonStringify(value,
{ space: 2, maxChars: 8000 })` (BigInt → `Nn`, cycles → `[Circular]`, long
output gets `\n… (truncated)`, failures fall back to `String(value)`).

**Diff**: a non-empty `diff` always renders (independent of step expansion) as
a `ToneCodeBlock`: `title={tool}`, `code` joining each `line` with newlines,
`language="text"`, `addedLines`/`removedLines` marking 1-based `"add"`/`"del"`
line numbers, `showLineNumbers={false}`, `showWrapToggle={false}`,
`highlight={false}`, `style={{ marginTop: 6 }}`, keeping its header and copy
button.

**Reactive**: `steps` is read in a reactive child slot, so a status changing
from running to done swaps the trigger shimmer for `N steps` and the spinner
for the check glyph in place.

```tsx
import { ToneToolTrace } from "nsh-tone";

function Trace() {
  return (
    <ToneToolTrace
      title="Release pipeline"
      steps={[
        { id: "read", tool: "read_file", label: "Read handbook.md", status: "done", durationMs: 120, input: { path: "docs/handbook.md" }, output: "# Release 3.4.2" },
        { id: "write", tool: "write_file", label: "Write release notes", status: "error", durationMs: 480, output: { error: "EACCES" } },
        { id: "deploy", tool: "deploy", label: "Deploy to staging", status: "pending" },
      ]}
    />
  );
}
```

## Types

```ts
export type ToneToolTraceStatus = "pending" | "running" | "done" | "error" | "cancelled";
export type ToneToolTraceDiffKind = "add" | "del" | "ctx";

export interface ToneToolTraceStep {
  id: string;
  tool: string;
  label: string;
  status: ToneToolTraceStatus;
  durationMs?: number;
  input?: unknown;
  output?: unknown;
  diff?: ReadonlyArray<{ kind: ToneToolTraceDiffKind; line: string }>;
}
```

## API — ToneToolTrace

`ToneToolTrace` (default export; aliases `ToolTrace`, `ToolTraceProps`,
`ToolTraceStep`, `ToolTraceStatus`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `steps` | `ReadonlyArray<ToneToolTraceStep>` | required | Steps in display order (read reactively) |
| `title` | `string` | `N steps` / `N 个步骤` | Summary title when no step is running |
| `defaultOpen` | `boolean` | `true` | Initially open; uncontrolled |
| `locale` | `string` | NSH `locale()` | `zh*` prefix → Chinese copy |
| `accessibilityLabel` | `string \| null` | — | Root accessible label override (NSH addition) |
| `class` / `className` | `string` | — | Extra root classes |
| `style` | `ViewStyle` | — | Merged over the root column style |
| `testID` | `string` | — | Root `testID`; suffixes below |

Test id suffixes: `-trigger` (`-trigger-left`, `-trigger-icon`, `-trigger-title`,
`-trigger-shimmer`, `-trigger-chevron`), `-steps`, `-step-${id}` (`-row`,
`-left`, `-status`, `-status-icon` / `-spinner`, `-tool`, `-label`, `-right`,
`-duration`, `-chevron`, `-io`, with `-input` / `-output` and their `-label`,
`-scroll`, `-code`, `-diff`).

## Look exports (`looks/tool-trace.ts`)

- Types: `ToneToolTraceStatus`, `ToneToolTraceDiffKind`,
  `ToolTraceLookOptions { open?, style? }`.
- Pure helpers: `formatTraceDuration(ms)` (non-finite/negative → `0ms`,
  ≥1000 → one-decimal `s`, else rounded `ms`); `traceJsonStringify(value,
  { space?, maxChars? })`.
- `toolTraceLook(options)` returns: `rootStyle`, `triggerStyle`,
  `triggerHoverStyle`, `triggerFocusVisibleStyle`, `triggerLeftStyle`,
  `triggerIconBoxStyle`, `summaryStyle`, `triggerChevronStyle(open)`,
  `shimmerStyle(fontSize)`, `stepsStyle`, `stepWrapStyle`, `stepButtonStyle`,
  `stepButtonHoverStyle`, `stepButtonFocusVisibleStyle`, `stepStaticRowStyle`,
  `stepLeftStyle`, `statusBoxStyle`, `toolStyle`, `stepLabelStyle(status)`,
  `stepRightStyle`, `durationStyle`, `stepChevronStyle(expanded)`,
  `ioPanelStyle`, `ioBlockStyle`, `ioLabelStyle`, `ioPreStyle`,
  `ioPreInnerStyle`, `ioCodeStyle`; icon tints `mutedInk`, `faintInk`,
  `dangerInk`, `successInk`; `isOpen`.

## Behavior and accessibility

- **Disclosure semantics**: the trigger is a `Button` (`role="button"`,
  `expanded`); step rows with IO are also `Button`s exposing `expanded`, while
  rows without IO are plain Views. Both trigger and step buttons carry a
  keyboard focus ring and hover fill.
- **Readers**: the root composed name lists the summary, each step's tool,
  label and duration, the diff text and its Copy button in order; override
  with `accessibilityLabel`. The running shimmer and running step label are
  `role="status"` polite live regions for announcing the active step.
- **Expansion**: the trigger toggles the whole steps panel; step rows toggle
  their IO panel; both use `nsh/base` `Collapsible` (`reveal` native layout
  spring, instant under reduced motion). Expanded steps survive reactive step
  list updates by `id`.
- **Theme**: trigger hover, rule, status tints, text, IO panel/code well and
  diff code block all read theme tokens reactively and follow light/dark.

## Measurements (900pt desktop, linux platform, light, 860pt column)

- Main trace: root 860×367 at x=20, y=64; trigger 860×29 at x=20, y=64 (10pt
  corners); left group 826×21 at x=26, y=68; terminal glyph 13×13 at x=26,
  y=72; title `6 steps` 54×21 at x=47, y=68; chevron 14×14 at x=860, y=72.
  Steps panel 852×334 at x=28, y=97 (1pt `#e8e8ebff` start rule only). First
  step `read_file` 835×24 at x=45, y=97 (row 835×24, left group 765×20 at
  x=49, y=99, status box 14×14 at x=49, y=102, tool 65×20 at x=71, y=99,
  label 115×20 at x=144, y=99, right group 54×20 at x=822, y=99, duration
  36×20 at x=822, y=99, 12pt chevron 12×12 at x=864, y=103). Second row
  835×23 at x=45, y=129 (tool 65×19 at x=71, y=131, duration `1.4s` 29×19 at
  x=829, y=131). Error glyph 13×13 at x=50, y=165; pending clock 12×12 at
  x=46, y=195; cancelled slash 12×12 at x=50, y=225 (label 101×20 at x=165,
  y=221). Diff code block 835×155 at x=45, y=276 with text `apply_patch Copy
  ## Migrate − Run tone upgrade + Run tone migrate Done`.
- Typography: title 14pt/500, line height 21, `#323236ff`; tool mono 13pt/500,
  line height 19.5, `#505056ff`; done/error labels 13pt/400, line height 19.5,
  `#323236ff`; pending and cancelled labels `#505056ff`; duration 13pt/400,
  line height 19.5, `#505056ff`. Hovered trigger fill `#09090b0a`.
- Running trace: root 860×80 at x=20, y=449; trigger 860×29 at y=449 with the
  title hidden; shimmer text 216×21 at x=47, y=453 (`role="status"`, text
  `Searching docs for migration`), which is the trigger's accessible name;
  lint step 835×20 at x=45, y=482 (check 13×13 at x=46, y=485, duration
  `210ms`); running step 835×19 at x=45, y=510 (status box / 14pt spinner
  14×14 at x=45, y=512, tool 79×19 at x=67, y=510, shimmer label 201×19 at
  x=154, y=510). Switching to done swaps the trigger summary to `2 steps`, the
  spinner to the check glyph, and the label to plain text (no `status` role).
- Default-closed trace: root 860×29 at x=20, y=547, title `Collapsed trace`
  116×21 at x=47, y=551, `expanded: false`, steps absent from the tree; after
  opening the root is 860×53 at y=547, steps panel 852×20 at x=28, y=580, one
  step row 835×20 at x=45, y=580, duration `4ms`.
- Zh trace: root 860×57 at x=20, y=594; title `1 个步骤` 39×21 at x=47,
  y=598; root label `工具调用`; after expanding the step the IO labels are
  `输入` / `输出`, input JSON `{\n  "path": "docs/release.md"\n}`, output
  `ok`; step button name `read_file 读取发布说明 12ms`.
- Expanded `read_file`: IO panel 835×190 at x=45, y=127 (fill `#fafafaff`,
  edge `#09090b0e`, 10pt corners); input block 817×92 at x=54, y=136 (label
  817×18 at y=136, 12pt/500 line height 18 `#505056ff`; scroll well 817×70 at
  x=54, y=158; code 801×54 at x=62, y=166, mono 12pt/400 line height 18
  `#323236ff`); output block 817×74 at x=54, y=234 (code 801×36 at x=62,
  y=264). Input JSON `{\n  "path": "docs/handbook.md"\n}`, output raw
  `# Tone UI\nMigration guide`. Pressing again removes the IO panel from the
  tree and restores the 835×24 step.
- Expanded `sql.query`: IO panel 835×200 at x=45, y=158; output block 817×182
  at x=54, y=167; scroll well 817×160 at x=54, y=189 (clamped to 160pt);
  code 801×936 at x=62, y=197 with `clipped: true`; output text 757 chars
  (contains `"workspace": "ws-1"` and `"active": true`).
- Dark: steps start rule `#262629ff`; IO panel fill `#121213ff`, edge
  `#ffffff0f`, 10pt corners; tool/duration/IO labels `#b4b4baff`; IO code
  `#d4d4d8ff`; done label `#d4d4d8ff`; pending label `#b4b4baff`; title
  `#d4d4d8ff`; switching back restores `#e8e8ebff` / `#fafafaff` /
  `#09090b0e` / `#323236ff`.

## Differences from Tone

- **Motion**: Tone animates step entry with Motion (spring + stagger), status
  glyph cross-fades and a spring chevron rotation; NSH has none of those,
  keeping only the 110ms fill/rotation transition and the `Collapsible`
  reveal layout spring (instant under reduced motion).
- **Running shimmer**: the standalone `ToneThinkingShimmer` atom
  (`thinking-shimmer`) now provides the same pulsing muted label with optional
  elapsed time; this component keeps a local pulsing `Text` (`animate-pulse`
  1↔0.5, off under reduced motion, `role="status"`) in its label slot to
  preserve its own layout and test ids, instead of Tone's gradient text sweep
  (NSH supports static `background-clip: text` but does not animate gradient
  background positions).
- **Cancelled glyph**: the bundled Lucide subset has no `slash`; the
  `cancelled` status draws a 12pt diagonal stroke on Canvas Path2D (1.5
  absolute stroke).
- **Spinner**: Tone `ToneSpinner size="xs"` (14pt) maps to this library's
  `ToneSpinner size="sm"` (also 14pt).
- **Check glyph**: Tone's `ToneIconCheck active` simplifies to the 13pt
  `check` icon tinted `tone-success-ink`.
- **IO well overflow**: Tone's `<pre>` scrolls horizontally without wrapping;
  NSH uses a single vertical `Scroll` (maxHeight 160) whose Text wraps by
  default, so long lines do not scroll horizontally.
- **Trigger chevron hover**: in Tone the trigger hover turns the chevron from
  muted to ink; NSH keeps it muted.
- **Spacing**: the step wrapper column has no gap; the IO panel and diff carry
  an explicit 6pt top margin so a closed Collapsible adds no spacing.
- **Container and props**: Tone accepts only `steps/title/defaultOpen/locale/
  className`; NSH adds `accessibilityLabel`, `class`, `style` and `testID`,
  with no HTML rest/`ref`/`data-*` passthrough and no `key` prop.
