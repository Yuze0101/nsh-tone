/**
 * ToneSpinner — Tone UI's loading indicator: a rotating circular ring on a
 * plain View (no base Spinner; bucket B composite) styled by `looks/spinner.ts`.
 *
 * The ring is a circle with a 22% tint track and a solid leading arc, spinning
 * with `animate-spin` unless `reduceMotion()` is on. Sizes sm 14 / md 18 /
 * lg 24pt or an explicit pixel diameter; eight tones; optional label beside
 * (default) or below; exposed as a busy `progressbar` named by the label
 * (default "Loading").
 */
import { reduceMotion, Text, View, type ViewStyle } from "nsh";
import {
  read,
  spinnerLook,
  type Live,
  type ToneSpinnerSize,
  type ToneSpinnerTone,
} from "../looks";

export type { ToneSpinnerSize, ToneSpinnerTone };

export interface ToneSpinnerProps {
  /** `sm` 14 / `md` 18 (default) / `lg` 24pt, or an explicit diameter in points. */
  size?: Live<ToneSpinnerSize | number | undefined>;
  /** Ring tint: primary (default ink), accent, muted, success, warning, danger, info, ai. */
  tone?: Live<ToneSpinnerTone | undefined>;
  /** Visible label (e.g. "Loading…"). */
  label?: string;
  /** Label beside the ring (`end`, default) or below it (`bottom`). */
  labelPlacement?: "end" | "bottom";
  /** Reader name of the progressbar (default `label` or "Loading"). */
  accessibilityLabel?: string | null;
  testID?: string;
  /** Extra root row/column style. */
  style?: Live<ViewStyle | undefined>;
  /** Extra root classes. */
  class?: string;
}

export function ToneSpinner(props: ToneSpinnerProps) {
  const look = spinnerLook({
    size: () => read(props.size) as ToneSpinnerSize | number | undefined,
    tone: () => read(props.tone) as ToneSpinnerTone | undefined,
  });
  const name = () => props.accessibilityLabel ?? props.label ?? "Loading";
  const rootStyle = (): ViewStyle => {
    const extra = read(props.style) ?? {};
    if (props.label === undefined) return { alignSelf: "flex-start", ...extra };
    if (props.labelPlacement === "bottom") {
      return { alignSelf: "flex-start", flexDirection: "column", alignItems: "center", gap: 6, ...extra };
    }
    return {
      alignSelf: "flex-start",
      flexDirection: "row",
      alignItems: "center",
      gap: look.labelGap,
      ...extra,
    };
  };

  return (
    <View
      testID={props.testID}
      class={props.class}
      style={rootStyle()}
      role="progressbar"
      accessible={true}
      accessibilityLabel={name()}
      accessibilityState={{ busy: true }}
    >
      <View
        testID={props.testID ? `${props.testID}-ring` : undefined}
        class={reduceMotion() ? "" : "animate-spin"}
        style={look.ringStyle}
      />
      {props.label !== undefined ? (
        <Text testID={props.testID ? `${props.testID}-label` : undefined} style={look.labelStyle}>
          {props.label}
        </Text>
      ) : null}
    </View>
  );
}

export default ToneSpinner;
