/**
 * ToneMatrixHeatmap — Tone UI's 2D X × Y matrix heatmap on NSH.
 *
 * Native `View` cells in a `role="grid"` of `role="row"` rows (row-label
 * column `minmax(56px, 84px)` grown from a measured width, data columns
 * `minmax(36px, 1fr)` in a horizontal `Scroll` when the content overflows),
 * 32pt rows, 4pt gaps, `surface-muted` cells rounded to `radii.sm` and
 * bordered `tone-border-subtle`. Values normalise to the finite cell range
 * (`minValue`/`maxValue` overrides), quantise into 5 sequential levels
 * (`tone-chart-seq-1..5`) or custom `colorVar` overlay fills (0.05 / 0.1 +
 * ratio × 0.84 opacity), and pick readable ink (`tone-ink` / `on-warning` /
 * `on-primary` / `on-accent`). Above the grid a polite live readout shows
 * the hovered/focused cell (`Y × X · value unit · label`, or the range
 * `Range lo – hi unit` when idle) beside a 5-swatch legend (`lo`/`hi`).
 * Hovering/focusing highlights the active cell (ink border) and its row and
 * column (strong border crosshair); the plain click or Enter/Space fires
 * `onCellClick` with the raw cell and axis labels. Roving focus: Tab enters
 * the current cell, Arrow keys step x/y clamped, Home/End jump columns, and
 * the empty box (140pt) shows the no-data copy.
 *
 * NSH deviations: static borders/fills (no colour transitions), cells are
 * focusable Views (`role="cell"`) with roving focus instead of HTML buttons,
 * the header's `rowheader` role is `cell` because NSH lacks a rowheader role,
 * a measured container width replaces CSS grid track sizing, and
 * `data-tone-*` / arbitrary HTML pass-through do not apply.
 */
import {
  Scroll,
  locale as nshLocale,
  signal,
  Text,
  View,
  type JSX,
  type KeyEvent,
  type PressEvent,
  type TextStyle,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import {
  MATRIX_HEATMAP_DEFAULT_WIDTH,
  matrixHeatmapKey,
  matrixHeatmapLook,
  nextMatrixHeatmapCoord,
  type MatrixHeatmapCoord,
  type ToneMatrixHeatmapCell,
} from "../looks/matrix-heatmap";

export type { ToneMatrixHeatmapCell };

export interface ToneMatrixHeatmapProps {
  /** Column labels (X axis). */
  xLabels: ReadonlyArray<string>;
  /** Row labels (Y axis). */
  yLabels: ReadonlyArray<string>;
  /** Cells `{ x, y, value, label? }` (last cell per coordinate wins). */
  cells: ReadonlyArray<ToneMatrixHeatmapCell>;
  /** Custom cell fill colour: token name, `var(--token)`, `#hex` or `rgb()`/`hsl()`. */
  colorVar?: string;
  /** Show values inside cells (default true). */
  showValues?: boolean;
  /** Cell value formatter (default grouped `formatToneNumber`). */
  valueFormatter?: (value: number) => string;
  /** Unit appended to the readout, legend endpoints and cell aria labels. */
  unitLabel?: string;
  /** Lower domain bound (default: finite minimum of the cells). */
  minValue?: number;
  /** Upper domain bound (default: finite maximum of the cells). */
  maxValue?: number;
  /** Fired on pointer click or Enter/Space with the raw cell + x/y labels. */
  onCellClick?: (cell: ToneMatrixHeatmapCell & { xLabel: string; yLabel: string }) => void;
  /** Accessible name for the grid and empty box. */
  ariaLabel?: string;
  /** Empty-state label (default `"No data"` / `"暂无数据"` by locale). */
  emptyLabel?: string;
  /** Copy locale (`en` / `zh*`). */
  locale?: string;
  /** Extra classes. */
  className?: string;
  /** Extra classes (alias). */
  class?: string;
  /** Test ID prefix; sub-elements add `-readout`, `-range`, `-active-label`, `-active-value`, `-active-note`, `-legend`, `-legend-lo`, `-legend-hi`, `-swatch-<lvl>`, `-swatch-fill-<lvl>`, `-scroll`, `-grid`, `-head-row`, `-corner`, `-x-<n>`, `-row-<n>`, `-y-<n>`, `-cell-<x>-<y>`, `-cell-fill-<x>-<y>`, `-cell-value-<x>-<y>`, `-empty`, `-empty-text`. */
  testID?: string;
  /** Extra root styles merged last. */
  style?: ViewStyle;
}

export function ToneMatrixHeatmap(props: ToneMatrixHeatmapProps): JSX.Element {
  const hovered = signal<MatrixHeatmapCoord | null>(null);
  const focusPos = signal<MatrixHeatmapCoord>({ x: 0, y: 0 });
  const measuredWidth = signal(MATRIX_HEATMAP_DEFAULT_WIDTH);
  const cellRefs = new Map<string, ViewRef>();

  const look = matrixHeatmapLook({
    width: measuredWidth,
    xLabels: () => props.xLabels ?? [],
    yLabels: () => props.yLabels ?? [],
    cells: () => props.cells ?? [],
    colorVar: () => props.colorVar,
    showValues: () => props.showValues,
    valueFormatter: () => props.valueFormatter,
    unitLabel: () => props.unitLabel,
    minValue: () => props.minValue,
    maxValue: () => props.maxValue,
    ariaLabel: () => props.ariaLabel,
    emptyLabel: () => props.emptyLabel,
    locale: () => props.locale ?? nshLocale(),
    hovered: () => hovered(),
    focus: () => focusPos(),
    clickable: () => !!props.onCellClick,
    style: () => props.style,
  });

  const setHovered = (next: MatrixHeatmapCoord | null): void => {
    const cur = hovered();
    if (next === null) {
      if (cur !== null) hovered.set(null);
      return;
    }
    if (cur === null || cur.x !== next.x || cur.y !== next.y) {
      hovered.set({ x: next.x, y: next.y });
    }
  };
  const clearHoverAt = (x: number, y: number): void => {
    const cur = hovered();
    if (cur !== null && cur.x === x && cur.y === y) hovered.set(null);
  };

  const focusCell = (nx: number, ny: number): void => {
    focusPos.set({ x: nx, y: ny });
    const run = () => cellRefs.get(matrixHeatmapKey(nx, ny))?.focus();
    run();
    setTimeout(run, 0);
  };

  const activateCell = (x: number, y: number): void => {
    focusPos.set({ x, y });
    const raw = look.rawCellAt(x, y);
    const xl = look.xLabels()[x];
    const yl = look.yLabels()[y];
    if (raw && xl !== undefined && yl !== undefined && props.onCellClick) {
      props.onCellClick({ ...raw, xLabel: xl, yLabel: yl });
    }
  };

  const handleCellKeyDown = (e: KeyEvent, x: number, y: number): void => {
    if (e.isComposing) return;
    if (props.onCellClick && (e.key === "Enter" || e.key === " ")) {
      activateCell(x, y);
      return;
    }
    const next = nextMatrixHeatmapCoord(
      x,
      y,
      look.xLabels().length,
      look.yLabels().length,
      e.key
    );
    if (!next) return;
    if (next.x !== x || next.y !== y) focusCell(next.x, next.y);
  };

  const handlePress = (e: PressEvent, x: number, y: number): void => {
    if (e.clickCount === 0) return;
    activateCell(x, y);
  };

  const handleLayout = (e: { bounds: { size: { width: number } } }): void => {
    const w = Math.floor(e.bounds.size.width);
    if (Number.isFinite(w) && w > 0 && w !== measuredWidth()) measuredWidth.set(w);
  };

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle()}
      onLayout={handleLayout}
    >
      <If when={look.isEmpty()}>
        {() => (
          <View
            testID={base("empty")}
            role="image"
            accessibilityLabel={look.emptyAriaLabel()}
            style={look.emptyStyle()}
          >
            <Text testID={base("empty-text")} style={look.emptyTextStyle()}>
              {look.emptyText()}
            </Text>
          </View>
        )}
      </If>
      <If when={!look.isEmpty()}>
        {() => (
          <>
            <View testID={base("top")} style={look.topStyle()}>
              <View
                testID={base("readout")}
                accessibilityLiveRegion="polite"
                style={look.readoutStyle()}
              >
                <If when={look.active() === null}>
                  {() => (
                    <Text testID={base("range")} style={look.rangeTextStyle()}>
                      {look.rangeText()}
                    </Text>
                  )}
                </If>
                <If when={look.active() !== null}>
                  {() => (
                    <>
                      <Text testID={base("active-label")} style={look.activeLabelStyle()}>
                        {look.activeLabel()}
                      </Text>
                      <Text testID={base("active-sep")} style={look.sepStyle()}>
                        ·
                      </Text>
                      <Text testID={base("active-value")} style={look.activeValueStyle()}>
                        {look.activeValue()}
                      </Text>
                      <If when={look.activeNote() !== ""}>
                        {() => (
                          <>
                            <Text testID={base("active-note-sep")} style={look.sepStyle()}>
                              ·
                            </Text>
                            <Text
                              testID={base("active-note")}
                              style={look.activeNoteStyle()}
                            >
                              {look.activeNote()}
                            </Text>
                          </>
                        )}
                      </If>
                    </>
                  )}
                </If>
              </View>
              <View testID={base("legend")} style={look.legendStyle()}>
                <Text testID={base("legend-lo")} style={look.legendTextStyle()}>
                  {look.format(look.range().lo)}
                </Text>
                <Each of={look.legendSwatches()} key={(item) => item.level}>
                  {(item) => (
                    <View
                      testID={base(`swatch-${item().level}`)}
                      style={item().style}
                    >
                      <If when={item().visible}>
                        {() => (
                          <View
                            testID={base(`swatch-fill-${item().level}`)}
                            style={item().fillStyle}
                          />
                        )}
                      </If>
                    </View>
                  )}
                </Each>
                <Text testID={base("legend-hi")} style={look.legendTextStyle()}>
                  {look.format(look.range().hi)}
                </Text>
              </View>
            </View>
            <Scroll
              testID={base("scroll")}
              horizontal
              scrollbar={false}
              style={look.scrollStyle()}
            >
              <View
                testID={base("grid")}
                role="grid"
                accessibilityLabel={look.gridAriaLabel()}
                style={look.gridStyle()}
              >
                <View testID={base("head-row")} role="row" style={look.rowStyle("header")}>
                  <View
                    testID={base("corner")}
                    role="columnheader"
                    accessibilityLabel={look.copy().rowHeader}
                    style={look.cornerStyle()}
                  />
                  <Each of={look.columns()} key={(col) => col.index}>
                    {(col) => (
                      <Text
                        testID={base(`x-${col().index}`)}
                        role="columnheader"
                        style={look.xHeaderStyle(col().index)}
                      >
                        {col().label}
                      </Text>
                    )}
                  </Each>
                </View>
                <Each of={look.rows()} key={(row) => row.index}>
                  {(row) => {
                    const y = row().index;
                    return (
                      <View
                        testID={base(`row-${y}`)}
                        role="row"
                        style={look.rowStyle("body")}
                      >
                        <Text
                          testID={base(`y-${y}`)}
                          role="cell"
                          style={look.yHeaderStyle(y)}
                        >
                          {row().label}
                        </Text>
                        <Each of={look.columns()} key={(col) => col.index}>
                          {(col) => {
                            const x = col().index;
                            return (
                              <View
                                testID={base(`cell-${x}-${y}`)}
                                role="cell"
                                focusable={look.isCellFocusable(x, y)}
                                accessibilityLabel={look.cellAriaLabel(x, y)}
                                accessibilityState={{ selected: look.isHovered(x, y) }}
                                ref={(nodeRef: unknown) => {
                                  const key = matrixHeatmapKey(x, y);
                                  if (nodeRef) cellRefs.set(key, nodeRef as ViewRef);
                                  else cellRefs.delete(key);
                                }}
                                onMouseEnter={() => setHovered({ x, y })}
                                onMouseLeave={() => clearHoverAt(x, y)}
                                onFocus={() => {
                                  focusPos.set({ x, y });
                                  setHovered({ x, y });
                                }}
                                onBlur={() => clearHoverAt(x, y)}
                                onPress={(e: PressEvent) => handlePress(e, x, y)}
                                onKeyDown={(e: KeyEvent) => handleCellKeyDown(e, x, y)}
                                style={look.cellStyle(x, y)}
                                focusVisibleStyle={look.cellFocusStyle()}
                              >
                                <If when={look.cellFillVisible(x, y)}>
                                  {() => (
                                    <View
                                      testID={base(`cell-fill-${x}-${y}`)}
                                      style={look.cellFillStyle(x, y)}
                                    />
                                  )}
                                </If>
                                <If when={look.cellShowValue(x, y)}>
                                  {() => (
                                    <Text
                                      testID={base(`cell-value-${x}-${y}`)}
                                      style={look.cellValueStyle(x, y)}
                                    >
                                      {look.cellValueText(x, y)}
                                    </Text>
                                  )}
                                </If>
                              </View>
                            );
                          }}
                        </Each>
                      </View>
                    );
                  }}
                </Each>
              </View>
            </Scroll>
          </>
        )}
      </If>
    </View>
  );
}

export default ToneMatrixHeatmap;
