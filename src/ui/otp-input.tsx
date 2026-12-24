/**
 * ToneOtpInput — Tone UI's one-time-code input on `nsh/base` `OtpInput`,
 * with the look from `looks/otp.ts`.
 *
 * The base owns the single transparent native field over the cells: typing,
 * Backspace, paste/system autofill, numeric or alphanumeric filtering,
 * upper-casing, masked bullets, groups, the blinking caret at the end, one
 * screen-reader text field with the code as its value, and onComplete when
 * the user fills the last cell. `ToneOtpInput` adds the Tone label /
 * description / error stack, recessed cells with active/filled states, and
 * size options.
 */
import { Text, View, type JSX, type ViewStyle } from "nsh";
import { OtpInput, type OtpInputValidationType } from "nsh/base";
import {
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  otpInputLook,
  read,
  toneColor,
  type Live,
  type ToneOtpInputSize,
} from "../looks";
import { ToneIcon } from "../icons";

export type { ToneOtpInputSize };
export type ToneOtpInputValidationType = OtpInputValidationType;

export interface ToneOtpInputProps {
  /** Number of cells (one character each). */
  length: number;
  /** `numeric` (default: digits, number pad) or `alphanumeric` (letters upper-cased + digits). */
  validationType?: ToneOtpInputValidationType;
  /** Controlled code (shown verbatim); pair with `onChange`. */
  value?: string | null;
  /** Initial code while uncontrolled (default empty). */
  defaultValue?: string | null;
  /** Show bullets instead of digits and mark the field secure. */
  masked?: boolean;
  /** No focus and no editing; dims to 50% and reports disabled. */
  disabled?: boolean;
  /** Number of groups the cells split into, as evenly as possible (default 1). */
  groups?: number;
  /** Visible label above the cells; `required` appends ` *`. */
  label?: string;
  /** Help line under the cells (replaced visually by the error when invalid). */
  description?: string;
  /** Error message (string) or invalid flag (true); marks cells invalid. */
  error?: string | boolean | null;
  /** Marks cells invalid independently of `error`. */
  invalid?: boolean;
  /** Shows a required star after `label`. */
  required?: boolean;
  /** Cell size: sm 34×40, md 40×48 (default), lg 48×56. */
  size?: ToneOtpInputSize;
  /** The user changed the code (typed, deleted, pasted or autofilled). */
  onChange?: (event: { value: string }) => void;
  /** Fired after `onChange` when the user's change filled the last cell. */
  onComplete?: (event: { value: string }) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Reader name for the hidden field (default `label`, then "Verification code"). */
  accessibilityLabel?: string | null;
  /** Extra style on the wrapper around label/cells/help. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the cells root. */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes on the cells root. */
  class?: string;
  /** Field id; label `${testID}-label`, error `${testID}-error`, description `${testID}-description`. */
  testID?: string;
}

/**
 * ToneOtpInput: label + one-time-code cells + optional error/description,
 * built on `nsh/base`'s `OtpInput`.
 */
export function ToneOtpInput(props: ToneOtpInputProps) {
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () =>
    typeof props.error === "string" && props.error.length > 0 ? props.error : undefined;
  const look = otpInputLook({
    size: () => props.size ?? "md",
    invalid,
    disabled: () => !!props.disabled,
    style: props.style,
  });

  return (
    <View style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }}>
      {props.label !== undefined ? (
        <Text testID={props.testID ? `${props.testID}-label` : undefined} style={fieldLabelStyle()}>
          {props.required ? `${props.label} *` : props.label}
        </Text>
      ) : null}
      <OtpInput
        testID={props.testID}
        class={props.class}
        style={look.style}
        groupStyle={look.groupStyle}
        cellStyle={look.cellStyle}
        cellClass={look.cellClass}
        caretStyle={look.caretStyle}
        length={props.length}
        validationType={props.validationType}
        value={props.value}
        defaultValue={props.defaultValue}
        masked={!!props.masked}
        disabled={!!props.disabled}
        groups={props.groups}
        accessibilityLabel={props.accessibilityLabel ?? props.label ?? "Verification code"}
        accessibilityState={invalid() ? { invalid: true } : undefined}
        onChange={props.onChange}
        onComplete={props.onComplete}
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

export default ToneOtpInput;
