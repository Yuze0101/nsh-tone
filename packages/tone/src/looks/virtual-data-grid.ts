/**
 * Virtual data grid look: Tone's `ToneVirtualDataGrid` adapted to NSH.
 *
 * Tone builds on `@tanstack/react-table` v9 + `@tanstack/react-virtual` with
 * DOM elements. NSH uses a native virtualized `List` inside a horizontal
 * `Scroll`, a separate card surface, toolbar and selection dock, and computes
 * pinned columns by offsetting them with the horizontal scroll position.
 *
 * Styling follows Tone's hairline grid: paper card surface (`tone-bg-card`,
 * 1pt `tone-border`, 16pt continuous corners, `shadowCard`), subtle header and
 * summary footer bands (`tone-bg-subtle`, `tone-border` rules),
 * 13pt/500 headers, 12pt tabular cells, `tone-bg-hover` row hover,
 * `tone-bg-selected` rows, pinned edges in `tone-border-strong`, mobile
 * cards and skeleton blocks on theme tokens. Every colour comes from tokens,
 * finishes or motion helpers (look guard enforced).
 */
import type { JSX, TextStyle, ViewStyle } from "nsh";
import {
  alphaOf,
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type ToneVirtualGridAlign = "left" | "right" | "center";
export type ToneVirtualGridPinningPosition = "start" | "end";

export interface ToneVirtualGridPinning {
  left?: string[];
  right?: string[];
  start?: string[];
  end?: string[];
}

export interface ToneVirtualGridFilterOption {
  value: string;
  label: string;
}

export interface ToneVirtualGridSort {
  id: string;
  dir: "asc" | "desc";
}

export interface ToneVirtualGridInitialSort {
  id: string;
  desc?: boolean;
}

export interface ToneVirtualGridColumn<TData extends Record<string, unknown> = Record<string, unknown>> {
  /** Stable unique column identifier. */
  id: string;
  /** Property key on `TData`. */
  accessorKey?: keyof TData & string;
  /** Accessor reading the cell value (overrides `accessorKey`). */
  accessorFn?: (row: TData, index: number) => unknown;
  /** Column header label (or custom element). */
  header: string | number | unknown;
  /** Custom cell renderer; string/number results use the cell typography. */
  cell?: (row: TData, value: unknown) => unknown;
  /** Sticky footer summary renderer or static node. */
  footer?: string | number | JSX.Element | ((rows: ReadonlyArray<TData>) => unknown);
  /** Initial column width in points (default 150). */
  size?: number;
  minSize?: number;
  maxSize?: number;
  align?: ToneVirtualGridAlign;
  sortable?: boolean;
  resizable?: boolean;
  pinnable?: boolean;
  /** Allow toggling column visibility in the Columns popover (default `true`). */
  hideable?: boolean;
  /** Enable a column filter when column filters are active. */
  filterable?: boolean;
  /** Enumerated filter options (multi-select checkboxes instead of a text input). */
  filterOptions?: ReadonlyArray<ToneVirtualGridFilterOption>;
  /** Tabular numeric alignment. */
  numeric?: boolean;
  /** Hide in automatic mobile card summaries. */
  hideOnMobile?: boolean;
}

export const VIRTUAL_GRID_DEFAULT_HEIGHT = 440;
export const VIRTUAL_GRID_DEFAULT_ROW_HEIGHT = 40;
export const VIRTUAL_GRID_DEFAULT_SUB_ROW_HEIGHT = 120;
export const VIRTUAL_GRID_DEFAULT_MOBILE_CARD_HEIGHT = 118;
export const VIRTUAL_GRID_DEFAULT_OVERSCAN = 10;
export const VIRTUAL_GRID_HEADER_HEIGHT = 36;
export const VIRTUAL_GRID_FOOTER_HEIGHT = 36;
export const VIRTUAL_GRID_SELECT_WIDTH = 42;
export const VIRTUAL_GRID_EXPAND_WIDTH = 38;
export const VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH = 150;
export const VIRTUAL_GRID_MIN_COLUMN_WIDTH = 84;
export const VIRTUAL_GRID_MAX_COLUMN_WIDTH = 520;
export const VIRTUAL_GRID_DEFAULT_SKELETON_ROWS = 8;
export const VIRTUAL_GRID_MOBILE_BREAKPOINT = 768;
export const VIRTUAL_GRID_COMPACT_BREAKPOINT = 560;

export interface ToneVirtualGridRow<TData> {
  readonly row: TData;
  readonly index: number;
  readonly id: string;
}

export interface ToneVirtualGridFilterState {
  readonly query?: string;
  readonly columnFilters?: Readonly<Record<string, string | readonly string[] | undefined>>;
}

export interface ToneVirtualGridCopy {
  readonly rows: string;
  readonly loading: string;
  readonly selected: string;
  readonly selectRow: (rowNumber: number) => string;
  readonly selectAllRows: string;
  readonly selectAllResults: string;
  readonly filterAria: string;
  readonly filterRowsPlaceholder: (countText: string) => string;
  readonly filterColumn: string;
  readonly filterPlaceholder: (label: string) => string;
  readonly pinLeft: string;
  readonly pinRight: string;
  readonly unpinColumn: string;
  readonly pinColumn: string;
  readonly togglePin: (id: string) => string;
  readonly resizeColumn: (label: string) => string;
  readonly expandOrCollapse: string;
  readonly toggleDetails: string;
  readonly filters: string;
  readonly columnFilters: string;
  readonly reset: string;
  readonly columns: string;
  readonly toggleColumns: string;
  readonly visibleColumns: string;
  readonly activeFilters: string;
  readonly clearAll: string;
  readonly filter: string;
  readonly clear: string;
  readonly removeFilter: (label: string) => string;
  readonly sortedAscending: string;
  readonly sortedDescending: string;
  readonly notSorted: string;
  readonly expand: string;
  readonly noDataTitle: string;
  readonly noDataDescription: string;
  readonly noMatchesTitle: string;
  readonly noMatchesDescription: string;
  readonly resetFilters: string;
}

function isZhLocale(locale?: string): boolean {
  return (locale ?? "en").trim().toLowerCase().startsWith("zh");
}

/** Localized UI copy for the grid (English and Chinese; `zh*` uses Chinese). */
export function resolveVirtualGridCopy(locale?: string): ToneVirtualGridCopy {
  if (isZhLocale(locale)) {
    return {
      rows: "行",
      loading: "加载中...",
      selected: "已选",
      selectRow: (n) => `选择第 ${n} 行`,
      selectAllRows: "全选当前行",
      selectAllResults: "全选当前结果",
      filterAria: "筛选数据表",
      filterRowsPlaceholder: (countText) => `筛选 ${countText} 条记录...`,
      filterColumn: "筛选列",
      filterPlaceholder: (label) => `筛选 ${label}...`,
      pinLeft: "固定至左侧",
      pinRight: "切换固定至右侧",
      unpinColumn: "取消固定",
      pinColumn: "固定列",
      togglePin: (id) => `切换或取消固定 ${id}`,
      resizeColumn: (label) => `调整列 ${label} 宽度（方向键调整，双击重置）`,
      expandOrCollapse: "展开或收起子行",
      toggleDetails: "展开详情",
      filters: "筛选",
      columnFilters: "列筛选",
      reset: "重置",
      columns: "列",
      toggleColumns: "列显示设置",
      visibleColumns: "显示列",
      activeFilters: "已筛选：",
      clearAll: "清空全部",
      filter: "筛选",
      clear: "清除",
      removeFilter: (label) => `移除 ${label} 筛选`,
      sortedAscending: "升序",
      sortedDescending: "降序",
      notSorted: "未排序",
      expand: "展开",
      noDataTitle: "暂无数据",
      noDataDescription: "",
      noMatchesTitle: "未找到匹配记录",
      noMatchesDescription: "尝试缩短关键词或清除筛选条件。",
      resetFilters: "重置全部筛选",
    };
  }
  return {
    rows: "rows",
    loading: "Loading...",
    selected: "selected",
    selectRow: (n) => `Select row ${n}`,
    selectAllRows: "Select all rows",
    selectAllResults: "Select all results",
    filterAria: "Filter data grid",
    filterRowsPlaceholder: (countText) => `Filter ${countText} rows...`,
    filterColumn: "Filter column",
    filterPlaceholder: (label) => `Filter ${label}...`,
    pinLeft: "Pin left",
    pinRight: "Pin right",
    unpinColumn: "Unpin column",
    pinColumn: "Pin column",
    togglePin: (id) => `Toggle pin ${id}`,
    resizeColumn: (label) => `Resize column ${label} (arrow keys to resize, double-click to reset)`,
    expandOrCollapse: "Toggle sub-row",
    toggleDetails: "Toggle details",
    filters: "Filters",
    columnFilters: "Column filters",
    reset: "Reset",
    columns: "Columns",
    toggleColumns: "Toggle columns",
    visibleColumns: "Visible columns",
    activeFilters: "Active filters:",
    clearAll: "Clear all",
    filter: "Filter",
    clear: "Clear",
    removeFilter: (label) => `Remove ${label} filter`,
    sortedAscending: "sorted ascending",
    sortedDescending: "sorted descending",
    notSorted: "not sorted",
    expand: "Expand",
    noDataTitle: "No data",
    noDataDescription: "",
    noMatchesTitle: "No matching rows",
    noMatchesDescription: "Try a different keyword or clear active filters.",
    resetFilters: "Reset filters",
  };
}

/** Format a count with grouping for the current locale (`2048` → `2,048`). */
export function formatVirtualGridNumber(value: number, locale?: string): string {
  const n = Number.isFinite(value) ? value : 0;
  try {
    return new Intl.NumberFormat(isZhLocale(locale) ? "zh-CN" : "en-US").format(n);
  } catch {
    return String(n);
  }
}

/** Stable row id: explicit resolver, else `row.id`, else the row index. */
export function resolveVirtualGridRowId<T extends Record<string, unknown>>(
  row: T,
  index: number,
  getRowId?: (row: T, index: number) => string
): string {
  if (getRowId) {
    const id = getRowId(row, index);
    return id === undefined || id === null ? String(index) : String(id);
  }
  const value = (row as Record<string, unknown>).id;
  return value !== undefined && value !== null ? String(value) : String(index);
}

/** Cell value for a column: `accessorFn` > `accessorKey` > `row[column.id]`. */
export function virtualGridColumnValue<T extends Record<string, unknown>>(
  column: ToneVirtualGridColumn<T>,
  row: T,
  index: number
): unknown {
  if (column.accessorFn) return column.accessorFn(row, index);
  if (column.accessorKey !== undefined) return row[column.accessorKey];
  return (row as Record<string, unknown>)[column.id];
}

/** Text form of a cell value; missing values use `fallback`. */
export function stringifyVirtualGridValue(value: unknown, fallback = ""): string {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  try {
    const json = JSON.stringify(value);
    return typeof json === "string" ? json : fallback;
  } catch {
    return fallback;
  }
}

/** Human label for a column header (string/number or column id). */
export function virtualGridColumnLabel<T extends Record<string, unknown>>(
  column: ToneVirtualGridColumn<T>
): string {
  return typeof column.header === "string" || typeof column.header === "number"
    ? String(column.header)
    : column.id;
}

/** Clamp a column width to its min/max bounds (default 84..520). */
export function clampVirtualGridColumnWidth(
  width: number,
  min = VIRTUAL_GRID_MIN_COLUMN_WIDTH,
  max = VIRTUAL_GRID_MAX_COLUMN_WIDTH
): number {
  const safeMin = Number.isFinite(min) ? Math.max(20, Math.round(min)) : VIRTUAL_GRID_MIN_COLUMN_WIDTH;
  const safeMax = Number.isFinite(max) ? Math.max(safeMin, Math.round(max)) : VIRTUAL_GRID_MAX_COLUMN_WIDTH;
  const value = Number.isFinite(width) ? Math.round(width) : VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH;
  return Math.max(safeMin, Math.min(safeMax, value));
}

/** Resolved width of a column, applying the resized sizing override and bounds. */
export function resolveVirtualGridColumnWidth<T extends Record<string, unknown>>(
  column: ToneVirtualGridColumn<T>,
  sizing: Readonly<Record<string, number | undefined>> = {}
): number {
  const min = column.minSize ?? VIRTUAL_GRID_MIN_COLUMN_WIDTH;
  const max = column.maxSize ?? VIRTUAL_GRID_MAX_COLUMN_WIDTH;
  const raw = sizing[column.id] ?? column.size ?? VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH;
  return clampVirtualGridColumnWidth(raw, min, max);
}

/** Compare two values for sorting: numbers numerically, booleans, else strings. */
export function compareVirtualGridValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === "number" && typeof b === "number") {
    if (Number.isNaN(a)) return Number.isNaN(b) ? 0 : 1;
    if (Number.isNaN(b)) return -1;
    return a < b ? -1 : 1;
  }
  if (typeof a === "boolean" && typeof b === "boolean") return a === b ? 0 : a ? 1 : -1;
  if (typeof a === "number" && typeof b !== "number") return typeof b === "number" ? 0 : -1;
  if (typeof b === "number" && typeof a !== "number") return 1;
  const sa = stringifyVirtualGridValue(a);
  const sb = stringifyVirtualGridValue(b);
  return sa < sb ? -1 : sa > sb ? 1 : 0;
}

/** Normalize initial pinning input (`left`/`right` aliases of `start`/`end`). */
export function resolveVirtualGridPinning(pinning?: ToneVirtualGridPinning): {
  readonly start: string[];
  readonly end: string[];
} {
  const start = pinning?.start ?? pinning?.left ?? [];
  const end = pinning?.end ?? pinning?.right ?? [];
  const unique = (ids: ReadonlyArray<string>) => Array.from(new Set(ids));
  const startIds = unique(start);
  const startSet = new Set(startIds);
  const endIds = unique(end).filter((id) => !startSet.has(id));
  return { start: startIds, end: endIds };
}

/** Next pin position when cycling a column: unpinned → start → end → unpinned. */
export function toggleVirtualGridPin(
  pinning: Readonly<{ start: string[]; end: string[] }>,
  colId: string
): { start: string[]; end: string[] } {
  const start = pinning.start.filter((id) => id !== colId);
  const end = pinning.end.filter((id) => id !== colId);
  if (pinning.start.includes(colId)) {
    return { start, end: [colId, ...end] };
  }
  if (pinning.end.includes(colId)) {
    return { start, end };
  }
  return { start: [...start, colId], end };
}

/** Normalize initial sorting (`[{ id, desc? }]`) to a single sort state. */
export function resolveVirtualGridInitialSort(
  initialSorting?: ReadonlyArray<ToneVirtualGridInitialSort>
): ToneVirtualGridSort | null {
  const first = initialSorting?.[0];
  if (!first || !first.id) return null;
  return { id: first.id, dir: first.desc ? "desc" : "asc" };
}

/** Next sort when a header is activated: asc → desc → none. */
export function nextVirtualGridSort(
  current: ToneVirtualGridSort | null,
  colId: string
): ToneVirtualGridSort | null {
  if (!current || current.id !== colId) return { id: colId, dir: "asc" };
  if (current.dir === "asc") return { id: colId, dir: "desc" };
  return null;
}

function matchesColumnFilter<T extends Record<string, unknown>>(
  column: ToneVirtualGridColumn<T>,
  viewRow: ToneVirtualGridRow<T>,
  filterValue: string | readonly string[] | undefined
): boolean {
  if (filterValue === undefined) return true;
  const raw = stringifyVirtualGridValue(
    virtualGridColumnValue(column, viewRow.row, viewRow.index)
  );
  if (Array.isArray(filterValue)) {
    if (filterValue.length === 0) return true;
    return (filterValue as readonly string[]).includes(raw);
  }
  const q = String(filterValue).trim().toLowerCase();
  if (!q) return true;
  return raw.toLowerCase().includes(q);
}

/** Filter rows by global query and per-column filters, keeping original indices. */
export function resolveVirtualGridFilteredRows<T extends Record<string, unknown>>(
  rows: ReadonlyArray<T>,
  columns: ReadonlyArray<ToneVirtualGridColumn<T>>,
  state: ToneVirtualGridFilterState = {},
  getRowId?: (row: T, index: number) => string
): ToneVirtualGridRow<T>[] {
  const query = (state.query ?? "").trim().toLowerCase();
  const columnFilters = state.columnFilters ?? {};
  const activeFilters = columns.filter((col) => {
    const value = columnFilters[col.id];
    if (value === undefined) return false;
    if (Array.isArray(value)) return value.length > 0;
    return String(value).trim().length > 0;
  });
  const sourceColumns = columns;
  const out: ToneVirtualGridRow<T>[] = [];
  rows.forEach((row, index) => {
    if (query) {
      const matches = sourceColumns.some((col) =>
        stringifyVirtualGridValue(virtualGridColumnValue(col, row, index))
          .toLowerCase()
          .includes(query)
      );
      if (!matches) return;
    }
    for (const col of activeFilters) {
      if (!matchesColumnFilter(col, { row, index, id: resolveVirtualGridRowId(row, index, getRowId) }, columnFilters[col.id])) {
        return;
      }
    }
    out.push({ row, index, id: resolveVirtualGridRowId(row, index, getRowId) });
  });
  return out;
}

/** Sort filtered rows in place-free fashion by a column and direction. */
export function sortVirtualGridRows<T extends Record<string, unknown>>(
  rows: ReadonlyArray<ToneVirtualGridRow<T>>,
  columns: ReadonlyArray<ToneVirtualGridColumn<T>>,
  sort: ToneVirtualGridSort | null
): ToneVirtualGridRow<T>[] {
  const list = [...rows];
  if (!sort) return list;
  const column = columns.find((col) => col.id === sort.id);
  if (!column) return list;
  const dir = sort.dir === "desc" ? -1 : 1;
  return list.sort((a, b) => {
    const va = virtualGridColumnValue(column, a.row, a.index);
    const vb = virtualGridColumnValue(column, b.row, b.index);
    const cmp = compareVirtualGridValues(va, vb);
    if (cmp !== 0) return cmp * dir;
    return a.index - b.index;
  });
}

/** Filter then sort rows, returning view rows with stable ids and original indices. */
export function resolveVirtualGridRows<T extends Record<string, unknown>>(
  rows: ReadonlyArray<T>,
  columns: ReadonlyArray<ToneVirtualGridColumn<T>>,
  options: ToneVirtualGridFilterState & {
    readonly sort?: ToneVirtualGridSort | null;
    readonly getRowId?: (row: T, index: number) => string;
  } = {}
): ToneVirtualGridRow<T>[] {
  return sortVirtualGridRows(
    resolveVirtualGridFilteredRows(rows, columns, options, options.getRowId),
    columns,
    options.sort ?? null
  );
}

/** Sort raw data rows by a column without filtering (convenience helper). */
export function resolveVirtualGridSort<T extends Record<string, unknown>>(
  rows: ReadonlyArray<T>,
  columns: ReadonlyArray<ToneVirtualGridColumn<T>>,
  sort: ToneVirtualGridSort | null,
  getRowId?: (row: T, index: number) => string
): ToneVirtualGridRow<T>[] {
  return sortVirtualGridRows(resolveVirtualGridFilteredRows(rows, columns, {}, getRowId), columns, sort);
}

/** Short summary of an active column filter value for chips. */
export function resolveVirtualGridFilterSummary<T extends Record<string, unknown>>(
  column: ToneVirtualGridColumn<T>,
  value: string | readonly string[] | undefined
): string {
  if (value === undefined) return "";
  if (Array.isArray(value)) {
    const values = value as readonly string[];
    const labels = values.map((v) => column.filterOptions?.find((opt) => opt.value === v)?.label ?? v);
    if (labels.length <= 2) return labels.join(", ");
    return `${labels.slice(0, 2).join(", ")} +${labels.length - 2}`;
  }
  return String(value);
}

/** Sum of resolved widths for a set of columns. */
export function virtualGridColumnsWidth<T extends Record<string, unknown>>(
  columns: ReadonlyArray<ToneVirtualGridColumn<T>>,
  sizing: Readonly<Record<string, number | undefined>> = {}
): number {
  return columns.reduce((sum, col) => sum + resolveVirtualGridColumnWidth(col, sizing), 0);
}

export interface VirtualDataGridLookOptions {
  style?: Live<ViewStyle | undefined>;
}

export function virtualDataGridLook(options: VirtualDataGridLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();

  const surfaceBackground = () => toneColor("tone-bg-card");
  const rowBackground = (selected: boolean, hovered: boolean): string =>
    toneColor(selected ? "tone-bg-selected" : hovered ? "tone-bg-hover" : "tone-bg-card");
  const subtle = () => toneColor("tone-bg-subtle");
  const border = () => toneColor("tone-border");
  const borderSubtle = () => toneColor("tone-border-subtle");
  const borderStrong = () => toneColor("tone-border-strong");

  return {
    rowBackground,
    get rootStyle(): ViewStyle {
      return {
        position: "relative",
        width: "100%",
        minWidth: 0,
        flexDirection: "column",
        gap: 12,
        ...(read(options.style) ?? {}),
      };
    },
    get toolbarStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
      };
    },
    get toolbarMainStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get toolbarActionsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
      };
    },
    searchWrapStyle(mobile: boolean): ViewStyle {
      return {
        width: mobile ? "100%" : 220,
        maxWidth: "100%",
        flexShrink: mobile ? 1 : 0,
      };
    },
    get countTextStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    get countMutedStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    get filterBarStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 6,
      };
    },
    get filterBarLabelStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
      };
    },
    get filterChipStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        height: 26,
        flexShrink: 0,
        paddingHorizontal: 8,
        borderRadius: m.radii.sm,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: subtle(),
      };
    },
    get filterChipLabelStyle(): TextStyle {
      return {
        fontSize: m.text.xs,
        color: toneColor("tone-ink-muted"),
      };
    },
    get filterChipValueStyle(): TextStyle {
      return {
        fontSize: m.text.xs,
        color: toneColor("tone-ink"),
        flexShrink: 0,
      };
    },
    get filterChipRemoveStyle(): ViewStyle {
      return {
        width: 18,
        height: 18,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m.radii.sm,
      };
    },
    get filterChipRemoveHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get chipRemoveFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    chipIconTint(): string {
      return toneColor("tone-ink-muted");
    },
    /** Card surface around the desktop grid (fixed height) or mobile list. */
    surfaceStyle(height: number): ViewStyle {
      return {
        position: "relative",
        width: "100%",
        minWidth: 0,
        height,
        overflow: "hidden",
        backgroundColor: surfaceBackground(),
        borderWidth: 1,
        borderColor: border(),
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowCard,
      };
    },
    gridContentStyle(width: number, height: number): ViewStyle {
      return {
        width,
        height,
        flexDirection: "column",
      };
    },
    get headerRowStyle(): ViewStyle {
      return {
        width: "100%",
        height: VIRTUAL_GRID_HEADER_HEIGHT,
        flexDirection: "row",
        alignItems: "stretch",
        flexShrink: 0,
        backgroundColor: subtle(),
        borderBottomWidth: 1,
        borderBottomColor: border(),
        zIndex: 10,
      };
    },
    headerCellStyle(
      width: number,
      align: ToneVirtualGridAlign,
      pinned: boolean,
      left: number | undefined,
      edge: "start" | "end" | undefined,
      utility = false
    ): ViewStyle {
      return {
        width,
        height: VIRTUAL_GRID_HEADER_HEIGHT,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: utility ? 0 : 12,
        justifyContent: utility ? "center" : align === "right" ? "flex-end" : align === "center" ? "center" : "flex-start",
        backgroundColor: subtle(),
        zIndex: pinned ? 12 : 1,
        position: "relative",
        ...(pinned ? { left: left ?? 0 } : {}),
        ...(edge === "start"
          ? { borderLeftWidth: 1, borderLeftColor: borderStrong() }
          : edge === "end"
            ? { borderRightWidth: 1, borderRightColor: borderStrong() }
            : {}),
      };
    },
    get sortButtonStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        height: 28,
        paddingHorizontal: 2,
        borderRadius: m.radii.sm,
      };
    },
    sortButtonStyleFor(align: ToneVirtualGridAlign): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        height: 28,
        paddingHorizontal: 2,
        borderRadius: m.radii.sm,
        justifyContent: align === "right" ? "flex-end" : align === "center" ? "center" : "flex-start",
      };
    },
    get actionHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get actionFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    headerTextStyle(align: ToneVirtualGridAlign): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: 18,
        color: toneColor("tone-ink-secondary"),
        textAlign: align,
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    sortGlyphStyle(active: boolean): TextStyle {
      return {
        fontSize: m.text.xs,
        lineHeight: 16,
        color: active ? toneColor("tone-ink") : toneColor("tone-ink-muted"),
        flexShrink: 0,
      };
    },
    sortGlyphBoxStyle(desc: boolean): ViewStyle {
      return {
        transform: desc ? "rotate(180deg)" : "rotate(0deg)",
        ...(axis.motion.state().reduced
          ? {}
          : transitionStyle(axis, "transform", { durationMs: 110 })),
      };
    },
    headerActionStyle(active: boolean): ViewStyle {
      return {
        width: 18,
        height: 18,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m.radii.sm,
        backgroundColor: active ? toneColor("tone-bg-selected") : "transparent",
      };
    },
    actionTint(active: boolean): string {
      return active ? toneColor("tone-accent-ink") : toneColor("tone-ink-faint");
    },
    resizeHandleStyle(active: boolean): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        bottom: 0,
        right: 0,
        width: 8,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 20,
      };
    },
    resizeIndicatorStyle(active: boolean): ViewStyle {
      return {
        width: 2,
        height: 18,
        borderRadius: 1,
        backgroundColor: active ? toneColor("tone-accent") : "transparent",
      };
    },
    get resizeIndicatorHoverStyle(): ViewStyle {
      return { backgroundColor: borderStrong() };
    },
    get resizeFocusStyle(): ViewStyle {
      return { boxShadow: focusRing(), borderRadius: m.radii.sm };
    },
    get popoverBodyStyle(): ViewStyle {
      return { gap: 8, padding: 10 };
    },
    get popoverHeadStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get popoverTitleStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
        flexShrink: 1,
        numberOfLines: 1,
      };
    },
    get filterOptionRowStyle(): ViewStyle {
      return {
        paddingHorizontal: 6,
        paddingVertical: 4,
        borderRadius: m.radii.sm,
      };
    },
    gridRowWrapStyle(contentWidth: number): ViewStyle {
      return {
        width: contentWidth,
        flexDirection: "column",
      };
    },
    rowStyle(height: number, selected: boolean, hovered: boolean): ViewStyle {
      return {
        width: "100%",
        height,
        flexDirection: "row",
        alignItems: "stretch",
        backgroundColor: rowBackground(selected, hovered),
        borderBottomWidth: 1,
        borderBottomColor: borderSubtle(),
        ...(axis.motion.state().reduced
          ? {}
          : transitionStyle(axis, "background-color", { durationMs: 110 })),
      };
    },
    get rowFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    cellStyle(
      width: number,
      height: number,
      align: ToneVirtualGridAlign,
      numeric: boolean,
      pinned: boolean,
      left: number | undefined,
      edge: "start" | "end" | undefined,
      rowBg: string,
      utility = false
    ): ViewStyle {
      return {
        width,
        height,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: utility ? 0 : 12,
        justifyContent: utility ? "center" : align === "right" ? "flex-end" : align === "center" ? "center" : "flex-start",
        overflow: "hidden",
        backgroundColor: rowBg,
        zIndex: pinned ? 3 : 0,
        ...(pinned ? { position: "relative" as const, left: left ?? 0 } : {}),
        ...(edge === "start"
          ? { borderLeftWidth: 1, borderLeftColor: borderStrong() }
          : edge === "end"
            ? { borderRightWidth: 1, borderRightColor: borderStrong() }
            : {}),
      };
    },
    cellTextStyle(align: ToneVirtualGridAlign, numeric: boolean): TextStyle {
      return {
        fontSize: m.text.xs,
        lineHeight: 16,
        color: toneColor("tone-ink"),
        textAlign: align,
        numberOfLines: 1,
        flexShrink: 1,
        ...(numeric ? { fontVariant: ["tabular-nums"] as const } : {}),
      };
    },
    get expandButtonStyle(): ViewStyle {
      return {
        width: 26,
        height: 26,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m.radii.sm,
      };
    },
    get expandButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    expandIconStyle(expanded: boolean): ViewStyle {
      return {
        transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
        ...(axis.motion.state().reduced
          ? {}
          : transitionStyle(axis, "transform", { durationMs: 110 })),
      };
    },
    subRowStyle(contentWidth: number): ViewStyle {
      return {
        width: contentWidth,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: borderSubtle(),
        backgroundColor: subtle(),
      };
    },
    get subRowTextStyle(): TextStyle {
      return {
        fontSize: m.text.xs,
        lineHeight: 18,
        color: toneColor("tone-ink-secondary"),
      };
    },
    get footerRowStyle(): ViewStyle {
      return {
        width: "100%",
        height: VIRTUAL_GRID_FOOTER_HEIGHT,
        flexDirection: "row",
        alignItems: "stretch",
        flexShrink: 0,
        backgroundColor: subtle(),
        borderTopWidth: 1,
        borderTopColor: border(),
        zIndex: 10,
      };
    },
    footerCellStyle(
      width: number,
      align: ToneVirtualGridAlign,
      numeric: boolean,
      pinned: boolean,
      left: number | undefined,
      edge: "start" | "end" | undefined,
      utility = false
    ): ViewStyle {
      return {
        width,
        height: VIRTUAL_GRID_FOOTER_HEIGHT,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: utility ? 0 : 12,
        justifyContent: utility ? "center" : align === "right" ? "flex-end" : align === "center" ? "center" : "flex-start",
        overflow: "hidden",
        backgroundColor: subtle(),
        zIndex: pinned ? 12 : 1,
        position: "relative",
        ...(pinned ? { left: left ?? 0 } : {}),
        ...(edge === "start"
          ? { borderLeftWidth: 1, borderLeftColor: borderStrong() }
          : edge === "end"
            ? { borderRightWidth: 1, borderRightColor: borderStrong() }
            : {}),
      };
    },
    footerTextStyle(align: ToneVirtualGridAlign, numeric: boolean): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 600,
        lineHeight: 18,
        color: toneColor("tone-ink"),
        textAlign: align,
        numberOfLines: 1,
        flexShrink: 1,
        ...(numeric ? { fontVariant: ["tabular-nums"] as const } : {}),
      };
    },
    emptyCardStyle(height: number): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        minHeight: Math.min(height, 260),
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: 24,
        backgroundColor: surfaceBackground(),
        borderWidth: 1,
        borderColor: border(),
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowCard,
      };
    },
    get emptyIconWrapStyle(): ViewStyle {
      return {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m.radii.md,
        backgroundColor: subtle(),
      };
    },
    get emptyTitleStyle(): TextStyle {
      return {
        fontSize: m.text.base,
        fontWeight: 600,
        lineHeight: 22,
        color: toneColor("tone-ink"),
        textAlign: "center",
      };
    },
    get emptyDescriptionStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: 18,
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
      };
    },
    skeletonSurfaceStyle(height: number): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        height,
        overflow: "hidden",
        backgroundColor: surfaceBackground(),
        borderWidth: 1,
        borderColor: border(),
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
      };
    },
    get skeletonHeaderStyle(): ViewStyle {
      return {
        width: "100%",
        height: VIRTUAL_GRID_HEADER_HEIGHT,
        flexDirection: "row",
        alignItems: "center",
        flexShrink: 0,
        backgroundColor: subtle(),
        borderBottomWidth: 1,
        borderBottomColor: border(),
      };
    },
    skeletonRowStyle(height: number): ViewStyle {
      return {
        width: "100%",
        height,
        flexDirection: "row",
        alignItems: "center",
        flexShrink: 0,
        borderBottomWidth: 1,
        borderBottomColor: borderSubtle(),
      };
    },
    skeletonCellStyle(width: number, utility = false): ViewStyle {
      return {
        width,
        height: "100%",
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: utility ? 0 : 12,
        justifyContent: utility ? "center" : "flex-start",
      };
    },
    mobileWrapStyle(height: number): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        height,
        flexDirection: "column",
        gap: 10,
      };
    },
    get mobileSelectBarStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 4,
      };
    },
    get mobileSelectCountStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    mobileListStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        minHeight: 0,
        width: "100%",
      };
    },
    mobileCardStyle(selected: boolean, clickable: boolean): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        padding: 14,
        gap: 10,
        backgroundColor: selected ? toneColor("tone-bg-selected") : surfaceBackground(),
        borderWidth: 1,
        borderColor: selected ? toneColor("tone-primary") : border(),
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowCard,
        ...(clickable
          ? transitionStyle(axis, "background-color", { durationMs: 110 })
          : {}),
      };
    },
    mobileCardHoverStyle(selected: boolean): ViewStyle {
      return { backgroundColor: selected ? toneColor("tone-bg-selected") : toneColor("tone-bg-hover") };
    },
    get mobileCardFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get mobileCardHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: borderSubtle(),
      };
    },
    get mobileCardTitleWrapStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get mobileCardTitleStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 600,
        lineHeight: 18,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    get mobileCardMetaStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
      };
    },
    get mobileCardFieldsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: 10,
        rowGap: 8,
      };
    },
    get mobileCardFieldStyle(): ViewStyle {
      return {
        width: "47%",
        minWidth: 0,
        gap: 2,
      };
    },
    get mobileCardLabelStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: 18,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    mobileCardValueStyle(numeric: boolean): TextStyle {
      return {
        fontSize: m.text.xs,
        lineHeight: 16,
        color: toneColor("tone-ink-secondary"),
        numberOfLines: 1,
        ...(numeric ? { fontVariant: ["tabular-nums"] as const } : {}),
      };
    },
    get mobileCardExpandStyle(): ViewStyle {
      return {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m.radii.md,
      };
    },
    get mobileCardExpandHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get mobileCardSubRowStyle(): ViewStyle {
      return {
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: borderSubtle(),
      };
    },
    skeletonCardStyle(): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        padding: 14,
        gap: 10,
        backgroundColor: surfaceBackground(),
        borderWidth: 1,
        borderColor: border(),
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
      };
    },
    get skeletonCardHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: borderSubtle(),
      };
    },
    get skeletonCardFieldsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: 12,
        rowGap: 8,
      };
    },
    get skeletonCardFieldStyle(): ViewStyle {
      return { width: "47%", gap: 5 };
    },
    selectionDockStyle(bottom: number): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        bottom,
        alignItems: "center",
        pointerEvents: "box-none",
        zIndex: 30,
      };
    },
    get selectionBarWrapStyle(): ViewStyle {
      return { pointerEvents: "auto" };
    },
  };
}
