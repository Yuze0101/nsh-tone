/**
 * ToneNumberField — Tone UI's numeric stepper field on `nsh/base`
 * `NumberInput`, with the look from `looks/number-field.ts`.
 *
 * The base owns the number behavior: controlled/uncontrolled values, min /
 * max / step, localized numeric typing (full-width digits, decimal comma,
 * minus sign), keyboard stepping (Up/Down, Page Up/Down, Home/End kept for
 * the caret), buttons that never steal focus, clamping on blur/Enter and the
 * spinbutton role/value/increment/decrement actions. `ToneNumberField` adds
 * the Tone label/description/error stack, recessed well, flush −/+ steppers
 * (or a right-hand column with `controlsRight`), prefix/suffix affixes and
 * size/alignment options.
 */
import { Text, View, type InputStyle, type JSX, type ViewStyle } from "nsh";
import { NumberInput } from "nsh/base";
import {
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  numberFieldLook,
  read,
  toneColor,
  type Live,
  type ToneNumberFieldAlign,
  type ToneNumberFieldSize,
} from "../looks";
import { ToneIcon } from "../icons";

export type { ToneNumberFieldAlign, ToneNumberFieldSize };

export interface ToneNumberFieldProps {
  /** Controlled value (a number, or null for empty); pair with `onChange`. */
  value?: number | null;
  /** Initial value while uncontrolled (default empty). */
  defaultValue?: number | null;
  min?: number | null;
  max?: number | null;
  /** Amount one step moves (default 1; non-positive/non-finite falls back to 1 in the base). */
  step?: number;
  /** Shown while the field is empty. */
  placeholder?: string;
  /** Visible label above the field. */
  label?: string;
  /** Help line under the field (replaced visually by the error when invalid). */
  description?: string;
  /** Error message (string) or invalid flag (true); marks the field invalid. */
  error?: string | boolean | null;
  /** Marks the field invalid independently of `error`. */
  invalid?: boolean;
  /** Shows a required star after `label`. */
  required?: boolean;
  /** sm 32pt / md 36pt (default) / lg 42pt. */
  size?: ToneNumberFieldSize;
  /** Text alignment inside the field (default center). */
  align?: ToneNumberFieldAlign;
  /** Put both steppers in a column on the right (increment over decrement). */
  controlsRight?: boolean;
  /** Muted text (or custom content) before the field, after the decrement button. */
  prefix?: string | JSX.Element;
  /** Muted text (or custom content) after the field, before the increment button. */
  suffix?: string | JSX.Element;
  disabled?: boolean;
  readonly?: boolean;
  /** The number the field reads as changed. */
  onChange?: (event: { value: number | null }) => void;
  /** Enter / Return pressed: the value held to min/max. */
  onSubmit?: (event: { value: number | null }) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Reader name for the field (defaults to `label`, then `placeholder`). */
  accessibilityLabel?: string | null;
  /** Extra style on the wrapper around label/field/help. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the field frame. */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes on the field frame. */
  class?: string;
  /** Field id; decrement/increment glyphs are `${testID}-decrement` / `-increment`. */
  testID?: string;
}

/**
 * ToneNumberField: label + recessed numeric well + flush −/+ steppers +
 * optional prefix/suffix + error/description, built on `nsh/base`
 * `NumberInput`.
 */
export function ToneNumberField(props: ToneNumberFieldProps) {
  const size = () => props.size ?? "md";
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () =>
    typeof props.error === "string" && props.error.length > 0 ? props.error : undefined;
  const look = numberFieldLook({
    size,
    align: () => props.align ?? "center",
    invalid,
    disabled: () => !!props.disabled,
    controlsRight: !!props.controlsRight,
    style: props.style,
  });

  const affix = (content: string | JSX.Element | undefined) =>
    typeof content === "string" ? <Text style={look.affixStyle}>{content}</Text> : content;

  return (
    <View style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }}>
      {props.label !== undefined ? (
        <Text testID={props.testID ? `${props.testID}-label` : undefined} style={fieldLabelStyle()}>
          {props.required ? `${props.label} *` : props.label}
        </Text>
      ) : null}
      <NumberInput
        testID={props.testID}
        class={props.class}
        style={look.style}
        hoverStyle={look.hoverStyle}
        focusWithinStyle={look.focusWithinStyle}
        focusVisibleStyle={look.focusVisibleStyle}
        disabledStyle={look.disabledStyle}
        inputStyle={look.inputStyle as InputStyle}
        decrementButtonStyle={look.decrementButtonStyle}
        incrementButtonStyle={look.incrementButtonStyle}
        decrementButtonClass={look.stepperClass}
        incrementButtonClass={look.stepperClass}
        controlsStyle={look.controlsStyle}
        decrementButton={
          <Text testID={props.testID ? `${props.testID}-decrement` : undefined} style={look.glyphStyle}>
            −
          </Text>
        }
        incrementButton={
          <Text testID={props.testID ? `${props.testID}-increment` : undefined} style={look.glyphStyle}>
            +
          </Text>
        }
        value={props.value}
        defaultValue={props.defaultValue}
        min={props.min}
        max={props.max}
        step={props.step}
        placeholder={props.placeholder}
        disabled={!!props.disabled}
        readonly={!!props.readonly}
        controlsRight={!!props.controlsRight}
        prefix={affix(props.prefix)}
        suffix={affix(props.suffix)}
        accessibilityLabel={props.accessibilityLabel ?? props.label ?? props.placeholder ?? undefined}
        accessibilityState={invalid() ? { invalid: true } : undefined}
        onChange={props.onChange}
        onSubmit={props.onSubmit}
        onFocus={props.onFocus}
        onBlur={props.onBlur}
      />
      {errorMessage() ? (
        <View testID={props.testID ? `${props.testID}-error` : undefined} role="alert" style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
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

export default ToneNumberField;
