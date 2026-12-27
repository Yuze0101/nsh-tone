---
title: Virtual Data Grid
description: "ToneVirtualDataGrid — Tone UI's virtualized data grid adapted to NSH: a desktop card (16pt continuous corners, 1pt border, shadowCard) wraps a 36pt header, a native NSH virtualized vertical `List` of 40pt rows (with optional measured inline sub-rows) and a 36pt summary footer inside one horizontal `Scroll`; pinned columns (plus the 42pt selection and 38pt expand utilities) hold their place by offsetting each cell with relative `left` as the horizontal offset changes, with 1pt `tone-border-strong` pinned edges; the toolbar provides global search, column filter popovers (text or multi-select options), active filter chips with remove/clear-all, a column visibility popover, single-column sort cycles, keyboard/drag column resizing and pin cycles; controlled/uncontrolled multi-row selection (select all filtered, floating selection bar with bulkActions), expandable sub-rows, column footer functions receiving filtered+sorted rows, loading skeleton rows/cards, empty/no-match states, dark/light tokens, and a mobile card `List` (primary title, two-column secondary fields, row number, expandable details, `hideOnMobile`, `mobileCardRender`, select-all results) when the window is below 768pt, the container is below 560pt or `forceMobile` is set; built-in copy in `en`/`zh*`; every colour comes from tokens and look helpers (zero colour literals)."
order: 118
group: core
---

# Virtual Data Grid

`ToneVirtualDataGrid` is Tone's **virtualized data grid**: on desktop a 36pt header and optional 36pt summary footer stay fixed outside an NSH native `List` that virtualizes 40pt rows (inline sub-rows can expand beneath rows); on narrow viewports it switches to a virtualized card list. The toolbar composes global search, column filters, column visibility, sorting, column resizing, pinning, selection and bulk actions; state is held in component signals, with controlled/uncontrolled selection and initial sort/pinning/visibility inputs.

Tone builds on `@tanstack/react-table` v9 and `@tanstack/react-virtual` with DOM tables and CSS `position: sticky`. NSH has no DOM table or sticky scroll container, so this implementation computes geometry, colours and pure helpers in `looks/virtual-data-grid.ts` and composes `View`/`Text`/`Scroll`/`List`/`ToneInput`/`ToneCheckbox`/`ToneButton`/`TonePopover`/`ToneFloatingBar`/`ToneSkeleton` in `ui/virtual-data-grid.tsx` (bucket data/—).

## Layout geometry and tokens

| Element | Value |
|---|---|
| Root | `position: relative`, `width: 100%`, `flexDirection: column`, `gap: 12`; `onLayout` records container width |
| Desktop card surface | height `height` (default 440); `card` background, 1pt `tone-border`, `radii.lg` (16pt) continuous corners, `shadowCard`, `overflow: hidden` |
| Header/footer rows | 36pt tall, `subtle` background, 1pt bottom/top `tone-border`; both live outside `List`, so they stay fixed while rows virtualize |
| Data rows | `rowHeight` (default 40pt), horizontal flex; background `selected` / `hover` / `card`; bottom 1pt `border-subtle` |
| Selection / expand columns | 42pt / 38pt wide, centered, zero horizontal padding; fixed widths and part of the left pinned run |
| Data columns | default 150pt, `minSize` 84pt, `maxSize` 520pt, rounded and clamped; cell `paddingHorizontal: 12`, aligned left by default (`numeric` or `align` makes right/center), clipped single-line with ellipsis |
| Pinned columns | left pinned (utilities included) get `position: relative; left: scrollOffset`; right pinned get `left: scrollOffset - maxOffset`; `zIndex` 12 in header/footer and 3 in rows; pinned edges are 1pt `tone-border-strong` (right edge of last left pin, left edge of first right pin) |
| Desktop content width | `max(scroll viewport, utility + visible column widths)`; horizontal offset clamped to `[0, totalWidth - viewportWidth]` |
| Sub-row | Inline under its row, `subtle` background, 1pt top `border-subtle`, `padding 16×12`, 12pt `secondary` body; `List` measures its actual height |
| Mobile cards | `card` surface, 1pt `tone-border`, `radii.lg` continuous corners, `shadowCard`, `padding 14`, `gap 10`; selected cards switch border to `tone-primary` and background to `selected`; list `contentStyle` gap 10 and bottom 10 |
| Type | Header 13pt/500 `secondary` single line; cells 12pt `tone-ink`, numeric `tabular-nums`; footer 13pt/600 `tone-ink` with tabular numerals; card title 13pt/600, field label/value 12pt |
| Filter chips | 26pt tall, `subtle` background, 1pt `tone-border`, `radii.sm`, 8pt horizontal padding, 4pt gap; 18×18 remove button |
| Skeletons | Desktop surface like the grid; 36pt header band, `rowHeight` placeholder rows; mobile renders up to 4 cards of pulsing `ToneSkeleton` blocks |
| Empty state | `minHeight max(260, height cap)`, `card` surface, 1pt `tone-border`, 16pt continuous corners, `shadowCard`, centered 44pt icon tile, title, description and optional reset action |

Breakpoints: mobile cards when `windowSize().width < 768` or `containerWidth < 560`; `forceMobile={true|false}` forces the mode (`false` also disables the narrow-container check).

## Toolbar, filtering and column controls

- **Search**: `enableFiltering` (default true) renders `ToneInput size="sm"` (search icon, clearable) matching case-insensitively against visible columns; placeholder defaults to `Filter N rows...` / `筛选 N 条记录...` or `searchPlaceholder`.
- **Count**: `N rows` / `N 行` when unfiltered; `M / N rows` when filtered; loading shows `Loading...` / `加载中...`.
- **Column filters**: enabled by `enableColumnFilters` or automatically when a column has `filterable` or `filterOptions`; a column is filterable when `col.filterable ?? (enableColumnFilters === true || filterOptions.length > 0)`. Option columns open a `TonePopover` of multi-select `ToneCheckbox` rows; text columns show a `ToneInput` substring filter; `clear` removes that column's filter.
- **Active filter bar**: shows `Active filters:` / `已筛选：`, one chip per active filter (`Column: value` or `Filter: query`) with a remove button, and `Reset` to clear everything; option summaries show up to two labels then `+N`.
- **Column visibility**: `enableColumnVisibility` (default false) adds a Columns popover; columns with `hideable !== false` toggle, the last visible column is disabled, and `Reset` restores all.
- **Sorting**: `enableSorting` (default true), `col.sortable !== false`; each header button cycles `asc → desc → none` (single-column), with an accessible label carrying `sorted ascending/descending`. Glyphs: `⇅` unsorted, `↑` ascending, `⇅` rotated 180° descending; values compare numerically/boolean/string, nullish last, ties keep original order.
- **Resizing**: `enableResizing` (default true), `col.resizable !== false`; an 8pt focusable `role="adjustable"` handle at the header cell's right edge resizes by drag (`PanResponder`), keyboard `ArrowLeft/ArrowRight` in 8pt steps (`Shift` 32pt), `Home`/`0` reset, and double-click (`clickCount === 2`) resets; widths clamp to `minSize..maxSize`.
- **Pinning**: `enablePinning` (default true), `col.pinnable !== false`; the header bookmark button cycles unpinned → `start` → `end` → unpinned; `initialPinning` accepts `{ start/end }` or `{ left/right }`, with duplicates removed from `end`. When content fits the viewport, right-pinned columns stay at their flow position (no artificial gap).
- **Clearing**: the search clear button and global filter chip remove the query; filter popovers close on Escape.

## Selection, sub-rows and footer

- **Selection**: `selectable` adds a checkbox column and a header checkbox that selects/clears/indeterminates over the **current filtered rows**; `selectedRowIds` (controlled) or `defaultSelectedRowIds` (uncontrolled), filtered to ids still present in `data`; `onSelectionChange(ids)` runs on every change.
- **Floating bar**: `ToneFloatingBar` is always mounted at the card root bottom (44pt up when a footer is visible on desktop with rows, otherwise 12pt); `open = selectedCount > 0`, showing count, `selected`/`项已选`, `bulkActions(ids, clear)` and a clear button; `clear()` empties selection.
- **Mobile selection**: cards show `Select all results` / `全选当前结果` with a selected count and per-card checkboxes.
- **Expandable sub-rows**: providing `renderSubRow` enables the 38pt expand column; `defaultExpandedRowIds` sets initial expansion; the inline detail renders inside desktop row wrappers and mobile cards; the header expand cell is blank.
- **Footer**: active with `showFooter` or any column `footer`; function footers receive the **filtered and sorted rows** and may return a string/number or custom JSX; string/number values use the 13pt/600 footer typography; footer cells share widths, pinning offsets and alignment with data columns.

## Mobile card mode

- When `isMobile` (`forceMobile ?? (windowSize().width < 768 || containerWidth < 560)`) the body becomes a virtualized `List` of cards; `estimatedItemSize = mobileCardHeight + 10` (default 118+10), actual card heights (including expanded details) are measured by `List`.
- Default card: the first visible column without `hideOnMobile` becomes the title; up to four following visible columns render as a two-column field grid (label + value); the header shows `#rowNumber`, an optional checkbox and a 44pt expand button; selected cards get the `tone-primary` border; `onRowClick` gives the card `role="button"`.
- `mobileCardRender(row, index)` replaces the default card body entirely (string or JSX) while remaining virtualized.
- A mobile `Filters` popover lists every filterable column with its text or option controls.

## Loading and empty states

- `loading`: desktop draws a skeleton header aligned to column widths plus `skeletonRows` (default 8, clamped 1..24) rows; mobile draws up to 4 skeleton cards; the skeleton root exposes `busy`; toolbar/search stay visible and the count shows loading copy.
- No rows (`data.length === 0` or filtered to zero): an empty card renders; with active filters the title is `No matching rows` / `未找到匹配记录`, description and `Reset filters`/`重置全部筛选` button; without filters it uses `emptyTitle`/`emptyDescription` or `No data`/`暂无数据`. Reset clears the query and all column filters.

## Keyboard and accessibility

- Desktop grid root is `role="grid"` with label `Filter data grid`/`筛选数据表`; header cells are `role="columnheader"`, rows `role="row"`, data/utility cells `role="cell"`, sort/pin buttons `role="button"`, resize handles `role="adjustable"` with `accessibilityValue {min,max,now}`.
- Rows are focusable with a `focusVisibleStyle` ring. Focused-row keys: `ArrowDown`/`ArrowUp`, `Home`/`End` (crossing virtualization via `ListRef.scrollToIndex` plus deferred focus on registration), `PageUp`/`PageDown` by `max(1, floor(height / max(24, rowHeight)))`, `ArrowRight` expands the sub-row, `ArrowLeft` collapses it, `Enter` fires `onRowClick` (otherwise toggles expansion), and `Space` toggles selection in selectable grids (otherwise fires `onRowClick`). Keys are ignored while an IME composition is active.
- Header checkbox label `Select all rows`/`全选当前行`, row checkbox `Select row N`/`选择第 N 行`; sort buttons announce `, sorted ascending|descending|not sorted`; filter/pin/resize controls carry localized names.
- Clicking a cell or mobile card focuses the row and fires `onRowClick`; pin buttons expose `accessibilityState.selected`; expand buttons expose `accessibilityState.expanded`.

## API — `ToneVirtualDataGrid<TData>`

| Prop | Type | Description |
|---|---|---|
| `data` | `T[]` | Row data |
| `columns` | `ToneVirtualGridColumn<T>[]` | Columns: `id, header, accessorKey?, accessorFn?(row,index), cell?(row,value), footer?: node \| (rows)=>node, size=150, minSize=84, maxSize=520, align?, sortable?, resizable?, pinnable?, hideable? (default true), filterable?, filterOptions?, numeric?, hideOnMobile?` |
| `getRowId` | `(row,index)=>string` | Stable row id (defaults to `row.id`, then index) |
| `height` | `number=440` | Desktop card height (header + body + footer inside) |
| `rowHeight` | `number=40` | Row height and virtualization estimate |
| `subRowHeight` | `number=120` | Retained estimate hint (`List` measures sub-rows) |
| `mobileCardHeight` | `number=118` | Mobile card estimate (list item adds 10pt gap) |
| `overscan` | `number=10` | Retained hint (NSH `List` owns windowing) |
| `enableFiltering` | `boolean=true` | Global search |
| `enableColumnFilters` | `boolean?` | Column filter master switch (auto when a column is filterable or has options) |
| `enableSorting` | `boolean=true` | Sorting |
| `enableResizing` | `boolean=true` | Column resizing |
| `enablePinning` | `boolean=true` | Column pin controls/cycling |
| `enableColumnVisibility` | `boolean=false` | Columns popover |
| `initialColumnVisibility` | `Record<string, boolean>` | Initial visibility map |
| `initialSorting` | `{id, desc?}[]` | Initial sort (first entry) |
| `initialPinning` | `{left?,right?,start?,end?}` | Initial pinned columns |
| `selectable` | `boolean=false` | Multi-select + floating bar |
| `selectedRowIds` / `defaultSelectedRowIds` | `string[]` | Controlled / uncontrolled selection |
| `onSelectionChange` | `(ids:string[])=>void` | Selection changed |
| `bulkActions` | `(ids, clear)=>node` | Floating bar actions |
| `renderSubRow` | `(row)=>node` | Expandable details |
| `defaultExpandedRowIds` | `string[]` | Initially expanded rows |
| `showFooter` | `boolean=false` | Show footer (auto when any column has `footer`) |
| `loading` / `skeletonRows` | `boolean` / `number=8` | Skeleton state and row count |
| `searchPlaceholder` | `string` | Search placeholder override |
| `onRowClick` | `(row)=>void` | Row click |
| `mobileCardRender` | `(row,index)=>node` | Custom mobile card |
| `forceMobile` | `boolean` | Force mobile/desktop mode |
| `toolbarRight` | `node` | Toolbar trailing slot |
| `emptyTitle` / `emptyDescription` | `string` | Empty-state overrides |
| `locale` | `string` | `en`/`zh*`, defaults to NSH `locale()` |
| `testID` | `string` | Root id; child testIDs use `${testID}-...` |
| `class` / `className` / `style` | — | Root style extensions |

## Look exports and pure helpers

`packages/tone/src/looks/virtual-data-grid.ts` (re-exported through `looks/index.ts` and `ui/index.ts`):

- Types: `ToneVirtualGridAlign`, `ToneVirtualGridPinningPosition`, `ToneVirtualGridPinning`, `ToneVirtualGridFilterOption`, `ToneVirtualGridSort`, `ToneVirtualGridInitialSort`, `ToneVirtualGridColumn`, `ToneVirtualGridRow`, `ToneVirtualGridFilterState`, `ToneVirtualGridCopy`, `VirtualDataGridLookOptions`; component props `ToneVirtualDataGridProps`.
- Constants: `VIRTUAL_GRID_DEFAULT_HEIGHT = 440`, `VIRTUAL_GRID_DEFAULT_ROW_HEIGHT = 40`, `VIRTUAL_GRID_DEFAULT_SUB_ROW_HEIGHT = 120`, `VIRTUAL_GRID_DEFAULT_MOBILE_CARD_HEIGHT = 118`, `VIRTUAL_GRID_DEFAULT_OVERSCAN = 10`, `VIRTUAL_GRID_HEADER_HEIGHT = 36`, `VIRTUAL_GRID_FOOTER_HEIGHT = 36`, `VIRTUAL_GRID_SELECT_WIDTH = 42`, `VIRTUAL_GRID_EXPAND_WIDTH = 38`, `VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH = 150`, `VIRTUAL_GRID_MIN_COLUMN_WIDTH = 84`, `VIRTUAL_GRID_MAX_COLUMN_WIDTH = 520`, `VIRTUAL_GRID_DEFAULT_SKELETON_ROWS = 8`, `VIRTUAL_GRID_MOBILE_BREAKPOINT = 768`, `VIRTUAL_GRID_COMPACT_BREAKPOINT = 560`.
- Pure helpers: `resolveVirtualGridRowId`, `virtualGridColumnValue`, `stringifyVirtualGridValue`, `virtualGridColumnLabel`, `clampVirtualGridColumnWidth`, `resolveVirtualGridColumnWidth`, `virtualGridColumnsWidth`, `compareVirtualGridValues`, `resolveVirtualGridPinning`, `toggleVirtualGridPin`, `resolveVirtualGridInitialSort`, `nextVirtualGridSort`, `resolveVirtualGridFilteredRows`, `sortVirtualGridRows`, `resolveVirtualGridRows`, `resolveVirtualGridSort`, `resolveVirtualGridFilterSummary`, `formatVirtualGridNumber`, `resolveVirtualGridCopy`.
- `virtualDataGridLook(options)` returns `rowBackground` and style methods/getters for root, toolbar, search wrap, count, filter bar/chips, card surface, grid content, header row/cell, sort button/glyph, header actions, resize handle/indicator, filter popovers, rows/cells, expand button, sub-row, footer, empty card, skeletons, mobile select bar/cards/fields/sub-row, and the selection dock.

## Tests and verification

- `tests/components/virtual-data-grid.test.tsx` **8/8** passing: pure helpers (row ids, values/labels, width clamping, comparison, pin/sort cycles, filtering/options/summary, locale copy, grouping format); desktop rendering (2,048 rows, utility/left/right pinned cells fixed across horizontal scroll, footer sum/average, initial expanded sub-row, vertical virtualization/recycling); search and column filters (chips/remove/clear-all, footer updates, no-match empty state + reset); sort cycle and virtual row reorder; keyboard and pointer column resize with Home reset, pin cycle (start/end/unpin geometry), column visibility (last-visible protection + reset); selection (row, select-all filtered, controlled external clear, floating count, bulk action, keyboard Home/End/Space/Enter/expand-collapse); skeletons, empty states, forced mobile cards (`hideOnMobile`, sub-row, selection), custom mobile renderer; narrow-viewport automatic mobile mode plus dark tokens and light/dark switch.
- Screenshots: `docs/screenshots/virtual-data-grid/{light,dark}.png` (800×553, web target with GPU rasterization disabled wrapper) show a 200-node virtual grid, pinned Node/Status columns, header sort/pin/filter controls, expanded detail, selected row + floating Drain bar and summary footer; the gallery adds a Virtual Data Grid card (`gallery/src/demos/virtual-data-grid.tsx`, width 760) and refreshes `docs/screenshots/gallery/{light,dark}.png` (1100×22494); `gallery/App.test.tsx` adds a demo interaction test (search, sort, status filter, clear, expand, row click, selection + Drain, loading, empty, mobile preview, reset).
- Audit and gates: `node scripts/tone.mjs audit` 514 files, 0 MUST / 0 SHOULD; `tests/look-guard.test.ts` 3/3; `node scripts/progress.mjs --check --strict` PASS (131/222); full `node scripts/run-tests.ts` PASS (21/21).

## Differences from Tone

- **Virtualization and scroll**: Tone uses TanStack Table + `@tanstack/react-virtual` with DOM sticky/fixed layout; NSH uses one horizontal `Scroll` plus a native virtualized `List`, with header/footer outside the list, and pins columns by relative `left` offsets (`offsetX` on the left, `offsetX - maxOffset` on the right) instead of CSS sticky.
- **Sorting**: Tone keeps TanStack `SortingState`; NSH cycles a single column `asc → desc → none` and does not expose shift multi-column sorting.
- **Filtering**: no `useDeferredValue` pipeline — filtering is immediate; global search and column filters share the same intent (case-insensitive substring / exact option values).
- **Columns**: NSH `PanResponder` drives drag resizing, keyboard steps are 8pt (Shift 32pt) with Home/0 and double-click reset; `subRowHeight` and `overscan` are retained estimate hints while `List` measures/windows natively.
- **Mobile mode**: keeps `forceMobile`, the `<768pt` window and `<560pt` container breakpoints (no extra platform guesswork); card rows are virtualized and expanded details measured.
- **Copy and accessibility**: built-in `en`/`zh*` copy; NSH exposes structure through `role="grid"` / `row` / `columnheader` / `cell` / `adjustable` and composed accessible labels rather than DOM `aria-*` or `data-tone-virtual-grid` attributes; `testID` prefixes and the NSH accessibility tree carry selectors.
- **Compatibility props**: only NSH `class` / `className` / `style` / `testID` and accessibility aliases are accepted; arbitrary HTML attributes are not forwarded.
