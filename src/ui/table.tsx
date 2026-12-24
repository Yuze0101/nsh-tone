/**
 * ToneTable — Tone UI's semantic table primitives on `nsh/base` Table parts.
 *
 * Exports `ToneTable`, `ToneTableHeader`, `ToneTableBody`, `ToneTableFooter`,
 * `ToneTableRow`, `ToneTableHead`, `ToneTableCell` and `ToneTableCaption`
 * (plus the shorter Tone aliases `Table`, `TableHeader`, …). The table wraps
 * a horizontal/vertical `Scroll` in a paper card (bordered) or surface, with
 * gradient edge fades when the rows overflow horizontally, optional sticky
 * header and `maxHeight`, three densities via context, sortable header buttons
 * (`sortable` / `sortDirection` / `onSort`), selected rows and tabular text.
 * Cells share width equally (`flexGrow: 1`, `flexBasis: 0`) unless a cell
 * style sets a width; string children are wrapped in Tone-styled `Text`.
 */
import {
  context,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type ScrollEvent,
  type ViewStyle,
} from "nsh";
import {
  Table as BaseTable,
  TableBody as BaseTableBody,
  TableCaption as BaseTableCaption,
  TableCell as BaseTableCell,
  TableFooter as BaseTableFooter,
  TableHead as BaseTableHead,
  TableHeader as BaseTableHeader,
} from "nsh/base";
import { Button } from "nsh/base";
import {
  read,
  tableLook,
  type Live,
  type ToneTableDensity,
  type ToneTableSection,
  type ToneTableSortDirection,
} from "../looks";

export type { ToneTableDensity, ToneTableSortDirection };

interface TableContextValue {
  density: () => ToneTableDensity;
  stickyHeader: () => boolean;
  section: () => ToneTableSection;
}

const TableContext = context<TableContextValue>({
  density: () => "default",
  stickyHeader: () => false,
  section: () => "body",
});

function sectionContext(ctx: TableContextValue, section: ToneTableSection): TableContextValue {
  return { density: ctx.density, stickyHeader: ctx.stickyHeader, section: () => section };
}

function alignOf(value: "start" | "center" | "end" | undefined): "start" | "center" | "end" {
  return value ?? "start";
}

function textChild(children: JSX.Element | string | number | undefined, style: any): JSX.Element | undefined {
  if (children === undefined || children === null || children === false || children === true) return undefined;
  if (typeof children === "string" || typeof children === "number") return <Text style={style}>{children}</Text>;
  return children as JSX.Element;
}

function normalizeMaxHeight(value: number | string | undefined): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export interface ToneTableProps {
  children?: JSX.Element;
  /** Wrap the table in Tone's paper card (1px border, 16pt corners, `tone-bg-card`, `shadowCard`); default `true`. */
  bordered?: Live<boolean | undefined>;
  /** Cell padding density: `compact` / `default` (default) / `spacious`. */
  density?: Live<ToneTableDensity | undefined>;
  /** Keep the header row pinned while the body scrolls (`maxHeight` recommended). */
  stickyHeader?: Live<boolean | undefined>;
  /** Scroll viewport maximum height in points (a numeric string such as `"160px"` is parsed). */
  maxHeight?: number | string;
  /** Accessible name of the table. */
  accessibilityLabel?: string | null;
  /** Extra styles on the table root. */
  style?: Live<ViewStyle | undefined>;
  /** Extra styles on the outer wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Extra styles on the scroll viewport. */
  scrollStyle?: Live<ViewStyle | undefined>;
  /** Class on the outer wrapper (Tone `wrapperClassName`). */
  wrapperClass?: string;
  /** Tone parity alias for `wrapperClass`. */
  wrapperClassName?: string;
  /** Class on the scroll viewport (Tone `scrollContainerClassName`). */
  scrollClass?: string;
  /** Tone parity alias for `scrollClass`. */
  scrollContainerClassName?: string;
  /** Class on the table root. */
  class?: string;
  /** Root id; wrapper `${testID}-wrapper`, scroll `${testID}-scroll`, fades `${testID}-fade-start` / `-fade-end`. */
  testID?: string;
}

/**
 * ToneTable: a bordered/scrollable Tone table with sticky header, edge fades
 * and density context for the part components.
 */
export function ToneTable(props: ToneTableProps) {
  const ctx: TableContextValue = {
    density: () => read(props.density) ?? "default",
    // A sticky header pins along a vertical scroll viewport, which only exists when `maxHeight` wraps the table.
    stickyHeader: () => !!read(props.stickyHeader) && normalizeMaxHeight(props.maxHeight) !== undefined,
    section: () => "body",
  };
  const look = tableLook({
    bordered: () => read(props.bordered, true),
    density: ctx.density,
    stickyHeader: ctx.stickyHeader,
    style: props.style,
    wrapperStyle: props.wrapperStyle,
    scrollStyle: props.scrollStyle,
  });
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const tableWidth = signal(0);
  const viewportWidth = signal(0);
  const offsetX = signal(0);
  const maxHeight = () => normalizeMaxHeight(props.maxHeight);
  const overflow = () => Math.max(0, tableWidth() - viewportWidth());
  const cueStart = () => overflow() > 2 && offsetX() > 2;
  const cueEnd = () => overflow() > 2 && offsetX() < overflow() - 2;

  const onScroll = (e: ScrollEvent) => {
    offsetX.set(e.offset.x);
    if (e.size.width > 0) viewportWidth.set(e.size.width);
    if (e.contentSize.width > 0) tableWidth.set(e.contentSize.width);
  };

  const measureTable = (e: { bounds: { size: { width: number } } }) => {
    if (e.bounds.size.width > 0) tableWidth.set(e.bounds.size.width);
  };
  const innerScrollWidth = (): number | "100%" =>
    tableWidth() > 0 ? Math.max(tableWidth(), viewportWidth()) : "100%";

  return (
    <TableContext.Provider value={ctx}>
      <View
        testID={id("wrapper")}
        class={props.wrapperClass ?? props.wrapperClassName}
        style={look.wrapperStyle}
      >
        <Scroll
          testID={id("scroll")}
          horizontal
          class={props.scrollClass ?? props.scrollContainerClassName}
          style={look.scrollStyle()}
          onScroll={onScroll}
          onLayout={(e) => {
            if (e.bounds.size.width > 0) viewportWidth.set(e.bounds.size.width);
          }}
        >
          {maxHeight() !== undefined ? (
            <Scroll
              testID={id("vscroll")}
              style={{ maxHeight: maxHeight(), width: innerScrollWidth() }}
            >
              <BaseTable
                testID={props.testID}
                accessibilityLabel={props.accessibilityLabel}
                class={props.class}
                style={look.tableStyle}
                onLayout={measureTable}
              >
                {props.children}
              </BaseTable>
            </Scroll>
          ) : (
            <BaseTable
              testID={props.testID}
              accessibilityLabel={props.accessibilityLabel}
              class={props.class}
              style={look.tableStyle}
              onLayout={measureTable}
            >
              {props.children}
            </BaseTable>
          )}
        </Scroll>
        {cueStart() ? (
          <View testID={id("fade-start")} accessibilityElementsHidden style={look.fadeStyle("start")} />
        ) : null}
        {cueEnd() ? (
          <View testID={id("fade-end")} accessibilityElementsHidden style={look.fadeStyle("end")} />
        ) : null}
      </View>
    </TableContext.Provider>
  );
}

export interface ToneTablePartProps {
  children?: JSX.Element | string | number;
  testID?: string;
  class?: string;
  style?: Live<ViewStyle | undefined>;
}

export function ToneTableHeader(props: ToneTablePartProps) {
  const ctx = TableContext();
  const look = tableLook({ density: ctx.density, stickyHeader: ctx.stickyHeader });
  return (
    <TableContext.Provider value={sectionContext(ctx, "header")}>
      <BaseTableHeader testID={props.testID} class={props.class} style={{ ...look.headerStyle, ...(read(props.style) ?? {}) }}>
        {props.children as JSX.Element}
      </BaseTableHeader>
    </TableContext.Provider>
  );
}

export function ToneTableBody(props: ToneTablePartProps) {
  const ctx = TableContext();
  const look = tableLook({ density: ctx.density, stickyHeader: ctx.stickyHeader });
  return (
    <TableContext.Provider value={sectionContext(ctx, "body")}>
      <BaseTableBody testID={props.testID} class={props.class} style={{ ...look.bodyStyle, ...(read(props.style) ?? {}) }}>
        {props.children as JSX.Element}
      </BaseTableBody>
    </TableContext.Provider>
  );
}

export function ToneTableFooter(props: ToneTablePartProps) {
  const ctx = TableContext();
  const look = tableLook({ density: ctx.density, stickyHeader: ctx.stickyHeader });
  return (
    <TableContext.Provider value={sectionContext(ctx, "footer")}>
      <BaseTableFooter testID={props.testID} class={props.class} style={{ ...look.footerStyle, ...(read(props.style) ?? {}) }}>
        {props.children as JSX.Element}
      </BaseTableFooter>
    </TableContext.Provider>
  );
}

export interface ToneTableRowProps {
  children?: JSX.Element;
  /** Mark the row selected (`tone-bg-selected` background and `selected` accessibility state). */
  selected?: boolean;
  /** Pressing/clicking the row (also makes it a keyboard press target). */
  onPress?: () => void;
  accessibilityLabel?: string | null;
  testID?: string;
  class?: string;
  style?: Live<ViewStyle | undefined>;
}

export function ToneTableRow(props: ToneTableRowProps) {
  const ctx = TableContext();
  const look = tableLook({ density: ctx.density, stickyHeader: ctx.stickyHeader });
  const section = ctx.section();
  const selected = () => !!props.selected;
  return (
    <View
      testID={props.testID}
      role="row"
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      accessibilityState={selected() ? { selected: true } : undefined}
      onPress={props.onPress}
      focusable={props.onPress ? true : undefined}
      class={props.class}
      style={{ ...look.rowStyle(section, selected()), ...(read(props.style) ?? {}) }}
      hoverStyle={look.rowHoverStyle(section, selected())}
      activeStyle={props.onPress ? look.rowActiveStyle : undefined}
    >
      {props.children}
    </View>
  );
}

export interface ToneTableHeadProps {
  children?: JSX.Element | string | number;
  /** Make the header a sort button; `onSort` fires on press. */
  sortable?: boolean;
  /** Current sort direction (`"asc"`, `"desc"` or `null`). */
  sortDirection?: ToneTableSortDirection;
  /** The header was pressed to sort. */
  onSort?: () => void;
  /** Horizontal alignment (default `"start"`). */
  align?: "start" | "center" | "end";
  /** Accessible name for the sort button / header cell when the content is not enough. */
  accessibilityLabel?: string | null;
  testID?: string;
  class?: string;
  style?: Live<ViewStyle | undefined>;
}

export function ToneTableHead(props: ToneTableHeadProps) {
  const ctx = TableContext();
  const look = tableLook({ density: ctx.density, stickyHeader: ctx.stickyHeader });
  const align = alignOf(props.align);
  const active = () => props.sortDirection === "asc" || props.sortDirection === "desc";
  const desc = () => props.sortDirection === "desc";
  const hint = () =>
    active() ? (props.sortDirection === "asc" ? "Sorted ascending" : "Sorted descending") : "Not sorted";
  const label =
    typeof props.children === "string" || typeof props.children === "number" ? (
      <Text style={look.headTextStyle(align)}>{props.children}</Text>
    ) : (
      props.children
    );
  return (
    <BaseTableHead
      testID={props.testID}
      class={props.class}
      style={{ ...look.headCellStyle(align), ...(read(props.style) ?? {}) }}
    >
      {props.sortable ? (
        <Button
          testID={props.testID ? `${props.testID}-sort` : undefined}
          accessibilityLabel={props.accessibilityLabel ?? undefined}
          accessibilityHint={hint()}
          style={look.sortButtonStyle(align, ctx.density())}
          hoverStyle={look.sortButtonHoverStyle}
          activeStyle={look.sortButtonActiveStyle}
          focusVisibleStyle={look.sortButtonFocusVisibleStyle}
          onPress={() => props.onSort?.()}
        >
          {typeof props.children === "string" || typeof props.children === "number" ? (
            <Text style={look.headTextStyle(align)}>{props.children}</Text>
          ) : (
            props.children
          )}
          <View
            testID={props.testID ? `${props.testID}-arrow` : undefined}
            accessibilityElementsHidden
            style={look.sortGlyphBoxStyle(desc())}
          >
            <Text style={look.sortGlyphStyle(active())}>{active() ? "↑" : "⇅"}</Text>
          </View>
        </Button>
      ) : (
        label
      )}
    </BaseTableHead>
  );
}

export interface ToneTableCellProps {
  children?: JSX.Element | string | number;
  /** Horizontal alignment (default `"start"`). */
  align?: "start" | "center" | "end";
  testID?: string;
  class?: string;
  style?: Live<ViewStyle | undefined>;
}

export function ToneTableCell(props: ToneTableCellProps) {
  const ctx = TableContext();
  const look = tableLook({ density: ctx.density, stickyHeader: ctx.stickyHeader });
  const section = ctx.section();
  const align = alignOf(props.align);
  return (
    <BaseTableCell
      testID={props.testID}
      class={props.class}
      style={{ ...look.cellStyle(section, align), ...(read(props.style) ?? {}) }}
    >
      {textChild(props.children, look.cellTextStyle(section, align))}
    </BaseTableCell>
  );
}

export interface ToneTableCaptionProps {
  children?: JSX.Element | string | number;
  testID?: string;
  class?: string;
  style?: Live<ViewStyle | undefined>;
}

export function ToneTableCaption(props: ToneTableCaptionProps) {
  const look = tableLook({});
  return (
    <BaseTableCaption testID={props.testID} class={props.class} style={read(props.style)}>
      {textChild(props.children, look.captionStyle)}
    </BaseTableCaption>
  );
}

export {
  ToneTable as Table,
  ToneTableHeader as TableHeader,
  ToneTableBody as TableBody,
  ToneTableFooter as TableFooter,
  ToneTableRow as TableRow,
  ToneTableHead as TableHead,
  ToneTableCell as TableCell,
  ToneTableCaption as TableCaption,
};

export default ToneTable;
