/**
 * ToneBarChart — Tone UI's bar chart on NSH.
 *
 * An NSH `Canvas` draws the plot (threshold bands, value-axis grid + zero
 * line, hovered-slot highlight, grouped or stacked bars with rounded corners
 * and 42% dimming of non-hovered slots, normalized % pills and reference
 * lines); native `Text`/`View` overlays provide value ticks, category labels
 * (truncated to 9 characters + ellipsis on horizontal rows), band/reference
 * labels, direct value labels (`showValues`), stacked totals or normalized
 * percentages, the toggleable legend, the floating glass tooltip (per-series
 * values plus a stacked Total row) and a polite live region. Supports
 * `orientation="horizontal"` (value ticks along the bottom, vertical grid
 * and reference lines, 40pt rows), `stacked`, `normalized` (100% stacks),
 * `syncId` with `ToneChartSyncProvider`, pointer hover/click and keyboard
 * ArrowLeft/Right/Up/Down, Home/End, Escape, Enter/Space.
 *
 * NSH deviations: static bars (no spring grow/stagger animation; hover
 * dimming and rounded corners are static), tooltip rendered without enter/exit
 * motion, and pointer resolution on the category axis only (the value axis is
 * not a hit target).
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
  type ToneChartPointClickPayload,
  type ToneChartReferenceLine,
  type ToneChartThresholdBand,
} from "../looks";
import {
  barChartLook,
  computeBarTotal,
  resolveBarChartHeight,
  resolveBarHoverSlot,
  type ToneBarOrientation,
  type ToneBarSeries,
} from "../looks/bar-chart";
import { useToneChartSync } from "./chart-sync";

export type {
  ToneBarOrientation,
  ToneBarSeries,
  ToneChartPointClickPayload,
  ToneChartReferenceLine,
  ToneChartThresholdBand,
};

export interface ToneBarChartProps {
  /** Category labels (one slot per label). */
  labels: ReadonlyArray<string>;
  /** Series drawn in order; grouped bars follow series order, stacked bars stack them. */
  series: ReadonlyArray<ToneBarSeries>;
  /** Chart height in points (default 224 vertical, max(180, rows×40+40) horizontal). */
  height?: number;
  /** `"vertical"` (default) or `"horizontal"` rows. */
  orientation?: ToneBarOrientation;
  /** Tooltip, direct value and readout formatter (default grouped number). */
  valueFormatter?: (value: number) => string;
  /** Value-axis tick formatter (default normalized `%` or `formatDefaultChartYTick` with ASCII minus). */
  tickFormatter?: (value: number) => string;
  /** Accessible chart name (default `"Bar chart"`). */
  ariaLabel?: string;
  /** Show grid lines (default true; zero line still shows across zero). */
  showGrid?: boolean;
  /** Show the toggleable legend (default true). */
  showLegend?: boolean;
  /** Bar corner radius in points (default 4). */
  barRadius?: number;
  /** Stack series cumulatively per category. */
  stacked?: boolean;
  /** 100% normalized stacked bars (implies `stacked`; axis 0–100%, Total row keeps raw sum). */
  normalized?: boolean;
  /** Render direct value labels above/beside bars (stacked totals or normalized % pills). */
  showValues?: boolean;
  /** Shared channel ID for synchronized hover inside `ToneChartSyncProvider`. */
  syncId?: string;
  /** Reference lines drawn over the bars. */
  referenceLines?: ReadonlyArray<ToneChartReferenceLine>;
  /** Tinted bands behind the grid. */
  thresholdBands?: ReadonlyArray<ToneChartThresholdBand>;
  /** Fired when a category is activated by pointer click or Enter/Space. */
  onPointClick?: (payload: ToneChartPointClickPayload) => void;
  /** Empty-state label (default `"No data"` / `"暂无数据"` by locale). */
  emptyLabel?: string;
  /** Copy locale (`en` / `zh*`). */
  locale?: string;
  /** Extra classes. */
  className?: string;
  /** Extra classes (alias). */
  class?: string;
  /** Test ID prefix; sub-elements add `-plot`, `-canvas`, `-tooltip`, etc. */
  testID?: string;
  /** Extra root styles merged last. */
  style?: ViewStyle;
}

const DEFAULT_ARIA_LABEL = "Bar chart";

export function ToneBarChart(props: ToneBarChartProps): JSX.Element {
  const localHover = signal<number | null>(null);
  const hidden = signal<ReadonlySet<string>>(new Set<string>());
  const measuredWidth = signal(440);
  const sync = useToneChartSync(props.syncId);
  let pointerDown = false;

  const labels = (): ReadonlyArray<string> => props.labels ?? [];
  const series = (): ReadonlyArray<ToneBarSeries> => props.series ?? [];
  const orientation = (): ToneBarOrientation =>
    props.orientation === "horizontal" ? "horizontal" : "vertical";
  const height = (): number => resolveBarChartHeight(props.height, orientation(), labels().length);
  const ariaLabel = (): string => props.ariaLabel ?? DEFAULT_ARIA_LABEL;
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

  const look = barChartLook({
    width: measuredWidth,
    height,
    labels,
    series,
    orientation,
    showGrid: () => props.showGrid,
    showLegend: () => props.showLegend,
    stacked: () => props.stacked,
    normalized: () => props.normalized,
    showValues: () => props.showValues,
    barRadius: () => props.barRadius,
    hiddenIds: hidden,
    hoverIdx: effectiveHover,
    referenceLines: () => props.referenceLines,
    thresholdBands: () => props.thresholdBands,
    valueFormatter: () => props.valueFormatter,
    tickFormatter: () => props.tickFormatter,
    locale,
    emptyLabel: () => props.emptyLabel,
    clickable: () => !!props.onPointClick,
    style: () => props.style,
  });

  const layout = computed(() => look.layout());
  const hoverIdx = computed(() => look.hoverIndex());
  const empty = computed(() => look.isEmpty());
  const visible = computed(() => look.visibleColored());

  const inSync = (): boolean => useSync();
  const syncActive = computed(() => (inSync() ? sync.activeIndex() : null));

  const activatePoint = (idx: number | null): void => {
    if (idx === null) return;
    if (idx !== effectiveHover()) setHover(idx);
    const click = props.onPointClick;
    if (click) click(buildChartPointClickPayload(idx, labels(), visible()));
  };

  const handleKeyDown = (e: KeyEvent): void => {
    if (e.isComposing) return;
    const count = labels().length;
    if (count === 0) return;
    if (props.onPointClick && effectiveHover() !== null && (e.key === "Enter" || e.key === " ")) {
      activatePoint(effectiveHover());
      return;
    }
    const next = nextChartHoverIndex(effectiveHover(), count, e.key, true);
    if (next === undefined) return;
    setHover(next);
  };

  const pointerSlot = (x: number, y: number): number | null => {
    const l = layout();
    const count = labels().length;
    if (count === 0) return null;
    return resolveBarHoverSlot(l.horizontal ? y : x, l.slotSize, count);
  };

  const handlePressDown = (): void => {
    pointerDown = true;
  };

  const handlePress = (e: PressEvent): void => {
    pointerDown = false;
    // Keyboard / assistive activation arrives as a click with detail 0;
    // Enter and Space are handled in onKeyDown so they never double-fire.
    if (e.clickCount === 0) return;
    const slot = pointerSlot(e.position.x, e.position.y);
    if (slot === null) return;
    activatePoint(slot);
  };

  const handleMouseMove = (e: MouseEvent): void => {
    const slot = pointerSlot(e.position.x, e.position.y);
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

  const tickItems = computed(() => look.tickItems());
  const categoryItems = computed(() => look.categoryItems());

  const bandItems = computed(() => {
    const bands = props.thresholdBands ?? [];
    const out: Array<{ index: number; text: string; style: TextStyle }> = [];
    bands.forEach((band, index) => {
      if (!band.label) return;
      const style = look.bandLabelStyle(band);
      if (style) out.push({ index, text: band.label, style });
    });
    return out;
  });

  const refItems = computed(() => {
    const refs = props.referenceLines ?? [];
    const out: Array<{ index: number; text: string; style: TextStyle }> = [];
    refs.forEach((rl, index) => {
      if (!rl.label) return;
      const style = look.refLabelStyle(rl);
      if (style) out.push({ index, text: rl.label, style });
    });
    return out;
  });

  const valueItems = computed(() => look.valueItems());

  const legendItems = computed(() => {
    const hiddenIds = look.hiddenIds();
    return look.colored().map((s) => {
      const isHidden = hiddenIds.has(s.id);
      return {
        id: s.id,
        label: s.label,
        color: s.color,
        hidden: isHidden,
        itemStyle: look.legendItemStyle(isHidden),
      };
    });
  });

  const tooltipShow = computed(() => {
    const idx = hoverIdx();
    return idx !== null && labels()[idx] !== undefined;
  });
  const tooltipLabel = computed(() => {
    const idx = hoverIdx();
    return idx !== null ? labels()[idx] ?? "" : "";
  });
  const tooltipRows = computed(() => {
    const idx = hoverIdx();
    if (idx === null) return [];
    return visible()
      .filter((s) => s.data[idx] !== undefined)
      .map((s) => ({
        id: s.id,
        label: s.label,
        color: s.color,
        value: look.valueText(s.data[idx]!),
      }));
  });
  const tooltipShowTotal = computed(() => look.stacked() && visible().length > 1);
  const tooltipTotalText = computed(() => {
    const idx = hoverIdx();
    if (idx === null) return "";
    return look.valueText(computeBarTotal(visible(), idx, look.normalized()));
  });
  const tooltipStyle = computed(() => look.tooltipStyle(look.tooltipMetrics()));

  const liveText = computed(() => look.readout());
  const ariaDescription = computed(() => look.readout());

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
            accessibilityLabel={ariaLabel()}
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
            <View testID={base("live")} accessibilityLiveRegion="polite" style={look.liveStyle()}>
              <Text testID={base("live-text")} style={look.liveTextStyle()}>
                {liveText()}
              </Text>
            </View>
            <If when={look.showLegend() && look.colored().length > 0}>
              {() => (
                <View testID={base("legend")} style={look.legendStyle()}>
                  <Each of={legendItems()} key={(item) => item.id}>
                    {(item) => (
                      <View
                        testID={base(`legend-${item().id}`)}
                        role="button"
                        focusable
                        accessibilityLabel={item().label}
                        accessibilityState={{ pressed: !item().hidden }}
                        onPress={() => hidden.set(look.toggle(item().id))}
                        style={item().itemStyle}
                        hoverStyle={look.legendItemHoverStyle()}
                        focusVisibleStyle={look.focusVisibleStyle()}
                      >
                        <View style={look.legendDotStyle(item().color)} />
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
              <Each of={tickItems()} key={(item) => item.index}>
                {(item) => (
                  <Text testID={base(`tick-${item().index}`)} style={item().style}>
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
              <Each of={bandItems()} key={(item) => item.index}>
                {(item) => (
                  <Text testID={base(`band-label-${item().index}`)} style={item().style}>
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
              <Each of={valueItems()} key={(item) => item.key}>
                {(item) => (
                  <Text testID={base(item().testKey)} style={item().style}>
                    {item().text}
                  </Text>
                )}
              </Each>
              <View
                testID={base("plot")}
                role="image"
                focusable
                accessibilityLabel={ariaLabel()}
                accessibilityDescription={ariaDescription()}
                accessibilityState={{
                  selected: inSync() && syncActive() !== null,
                }}
                focusVisibleStyle={look.focusVisibleStyle()}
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
                            <View style={look.tooltipDotStyle(row().color)} />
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
                    <If when={tooltipShowTotal()}>
                      {() => (
                        <View
                          testID={base("tooltip-total")}
                          style={look.tooltipTotalRowStyle()}
                        >
                          <Text style={look.tooltipTotalLabelStyle()}>{look.copy().total}</Text>
                          <Text
                            testID={base("tooltip-total-value")}
                            style={look.tooltipTotalValueStyle()}
                          >
                            {tooltipTotalText()}
                          </Text>
                        </View>
                      )}
                    </If>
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

export default ToneBarChart;
