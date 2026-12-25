/**
 * ToneDonutChart — Tone UI's donut breakdown chart on NSH.
 *
 * An NSH `Canvas` draws the ring (un-filled `surface-muted` track, 3pt arc
 * gaps, clockwise arcs from twelve o'clock, 35% dimming of inactive arcs and
 * a 1.02× active arc); native `Text`/`View` overlays provide the centre
 * readout (`valueFormatter(total)` or `centerValue` over `centerLabel`,
 * swapped to the active segment's value and `"<label> · <pct>%"`) and the
 * legend rows (10pt dot, label, formatted value, rounded percentage) that
 * mirror hover/focus state. Pointer hover resolves the arc under the cursor
 * through the ring stroke band; clicking an arc toggles it; clicking,
 * hovering or focusing a legend row activates its arc. Empty data (no
 * segments or a non-positive total) renders the bordered `subtle` box.
 *
 * NSH deviations: static arcs (no spring grow / draw-in animation and no
 * scale transition; the 1.02× active radius is static), legend rows respond
 * to press/focus rather than being HTML buttons, and the ring lives in one
 * responsive column below the 640pt `sm` breakpoint and a row above it.
 */
import {
  Canvas,
  computed,
  locale as nshLocale,
  signal,
  Text,
  View,
  type JSX,
  type MouseEvent,
  type PressEvent,
  type ViewStyle,
} from "nsh";
import {
  donutChartLook,
  resolveDonutHoverArc,
  type ToneDonutSegment,
} from "../looks/donut-chart";

export type { ToneDonutSegment };

export interface ToneDonutChartProps {
  /** Ring segments drawn in order. */
  segments: ReadonlyArray<ToneDonutSegment>;
  /** Ring box size in points (default 164). */
  size?: number;
  /** Ring thickness in points (default 18). */
  thickness?: number;
  /** Centre caption shown when no segment is active. */
  centerLabel?: string;
  /** Centre primary readout when no segment is active (default formatted total). */
  centerValue?: string | number;
  /** Formatter for segment values and the centre readout (default grouped number). */
  valueFormatter?: (value: number) => string;
  /** Show the legend rows (default true). */
  showLegend?: boolean;
  /** Empty-state label (default `"No data"` / `"暂无数据"` by locale). */
  emptyLabel?: string;
  /** Copy locale (`en` / `zh*`). */
  locale?: string;
  /** Extra classes. */
  className?: string;
  /** Extra classes (alias). */
  class?: string;
  /** Test ID prefix; sub-elements add `-ring`, `-canvas`, `-hit`, `-center-value`, `-legend-<id>`, etc. */
  testID?: string;
  /** Extra root styles merged last. */
  style?: ViewStyle;
}

export function ToneDonutChart(props: ToneDonutChartProps): JSX.Element {
  const localHover = signal<string | null>(null);
  const locale = (): string => props.locale ?? nshLocale();

  const look = donutChartLook({
    segments: () => props.segments ?? [],
    size: () => props.size,
    thickness: () => props.thickness,
    centerLabel: () => props.centerLabel,
    centerValue: () => props.centerValue,
    valueFormatter: () => props.valueFormatter,
    showLegend: () => props.showLegend,
    emptyLabel: () => props.emptyLabel,
    hoverId: () => localHover(),
    locale,
    style: () => props.style,
  });

  const empty = computed(() => look.isEmpty());
  const hoveredId = computed(() => look.hoverId());
  const geometry = computed(() => look.geometry());
  const arcs = computed(() => look.arcs());
  const centerValueText = computed(() => look.centerValueText());
  const centerLabelText = computed(() => look.centerLabelText());
  const readout = computed(() => look.readout());

  const setHover = (id: string | null): void => {
    if (localHover() !== id) localHover.set(id);
  };

  const hitArc = (x: number, y: number): string | null =>
    resolveDonutHoverArc(x, y, geometry(), arcs());

  const handleMouseMove = (e: MouseEvent): void => {
    const id = hitArc(e.position.x, e.position.y);
    if (id !== hoveredId()) setHover(id);
  };

  const handleMouseLeave = (): void => {
    if (hoveredId() !== null) setHover(null);
  };

  const handlePress = (e: PressEvent): void => {
    // Keyboard / assistive activation arrives as click detail 0; the ring is
    // not focusable and legend rows handle their own presses.
    if (e.clickCount === 0) return;
    const id = hitArc(e.position.x, e.position.y);
    if (id === null) return;
    setHover(hoveredId() === id ? null : id);
  };

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  const legendItems = computed(() => look.legendItems());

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
            <View testID={base("live")} accessibilityLiveRegion="polite" style={look.liveStyle()}>
              <Text testID={base("live-text")} style={look.liveTextStyle()}>
                {readout()}
              </Text>
            </View>
            <View
              testID={base("ring")}
              role="image"
              accessibilityLabel={look.copy().ariaLabel}
              accessibilityDescription={readout()}
              style={look.ringStyle()}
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
              <View
                testID={base("hit")}
                focusable={false}
                style={look.hitStyle()}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                onPress={handlePress}
              />
              <View testID={base("center")} style={look.centerStyle()}>
                <Text testID={base("center-value")} style={look.centerValueStyle()}>
                  {centerValueText()}
                </Text>
                <Text testID={base("center-label")} style={look.centerLabelStyle()}>
                  {centerLabelText()}
                </Text>
              </View>
            </View>
            <If when={look.showLegend() && legendItems().length > 0}>
              {() => (
                <View testID={base("legend")} style={look.legendStyle()}>
                  <Each of={legendItems()} key={(item) => item.id}>
                    {(item) => (
                      <View
                        testID={base(`legend-${item().id}`)}
                        role="button"
                        focusable
                        accessibilityLabel={`${item().label} ${item().valueText} ${item().percentText}`}
                        accessibilityState={{ pressed: item().active }}
                        onPress={() => setHover(item().id)}
                        onMouseEnter={() => setHover(item().id)}
                        onMouseLeave={() => setHover(null)}
                        onFocus={() => setHover(item().id)}
                        onBlur={() => setHover(null)}
                        style={look.legendItemStyle(item().active)}
                        focusVisibleStyle={look.focusVisibleStyle()}
                      >
                        <View style={look.legendLeftStyle()}>
                          <View style={look.legendDotStyle(item().color)} />
                          <Text style={look.legendLabelStyle()}>{item().label}</Text>
                        </View>
                        <View style={look.legendRightStyle()}>
                          <Text style={look.legendValueStyle()}>{item().valueText}</Text>
                          <Text style={look.legendPercentStyle()}>{item().percentText}</Text>
                        </View>
                      </View>
                    )}
                  </Each>
                </View>
              )}
            </If>
          </>
        )}
      </If>
    </View>
  );
}

export default ToneDonutChart;
