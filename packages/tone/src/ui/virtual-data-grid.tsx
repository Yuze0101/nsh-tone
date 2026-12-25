/**
 * ToneVirtualDataGrid — Tone's virtualized data grid adapted to NSH.
 *
 * Desktop: one horizontal `Scroll` wraps a 36pt header row, a native
 * virtualized vertical `List` of 40pt rows (with optional measured inline
 * sub-rows) and an optional 36pt summary footer. Left/right pinned columns
 * (selection/expand utilities included) stay in place by offsetting each
 * pinned cell with the horizontal scroll offset. The toolbar adds search,
 * active filter chips, column filters, column visibility, sorting, resizing,
 * pinning, row selection with `ToneFloatingBar` and skeleton/empty states.
 *
 * Narrow containers (< 768pt or < 560pt container, or `forceMobile`) switch
 * to a virtualized card `List` with select-all, expandable details, optional
 * custom card rendering and `hideOnMobile` columns.
 */
import {
  cleanup,
  computed,
  effect,
  List,
  locale as nshLocale,
  PanResponder,
  Scroll,
  signal,
  Text,
  View,
  windowSize,
  type KeyEvent,
  type ListRef,
  type PressEvent,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { read, toneColor, type Live } from "../looks";
import {
  clampVirtualGridColumnWidth,
  formatVirtualGridNumber,
  nextVirtualGridSort,
  resolveVirtualGridColumnWidth,
  resolveVirtualGridCopy,
  resolveVirtualGridFilterSummary,
  resolveVirtualGridFilteredRows,
  resolveVirtualGridInitialSort,
  resolveVirtualGridPinning,
  resolveVirtualGridRowId,
  sortVirtualGridRows,
  stringifyVirtualGridValue,
  toggleVirtualGridPin,
  virtualDataGridLook,
  virtualGridColumnLabel,
  virtualGridColumnValue,
  VIRTUAL_GRID_COMPACT_BREAKPOINT,
  VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH,
  VIRTUAL_GRID_DEFAULT_HEIGHT,
  VIRTUAL_GRID_DEFAULT_MOBILE_CARD_HEIGHT,
  VIRTUAL_GRID_DEFAULT_ROW_HEIGHT,
  VIRTUAL_GRID_DEFAULT_SKELETON_ROWS,
  VIRTUAL_GRID_EXPAND_WIDTH,
  VIRTUAL_GRID_FOOTER_HEIGHT,
  VIRTUAL_GRID_HEADER_HEIGHT,
  VIRTUAL_GRID_MOBILE_BREAKPOINT,
  VIRTUAL_GRID_SELECT_WIDTH,
  type ToneVirtualGridAlign,
  type ToneVirtualGridColumn,
  type ToneVirtualGridCopy,
  type ToneVirtualGridInitialSort,
  type ToneVirtualGridPinning,
  type ToneVirtualGridRow,
  type ToneVirtualGridSort,
} from "../looks";
import { ToneButton } from "./button";
import { ToneCheckbox } from "./checkbox";
import { ToneFloatingBar } from "./floating-bar";
import { ToneIcon } from "../icons";
import { ToneInput } from "./input";
import { TonePopover } from "./popover";
import { ToneSkeleton } from "./skeleton";

export type {
  ToneVirtualGridAlign,
  ToneVirtualGridColumn,
  ToneVirtualGridCopy,
  ToneVirtualGridFilterOption,
  ToneVirtualGridInitialSort,
  ToneVirtualGridPinning,
  ToneVirtualGridPinningPosition,
  ToneVirtualGridRow,
  ToneVirtualGridSort,
} from "../looks";
export {
  clampVirtualGridColumnWidth,
  compareVirtualGridValues,
  formatVirtualGridNumber,
  nextVirtualGridSort,
  resolveVirtualGridColumnWidth,
  resolveVirtualGridCopy,
  resolveVirtualGridFilterSummary,
  resolveVirtualGridFilteredRows,
  resolveVirtualGridPinning,
  resolveVirtualGridRowId,
  sortVirtualGridRows,
  stringifyVirtualGridValue,
  toggleVirtualGridPin,
  virtualGridColumnLabel,
  virtualGridColumnValue,
  virtualGridColumnsWidth,
} from "../looks";

type GridRowData = Record<string, unknown>;
type GridColumn = ToneVirtualGridColumn<GridRowData>;

export interface ToneVirtualDataGridProps<TData extends Record<string, unknown> = Record<string, unknown>> {
  /** Row data. */
  data: TData[];
  /** Column definitions. */
  columns: ReadonlyArray<ToneVirtualGridColumn<TData>>;
  /** Stable row id resolver (defaults to `row.id`, then index). */
  getRowId?: (row: TData, index: number) => string;
  /** Desktop grid height in points (default 440). */
  height?: number;
  /** Base row height in points (default 40). */
  rowHeight?: number;
  /** Estimated expanded sub-row height in points (default 120). */
  subRowHeight?: number;
  /** Estimated mobile card height in points (default 118). */
  mobileCardHeight?: number;
  /** Virtualization overscan row count hint (default 10). */
  overscan?: number;
  /** Enable global toolbar search (default true). */
  enableFiltering?: boolean;
  /** Enable per-column filters; auto-on when a column is filterable or has options. */
  enableColumnFilters?: boolean;
  /** Enable column sorting (default true). */
  enableSorting?: boolean;
  /** Enable interactive column resizing (default true). */
  enableResizing?: boolean;
  /** Enable left/right column pinning (default true). */
  enablePinning?: boolean;
  /** Show the toolbar Columns visibility popover (default false). */
  enableColumnVisibility?: boolean;
  /** Initial column visibility map (`false` hides a column). */
  initialColumnVisibility?: Record<string, boolean>;
  /** Initial sorting state (`[{ id, desc? }]`). */
  initialSorting?: ReadonlyArray<ToneVirtualGridInitialSort>;
  /** Initial sticky pinned column ids (supports `left`/`right` or `start`/`end`). */
  initialPinning?: ToneVirtualGridPinning;
  /** Enable multi-row checkbox selection with pinned checkbox column and floating bar. */
  selectable?: boolean;
  /** Controlled selected row ids. */
  selectedRowIds?: string[];
  /** Uncontrolled initial selected row ids. */
  defaultSelectedRowIds?: string[];
  /** Fired whenever row selection changes. */
  onSelectionChange?: (ids: string[]) => void;
  /** Action buttons for the floating selection bar. */
  bulkActions?: (selectedIds: string[], clear: () => void) => unknown;
  /** Expandable detail panel beneath a row. */
  renderSubRow?: (row: TData) => unknown;
  /** Initially expanded row ids. */
  defaultExpandedRowIds?: string[];
  /** Show the summary footer row (auto-on when any column has `footer`). */
  showFooter?: boolean;
  /** Render skeleton rows/cards while loading. */
  loading?: boolean;
  /** Number of skeleton placeholder rows/cards while loading (default 8). */
  skeletonRows?: number;
  /** Search field placeholder override. */
  searchPlaceholder?: string;
  /** Row click handler. */
  onRowClick?: (row: TData) => void;
  /** Custom mobile card renderer. */
  mobileCardRender?: (row: TData, index: number) => unknown;
  /** Force mobile card layout (`true`) or desktop table (`false`). */
  forceMobile?: boolean;
  /** Optional toolbar right slot. */
  toolbarRight?: unknown;
  /** Empty-state title override. */
  emptyTitle?: string;
  /** Empty-state description override. */
  emptyDescription?: string;
  /** UI locale (`en`/`zh`); defaults to NSH locale. */
  locale?: string;
  /** Root id and testID prefix. */
  testID?: string;
  class?: string;
  className?: string;
  style?: Live<ViewStyle | undefined>;
}

interface GridDesktopRowProps {
  item: () => ToneVirtualGridRow<GridRowData>;
  index: () => number;
  rowsCount: () => number;
  focusedIndex: () => number;
  hoveredId: () => string | null;
  setHoveredId: (id: string | null) => void;
  expandedIds: () => Set<string>;
  selectedIds: () => Set<string>;
  offsetX: () => number;
  rightOffset: () => number;
  orderedColumns: () => GridColumn[];
  orderedStartCount: () => number;
  orderedEndCount: () => number;
  columnWidths: () => Record<string, number>;
  rowHeight: number;
  contentWidth: () => number;
  selectable: () => boolean;
  hasSubRows: () => boolean;
  renderSubRow?: (row: GridRowData) => unknown;
  onRowClick?: (row: GridRowData) => void;
  onCellFocus: (index: number) => void;
  focusRow: (index: number) => void;
  onToggleSelect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  registerRow: (id: string, node: ViewRef) => void;
  unregisterRow: (id: string, node?: ViewRef) => void;
  copy: () => ToneVirtualGridCopy;
  look: ReturnType<typeof virtualDataGridLook>;
  base: (suffix?: string) => string | undefined;
  pageStep: () => number;
}

function cellContent(
  col: GridColumn,
  row: GridRowData,
  originalIndex: number,
  look: ReturnType<typeof virtualDataGridLook>,
  numeric: boolean,
  align: ToneVirtualGridAlign,
  footer = false
) {
  const raw = virtualGridColumnValue(col, row, originalIndex);
  const custom = col.cell ? col.cell(row, raw) : undefined;
  const content = col.cell ? (custom === undefined || custom === null ? "—" : custom) : stringifyVirtualGridValue(raw, "—");
  if (typeof content === "string" || typeof content === "number") {
    return (
      <Text style={footer ? look.footerTextStyle(align, numeric) : look.cellTextStyle(align, numeric)}>
        {String(content)}
      </Text>
    );
  }
  return content as never;
}

function GridDesktopRow(props: GridDesktopRowProps) {
  const look = props.look;
  const rowNode = signal<ViewRef>();
  const selfFocused = signal(false);
  const row = () => props.item().row;
  const rowId = () => props.item().id;
  const viewIndex = () => props.index();
  const selected = () => props.selectedIds().has(rowId());
  const hovered = () => props.hoveredId() === rowId();
  const expanded = () => props.expandedIds().has(rowId());
  const rowBg = () => look.rowBackground(selected(), hovered());
  let registeredId = "";
  let registeredNode: ViewRef | undefined;

  effect(() => {
    const id = rowId();
    const node = rowNode();
    if (registeredId && (registeredId !== id || registeredNode !== node)) {
      props.unregisterRow(registeredId, registeredNode);
      registeredId = "";
    }
    if (node) {
      registeredId = id;
      registeredNode = node;
      props.registerRow(id, node);
    }
  });
  cleanup(() => {
    if (registeredId) props.unregisterRow(registeredId, registeredNode);
  });

  const firstDataCellLeft = () => {
    const offset = props.offsetX();
    if (props.selectable()) return offset + VIRTUAL_GRID_SELECT_WIDTH + (props.hasSubRows() ? VIRTUAL_GRID_EXPAND_WIDTH : 0);
    if (props.hasSubRows()) return offset + VIRTUAL_GRID_EXPAND_WIDTH;
    return offset;
  };

  const cellFor = (col: GridColumn, indexInOrdered: number, ordered: GridColumn[]) => {
    const widths = props.columnWidths();
    const width = widths[col.id] ?? col.size ?? VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH;
    const align: ToneVirtualGridAlign = col.align ?? (col.numeric ? "right" : "left");
    const numeric = !!col.numeric;
    // Pinning is communicated through orderedColumns ordering + rightOffset /
    // offsetX: a pinned start cell is the first data columns, pinned end the
    // last; determine which by where the column sits relative to the middle.
    const pinnedStartCount = props.orderedStartCount();
    const pinnedEndCount = props.orderedEndCount();
    const pinnedStart = indexInOrdered < pinnedStartCount;
    const pinnedEnd = indexInOrdered >= ordered.length - pinnedEndCount;
    const pinned = pinnedStart || pinnedEnd;
    const edge = (pinnedStart && indexInOrdered === pinnedStartCount - 1)
      ? "end" as const
      : (pinnedEnd && indexInOrdered === ordered.length - pinnedEndCount)
        ? "start" as const
        : undefined;
    const left = pinnedStart ? props.offsetX() : pinnedEnd ? props.rightOffset() : undefined;
    return (
      <View
        testID={props.base(`cell-${col.id}-${rowId()}`)}
        role="cell"
        style={look.cellStyle(width, props.rowHeight, align, numeric, pinned, left, edge, rowBg(), false)}
        onPress={() => {
          props.onCellFocus(viewIndex());
          const node = rowNode();
          if (node) node.focus();
          if (props.onRowClick) props.onRowClick(row());
        }}
      >
        {cellContent(col, row(), props.item().index, look, numeric, align)}
      </View>
    );
  };

  return (
    <View style={look.gridRowWrapStyle(props.contentWidth())}>
      <View
        testID={props.base(`row-${rowId()}`)}
        role="row"
        focusable
        ref={(node) => {
          if (node) rowNode.set(node);
        }}
        style={look.rowStyle(props.rowHeight, selected(), hovered())}
        focusVisibleStyle={look.rowFocusStyle}
        onMouseEnter={() => props.setHoveredId(rowId())}
        onMouseLeave={() => {
          if (props.hoveredId() === rowId()) props.setHoveredId(null);
        }}
        onFocus={() => {
          selfFocused.set(true);
          props.onCellFocus(viewIndex());
        }}
        onBlur={() => selfFocused.set(false)}
        onKeyDown={(e: KeyEvent) => {
          if (e.isComposing || !selfFocused()) return;
          const idx = viewIndex();
          const count = props.rowsCount();
          if (e.key === "ArrowDown") props.focusRow(idx + 1);
          else if (e.key === "ArrowUp") props.focusRow(idx - 1);
          else if (e.key === "Home") props.focusRow(0);
          else if (e.key === "End") props.focusRow(count - 1);
          else if (e.key === "PageDown") props.focusRow(idx + props.pageStep());
          else if (e.key === "PageUp") props.focusRow(idx - props.pageStep());
          else if (e.key === "ArrowRight" && props.hasSubRows() && !expanded()) props.onToggleExpand(rowId());
          else if (e.key === "ArrowLeft" && props.hasSubRows() && expanded()) props.onToggleExpand(rowId());
          else if (e.key === "Enter") {
            if (props.onRowClick) props.onRowClick(row());
            else if (props.hasSubRows()) props.onToggleExpand(rowId());
          } else if (e.key === " " || e.key === "Spacebar") {
            if (props.selectable()) props.onToggleSelect(rowId());
            else if (props.onRowClick) props.onRowClick(row());
          }
        }}
      >
        {props.selectable() ? (
          <View
            role="cell"
            style={look.cellStyle(VIRTUAL_GRID_SELECT_WIDTH, props.rowHeight, "center", false, true, props.offsetX(), undefined, rowBg(), true)}
          >
            <ToneCheckbox
              testID={props.base(`check-${rowId()}`)}
              size="sm"
              checked={selected()}
              focusable={false}
              accessibilityLabel={props.copy().selectRow(viewIndex() + 1)}
              onCheckedChange={() => props.onToggleSelect(rowId())}
            />
          </View>
        ) : null}
        {props.hasSubRows() ? (
          <View
            role="cell"
            style={look.cellStyle(VIRTUAL_GRID_EXPAND_WIDTH, props.rowHeight, "center", false, true, props.offsetX(), undefined, rowBg(), true)}
          >
            <View
              testID={props.base(`expand-${rowId()}`)}
              role="button"
              accessible
              accessibilityLabel={props.copy().toggleDetails}
              accessibilityState={{ expanded: expanded() }}
              onPress={() => props.onToggleExpand(rowId())}
              style={look.expandButtonStyle}
              hoverStyle={look.expandButtonHoverStyle}
              focusVisibleStyle={look.actionFocusStyle}
            >
              <ToneIcon
                name="chevron-right"
                size={14}
                tint={toneColor("tone-ink-muted")}
                style={look.expandIconStyle(expanded())}
              />
            </View>
          </View>
        ) : null}
        {props.orderedColumns().map((col, i, all) => cellFor(col, i, all))}
      </View>
      <If when={props.hasSubRows() && expanded()}>
        {() => (
          <View testID={props.base(`subrow-${rowId()}`)} style={look.subRowStyle(props.contentWidth())}>
            {(() => {
              const content = props.renderSubRow?.(row());
              if (content === undefined || content === null) return null;
              if (typeof content === "string" || typeof content === "number") {
                return <Text style={look.subRowTextStyle}>{String(content)}</Text>;
              }
              return content as never;
            })()}
          </View>
        )}
      </If>
    </View>
  );
}

/**
 * ToneVirtualDataGrid: Tone's virtualized data grid with desktop table and
 * mobile card modes, selection, sorting, filtering, pinning, resizing,
 * column visibility, expandable sub-rows, loading skeletons and empty states.
 */
export function ToneVirtualDataGrid<TData extends Record<string, unknown> = Record<string, unknown>>(
  props: ToneVirtualDataGridProps<TData>
) {
  const locale = () => read(props.locale) ?? props.locale ?? String(nshLocale() ?? "en");
  const copy = () => resolveVirtualGridCopy(locale());
  const isZh = () => locale().trim().toLowerCase().startsWith("zh");
  const base = (suffix?: string) => {
    if (props.testID) return suffix ? `${props.testID}-${suffix}` : props.testID;
    return suffix;
  };

  const look = virtualDataGridLook({ style: props.style });
  const containerWidth = signal(0);
  const scrollViewportWidth = signal(0);
  const rawOffsetX = signal(0);
  const focusedIndex = signal(0);
  const pendingFocusId = signal<string | null>(null);
  const hoveredId = signal<string | null>(null);
  const activeResize = signal<string | null>(null);
  const resizeStartWidth = signal(0);
  const resizeRefs = new Map<string, ViewRef>();
  const hoveringResize = signal<string | null>(null);
  const listRef = signal<ListRef | undefined>();
  const rowRefs = new Map<string, ViewRef>();

  // Selection and expansion.
  const internalSelected = signal<string[]>(props.defaultSelectedRowIds ?? []);
  const expandedIds = signal<Set<string>>(new Set(props.defaultExpandedRowIds ?? []));

  // Column state.
  const visibility = signal<Record<string, boolean>>({ ...(props.initialColumnVisibility ?? {}) });
  const sizing = signal<Record<string, number>>({});
  const columnSort = signal<ToneVirtualGridSort | null>(resolveVirtualGridInitialSort(props.initialSorting));
  const pinning = signal<{ start: string[]; end: string[] }>(resolveVirtualGridPinning(props.initialPinning));
  const globalFilter = signal("");
  const columnFilters = signal<Record<string, string | string[]>>({});

  // Layout.
  const height = () => props.height ?? VIRTUAL_GRID_DEFAULT_HEIGHT;
  const rowHeight = () => props.rowHeight ?? VIRTUAL_GRID_DEFAULT_ROW_HEIGHT;
  const mobileCardHeight = () => props.mobileCardHeight ?? VIRTUAL_GRID_DEFAULT_MOBILE_CARD_HEIGHT;
  const skeletonRows = () => Math.max(1, Math.min(24, Math.round(props.skeletonRows ?? VIRTUAL_GRID_DEFAULT_SKELETON_ROWS)));
  const hasSubRows = () => typeof props.renderSubRow === "function";
  const selectable = () => !!props.selectable;
  const isMobile = () => {
    if (props.forceMobile !== undefined) return props.forceMobile;
    if (windowSize().width < VIRTUAL_GRID_MOBILE_BREAKPOINT) return true;
    return containerWidth() > 0 && containerWidth() < VIRTUAL_GRID_COMPACT_BREAKPOINT;
  };

  const data = computed(() => props.data as unknown as GridRowData[]);
  const columns = computed(() => props.columns as unknown as ReadonlyArray<GridColumn>);
  const getRowId = () => props.getRowId as unknown as ((row: GridRowData, index: number) => string) | undefined;

  const enableFiltering = () => props.enableFiltering !== false;
  const enableSorting = () => props.enableSorting !== false;
  const enableResizing = () => props.enableResizing !== false;
  const enablePinning = () => props.enablePinning !== false;
  const enableColumnVisibility = () => props.enableColumnVisibility === true;
  const hasFooter = () => props.showFooter === true || columns().some((col) => col.footer !== undefined);
  const columnFiltersEnabled = () =>
    props.enableColumnFilters ??
    columns().some((col) => col.filterable === true || (col.filterOptions?.length ?? 0) > 0);
  const canFilterColumn = (col: GridColumn) =>
    columnFiltersEnabled() &&
    (col.filterable !== undefined ? col.filterable : props.enableColumnFilters === true || (col.filterOptions?.length ?? 0) > 0);
  const filterableColumns = computed(() => columns().filter((col) => canFilterColumn(col)));
  const canSort = (col: GridColumn) => enableSorting() && col.sortable !== false;
  const canResize = (col: GridColumn) => enableResizing() && col.resizable !== false;
  const canPin = (col: GridColumn) => enablePinning() && col.pinnable !== false;
  const canHide = (col: GridColumn) => enableColumnVisibility() && col.hideable !== false;
  const toggleableColumns = computed(() => columns().filter((col) => col.hideable !== false));

  const visibleDataColumns = computed(() => {
    const visible = columns().filter((col) => visibility()[col.id] !== false);
    if (visible.length > 0) return visible;
    return columns().slice(0, 1);
  });

  const ordered = computed(() => {
    const visible = visibleDataColumns();
    const visibleById = new Map(visible.map((col) => [col.id, col]));
    const pins = pinning();
    const start = pins.start.map((id) => visibleById.get(id)).filter((col): col is GridColumn => !!col);
    const end = pins.end.map((id) => visibleById.get(id)).filter((col): col is GridColumn => !!col);
    const startSet = new Set(start.map((col) => col.id));
    const endSet = new Set(end.map((col) => col.id));
    const middle = visible.filter((col) => !startSet.has(col.id) && !endSet.has(col.id));
    return { start, middle, end, all: [...start, ...middle, ...end] };
  });
  const orderedColumns = computed(() => ordered().all);

  const columnWidths = computed(() => {
    const out: Record<string, number> = {};
    const sizes = sizing();
    for (const col of orderedColumns()) out[col.id] = resolveVirtualGridColumnWidth(col, sizes);
    return out;
  });
  const utilityWidth = computed(
    () => (selectable() ? VIRTUAL_GRID_SELECT_WIDTH : 0) + (hasSubRows() ? VIRTUAL_GRID_EXPAND_WIDTH : 0)
  );
  const totalWidth = computed(() => {
    const widths = columnWidths();
    return orderedColumns().reduce((sum, col) => sum + (widths[col.id] ?? VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH), utilityWidth());
  });
  const viewportWidth = computed(() => scrollViewportWidth() || containerWidth());
  const contentWidth = computed(() => Math.max(viewportWidth(), totalWidth()));
  const maxOffset = computed(() => Math.max(0, totalWidth() - viewportWidth()));
  const offsetX = computed(() => Math.max(0, Math.min(rawOffsetX(), maxOffset())));
  const rightOffset = computed(() => offsetX() - maxOffset());
  const bodyHeight = computed(() =>
    Math.max(1, height() - VIRTUAL_GRID_HEADER_HEIGHT - (hasFooter() ? VIRTUAL_GRID_FOOTER_HEIGHT : 0))
  );

  // Rows.
  const filteredRows = computed(() =>
    resolveVirtualGridFilteredRows(
      data(),
      orderedColumns(),
      { query: globalFilter(), columnFilters: columnFilters() },
      getRowId()
    )
  );
  const viewRows = computed(() => sortVirtualGridRows(filteredRows(), orderedColumns(), columnSort()));
  const totalCount = computed(() => data().length);
  const filteredCount = computed(() => filteredRows().length);
  const allRowIds = computed(() => {
    const ids: string[] = [];
    data().forEach((row, index) => ids.push(resolveVirtualGridRowId(row, index, getRowId())));
    return ids;
  });
  const validSelectedIds = computed(() => {
    const valid = new Set(allRowIds());
    const raw = props.selectedRowIds !== undefined ? props.selectedRowIds : internalSelected();
    return raw.filter((id) => valid.has(id));
  });
  const selectedSet = computed(() => new Set(validSelectedIds()));
  const selectedCount = computed(() => validSelectedIds().length);
  const filteredIds = computed(() => filteredRows().map((row) => row.id));
  const selectedFilteredCount = computed(() => {
    const selected = selectedSet();
    return filteredIds().reduce((acc, id) => acc + (selected.has(id) ? 1 : 0), 0);
  });
  const allFilteredSelected = computed(() => {
    const ids = filteredIds();
    return ids.length > 0 && selectedFilteredCount() === ids.length;
  });
  const someFilteredSelected = computed(() => {
    const count = selectedFilteredCount();
    return count > 0 && count < filteredIds().length;
  });
  const updateSelection = (next: string[]) => {
    if (props.selectedRowIds === undefined) internalSelected.set(next);
    props.onSelectionChange?.(next);
  };
  const toggleRowSelection = (id: string) => {
    const current = validSelectedIds();
    updateSelection(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };
  const toggleAllFiltered = (checked: boolean) => {
    const ids = filteredIds();
    const current = validSelectedIds();
    if (checked) {
      const set = new Set(current);
      updateSelection([...current, ...ids.filter((id) => !set.has(id))]);
    } else {
      const filteredSet = new Set(ids);
      updateSelection(current.filter((id) => !filteredSet.has(id)));
    }
  };
  const clearSelection = () => updateSelection([]);

  // Sorting, filtering, resizing, pinning, visibility, expansion.
  const toggleSort = (id: string) => columnSort.set(nextVirtualGridSort(columnSort(), id));
  const setColumnFilter = (id: string, value: string | string[] | undefined) => {
    const next = { ...columnFilters() };
    const empty = value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
    if (empty) delete next[id];
    else next[id] = value as string | string[];
    columnFilters.set(next);
  };
  const toggleFilterOption = (id: string, value: string, checked: boolean) => {
    const current = columnFilters()[id];
    const list = Array.isArray(current) ? current : [];
    const next = checked ? (list.includes(value) ? list : [...list, value]) : list.filter((v) => v !== value);
    setColumnFilter(id, next);
  };
  const clearAllFilters = () => {
    globalFilter.set("");
    columnFilters.set({});
  };
  const hasAnyFilter = () => {
    const cf = columnFilters();
    return globalFilter().trim().length > 0 || Object.keys(cf).some((key) => {
      const value = cf[key];
      return Array.isArray(value) ? value.length > 0 : String(value ?? "").trim().length > 0;
    });
  };
  const activeChips = computed(() => {
    const chips: Array<{ key: string; label: string; value: string; remove: () => void }> = [];
    const q = globalFilter().trim();
    if (q) {
      chips.push({
        key: "global",
        label: copy().filter,
        value: q,
        remove: () => globalFilter.set(""),
      });
    }
    const cf = columnFilters();
    for (const col of columns()) {
      const value = cf[col.id];
      if (value === undefined) continue;
      if (Array.isArray(value) && value.length === 0) continue;
      if (typeof value === "string" && value.trim().length === 0) continue;
      chips.push({
        key: col.id,
        label: virtualGridColumnLabel(col),
        value: resolveVirtualGridFilterSummary(col, value),
        remove: () => setColumnFilter(col.id, undefined),
      });
    }
    return chips;
  });
  const setColumnWidth = (col: GridColumn, next: number) => {
    const min = col.minSize ?? 84;
    const max = col.maxSize ?? 520;
    sizing.set({ ...sizing(), [col.id]: clampVirtualGridColumnWidth(next, min, max) });
  };
  const resetColumnWidth = (col: GridColumn) => {
    const next = { ...sizing() };
    delete next[col.id];
    sizing.set(next);
  };
  const cyclePin = (id: string) => {
    const next = toggleVirtualGridPin(pinning(), id);
    pinning.set({ start: next.start.filter((cid) => columns().some((c) => c.id === cid)), end: next.end.filter((cid) => columns().some((c) => c.id === cid)) });
  };
  const toggleVisibility = (col: GridColumn, checked: boolean) => {
    const next = { ...visibility() };
    if (checked) {
      next[col.id] = true;
    } else {
      if (visibleDataColumns().length <= 1) return;
      next[col.id] = false;
    }
    visibility.set(next);
  };
  const resetVisibility = () => visibility.set({});
  const hiddenCount = () => toggleableColumns().filter((col) => visibility()[col.id] === false).length;
  const recordRow = (id: string, node: ViewRef) => {
    rowRefs.set(id, node);
    if (pendingFocusId() === id) {
      pendingFocusId.set(null);
      node.focus();
    }
  };
  const unregisterRow = (id: string, node?: ViewRef) => {
    if (node === undefined || rowRefs.get(id) === node) rowRefs.delete(id);
  };
  const focusRow = (index: number) => {
    const rows = viewRows();
    if (rows.length === 0) return;
    const clamped = Math.max(0, Math.min(rows.length - 1, index));
    focusedIndex.set(clamped);
    const id = rows[clamped].id;
    const node = rowRefs.get(id);
    if (node) {
      pendingFocusId.set(null);
      node.focus();
    } else {
      pendingFocusId.set(id);
      listRef()?.scrollToIndex({ index: clamped, animated: false });
    }
  };
  const onCellFocus = (index: number) => {
    focusedIndex.set(Math.max(0, index));
  };
  const toggleExpanded = (id: string) => {
    const next = new Set(expandedIds());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    expandedIds.set(next);
  };
  const pageStep = () => Math.max(1, Math.floor(height() / Math.max(24, rowHeight())));

  // Keep the focused index within the current filtered rows.
  effect(() => {
    const count = viewRows().length;
    if (count === 0) return;
    if (focusedIndex() > count - 1) focusedIndex.set(count - 1);
  });

  // Close any open popovers on Escape via the trigger's own handlers only;
  // a global binding would steal Escape from inputs outside the grid.
  const registerListRef = (node: ListRef) => listRef.set(node);
  const footerRows = computed(() => viewRows().map((item) => item.row));

  const emptyTitle = () => {
    if (hasAnyFilter()) return copy().noMatchesTitle;
    return props.emptyTitle ?? copy().noDataTitle;
  };
  const emptyDescription = () => {
    if (hasAnyFilter()) return props.emptyDescription ?? copy().noMatchesDescription;
    return props.emptyDescription ?? copy().noDataDescription;
  };
  const resetFiltersButton = () => (
    <If when={hasAnyFilter()}>
      {() => (
        <ToneButton
          testID={base("reset-filters")}
          variant="secondary"
          size="sm"
          label={copy().resetFilters}
          onPress={clearAllFilters}
        />
      )}
    </If>
  );
  const emptyView = () => (
    <View
      testID={base("empty")}
      style={look.emptyCardStyle(height())}
      accessible
      accessibilityLabel={emptyTitle()}
    >
      <View style={look.emptyIconWrapStyle}>
        <ToneIcon
          name={hasAnyFilter() ? "search" : "layers"}
          size={20}
          tint={toneColor("tone-ink-muted")}
        />
      </View>
      <Text style={look.emptyTitleStyle}>{emptyTitle()}</Text>
      <If when={emptyDescription().length > 0}>
        {() => <Text style={look.emptyDescriptionStyle}>{emptyDescription()}</Text>}
      </If>
      {resetFiltersButton()}
    </View>
  );

  const skeletonDesktop = () => {
    const cols = orderedColumns();
    const widths = columnWidths();
    const count = skeletonRows();
    const headerCells = [
      ...(selectable() ? [VIRTUAL_GRID_SELECT_WIDTH] : []),
      ...(hasSubRows() ? [VIRTUAL_GRID_EXPAND_WIDTH] : []),
      ...cols.map((col) => widths[col.id] ?? VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH),
    ];
    return (
      <View
        testID={base("skeleton")}
        accessible
        accessibilityLabel={copy().loading}
        accessibilityState={{ busy: true }}
        style={look.skeletonSurfaceStyle(height())}
      >
        <View style={look.skeletonHeaderStyle}>
          {headerCells.map((width, index) => (
            <View style={look.skeletonCellStyle(width, hasSubRows() ? index === 0 && selectable() : false)}>
              <ToneSkeleton width={index % 2 === 0 ? "52%" : "38%"} height={10} radius="sm" />
            </View>
          ))}
        </View>
        {Array.from({ length: count }, (_, rowIndex) => (
          <View testID={base(`skeleton-row-${rowIndex}`)} style={look.skeletonRowStyle(rowHeight())}>
            {headerCells.map((width, colIndex) => (
              <View style={look.skeletonCellStyle(width, (selectable() && colIndex === 0) || (hasSubRows() && colIndex === (selectable() ? 1 : 0)))}>
                <ToneSkeleton
                  width={(rowIndex + colIndex) % 3 === 0 ? "60%" : (rowIndex + colIndex) % 3 === 1 ? "80%" : "50%"}
                  height={10}
                  radius="sm"
                />
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  };

  const skeletonMobile = () => {
    const count = Math.min(skeletonRows(), 4);
    return (
      <View
        testID={base("skeleton")}
        accessible
        accessibilityLabel={copy().loading}
        accessibilityState={{ busy: true }}
        style={{ ...look.mobileWrapStyle(height()), overflow: "hidden" }}
      >
        {Array.from({ length: count }, (_, rowIndex) => (
          <View testID={base(`skeleton-row-${rowIndex}`)} style={look.skeletonCardStyle()}>
            <View style={look.skeletonCardHeaderStyle}>
              <ToneSkeleton width={rowIndex % 2 === 0 ? "46%" : "58%"} height={12} radius="sm" />
              <ToneSkeleton width={28} height={10} radius="sm" />
            </View>
            <View style={look.skeletonCardFieldsStyle}>
              {Array.from({ length: 4 }, (_, fieldIndex) => (
                <View style={look.skeletonCardFieldStyle}>
                  <ToneSkeleton width="42%" height={8} radius="sm" />
                  <ToneSkeleton width={fieldIndex % 2 === 0 ? "72%" : "54%"} height={11} radius="sm" />
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    );
  };


  const resizeHandlers = (col: GridColumn) =>
    PanResponder.create({
      onPanResponderGrant: () => {
        const current = columns().find((candidate) => candidate.id === col.id) ?? col;
        resizeStartWidth.set(columnWidths()[current.id] ?? current.size ?? VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH);
        activeResize.set(current.id);
      },
      onPanResponderMove: (_e, g) => {
        const current = columns().find((candidate) => candidate.id === col.id) ?? col;
        setColumnWidth(current, resizeStartWidth() + g.dx);
      },
      onPanResponderRelease: () => activeResize.set(null),
      onPanResponderTerminate: () => activeResize.set(null),
      onPanResponderTerminationRequest: () => false,
    }).panHandlers;

  const onResizeKey = (e: KeyEvent, col: GridColumn) => {
    if (e.isComposing) return;
    const current = columns().find((candidate) => candidate.id === col.id) ?? col;
    const cur = columnWidths()[current.id] ?? current.size ?? VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const dir = e.key === "ArrowRight" ? 1 : -1;
      const step = e.modifiers?.shift ? 32 : 8;
      setColumnWidth(current, cur + dir * step);
      setTimeout(() => resizeRefs.get(current.id)?.focus(), 0);
    } else if (e.key === "Home" || e.key === "0") {
      resetColumnWidth(current);
      setTimeout(() => resizeRefs.get(current.id)?.focus(), 0);
    }
  };

  const filterPopover = (col: GridColumn) => {
    const label = virtualGridColumnLabel(col);
    const currentValue = () => columnFilters()[col.id];
    const active = () => {
      const value = currentValue();
      return Array.isArray(value) ? value.length > 0 : String(value ?? "").trim().length > 0;
    };
    const currentText = () => {
      const value = currentValue();
      return typeof value === "string" ? value : "";
    };
    return (
      <TonePopover
        testID={base(`filter-popover-${col.id}`)}
        width={236}
        placement="bottom"
        align="end"
        offset={6}
        style={{ padding: 0 }}
        trigger={
          <ToneButton
            testID={base(`filter-${col.id}`)}
            variant="ghost"
            size="icon-xs"
            icon="sliders-horizontal"
            selected={active()}
            accessibilityLabel={`${copy().filterColumn}: ${label}`}
            style={{ width: 18, height: 18, minWidth: 18, paddingHorizontal: 0 }}
          />
        }
      >
        <View style={look.popoverBodyStyle}>
          <View style={look.popoverHeadStyle}>
            <Text style={look.popoverTitleStyle}>{label}</Text>
            <If when={active()}>
              {() => (
                <ToneButton
                  testID={base(`filter-clear-${col.id}`)}
                  variant="link"
                  size="xs"
                  label={copy().clear}
                  onPress={() => setColumnFilter(col.id, undefined)}
                />
              )}
            </If>
          </View>
          <If when={(col.filterOptions?.length ?? 0) > 0}>
            {() => (
              <View style={{ gap: 2 }}>
                {(col.filterOptions ?? []).map((opt) => {
                  const selected = () => {
                    const value = currentValue();
                    return Array.isArray(value) && value.includes(opt.value);
                  };
                  return (
                    <View style={look.filterOptionRowStyle}>
                      <ToneCheckbox
                        testID={base(`filter-opt-${col.id}-${opt.value}`)}
                        size="sm"
                        label={opt.label}
                        checked={selected()}
                        onCheckedChange={(checked) => toggleFilterOption(col.id, opt.value, checked)}
                      />
                    </View>
                  );
                })}
              </View>
            )}
          </If>
          <If when={(col.filterOptions?.length ?? 0) === 0}>
            {() => (
              <ToneInput
                testID={base(`filter-input-${col.id}`)}
                size="sm"
                value={currentText()}
                placeholder={copy().filterPlaceholder(label)}
                clearable
                accessibilityLabel={`${copy().filterColumn}: ${label}`}
                onClear={() => setColumnFilter(col.id, undefined)}
                onChange={(e) => setColumnFilter(col.id, e.value)}
              />
            )}
          </If>
        </View>
      </TonePopover>
    );
  };

  const footerContent = (col: GridColumn, align: ToneVirtualGridAlign, numeric: boolean) => {
    const value =
      typeof col.footer === "function"
        ? (col.footer as (rows: ReadonlyArray<GridRowData>) => unknown)(footerRows())
        : col.footer;
    if (typeof value === "string" || typeof value === "number") {
      return <Text style={look.footerTextStyle(align, numeric)}>{String(value)}</Text>;
    }
    if (value === undefined || value === null) return null;
    return value as never;
  };

  const footerCell = (col: GridColumn, indexInOrdered: number, all: GridColumn[]) => {
    const width = columnWidths()[col.id] ?? col.size ?? VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH;
    const align: ToneVirtualGridAlign = col.align ?? (col.numeric ? "right" : "left");
    const numeric = !!col.numeric;
    const startCount = ordered().start.length;
    const endCount = ordered().end.length;
    const pinnedStart = indexInOrdered < startCount;
    const pinnedEnd = indexInOrdered >= all.length - endCount;
    const edge = pinnedStart && indexInOrdered === startCount - 1
      ? "end" as const
      : pinnedEnd && indexInOrdered === all.length - endCount
        ? "start" as const
        : undefined;
    const left = pinnedStart ? offsetX() : pinnedEnd ? rightOffset() : undefined;
    return (
      <View
        testID={base(`footer-${col.id}`)}
        role="cell"
        style={look.footerCellStyle(width, align, numeric, pinnedStart || pinnedEnd, left, edge, false)}
      >
        {col.footer !== undefined ? footerContent(col, align, numeric) : null}
      </View>
    );
  };

  const toolbar = () => (
    <View testID={base("toolbar")} style={look.toolbarStyle}>
      <View style={look.toolbarMainStyle}>
        <If when={enableFiltering()}>
          {() => (
            <View
              style={look.searchWrapStyle(isMobile())}
              onKeyDown={(e: KeyEvent) => {
                if (e.key === "Escape" && !e.isComposing && globalFilter().length > 0) {
                  globalFilter.set("");
                }
              }}
            >
              <ToneInput
                testID={base("search")}
                size="sm"
                value={globalFilter()}
                leadingIcon="search"
                clearable
                placeholder={
                  props.searchPlaceholder ??
                  copy().filterRowsPlaceholder(formatVirtualGridNumber(filteredCount(), locale()))
                }
                accessibilityLabel={copy().filterAria}
                onClear={() => globalFilter.set("")}
                onChange={(e) => globalFilter.set(e.value)}
              />
            </View>
          )}
        </If>
        <If when={isMobile() && columnFiltersEnabled() && filterableColumns().length > 0}>
          {() => (
            <TonePopover
              testID={base("filters-popover")}
              width={244}
              placement="bottom"
              align="start"
              offset={8}
              style={{ padding: 0 }}
              trigger={
                <ToneButton
                  testID={base("filters-button")}
                  variant="secondary"
                  size="sm"
                  icon="sliders-horizontal"
                  label={copy().filters}
                />
              }
            >
              <View style={look.popoverBodyStyle}>
                <Text style={look.popoverTitleStyle}>{copy().columnFilters}</Text>
                {filterableColumns().map((col) => {
                  const label = virtualGridColumnLabel(col);
                  const currentValue = () => columnFilters()[col.id];
                  const active = () => {
                    const value = currentValue();
                    return Array.isArray(value) ? value.length > 0 : String(value ?? "").trim().length > 0;
                  };
                  return (
                    <View style={{ gap: 4 }}>
                      <View style={look.popoverHeadStyle}>
                        <Text style={look.popoverTitleStyle}>{label}</Text>
                        <If when={active()}>
                          {() => (
                            <ToneButton
                              variant="link"
                              size="xs"
                              label={copy().clear}
                              onPress={() => setColumnFilter(col.id, undefined)}
                            />
                          )}
                        </If>
                      </View>
                      <If when={(col.filterOptions?.length ?? 0) > 0}>
                        {() => (
                          <View style={{ gap: 2 }}>
                            {(col.filterOptions ?? []).map((opt) => {
                              const checked = () => {
                                const value = currentValue();
                                return Array.isArray(value) && value.includes(opt.value);
                              };
                              return (
                                <View style={look.filterOptionRowStyle}>
                                  <ToneCheckbox
                                    testID={base(`filters-opt-${col.id}-${opt.value}`)}
                                    size="sm"
                                    label={opt.label}
                                    checked={checked()}
                                    onCheckedChange={(next) => toggleFilterOption(col.id, opt.value, next)}
                                  />
                                </View>
                              );
                            })}
                          </View>
                        )}
                      </If>
                      <If when={(col.filterOptions?.length ?? 0) === 0}>
                        {() => (
                          <ToneInput
                            testID={base(`filters-input-${col.id}`)}
                            size="sm"
                            value={typeof currentValue() === "string" ? String(currentValue() ?? "") : ""}
                            placeholder={copy().filterPlaceholder(label)}
                            clearable
                            accessibilityLabel={`${copy().filterColumn}: ${label}`}
                            onClear={() => setColumnFilter(col.id, undefined)}
                            onChange={(e) => setColumnFilter(col.id, e.value)}
                          />
                        )}
                      </If>
                    </View>
                  );
                })}
              </View>
            </TonePopover>
          )}
        </If>
        <Text testID={base("count")} style={look.countTextStyle}>
          {props.loading
            ? copy().loading
            : filteredCount() === totalCount()
              ? `${formatVirtualGridNumber(filteredCount(), locale())} ${copy().rows}`
              : `${formatVirtualGridNumber(filteredCount(), locale())} / ${formatVirtualGridNumber(totalCount(), locale())} ${copy().rows}`}
        </Text>
      </View>
      <View style={look.toolbarActionsStyle}>
        <If when={enableColumnVisibility() && toggleableColumns().length > 0}>
          {() => (
            <TonePopover
              testID={base("columns-popover")}
              width={220}
              placement="bottom"
              align="end"
              offset={8}
              style={{ padding: 8 }}
              trigger={
                <ToneButton
                  testID={base("columns-button")}
                  variant="secondary"
                  size="sm"
                  icon="sliders-horizontal"
                  label={copy().columns}
                />
              }
            >
              <View style={{ gap: 6 }}>
                <View style={look.popoverHeadStyle}>
                  <Text style={look.popoverTitleStyle}>{copy().visibleColumns}</Text>
                  <If when={hiddenCount() > 0}>
                    {() => (
                      <ToneButton
                        testID={base("columns-reset")}
                        variant="link"
                        size="xs"
                        label={copy().reset}
                        onPress={resetVisibility}
                      />
                    )}
                  </If>
                </View>
                <View style={{ gap: 2 }}>
                  {toggleableColumns().map((col) => {
                    const visible = () => visibility()[col.id] !== false;
                    const lastVisible = () => visible() && visibleDataColumns().length <= 1;
                    return (
                      <View style={look.filterOptionRowStyle}>
                        <ToneCheckbox
                          testID={base(`column-toggle-${col.id}`)}
                          label={virtualGridColumnLabel(col)}
                          checked={visible()}
                          disabled={lastVisible()}
                          onCheckedChange={(checked) => toggleVisibility(col, checked)}
                        />
                      </View>
                    );
                  })}
                </View>
              </View>
            </TonePopover>
          )}
        </If>
        <If when={props.toolbarRight !== undefined}>{() => (props.toolbarRight as never)}</If>
      </View>
    </View>
  );

  const activeFiltersBar = () => (
    <If when={activeChips().length > 0}>
      {() => (
        <View testID={base("active-filters")} style={look.filterBarStyle}>
          <Text style={look.filterBarLabelStyle}>{copy().activeFilters}</Text>
          {activeChips().map((chip) => (
            <View testID={base(`filter-chip-${chip.key}`)} style={look.filterChipStyle}>
              <Text testID={base(`filter-chip-text-${chip.key}`)} style={look.filterChipValueStyle}>{`${chip.label}: ${chip.value}`}</Text>
              <View
                testID={base(`filter-chip-remove-${chip.key}`)}
                role="button"
                focusable
                accessible
                accessibilityLabel={copy().removeFilter(chip.label)}
                onPress={chip.remove}
                style={look.filterChipRemoveStyle}
                hoverStyle={look.filterChipRemoveHoverStyle}
                focusVisibleStyle={look.chipRemoveFocusStyle}
              >
                <ToneIcon name="x" size={10} tint={look.chipIconTint()} />
              </View>
            </View>
          ))}
          <ToneButton
            testID={base("clear-filters")}
            variant="link"
            size="xs"
            label={copy().reset}
            onPress={clearAllFilters}
          />
        </View>
      )}
    </If>
  );

  const desktopBody = () => (
    <View testID={base("surface")} style={look.surfaceStyle(height())}>
      <Scroll
        testID={base("hscroll")}
        horizontal
        scrollbar={false}
        style={{ width: "100%", height: "100%" }}
        onLayout={(e) => {
          if (e.bounds.size.width > 0) scrollViewportWidth.set(e.bounds.size.width);
        }}
        onScroll={(e) => rawOffsetX.set(e.offset.x)}
      >
        <View
          testID={base("grid")}
          role="grid"
          accessibilityLabel={copy().filterAria}
          style={look.gridContentStyle(contentWidth(), height())}
        >
          <View testID={base("header")} role="row" style={look.headerRowStyle}>
            <If when={selectable()}>
              {() => (
                <View
                  role="columnheader"
                  style={look.headerCellStyle(VIRTUAL_GRID_SELECT_WIDTH, "center", true, offsetX(), undefined, true)}
                >
                  <ToneCheckbox
                    testID={base("select-all")}
                    size="sm"
                    checked={
                      allFilteredSelected() ? true : someFilteredSelected() ? "indeterminate" : false
                    }
                    accessibilityLabel={copy().selectAllRows}
                    onCheckedChange={(checked) => toggleAllFiltered(checked)}
                  />
                </View>
              )}
            </If>
            <If when={hasSubRows()}>
              {() => (
                <View
                  role="columnheader"
                  style={look.headerCellStyle(VIRTUAL_GRID_EXPAND_WIDTH, "center", true, offsetX(), undefined, true)}
                />
              )}
            </If>
            {orderedColumns().map((col, i, all) => (
              <GridHeaderCell
                col={col}
                indexInOrdered={i}
                startCount={ordered().start.length}
                endCount={ordered().end.length}
                totalCount={all.length}
                columnWidths={columnWidths}
                offsetX={offsetX}
                rightOffset={rightOffset}
                columnSort={columnSort}
                pinning={pinning}
                activeResize={activeResize}
                hoveringResize={hoveringResize}
                setHoveringResize={(id) => hoveringResize.set(id)}
                copy={copy}
                look={look}
                base={base}
                canFilter={canFilterColumn}
                canPin={canPin}
                canResize={canResize}
                canSort={canSort}
                toggleSort={toggleSort}
                cyclePin={cyclePin}
                filterPopover={filterPopover}
                resizeHandlers={resizeHandlers}
                resetColumnWidth={resetColumnWidth}
                onResizeKey={onResizeKey}
                resizeRefs={resizeRefs}
              />
            ))}
          </View>
          <List
            testID={base("vlist")}
            each={viewRows()}
            keyExtractor={(item) => item.id}
            estimatedItemSize={rowHeight()}
            scrollbar={false}
            style={{ width: contentWidth(), height: bodyHeight() }}
            ref={registerListRef}
          >
            {(item, index) => (
              <GridDesktopRow
                item={item}
                index={index}
                rowsCount={() => viewRows().length}
                focusedIndex={focusedIndex}
                hoveredId={hoveredId}
                setHoveredId={(id) => hoveredId.set(id)}
                expandedIds={expandedIds}
                selectedIds={selectedSet}
                offsetX={offsetX}
                rightOffset={rightOffset}
                orderedColumns={orderedColumns}
                orderedStartCount={() => ordered().start.length}
                orderedEndCount={() => ordered().end.length}
                columnWidths={columnWidths}
                rowHeight={rowHeight()}
                contentWidth={contentWidth}
                selectable={selectable}
                hasSubRows={hasSubRows}
                renderSubRow={props.renderSubRow as ((row: GridRowData) => unknown) | undefined}
                onRowClick={props.onRowClick as ((row: GridRowData) => void) | undefined}
                onCellFocus={onCellFocus}
                focusRow={focusRow}
                onToggleSelect={toggleRowSelection}
                onToggleExpand={toggleExpanded}
                registerRow={recordRow}
                unregisterRow={unregisterRow}
                copy={copy}
                look={look}
                base={base}
                pageStep={pageStep}
              />
            )}
          </List>
          <If when={hasFooter()}>
            {() => (
              <View testID={base("footer")} role="row" style={look.footerRowStyle}>
                <If when={selectable()}>
                  {() => (
                    <View
                      role="cell"
                      style={look.footerCellStyle(VIRTUAL_GRID_SELECT_WIDTH, "center", false, true, offsetX(), undefined, true)}
                    />
                  )}
                </If>
                <If when={hasSubRows()}>
                  {() => (
                    <View
                      role="cell"
                      style={look.footerCellStyle(VIRTUAL_GRID_EXPAND_WIDTH, "center", false, true, offsetX(), undefined, true)}
                    />
                  )}
                </If>
                {orderedColumns().map((col, i, all) => footerCell(col, i, all))}
              </View>
            )}
          </If>
        </View>
      </Scroll>
    </View>
  );

  const mobileBody = () => (
    <View testID={base("mobile")} style={look.mobileWrapStyle(height())}>
      <If when={selectable() && viewRows().length > 0}>
        {() => (
          <View style={look.mobileSelectBarStyle}>
            <ToneCheckbox
              testID={base("mobile-select-all")}
              label={copy().selectAllResults}
              checked={
                allFilteredSelected() ? true : someFilteredSelected() ? "indeterminate" : false
              }
              onCheckedChange={(checked) => toggleAllFiltered(checked)}
            />
            <If when={selectedCount() > 0}>
              {() => (
                <Text testID={base("mobile-select-count")} style={look.mobileSelectCountStyle}>
                  {`${selectedCount()} ${copy().selected}`}
                </Text>
              )}
            </If>
          </View>
        )}
      </If>
      <List
        testID={base("mobile-list")}
        each={viewRows()}
        keyExtractor={(item) => item.id}
        estimatedItemSize={mobileCardHeight() + 10}
        scrollbar={false}
        role="grid"
        accessibilityLabel={copy().filterAria}
        style={look.mobileListStyle()}
        contentStyle={{ gap: 10, paddingBottom: 10 }}
        ref={registerListRef}
      >
        {(item, index) => (
          <GridMobileCard
            item={item}
            index={index}
            selectedIds={selectedSet}
            expandedIds={expandedIds}
            visibleColumns={visibleDataColumns}
            selectable={selectable}
            hasSubRows={hasSubRows}
            renderSubRow={props.renderSubRow as ((row: GridRowData) => unknown) | undefined}
            mobileCardRender={props.mobileCardRender as ((row: GridRowData, index: number) => unknown) | undefined}
            onRowClick={props.onRowClick as ((row: GridRowData) => void) | undefined}
            onToggleSelect={toggleRowSelection}
            onToggleExpand={toggleExpanded}
            copy={copy}
            look={look}
            base={base}
          />
        )}
      </List>
    </View>
  );

  const hasRows = computed(() => viewRows().length > 0);
  const body = () => {
    if (props.loading) return isMobile() ? skeletonMobile() : skeletonDesktop();
    if (!hasRows()) return emptyView();
    return isMobile() ? mobileBody() : desktopBody();
  };

  return (
    <View
      testID={props.testID ?? "tone-virtual-data-grid"}
      class={props.class ?? props.className}
      style={look.rootStyle}
      onLayout={(e) => {
        if (e.bounds.size.width > 0) containerWidth.set(e.bounds.size.width);
      }}
    >
      <If
        when={
          enableFiltering() ||
          enableColumnVisibility() ||
          (isMobile() && columnFiltersEnabled() && filterableColumns().length > 0) ||
          props.toolbarRight !== undefined ||
          selectable()
        }
      >
        {() => toolbar()}
      </If>
      {activeFiltersBar()}
      {body()}
      <If when={selectable()}>
        {() => (
          <View
            style={look.selectionDockStyle(
              hasFooter() && !isMobile() && !props.loading && hasRows() ? 44 : 12
            )}
          >
            <View style={look.selectionBarWrapStyle}>
              <ToneFloatingBar
                testID={base("selection-bar")}
                open={selectedCount() > 0}
                count={selectedCount()}
                label={copy().selected}
                locale={locale()}
                position="inline"
                onClear={clearSelection}
              >
                {props.bulkActions
                  ? (props.bulkActions(validSelectedIds(), clearSelection) as never)
                  : (null as never)}
              </ToneFloatingBar>
            </View>
          </View>
        )}
      </If>
    </View>
  );
}

interface GridMobileCardProps {
  item: () => ToneVirtualGridRow<GridRowData>;
  index: () => number;
  selectedIds: () => Set<string>;
  expandedIds: () => Set<string>;
  visibleColumns: () => GridColumn[];
  selectable: () => boolean;
  hasSubRows: () => boolean;
  renderSubRow?: (row: GridRowData) => unknown;
  mobileCardRender?: (row: GridRowData, index: number) => unknown;
  onRowClick?: (row: GridRowData) => void;
  onToggleSelect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  copy: () => ToneVirtualGridCopy;
  look: ReturnType<typeof virtualDataGridLook>;
  base: (suffix?: string) => string | undefined;
}

function GridMobileCard(props: GridMobileCardProps) {
  const look = props.look;
  const row = () => props.item().row;
  const rowId = () => props.item().id;
  const selected = () => props.selectedIds().has(rowId());
  const expanded = () => props.expandedIds().has(rowId());
  const mobileCols = () => props.visibleColumns().filter((col) => !col.hideOnMobile);
  const primaryCol = () => mobileCols()[0];
  const secondaryCols = () => mobileCols().slice(1, 5);

  const renderSub = () => {
    const content = props.renderSubRow?.(row());
    if (content === undefined || content === null) return null;
    if (typeof content === "string" || typeof content === "number") {
      return <Text style={look.subRowTextStyle}>{String(content)}</Text>;
    }
    return content as never;
  };

  const primaryContent = () => {
    const col = primaryCol();
    if (!col) return null;
    const raw = virtualGridColumnValue(col, row(), props.item().index);
    const custom = col.cell ? col.cell(row(), raw) : undefined;
    const content = col.cell ? (custom === undefined || custom === null ? "—" : custom) : stringifyVirtualGridValue(raw, "—");
    if (typeof content === "string" || typeof content === "number") {
      return <Text style={look.mobileCardTitleStyle}>{String(content)}</Text>;
    }
    return content as never;
  };

  return (
    <View>
      <If when={props.mobileCardRender !== undefined}>
        {() => {
          const custom = props.mobileCardRender?.(row(), props.index());
          return (
            <View testID={props.base(`mobile-card-${rowId()}`)}>
              {typeof custom === "string" || typeof custom === "number" ? (
                <Text style={look.cellTextStyle("left", false)}>{String(custom)}</Text>
              ) : (
                (custom as never)
              )}
            </View>
          );
        }}
      </If>
      <If when={props.mobileCardRender === undefined}>
        {() => (
          <View
            testID={props.base(`mobile-card-${rowId()}`)}
            role={props.onRowClick ? "button" : undefined}
            focusable={props.onRowClick ? true : undefined}
            onPress={props.onRowClick ? () => props.onRowClick?.(row()) : undefined}
            style={look.mobileCardStyle(selected(), !!props.onRowClick)}
            hoverStyle={props.onRowClick ? look.mobileCardHoverStyle(selected()) : undefined}
            focusVisibleStyle={look.mobileCardFocusStyle}
          >
            <If when={!!primaryCol() || props.selectable() || props.hasSubRows()}>
              {() => (
                <View style={look.mobileCardHeaderStyle}>
                  <View style={look.mobileCardTitleWrapStyle}>
                    <If when={props.selectable()}>
                      {() => (
                        <ToneCheckbox
                          testID={props.base(`check-${rowId()}`)}
                          checked={selected()}
                          focusable={false}
                          accessibilityLabel={props.copy().selectRow(props.index() + 1)}
                          onCheckedChange={() => props.onToggleSelect(rowId())}
                        />
                      )}
                    </If>
                    <If when={!!primaryCol()}>{() => primaryContent()}</If>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 }}>
                    <Text style={look.mobileCardMetaStyle}>{`#${props.index() + 1}`}</Text>
                    <If when={props.hasSubRows()}>
                      {() => (
                        <View
                          testID={props.base(`expand-${rowId()}`)}
                          role="button"
                          accessible
                          accessibilityLabel={props.copy().toggleDetails}
                          accessibilityState={{ expanded: expanded() }}
                          onPress={() => props.onToggleExpand(rowId())}
                          style={look.mobileCardExpandStyle}
                          hoverStyle={look.mobileCardExpandHoverStyle}
                          focusVisibleStyle={look.actionFocusStyle}
                        >
                          <ToneIcon
                            name="chevron-right"
                            size={14}
                            tint={toneColor("tone-ink-muted")}
                            style={look.expandIconStyle(expanded())}
                          />
                        </View>
                      )}
                    </If>
                  </View>
                </View>
              )}
            </If>
            <If when={secondaryCols().length > 0}>
              {() => (
                <View style={look.mobileCardFieldsStyle}>
                  {secondaryCols().map((col) => {
                    const raw = virtualGridColumnValue(col, row(), props.item().index);
                    const custom = col.cell ? col.cell(row(), raw) : undefined;
                    const content = col.cell ? (custom === undefined || custom === null ? "—" : custom) : stringifyVirtualGridValue(raw, "—");
                    return (
                      <View style={look.mobileCardFieldStyle}>
                        <Text style={look.mobileCardLabelStyle}>{virtualGridColumnLabel(col)}</Text>
                        {typeof content === "string" || typeof content === "number" ? (
                          <Text style={look.mobileCardValueStyle(!!col.numeric)}>{String(content)}</Text>
                        ) : (
                          (content as never)
                        )}
                      </View>
                    );
                  })}
                </View>
              )}
            </If>
            <If when={props.hasSubRows() && expanded()}>
              {() => (
                <View testID={props.base(`subrow-${rowId()}`)} style={look.mobileCardSubRowStyle}>
                  {renderSub()}
                </View>
              )}
            </If>
          </View>
        )}
      </If>
    </View>
  );
}

// Main renderer continues below.


interface GridHeaderCellProps {
  col: GridColumn;
  indexInOrdered: number;
  startCount: number;
  endCount: number;
  totalCount: number;
  columnWidths: () => Record<string, number>;
  offsetX: () => number;
  rightOffset: () => number;
  columnSort: () => ToneVirtualGridSort | null;
  pinning: () => { start: string[]; end: string[] };
  activeResize: () => string | null;
  hoveringResize: () => string | null;
  setHoveringResize: (id: string | null) => void;
  copy: () => ToneVirtualGridCopy;
  look: ReturnType<typeof virtualDataGridLook>;
  base: (suffix?: string) => string | undefined;
  canFilter: (col: GridColumn) => boolean;
  canPin: (col: GridColumn) => boolean;
  canResize: (col: GridColumn) => boolean;
  canSort: (col: GridColumn) => boolean;
  toggleSort: (id: string) => void;
  cyclePin: (id: string) => void;
  filterPopover: (col: GridColumn) => unknown;
  resizeHandlers: (col: GridColumn) => ReturnType<typeof PanResponder.create>["panHandlers"];
  resetColumnWidth: (col: GridColumn) => void;
  onResizeKey: (e: KeyEvent, col: GridColumn) => void;
  resizeRefs: Map<string, ViewRef>;
}

function GridHeaderCell(props: GridHeaderCellProps) {
  const col = props.col;
  const look = props.look;
  const base = props.base;
  const width = () => props.columnWidths()[col.id] ?? col.size ?? VIRTUAL_GRID_DEFAULT_COLUMN_WIDTH;
  const align: ToneVirtualGridAlign = col.align ?? (col.numeric ? "right" : "left");
  const pinnedStart = props.indexInOrdered < props.startCount;
  const pinnedEnd = props.indexInOrdered >= props.totalCount - props.endCount;
  const pinned = pinnedStart || pinnedEnd;
  const edge =
    pinnedStart && props.indexInOrdered === props.startCount - 1
      ? "end" as const
      : pinnedEnd && props.indexInOrdered === props.totalCount - props.endCount
        ? "start" as const
        : undefined;
  const left = () => (pinnedStart ? props.offsetX() : pinnedEnd ? props.rightOffset() : undefined);
  const label = virtualGridColumnLabel(col);
  const sorted = () => props.columnSort()?.id === col.id;
  const dir = () => {
    const current = props.columnSort();
    return current && current.id === col.id ? current.dir : null;
  };
  const pinPos = () =>
    props.pinning().start.includes(col.id) ? "start" : props.pinning().end.includes(col.id) ? "end" : "none";
  const pinnedNow = () => pinPos() !== "none";
  const resizing = () => props.activeResize() === col.id;
  const hovering = () => props.hoveringResize() === col.id;
  const panHandlers = props.resizeHandlers(col);
  const labelNode =
    typeof col.header === "string" || typeof col.header === "number" ? (
      <Text style={look.headerTextStyle(align)}>{String(col.header)}</Text>
    ) : (
      (col.header as never)
    );

  return (
    <View
      testID={base(`header-${col.id}`)}
      role="columnheader"
      style={look.headerCellStyle(width(), align, pinned, left(), edge, false)}
    >
      <If when={props.canSort(col)}>
        {() => (
          <View
            testID={base(`sort-${col.id}`)}
            role="button"
            focusable
            accessible
            accessibilityLabel={`${label}, ${
              sorted()
                ? dir() === "asc"
                  ? props.copy().sortedAscending
                  : props.copy().sortedDescending
                : props.copy().notSorted
            }`}
            accessibilityState={{ selected: sorted() }}
            onPress={() => props.toggleSort(col.id)}
            style={look.sortButtonStyleFor(align)}
            hoverStyle={look.actionHoverStyle}
            focusVisibleStyle={look.actionFocusStyle}
          >
            {labelNode}
            <View style={look.sortGlyphBoxStyle(sorted() && dir() === "desc")}>
              <Text style={look.sortGlyphStyle(sorted())}>{sorted() && dir() === "asc" ? "↑" : "⇅"}</Text>
            </View>
          </View>
        )}
      </If>
      <If when={!props.canSort(col)}>
        {() => (
          <View
            style={{
              flexGrow: 1,
              flexShrink: 1,
              minWidth: 0,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: align === "right" ? "flex-end" : align === "center" ? "center" : "flex-start",
            }}
          >
            {labelNode}
          </View>
        )}
      </If>
      <If when={props.canFilter(col)}>{() => props.filterPopover(col) as never}</If>
      <If when={props.canPin(col)}>
        {() => (
          <View
            testID={base(`pin-${col.id}`)}
            role="button"
            focusable
            accessible
            accessibilityLabel={pinnedNow() ? props.copy().unpinColumn : props.copy().pinColumn}
            accessibilityState={{ selected: pinnedNow() }}
            onPress={() => props.cyclePin(col.id)}
            style={look.headerActionStyle(pinnedNow())}
            hoverStyle={look.actionHoverStyle}
            focusVisibleStyle={look.actionFocusStyle}
          >
            <ToneIcon
              name="bookmark"
              size={11}
              tint={look.actionTint(pinnedNow())}
              style={{ transform: pinPos() === "end" ? "rotate(180deg)" : "rotate(0deg)" }}
            />
          </View>
        )}
      </If>
      <If when={props.canResize(col)}>
        {() => (
          <View
            testID={base(`resize-${col.id}`)}
            role="adjustable"
            focusable
            accessible
            accessibilityLabel={props.copy().resizeColumn(label)}
            accessibilityValue={{ min: col.minSize ?? 84, max: col.maxSize ?? 520, now: width() }}
            ref={(node) => {
              if (node) props.resizeRefs.set(col.id, node);
            }}
            style={look.resizeHandleStyle(resizing())}
            focusVisibleStyle={look.resizeFocusStyle}
            onPress={(e: PressEvent) => {
              props.resizeRefs.get(col.id)?.focus();
              if (e.clickCount === 2) props.resetColumnWidth(col);
            }}
            onKeyDown={(e: KeyEvent) => props.onResizeKey(e, col)}
            onMouseEnter={() => props.setHoveringResize(col.id)}
            onMouseLeave={() => {
              if (props.hoveringResize() === col.id) props.setHoveringResize(null);
            }}
            {...panHandlers}
            panActivation={{ activeOffsetX: 1, failOffsetY: 24 }}
          >
            <View
              testID={base(`resize-grip-${col.id}`)}
              style={{
                ...look.resizeIndicatorStyle(resizing()),
                ...(resizing() || hovering() ? look.resizeIndicatorHoverStyle : {}),
              }}
            />
          </View>
        )}
      </If>
    </View>
  );
}

export default ToneVirtualDataGrid;
