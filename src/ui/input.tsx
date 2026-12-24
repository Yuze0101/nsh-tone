/**
 * ToneInput — Tone UI's text field on `nsh/base` `Input`.
 *
 * The recessed Tone well (`inputLook`) with optional label, description and
 * inline error (danger edge + 3pt halo + alert line), leading/trailing icons
 * and adornments, a clear button and password visibility toggle. Keeps the
 * base input's behavior: controlled/uncontrolled value, IME composition
 * guard (`onCompositionChange`, Enter suppressed while composing), keyboard
 * type, max length, readonly and accessibility state (`invalid`/`disabled`).
 */
import { signal, Text, View, type InputStyle, type JSX, type ViewStyle } from "nsh";
import { Button, Input, type InputProps } from "nsh/base";
import {
  buttonLook,
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  inputGroupInputLook,
  inputLook,
  read,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneInputGroupContext } from "./input-group";

export type ToneInputSize = "sm" | "md" | "lg";
export type ToneInputSurface = "default" | "ghost";

type HostKeyboardType = NonNullable<InputProps["keyboardType"]>;
type HostReturnKeyType = NonNullable<InputProps["returnKeyType"]>;
type HostAutoComplete = NonNullable<InputProps["autoComplete"]>;
type HostSubmitBehavior = NonNullable<InputProps["submitBehavior"]>;
type HostCapitalize = NonNullable<InputProps["autoCapitalize"]>;

export interface ToneInputProps {
  /** Controlled text; without it the field keeps its own text from `defaultValue`. */
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  /** The user edited the text. */
  onChange?: (e: { value: string }) => void;
  /** Return pressed (never fired while an IME composition is active). */
  onSubmit?: (e: { text: string }) => void;
  /** IME composition started, changed or ended. */
  onCompositionChange?: (e: { composing: boolean; text: string }) => void;
  /** Visible label above the field. */
  label?: string;
  /** Help line under the field (replaced visually by the error when invalid). */
  description?: string;
  /** Error message (string) or invalid flag (true); marks the field invalid. */
  error?: string | boolean | null;
  /** Marks the field invalid independently of `error`. */
  invalid?: boolean;
  required?: boolean;
  size?: ToneInputSize;
  /** `default`: recessed well; `ghost`: transparent until hover/focus. */
  surface?: ToneInputSurface;
  leadingIcon?: ToneIconName;
  trailingIcon?: ToneIconName;
  startAdornment?: JSX.Element;
  endAdornment?: JSX.Element;
  clearable?: boolean;
  onClear?: () => void;
  /** Mask text and show a visibility toggle (passwords). */
  togglePassword?: boolean;
  masked?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  autoFocus?: boolean;
  selectTextOnFocus?: boolean;
  maxLength?: number;
  keyboardType?: HostKeyboardType;
  returnKeyType?: HostReturnKeyType;
  autoComplete?: HostAutoComplete;
  submitBehavior?: HostSubmitBehavior;
  autoCapitalize?: HostCapitalize;
  autoCorrect?: boolean;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  testID?: string;
  /** Extra style on the input itself, over the look's. */
  style?: Live<InputStyle | undefined>;
  /** Extra style on the wrapper around label/field/help. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  class?: string;
}

function iconSizeFor(size: ToneInputSize): number {
  return size === "sm" ? 14 : size === "lg" ? 18 : 16;
}

/**
 * ToneInput: label + recessed input well + optional inline error, built on
 * `nsh/base`'s `Input`.
 */
export function ToneInput(props: ToneInputProps) {
  const uncontrolled = signal(props.defaultValue ?? "");
  const composing = signal(false);
  const shown = signal(false);
  const group = ToneInputGroupContext();
  const grouped = !!group;
  const groupedLook = group ? inputGroupInputLook({ size: () => group.size() }) : null;
  const size = () => (group ? group.size() : props.size ?? "md");
  const surface = () => props.surface ?? "default";
  const disabled = () => !!props.disabled || !!group?.disabled();
  const invalid = () => {
    if (group?.invalid()) return true;
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () => (typeof props.error === "string" && props.error.length > 0 ? props.error : undefined);
  const current = () => (props.value !== undefined ? props.value : uncontrolled());

  const hasLeading = () => !!(props.leadingIcon || props.startAdornment);
  const trailingSlots = () => {
    let n = 0;
    if (canClear()) n++;
    if (props.togglePassword) n++;
    if (props.trailingIcon || props.endAdornment) n++;
    return n;
  };
  const canClear = () => !!props.clearable && !disabled() && !props.readonly && current().length > 0;

  const look = inputLook({
    size,
    surface,
    invalid,
    disabled,
    startPad: () => (hasLeading() ? (size() === "sm" ? 30 : 34) : undefined),
    endPad: () => {
      const n = trailingSlots();
      return n > 0 ? 8 + n * 24 + (props.trailingIcon || props.endAdornment ? 22 : 0) : undefined;
    },
  });
  const clearLook = buttonLook("ghost", { size: "icon-xs", style: { width: 24, height: 24, minWidth: 24, paddingHorizontal: 0 } });

  const handleChange = (e: { value: string }) => {
    if (props.value === undefined) uncontrolled.set(e.value);
    props.onChange?.(e);
  };
  const handleClear = () => {
    if (props.value === undefined) uncontrolled.set("");
    if (props.onClear) props.onClear();
    else props.onChange?.({ value: "" });
  };
  const handleComposition = (e: { composing: boolean; text: string }) => {
    composing.set(e.composing);
    props.onCompositionChange?.(e);
  };
  const handleSubmit = (e: { text: string }) => {
    // Guard: Enter during an IME composition never submits.
    if (composing()) return;
    props.onSubmit?.(e);
  };

  const iconColor = () => toneColor(invalid() ? "tone-danger" : "tone-ink-faint");
  const slotTop = () => (size() === "sm" ? 0 : 0);

  const rootStyle = (): ViewStyle =>
    grouped
      ? { flexGrow: 1, flexShrink: 1, minWidth: 0, alignSelf: "stretch", justifyContent: "center", ...(read(props.wrapperStyle) ?? {}) }
      : { gap: 6, ...(read(props.wrapperStyle) ?? {}) };
  const fieldStyle = (): ViewStyle =>
    grouped
      ? { position: "relative", flexGrow: 1, flexShrink: 1, minWidth: 0, alignSelf: "stretch", justifyContent: "center" }
      : { position: "relative", width: "100%" };

  return (
    <View style={rootStyle()}>
      {!grouped && props.label !== undefined ? (
        <Text style={fieldLabelStyle()}>{props.required ? `${props.label} *` : props.label}</Text>
      ) : null}
      <View testID={props.testID ? `${props.testID}-field` : undefined} style={fieldStyle()}>
        {props.leadingIcon ? (
          <View style={{ position: "absolute", left: 10, top: slotTop(), bottom: 0, justifyContent: "center", pointerEvents: "none", zIndex: 2 }}>
            <ToneIcon name={props.leadingIcon} size={iconSizeFor(size())} tint={iconColor()} />
          </View>
        ) : props.startAdornment ? (
          <View style={{ position: "absolute", left: 8, top: 0, bottom: 0, justifyContent: "center", pointerEvents: "none", zIndex: 2 }}>
            {props.startAdornment}
          </View>
        ) : null}

        <Input
          testID={props.testID}
          class={props.class}
          style={{ ...(grouped && groupedLook ? groupedLook.style : look.style), ...(read(props.style) ?? {}) }}
          hoverStyle={grouped ? undefined : look.hoverStyle}
          focusStyle={grouped ? {} : look.focusStyle}
          disabledStyle={grouped ? undefined : look.disabledStyle}
          value={current()}
          placeholder={props.placeholder}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCompositionChange={handleComposition}
          masked={props.togglePassword ? !shown() : props.masked}
          disabled={disabled()}
          readonly={props.readonly}
          autoFocus={props.autoFocus}
          selectTextOnFocus={props.selectTextOnFocus}
          maxLength={props.maxLength}
          keyboardType={props.keyboardType}
          returnKeyType={props.returnKeyType}
          autoComplete={props.autoComplete}
          submitBehavior={props.submitBehavior}
          autoCapitalize={props.autoCapitalize}
          autoCorrect={props.autoCorrect}
          accessibilityLabel={props.accessibilityLabel ?? props.label ?? props.placeholder ?? undefined}
          accessibilityHint={props.accessibilityHint ?? props.description ?? undefined}
          accessibilityDescription={errorMessage() ?? props.description ?? undefined}
          accessibilityState={{ invalid: invalid() }}
        />

        {trailingSlots() > 0 || props.trailingIcon || props.endAdornment ? (
          <View style={{ position: "absolute", right: 6, top: 0, bottom: 0, flexDirection: "row", alignItems: "center", gap: 2, zIndex: 2 }}>
            {canClear() ? (
              <Button
                testID={props.testID ? `${props.testID}-clear` : undefined}
                accessibilityLabel="Clear"
                onPress={handleClear}
                {...clearLook}
              >
                <ToneIcon name="x" size={14} tint={toneColor("tone-ink-faint")} />
              </Button>
            ) : null}
            {props.togglePassword ? (
              <Button
                testID={props.testID ? `${props.testID}-toggle-password` : undefined}
                accessibilityLabel={shown() ? "Hide password" : "Show password"}
                onPress={() => shown.set(!shown())}
                {...clearLook}
              >
                <ToneIcon name="eye" size={14} tint={shown() ? toneColor("tone-accent") : toneColor("tone-ink-faint")} />
              </Button>
            ) : null}
            {props.trailingIcon ? (
              <View style={{ width: 22, height: 24, alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                <ToneIcon name={props.trailingIcon} size={iconSizeFor(size())} tint={iconColor()} />
              </View>
            ) : props.endAdornment ? (
              <View style={{ pointerEvents: "none" }}>{props.endAdornment}</View>
            ) : null}
          </View>
        ) : null}
      </View>
      {!grouped && errorMessage() ? (
        <View role="alert" style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : !grouped && props.description ? (
        <Text style={fieldDescriptionStyle()}>{props.description}</Text>
      ) : null}
    </View>
  );
}

export type InputPropsCompat = InputProps;
export default ToneInput;
