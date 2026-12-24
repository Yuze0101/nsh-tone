/**
 * ToneField — Tone UI's form-field wrapper: a label row (ToneLabel with
 * required star / optional note / invalid and disabled inks, plus optional
 * trailing action), the control children, then either an alert error line
 * (danger ink + alert icon) or a muted description line.
 *
 * NSH has no label/for association; controls keep their own accessible names
 * (e.g. ToneInput's `label`/`accessibilityLabel`), while ToneField lays out
 * the visible field text and announces error messages with `role="alert"`.
 */
import { Text, View, type JSX, type ViewStyle } from "nsh";
import {
  fieldDescriptionStyle,
  fieldErrorStyle,
  read,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneLabel } from "./label";

export interface ToneFieldProps {
  /** Field label rendered by ToneLabel (md 13pt/500). Omit for an unlabeled field. */
  label?: string;
  /** Required star and "… required" reader name on the label. */
  required?: Live<boolean | undefined>;
  /** Optional note on the label (ignored when required). */
  optional?: Live<boolean | undefined>;
  /** Text of the optional note (default "Optional"). */
  optionalLabel?: string;
  /** Help line under the control; replaced visually while an error message shows. */
  description?: string;
  /** Inline error: a non-empty string shows the alert line; `true` or a string marks the label invalid. */
  error?: string | boolean | null;
  /** Marks the field label invalid independently of `error`. */
  invalid?: Live<boolean | undefined>;
  /** Disabled label presentation (dim ink; controls handle their own disabled state). */
  disabled?: Live<boolean | undefined>;
  /** Trailing element on the label row (e.g. a "Forgot?" link or counter). */
  trailing?: JSX.Element;
  /** The control(s): ToneInput, ToneSelect, ToneTextarea, switch rows, ... */
  children?: JSX.Element;
  testID?: string;
  /** Extra root styles (column). */
  style?: Live<ViewStyle | undefined>;
  /** Extra root classes. */
  class?: string;
}

export function ToneField(props: ToneFieldProps) {
  const errorMessage = (): string | undefined =>
    typeof props.error === "string" && props.error.length > 0 ? props.error : undefined;
  const invalid = () =>
    !!read(props.invalid) || props.error === true || errorMessage() !== undefined;
  const disabled = () => !!read(props.disabled);
  const hasLabelRow = () => props.label !== undefined || props.trailing !== undefined;
  const rootStyle = (): ViewStyle => ({
    alignSelf: "stretch",
    gap: 6,
    ...(read(props.style) ?? {}),
  });

  return (
    <View testID={props.testID} class={props.class} style={rootStyle()}>
      {hasLabelRow() ? (
        <View
          testID={props.testID ? `${props.testID}-label-row` : undefined}
          style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}
        >
          {props.label !== undefined ? (
            <ToneLabel
              testID={props.testID ? `${props.testID}-label` : undefined}
              label={props.label}
              required={props.required}
              optional={props.optional}
              optionalLabel={props.optionalLabel}
              invalid={invalid}
              disabled={disabled}
            />
          ) : (
            <View style={{ flexGrow: 1 }} />
          )}
          {props.trailing !== undefined ? <View style={{ flexShrink: 0 }}>{props.trailing}</View> : null}
        </View>
      ) : null}

      {props.children}

      {errorMessage() !== undefined ? (
        <View
          testID={props.testID ? `${props.testID}-error` : undefined}
          role="alert"
          style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
        >
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : props.description !== undefined ? (
        <Text testID={props.testID ? `${props.testID}-description` : undefined} style={fieldDescriptionStyle()}>
          {props.description}
        </Text>
      ) : null}
    </View>
  );
}

export default ToneField;
