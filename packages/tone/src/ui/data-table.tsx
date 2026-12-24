/**
 * ToneDataTable — Tone UI's feature-complete data table on NSH `nsh/base`
 * `DataTable`.
 *
 * The desktop view is NSH's virtualized `DataTable` styled with Tone's paper
 * card, subtle header band, 13pt/500 titles, 14pt tabular cells, selected-row
 * fill and edge fades. Around it Tone supplies the toolbar (search, multiple
 * facet comboboxes, reset), optional column-visibility popover, checkbox
 * multi-selection with select-page and a bulk-action bar, loading skeletons,
 * error + retry, empty state, pagination and a narrow-container card layout.
 * Local sorting, filtering and pagination mirror Tone's table logic (or pass
 * through in `manual` mode), and every prop can be controlled or uncontrolled.
 */
import {
  effect,
  platform,
  signal,
  Text,
  View,
  windowSize,
  type JSX,
  type TextStyle,
  type ViewStyle,
} from "nsh";
import {
  DataTable,
  type DataTableCell,
  type DataTableColumn,
  type DataTableHeaderCell,
  type DataTableSort,
} from "nsh/base";
import {
  toneColor,
  dataTableLook,
  read,
  type Live,
  type ToneDataTableDensity,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneButton } from "./button";
import { ToneCheckbox } from "./checkbox";
import { ToneCombobox } from "./combobox";
import { ToneInput } from "./input";
import { TonePagination } from "./pagination";
import { TonePopover } from "./popover";
import { ToneSkeleton } from "./skeleton";

export type { ToneDataTableDensity };

export interface ToneDataTableColumn<T = any> {
  id: string;
  header: string;
  align?: "left" | "right";
  sortable?: boolean;
  hideBelowMd?: boolean;
  sortValue?: (row: T) => string | number;
  cell: (row: T) => JSX.Element;
}

export interface ToneDataTableFacet<T = any> {
  id: string;
  label: string;
  getValue: (row: T) => string;
  options: ReadonlyArray<{ value: string; label: string }>;
}

export interface ToneDataTableSort {
  id: string;
  dir: "asc" | "desc";
}

export interface ToneDataTableProps<T = any> {
  data: ReadonlyArray<T>;
  columns: ReadonlyArray<ToneDataTableColumn<T>>;
  /** Stable row id; falls back to `row.id` when omitted. */
  getRowId?: (row: T) => string;
  searchKeys?: ReadonlyArray<keyof T>;
  searchPlaceholder?: string;
  facets?: ReadonlyArray<ToneDataTableFacet<T>>;
  selectable?: boolean;
  density?: Live<ToneDataTableDensity | undefined>;
  /** Page size (initial when uncontrolled, active when `onPageSizeChange` is given). */
  pageSize?: number;
  onRowClick?: (row: T) => void;
  bulkActions?: (selectedIds: string[], clear: () => void) => JSX.Element | null | undefined;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: JSX.Element | null;
  error?: boolean | string | null;
  onRetry?: () => void;
  locale?: string;
  mobileView?: "cards" | "scroll";
  forceMobileView?: boolean;
  manual?: boolean;
  totalCount?: number;
  page?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  sort?: ToneDataTableSort | null;
  onSortChange?: (next: ToneDataTableSort | null) => void;
  searchValue?: string;
  onSearchChange?: (q: string) => void;
  facetValues?: Record<string, string[]>;
  onFacetValuesChange?: (next: Record<string, string[]>) => void;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  loading?: boolean;
  enableColumnVisibility?: boolean;
  /** Tone-compatible alias for `class`. */
  className?: string;
  /** Extra rules on the root view. */
  style?: Live<ViewStyle | undefined>;
  /** Extra rules on the card surface. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  class?: string;
  accessibilityLabel?: string | null;
  testID?: string;
}

const SELECT_KEY = "__tone_select";

export function ToneDataTable<T = any>(props: ToneDataTableProps<T>) {
  const look = dataTableLook({
    density: () => read(props.density),
    style: () => read(props.style),
    wrapperStyle: () => read(props.wrapperStyle),
  });
  const id = (suffix?: string) =>
    props.testID ? (suffix ? `${props.testID}-${suffix}` : props.testID) : undefined;
  const zh = () => (props.locale ?? "en").toLowerCase().startsWith("zh");
  const initialPageSize = () => props.pageSize ?? 10;

  const internalQuery = signal("");
  const internalFacetValues = signal<Record<string, string[]>>({});
  const internalSort = signal<ToneDataTableSort | null>(null);
  const internalSelected = signal<string[]>([]);
  const internalPage = signal(1);
  const internalPageSize = signal(props.pageSize ?? 10);
  const hiddenColIds = signal<Record<string, boolean>>({});
  const width = signal(0);
  const offsetX = signal(0);
  const contentWidth = signal(0);
  const viewportWidth = signal(0);

  effect(() => {
    internalPageSize.set(initialPageSize());
  });

  const data = (): ReadonlyArray<T> => props.data ?? [];
  const columns = (): ReadonlyArray<ToneDataTableColumn<T>> => props.columns ?? [];
  const getRowId = (row: T): string => {
    if (props.getRowId) return props.getRowId(row);
    const value = (row as any)?.id;
    return value !== undefined && value !== null ? String(value) : "";
  };

  const query = () => (props.searchValue !== undefined ? props.searchValue : internalQuery());
  const facetValues = (): Record<string, string[]> =>
    props.facetValues !== undefined ? props.facetValues : internalFacetValues();
  const sort = (): ToneDataTableSort | null =>
    props.sort !== undefined ? props.sort : internalSort();
  const page = () => (props.page !== undefined ? props.page : internalPage());
  const activePageSize = () => (props.onPageSizeChange ? initialPageSize() : internalPageSize());
  const rawSelectedIds = () => (props.selectedIds !== undefined ? props.selectedIds : internalSelected());

  const activeDataIds = () => new Set(data().map(getRowId));
  const validSelectedIds = () => {
    const raw = rawSelectedIds();
    if (props.manual) return raw;
    const ids = activeDataIds();
    return raw.filter((rowId) => ids.has(rowId));
  };
  const selectedSet = () => new Set(validSelectedIds());

  const hasFilters = () => {
    const values = facetValues();
    return query().trim().length > 0 || Object.values(values).some((list) => list.length > 0);
  };

  const showSearch = () =>
    Boolean(
      (props.searchKeys && props.searchKeys.length > 0) ||
        props.searchValue !== undefined ||
        props.onSearchChange !== undefined,
    );
  const placeholder = () =>
    props.searchPlaceholder ?? (zh() ? "筛选..." : "Filter...");

  const facetFilteredData = (): ReadonlyArray<T> => {
    const rows = data();
    if (props.manual) return [...rows];
    const facets = props.facets ?? [];
    if (facets.length === 0) return [...rows];
    const values = facetValues();
    return rows.filter((row) => {
      for (const facet of facets) {
        const active = values[facet.id];
        if (active && active.length > 0 && !active.includes(facet.getValue(row))) return false;
      }
      return true;
    });
  };

  const searchFilteredData = (): ReadonlyArray<T> => {
    const base = facetFilteredData();
    const q = query().trim().toLowerCase();
    const keys = props.searchKeys;
    if (props.manual || !q || !keys || keys.length === 0) return base;
    return base.filter((row) =>
      keys.some((key) => String((row as any)[key] ?? "").toLowerCase().includes(q)),
    );
  };

  const compareRows = (a: T, b: T, col: ToneDataTableColumn<T>): number => {
    const va = col.sortValue ? col.sortValue(a) : "";
    const vb = col.sortValue ? col.sortValue(b) : "";
    if (typeof va === "number" && typeof vb === "number") {
      if (va < vb) return -1;
      if (va > vb) return 1;
      return 0;
    }
    const sa = String(va);
    const sb = String(vb);
    if (sa < sb) return -1;
    if (sa > sb) return 1;
    return 0;
  };

  const filteredSortedData = (): ReadonlyArray<T> => {
    const base = searchFilteredData();
    if (props.manual) return base;
    const active = sort();
    if (!active) return base;
    const col = columns().find((candidate) => candidate.id === active.id);
    if (!col || !col.sortable || !col.sortValue) return base;
    const sorted = [...base].sort((a, b) => compareRows(a, b, col));
    if (active.dir === "desc") sorted.reverse();
    return sorted;
  };

  const safePageSize = () => Math.max(1, activePageSize());
  const totalItems = () =>
    props.totalCount ?? (props.manual ? data().length : filteredSortedData().length);
  const pageCount = () => Math.max(1, Math.ceil(totalItems() / safePageSize()));
  const currentPage = () => Math.min(Math.max(1, page()), pageCount());
  const pageRows = (): ReadonlyArray<T> => {
    if (props.manual) return data();
    const start = (currentPage() - 1) * safePageSize();
    return filteredSortedData().slice(start, start + safePageSize());
  };
  const pageSizeOptions = () =>
    Array.from(new Set([initialPageSize(), safePageSize(), 5, 10, 20, 50])).sort((a, b) => a - b);
  const showPagination = () =>
    props.manual
      ? totalItems() > safePageSize() ||
        pageCount() > 1 ||
        currentPage() > 1 ||
        Boolean(props.onPageSizeChange)
      : totalItems() > Math.min(initialPageSize(), safePageSize()) || pageCount() > 1;

  const hasError = () => Boolean(props.error);
  const errorMessage = () =>
    typeof props.error === "string" && props.error.trim().length > 0
      ? props.error
      : zh()
        ? "数据加载失败，请稍后重试"
        : "Failed to load data. Please retry.";

  const visibleColumns = (): ReadonlyArray<ToneDataTableColumn<T>> => {
    const cols = columns();
    const hidden = hiddenColIds();
    const visible = cols.filter((col) => !hidden[col.id]);
    return visible.length > 0 ? visible : cols.slice(0, 1);
  };
  const desktopDataColumns = (): ReadonlyArray<ToneDataTableColumn<T>> => {
    const narrowViewport = windowSize().width > 0 && windowSize().width < 768;
    return visibleColumns().filter((col) => !(col.hideBelowMd && narrowViewport));
  };
  const toggleableColumns = () => columns().filter((col) => col.header.trim().length > 0);
  const hiddenCount = () => toggleableColumns().filter((col) => hiddenColIds()[col.id]).length;

  const renderCards = () =>
    (props.mobileView ?? "cards") === "cards" &&
    (!!props.forceMobileView || !platform.desktop || (width() > 0 && width() < 540));
  const skeletonRowCount = () => Math.max(1, Math.min(safePageSize(), 5));

  const allOnPageSelected = () => {
    const rows = pageRows();
    const selected = selectedSet();
    return rows.length > 0 && rows.every((row) => selected.has(getRowId(row)));
  };
  const someOnPageSelected = () => {
    const rows = pageRows();
    const selected = selectedSet();
    return rows.some((row) => selected.has(getRowId(row))) && !rows.every((row) => selected.has(getRowId(row)));
  };

  const updateSelectedIds = (updater: (prev: string[]) => string[]) => {
    const next = updater(validSelectedIds());
    if (props.selectedIds === undefined) internalSelected.set(next);
    props.onSelectionChange?.(next);
  };
  const clearSelection = () => updateSelectedIds(() => []);
  const toggleRow = (rowId: string, checked: boolean) =>
    updateSelectedIds((prev) =>
      checked ? Array.from(new Set([...prev, rowId])) : prev.filter((value) => value !== rowId),
    );
  const toggleSelectAll = (checked: boolean) => {
    const ids = pageRows().map(getRowId);
    updateSelectedIds((prev) =>
      checked
        ? Array.from(new Set([...prev, ...ids]))
        : prev.filter((value) => !ids.includes(value)),
    );
  };

  const handlePageChange = (nextPage: number) => {
    if (props.page === undefined) internalPage.set(nextPage);
    props.onPageChange?.(nextPage);
  };
  const handlePageSizeChange = (nextSize: number) => {
    if (!props.onPageSizeChange) internalPageSize.set(nextSize);
    props.onPageSizeChange?.(nextSize);
    handlePageChange(1);
  };
  const handleQueryChange = (next: string) => {
    if (props.searchValue === undefined) internalQuery.set(next);
    props.onSearchChange?.(next);
    handlePageChange(1);
  };
  const updateFacetValues = (next: Record<string, string[]>) => {
    if (props.facetValues === undefined) internalFacetValues.set(next);
    props.onFacetValuesChange?.(next);
  };
  const resetAllFilters = () => {
    if (props.searchValue === undefined) internalQuery.set("");
    props.onSearchChange?.("");
    updateFacetValues({});
    handlePageChange(1);
  };
  const toggleColumn = (colId: string, checked: boolean) => {
    hiddenColIds.set({ ...hiddenColIds(), [colId]: !checked });
  };

  const tableSort = (): DataTableSort | null => {
    const active = sort();
    if (!active) return null;
    return { key: active.id, direction: active.dir === "desc" ? "descending" : "ascending" };
  };
  const handleTableSort = (event: { sort: DataTableSort | null }) => {
    const next: ToneDataTableSort | null = event.sort
      ? { id: event.sort.key, dir: event.sort.direction === "descending" ? "desc" : "asc" }
      : null;
    if (props.sort === undefined) internalSort.set(next);
    props.onSortChange?.(next);
  };

  const rowClasses = (): string[] =>
    pageRows().map((row) => (selectedSet().has(getRowId(row)) ? "bg-tone-bg-selected" : ""));

  const nshColumns = (): DataTableColumn[] => {
    const cols: DataTableColumn[] = [];
    if (props.selectable) {
      cols.push({
        key: SELECT_KEY,
        title: "",
        width: 44,
        minWidth: 44,
        maxWidth: 44,
        align: "center",
        sortable: false,
        resizable: false,
        movable: false,
        selectable: false,
        grow: 0,
      });
    }
    for (const col of desktopDataColumns()) {
      const isAction = !col.header.trim() || col.id === "actions" || col.id === "action";
      const sortable = Boolean(col.sortable && (props.manual || col.sortValue));
      cols.push({
        key: col.id,
        title: col.header,
        width: isAction ? 88 : 120,
        minWidth: 48,
        maxWidth: 1600,
        fitPadding: 24 + (sortable ? 24 : 0),
        align: col.align === "right" ? "end" : "start",
        sortable,
        autoFit: !isAction,
        grow: isAction ? 0 : 1,
        resizable: false,
        movable: false,
        selectable: false,
      });
    }
    return cols;
  };

  const renderCellContent = (
    content: any,
    style: TextStyle,
    testID?: string,
  ): JSX.Element | null => {
    if (content === undefined || content === null || typeof content === "boolean") return null;
    if (typeof content === "string" || typeof content === "number") {
      return (
        <Text testID={testID} style={style}>
          {content}
        </Text>
      );
    }
    return content as JSX.Element;
  };

  const renderCell = (cell: DataTableCell): JSX.Element => {
    const row = pageRows()[cell.row];
    if (row === undefined) return <View />;
    const rowId = getRowId(row);
    if (cell.key === SELECT_KEY) {
      return (
        <View style={look.checkboxCellStyle}>
          <ToneCheckbox
            testID={id(`check-${rowId}`)}
            checked={selectedSet().has(rowId)}
            accessibilityLabel={`${zh() ? "选择" : "Select"} ${rowId}`}
            focusable={false}
            onCheckedChange={(checked) => toggleRow(rowId, checked)}
          />
        </View>
      );
    }
    const col = desktopDataColumns().find((candidate) => candidate.id === cell.key);
    if (!col) return <View />;
    const content = col.cell(row);
    return (
      <View style={look.cellWrapStyle(col.align)}>
        {renderCellContent(content, look.cellTextStyle(col.align), id(`cell-${rowId}-${col.id}`))}
      </View>
    );
  };

  const renderHeaderCell = (cell: DataTableHeaderCell): JSX.Element => {
    if (cell.key === SELECT_KEY) {
      return (
        <View style={look.checkboxCellStyle}>
          <ToneCheckbox
            testID={id("select-all")}
            checked={allOnPageSelected() ? true : someOnPageSelected() ? "indeterminate" : false}
            disabled={props.loading || hasError()}
            accessibilityLabel={zh() ? "全选本页" : "Select all"}
            focusable={false}
            onCheckedChange={toggleSelectAll}
          />
        </View>
      );
    }
    const col = desktopDataColumns().find((candidate) => candidate.id === cell.key);
    if (!col) return <View />;
    return (
      <View style={look.headLabelStyle(col.align)}>
        <Text testID={id(`header-${col.id}`)} style={look.headTextStyle(col.align)}>
          {col.header}
        </Text>
      </View>
    );
  };

  const cardContent = (content: any, style: TextStyle): JSX.Element | null =>
    renderCellContent(content, style);

  const errorElement = () => (
    <View testID={id("error")} role="alert" style={look.errorWrapStyle}>
      <ToneIcon name="circle-alert" size={20} tint={toneColor("tone-danger")} />
      <Text style={look.errorTextStyle}>{errorMessage()}</Text>
      {props.onRetry ? (
        <ToneButton
          testID={id("retry")}
          variant="secondary"
          size="sm"
          icon="refresh-cw"
          label={zh() ? "重试" : "Retry"}
          onPress={props.onRetry}
        />
      ) : null}
    </View>
  );

  const emptyElement = () => {
    const action =
      props.emptyAction ??
      (hasFilters() ? (
        <ToneButton
          testID={id("empty-reset")}
          variant="secondary"
          size="sm"
          label={zh() ? "重置筛选" : "Reset filters"}
          onPress={resetAllFilters}
        />
      ) : undefined);
    return (
      <View testID={id("empty")} style={look.emptyWrapStyle}>
        <Text style={look.emptyTitleStyle}>
          {props.emptyTitle ?? (zh() ? "暂无匹配记录" : "No results")}
        </Text>
        {props.emptyDescription ? (
          <Text style={look.emptyDescriptionStyle}>{props.emptyDescription}</Text>
        ) : null}
        {action !== undefined && action !== null ? (
          <View style={look.emptyActionStyle}>{action}</View>
        ) : null}
      </View>
    );
  };

  const skeletonCards = () => (
    <View testID={id("skeleton-cards")} style={look.cardsStyle}>
      {Array.from({ length: skeletonRowCount() }, (_, idx) => (
        <View
          testID={id(`skeleton-card-${idx}`)}
          style={{ ...look.cardStyle(false), gap: 10 }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <ToneSkeleton height={16} width="40%" />
            <ToneSkeleton height={16} width={64} />
          </View>
          <View
            style={{
              borderTopWidth: 1,
              borderTopColor: toneColor("tone-border-subtle"),
              paddingTop: 10,
              gap: 8,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <ToneSkeleton height={14} width={64} />
              <ToneSkeleton height={14} width={96} />
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <ToneSkeleton height={14} width={80} />
              <ToneSkeleton height={14} width={80} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const skeletonDesktop = () => (
    <View testID={id("skeleton")} style={look.surfaceStyle}>
      <View testID={id("skeleton-header")} style={look.skeletonHeaderStyle()}>
        {props.selectable ? <ToneSkeleton width={16} height={16} radius="sm" /> : null}
        {desktopDataColumns().map((col) => (
          <Text testID={id(`skeleton-head-${col.id}`)} style={look.skeletonHeaderTextStyle(col.align)}>
            {col.header}
          </Text>
        ))}
      </View>
      {Array.from({ length: skeletonRowCount() }, (_, rowIdx) => (
        <View testID={id(`skeleton-row-${rowIdx}`)} style={look.skeletonRowStyle()}>
          {props.selectable ? <ToneSkeleton width={16} height={16} radius="sm" /> : null}
          {desktopDataColumns().map((col, colIdx) => (
            <View style={look.skeletonCellStyle()}>
              <ToneSkeleton
                height={14}
                width={colIdx === 0 ? 128 : col.align === "right" ? 64 : 96}
              />
            </View>
          ))}
        </View>
      ))}
    </View>
  );

  const cardElement = (row: T): JSX.Element => {
    const rowId = getRowId(row);
    const selected = selectedSet().has(rowId);
    const cols = visibleColumns();
    const titleCol = cols[0];
    const rest = cols.slice(1);
    const actionCols = rest.filter(
      (col) => !col.header.trim() || col.id === "actions" || col.id === "action",
    );
    const detailCols = rest.filter(
      (col) => col.header.trim().length > 0 && col.id !== "actions" && col.id !== "action",
    );
    return (
      <View
        testID={id(`card-${rowId}`)}
        role={props.onRowClick ? "button" : undefined}
        focusable={props.onRowClick ? true : undefined}
        onPress={props.onRowClick ? () => props.onRowClick?.(row) : undefined}
        style={look.cardStyle(selected)}
        hoverStyle={props.onRowClick ? look.cardHoverStyle(selected) : undefined}
        activeStyle={props.onRowClick ? look.cardActiveStyle : undefined}
        focusVisibleStyle={props.onRowClick ? look.cardFocusVisibleStyle : undefined}
      >
        <View style={look.cardHeaderStyle}>
          <View style={look.cardTitleWrapStyle}>
            {props.selectable ? (
              <View style={look.cardCheckboxWrapStyle}>
                <ToneCheckbox
                  testID={id(`check-${rowId}`)}
                  checked={selected}
                  accessibilityLabel={`${zh() ? "选择" : "Select"} ${rowId}`}
                  focusable={false}
                  onCheckedChange={(checked) => toggleRow(rowId, checked)}
                />
              </View>
            ) : null}
            {titleCol ? (
              <View style={{ flexShrink: 1, minWidth: 0 }}>
                {cardContent(titleCol.cell(row), look.cardTitleTextStyle)}
              </View>
            ) : null}
          </View>
          {actionCols.length > 0 ? (
            <View style={look.cardActionsStyle}>
              {actionCols.map((col) => cardContent(col.cell(row), look.cellTextStyle(col.align)))}
            </View>
          ) : null}
        </View>
        {detailCols.length > 0 ? (
          <View style={look.cardDetailsStyle}>
            {detailCols.map((col, idx) => (
              <View style={look.cardDetailRowStyle(idx === detailCols.length - 1)}>
                <Text style={look.cardDetailLabelStyle}>{col.header}</Text>
                <View style={{ flexShrink: 1, minWidth: 0, alignItems: "flex-end" }}>
                  {cardContent(col.cell(row), look.cardDetailValueStyle)}
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    );
  };

  const cardsBody = () => (
    <View testID={id("cards")} style={look.cardsStyle}>
      {props.selectable && pageRows().length > 0 ? (
        <View style={look.cardsHeadStyle}>
          <ToneCheckbox
            testID={id("select-page")}
            label={zh() ? "全选本页" : "Select page"}
            checked={allOnPageSelected() ? true : someOnPageSelected() ? "indeterminate" : false}
            onCheckedChange={toggleSelectAll}
          />
          <Text testID={id("total-cards")} style={look.cardsTotalStyle()}>
            {`${totalItems()} ${zh() ? "项" : "items"}`}
          </Text>
        </View>
      ) : null}
      {pageRows().length === 0
        ? [<View style={look.surfaceStyle}>{emptyElement()}</View>]
        : pageRows().map((row) => cardElement(row))}
    </View>
  );

  const overflow = () => Math.max(0, contentWidth() - viewportWidth());
  const cueStart = () => overflow() > 2 && offsetX() > 2;
  const cueEnd = () => overflow() > 2 && offsetX() < overflow() - 2;

  const desktopBody = () => (
    <View testID={id("surface")} style={look.surfaceStyle}>
      <DataTable
        testID={id("table")}
        accessibilityLabel={props.accessibilityLabel ?? undefined}
        style={{ width: "100%", height: look.headerHeight() + pageRows().length * look.rowHeight() }}
        columns={nshColumns()}
        data={pageRows() as any[]}
        rowHeight={look.rowHeight()}
        headerHeight={look.headerHeight()}
        fontSize={14}
        sort={tableSort()}
        rowSelectable={false}
        columnSelectable={false}
        cellSelectable={false}
        selectOnModifierPress={false}
        rowHeader={false}
        resizableColumns={false}
        movableColumns={false}
        selection={null}
        rowClasses={rowClasses()}
        classes={look.tableClasses}
        renderCell={renderCell}
        renderHeaderCell={renderHeaderCell}
        onSortChange={handleTableSort}
        onRowPress={(e) => {
          const row = pageRows()[e.row];
          if (row !== undefined) props.onRowClick?.(row);
        }}
        onRowActivate={(e) => {
          const row = pageRows()[e.row];
          if (row !== undefined) props.onRowClick?.(row);
        }}
        onScroll={(e) => {
          offsetX.set(e.offset.x);
          contentWidth.set(e.contentSize.width);
          viewportWidth.set(e.size.width);
        }}
      />
      {cueStart() ? (
        <View testID={id("fade-start")} accessibilityElementsHidden style={look.fadeStyle("start")} />
      ) : null}
      {cueEnd() ? (
        <View testID={id("fade-end")} accessibilityElementsHidden style={look.fadeStyle("end")} />
      ) : null}
    </View>
  );

  return (
    <View
      testID={id()}
      class={props.class ?? props.className}
      style={look.rootStyle}
      onLayout={(e) => {
        if (e.bounds.size.width > 0) width.set(e.bounds.size.width);
      }}
    >
      <View testID={id("toolbar")} style={look.toolbarStyle}>
        <View style={look.toolbarMainStyle}>
          {showSearch() ? (
            <View style={look.searchWidthStyle(renderCards())}>
              <ToneInput
                testID={id("search")}
                size="sm"
                leadingIcon="search"
                clearable
                value={query()}
                placeholder={placeholder()}
                accessibilityLabel={placeholder()}
                wrapperStyle={{ width: "100%" }}
                onChange={(e) => handleQueryChange(e.value)}
                onClear={() => handleQueryChange("")}
              />
            </View>
          ) : null}
          {(props.facets ?? []).map((facet) => (
            <View style={look.facetWidthStyle(renderCards())}>
              <ToneCombobox
                testID={id(`facet-${facet.id}`)}
                multiple
                size="sm"
                label={facet.label}
                options={facet.options.map((opt) => ({ value: opt.value, label: opt.label }))}
                value={facetValues()[facet.id] ?? []}
                onChange={(e) => {
                  updateFacetValues({ ...facetValues(), [facet.id]: e.value });
                  handlePageChange(1);
                }}
              />
            </View>
          ))}
          {hasFilters() ? (
            <ToneButton
              testID={id("reset-filters")}
              variant="ghost"
              size="sm"
              trailingIcon="x"
              label={zh() ? "重置" : "Reset"}
              onPress={resetAllFilters}
            />
          ) : null}
        </View>
        <View style={look.toolbarActionsStyle}>
          {props.enableColumnVisibility && toggleableColumns().length > 0 ? (
            <TonePopover
              testID={id("columns-popover")}
              width={208}
              placement="bottom"
              align="end"
              offset={8}
              style={{ padding: 8 }}
              trigger={
                <ToneButton
                  testID={id("columns")}
                  variant="secondary"
                  size="sm"
                  icon="sliders-horizontal"
                  accessibilityLabel={zh() ? "列显示设置" : "Toggle columns"}
                  label={
                    hiddenCount() > 0
                      ? `${zh() ? "列" : "Columns"} ${toggleableColumns().length - hiddenCount()}/${toggleableColumns().length}`
                      : zh()
                        ? "列"
                        : "Columns"
                  }
                />
              }
            >
              <View style={{ gap: 6 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <Text style={look.skeletonHeaderTextStyle("left")}>
                    {zh() ? "显示列" : "Visible columns"}
                  </Text>
                  {hiddenCount() > 0 ? (
                    <ToneButton
                      testID={id("col-reset")}
                      variant="link"
                      size="xs"
                      label={zh() ? "重置" : "Reset"}
                      onPress={() => hiddenColIds.set({})}
                    />
                  ) : null}
                </View>
                <View style={{ gap: 2 }}>
                  {toggleableColumns().map((col) => {
                    const visible = !hiddenColIds()[col.id];
                    const lastVisible =
                      visible &&
                      visibleColumns().filter((candidate) => candidate.header.trim().length > 0).length <= 1;
                    return (
                      <View
                        style={{
                          paddingHorizontal: 4,
                          paddingVertical: 4,
                          borderRadius: 6,
                        }}
                      >
                        <ToneCheckbox
                          testID={id(`col-${col.id}`)}
                          label={col.header}
                          checked={visible}
                          disabled={lastVisible}
                          onCheckedChange={(checked) => toggleColumn(col.id, checked)}
                        />
                      </View>
                    );
                  })}
                </View>
              </View>
            </TonePopover>
          ) : null}
          {props.selectable && validSelectedIds().length > 0 ? (
            <View testID={id("selection-bar")} style={look.selectionBarStyle}>
              <Text testID={id("selection-count")} style={look.selectionTextStyle}>
                {`${validSelectedIds().length} ${zh() ? "项已选" : "selected"}`}
              </Text>
              {props.bulkActions ? props.bulkActions(validSelectedIds(), clearSelection) : null}
              <ToneButton
                testID={id("clear-selection")}
                variant="ghost"
                size="xs"
                icon="x"
                accessibilityLabel={zh() ? "清除选择" : "Clear selection"}
                onPress={clearSelection}
              />
            </View>
          ) : null}
        </View>
      </View>

      {hasError() ? (
        <View style={look.surfaceStyle}>{errorElement()}</View>
      ) : props.loading ? (
        renderCards() ? (
          skeletonCards()
        ) : (
          skeletonDesktop()
        )
      ) : renderCards() ? (
        cardsBody()
      ) : pageRows().length === 0 ? (
        <View style={look.surfaceStyle}>{emptyElement()}</View>
      ) : (
        desktopBody()
      )}

      {showPagination() ? (
        <TonePagination
          testID={id("pagination")}
          page={currentPage()}
          pageCount={pageCount()}
          onPageChange={handlePageChange}
          pageSize={safePageSize()}
          pageSizeOptions={pageSizeOptions()}
          onPageSizeChange={handlePageSizeChange}
          totalItems={totalItems()}
        />
      ) : null}
    </View>
  );
}

export default ToneDataTable;
