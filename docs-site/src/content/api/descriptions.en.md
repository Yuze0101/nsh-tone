---
title: Descriptions
description: "ToneDescriptions — Tone UI's structured key-value metadata list (bucket B: View/Text + ToneCopyButton): bordered card with hairline CSS grid or plain spaced grid, optional header title/extra, responsive columns (1 below 640pt, up to 2 at 640–1023pt, requested 1–4 from 1024pt), clamped spans (1–4 / full), vertical or horizontal cell layout, compact/default/spacious padding, 13pt/500 muted label + 14pt/500 tabular ink value with mono option, copyable values (ghost Copy/Copied button or zh 复制/已复制), empty fallback (—), dark tokens and narrow wrapping."
order: 86
group: core
---

# Descriptions

`ToneDescriptions` is Tone's key-value metadata block, composed on NSH from
**View/Text + CSS grid (`display: grid`) + ToneCopyButton**. With `bordered`
(default) the root is a card: `tone-bg-card` fill, 1pt `tone-border` edge,
16pt continuous corners (`radii.lg`), the card shadow and clipped overflow.
With `bordered={false}` the root is a plain column and the grid uses 24pt
column / 16pt row gaps with no cell padding or lines.

**Header**: when `title` or `extra` is present, a wrapping space-between row
(gap 8) renders 12pt above a non-bordered grid or inside the bordered card
(20pt horizontal / 14pt vertical padding with a 1pt bottom hairline). Title
is 15pt/600 (`text-base`), line height `1.5 × base` (22.5), heading tracking
`−0.015em` (−0.225), ink; strings take the style, JSX renders as given.
`extra` sits in a non-shrinking 8pt-gap row at the end.

**Grid and responsive columns**: the grid is a CSS grid with
`gridTemplateColumns: repeat(N, minmax(0, 1fr))`. `columns` (default 2) is the
desktop count; the effective count follows Tone's breakpoints from the window
width:

| `columns` | < 640pt | 640–1023pt | ≥ 1024pt |
|---|---|---|---|
| 1 | 1 | 1 | 1 |
| 2 | 1 | 2 | 2 |
| 3 | 1 | 2 | 3 |
| 4 | 1 | 2 | 4 |

Bordered grids are pulled −1pt left and up (`marginLeft: -1`,
`marginTop: -1`) under the header so the cells' 1pt `tone-border-subtle`
left/top hairlines meet the card edge; cells have left and top borders only
and the card's clipped overflow trims the last row/column.

**Spans**: `span` (`1 | 2 | 3 | 4 | "full"`) maps to `gridColumn: span K`,
clamped to the effective column count: below 640pt every span is 1; at
640–1023pt spans 2–4 clamp to `min(columns, 2)`; at ≥ 1024pt spans clamp to
`min(span, columns)` and `full` spans the whole row. (`span: 4` in a 3-column
grid clamps to 3 instead of Tailwind's implicit extra track.)

**Cells**: each cell is `minWidth: 0` with the effective span. `layout`:

- **Vertical** (default): a 4pt-gap column — label above value.
- **Horizontal**: a baseline row (space-between, 16pt gap) — the label is
  capped at 45% of the cell and the value is end-aligned (`textAlign: "end"`).

`density` sets bordered cell padding: `compact` 14/8pt, `default` `cardP`/12pt
(20/12), `spacious` `cardP`/16pt (20/16). Unbordered cells have no padding.

- **Label**: 13pt/500 (`text-sm`), line height `1.5 × sm` (19.5), muted
  (`tone-ink-muted`), non-shrinking; horizontal caps at `maxWidth: 45%`.
  Strings get the style; JSX renders inside a wrapper mirroring the shrink and
  max-width behaviour.
- **Value**: a 6pt-gap row (end-aligned when horizontal). Strings and numbers
  render 14pt/500 (`caption`), line height `1.5 × caption` (21), tabular
  figures (`fontVariant: ["tabular-nums"]`), ink, wrapping to the available
  width; `mono` switches the string/number to the mono stack. JSX values
  render inside a shrinkable wrapper (`mono` and value text styles do not
  apply to JSX).
- **Empty fallback**: a value of `null`, `undefined` or `""` renders
  `emptyFallback` (default `"—"`, string or JSX) in the value style; no copy
  button is shown for empty values. `0` is not empty.
- **Copyable**: when `copyable` is truthy and the value is not empty, a ghost
  `sm` ToneCopyButton renders after the value (6pt gap, non-shrinking). Text is
  the string when `copyable` is a string, otherwise `String(value)` for
  string/number values; an explicit string `copyable` works with any value.
  Labels are `Copy` → `Copied` (zh `复制` → `已复制`) for 1600ms after
  `Clipboard.writeText`; the button's accessible name follows the label.

**Accessibility**: labels and values are plain Text/View nodes; a root
accessible name composes the visible header and cell text (or
`accessibilityLabel` replaces it). Copy buttons are base Buttons with focus,
Enter/Space and a state-aware reader name. Empty values still contribute the
fallback text.

```tsx
import { ToneDescriptions } from "nsh-tone";

function Metadata() {
  return (
    <ToneDescriptions
      title="Sync metadata"
      columns={2}
      items={[
        { label: "Version", value: "v3.4.2", mono: true, copyable: true },
        { label: "Region", value: "cn-east-1", mono: true },
        { label: "Domain", value: "handbook.tonenote.app", span: "full", mono: true, copyable: true },
      ]}
    />
  );
}
```

## Types

```ts
export type ToneDescriptionSpan = 1 | 2 | 3 | 4 | "full";
export type ToneDescriptionsColumnCount = 1 | 2 | 3 | 4;
export type ToneDescriptionsLayout = "horizontal" | "vertical";
export type ToneDescriptionsDensity = "compact" | "default" | "spacious";

export interface ToneDescriptionItem {
  id?: string;
  label: string | JSX.Element;
  value?: string | number | JSX.Element | null;
  span?: ToneDescriptionSpan;
  mono?: boolean;
  copyable?: boolean | string;
}
```

## API — ToneDescriptions

`ToneDescriptions` (aliases `Descriptions`, `DescriptionsProps`,
`DescriptionItem`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneDescriptionItem>` | required | Key-value rows |
| `title` | `string \| JSX.Element` | — | Header title; string takes the 15pt/600 style |
| `extra` | `JSX.Element` | — | Trailing element in the header row |
| `columns` | `1 \| 2 \| 3 \| 4` | `2` | Desktop column count (responsive below 1024pt) |
| `layout` | `"vertical" \| "horizontal"` | `"vertical"` | Stack label above value or put them on one baseline |
| `density` | `"compact" \| "default" \| "spacious"` | `"default"` | Bordered cell padding 14/8, cardP/12, cardP/16 |
| `bordered` | `boolean` | `true` | Card fill/edge/shadow + hairline grid; `false` = plain spaced grid |
| `emptyFallback` | `string \| JSX.Element` | `"—"` | Shown for null / undefined / "" values |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Copy button label locale (`zh*` → 复制/已复制) |
| `accessibilityLabel` | `string \| null` | — | Accessible name override |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the root style |
| `class` / `className` | `string` | — | Extra classes on the root |
| `testID` | `string` | — | Root `testID`; header `-header` (`-title`, `-extra`), grid `-grid`, item `-item-${id\|index}` (`-label`, `-value`, `-copy`) |

## Look exports (`looks/descriptions.ts`)

- `ToneDescriptionSpan`, `ToneDescriptionsColumnCount`,
  `ToneDescriptionsLayout`, `ToneDescriptionsDensity`,
  `DescriptionsLookOptions { columns?, layout?, density?, bordered?, style? }`
  (all Live)
- `descriptionsLook(options)` returns: `columns`, `layout`, `density`,
  `bordered` (resolved); `columnCount` (responsive count for the window
  width); `effectiveSpan(span)` (clamped span); `rootStyle` (plain column or
  card fill/edge/continuous corners/card shadow/clipped overflow + merged
  style); `headerStyle` (wrapping space-between row; bordered padding
  20/14 + bottom hairline, plain 12pt bottom margin); `titleStyle` (15/600,
  line height 22.5, tracking −0.225, ink); `extraStyle` (row gap 8,
  non-shrinking); `gridStyle` (CSS grid `repeat(N, minmax(0, 1fr))`;
  bordered −1/−1pt margins; plain 24/16pt gaps); `cellStyle(span)` (span,
  vertical 4pt gap or horizontal baseline row gap 16, bordered hairline
  borders + density padding, `minWidth: 0`); `labelStyle` (13/500, line
  height 19.5, muted, non-shrinking, 45% cap when horizontal); `labelWrapStyle`;
  `valueRowStyle` (row gap 6, shrinkable, end-aligned when horizontal);
  `valueTextStyle(mono?)` (14/500, line height 21, tabular, ink, shrinkable,
  mono stack, end-aligned when horizontal); `valueWrapStyle`; `copyStyle`
  (`flexShrink: 0`); `valueFallbackTextStyle(mono?)`.

## Behavior and accessibility

- **Responsive reflow**: `windowSize().width` drives the effective column
  count and spans, so a resize from 900 to 1280 switches 2-column grids to the
  requested 3/4 columns and widens unsigned spans.
- **Copy flow**: ToneCopyButton uses `Clipboard.writeText`; the label flips
  `Copy` → `Copied` (zh `复制` → `已复制`) for 1600ms and then resets; the
  timer is cleaned up on unmount.
- **Empty values**: `null`, `undefined` and `""` show the fallback and hide
  the copy button; `0` displays and copies `"0"`.
- **Theme**: card, edges, hairlines, labels, values and copy buttons all come
  from theme tokens and follow light/dark.
- **Narrow screens**: below 640pt every item is one column; horizontal items
  keep the label at 45% (wrapping) and let the value wrap at the rest.

## Measurements (900pt desktop, linux platform, light; narrow 390×900)

- Main card (860pt wide, 2 columns): x=20, y=116, 860×357; fill `#ffffffff`,
  edge `#e8e8ebff`, corners `[16,16,16,16]`, two-layer card shadow. Header
  858×57 at x=21, y=117; title 108×22 at x=41, y=134; extra 77×28 at x=782,
  y=131 (Refresh logs `extra refresh`). Title 15pt/600, line height 22.5,
  tracking −0.225, `#09090bff`.
- Grid 859×299 at x=20, y=173 (−1pt overlap). Cells: version 430×77 at x=20,
  y=173; region 429×77 at x=450, y=173; domain (full) 859×77 at x=20, y=326;
  empty 430×69 at x=20, y=403. Cell borders `[1,0,0,1]` in `#09090b0e`.
- Version cell: label 389×20 at x=41, y=186; value 47×21 at x=41, y=213; copy
  button 75×28 at x=94, y=210. Label 13pt/500, line height 19.5,
  `#505056ff`; value 14pt/500, line height 21, `#09090bff`, mono stack;
  copy button role button, name `Copy` → `Copied`; clipboard receives
  `v3.4.2`, explicit string copies `runtime-svc`, domain copies
  `handbook.tonenote.app`. Empty value shows `—` (8×21 at x=41, y=439) with
  no copy button. Composed accessible name:
  `Sync metadata Refresh Version v3.4.2 Copy Region cn-east-1 Service Edge
  runtime Copy Checksum 9f2a8c47e1b0 Copy Domain handbook.tonenote.app Copy
  Empty value —`; `accessibilityLabel="Instance metadata"` overrides it.
- Horizontal card 860×145 at y=485; channel cell 429×46 at x=450, y=537;
  notes cell 859×46 at x=20, y=583 with label 172×19 at x=41, y=597 and value
  601×21 at x=258, y=596.
- Densities: compact card 860×114 at y=642 with cells 430×62 at y=693
  (label x=35, y=702); spacious card 860×130 at y=768 with cells 430×78 at
  y=819 (label x=41, y=836). Plain grid 860×139 at y=910 with no background,
  border, shadow or corners; cells 418×45 at y=944 (x=20 and x=462, 24pt
  gap). Unbordered untitled one-column grid 860×105 at y=1061 with no header,
  rows 45/44 high 16pt apart. Bordered one column 860×192 at y=1178 with
  cell 859×69 at y=1230.
- Responsive: at 900pt three/four-column grids fall back to 2 columns
  (cell 430 wide; spans 3/4/full = 859 wide). At 1280pt 3 columns give 286 /
  287 wide cells (span 3 = 859, span 2 = 573 at x=306) and 4 columns give 215
  (span 3 = 644, span 4/full = 859). At 500pt every grid is one column
  (859 wide); spans do not widen past it.
- JSX/copy: JSX title/extra/label/value render as given (rich label 389×15 at
  x=41, y=2599; rich value 77×17 at y=2618); `0` shows and copies `"0"`
  (8×21 at x=471, y=2626; copy 75×28 at x=485, y=2622); `8080` is 31×21;
  explicit `copyable="explicit-copy"` copies that string (copy 75×28 at
  x=524, y=2699); empty copyable hides its copy button; custom fallbacks show
  `N/A` and JSX `None`; Chinese copy label `复制` → `已复制`.
- Dark: card fill `#171719ff`, edge `#262629ff`, stronger card shadow; title
  `#fafafaff`, label `#b4b4baff`, value `#fafafaff`; switching back restores
  `#ffffffff` / `#e8e8ebff` / `#09090bff`.
- Narrow (390pt): card 358×275 at x=16, y=16; header 356×52 at x=17, y=17;
  version cell 357×76 at x=16, y=68 with value 47×21 at x=37, y=108 and copy
  75×28 at x=90, y=104; domain cell 357×76 at y=214; horizontal card 358×208
  at y=303 with channel cell 357×46 at y=355 and notes cell 357×109 at y=401
  (label 142×39 at x=37, y=415; value 158×84 at x=195, y=414); copy copies
  `v3.4.2`.

## Differences from Tone

- **No `<dl>/<dt>/<dd>` semantics**: NSH has no description-list roles, so
  cells render as Views/Text with composed accessible names instead; copy
  buttons keep their button roles.
- **JSX `mono`**: Tone applies the mono font to the whole `<dd>`; NSH applies
  the mono stack to string/number values only (JSX values style themselves).
- **Responsive columns**: Tone uses Tailwind `sm`/`lg` classes on the DOM;
  NSH reads `windowSize().width` (640/1024 breakpoints) and builds the CSS
  grid template. `span: 4` in a 3-column grid clamps to 3 tracks.
- **Copy button**: Tone's `ToneCopyButton` uses `value`/`label`; NSH's uses
  `text`, renders a ghost `sm` button (75×28 with label) and its 1600ms
  copied state.
- **Container and props**: no HTML attribute passthrough (`...rest`, `ref`,
  `data-*`); explicit `accessibilityLabel`, `style` (Live), `class`/`className`,
  `testID` derivation; no `key` prop.
