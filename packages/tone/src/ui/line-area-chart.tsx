/**
 * ToneLineAreaChart — Tone UI's line and area chart on NSH.
 *
 * An NSH `Canvas` draws the plot (threshold bands, grid + zero line, gradient
 * area fills, smooth monotone / linear / step curves, dashed series,
 * reference lines, hover crosshair, halo + ringed dots and single-point
 * markers); native `Text`/`View` overlays provide the Y ticks and X labels,
 * band/reference labels, the toggleable legend (keeps one series visible),
 * the floating glass tooltip (per-series values plus a stacked Total row)
 * and a polite live region. Hover follows the pointer (`onMouseMove`), click
 * activates the nearest point and fires `onPointClick(payload)` with the
 * visible series' raw values; keyboard arrows / Home / End / Escape / Enter /
 * Space mirror Tone's SVG keyboard model. `ToneChartSyncProvider` + `syncId`
 * synchronize the active index (and crosshair) across several charts.
 *
 * NSH deviations: no SVG path-length draw-in or tooltip enter/exit motion
 * (the chart and tooltip render statically, honoring reduced/instant motion
 * by being motion-free); the pointer crosshair resolves by nearest X index
 * instead of a Delaunay triangulation.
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
  CHART_DEFAULT_HEIGHT,
  buildChartPointClickPayload,
  nextChartHoverIndex,
  resolveChartHoverIndex,
  type ToneChartCurve,
  type ToneChartPointClickPayload,
  type ToneChartReferenceLine,
  type ToneChartSeries,
  type ToneChartThresholdBand,
} from "../looks";
import {
  lineAreaChartLook,
  lineAreaChartY,
} from "../looks/line-area-chart";
import { useToneChartSync } from "./chart-sync";

export type {
  ToneChartCurve,
  ToneChartPointClickPayload,
  ToneChartReferenceLine,
  ToneChartSeries,
  ToneChartThresholdBand,
};

export interface ToneLineAreaChartProps {
  /** X-axis labels (one per data index). */
  labels: ReadonlyArray<string>;
  /** Series drawn in order; the first series gets the 2pt stroke, later ones 1.75pt. */
  series: ReadonlyArray<ToneChartSeries>;
  /** Chart height in points (default 224). */
  height?: number;
  /** Tooltip value formatter (default grouped number, up to 3 decimals). */
  valueFormatter?: (value: number) => string;
  /** Y-axis tick label formatter (default `formatDefaultChartYTick`). */
  yTickFormatter?: (value: number) => string;
  /** Accessible chart name (default `"Line and area chart"`). */
  ariaLabel?: string;
  /** Show horizontal grid lines (default true; the zero line still shows when the domain crosses zero). */
  showGrid?: boolean;
  /** Show the toggleable legend (default true). */
  showLegend?: boolean;
  /** Smooth monotone curves (default true); ignored when `curve` is set. */
  smooth?: boolean;
  /** Curve interpolation: `"smooth" | "linear" | "step"`. */
  curve?: ToneChartCurve;
  /** Stack series cumulatively as a stacked area chart. */
  stacked?: boolean;
  /** Shared channel ID for synchronized crosshairs inside `ToneChartSyncProvider`. */
  syncId?: string;
  /** Horizontal dashed reference lines drawn over the series. */
  referenceLines?: ReadonlyArray<ToneChartReferenceLine>;
  /** Tinted horizontal bands drawn behind the grid. */
  thresholdBands?: ReadonlyArray<ToneChartThresholdBand>;
  /** Fired when a point is activated by pointer click or Enter/Space. */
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

const DEFAULT_ARIA_LABEL = "Line and area chart";

export function ToneLineAreaChart(props: ToneLineAreaChartProps): JSX.Element {
  const localHover = signal<number | null>(null);
  const hidden = signal<ReadonlySet<string>>(new Set<string>());
  const measuredWidth = signal(440);
  const sync = useToneChartSync(props.syncId);
  let pointerDown = false;

  const labels = (): ReadonlyArray<string> => props.labels ?? [];
  const series = (): ReadonlyArray<ToneChartSeries> => props.series ?? [];
  const height = (): number => {
    const h = props.height;
    return typeof h === "number" && Number.isFinite(h) && h > 0 ? h : CHART_DEFAULT_HEIGHT;
  };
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

  const look = lineAreaChartLook({
    width: measuredWidth,
    height,
    labels,
    series,
    showGrid: () => props.showGrid,
    showLegend: () => props.showLegend,
    smooth: () => props.smooth,
    curve: () => props.curve,
    stacked: () => props.stacked,
    hiddenIds: hidden,
    hoverIdx: effectiveHover,
    referenceLines: () => props.referenceLines,
    thresholdBands: () => props.thresholdBands,
    valueFormatter: () => props.valueFormatter,
    yTickFormatter: () => props.yTickFormatter,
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
    const next = nextChartHoverIndex(effectiveHover(), count, e.key);
    if (next === undefined) return;
    setHover(next);
  };

  const handlePressDown = (): void => {
    pointerDown = true;
  };

  const handlePress = (e: PressEvent): void => {
    pointerDown = false;
    // Keyboard / assistive activation arrives as a click with detail 0;
    // Enter and Space are handled in onKeyDown so they never double-fire.
    if (e.clickCount === 0) return;
    const count = labels().length;
    if (count === 0) return;
    const idx = resolveChartHoverIndex(e.position.x, layout().plotW, count);
    if (idx === null) return;
    activatePoint(idx);
  };

  const handleMouseMove = (e: MouseEvent): void => {
    const count = labels().length;
    if (count === 0) return;
    const idx = resolveChartHoverIndex(e.position.x, layout().plotW, count);
    if (idx !== effectiveHover()) setHover(idx);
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

  const tickItems = computed(() => {
    const l = layout();
    return l.ticks.map((tick, index) => ({
      index,
      text: look.tickText(tick),
      style: look.tickTextStyle(l.tickYs[index] ?? 0),
    }));
  });

  const xItems = computed(() => {
    const h = hoverIdx();
    return labels()
      .map((label, index) => ({ label, index }))
      .filter((item) => look.xLabelShown(item.index))
      .map((item) => ({
        index: item.index,
        text: item.label,
        style: look.xLabelStyle(item.index),
        active: h === item.index,
      }));
  });

  const bandItems = computed(() => {
    const l = layout();
    const bands = props.thresholdBands ?? [];
    const out: Array<{ index: number; text: string; style: TextStyle }> = [];
    bands.forEach((band, index) => {
      if (!band.label || !Number.isFinite(band.from) || !Number.isFinite(band.to)) return;
      const top = Math.min(lineAreaChartY(l, band.from), lineAreaChartY(l, band.to));
      out.push({
        index,
        text: band.label,
        style: look.bandLabelStyle(top - 2, look.bandLabelColor(band)),
      });
    });
    return out;
  });

  const refItems = computed(() => {
    const l = layout();
    const refs = props.referenceLines ?? [];
    const out: Array<{ index: number; text: string; style: TextStyle }> = [];
    refs.forEach((rl, index) => {
      if (!rl.label || !Number.isFinite(rl.value)) return;
      out.push({
        index,
        text: rl.label,
        style: look.refLabelStyle(lineAreaChartY(l, rl.value), look.refLabelColor(rl)),
      });
    });
    return out;
  });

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
    const total = visible().reduce((sum, s) => sum + (s.data[idx] ?? 0), 0);
    return look.valueText(total);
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
              <Each of={xItems()} key={(item) => item.index}>
                {(item) => (
                  <Text testID={base(`x-${item().index}`)} style={item().style}>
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

export default ToneLineAreaChart;
