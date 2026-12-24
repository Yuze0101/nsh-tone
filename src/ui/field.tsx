/**
 * ToneField — Tone UI's form-field wrapper: a label row (ToneLabel with
 * required star / optional note / invalid and disabled inks, plus optional
 * hint and trailing action), the control children, then either an alert
 * error line (danger ink + alert icon) or a muted description line.
 *
 * Inside a `ToneForm`, a field with a `name` consumes that form's `errors`
 * map (explicit `error` wins; `error={false}` suppresses the form error),
 * marks its label invalid and registers its validity with the form.
 * Inside a `ToneFieldset` it inherits the fieldset's disabled state.
 * ToneInput / ToneTextarea read the field context for the control id, name,
 * inherited error/description and invalid/disabled/required state.
 *
 * NSH has no label/for association; controls keep their own accessible names
 * (e.g. ToneInput's `label`/`accessibilityLabel`), while ToneField lays out
 * the visible field text and announces error messages with `role="alert"`.
 */
import { cleanup, Text, View, type JSX, type ViewStyle } from "nsh";
import {
  fieldDescriptionStyle,
  fieldErrorStyle,
  read,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneLabel } from "./label";
import {
  ToneFieldContext,
  ToneFieldsetContext,
  ToneFormContext,
  type ToneFieldContextValue,
} from "./form-context";

export interface ToneFieldProps {
  /** Field name; inside a ToneForm, matches its `errors` map and lets controls register values. */
  name?: string;
  /** Explicit control id (else `htmlFor`, else a generated `tone-field-N`). */
  controlId?: string;
  /** Alias of `controlId` (Tone API parity). */
  htmlFor?: string;
  /** Field label rendered by ToneLabel (md 13pt/500). Omit for an unlabeled field. */
  label?: string;
  /** Required star and "… required" reader name on the label. */
  required?: Live<boolean | undefined>;
  /** Optional note on the label (ignored when required). */
  optional?: Live<boolean | undefined>;
  /** Text of the optional note (default "Optional"). */
  optionalLabel?: string;
  /** Short muted hint on the right of the label row (Tone's `hint`). */
  hint?: string;
  /** Help line under the control; replaced visually while an error message shows. */
  description?: string;
  /** Inline error: a non-empty string shows the alert line; `true` or a string marks the label invalid; `false` suppresses the form error. */
  error?: string | boolean | null;
  /** Marks the field label invalid independently of `error` (and of the form error). */
  invalid?: Live<boolean | undefined>;
  /** Disabled label presentation (dim ink; controls inherit it through the field context). */
  disabled?: Live<boolean | undefined>;
  /** Trailing element on the label row (e.g. a "Forgot?" link or counter). */
  trailing?: JSX.Element;
  /** The control(s): ToneInput, ToneSelect, ToneTextarea, switch rows, ... */
  children?: JSX.Element | JSX.Element[];
  testID?: string;
  /** Extra root styles (column). */
  style?: Live<ViewStyle | undefined>;
  /** Extra root classes. */
  class?: string;
}

let fieldAutoCounter = 0;

export function ToneField(props: ToneFieldProps) {
  const autoId = ++fieldAutoCounter;
  const controlId = props.controlId ?? props.htmlFor ?? `tone-field-${autoId}`;
  const form = ToneFormContext();
  const fieldset = ToneFieldsetContext();

  const explicitError = (): string | undefined =>
    typeof props.error === "string" && props.error.length > 0 ? props.error : undefined;
  const formError = (): string | null => (props.name ? form?.errorFor(props.name) ?? null : null);
  const errorMessage = (): string | undefined => {
    const explicit = explicitError();
    if (explicit !== undefined) return explicit;
    if (props.error === false) return undefined;
    return formError() ?? undefined;
  };
  const invalid = (): boolean => {
    const explicit = read(props.invalid);
    if (explicit !== undefined) return explicit;
    return Boolean(props.error) || errorMessage() !== undefined;
  };
  const disabled = (): boolean => fieldset?.disabled() || !!read(props.disabled);
  const required = (): boolean => !!read(props.required);
  const hasLabelRow = (): boolean =>
    props.label !== undefined || props.trailing !== undefined || props.hint !== undefined;

  if (form) {
    cleanup(
      form.registerValidity(() => {
        // A field counts as invalid for form submission when its resolved
        // error is present or it is explicitly marked invalid.
        const explicit = read(props.invalid);
        if (explicit !== undefined) return explicit;
        return Boolean(props.error) || errorMessage() !== undefined;
      })
    );
  }

  const fieldCtx: ToneFieldContextValue = {
    controlId,
    name: props.name,
    hasLabel: () => props.label !== undefined,
    errorMessage,
    description: () => props.description,
    invalid,
    disabled,
    required,
  };

  const rootStyle = (): ViewStyle => ({
    alignSelf: "stretch",
    gap: 6,
    ...(read(props.style) ?? {}),
  });

  return (
    <ToneFieldContext.Provider value={fieldCtx}>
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
                required={required}
                optional={props.optional}
                optionalLabel={props.optionalLabel}
                invalid={invalid}
                disabled={disabled}
              />
            ) : (
              <View style={{ flexGrow: 1 }} />
            )}
            {props.hint !== undefined || props.trailing !== undefined ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 0 }}>
                {props.hint !== undefined ? (
                  <Text
                    testID={props.testID ? `${props.testID}-hint` : undefined}
                    style={{ fontSize: 13, color: toneColor("tone-ink-muted"), lineHeight: 18 }}
                  >
                    {props.hint}
                  </Text>
                ) : null}
                {props.trailing !== undefined ? <View style={{ flexShrink: 0 }}>{props.trailing}</View> : null}
              </View>
            ) : null}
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
    </ToneFieldContext.Provider>
  );
}

export default ToneField;
