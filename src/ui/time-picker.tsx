/**
 * ToneTimePicker — Tone UI's time-of-day field on `nsh/base` `TimeField`,
 * with the look from `looks/time-picker.ts`.
 *
 * The base owns the whole behavior: one segment at a time (hour, minute,
 * second with `precision="second"`, AM/PM with `hourCycle="h12"`), digits,
 * Up/Down stepping with wrapping, Left/Right/Tab between segments, a/p for
 * AM/PM, Backspace/Delete reset, `min`/`max` clamping, the single native
 * text field behind the segments, number-pad keyboard on phones, controlled
 * `value` or own `defaultValue` (`"00:00"`) and `onChange` in 24-hour time.
 * Tone supplies the recessed field well around the segments (clock icon,
 * focus-within accent ring, danger invalid ring, disabled 50%), label /
 * required / description / inline error framing, sizes sm/md/lg and the
 * token-class segment pills + muted separators.
 */
import { Text, View, type JSX, type ViewStyle } from "nsh";
import {
  TimeField,
  type HourCycle,
  type TimeFieldSegmentEntry,
  type TimePrecision,
} from "nsh/base";
import {
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  read,
  timePickerLook,
  toneColor,
  type Live,
  type ToneTimePickerSize,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export type { ToneTimePickerSize };

export interface ToneTimePickerProps {
  /** Controlled time: `"HH:MM"` or `"HH:MM:SS"` (24-hour; shown in `hourCycle`). `null` uses the field's own value. */
  value?: string | null;
  /** Initial own time when `value` is not set (default `"00:00"`). */
  defaultValue?: string;
  /** Earliest time (same format as `value`); steps and typed values stop at it. */
  min?: string | null;
  /** Latest time (same format as `value`); steps and typed values stop at it. */
  max?: string | null;
  /** Smallest unit edited: `"minute"` (default) or `"second"` (adds a seconds segment). */
  precision?: TimePrecision;
  /** How hours count: `"h23"` (default) or `"h12"` (adds an AM/PM segment). */
  hourCycle?: HourCycle;
  /** No focus/editing; frame dims to 50% and screen readers report disabled. */
  disabled?: boolean;
  /** Visible label above the field; `required` appends ` *`. */
  label?: string;
  /** Help line under the field (replaced visually by the error when invalid). */
  description?: string;
  /** Error message (string) or invalid flag (true); marks the field invalid. */
  error?: string | boolean | null;
  /** Marks the field invalid independently of `error`. */
  invalid?: boolean;
  /** Shows a required star after `label`. */
  required?: boolean;
  /** sm 32pt / md 36pt (default) / lg 42pt; segments 13/14/15pt. */
  size?: ToneTimePickerSize;
  /** Leading icon (default `"clock"`); pass `null` to hide it. */
  leadingIcon?: ToneIconName | null;
  /** Custom segment drawing; focused/selected state colours still follow the segment classes. */
  renderSegment?: (segment: TimeFieldSegmentEntry) => JSX.Element;
  /** Reader name for the time field (defaults to `label`, then `"Time"`). */
  accessibilityLabel?: string | null;
  /** The user changed the time; 24-hour `"HH:MM"` (or `"HH:MM:SS"` at second precision). */
  onChange?: (event: { value: string }) => void;
  /** Root wrapper id; default frame `${testID}-field`, label `${testID}-label`, error `${testID}-error`, description `${testID}-description`, segments `${testID}-segment-${segment}`. */
  testID?: string;
  /** Extra style on the outer label/field/help wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the field frame. */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes on the field frame. */
  class?: string;
}

/**
 * ToneTimePicker: a recessed Tone field editing a time of day a segment at a
 * time on `nsh/base` `TimeField`.
 */
export function ToneTimePicker(props: ToneTimePickerProps) {
  const disabled = () => !!props.disabled;
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () => (typeof props.error === "string" && props.error.length > 0 ? props.error : undefined);
  const look = timePickerLook({
    size: () => props.size ?? "md",
    invalid,
    disabled,
    style: props.style,
  });
  const iconName = (): ToneIconName | null => (props.leadingIcon === null ? null : (props.leadingIcon ?? "clock"));
  const drawSegment = (segment: TimeFieldSegmentEntry): JSX.Element => (
    <Text
      testID={props.testID ? `${props.testID}-segment-${segment.segment}` : undefined}
      class={look.segmentTextClass}
      style={look.segmentTextStyle}
    >
      {segment.label}
    </Text>
  );

  return (
    <View testID={props.testID} style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }}>
      {props.label !== undefined ? (
        <Text testID={props.testID ? `${props.testID}-label` : undefined} style={fieldLabelStyle()}>
          {props.required ? `${props.label} *` : props.label}
        </Text>
      ) : null}
      <View
        testID={props.testID ? `${props.testID}-field` : undefined}
        class={props.class}
        style={look.style}
        hoverStyle={look.hoverStyle}
        focusWithinStyle={look.focusWithinStyle}
      >
        {iconName() !== null ? (
          <ToneIcon name={iconName()!} size={look.iconSize} tint={look.iconTint} />
        ) : null}
        <TimeField
          value={props.value}
          defaultValue={props.defaultValue ?? "00:00"}
          min={props.min}
          max={props.max}
          precision={props.precision ?? "minute"}
          hourCycle={props.hourCycle ?? "h23"}
          disabled={disabled()}
          accessibilityLabel={props.accessibilityLabel ?? props.label ?? "Time"}
          segmentClass={look.segmentClass}
          segmentStyle={look.segmentStyle}
          separatorStyle={look.separatorStyle}
          renderSegment={props.renderSegment ?? drawSegment}
          style={look.fieldStyle}
          onChange={props.onChange}
        />
      </View>
      {errorMessage() ? (
        <View
          testID={props.testID ? `${props.testID}-error` : undefined}
          role="alert"
          style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
        >
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : props.description ? (
        <Text testID={props.testID ? `${props.testID}-description` : undefined} style={fieldDescriptionStyle()}>
          {props.description}
        </Text>
      ) : null}
    </View>
  );
}

export default ToneTimePicker;
