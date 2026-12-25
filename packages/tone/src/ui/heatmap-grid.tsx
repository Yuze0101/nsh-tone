/**
 * ToneHeatmapGrid — Tone UI's activity heatmap on NSH.
 *
 * Native `View` cells in a 7-row (Sunday..Saturday) calendar grid inside a
 * horizontal `Scroll` (scrollbar hidden): 12×12pt cells with a 4pt gap,
 * `surface-muted` fill and `tone-border-subtle` border, intensity overlays in
 * the sequential chart palette at five quantised levels, and an active cell
 * (hovered or focused) with a `tone-ink` border and a static 1.18× scale.
 * Above the grid a header shows the hovered cell's readout (`count unit ·`
 * mono `date` `· label`) or the formatted total, beside a Less–More legend
 * of five 10pt swatches. The grid is `role="grid"` with roving focus: Tab
 * enters the current cell, ArrowDown/Up step days, ArrowRight/Left step
 * weeks (+/−7), Home/End jump to the ends, and hovering/focusing a cell
 * updates the readout. Empty data renders the bordered subtle box.
 *
 * NSH deviations: static final geometry (no enter/transition motion; the
 * active 1.18× scale is static and applied unless nothing is active), the
 * scroll container is NSH `Scroll` (horizontal, `scrollbar={false}`), cells
 * are focusable Views (`role="cell"`) with roving focus instead of HTML
 * buttons, and `data-tone-*` / arbitrary HTML pass-through do not apply.
 */
import {
  Scroll,
  computed,
  locale as nshLocale,
  signal,
  Text,
  View,
  type JSX,
  type KeyEvent,
  type ViewRef,
} from "nsh";
import {
  HEATMAP_LEVEL_COUNT,
  heatmapGridLook,
  nextHeatmapIndex,
  type ToneHeatmapCell,
} from "../looks/heatmap-grid";

export type { ToneHeatmapCell };

export interface ToneHeatmapGridProps {
  /** Calendar cells (`date` drives the leading weekday alignment; `count` drives the level). */
  data: ReadonlyArray<ToneHeatmapCell>;
  /** Unit label in the readout (default `"events"` / `"次活动"` by locale). */
  unitLabel?: string;
  /** Empty-state label (default `"No data"` / `"暂无数据"` by locale). */
  emptyLabel?: string;
  /** Copy locale (`en` / `zh*`). */
  locale?: string;
  /** Extra classes. */
  className?: string;
  /** Extra classes (alias). */
  class?: string;
  /** Test ID prefix; sub-elements add `-header`, `-summary`, `-legend`, `-scroll`, `-grid`, `-cell-<idx>`, `-empty`, etc. */
  testID?: string;
  /** Extra root styles merged last. */
  style?: import("nsh").ViewStyle;
}

const LEVELS = Array.from({ length: HEATMAP_LEVEL_COUNT }, (_, i) => i);

export function ToneHeatmapGrid(props: ToneHeatmapGridProps): JSX.Element {
  const hoverIdx = signal<number | null>(null);
  const focusIdx = signal(0);
  const cellRefs = new Map<number, ViewRef>();
  const locale = (): string => props.locale ?? nshLocale();

  const look = heatmapGridLook({
    data: () => props.data ?? [],
    unitLabel: () => props.unitLabel,
    emptyLabel: () => props.emptyLabel,
    locale,
    hoverIdx: () => hoverIdx(),
    focusIdx: () => focusIdx(),
    style: () => props.style,
  });

  const empty = computed(() => look.isEmpty());
  const weekGrid = computed(() => look.weekGrid());
  const count = (): number => look.data().length;

  const setHover = (idx: number | null): void => {
    if (hoverIdx() !== idx) hoverIdx.set(idx);
  };
  const clearHover = (idx: number): void => {
    if (hoverIdx() === idx) hoverIdx.set(null);
  };

  const focusCell = (nextIdx: number): void => {
    focusIdx.set(nextIdx);
    const run = () => cellRefs.get(nextIdx)?.focus();
    run();
    setTimeout(run, 0);
  };

  const handleCellKeyDown = (e: KeyEvent, idx: number): void => {
    if (e.isComposing) return;
    const next = nextHeatmapIndex(idx, count(), e.key);
    if (next === undefined || next === idx) return;
    focusCell(next);
  };

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle()}
    >
      <If when={empty()}>
        {() => (
          <View
            testID={base("empty")}
            role="image"
            accessibilityLabel={look.copy().ariaLabel}
            style={look.emptyStyle()}
          >
            <Text testID={base("empty-text")} style={look.emptyTextStyle()}>
              {look.emptyText()}
            </Text>
          </View>
        )}
      </If>
      <If when={!empty()}>
        {() => (
          <>
            <View testID={base("header")} style={look.headerStyle()}>
              <View testID={base("summary-row")} style={look.summaryRowStyle()}>
                <Text testID={base("summary")} style={look.summaryStrongStyle()}>
                  {look.summaryStrong()}
                </Text>
                <If when={!look.summaryIsHovered()}>
                  {() => (
                    <Text testID={base("summary-unit")} style={look.summaryTextStyle()}>
                      {look.unit()}
                    </Text>
                  )}
                </If>
                <If when={look.summaryIsHovered()}>
                  {() => (
                    <>
                      <Text testID={base("summary-sep")} style={look.summarySepStyle()}>
                        ·
                      </Text>
                      <Text testID={base("summary-date")} style={look.summaryDateStyle()}>
                        {look.summaryDate()}
                      </Text>
                      <If when={look.summaryLabel() !== ""}>
                        {() => (
                          <>
                            <Text
                              testID={base("summary-label-sep")}
                              style={look.summarySepStyle()}
                            >
                              ·
                            </Text>
                            <Text testID={base("summary-label")} style={look.summaryLabelStyle()}>
                              {look.summaryLabel()}
                            </Text>
                          </>
                        )}
                      </If>
                    </>
                  )}
                </If>
              </View>
              <View testID={base("legend")} style={look.legendStyle()}>
                <Text testID={base("legend-less")} style={look.legendTextStyle()}>
                  {look.copy().less}
                </Text>
                <Each of={LEVELS} key={(lvl) => lvl}>
                  {(lvl) => (
                    <View testID={base(`swatch-${lvl()}`)} style={look.swatchStyle(lvl())} />
                  )}
                </Each>
                <Text testID={base("legend-more")} style={look.legendTextStyle()}>
                  {look.copy().more}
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
                accessibilityLabel={look.copy().ariaLabel}
                style={look.gridStyle()}
              >
                <Each of={weekGrid().rows} key={(_row, rowIdx) => rowIdx}>
                  {(row, rowIdx) => (
                    <View testID={base(`row-${rowIdx()}`)} role="row" style={look.rowStyle()}>
                      <Each
                        of={row()}
                        key={(entry, colIdx) =>
                          entry ? `${entry.cell.date}-${entry.idx}` : `pad-${colIdx}`
                        }
                      >
                        {(entry, colIdx) => (
                          <>
                            <If when={entry() === null}>
                              {() => (
                                <View
                                  testID={base(`pad-${rowIdx()}-${colIdx()}`)}
                                  role="cell"
                                  accessibilityElementsHidden
                                  importantForAccessibility="no-hide-descendants"
                                  style={look.placeholderStyle()}
                                />
                              )}
                            </If>
                            <If when={entry() !== null}>
                              {() => {
                                const idx = entry()!.idx;
                                return (
                                  <View
                                    testID={base(`cell-${idx}`)}
                                    role="cell"
                                    focusable={idx === look.focusIndex()}
                                    accessibilityLabel={`${entry()!.cell.date}: ${look.cellCount(idx)} ${look.unit()}`}
                                    accessibilityState={{ selected: look.hoveredIdx() === idx }}
                                    ref={(nodeRef: unknown) => {
                                      if (nodeRef) cellRefs.set(idx, nodeRef as ViewRef);
                                      else cellRefs.delete(idx);
                                    }}
                                    onMouseEnter={() => setHover(idx)}
                                    onMouseLeave={() => clearHover(idx)}
                                    onFocus={() => {
                                      focusIdx.set(idx);
                                      setHover(idx);
                                    }}
                                    onBlur={() => clearHover(idx)}
                                    onKeyDown={(e) => handleCellKeyDown(e, idx)}
                                    style={look.cellStyle(idx, look.hoveredIdx() === idx)}
                                    focusVisibleStyle={look.focusVisibleStyle()}
                                  >
                                    <If when={look.cellLevel(idx) > 0}>
                                      {() => (
                                        <View
                                          testID={base(`cell-fill-${idx}`)}
                                          style={look.cellFillStyle(idx)}
                                        />
                                      )}
                                    </If>
                                  </View>
                                );
                              }}
                            </If>
                          </>
                        )}
                      </Each>
                    </View>
                  )}
                </Each>
              </View>
            </Scroll>
          </>
        )}
      </If>
    </View>
  );
}

export default ToneHeatmapGrid;
