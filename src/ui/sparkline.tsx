/**
 * ToneSparkline — Tone UI's inline sparkline on NSH.
 *
 * An NSH `Canvas` draws the reference hairline, bars (last and active in the
 * series colour, the rest in the muted chart token, 40% dimming while
 * hovering), or the monotone line / 18%→0 area gradient with a 2.4pt end dot
 * (1.2pt surface ring), plus the interactive dashed crosshair and 2.8pt
 * marker. Native `Text`/`View` overlays provide the floating glass tooltip
 * (optional label + semibold tabular value) and a polite live region.
 * Supports `variant="line" | "area" | "bars"`, `colorVar`, `showEndDot`,
 * `referenceValue`, optional `labels` + `valueFormatter`, responsive width
 * (`responsive` or `w-full` in `className`) and interactive hover / keyboard
 * stepping (ArrowLeft/Right, Home/End, Escape).
 *
 * NSH deviations: static rendering (no spring bar grow, path draw-in,
 * 2.2s pulse ring, or tooltip enter/exit motion; `animate` is accepted for
 * parity), tooltip width is estimated from text length instead of measured
 * with a layout effect, and the interactive hit layer is a focusable
 * `role="image"` View rather than a focusable SVG element.
 */
import {
  Canvas,
  computed,
  signal,
  Text,
  View,
  type JSX,
  type KeyEvent,
  type MouseEvent,
  type ViewStyle,
} from "nsh";
import {
  nextSparklineHoverIndex,
  resolveSparklineHoverIndex,
  sparklineLook,
  type ToneSparklineVariant,
} from "../looks/sparkline";

export type { ToneSparklineVariant };

export interface ToneSparklineProps {
  /** Numeric series (non-finite values skipped, labels kept by index). */
  data: ReadonlyArray<number>;
  /** Base width in points (default 84; responsive mode follows the host). */
  width?: number;
  /** Height in points (default 28). */
  height?: number;
  /** Series colour: token name, `var(--token)` or `#hex`/`rgb()` (default `tone-chart-1`). */
  colorVar?: string;
  /** `"area"` (default), `"line"`, or `"bars"`. */
  variant?: ToneSparklineVariant;
  /** Show the end dot on line/area (default true; single points always show it). */
  showEndDot?: boolean;
  /** Enable hover/keyboard crosshair, readout and floating tooltip (default false). */
  interactive?: boolean;
  /** Optional x-axis labels paired with `data` for the interactive readout. */
  labels?: ReadonlyArray<string>;
  /** Formatter for the interactive readout / tooltip value (default grouped number). */
  valueFormatter?: (value: number) => string;
  /** Horizontal dashed reference hairline (also included in the vertical domain). */
  referenceValue?: number;
  /** Accepted for Tone parity; NSH rendering is always static. */
  animate?: boolean;
  /** Adapt the drawn width to the measured host width (also enabled by `w-full` in `className`). */
  responsive?: boolean;
  /** Accessible name (default `"Trend sparkline"`). */
  ariaLabel?: string;
  /** Extra classes (also detects `w-full` for responsive mode). */
  className?: string;
  /** Extra classes (alias). */
  class?: string;
  /** Test ID prefix; sub-elements add `-canvas`, `-hit`, `-live`, `-live-text`, `-tip`, `-tip-label`, `-tip-value`. */
  testID?: string;
  /** Extra root styles merged last. */
  style?: ViewStyle;
}

export function ToneSparkline(props: ToneSparklineProps): JSX.Element {
  const localHover = signal<number | null>(null);
  const measuredWidth = signal<number | null>(null);

  const hasWFull = (): boolean =>
    /\bw-full\b/.test(`${props.className ?? ""} ${props.class ?? ""}`);
  const responsive = (): boolean => props.responsive === true || hasWFull();
  const shouldMeasure = (): boolean => props.interactive === true || responsive();

  const look = sparklineLook({
    data: () => props.data ?? [],
    labels: () => props.labels,
    width: () => props.width,
    height: () => props.height,
    colorVar: () => props.colorVar,
    variant: () => props.variant,
    showEndDot: () => props.showEndDot,
    interactive: () => props.interactive,
    responsive,
    measuredWidth: () => measuredWidth(),
    valueFormatter: () => props.valueFormatter,
    referenceValue: () => props.referenceValue,
    ariaLabel: () => props.ariaLabel,
    hoverIdx: () => localHover(),
    style: () => props.style,
  });

  const empty = computed(() => look.isEmpty());
  const interactive = computed(() => look.interactive());
  const layout = computed(() => look.layout());
  const activeIdx = computed(() => look.activeIdx());
  const readout = computed(() => look.readout());
  const tipMetrics = computed(() => look.tooltipMetrics());
  const tipLabel = computed(() => look.activeEntry()?.label ?? "");
  const tipValue = computed(() => {
    const entry = look.activeEntry();
    return entry ? look.valueText(entry.value) : "";
  });

  const setHover = (idx: number | null): void => {
    if (localHover() !== idx) localHover.set(idx);
  };

  const handleLayout = (e: { bounds: { size: { width: number } } }): void => {
    if (!shouldMeasure()) return;
    const w = Math.floor(e.bounds.size.width);
    if (Number.isFinite(w) && w > 0 && w !== measuredWidth()) measuredWidth.set(w);
  };

  const handleMouseMove = (e: MouseEvent): void => {
    if (!interactive()) return;
    const idx = resolveSparklineHoverIndex(e.position.x, layout(), layout().variant);
    if (idx !== localHover()) localHover.set(idx);
  };

  const handleMouseLeave = (): void => {
    if (localHover() !== null) localHover.set(null);
  };

  const handleFocus = (): void => {
    if (!interactive()) return;
    const count = look.count();
    if (localHover() === null && count > 0) localHover.set(count - 1);
  };

  const handleBlur = (): void => {
    if (localHover() !== null) localHover.set(null);
  };

  const handleKeyDown = (e: KeyEvent): void => {
    if (e.isComposing || !interactive()) return;
    const next = nextSparklineHoverIndex(localHover(), look.count(), e.key);
    if (next === undefined) return;
    localHover.set(next);
  };

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  return (
    <>
      <If when={!empty()}>
        {() => (
          <View
            testID={props.testID}
            class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
            style={look.rootStyle()}
            onLayout={handleLayout}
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
              role="image"
              focusable={interactive()}
              accessibilityLabel={look.ariaLabel()}
              accessibilityDescription={readout()}
              style={look.hitStyle()}
              focusVisibleStyle={look.focusVisibleStyle()}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
            />
            <If when={interactive()}>
              {() => (
                <View testID={base("live")} accessibilityLiveRegion="polite" style={look.liveStyle()}>
                  <Text testID={base("live-text")} style={look.liveTextStyle()}>
                    {readout()}
                  </Text>
                </View>
              )}
            </If>
            <If when={activeIdx() !== null}>
              {() => (
                <View testID={base("tip")} style={look.tooltipStyle(tipMetrics())}>
                  <If when={tipLabel() !== ""}>
                    {() => (
                      <Text testID={base("tip-label")} style={look.tooltipLabelStyle()}>
                        {tipLabel()}
                      </Text>
                    )}
                  </If>
                  <Text testID={base("tip-value")} style={look.tooltipValueStyle()}>
                    {tipValue()}
                  </Text>
                </View>
              )}
            </If>
          </View>
        )}
      </If>
    </>
  );
}

export default ToneSparkline;
