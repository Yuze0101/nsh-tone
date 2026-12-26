/**
 * ToneRadialGauge — Tone UI's semi/full radial gauge on NSH.
 *
 * A Canvas-drawn arc (no SVG): a `surface-muted` track and a round-capped
 * value arc whose colour comes from `colorVar` (`chart-1` by default) or the
 * highest threshold `≤ clamped`. `variant="semi"` draws a 180° top arch of
 * radius `(size − thickness − 8) / 2` with min/max bounds (12pt `faint`
 * text) shown by default; `variant="full"` draws a full ring of radius
 * `(size − thickness − 6) / 2` starting at twelve o'clock. Native `Text`
 * overlays center the readout over the arc: formatted value (25pt / 600 /
 * ink / tabular / −0.025em), optional label (13pt / 500 / `secondary`) and
 * optional sublabel (13pt / `faint` full, `muted` semi). Exposed as
 * `role="progressbar"` with accessibility value min/max/now.
 *
 * NSH deviations: the arc is static (no spring sweep or draw-in animation),
 * `role="meter"` maps to NSH's `progressbar`, and Tone's rolling-number
 * animation for the readout is static tabular text.
 */
import {
  Canvas,
  locale as nshLocale,
  Text,
  View,
  type CanvasRenderingContext2D,
  type JSX,
  type ViewStyle,
} from "nsh";
import {
  radialGaugeLook,
  type ToneRadialGaugeThreshold,
  type ToneRadialGaugeVariant,
} from "../looks/radial-gauge";

export type { ToneRadialGaugeThreshold, ToneRadialGaugeVariant };

export interface ToneRadialGaugeProps {
  /** Current gauge value (non-finite falls back to `min`, then clamped to `[min, max]`). */
  value: number;
  /** Lower bound (default 0). */
  min?: number;
  /** Upper bound (default 100). */
  max?: number;
  /** `"semi"` 180° top arch (default) or `"full"` ring. */
  variant?: ToneRadialGaugeVariant;
  /** Box width in points (default 180); full boxes are `size × size`. */
  size?: number;
  /** Arc stroke width in points (default 14). */
  thickness?: number;
  /** Label under the value. */
  label?: string;
  /** Secondary caption under the label. */
  sublabel?: string;
  /** Formatter for the clamped value (default localized grouped number). */
  valueFormatter?: (value: number) => string;
  /** Arc colour when no threshold matches (default `chart-1`; token, `var(--token)`, `#hex`, `rgb()`/`hsl()`). */
  colorVar?: string;
  /** Threshold steps `{ value, colorVar }`; highest `value ≤ clamped` wins. */
  thresholds?: ReadonlyArray<ToneRadialGaugeThreshold>;
  /** Show min/max bounds under the semi arch (default: `variant === "semi"`). */
  showBounds?: boolean;
  /** Accessible name override (fallback: `label`, then localized default). */
  ariaLabel?: string;
  /** Copy and number locale (`en` / `zh*`); default NSH `locale()`. */
  locale?: string;
  /** Extra classes. */
  className?: string;
  /** Extra classes (alias). */
  class?: string;
  /** Test ID prefix; children use `-canvas`, `-overlay`, `-value`, `-label`, `-sublabel`. */
  testID?: string;
  /** Extra root styles merged last. */
  style?: ViewStyle;
}

/**
 * ToneRadialGauge: Canvas semi/full radial gauge with thresholds, bounds,
 * formatted centered readout and progressbar accessibility.
 */
export function ToneRadialGauge(props: ToneRadialGaugeProps): JSX.Element {
  const look = radialGaugeLook({
    value: () => props.value,
    min: () => props.min,
    max: () => props.max,
    variant: () => props.variant,
    size: () => props.size,
    thickness: () => props.thickness,
    label: () => props.label,
    sublabel: () => props.sublabel,
    valueFormatter: () => props.valueFormatter,
    colorVar: () => props.colorVar,
    thresholds: () => props.thresholds,
    showBounds: () => props.showBounds,
    ariaLabel: () => props.ariaLabel,
    locale: () => props.locale ?? nshLocale(),
    style: () => props.style,
  });

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  return (
    <View
      testID={props.testID}
      role="progressbar"
      accessible={true}
      accessibilityLabel={look.ariaLabel()}
      accessibilityValue={{
        min: look.min(),
        max: look.max(),
        now: look.clamped(),
        text: look.valueText(),
      }}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle()}
    >
      <Canvas
        testID={base("canvas")}
        accessible={false}
        focusable={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={look.canvasStyle()}
        draw={(cx: CanvasRenderingContext2D, canvasSize: { width: number; height: number }) => {
          look.draw(cx, canvasSize.width, canvasSize.height);
        }}
      />
      <View testID={base("overlay")} style={look.overlayStyle()}>
        <Text testID={base("value")} style={look.valueStyle()}>
          {look.valueText()}
        </Text>
        <If when={!!look.label()}>
          {() => (
            <Text testID={base("label")} style={look.labelStyle()}>
              {look.label() ?? ""}
            </Text>
          )}
        </If>
        <If when={!!look.sublabel()}>
          {() => (
            <Text testID={base("sublabel")} style={look.sublabelStyle()}>
              {look.sublabel() ?? ""}
            </Text>
          )}
        </If>
      </View>
    </View>
  );
}

export default ToneRadialGauge;
