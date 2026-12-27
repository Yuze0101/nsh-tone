---
title: Data Table
description: "ToneDataTable — Tone UI's full data table on NSH nsh/base DataTable + looks/data-table.ts dataTableLook: paper-card surface, toolbar search and multiple facet comboboxes, sortable 13pt/500 headers, 14pt tabular cells, checkbox multi-select with select-page and bulk-action bar, column visibility popover, local/manual sorting-filtering-pagination, loading skeletons, error/empty states, responsive card layout and density-driven 32/40/48pt rows."
order: 54
group: core
---

# Data Table

`ToneDataTable` is Tone's data table: a feature-complete table around NSH's
virtualized `nsh/base` `DataTable`. The desktop view uses the NSH grid
(`role="grid"`) with Tone's paper card, subtle header band, 13pt/500
`tone-ink-secondary` titles, 14pt tabular `tone-ink-secondary` cells, subtle
row dividers, hover and selected-row fills, sortable header buttons and edge
fades; Tone supplies the toolbar (search, multiple facet comboboxes, reset
filters), optional column-visibility popover, checkbox multi-selection with
a select-page checkbox and inline bulk-action bar, loading skeletons,
error + retry, empty state, pagination, a narrow-container card layout and
Tone's local/manual sorting, filtering and pagination model. Visuals come
from `dataTableLook` in `looks/data-table.ts` and the theme-token Tailwind
classes in `look.tableClasses`; mutable state lives in NSH signals and every
prop can be controlled or uncontrolled.

- **Root and toolbar**: the root is `width: "100%"`, `minWidth: 0`, column
  gap **12** with a wrapping toolbar row (`space-between`, gap **8**). The
  main toolbar group wraps search and facets (`gap: 8`, `flexGrow: 1`); the
  actions group wraps column visibility and the selection bar. Search width
  is **200pt** on desktop / full width in cards; each facet combobox is
  **176pt** on desktop / full width in cards. The search input is
  `ToneInput size="sm"` with the `search` icon, `clearable`, placeholder
  `searchPlaceholder` (default `"Filter..."`, or `"筛选..."` when `locale`
  starts with `zh`), testID `${testID}-search` (clear
  `${testID}-search-clear`). Facets are `ToneCombobox multiple size="sm"`
  with the facet's `label`, `value` from `facetValues`, and option lists
  from `facet.options`; testID `${testID}-facet-${facet.id}`. A ghost Reset
  button (`trailingIcon: "x"`, label `"Reset"` / `"重置"`) appears while
  `hasFilters` (non-empty query or any active facet).
- **Card surface**: the desktop table and the error/empty/skeleton blocks
  sit in a raised paper card: `tone-bg-card`, 1px `tone-border`, 16pt
  `borderRadius` with `borderCurve: "continuous"`, `shadowCard`, relative
  positioning and `overflow: hidden` (`wrapperStyle` merges last). Measured
  light: `#ffffffff` fill, `#e8e8ebff` border, radii
  `[16,16,16,16]`, two shadow layers; dark: `#171719ff` fill, `#262629ff`
  border. Horizontal edge fades use the same 24pt gradient overlays as
  `ToneTable` (`${testID}-fade-start` / `-fade-end`), driven by the NSH
  DataTable's `onScroll` `{ offset.x, contentSize.width, size.width }`.
- **NSH DataTable styling (`tableClasses`)**: header `tone-bg-subtle` with a
  1pt `tone-border` bottom edge; header cells 12pt horizontal padding
  (`px-3`) and `gap: 4` between label and sort control; titles render
  through `renderHeaderCell` as 13pt/500 `tone-ink-secondary` tabular,
  single line (`${testID}-header-${col.id}`). Body rows carry a 1pt
  `tone-border-subtle` bottom divider; hover is `tone-bg-hover`; selected
  rows add `bg-tone-bg-selected` through `rowClasses`. Cells have 12pt
  horizontal padding; custom `renderCell` wraps each value in a full-width
  row aligned start/end by the column, with 14pt/400 tabular
  `tone-ink-secondary` text (`${testID}-cell-${rowId}-${col.id}` for
  string/number cells). NSH's sort control is a 20×20 button
  (`testID` `sort:<column key>`) whose chevrons use
  `text-tone-ink-muted opacity-50` and become `text-tone-ink-secondary`
  opaque when selected. Column dragging/resizing and NSH row/column/cell
  selection are disabled (`resizableColumns: false`,
  `movableColumns: false`, `rowSelectable: false`, `columnSelectable:
  false`, `cellSelectable: false`, `selection: null`) so the table keeps
  Tone's checkbox selection model.
- **Density (`density`)**: NSH's DataTable has fixed row heights, so Tone's
  padding scale maps to fixed header/row heights exposed as
  `DATA_TABLE_HEADER_HEIGHTS` and `DATA_TABLE_ROW_HEIGHTS`: compact
  **32/32**, default **36/40**, spacious **44/48** (row padding
  `DATA_TABLE_ROW_PAD`: 6 / 10 / 14). The `DataTable` box height is
  `headerHeight + rowsOnPage × rowHeight`, so the table grows with the page
  and scrolls horizontally only when its columns overflow. Measured on a
  2-row table: compact **96**, default **116**, spacious **140**;
  height changes reactively when `density` changes.
- **Columns**: `ToneDataTableColumn<T>` has `id`, `header`, optional
  `align: "left" | "right"` (default left), `sortable`, `hideBelowMd`,
  `sortValue(row)` and `cell(row)` returning JSX/string/number. NSH columns
  use `autoFit: true` (one fit per key, `grow: 1`, base width 120,
  `fitPadding: 24` plus 24 for sortable columns) so columns fitted to their
  widest title/text and share the free width; action/empty-header columns
  (`!header.trim()` or id `actions`/`action`) are 88pt, no-grow and not
  auto-fitted. A select column of **44pt** (`key: "__tone_select"`,
  `selectable: false`) leads when `selectable` is true. `hideBelowMd`
  hides the column on the desktop table when the window width is below
  **768pt** (measured at 700pt hidden, at 900pt visible); cards ignore
  `hideBelowMd`. NSH column `key` should match a row field for native
  auto-fit text, `copy` and `dump`; custom `cell` JSX renders through
  `renderCell` regardless.
- **Sorting**: NSH reports the next sort from its sort button
  (`onSortChange({ sort: { key, direction: "ascending" | "descending" } |
  null })`); Tone maps it to `{ id: columnId, dir: "asc" | "desc" } | null`
  and calls `onSortChange`. Controlled when `sort !== undefined`, otherwise
  an internal signal. Locally (not `manual`), rows are sorted by the
  column's `sortValue` (numeric compare for numbers, lexicographic for
  strings; descending reverses the ascending order); a column is sortable
  only when `sortable` **and** (`manual` or `sortValue` is given). The
  component never mutates `data`; `sort` drives the NSH header indicator.
- **Selection**: `selectable` adds the leading checkbox column and a
  select-page checkbox in the header (`${testID}-select-all`), each row
  checkbox `${testID}-check-${rowId}` labelled `"Select <rowId>"` /
  `"选择 <rowId>"` with `focusable={false}`. `selectedIds` is controlled
  when provided; otherwise internal. Non-manual selection is filtered to
  ids present in `data`; `onSelectionChange(ids)` fires on every change.
  The header checkbox is `true` when all rows on the page are selected,
  `"indeterminate"` when some are, and toggling it adds/removes the current
  page's ids. When `validSelectedIds.length > 0` an inline selection bar
  appears in the toolbar (`${testID}-selection-bar`): a count
  `${n} selected` / `${n} 项已选` (`${testID}-selection-count`), optional
  `bulkActions(selectedIds, clear)` content, and a ghost icon-only clear
  button (`${testID}-clear-selection`). Selected rows use
  `bg-tone-bg-selected` (light `#09090b0f`, dark `#ffffff1a`). Pressing a
  row calls `onRowClick(row)` through NSH `onRowPress`; pressing a
  checkbox, a button or another interactive cell control does not fire it
  (measured: checkbox → `selected:search`, row cell → `row:models`,
  in-cell button → `open:chat` only).
- **Search, facets and reset**: with `!manual`, the query filters rows by
  case-insensitive substring across `searchKeys` (`String(row[key] ??
  "").toLowerCase().includes(q)`); facets keep rows whose
  `facet.getValue(row)` is in the active option list for each facet. Both
  reset the page to 1. `hasFilters` drives the Reset button and the default
  empty-state action. Search is controlled when `searchValue !== undefined`
  (`onSearchChange`); facet values are controlled when `facetValues !==
  undefined` (`onFacetValuesChange`). `resetAllFilters` clears the query,
  clears every facet and returns to page 1. Option counts from Tone's
  facet combobox are not shown because `ToneCombobox` has no count slot.
- **Pagination**: local mode slices the filtered+sorted rows by page and
  `pageSize` (default 10; `safePageSize = max(1, activePageSize)`);
  `manual` mode renders `data` as given and uses `totalCount ?? data.length`
  for totals. `page` is controlled when `page !== undefined`; page size is
  controlled when `onPageSizeChange` is given (otherwise internal, synced
  from `pageSize` changes through an effect). Page changes clamp to
  `1..max(1, ceil(totalItems / pageSize))`; page-size changes reset to
  page 1. The picker options are the sorted unique union of
  `[initialPageSize, safePageSize, 5, 10, 20, 50]`. `showPagination`
  mirrors Tone: manual shows when `totalItems > pageSize || pageCount > 1 ||
  currentPage > 1 || onPageSizeChange`; local shows when
  `totalItems > min(initialPageSize, safePageSize) || pageCount > 1`.
  Rendering uses `TonePagination` (`${testID}-pagination`), so labels are
  its English defaults.
- **Column visibility**: with `enableColumnVisibility` and at least one
  titled column, a secondary `ToneButton` (`icon: "sliders-horizontal"`,
  label `Columns` / `列`, adding `shown/total` while any are hidden,
  testID `${testID}-columns`) opens a `TonePopover` (width **208pt**,
  placement bottom/end, testID `${testID}-columns-popover`). It lists one
  `ToneCheckbox` per titled column (`${testID}-col-${id}`), disables the
  last visible column, hides/show columns through `hiddenColIds`, and
  offers a link Reset (`${testID}-col-reset`) when any are hidden; if every
  column were hidden the first column still renders.
- **Loading, error and empty**: `loading` (unless `error`) renders skeleton
  header titles (13pt/500 `tone-ink-secondary`, `${testID}-skeleton-head-${id}`)
  and up to `min(pageSize, 5)` skeleton rows (default height 40 with the
  density; `${testID}-skeleton-row-${i}`) inside the card, or skeleton cards
  (`${testID}-skeleton-card-${i}`) in cards mode. `error` (truthy) wins and
  shows an `role="alert"` block (`${testID}-error`) with a 20pt danger
  alert icon, 14pt/500 `tone-danger-ink` message (custom string, else
  `"Failed to load data. Please retry."` / zh `"数据加载失败，请稍后重试"`)
  and a secondary Retry button (`${testID}-retry`, `refresh-cw`) when
  `onRetry` is given. Empty rows render `${testID}-empty` with title
  (`emptyTitle` or `"No results"` / `"暂无匹配记录"`), `emptyDescription`
  and `emptyAction` (default: secondary `"Reset filters"` / `"重置筛选"`
  when filters are active).
- **Responsive cards (`mobileView`, `forceMobileView`)**: cards render when
  `mobileView === "cards"` (default) and either `forceMobileView`, a
  non-desktop platform, or the measured container width is below **540pt**
  (`width > 0 && width < 540`). `mobileView="scroll"` always renders the
  NSH table. The card list (`${testID}-cards`) has a select-page row
  (`${testID}-select-page`, total `${testID}-total-cards` as
  `N items`/`N 项`) when selectable; each card (testID
  `${testID}-card-${rowId}`, 14pt padding, 16pt corners, raised card,
  selected border `tone-primary` + `tone-bg-selected`) shows the first
  visible column as a 15pt/500 title, empty-header/`actions` columns as
  trailing actions, and the remaining titled columns as a bordered key/value
  list (13pt `tone-ink-muted` labels, 13pt/500 `tone-ink` values). With
  `onRowClick` a card is a focusable `role="button"` with hover, press
  scale and focus-visible ring; card actions and checkboxes do not bubble
  to it.
- **Accessibility & keyboard**: desktop `DataTable` exposes `role="grid"`
  named by `accessibilityLabel`, rows/cells and checkbox cells (measured
  label `Endpoints`, first row name `"/v1/search POST 200 84 ms us Open"`).
  Sort buttons are NSH `role="button"` (`focusable(false)`); NSH keyboard
  sorting needs a selected column and Enter activates a selected row, so
  because native selection is disabled (Tone keeps checkbox selection),
  pointer/touch drives sorting and row clicks while cards are Tab stops.
  Checkboxes are labelled `Select <rowId>` / `Select all` / `Select page`
  (zh variants), the column trigger carries `Toggle columns` /
  `列显示设置`, the error block is `role="alert"`, and edge fades are
  `accessibilityElementsHidden`.
- **Differences from Tone**: the desktop table is NSH's virtualized
  `DataTable` grammar (`role="grid"`, fixed row/header heights, auto-fit
  columns, no column resize/move) instead of a TanStack HTML `<table>`; row
  selection is checkbox-driven and rows are not `tabIndex=0` on desktop
  (Tone adds `tabIndex` and Enter/Space row activation); sortable columns
  without `sortValue` are simply plain titles (Tone renders a disabled sort
  button); facet option counts are omitted; the bulk bar is inline in the
  toolbar because `ToneFloatingBar` is a separate pending atom; empty/error
  blocks are built inline (`EmptyState` is a P3 pattern); loading shows a
  static skeleton header rather than a live sortable `<thead>`; pagination
  labels stay English; search updates on each change without a separate IME
  draft guard; hover uses NSH's `rowHover` part (selected rows can still
  show the hover layer); `getRowId` is optional with a `row.id` fallback;
  `className` maps to `class`; extra props are `class`, `style`,
  `wrapperStyle`, `testID`, `accessibilityLabel` and `locale`.

## Usage

```tsx
import { signal } from "nsh";
import { ToneBadge, ToneButton, ToneDataTable, type ToneDataTableColumn, type ToneDataTableSort } from "nsh-tone";

type Member = { id: string; name: string; team: string; status: string; commits: number };

const rows: Member[] = [
  { id: "ada", name: "Ada Lovelace", team: "Core", status: "Active", commits: 284 },
  { id: "ben", name: "Ben Carter", team: "Design", status: "Away", commits: 142 },
];

const columns: ToneDataTableColumn<Member>[] = [
  { id: "name", header: "Name", sortable: true, sortValue: (row) => row.name, cell: (row) => row.name },
  { id: "team", header: "Team", cell: (row) => row.team },
  {
    id: "status",
    header: "Status",
    cell: (row) => <ToneBadge tone={row.status === "Active" ? "success" : "warning"} size="sm" label={row.status} />,
  },
  { id: "commits", header: "Commits", align: "right", sortable: true, sortValue: (row) => row.commits, cell: (row) => String(row.commits) },
];

const selected = signal<string[]>(["ada"]);
const sort = signal<ToneDataTableSort | null>(null);
const page = signal(1);

<ToneDataTable
  testID="team"
  accessibilityLabel="Team members"
  data={rows}
  columns={columns}
  getRowId={(row) => row.id}
  searchKeys={["name", "team"]}
  searchPlaceholder="Search people"
  facets={[{ id: "team", label: "Team", getValue: (row) => row.team, options: [
    { value: "Core", label: "Core" },
    { value: "Design", label: "Design" },
  ] }]}
  selectable
  pageSize={4}
  enableColumnVisibility
  sort={sort()}
  onSortChange={sort.set}
  selectedIds={selected()}
  onSelectionChange={selected.set}
  page={page()}
  onPageChange={page.set}
  onRowClick={(row) => console.log("open", row.id)}
  bulkActions={(ids, clear) => (
    <ToneButton variant="secondary" size="xs" label={`Export ${ids.length}`} onPress={clear} />
  )}
/>;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `ReadonlyArray<T>` | — | Rows for the table / current manual page. |
| `columns` | `ReadonlyArray<ToneDataTableColumn<T>>` | — | Column definitions (`id`, `header`, `align`, `sortable`, `hideBelowMd`, `sortValue`, `cell`). |
| `getRowId` | `(row: T) => string` | `row.id` | Stable row id for selection and React keys. |
| `searchKeys` | `ReadonlyArray<keyof T>` | — | Fields matched by the search query; also enables the search box. |
| `searchPlaceholder` | `string` | `"Filter..."` / `"筛选..."` | Search input placeholder and accessible label. |
| `facets` | `ReadonlyArray<ToneDataTableFacet<T>>` | — | Facet filters (`id`, `label`, `getValue`, `options`); render multiple comboboxes. |
| `selectable` | `boolean` | `false` | Enable checkbox column, select-page and selection bar. |
| `density` | `Live<"compact" \| "default" \| "spacious">` | `"default"` | Header/row heights 32/32, 36/40, 44/48. |
| `pageSize` | `number` | `10` | Local page size or initial/current size in manual mode. |
| `onRowClick` | `(row: T) => void` | — | Row press/click (and card press); interactive cell controls do not bubble. |
| `bulkActions` | `(selectedIds: string[], clear: () => void) => JSX.Element` | — | Content in the selection bar while rows are selected. |
| `emptyTitle` / `emptyDescription` / `emptyAction` | `string` / `string` / `JSX.Element` | localized defaults | Empty-state content. |
| `error` | `boolean \| string \| null` | — | Truthy shows the alert block; strings override the localized message. |
| `onRetry` | `() => void` | — | Adds the Retry button to the error block. |
| `locale` | `string` | `"en"` | Default copy (`zh*` → Chinese) and default error text. |
| `mobileView` | `"cards" \| "scroll"` | `"cards"` | Narrow-container presentation. |
| `forceMobileView` | `boolean` | `false` | Always use cards when `mobileView="cards"`. |
| `manual` | `boolean` | `false` | Bypass local sort/filter/pagination; `data` is one page as given. |
| `totalCount` | `number` | — | Total rows in manual mode (pagination count). |
| `page` / `onPageChange` | `number` / `(page: number) => void` | internal | Controlled page (1-based). |
| `onPageSizeChange` | `(size: number) => void` | — | When given, page size is controlled by `pageSize` and reported here. |
| `sort` / `onSortChange` | `ToneDataTableSort \| null` / `(next: ToneDataTableSort \| null) => void` | internal | Controlled sort (`{ id, dir: "asc" \| "desc" }`); cycles asc → desc → null from the header. |
| `searchValue` / `onSearchChange` | `string` / `(q: string) => void` | internal | Controlled search query. |
| `facetValues` / `onFacetValuesChange` | `Record<string, string[]>` / `(next) => void` | internal | Controlled facet selections. |
| `selectedIds` / `onSelectionChange` | `string[]` / `(ids: string[]) => void` | internal | Controlled checkbox selection. |
| `loading` | `boolean` | `false` | Show skeleton header/rows or cards. |
| `enableColumnVisibility` | `boolean` | `false` | Show the Columns popover. |
| `className` / `class` | `string` | — | Class on the root view (aliases). |
| `style` / `wrapperStyle` | `Live<ViewStyle>` | — | Extra styles on the root / card surface. |
| `accessibilityLabel` | `string \| null` | — | Accessible name of the NSH grid. |
| `testID` | `string` | — | Root id; derived ids are `${testID}-toolbar`, `-search`, `-facet-${id}`, `-reset-filters`, `-columns`, `-columns-popover`, `-col-${id}`, `-selection-bar`, `-selection-count`, `-clear-selection`, `-surface`, `-table`, `-check-${rowId}`, `-select-all`, `-header-${id}`, `-cell-${rowId}-${id}`, `-fade-start/-end`, `-error`, `-retry`, `-empty`, `-empty-reset`, `-skeleton*`, `-cards`, `-card-${rowId}`, `-select-page`, `-total-cards`, `-pagination`. |

Exports: `ToneDataTable` (named and default), `ToneDataTableProps`,
`ToneDataTableColumn`, `ToneDataTableFacet`, `ToneDataTableSort`,
`ToneDataTableDensity`. Look: `dataTableLook({ density?, style?,
wrapperStyle? })` in `looks/data-table.ts` returns `rootStyle`,
`surfaceStyle`, toolbar/toolbar-main/toolbar-actions styles, `searchWidthStyle`,
`facetWidthStyle`, `selectionBarStyle`, `selectionTextStyle`, `cardsStyle`,
`cardsHeadStyle`, `cardsTotalStyle`, `cardStyle`, `cardHoverStyle`,
`cardActiveStyle`, `cardFocusVisibleStyle`, `cardHeaderStyle`,
`cardTitleWrapStyle`, `cardTitleTextStyle`, `cardActionsStyle`,
`cardDetailsStyle`, `cardDetailRowStyle`, `cardDetailLabelStyle`,
`cardDetailValueStyle`, `cardCheckboxWrapStyle`, `errorWrapStyle`,
`errorTextStyle`, `emptyWrapStyle`, `emptyTitleStyle`,
`emptyDescriptionStyle`, `emptyActionStyle`, `skeletonWrapStyle`,
`skeletonHeaderStyle`, `skeletonHeaderTextStyle`, `skeletonRowStyle`,
`skeletonCellStyle`, `cellTextStyle`, `headTextStyle`, `headLabelStyle`,
`cellWrapStyle`, `checkboxCellStyle`, `tableClasses`, `fadeStyle`; constants
`DATA_TABLE_ROW_HEIGHTS`, `DATA_TABLE_HEADER_HEIGHTS`,
`DATA_TABLE_ROW_PAD`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Card surface | `tone-bg-card` `#ffffffff`, border `tone-border` `#e8e8ebff` | `#171719ff`, border `#262629ff` |
| Header band | `tone-bg-subtle` `#fafafaff`, rule `tone-border` | `#121213ff` |
| Body row divider | `tone-border-subtle` `#09090b0e` | dark token |
| Row hover | `tone-bg-hover` token | dark token |
| Selected row | `tone-bg-selected` `#09090b0f` | `#ffffff1a` |
| Title text | `tone-ink-secondary` `#323236ff`, 13pt/500 tabular | `#d4d4d8ff` |
| Cell text | `tone-ink-secondary` `#323236ff`, 14pt/400 tabular | `#d4d4d8ff` |
| Error text | `tone-danger-ink` `#bf2328ff` | `#ff9592ff` |
| Card title (cards) | `tone-ink` `#09090bff`, 15pt/500 | `#fafafaff` |
| Card detail label / value | `tone-ink-muted` 13pt / `tone-ink` 13pt/500 | dark tokens |

Measured (900×3200 desktop Linux, 720pt main table): root 720 wide; card
surface `(20, 57)`-family with radii `[16,16,16,16]`, 1px `#e8e8ebff`,
`#ffffffff`, two shadow layers; NSH grid at x **21**, width **718**, height
**236** = header **36** + 5 rows × **40**; select column **44**; first data
text at x **77** (`20 + 1 + 44 + 12`); sort buttons `sort:name` and
`sort:p95` are **20×20**; header text 13pt/500 `#323236ff`, cell text
14pt/400 `#323236ff`; right-aligned P95 sits at x **496**. A 2-row density
table is **96** (compact 32+2×32), **116** (default 36+2×40) and **140**
(spacious 44+2×48) tall. Loading `pageSize=2` renders a skeleton header and
2 rows of **40pt** (root 130 with toolbar gap 12 + card border 2). The
column popover is **208pt** wide with four checkboxes. Cards at 360pt are
**360** wide per card; the first card is **162pt** tall with 14pt padding,
title and action row, and four key/value detail rows. After a dark toggle
the surface is `#171719ff` with `#262629ff` border, and header/cell text
`#d4d4d8ff`; light restores on toggling back.

## Audit & verification

- Component tests: `tests/components/data-table.test.tsx` **6/6** (fixture
  `tests/components/entries/data-table.tsx`, light/dark 900×3200 or
  700×3200 desktop Linux):
  1. Card/grid/toolbar styling: surface tokens, radii, border and shadow;
     grid label/rows; 718×236 table (36 + 5×40), 44pt select column, x=77
     cell padding, 20×20 sort buttons, 13pt/500 header vs 14pt/400 cell
     tokens, right-aligned P95, dark toggle and restore.
  2. `hideBelowMd` at 700pt hides Region while keeping columns; column
     visibility popover hides columns, shows `Columns 3/4`, disables the
     last visible column, and resets.
  3. Pagination next/page-1, sort cycle asc/desc/none reordering rows,
     facet GET filtering to 7 rows + Reset button, search within facet,
     clear, reset filters back to 12 rows.
  4. Checkbox selection (search, embeddings), count/bulk action, clear
     bar, select-all page (5 ids) then clear, row click `row:models`,
     in-cell action `open:chat` without bubbling.
  5. Loading skeleton header/rows (2 rows, 40pt); error alert +
     `Network timeout` + retry + zh default text; empty title/description/
     action; mobile cards select page, card checkbox, action isolation,
     card click and log.
  6. Controlled page/selection/search/sort callbacks and external updates
     (page 2, added id `d`, query `be`, clear, asc/desc ordering); manual
     page 2 of 12 rows, local sort ignored but reported; density
     compact/default/spacious table heights 96/116/140.
- Gallery: `gallery/src/demos/data-table.tsx` lives in the new **Data
  Table card** after the Table card: a team directory with search, Team
  facet, sortable Name/Commits, controlled selection (Ada initially) with
  Export bulk action, column visibility, pagination and a status line
  `demo-dtable-status`. `gallery/App.test.tsx` **3/3** passes (touch: sort
  → `sort name:asc`; select Ben → `2 selected`; next page → `page 2`;
  row click Eva → `open:eva`; search `design` filters to Ben/Eva on page
  1; clear restores Ada). The new card changes flex-wrap packing, so
  gallery headless height 8020→**7680** and web screenshot
  1100×7530→**1100×7330** (footer checked visible).
- Screenshots: `docs/screenshots/data-table/{light,dark}.png` (760×590):
  the full toolbar (search, Team facet, Columns, selection bar with
  Export), table header with sort chevrons, selected row (Ada), status
  badges, pagination and density; both schemes reviewed by eye, and
  `docs/screenshots/gallery/{light,dark}.png` recaptured with the footer
  checked.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **214 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot
  (`tableClasses` uses only theme-token Tailwind classes). Full harness
  `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
