/**
 * ToneMeter — Tone UI's scalar measurement gauge (quota, capacity, score).
 *
 * A non-interactive readout: header row with a 13pt/500 ink-secondary label
 * and a 13pt/600 ink tabular value, a `tone-bg-muted` pill track (6 / 10 /
 * 14pt) filled with a semantic tone (`neutral`/`accent`/`info`/`success`/
 * `warning`/`destructive`/`ai`, plus `usage` and `completion` threshold
 * maps), optional 2–24 discrete segments via a transparent notch mask,
 * optional threshold ticks extending 3pt beyond the track and a labelled
 * legend. Solid-first pill look from `looks/meter.ts` (`meterGaugeLook`).
 */
import { Text, View, type ViewStyle } from "nsh";
import {
  METER_GAUGE_HEIGHTS,
  meterGaugeLook,
  read,
  type Live,
  type MeterGaugeTone,
} from "../looks";

export type ToneMeterSemanticTone = MeterGaugeTone;
export type ToneMeterTone = ToneMeterSemanticTone | "usage" | "completion";
export type ToneMeterSize = "sm" | "md" | "lg";

export interface ToneMeterThreshold {
  /** Scalar value along `[min, max]` where the precision threshold tick is placed. */
  value: number;
  /** Tick colour family (default `neutral`). */
  tone?: ToneMeterSemanticTone;
  /** Legend text; thresholds with a label appear in the legend row below the track. */
  label?: string;
}

export interface ToneMeterProps {
  /** Current scalar reading; clamped to `[min, max]`. */
  value: number;
  /** Scale lower bound (default `0`). */
  min?: number;
  /** Scale upper bound (default `100`). */
  max?: number;
  /** Header label on the left. */
  label?: string;
  /** Show the right-hand value readout (default `true`; without a label the header still shows the value). */
  showValue?: boolean;
  /** Number format for the readout (e.g. `{ maximumFractionDigits: 1 }`); ignored when `formatValue` is given. */
  format?: Intl.NumberFormatOptions;
  /** Custom readout from the clamped value and rounded percentage. */
  formatValue?: (value: number, percent: number) => string;
  /**
   * Fill family (default `"neutral"`).
   * - `"usage"`: higher is critical — `>= 90%` destructive, `>= 70%` warning, below success.
   * - `"completion"`: higher is healthier — `>= 75%` success, `40–74%` warning, below destructive.
   */
  tone?: ToneMeterTone;
  /** Bar thickness: `sm` 6pt, `md` 10pt (default), `lg` 14pt. */
  size?: ToneMeterSize;
  /** Discrete segment count (clamped to 2–24) that cuts 1pt transparent notches through track and fill. */
  segments?: number;
  /** Threshold ticks along `[min, max]`; ticks with a `label` also render in the legend. */
  thresholds?: ReadonlyArray<ToneMeterThreshold>;
  /** Accessible name when there is no `label` (default `"Meter"`, `"仪表"` for `zh` locales). */
  ariaLabel?: string;
  /** Tone parity alias for `ariaLabel`. */
  "aria-label"?: string;
  /** Convenience alias for the accessible name. */
  accessibilityLabel?: string | null;
  /** Locale for the default name and number formatting (`"zh"` starts use `"仪表"`). */
  locale?: string;
  /** Root id; header label `${testID}-label`, value `${testID}-value`, track `${testID}-track`, indicator `${testID}-indicator`, ticks `${testID}-tick-${index}`, legend `${testID}-legend-${index}`. */
  testID?: string;
  /** Extra root styles over `meterGaugeLook().rootStyle`. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
}

function resolveTone(tone: ToneMeterTone, pct: number): MeterGaugeTone {
  if (tone === "usage") return pct >= 90 ? "destructive" : pct >= 70 ? "warning" : "success";
  if (tone === "completion") return pct >= 75 ? "success" : pct >= 40 ? "warning" : "destructive";
  return tone;
}

function segmentMask(segments: number): string | undefined {
  if (segments <= 0) return undefined;
  const step = 100 / segments;
  // NSH gradient stops take percentages or lengths (no calc), so the 1pt
  // notch is approximated as a 0.25% band at each segment boundary.
  const notch = 0.25;
  const stops: string[] = ["black 0%"];
  for (let i = 1; i < segments; i += 1) {
    const at = i * step;
    const a = Math.max(0, at - notch / 2);
    const b = Math.min(100, at + notch / 2);
    stops.push(`black ${a.toFixed(3)}%`);
    stops.push(`transparent ${a.toFixed(3)}%`);
    stops.push(`transparent ${b.toFixed(3)}%`);
    stops.push(`black ${b.toFixed(3)}%`);
  }
  stops.push("black 100%");
  return `linear-gradient(to right, ${stops.join(", ")})`;
}
function fallbackNumber(value: number, format?: Intl.NumberFormatOptions): string {
  const maxDigits = format?.maximumFractionDigits;
  if (maxDigits !== undefined) return value.toFixed(Math.max(0, Math.min(20, maxDigits)));
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 100) / 100);
}

/**
 * ToneMeter: a Tone-styled scalar measurement gauge with semantic tones,
 * segments, thresholds and a labelled readout.
 */
export function ToneMeter(props: ToneMeterProps) {
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const safeSpan = () => (max() > min() ? max() - min() : 100);
  const clamped = () => {
    const raw = Number.isFinite(props.value) ? props.value : min();
    return Math.min(max(), Math.max(min(), raw));
  };
  const ratio = () => Math.max(0, Math.min(1, (clamped() - min()) / safeSpan()));
  const pct = () => Math.round(((clamped() - min()) / safeSpan()) * 100);
  const tone = () => resolveTone(props.tone ?? "neutral", pct());
  const size = () => props.size ?? "md";
  const height = () => METER_GAUGE_HEIGHTS[size()] ?? METER_GAUGE_HEIGHTS.md;
  const showValue = () => props.showValue ?? true;
  const segmentCount = () =>
    props.segments !== undefined && Number.isFinite(props.segments)
      ? Math.max(2, Math.min(24, Math.round(props.segments)))
      : 0;
  const locale = () => props.locale ?? "en";
  const isZh = () => locale().toLowerCase().startsWith("zh");

  const formattedNumber = () => {
    if (props.format === undefined) return undefined;
    try {
      if (typeof Intl !== "undefined" && typeof Intl.NumberFormat === "function") {
        const tag = isZh() ? "zh-CN" : locale() || undefined;
        return new Intl.NumberFormat(tag, props.format).format(clamped());
      }
    } catch {
      // fall through to the plain formatter
    }
    return fallbackNumber(clamped(), props.format);
  };
  const valueText = () => {
    if (!showValue()) return undefined;
    if (props.formatValue) return props.formatValue(clamped(), pct());
    const formatted = formattedNumber();
    return formatted !== undefined ? formatted : `${pct()}%`;
  };

  const normalizedThresholds = () => {
    const span = safeSpan();
    const lo = min();
    return (props.thresholds ?? [])
      .map((t) => ({ ...t, pct: Math.min(100, Math.max(0, ((t.value - lo) / span) * 100)) }))
      .filter((t) => t.pct > 0 && t.pct < 100);
  };
  const labeledThresholds = () => normalizedThresholds().filter((t) => Boolean(t.label));

  const look = meterGaugeLook({ style: props.style });
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const accessibleName = () =>
    props.accessibilityLabel ??
    props.ariaLabel ??
    props["aria-label"] ??
    props.label ??
    (isZh() ? "仪表" : "Meter");

  const trackStyle = (): ViewStyle => {
    const segs = segmentCount();
    const mask = segmentMask(segs);
    return {
      ...look.trackStyle(height(), segs),
      ...(mask !== undefined ? { maskImage: mask } : {}),
    };
  };

  return (
    <View
      testID={props.testID}
      role="progressbar"
      accessibilityLabel={accessibleName()}
      accessibilityValue={{
        min: min(),
        max: max(),
        now: clamped(),
        ...(valueText() !== undefined ? { text: valueText() } : {}),
      }}
      class={props.class}
      style={look.rootStyle}
    >
      {props.label !== undefined || showValue() ? (
        <View style={look.headerStyle}>
          {props.label !== undefined ? (
            <Text testID={id("label")} style={look.labelStyle}>
              {props.label}
            </Text>
          ) : (
            <View />
          )}
          {showValue() && valueText() !== undefined ? (
            <Text testID={id("value")} style={look.valueStyle}>
              {valueText()}
            </Text>
          ) : null}
        </View>
      ) : null}
      <View style={look.trackWrapStyle}>
        <View testID={id("track")} style={trackStyle()}>
          <View
            testID={id("indicator")}
            style={look.indicatorStyle(height(), tone(), segmentCount(), ratio())}
          />
        </View>
        {normalizedThresholds().length > 0 ? (
          <View style={look.ticksStyle} accessibilityElementsHidden>
            {normalizedThresholds().map((t, idx) => (
              <View
                testID={id(`tick-${idx}`)}
                style={look.tickStyle(t.pct, t.tone ?? "neutral")}
              />
            ))}
          </View>
        ) : null}
      </View>
      {labeledThresholds().length > 0 ? (
        <View style={look.legendStyle}>
          {labeledThresholds().map((t, idx) => (
            <View testID={id(`legend-${idx}`)} style={look.legendItemStyle}>
              <View style={look.legendSwatchStyle(t.tone ?? "neutral")} />
              <Text style={look.legendTextStyle}>{t.label}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export default ToneMeter;
