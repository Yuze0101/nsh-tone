/**
 * ToneProgress — Tone UI's linear progress bar on `nsh/base` `Progress`.
 *
 * Wraps the base progress bar (role `progressbar`, range 0–100, indicator
 * width driven by `value`, indeterminate leaves the value out) and adds the
 * Tone meter look: `progressLook` sunk `tone-bg-muted` rail with a tone fill
 * (`primary` / `accent` / `success` / `warning` / `danger` / `info` / `ai`),
 * 4 / 6 / 10pt sizes, an optional label + value header (`meterLabelStyle` /
 * `meterValueStyle`) with a `max` scale and custom `valueLabel`, and a
 * pulsing one-third segment while `indeterminate` (still under reduced
 * motion).
 */
import { Text, View, type ViewStyle } from "nsh";
import { Progress } from "nsh/base";
import {
  meterLabelStyle,
  meterValueStyle,
  progressLook,
  read,
  type Live,
  type MeterLinearTone,
} from "../looks";

export type ToneProgressTone = MeterLinearTone;
export type ToneProgressSize = "sm" | "md" | "lg";

const SIZE_HEIGHT: Record<ToneProgressSize, number> = { sm: 4, md: 6, lg: 10 };

export interface ToneProgressProps {
  /** Current amount in `0..max` (outside is clamped); ignored while `indeterminate`. */
  value?: Live<number | undefined>;
  /** Scale upper bound (default 100). */
  max?: Live<number | undefined>;
  /** Unknown extent: no value for readers and a pulsing one-third segment. */
  indeterminate?: Live<boolean | undefined>;
  /** Tone fill token family (default `primary`). */
  tone?: Live<ToneProgressTone | undefined>;
  /** Bar thickness: `sm` 4, `md` 6 (default), `lg` 10. */
  size?: Live<ToneProgressSize | undefined>;
  /** Explicit thickness in points, overriding `size`. */
  height?: Live<number | undefined>;
  /** Header label above the track. */
  label?: string;
  /** Right-hand text override (e.g. "12 of 16 MB"); otherwise the rounded percentage. */
  valueLabel?: string;
  /** Show the percentage on the right (default true when determinate and a `label` is given). */
  showValue?: boolean;
  /** What screen readers call the bar (defaults to `label`). */
  accessibilityLabel?: string | null;
  /** Root id; the base progress bar is `${testID}-bar`. */
  testID?: string;
  /** Extra root styles (the column around header + bar). */
  style?: Live<ViewStyle | undefined>;
  /** Extra root classes. */
  class?: string;
}

export function ToneProgress(props: ToneProgressProps) {
  const indeterminate = () => !!read(props.indeterminate, false);
  const max = () => {
    const m = read(props.max, 100);
    return m !== undefined && Number.isFinite(m) && m > 0 ? m : 100;
  };
  const percent = () => {
    const raw = read(props.value, 0);
    const v = raw !== undefined && Number.isFinite(raw) ? raw : 0;
    return Math.max(0, Math.min(100, (v / max()) * 100));
  };
  const height = () => {
    const explicit = read(props.height);
    if (explicit !== undefined) return explicit;
    return SIZE_HEIGHT[(read(props.size, "md") ?? "md") as ToneProgressSize] ?? 6;
  };
  const tone = () => (read(props.tone, "primary") ?? "primary") as MeterLinearTone;

  const look = () =>
    progressLook({ height: height(), tone: tone(), indeterminate: indeterminate() });

  const hasHeader = () => props.label !== undefined || props.valueLabel !== undefined || props.showValue === true;
  const showValue = () => {
    if (props.valueLabel !== undefined) return true;
    if (props.showValue !== undefined) return props.showValue;
    return props.label !== undefined && !indeterminate();
  };
  const valueText = () => {
    if (props.valueLabel !== undefined) return props.valueLabel;
    if (!showValue()) return undefined;
    return indeterminate() ? "…" : `${Math.round(percent())}%`;
  };

  const rootStyle = (): ViewStyle => ({
    alignSelf: "stretch",
    gap: 6,
    ...(read(props.style) ?? {}),
  });

  return (
    <View testID={props.testID} style={rootStyle()} class={props.class}>
      {hasHeader() ? (
        <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
          {props.label !== undefined ? <Text style={meterLabelStyle()}>{props.label}</Text> : <View />}
          {valueText() !== undefined ? <Text style={meterValueStyle()}>{valueText()}</Text> : null}
        </View>
      ) : null}
      <Progress
        testID={props.testID ? `${props.testID}-bar` : undefined}
        value={percent()}
        indeterminate={indeterminate()}
        accessibilityLabel={props.accessibilityLabel ?? props.label ?? null}
        {...look()}
      />
    </View>
  );
}

export default ToneProgress;
