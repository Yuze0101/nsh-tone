---
title: Table
description: "ToneTable — Tone UI's compound table on NSH base Table parts + looks/table.ts tableLook: bordered paper card or surface, compact/default/spacious density paddings via context, sortable headers with ↑/⇅ glyphs and a rotating arrow box, selectable rows with hover/active states, subtle header/footer bands and row dividers, sticky header under maxHeight, horizontal edge fades and tabular 13pt text."
order: 53
group: core
---

# Table

`ToneTable` is Tone's semantic table primitive: a compound family of
`ToneTable`, `ToneTableHeader`, `ToneTableBody`, `ToneTableFooter`,
`ToneTableRow`, `ToneTableHead`, `ToneTableCell` and `ToneTableCaption`
(also exported under the shorter aliases `Table`, `TableHeader`, `TableBody`,
`TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`, with
`ToneTable` as default) built on NSH's unstyled `nsh/base` `Table*` parts
with the look from `tableLook` in `looks/table.ts`. A bordered table is a
paper card (1px `tone-border`, 16pt continuous corners, `tone-bg-card`,
`shadowCard`) holding a horizontal NSH `Scroll` viewport; rows overflow
horizontally with 24pt gradient edge fades, and `maxHeight` wraps the table
in a vertical `Scroll` so `stickyHeader` pins the header band while the body
scrolls. Header and cell text is 13pt tabular `tone-ink-secondary`
(headers 500, footer 500 `tone-ink`), captions are centred 13pt
`tone-ink-muted`, and density flows to parts through
`context<TableContextValue>`.

- **Root wrapper**: `position: relative`, `width: "100%"`, `minWidth: 0`,
  `overflow: hidden`. `bordered` (default `true`) adds `tone-bg-card`, 1px
  `tone-border`, `borderRadius: radii.lg` **16pt**, `borderCurve:
  "continuous"` and `toneFinishes().elevation.shadowCard`; `bordered={false}`
  uses `tone-bg-surface` with no border. `wrapperStyle` merges last.
- **Scrolling and layout**: the outer NSH `Scroll` is `horizontal` with
  `width: "100%"` (plus `scrollStyle`); its `onScroll` records `offset.x`
  and `onLayout` records the viewport width. With `maxHeight` (number, or a
  numeric string such as `"160px"` parsed with `parseFloat`) an inner
  vertical `Scroll` of that `maxHeight` wraps the base table so the header
  can stick; its width follows `max(tableWidth, viewportWidth)` once the
  table measures, which keeps a narrower table at viewport width while
  letting a wider `style={{ minWidth: … }}` table expand the horizontal
  scroller (NSH percentages cannot resolve against the unbounded horizontal
  content). Without `maxHeight` the base table sits directly in the
  horizontal scroller.
- **Table parts**: `ToneTableHeader` / `ToneTableBody` / `ToneTableFooter`
  render `BaseTableHeader` / `BaseTableBody` / `BaseTableFooter`
  (`rowgroup` roles) and provide their section through context.
  Header: `tone-bg-subtle` band with a 1pt `tone-border` bottom edge; with
  `stickyHeader` **and** `maxHeight` it adds `position: "sticky"`, `top: 0`,
  `zIndex: 2` inside the vertical scroller (without a vertical scroller the
  flag has no effect). Body: transparent, width 100%. Footer: `tone-bg-subtle`
  with a 1pt `tone-border` top edge.
- **Density (`density`)**: `compact` / `default` (default) / `spacious`,
  read reactively from context by every head and cell. Head cell padding
  (horizontal/vertical): compact **12/8**, default **14/10**, spacious
  **16/12**. Body/footer cell padding: compact **12/6**, default
  **14/10**, spacious **16/14**. Measured 340pt two-column tables: compact
  head **31pt**, cell **28pt**, wrapper 61pt; spacious head **39pt**, cell
  **44pt**, wrapper 87pt; default head **36pt**, cell **38pt** (single-line
  row **39pt** including its subtle bottom divider).
- **Columns and cells**: every head/cell is an equal flex column
  (`flexGrow: 1`, `flexBasis: 0`, `minWidth: 0`); a `style` `width`/
  `minWidth`/`flexGrow` overrides an individual column (NSH has no HTML
  auto table layout). `align` (`"start"` default, `"center"`, `"end"`) sets
  `textAlign` on the wrapped text (and `row-reverse` on an end-aligned sort
  button). String or number children are wrapped in `Text` with the part's
  style; JSX children render as given inside the cell. Head text:
  `text.sm` 13pt, weight **500**, `tone-ink-secondary`, tabular numerals,
  single line. Body cell text: 13pt, weight **400**, `tone-ink-secondary`,
  tabular. Footer cell text: 13pt, weight **500**, `tone-ink`. Caption:
  centred 13pt `tone-ink-muted`, `paddingVertical: 10`; place it as the
  first child to sit above the header (as Tone does).
- **Rows**: `ToneTableRow` is a custom NSH `View` with `role="row"`
  (`flexDirection: "row"`, `alignItems: "stretch"`, width 100%,
  `transitionStyle(axis, "background-color")`). Selected rows use
  `tone-bg-selected` and expose `accessibilityState.selected`; body rows
  carry a 1pt `tone-border-subtle` bottom divider (also on the last row;
  Tone's divide-y only sits between rows). Body rows that are not selected
  get `hoverStyle: tone-bg-hover`; a pressable row (`onPress`) is
  `focusable`, adds `activeStyle: tone-bg-active` and fires `onPress` on
  click/tap/Space/Enter. Header and footer rows never hover-highlight.
- **Sortable headers (`sortable`, `sortDirection`, `onSort`)**: a sortable
  `ToneTableHead` renders an NSH `Button` inside the `columnheader` with
  zero padding/border, transparent background, `gap: 4`, row direction
  (row-reverse when end-aligned), `minHeight: 44` on touch (except compact),
  `activeStyle: { opacity: 0.8 }`, `hoverStyle: undefined` and a double-ring
  `focusVisibleStyle`. Typical `focusRing` is the double-ring focus. The
  label runs through the same 13pt/500 head text. A 12×12 arrow box
  (`accessibilityElementsHidden`) holds the glyph: `⇅` (U+21C5) when
  `sortDirection` is `null`, `↑` when `"asc"` or `"desc"`, and the box is
  rotated `180deg` for `"desc"` with a 110ms transform transition (glyph
  colour `tone-ink-secondary` active, `tone-ink-muted` inactive). The
  button's `accessibilityHint` is `"Sorted ascending"`, `"Sorted descending"`
  or `"Not sorted"`; the component does not sort data itself — the parent
  reorders rows in `onSort`. The button id is `${testID}-sort`, arrow id
  `${testID}-arrow`.
- **Horizontal edge fades**: when `tableWidth − viewportWidth > 2`, a 24pt
  absolute overlay (`top: 0`, `bottom: 0`, `pointerEvents: "none"`,
  `backgroundImage: linear-gradient(to right|left, edge 0%, transparent
  100%)`, edge `tone-bg-card` when bordered else `tone-bg-surface`) shows at
  the start (`${testID}-fade-start`, `left: 0`) when `offset.x > 2` and at
  the end (`${testID}-fade-end`, `right: 0`) when `offset.x < overflow − 2`.
  Both overlays are `accessibilityElementsHidden`.
- **Test ids**: `${testID}-wrapper` (card wrapper), `${testID}` (base
  table), `${testID}-scroll` (outer horizontal scroller), `${testID}-vscroll`
  (inner vertical scroller when `maxHeight`), `${testID}-fade-start` /
  `-fade-end`. Sortable head adds `-sort` and `-arrow`.
- **Differences from Tone**: NSH tables cannot do HTML auto table layout, so
  columns are equal flex tracks rather than content-sized columns; rows are a
  custom `View role="row"` with `onPress`/`selected` rather than an HTML
  `<tr>`+class merge (so selection and row presses are first-class props);
  sort glyphs are text `↑`/`⇅` instead of Tone's `ArrowUp`/`ArrowUpDown`
  Lucide canvas icons (the bundled subset lacks both, and `↕` is rejected by
  the emoji-icon audit, so `⇅` is used); there is no `aria-sort`, `scope` or
  DOM `data-state` (NSH exposes roles, selected state and the sort button
  hint); `stickyHeader` needs `maxHeight` to create the vertical scroller it
  pins in; horizontal scrolling, vertical scrolling and fades are two nested
  NSH `Scroll`s plus overlay gradients instead of one CSS `overflow: auto`
  box with `mask-image`; body rows draw the subtle bottom divider on every
  row (including the last); string children are wrapped in `Text` (base
  parts do not render raw strings); HTML `className` attributes map to
  `class`, `wrapperClass`/`wrapperClassName` and
  `scrollClass`/`scrollContainerClassName`; `maxHeight` accepts a number or
  numeric px string (no percentages or `calc`); the look uses
  `tone-bg-surface` for `bordered={false}`; extra props: `accessibilityLabel`,
  `testID`, `style`, `wrapperStyle`, `scrollStyle`.

## Usage

```tsx
import { signal, Text } from "nsh";
import {
  ToneBadge,
  ToneTable, ToneTableBody, ToneTableCell, ToneTableCaption,
  ToneTableFooter, ToneTableHead, ToneTableHeader, ToneTableRow,
} from "nsh-tone";

const sortDir = signal<"asc" | "desc" | null>(null);
const selected = signal("search");

<ToneTable testID="latency" accessibilityLabel="Endpoint latency" density="default" maxHeight={240} stickyHeader>
  <ToneTableCaption>Endpoint latency · 接口延迟</ToneTableCaption>
  <ToneTableHeader>
    <ToneTableRow>
      <ToneTableHead testID="latency-endpoint" sortable sortDirection={sortDir()} onSort={() => sortDir.set(sortDir() === null ? "asc" : sortDir() === "asc" ? "desc" : null)}>
        Endpoint
      </ToneTableHead>
      <ToneTableHead>Method</ToneTableHead>
      <ToneTableHead>Status</ToneTableHead>
      <ToneTableHead align="end">P95</ToneTableHead>
    </ToneTableRow>
  </ToneTableHeader>
  <ToneTableBody>
    <ToneTableRow testID="row-search" selected={selected() === "search"} onPress={() => selected.set("search")}>
      <ToneTableCell><Text>{"/v1/search"}</Text></ToneTableCell>
      <ToneTableCell>{"POST"}</ToneTableCell>
      <ToneTableCell><ToneBadge tone="success" size="sm" label="200" /></ToneTableCell>
      <ToneTableCell align="end">{"84 ms"}</ToneTableCell>
    </ToneTableRow>
  </ToneTableBody>
  <ToneTableFooter>
    <ToneTableRow>
      <ToneTableCell>{"1 endpoint"}</ToneTableCell>
      <ToneTableCell />
      <ToneTableCell>{"1 OK"}</ToneTableCell>
      <ToneTableCell align="end">{"84 ms avg"}</ToneTableCell>
    </ToneTableRow>
  </ToneTableFooter>
</ToneTable>;
```

## Props

### ToneTable

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `JSX.Element` | — | `ToneTableHeader`, `ToneTableBody`, `ToneTableFooter`, `ToneTableCaption` (conventionally caption first). |
| `bordered` | `Live<boolean>` | `true` | Paper card (`tone-bg-card`, 1px `tone-border`, 16pt corners, `shadowCard`); `false` uses `tone-bg-surface`. |
| `density` | `Live<"compact" \| "default" \| "spacious">` | `"default"` | Cell padding density provided to all parts through context. |
| `stickyHeader` | `Live<boolean>` | `false` | Pin the header inside the vertical scroller; only active together with `maxHeight`. |
| `maxHeight` | `number \| string` | — | Inner vertical `Scroll` maximum height; numeric strings are parsed with `parseFloat`. |
| `accessibilityLabel` | `string \| null` | — | Accessible table name (`role="table"`). |
| `style` | `Live<ViewStyle>` | — | Extra style on the base table (`width: "100%"` base). |
| `wrapperStyle` | `Live<ViewStyle>` | — | Extra style on the card wrapper (merges last). |
| `scrollStyle` | `Live<ViewStyle>` | — | Extra style on the outer horizontal scroller. |
| `wrapperClass` / `wrapperClassName` | `string` | — | Class on the card wrapper (aliases). |
| `scrollClass` / `scrollContainerClassName` | `string` | — | Class on the outer horizontal scroller (aliases). |
| `class` | `string` | — | Class on the base table. |
| `testID` | `string` | — | Root id; derived ids described above. |

### Part components

| Component | Props | Description |
| --- | --- | --- |
| `ToneTableHeader` / `ToneTableBody` / `ToneTableFooter` | `children`, `testID`, `class`, `style` | Section groups (`rowgroup`) with subtle header/footer bands and context-provided section. |
| `ToneTableRow` | `children`, `selected`, `onPress`, `accessibilityLabel`, `testID`, `class`, `style` | Custom `View role="row"`; `selected` paints `tone-bg-selected` and exposes selected state; `onPress` adds focus, press and `tone-bg-active`. |
| `ToneTableHead` | `children`, `sortable`, `sortDirection`, `onSort`, `align`, `accessibilityLabel`, `testID`, `class`, `style` | Column header cell; `align`: `"start"` (default) / `"center"` / `"end"`; `sortable` wraps the content in a `Button` with the `↑`/`⇅` arrow and calls `onSort`. |
| `ToneTableCell` | `children`, `align`, `testID`, `class`, `style` | Data/footer cell; string/number children get the 13pt tabular cell style (footer 500 `tone-ink`, body 400 `tone-ink-secondary`). |
| `ToneTableCaption` | `children`, `testID`, `class`, `style` | Caption view; string/number children get centred 13pt `tone-ink-muted` padding 10. |

Exports: `ToneTable` (also default), `ToneTableProps`, `ToneTablePartProps`,
`ToneTableRowProps`, `ToneTableHeadProps`, `ToneTableCellProps`,
`ToneTableCaptionProps`, `ToneTableDensity`, `ToneTableSortDirection`, and
aliases `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`,
`TableHead`, `TableCell`, `TableCaption`. Look:
`tableLook({ bordered?, density?, stickyHeader?, style?, wrapperStyle?, scrollStyle? })`
in `looks/table.ts` returns `wrapperStyle`, `scrollStyle(maxHeight?)`,
`tableStyle`, `headerStyle`, `bodyStyle`, `footerStyle`,
`rowStyle(section, selected)`, `rowHoverStyle(section, selected)`,
`rowActiveStyle`, `headCellStyle(align)`, `cellStyle(section, align)`,
`headTextStyle(align)`, `cellTextStyle(section, align)`,
`sortButtonStyle(align, density)`, `sortButtonHoverStyle`,
`sortButtonActiveStyle`, `sortButtonFocusVisibleStyle`,
`sortGlyphStyle(active)`, `sortGlyphBoxStyle(desc)`, `captionStyle`,
`fadeStyle(side)`; `TableLookOptions`, `ToneTableSection` and
`ToneTableDensity` are exported from `nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Card wrapper | `tone-bg-card` `#ffffffff`, border `tone-border` `#e8e8ebff` | `#171719ff`, border `#262629ff` |
| Header / footer band | `tone-bg-subtle` `#fafafaff` | `#121213ff` |
| Body row divider | `tone-border-subtle` `#09090b0e` | `#ffffff0f` (token; dark alpha) |
| Selected row | `tone-bg-selected` `#09090b0f` | `#ffffff1a` |
| Head / cell text | `tone-ink-secondary` `#323236ff` | `#d4d4d8ff` |
| Footer text | `tone-ink` `#09090bff` | `#fafafaff` |
| Caption | `tone-ink-muted` `#505056ff` | `#b4b4baff` |

Measured (900×1100 desktop Linux, 720pt table): wrapper `(20, 51)`
**720×241** with corners `[16,16,16,16]`, border widths `[1,1,1,1]`
`#e8e8ebff`, background `#ffffffff`; inner table `(21, 52)` 718×239;
caption 718×**35**; header group 718×**37** (row 36, head cell 180×**36**,
background `#fafafaff`, bottom border `[0,0,1,0]` `#e8e8ebff`); sort button
`h-endpoint-sort` 74×**16** and arrow box **12×12** on Linux desktop; a
wrapped endpoint row is **52pt** tall while single-line rows are **39pt**
(cell 38 + 1pt bottom divider `#09090b0e`); selected row background
`#09090b0f`; footer group 718×**37**, background `#fafafaff`, top border
`[1,0,0,0]` `#e8e8ebff`; head text 13pt/500 `#323236ff`, body cell 13pt/400
`#323236ff`, footer 13pt/500 `#09090bff`, caption 13pt/400 `#505056ff`.
Compact table (bordered false, 340 wide): wrapper 340×61, head 170×**31**,
cell 170×**28**; spacious table (340 wide): wrapper 340×87 with 1px border,
head 169×**39**, cell 169×**44**. Sticky scroll table (340 wide,
`maxHeight={120}`): wrapper 340×122, outer scroll and inner vscroll
338×**120**; the sticky header stays at y=**408** after a 90pt wheel while
row 0 moves y 445→**355** (clipped). Wide table (340 wrapper, table
`minWidth: 720`): table **720×73** clipped in the 338×73 viewport; at rest
`fade-end` shows and `fade-start` is absent; after a 220pt horizontal wheel
`wide-cell-a` shifts left and `fade-start` appears. After a dark toggle the
wrapper is `#171719ff` with border `#262629ff`, header/footer
`#121213ff`, selected row `#ffffff1a`, body and head text `#d4d4d8ff`;
light restores on toggling back.

## Accessibility & keyboard

- `ToneTable` renders base `Table` as `role="table"` with the accessible
  name from `accessibilityLabel` (measured `table`, label `Endpoint
  latency`); header/body/footer are `rowgroup`; rows are `row`; head cells
  are `columnheader`; data and footer cells are `cell`. Measured header row
  child roles: `["columnheader","columnheader","columnheader","columnheader"]`;
  the sortable head contains a `button` named `Endpoint` (arrow hidden) and
  its hint reflects asc/desc/unsorted; a row accessible name concatenates
  its cells (`"/v1/search POST 200 84 ms"`) with `selected: true` for the
  selected row and `false` otherwise.
- Keyboard: sortable headers use the NSH `Button` (Tab stop, Enter/Space
  press) with the double-ring focus-visible ring; rows with `onPress` are
  focusable press targets (click/tap/Space/Enter fires `onPress`); plain
  rows without `onPress` are not Tab stops. There is no built-in grid arrow
  navigation, row selection keyboard model or `aria-sort`/`scope` (NSH's
  role set exposes roles, selected state and hints).
- Pointer/touch: sortable button minimum height 44pt on touch unless
  compact; row presses select/log; horizontal and vertical wheels are
  handled by the nested NSH scroll views; edge fades ignore pointer events
  and are hidden from assistive tech.
- Caption is visible text, not the table's accessible name (pass
  `accessibilityLabel` for a name, matching NSH base `Table` whose caption
  is content, not a label).

## Audit & verification

- Component tests: `tests/components/table.test.tsx` **4/4** (fixture
  `tests/components/entries/table.tsx`, light/dark 900×1100 desktop Linux):
  1. Semantic card: table role/label, rowgroups/rows/columnheaders,
     wrapper 720 wide with 16pt corners, 1px `#e8e8ebff` border,
     `#ffffffff` background; selected row `#09090b0f` and unselected
     transparent; head 13pt/500 `#323236ff`, cell 13pt/400 `#323236ff`,
     footer 13pt/500 `#09090bff`, caption 13pt/400 `#505056ff`; footer
     `#fafafaff` with top-only border; badge cell content; pressing a row
     selects it, clears the prior selection and logs `pick:docs`.
  2. Sorting and density: `⇅` → press cycles asc (`↑`, rows docs/embed/
     search) → desc (`↑`, rows search/embed/docs) → none; log/status
     updates; compact head 31 < default 36 < spacious 39 and cell 28 < 38
     < 44; compact borderless `#ffffffff`, spacious bordered.
  3. Scrolling: vertical wheel on a row scrolls the `maxHeight: 120`
     viewport while the sticky header stays at y=408; wide table shows
     `fade-end` at rest, hides it and shows `fade-start` after scrolling
     left.
  4. Dark toggle: card `#171719ff`/`#262629ff`, head/footer `#121213ff`,
     selected `#ffffff1a`, text `#d4d4d8ff`, and restoration on toggle back.
- Gallery: `gallery/src/demos/table.tsx` lives in the new **Table card**
  after the Meter card: an API latency table with sortable Endpoint header,
  selectable rows, status badges, end-aligned P95 values, summary footer,
  caption and Compact/Default/Spacious density buttons; status line
  `demo-table-status`. `gallery/App.test.tsx` **3/3** passes (touch: sort →
  `sort asc · search · default` with `↑`; select `/v1/models` →
  `sort asc · models · default` with selected state; Compact →
  `sort asc · models · compact` with a row shorter than 38pt). The new card
  changes flex-wrap packing, so gallery headless height 7160→**8020** and
  web screenshot 1100×6840→**1100×7530** (footer checked visible).
- Screenshots: `docs/screenshots/table/{light,dark}.png` (760×500): the
  full table card with caption, header with `⇅`, selected row, badges,
  footer and density controls; both schemes reviewed by eye, and
  `docs/screenshots/gallery/{light,dark}.png` recaptured with the footer
  checked.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **210 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot.
  Full harness `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
