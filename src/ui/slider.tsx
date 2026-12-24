/**
 * ToneSlider — Tone UI's slider on `nsh/base` `Slider`.
 *
 * 6pt pill rail with a 28pt pointer / 44pt touch hit area, accent/primary/
 * danger range fill, 18pt matte thumb (hover/focus-visible border classes,
 * data-dragging 1.15 scale), single value or `[start, end]` range, optional
 * label + formatted value header, tick marks with labels, description/error
 * row, invalid/disabled states and the base slider's pointer/keyboard/a11y
 * behavior.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Slider, type SliderValue } from "nsh/base";
import {
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  read,
  sliderLook,
  toneColor,
  useLookAxis,
  type Live,
} from "../looks";
import { ToneIcon } from "../icons";

export type ToneSliderValue = SliderValue;
export type ToneSliderTone = "accent" | "primary";
export type ToneSliderMark = number | { value: number; label?: string };

export interface ToneSliderProps {
  /** Controlled value: a number or `[start, end]` for a range. */
  value?: ToneSliderValue;
  defaultValue?: ToneSliderValue;
  onChange?: (e: { value: SliderValue }) => void;
  onValueChange?: (value: ToneSliderValue) => void;
  onChangeEnd?: (e: { value: SliderValue }) => void;
  onValueCommitted?: (value: ToneSliderValue) => void;
  min?: number;
  max?: number;
  step?: number;
  orientation?: "horizontal" | "vertical";
  /** Vertical track length in points (default 168). */
  length?: number;
  tone?: ToneSliderTone;
  label?: string;
  description?: string;
  error?: string | boolean | null;
  invalid?: boolean;
  disabled?: boolean;
  /** Show the formatted current value in the header (default true). */
  showValue?: boolean;
  formatValue?: (value: number) => string;
  /** Tick labels under the track: a value, or `{ value, label }`. */
  marks?: ReadonlyArray<ToneSliderMark>;
  accessibilityLabel?: string | null;
  /** What screen readers say for a range's start thumb (default `${label} min`). */
  startAccessibilityLabel?: string | null;
  testID?: string;
  style?: Live<ViewStyle | undefined>;
  wrapperStyle?: Live<ViewStyle | undefined>;
  class?: string;
}

const DEFAULTS: { min: number; max: number; step: number } = { min: 0, max: 100, step: 1 };

/**
 * ToneSlider: a Tone-styled slider over `nsh/base`'s `Slider`, supporting a
 * single value or a two-thumb range.
 */
export function ToneSlider(props: ToneSliderProps) {
  const internal = signal<SliderValue | undefined>(props.defaultValue);
  const current = (): SliderValue | undefined => (props.value !== undefined ? props.value : internal());
  const axis = useLookAxis();
  const vertical = () => props.orientation === "vertical";
  const disabled = () => !!props.disabled;
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () => (typeof props.error === "string" && props.error.length > 0 ? props.error : undefined);
  const look = sliderLook({
    tone: () => props.tone ?? "accent",
    invalid,
    disabled,
    orientation: () => props.orientation ?? "horizontal",
  });
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : String(v));
  const isRange = () => Array.isArray(props.value ?? props.defaultValue);
  const rangeStartLabel = () => {
    if (props.startAccessibilityLabel !== undefined) return props.startAccessibilityLabel ?? undefined;
    return isRange() && props.label !== undefined ? `${props.label} min` : undefined;
  };
  const rangeEndLabel = () => {
    if (props.accessibilityLabel !== undefined) return props.accessibilityLabel ?? undefined;
    if (isRange()) return props.label !== undefined ? `${props.label} max` : undefined;
    return props.label ?? undefined;
  };
  const display = (v: SliderValue | undefined) => {
    if (v === undefined) return "";
    return Array.isArray(v) ? `${fmt(v[0] ?? 0)} – ${fmt(v[1] ?? 0)}` : fmt(v);
  };

  const trackStyle = (): ViewStyle => {
    const base = look.trackStyle;
    if (!vertical()) return base;
    const h = props.length ?? 168;
    return {
      ...base,
      height: h,
      width: axis.pointer ? 28 : 44,
    };
  };

  return (
    <View style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }}>
      {props.label !== undefined || props.showValue !== false ? (
        <View style={{ flexDirection: vertical() ? "column" : "row", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
          {props.label !== undefined ? <Text style={fieldLabelStyle()}>{props.label}</Text> : <View />}
          {props.showValue !== false ? (
            <Text testID={props.testID ? `${props.testID}-value` : undefined} style={{ fontSize: 13, color: toneColor("tone-ink-muted"), fontVariant: ["tabular-nums"] }}>
              {display(current())}
            </Text>
          ) : null}
        </View>
      ) : null}
      <Slider
        testID={props.testID}
        class={props.class}
        style={{ ...look.state, ...(read(props.style) ?? {}) }}
        value={current()}
        min={props.min ?? DEFAULTS.min}
        max={props.max ?? DEFAULTS.max}
        step={props.step ?? DEFAULTS.step}
        axis={vertical() ? "vertical" : "horizontal"}
        disabled={disabled()}
        accessibilityLabel={rangeEndLabel()}
        startAccessibilityLabel={rangeStartLabel()}
        accessibilityDescribedBy={undefined}
        trackStyle={trackStyle()}
        // Track's own style when vertical needs the vertical rail width wrapper; keep horizontal simple.
        indicatorStyle={look.indicatorStyle}
        rangeStyle={look.rangeStyle}
        thumbStyle={look.thumbStyle}
        thumbClass={look.thumbClass}
        disabledStyle={look.disabledStyle}
        onChange={(e) => {
          if (props.value === undefined) internal.set(e.value);
          props.onChange?.(e);
          props.onValueChange?.(e.value);
        }}
        onChangeEnd={(e) => {
          props.onChangeEnd?.(e);
          props.onValueCommitted?.(e.value);
        }}
      >
        {props.marks && props.marks.length > 0 && !vertical() ? (
          <View style={{ position: "relative", height: 18, width: "100%", marginTop: 4 }}>
            {props.marks.map((m) => {
              const val = typeof m === "number" ? m : m.value;
              const label = typeof m === "number" ? String(m) : (m.label ?? String(m.value));
              const min = props.min ?? DEFAULTS.min;
              const max = props.max ?? DEFAULTS.max;
              const span = max > min ? max - min : 1;
              const pct = Math.min(100, Math.max(0, ((val - min) / span) * 100));
              const transform = pct <= 0.5 ? "translateX(0)" : pct >= 99.5 ? "translateX(-100%)" : "translateX(-50%)";
              return (
                <Text
                  style={{
                    position: "absolute",
                    left: `${pct}%`,
                    top: 0,
                    fontSize: 12,
                    color: toneColor("tone-ink-muted"),
                    fontVariant: ["tabular-nums"],
                    transform,
                  }}
                >
                  {label}
                </Text>
              );
            })}
          </View>
        ) : null}
      </Slider>
      {errorMessage() ? (
        <View role="alert" style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : props.description ? (
        <Text style={fieldDescriptionStyle()}>{props.description}</Text>
      ) : null}
    </View>
  );
}

export default ToneSlider;
