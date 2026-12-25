/**
 * ToneBreakdownBar — Tone UI's segmented proportion bar on NSH.
 *
 * Native Views draw the segmented track (proportional widths, 2pt gaps, pill
 * ends, `surface-muted` base, non-highlighted segments dimmed to 32%) with
 * one focusable `role="button"` segment per positive value; a header line
 * shows the optional caption title and a polite live status (active segment
 * dot + label + value + share, or the formatted total — `sum / total (share%)`
 * in milestone mode when `total > sum`); a wrap legend below lists every
 * segment with an 8pt dot, label, value and percentage (or `detail`).
 * Clicking/pressing a segment or legend row toggles its selection
 * (controlled `activeId` or uncontrolled); hovering/focusing highlights;
 * ArrowLeft/Right/Up/Down step the segments with wrap-around, Home/End jump,
 * Escape clears, and `onSelect` fires with the resolved segment.
 *
 * NSH deviations: static final geometry (no spring scale-in / stagger on the
 * segments, no color-transition motion), segments and legend rows are
 * focusable Views (`role="button"`) instead of HTML buttons, `title` accepts
 * text only, and an optional `rtl` prop (NSH addition) mirrors the corner
 * rounding and layout direction since NSH has no document-level RTL.
 */
import {
  computed,
  locale as nshLocale,
  signal,
  Text,
  View,
  type JSX,
  type KeyEvent,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import {
  breakdownBarLook,
  nextBreakdownIndex,
  type ResolvedBreakdownSegment,
  type ToneBreakdownSegment,
} from "../looks/breakdown-bar";

export type { ToneBreakdownSegment };

export interface ToneBreakdownBarProps {
  /** Breakdown segments (non-positive values stay in the legend but not on the track). */
  segments: ReadonlyArray<ToneBreakdownSegment>;
  /** Optional milestone target (`total > sum` switches the total to `sum / total (share%)`). */
  total?: number;
  /** Optional caption title above the track. */
  title?: string;
  /** Show the formatted total at top-right (default true). */
  showTotal?: boolean;
  /** Track height in points (default 10). */
  height?: number;
  /** Show the dot legend below the track (default true). */
  showLegend?: boolean;
  /** Show the percentage (or `detail`) beside each legend item (default true). */
  showPercent?: boolean;
  /** Value formatter (default localized `formatToneNumber`). */
  valueFormatter?: (value: number) => string;
  /** Controlled selected segment id (`undefined` = uncontrolled). */
  activeId?: string | null;
  /** Fired when the selection changes; receives the new id or `null`. */
  onActiveChange?: (id: string | null) => void;
  /** Fired when a segment or legend row is activated (pressed). */
  onSelect?: (segment: ToneBreakdownSegment) => void;
  /** Accessible name for the track (default `"Segmented breakdown bar"` / `"分段占比条"`). */
  ariaLabel?: string;
  /** Empty-state label (default `"No data"` / `"暂无数据"`). */
  emptyLabel?: string;
  /** Copy/formatting locale (`en` / `zh*`); default NSH `locale()`. */
  locale?: string;
  /** Right-to-left layout (NSH addition; mirrors rounding and direction). */
  rtl?: boolean;
  /** Extra classes. */
  className?: string;
  /** Extra classes (alias). */
  class?: string;
  /** Test ID prefix; sub-elements add `-header`, `-title`, `-total`, `-active-label`, `-track`, `-segment-<id>`, `-legend-<id>`, `-empty`, etc. */
  testID?: string;
  /** Extra root styles merged last. */
  style?: ViewStyle;
}

export function ToneBreakdownBar(props: ToneBreakdownBarProps): JSX.Element {
  const hoveredId = signal<string | null>(null);
  const uncontrolledActiveId = signal<string | null>(null);
  const segmentRefs = new Map<number, ViewRef>();
  const locale = (): string => props.locale ?? nshLocale();

  const controlled = (): boolean => props.activeId !== undefined;
  const selectedId = (): string | null =>
    controlled() ? (props.activeId ?? null) : uncontrolledActiveId();

  const look = breakdownBarLook({
    segments: () => props.segments ?? [],
    total: () => props.total,
    title: () => props.title,
    showTotal: () => props.showTotal,
    height: () => props.height,
    showLegend: () => props.showLegend,
    showPercent: () => props.showPercent,
    valueFormatter: () => props.valueFormatter,
    selectedId,
    hoverId: () => hoveredId(),
    ariaLabel: () => props.ariaLabel,
    emptyLabel: () => props.emptyLabel,
    locale,
    rtl: () => props.rtl,
    style: () => props.style,
  });

  const empty = computed(() => look.isEmpty());
  const interactive = computed(() => look.interactive());
  const legend = computed(() => look.legendItems());

  const activeId = computed(() => look.activeSegment()?.id ?? "");
  const activeColor = computed(() => look.activeSegment()?.color ?? "");
  const activeLabelText = computed(() => look.activeSegment()?.label ?? "");
  const activeValueText = computed(() => look.activeValueText());
  const activeShareText = computed(() => look.activeShareText());
  const showActive = computed(() => look.activeSegment() !== null);
  const showTotalText = computed(() => look.showTotal() && look.activeSegment() === null);
  const totalText = computed(() => look.totalText());
  const titleText = computed(() => look.titleText());
  const showHeader = computed(() => look.showHeader());

  const setHovered = (id: string | null): void => {
    if (hoveredId() !== id) hoveredId.set(id);
  };
  const clearHovered = (id: string | null): void => {
    if (hoveredId() === id) hoveredId.set(null);
  };

  const setActive = (nextId: string | null): void => {
    if (!controlled() && uncontrolledActiveId() !== nextId) uncontrolledActiveId.set(nextId);
    props.onActiveChange?.(nextId);
  };

  const handleSegmentClick = (seg: ResolvedBreakdownSegment): void => {
    const next = selectedId() === seg.id ? null : seg.id;
    setActive(next);
    props.onSelect?.(seg);
  };

  const focusSegment = (idx: number): void => {
    const run = () => segmentRefs.get(idx)?.focus();
    run();
    setTimeout(run, 0);
  };

  const handleSegmentKeyDown = (e: KeyEvent, idx: number): void => {
    if (e.isComposing) return;
    const list = interactive();
    const next = nextBreakdownIndex(idx, list.length, e.key);
    if (next === undefined) return;
    if (next === null) {
      hoveredId.set(null);
      setActive(null);
      return;
    }
    setActive(list[next]?.id ?? null);
    focusSegment(next);
  };

  const handleRootMouseLeave = (): void => {
    if (hoveredId() !== null) hoveredId.set(null);
  };

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle()}
      onMouseLeave={handleRootMouseLeave}
    >
      <If when={empty()}>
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
      <If when={!empty()}>
        {() => (
          <>
            <If when={showHeader()}>
              {() => (
                <View testID={base("header")} style={look.headerStyle()}>
                  <If when={titleText() !== ""}>
                    {() => (
                      <Text testID={base("title")} style={look.titleStyle()}>
                        {titleText()}
                      </Text>
                    )}
                  </If>
                  <View
                    testID={base("status-row")}
                    accessibilityLiveRegion="polite"
                    style={look.statusRowStyle()}
                  >
                    <If when={showActive()}>
                      {() => (
                        <>
                          <View
                            testID={base("active-dot")}
                            style={look.activeDotStyle(activeColor())}
                          />
                          <Text testID={base("active-label")} style={look.activeLabelStyle()}>
                            {activeLabelText()}
                          </Text>
                          <Text testID={base("active-value")} style={look.activeValueStyle()}>
                            {activeValueText()}
                          </Text>
                          <Text testID={base("active-share")} style={look.activePercentStyle()}>
                            {activeShareText()}
                          </Text>
                        </>
                      )}
                    </If>
                    <If when={showTotalText()}>
                      {() => (
                        <Text testID={base("total")} style={look.totalStyle()}>
                          {totalText()}
                        </Text>
                      )}
                    </If>
                  </View>
                </View>
              )}
            </If>
            <View
              testID={base("track")}
              role="group"
              accessibilityLabel={look.trackAriaLabel()}
              style={look.trackStyle()}
            >
              <Each of={interactive()} key={(seg) => seg.id}>
                {(seg, idx) => (
                  <View
                    testID={base(`segment-${seg().id}`)}
                    role="button"
                    focusable
                    accessibilityLabel={look.segmentAriaLabel(seg())}
                    accessibilityState={{ pressed: look.segmentSelected(seg()) }}
                    ref={(nodeRef: unknown) => {
                      if (nodeRef) segmentRefs.set(idx(), nodeRef as ViewRef);
                      else segmentRefs.delete(idx());
                    }}
                    onMouseEnter={() => setHovered(seg().id)}
                    onFocus={() => setHovered(seg().id)}
                    onBlur={() => clearHovered(seg().id)}
                    onPress={() => handleSegmentClick(seg())}
                    onKeyDown={(e) => handleSegmentKeyDown(e, idx())}
                    style={look.segmentStyle(seg(), idx(), interactive().length)}
                    focusVisibleStyle={look.segmentFocusStyle()}
                  />
                )}
              </Each>
            </View>
            <If when={look.showLegend() && legend().length > 0}>
              {() => (
                <View testID={base("legend")} style={look.legendStyle()}>
                  <Each of={legend()} key={(item) => item.id}>
                    {(item) => (
                      <View
                        testID={base(`legend-${item().id}`)}
                        role="button"
                        focusable
                        accessibilityLabel={item().ariaLabel}
                        accessibilityState={{ pressed: item().selected }}
                        onMouseEnter={() => setHovered(item().id)}
                        onMouseLeave={() => clearHovered(item().id)}
                        onFocus={() => setHovered(item().id)}
                        onBlur={() => clearHovered(item().id)}
                        onPress={() => {
                          const found = look
                            .normalized()
                            .find((s) => s.id === item().id);
                          if (!found) return;
                          const next = selectedId() === found.id ? null : found.id;
                          setActive(next);
                          props.onSelect?.(found);
                        }}
                        style={item().style}
                        hoverStyle={
                          item().selected ? undefined : look.legendHoverStyle()
                        }
                        focusVisibleStyle={look.focusVisibleStyle()}
                      >
                        <View style={look.legendDotStyle(item().color)} />
                        <Text style={look.legendLabelStyle()}>{item().label}</Text>
                        <Text style={look.legendValueStyle()}>{item().valueText}</Text>
                        <If when={item().showText}>
                          {() => (
                            <Text style={look.legendPercentStyle()}>{item().text}</Text>
                          )}
                        </If>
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

export default ToneBreakdownBar;
