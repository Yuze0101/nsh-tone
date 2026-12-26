/**
 * ToneFunnelChart — Tone UI's conversion funnel chart on NSH.
 *
 * Native `View`/`Text` rows (no Canvas): a `role="region"` column of stages
 * separated by 8pt gaps with an optional comparison legend (8pt dots for
 * `tone-chart-1` primary and `tone-chart-2` compare). Each stage is a
 * rounded (`radii.lg`) 8pt-padded row with a monospaced 2-digit index,
 * label, optional detail, semibold value, optional `vs <compare>` text and a
 * rounded overall-rate badge, followed by a 24pt primary track (3%–100% bar
 * in `chart-1..8` or `colorVar`) and an optional 8pt pill comparison track
 * (`chart-2`). Stages after the first show a `Step retention <pct>` row with
 * a down arrow. Hovering/focusing a stage highlights it and dims the others
 * to 0.52; clickable stages are focusable `role="button"` rows firing
 * `onStageClick(stage, index)` on press (pointer or keyboard activation), and
 * empty data renders the 140pt bordered subtle box.
 *
 * NSH deviations: static bar widths (no scaleX grow-in or stagger animation),
 * the step-retention arrow is a text glyph instead of an SVG path, native
 * focusable Views replace HTML buttons, and `data-tone-*` / arbitrary HTML
 * pass-through do not apply.
 */
import {
  locale as nshLocale,
  signal,
  Text,
  View,
  type JSX,
  type TextStyle,
  type ViewStyle,
} from "nsh";
import {
  funnelChartLook,
  type ToneFunnelStage,
} from "../looks/funnel-chart";

export type { ToneFunnelStage };

export interface ToneFunnelChartProps {
  /** Stages in funnel order (`value` drives bars; `compareValue` adds compare tracks). */
  stages: ReadonlyArray<ToneFunnelStage>;
  /** Stage value formatter (default grouped `formatToneNumber`). */
  valueFormatter?: (value: number) => string;
  /** Primary legend label (default `"Current"` / `"当前周期"`). */
  primaryLabel?: string;
  /** Compare legend label (default `"Comparison"` / `"对比基线"`). */
  compareLabel?: string;
  /** Show step-retention rows for stages after the first (default true). */
  showStepRates?: boolean;
  /** Show overall-rate badges on every stage (default true). */
  showOverallRates?: boolean;
  /** Makes stage rows focusable buttons that call this with the raw stage and index. */
  onStageClick?: (stage: ToneFunnelStage, index: number) => void;
  /** Accessible name of the region and empty box (default `"Conversion funnel chart"` / `"转化漏斗图"`). */
  ariaLabel?: string;
  /** Empty-state label (default `"No data"` / `"暂无数据"`). */
  emptyLabel?: string;
  /** Copy and number locale (`en` / `zh*`). */
  locale?: string;
  /** Extra classes. */
  className?: string;
  /** Extra classes (alias). */
  class?: string;
  /** Test ID prefix; children use `-legend`, `-legend-primary-dot`, `-legend-primary-label`, `-legend-compare-dot`, `-legend-compare-label`, `-stages`, `-stage-<n>`, `-step-<n>`, `-step-icon-<n>`, `-step-label-<n>`, `-step-rate-<n>`, `-body-<n>`, `-head-<n>`, `-index-<n>`, `-label-<n>`, `-detail-<n>`, `-value-<n>`, `-compare-<n>`, `-overall-<n>`, `-overall-text-<n>`, `-track-<n>`, `-bar-<n>`, `-compare-track-<n>`, `-compare-bar-<n>`, `-empty`, `-empty-text`. */
  testID?: string;
  /** Extra root styles merged last. */
  style?: ViewStyle;
}

export function ToneFunnelChart(props: ToneFunnelChartProps): JSX.Element {
  const hoveredId = signal<string | null>(null);

  const look = funnelChartLook({
    stages: () => props.stages ?? [],
    valueFormatter: () => props.valueFormatter,
    primaryLabel: () => props.primaryLabel,
    compareLabel: () => props.compareLabel,
    showStepRates: () => props.showStepRates,
    showOverallRates: () => props.showOverallRates,
    ariaLabel: () => props.ariaLabel,
    emptyLabel: () => props.emptyLabel,
    locale: () => props.locale ?? nshLocale(),
    hoveredId: () => hoveredId(),
    clickable: () => !!props.onStageClick,
    style: () => props.style,
  });

  const setHovered = (id: string): void => {
    if (hoveredId() !== id) hoveredId.set(id);
  };
  const clearHovered = (id: string): void => {
    if (hoveredId() === id) hoveredId.set(null);
  };
  const handlePress = (idx: number): void => {
    const cb = props.onStageClick;
    if (!cb) return;
    const stage = look.stages()[idx];
    if (stage) cb(stage, idx);
  };

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      role={look.isEmpty() ? "none" : "region"}
      accessibilityLabel={look.isEmpty() ? undefined : look.ariaLabel()}
      style={look.rootStyle()}
      onMouseLeave={() => {
        if (hoveredId() !== null) hoveredId.set(null);
      }}
    >
      <If when={look.isEmpty()}>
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
      <If when={!look.isEmpty()}>
        {() => (
          <>
            <If when={look.hasCompare()}>
              {() => (
                <View testID={base("legend")} style={look.compareLegendStyle()}>
                  <View style={look.legendItemStyle()}>
                    <View
                      testID={base("legend-primary-dot")}
                      style={look.legendDotStyle(look.legend().primaryColor)}
                    />
                    <Text
                      testID={base("legend-primary-label")}
                      style={look.legendLabelStyle()}
                    >
                      {look.legend().primaryLabel}
                    </Text>
                  </View>
                  <View style={look.legendItemStyle()}>
                    <View
                      testID={base("legend-compare-dot")}
                      style={look.legendDotStyle(look.legend().compareColor)}
                    />
                    <Text
                      testID={base("legend-compare-label")}
                      style={look.legendLabelStyle()}
                    >
                      {look.legend().compareLabel}
                    </Text>
                  </View>
                </View>
              )}
            </If>
            <View testID={base("stages")} style={look.stagesStyle()}>
              <Each of={look.stageList()} key={(s) => s.index}>
                {(item) => {
                  const idx = item().index;
                  return (
                    <View testID={base(`stage-${idx}`)} style={look.stageWrapStyle()}>
                      <If when={look.showStepRates() && idx > 0}>
                        {() => (
                          <View testID={base(`step-${idx}`)} style={look.stepRowStyle()}>
                            <Text
                              testID={base(`step-icon-${idx}`)}
                              style={look.stepIconStyle()}
                            >
                              ↓
                            </Text>
                            <Text
                              testID={base(`step-label-${idx}`)}
                              style={look.stepLabelStyle()}
                            >
                              {look.copy().stepRetention}
                            </Text>
                            <Text
                              testID={base(`step-rate-${idx}`)}
                              style={look.stepRateStyle()}
                            >
                              {look.formatPercent(item().stepRate)}
                            </Text>
                          </View>
                        )}
                      </If>
                      <View
                        testID={base(`body-${idx}`)}
                        role={look.clickable() ? "button" : "none"}
                        focusable={look.clickable()}
                        onMouseEnter={() => setHovered(item().id)}
                        onFocus={() => setHovered(item().id)}
                        onBlur={() => clearHovered(item().id)}
                        onPress={() => handlePress(idx)}
                        style={look.bodyStyle(idx)}
                        hoverStyle={look.bodyHoverStyle()}
                        focusVisibleStyle={look.bodyFocusStyle()}
                      >
                        <View testID={base(`head-${idx}`)} style={look.headRowStyle()}>
                          <View style={look.headLeftStyle()}>
                            <Text
                              testID={base(`index-${idx}`)}
                              style={look.indexStyle()}
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </Text>
                            <Text
                              testID={base(`label-${idx}`)}
                              style={look.labelStyle()}
                            >
                              {item().label}
                            </Text>
                            <If when={item().detail !== ""}>
                              {() => (
                                <Text
                                  testID={base(`detail-${idx}`)}
                                  style={look.detailStyle()}
                                >
                                  {item().detail}
                                </Text>
                              )}
                            </If>
                          </View>
                          <View style={look.headRightStyle()}>
                            <Text
                              testID={base(`value-${idx}`)}
                              style={look.valueStyle()}
                            >
                              {look.formatValue(item().value)}
                            </Text>
                            <If when={item().compare !== null}>
                              {() => (
                                <Text
                                  testID={base(`compare-${idx}`)}
                                  style={look.compareTextStyle()}
                                >
                                  {`${look.copy().vs} ${look.formatValue(item().compare!)}`}
                                </Text>
                              )}
                            </If>
                            <If when={look.showOverallRates()}>
                              {() => (
                                <View
                                  testID={base(`overall-${idx}`)}
                                  style={look.overallBadgeStyle()}
                                >
                                  <Text
                                    testID={base(`overall-text-${idx}`)}
                                    style={look.overallTextStyle()}
                                  >
                                    {look.formatPercent(item().overallRate)}
                                  </Text>
                                </View>
                              )}
                            </If>
                          </View>
                        </View>
                        <View style={look.tracksStyle()}>
                          <View testID={base(`track-${idx}`)} style={look.trackStyle()}>
                            <View
                              testID={base(`bar-${idx}`)}
                              style={look.barStyle(idx)}
                            />
                          </View>
                          <If when={item().comparePct !== null}>
                            {() => (
                              <View
                                testID={base(`compare-track-${idx}`)}
                                style={look.compareTrackStyle()}
                              >
                                <View
                                  testID={base(`compare-bar-${idx}`)}
                                  style={look.compareBarStyle(idx)}
                                />
                              </View>
                            )}
                          </If>
                        </View>
                      </View>
                    </View>
                  );
                }}
              </Each>
            </View>
          </>
        )}
      </If>
    </View>
  );
}

export default ToneFunnelChart;
