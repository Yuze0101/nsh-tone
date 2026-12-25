/**
 * ToneComboChart — Tone UI's dual-axis bar + line combination chart on NSH.
 *
 * An NSH `Canvas` draws horizontal grid lines (from the bars' left ticks, or
 * the lines' right ticks when no bars are visible), the 6pt hover slot band,
 * grouped or stacked bars on the left include-zero axis (0.88 / 0.9 alpha,
 * 0.42 when another slot is hovered), line series on the independent right
 * axis (2pt monotone/linear/step strokes, `[4, 4]` dashed when `dashed`,
 * 4pt points with a 2pt surface ring for single points) and reference lines
 * (1.25pt dashed `[4, 3]`); the hover crosshair and surface-ringed line dots
 * are drawn on the Canvas too. Native `Text`/`View` overlays provide the left
 * and right tick rows, top axis captions, thinned category labels, reference
 * labels, the toggleable legend above the plot, the floating glass tooltip
 * (bars then lines, their own formatters), a polite live region and the empty
 * box. Supports `stackedBars`, `curve`, `barRadius`, `showGrid`, `showLegend`,
 * `syncId` with `ToneChartSyncProvider`, pointer hover/click and keyboard
 * ArrowLeft/Right, Home/End, Escape, Enter/Space.
 *
 * NSH deviations: static bars and lines (no spring grow / path draw-in /
 * stagger animation; bar alpha is static), tooltip without enter/exit motion,
 * and pointer resolution on the category axis only.
 */
import {
  Canvas,
  computed,
  locale as nshLocale,
  signal,
  Text,
  View,
  type JSX,
  type KeyEvent,
  type MouseEvent,
  type PressEvent,
  type TextStyle,
  type ViewStyle,
} from "nsh";
import {
  buildChartPointClickPayload,
  nextChartHoverIndex,
  type ToneChartCurve,
  type ToneChartPointClickPayload,
  type ToneChartSeries,
} from "../looks/chart";
import type { ToneBarSeries } from "../looks/bar-chart";
import {
  comboChartLook,
  resolveComboHoverSlot,
  type ToneComboReferenceLine,
} from "../looks/combo-chart";
import { useToneChartSync } from "./chart-sync";

export type {
  ToneBarSeries,
  ToneChartCurve,
  ToneChartPointClickPayload,
  ToneChartSeries,
  ToneComboReferenceLine,
};

export interface ToneComboChartProps {
  /** Category labels (one slot per label). */
  labels: ReadonlyArray<string>;
  /** Bar series drawn against the left axis (grouped or stacked). */
  barSeries: ReadonlyArray<ToneBarSeries>;
  /** Line series drawn against the right axis. */
  lineSeries: ReadonlyArray<ToneChartSeries>;
  /** Chart height in points (default 240). */
  height?: number;
  /** Left axis caption (raises the top padding to 22pt). */
  leftAxisLabel?: string;
  /** Right axis caption shown when lines are visible. */
  rightAxisLabel?: string;
  /** Left tick formatter (default `formatDefaultChartYTick`). */
  leftTickFormatter?: (value: number) => string;
  /** Right tick formatter (default `formatDefaultChartYTick`). */
  rightTickFormatter?: (value: number) => string;
  /** Left bar value formatter for tooltip/readout (default grouped number). */
  leftValueFormatter?: (value: number) => string;
  /** Right line value formatter for tooltip/readout (default grouped number). */
  rightValueFormatter?: (value: number) => string;
  /** Stack bars cumulatively per category. */
  stackedBars?: boolean;
  /** Line interpolation: `"smooth"` (default), `"linear"` or `"step"`. */
  curve?: ToneChartCurve;
  /** Bar corner radius in points (default 4). */
  barRadius?: number;
  /** Show horizontal grid lines (default true). */
  showGrid?: boolean;
  /** Show the toggleable legend above the plot (default true). */
  showLegend?: boolean;
  /** Shared channel ID for synchronized hover inside `ToneChartSyncProvider`. */
  syncId?: string;
  /** Reference lines bound to the left (default) or right axis. */
  referenceLines?: ReadonlyArray<ToneComboReferenceLine>;
  /** Fired when a category is activated by pointer click or Enter/Space. */
  onPointClick?: (payload: ToneChartPointClickPayload) => void;
  /** Accessible chart name (default `"Dual-axis combination chart"`). */
  ariaLabel?: string;
  /** Empty-state label (default `"No data"` / `"暂无数据"` by locale). */
  emptyLabel?: string;
  /** Copy locale (`en` / `zh*`). */
  locale?: string;
  /** Extra classes. */
  className?: string;
  /** Extra classes (alias). */
  class?: string;
  /** Test ID prefix; sub-elements add `-plot`, `-canvas`, `-tooltip`, `-legend-<id>`, etc. */
  testID?: string;
  /** Extra root styles merged last. */
  style?: ViewStyle;
}

export function ToneComboChart(props: ToneComboChartProps): JSX.Element {
  const localHover = signal<number | null>(null);
  const hidden = signal<ReadonlySet<string>>(new Set<string>());
  const measuredWidth = signal(480);
  const sync = useToneChartSync(props.syncId);
  let pointerDown = false;

  const labels = (): ReadonlyArray<string> => props.labels ?? [];
  const barSeries = (): ReadonlyArray<ToneBarSeries> => props.barSeries ?? [];
  const lineSeries = (): ReadonlyArray<ToneChartSeries> => props.lineSeries ?? [];
  const locale = (): string => props.locale ?? nshLocale();

  const useSync = (): boolean => Boolean(props.syncId && sync.isSynced);
  const effectiveHover = (): number | null => {
    const count = labels().length;
    if (useSync()) {
      const idx = sync.activeIndex();
      return idx !== null && Number.isInteger(idx) && idx >= 0 && idx < count ? idx : null;
    }
    const idx = localHover();
    return idx !== null && idx >= 0 && idx < count ? idx : null;
  };
  const setHover = (idx: number | null): void => {
    if (useSync()) {
      sync.setActiveIndex(idx, idx !== null ? labels()[idx] : undefined);
    } else if (localHover() !== idx) {
      localHover.set(idx);
    }
  };

  const look = comboChartLook({
    width: measuredWidth,
    height: () => props.height,
    labels,
    barSeries,
    lineSeries,
    stackedBars: () => props.stackedBars,
    curve: () => props.curve,
    barRadius: () => props.barRadius,
    showGrid: () => props.showGrid,
    showLegend: () => props.showLegend,
    syncId: () => props.syncId,
    referenceLines: () => props.referenceLines,
    hiddenIds: hidden,
    hoverIdx: effectiveHover,
    leftAxisLabel: () => props.leftAxisLabel,
    rightAxisLabel: () => props.rightAxisLabel,
    leftTickFormatter: () => props.leftTickFormatter,
    rightTickFormatter: () => props.rightTickFormatter,
    leftValueFormatter: () => props.leftValueFormatter,
    rightValueFormatter: () => props.rightValueFormatter,
    ariaLabel: () => props.ariaLabel,
    emptyLabel: () => props.emptyLabel,
    locale,
    clickable: () => !!props.onPointClick,
    style: () => props.style,
  });

  const empty = computed(() => look.isEmpty());
  const layout = computed(() => look.layout());
  const hoverIdx = computed(() => look.hoverIndex());
  const visibleBars = computed(() => look.visibleBars());
  const visibleLines = computed(() => look.visibleLines());
  const tickItems = computed(() => look.leftTicks());
  const rightTickItems = computed(() => look.rightTicks());
  const categoryItems = computed(() => look.categoryItems());
  const refItems = computed(() => look.refItems());
  const legendItems = computed(() => look.legendItems());
  const readout = computed(() => look.readout());
  const showLeftAxisLabel = computed(() => look.leftAxisLabel() !== "");
  const showRightAxisLabel = computed(
    () => look.rightAxisLabel() !== "" && look.visibleLines().length > 0
  );
  const tooltipShow = computed(() => hoverIdx() !== null);
  const tooltipLabel = computed(() => look.tooltipLabel());
  const tooltipRows = computed(() => look.tooltipRows());
  const tooltipStyle = computed(() => look.tooltipStyle(look.tooltipMetrics()));
  const inSync = (): boolean => useSync();
  const syncActive = computed(() => (inSync() ? sync.activeIndex() : null));

  const activatePoint = (idx: number | null): void => {
    if (idx === null) return;
    if (idx !== effectiveHover()) setHover(idx);
    const click = props.onPointClick;
    if (click) {
      click(
        buildChartPointClickPayload(idx, labels(), [...visibleBars(), ...visibleLines()])
      );
    }
  };

  const handleKeyDown = (e: KeyEvent): void => {
    if (e.isComposing) return;
    const count = labels().length;
    if (count === 0) return;
    if (props.onPointClick && effectiveHover() !== null && (e.key === "Enter" || e.key === " ")) {
      activatePoint(effectiveHover());
      return;
    }
    const next = nextChartHoverIndex(effectiveHover(), count, e.key, false);
    if (next === undefined) return;
    setHover(next);
  };

  const slotAt = (x: number): number | null => {
    if (labels().length === 0) return null;
    return resolveComboHoverSlot(x, layout());
  };

  const handlePressDown = (): void => {
    pointerDown = true;
  };

  const handlePress = (e: PressEvent): void => {
    pointerDown = false;
    // Keyboard / assistive activation arrives as detail 0; Enter and Space
    // are handled in onKeyDown so they never double-fire.
    if (e.clickCount === 0) return;
    activatePoint(slotAt(e.position.x));
  };

  const handleMouseMove = (e: MouseEvent): void => {
    const slot = slotAt(e.position.x);
    if (slot !== effectiveHover()) setHover(slot);
  };

  const handleMouseLeave = (): void => {
    if (effectiveHover() !== null) setHover(null);
  };

  const handleFocus = (): void => {
    if (pointerDown) {
      pointerDown = false;
      return;
    }
    if (effectiveHover() === null && labels().length > 0) setHover(0);
  };

  const handleBlur = (): void => {
    pointerDown = false;
    if (effectiveHover() !== null) setHover(null);
  };

  const handlePlotLayout = (e: { bounds: { size: { width: number } } }): void => {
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
    >
      <If when={empty()}>
        {() => (
          <View
            testID={base("empty")}
            role="image"
            accessibilityLabel={look.ariaLabel()}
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
            <If when={look.showLegend() && look.allSeries().length > 0}>
              {() => (
                <View testID={base("legend")} style={look.legendStyle()}>
                  <Each of={legendItems()} key={(item) => item.id}>
                    {(item) => (
                      <View
                        testID={base(`legend-${item().id}`)}
                        role="button"
                        focusable
                        accessibilityLabel={item().ariaLabel}
                        accessibilityState={{ pressed: !item().hidden }}
                        onPress={() => hidden.set(look.toggle(item().id))}
                        style={item().itemStyle}
                        hoverStyle={look.legendItemHoverStyle()}
                        focusVisibleStyle={look.legendFocusStyle()}
                      >
                        <If when={item().kind === "bar"}>
                          {() => (
                            <View
                              testID={base(`legend-marker-${item().id}`)}
                              style={look.legendBarDotStyle(item().color)}
                            />
                          )}
                        </If>
                        <If when={item().kind === "line"}>
                          {() => (
                            <View style={look.legendLineWrapStyle()}>
                              <View
                                testID={base(`legend-marker-${item().id}`)}
                                style={look.legendLineMarkerStyle(item().color)}
                              />
                            </View>
                          )}
                        </If>
                        <Text style={look.legendTextStyle()}>{item().label}</Text>
                      </View>
                    )}
                  </Each>
                </View>
              )}
            </If>
            <View
              testID={base("plot-wrap")}
              style={look.plotWrapStyle()}
              onLayout={handlePlotLayout}
            >
              <View testID={base("live")} accessibilityLiveRegion="polite" style={look.liveStyle()}>
                <Text testID={base("live-text")} style={look.liveTextStyle()}>
                  {readout()}
                </Text>
              </View>
              <Canvas
                testID={base("canvas")}
                accessible={false}
                focusable={false}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={look.canvasStyle()}
                draw={(cx: any, size: { width: number; height: number }) =>
                  look.draw(cx, size.width, size.height)
                }
              />
              <If when={showLeftAxisLabel()}>
                {() => (
                  <Text testID={base("axis-left")} style={look.axisLabelStyle(false)}>
                    {look.leftAxisLabel()}
                  </Text>
                )}
              </If>
              <If when={showRightAxisLabel()}>
                {() => (
                  <Text testID={base("axis-right")} style={look.axisLabelStyle(true)}>
                    {look.rightAxisLabel()}
                  </Text>
                )}
              </If>
              <Each of={tickItems()} key={(item) => item.index}>
                {(item) => (
                  <Text testID={base(`ltick-${item().index}`)} style={item().style}>
                    {item().text}
                  </Text>
                )}
              </Each>
              <Each of={rightTickItems()} key={(item) => item.index}>
                {(item) => (
                  <Text testID={base(`rtick-${item().index}`)} style={item().style}>
                    {item().text}
                  </Text>
                )}
              </Each>
              <Each of={categoryItems()} key={(item) => item.index}>
                {(item) => (
                  <Text testID={base(`category-${item().index}`)} style={item().style}>
                    {item().text}
                  </Text>
                )}
              </Each>
              <Each of={refItems()} key={(item) => item.index}>
                {(item) => (
                  <Text testID={base(`ref-label-${item().index}`)} style={item().style}>
                    {item().text}
                  </Text>
                )}
              </Each>
              <View
                testID={base("plot")}
                role="image"
                focusable
                accessibilityLabel={look.ariaLabel()}
                accessibilityDescription={readout()}
                accessibilityState={{ selected: inSync() && syncActive() !== null }}
                focusVisibleStyle={look.plotFocusStyle()}
                style={look.plotOverlayStyle()}
                onPressDown={handlePressDown}
                onPress={handlePress}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
              />
              <If when={tooltipShow()}>
                {() => (
                  <View testID={base("tooltip")} style={tooltipStyle()}>
                    <Text testID={base("tooltip-label")} style={look.tooltipLabelStyle()}>
                      {tooltipLabel()}
                    </Text>
                    <Each of={tooltipRows()} key={(row) => row.id}>
                      {(row) => (
                        <View
                          testID={base(`tooltip-row-${row().id}`)}
                          style={look.tooltipRowStyle()}
                        >
                          <View style={look.tooltipNameStyle()}>
                            <If when={row().kind === "bar"}>
                              {() => (
                                <View style={look.tooltipBarDotStyle(row().color)} />
                              )}
                            </If>
                            <If when={row().kind === "line"}>
                              {() => (
                                <View style={look.tooltipLineDotStyle(row().color)} />
                              )}
                            </If>
                            <Text style={look.tooltipNameTextStyle()}>{row().label}</Text>
                          </View>
                          <Text
                            testID={base(`tooltip-value-${row().id}`)}
                            style={look.tooltipValueStyle()}
                          >
                            {row().value}
                          </Text>
                        </View>
                      )}
                    </Each>
                  </View>
                )}
              </If>
            </View>
          </>
        )}
      </If>
    </View>
  );
}

export default ToneComboChart;
