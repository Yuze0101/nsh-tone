/**
 * ToneForm + ToneFieldset + ToneFormField — Tone UI's form system on NSH
 * signals, without DOM FormData or TanStack Form.
 *
 * `ToneForm` is a full-width column (16pt gap) providing the form context:
 * an `errors` map consumed by nested `ToneField`, `ToneInput` and
 * `ToneTextarea` (by field `name`), live value registration from named
 * controls (plus an optional `values` override), validity from the errors
 * map and invalid fields, and `submit()` — called by `Enter` in a
 * `ToneInput` inside the form or by a `ToneButton type="submit"`. On submit
 * `onSubmit(event)` runs first (with values, errors and `preventDefault()`);
 * unless prevented, `onFormSubmit(values)` runs only when the form is valid
 * (no non-empty errors and no invalid fields). `validationMode` is exposed
 * through the context for Tone API parity.
 *
 * `ToneFieldset` is a grouped fieldset (plain or `card` surface) with a
 * 15pt/600 legend, muted description and 12pt inner stack; `disabled` dims
 * it to 45% and disables controls inside through context.
 *
 * `ToneFormField` adapts a TanStack-Form-like `{ name, state: { meta:
 * { isTouched, errors } } }` object into a `ToneField` using
 * `extractToneFieldError` (strings, Standard Schema issue objects or
 * `{ message }` objects). TanStack's `useToneForm*` hooks are not
 * re-exported; NSH callers use signals together with `errors` / `values`.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import {
  fieldsetLook,
  formLook,
  read,
  type Live,
  type ToneFieldsetVariant,
  type ToneFormValidationMode,
} from "../looks";
import { ToneField, type ToneFieldProps } from "./field";
import {
  ToneFieldsetContext,
  ToneFormContext,
  ToneFormErrorsContext,
  normalizeToneFormErrors,
  resolveToneFormError,
  toneFormErrorsHaveAny,
  type ToneFormContextValue,
  type ToneFormErrorsMap,
  type ToneFormSubmitEvent,
} from "./form-context";

export type {
  ToneFormErrorsMap,
  ToneFormSubmitEvent,
  ToneFormContextValue,
  ToneFieldContextValue,
  ToneFieldsetContextValue,
} from "./form-context";
export {
  ToneFormContext,
  ToneFormErrorsContext,
  ToneFieldContext,
  ToneFieldsetContext,
  useToneFormContext,
  useToneFormValue,
  useToneFormError,
  useToneFieldContext,
  resolveToneFormError,
  normalizeToneFormErrors,
  toneFormErrorsHaveAny,
} from "./form-context";
export type { ToneFormValidationMode, ToneFieldsetVariant };

export interface ToneFormProps {
  /** Validation errors by field name; consumed by nested fields and named controls. */
  errors?: Live<ToneFormErrorsMap | undefined>;
  /** Tone API parity: validation timing exposed through the form context (default `"onSubmit"`). */
  validationMode?: Live<ToneFormValidationMode | undefined>;
  /** Called on submit with current values when the form is valid and not prevented. */
  onFormSubmit?: (values: Record<string, unknown>) => void;
  /** Raw submit attempt (even when invalid); call `event.preventDefault()` to skip `onFormSubmit`. */
  onSubmit?: (event: ToneFormSubmitEvent) => void;
  /** Extra / override values merged over registered controls when collecting values. */
  values?: Live<Record<string, unknown> | undefined>;
  /** `nativeID` of the form root. */
  id?: string;
  /** Accepted for Tone API parity (NSH has no DOM form name). */
  name?: string;
  accessibilityLabel?: string | null;
  "aria-label"?: string | null;
  accessibilityHint?: string | null;
  "aria-describedby"?: string | null;
  class?: string;
  className?: string;
  /** Extra style merged over the form column. */
  style?: Live<ViewStyle | undefined>;
  testID?: string;
  children?: JSX.Element | JSX.Element[];
}

export function ToneForm(props: ToneFormProps) {
  const submitted = signal(false);
  const valuesMap = new Map<string, () => unknown>();
  const validityGetters = new Set<() => boolean>();

  const currentErrors = (): ToneFormErrorsMap | undefined => read(props.errors);
  const collectValues = (): Record<string, unknown> => {
    const out: Record<string, unknown> = {};
    valuesMap.forEach((getter, name) => {
      out[name] = getter();
    });
    const extra = read(props.values);
    if (extra) {
      for (const [key, value] of Object.entries(extra)) out[key] = value;
    }
    return out;
  };
  const isValid = (): boolean => {
    if (toneFormErrorsHaveAny(currentErrors())) return false;
    let valid = true;
    validityGetters.forEach((get) => {
      if (valid && get()) valid = false;
    });
    return valid;
  };
  const submit = () => {
    submitted.set(true);
    const values = collectValues();
    const errors = currentErrors() ?? {};
    let prevented = false;
    const event: ToneFormSubmitEvent = {
      values,
      errors,
      preventDefault() {
        prevented = true;
      },
      get defaultPrevented() {
        return prevented;
      },
    };
    props.onSubmit?.(event);
    if (prevented) return;
    if (toneFormErrorsHaveAny(currentErrors())) return;
    if (!isValid()) return;
    props.onFormSubmit?.(values);
  };

  const ctx: ToneFormContextValue = {
    errors: currentErrors,
    errorFor: (name) => resolveToneFormError(currentErrors(), name),
    validationMode: () =>
      (read(props.validationMode, "onSubmit") ?? "onSubmit") as ToneFormValidationMode,
    submitted: () => submitted(),
    registerValue: (name, getter) => {
      valuesMap.set(name, getter);
      return () => {
        if (valuesMap.get(name) === getter) valuesMap.delete(name);
      };
    },
    registerValidity: (getter) => {
      validityGetters.add(getter);
      return () => {
        validityGetters.delete(getter);
      };
    },
    submit,
    values: collectValues,
  };

  const look = formLook({ style: props.style });
  const label = () => props.accessibilityLabel ?? props["aria-label"] ?? undefined;

  return (
    <ToneFormContext.Provider value={ctx}>
      <ToneFormErrorsContext.Provider value={currentErrors()}>
        <View
          testID={props.testID}
          nativeID={props.id}
          class={props.className ?? props.class}
          role="group"
          accessibilityLabel={label()}
          accessibilityHint={props.accessibilityHint ?? undefined}
          accessibilityDescription={props["aria-describedby"] ?? undefined}
          style={look.rootStyle}
        >
          {props.children}
        </View>
      </ToneFormErrorsContext.Provider>
    </ToneFormContext.Provider>
  );
}

export interface ToneFieldsetProps {
  /** Legend rendered at 15pt/600 in the heading tracking style. */
  legend?: string;
  /** Muted 13pt description under the legend. */
  description?: string;
  /** `plain` (default) or `card` (surface fill, 1pt border, 16pt radius and padding). */
  variant?: Live<ToneFieldsetVariant | undefined>;
  /** Dims the fieldset to 45% and disables controls inside through context. */
  disabled?: Live<boolean | undefined>;
  /** `nativeID` of the fieldset root. */
  id?: string;
  accessibilityLabel?: string | null;
  "aria-label"?: string | null;
  "aria-describedby"?: string | null;
  class?: string;
  className?: string;
  /** Extra style merged over the fieldset root. */
  style?: Live<ViewStyle | undefined>;
  testID?: string;
  children?: JSX.Element | JSX.Element[];
}

export function ToneFieldset(props: ToneFieldsetProps) {
  const look = fieldsetLook({
    variant: props.variant,
    disabled: props.disabled,
    style: props.style,
  });
  const disabled = () => !!read(props.disabled);
  const value = { disabled };
  const label = () => props.accessibilityLabel ?? props["aria-label"] ?? props.legend ?? undefined;
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  return (
    <ToneFieldsetContext.Provider value={value}>
      <View
        testID={props.testID}
        nativeID={props.id}
        class={props.className ?? props.class}
        role="group"
        accessibilityLabel={label()}
        accessibilityDescription={props["aria-describedby"] ?? undefined}
        accessibilityState={{ disabled: disabled() }}
        style={look.rootStyle}
      >
        {props.legend ? (
          <Text testID={id("legend")} style={look.legendStyle}>
            {props.legend}
          </Text>
        ) : null}
        {props.description ? (
          <Text testID={id("description")} style={look.descriptionStyle(!!props.legend)}>
            {props.description}
          </Text>
        ) : null}
        <View testID={id("body")} style={look.innerStyle}>
          {props.children}
        </View>
      </View>
    </ToneFieldsetContext.Provider>
  );
}


/**
 * Extracts a human-readable validation message from TanStack Form / Standard
 * Schema (`zod`, `valibot`, `arktype`) errors or string error arrays.
 */
export function extractToneFieldError(
  errors: ReadonlyArray<unknown> | undefined
): string | undefined {
  if (!errors || errors.length === 0) return undefined;
  for (const item of errors) {
    if (typeof item === "string" && item.trim().length > 0) return item;
    if (
      item &&
      typeof item === "object" &&
      "message" in item &&
      typeof (item as { message?: unknown }).message === "string"
    ) {
      const msg = (item as { message: string }).message;
      if (msg.trim().length > 0) return msg;
    }
  }
  return undefined;
}

export interface ToneTanStackFieldLike {
  name: string;
  state: {
    meta: {
      isTouched: boolean;
      errors: ReadonlyArray<unknown>;
    };
  };
}

export interface ToneFormFieldProps extends Omit<ToneFieldProps, "name" | "error"> {
  /** Field API object (e.g. from `@tanstack/react-form`'s `<form.Field>`). */
  field: ToneTanStackFieldLike;
  /** Show validation errors even before the field has been touched (default `false`). */
  showUntouchedError?: boolean;
}

export function ToneFormField(props: ToneFormFieldProps) {
  const errorMessage = (): string | undefined => {
    const field = props.field;
    const meta = field?.state?.meta;
    if (!meta) return undefined;
    if (!(props.showUntouchedError || meta.isTouched)) return undefined;
    return extractToneFieldError(meta.errors);
  };
  return (
    <ToneField
      name={props.field.name}
      controlId={props.controlId}
      htmlFor={props.htmlFor}
      label={props.label}
      required={props.required}
      optional={props.optional}
      optionalLabel={props.optionalLabel}
      hint={props.hint}
      description={props.description}
      error={errorMessage()}
      invalid={props.invalid}
      disabled={props.disabled}
      trailing={props.trailing}
      testID={props.testID}
      style={props.style}
      class={props.class}
    >
      {props.children}
    </ToneField>
  );
}

export const Form = ToneForm;
export const Fieldset = ToneFieldset;
export type FormProps = ToneFormProps;
export type FieldsetProps = ToneFieldsetProps;
export type ValidationMode = ToneFormValidationMode;
export default ToneForm;
