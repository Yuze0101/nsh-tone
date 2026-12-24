/**
 * ToneTextarea — Tone UI's multi-line text field on `nsh/base` `Input`
 * (`multiline`). Recessed well (`inputLook`), optional label/description/
 * inline error, character counter (`showCount`, warning at 90%, danger at
 * the limit), auto-resize via `onContentSizeChange`, ghost surface and
 * sm/md/lg minimum heights (68/84/108pt). Keeps the base input's controlled
 * and uncontrolled behavior, keyboard/autofill props, IME composition guard
 * and accessibility state.
 */
import { signal, Text, View, type InputStyle, type ViewStyle } from "nsh";
import { Input, type InputProps } from "nsh/base";
import {
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  inputLook,
  read,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneFieldContext, ToneFieldsetContext, ToneFormContext, useToneFormValue } from "./form-context";

export type ToneTextareaSize = "sm" | "md" | "lg";
export type ToneTextareaSurface = "default" | "ghost";

type HostKeyboardType = NonNullable<InputProps["keyboardType"]>;
type HostReturnKeyType = NonNullable<InputProps["returnKeyType"]>;
type HostAutoComplete = NonNullable<InputProps["autoComplete"]>;
type HostSubmitBehavior = NonNullable<InputProps["submitBehavior"]>;
type HostCapitalize = NonNullable<InputProps["autoCapitalize"]>;
type HostAutoCorrect = NonNullable<InputProps["autoCorrect"]>;

export interface ToneTextareaProps {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  onChange?: (e: { value: string }) => void;
  onSubmit?: (e: { text: string }) => void;
  onCompositionChange?: (e: { composing: boolean; text: string }) => void;
  onContentSizeChange?: (e: { size: { width: number; height: number } }) => void;
  label?: string;
  description?: string;
  error?: string | boolean | null;
  invalid?: boolean;
  required?: boolean;
  size?: ToneTextareaSize;
  surface?: ToneTextareaSurface;
  /** Show the character counter (and current / maxLength when maxLength is set). */
  showCount?: boolean;
  /** Grow the height with content between the size's minimum and `maxHeight` (default true). */
  autoResize?: boolean;
  /** Upper bound of the auto-resized height (points). */
  maxHeight?: number;
  /** Override of the size's minimum height (points). */
  minHeight?: number;
  maxLength?: number;
  disabled?: boolean;
  readonly?: boolean;
  autoFocus?: boolean;
  selectTextOnFocus?: boolean;
  keyboardType?: HostKeyboardType;
  returnKeyType?: HostReturnKeyType;
  autoComplete?: HostAutoComplete;
  submitBehavior?: HostSubmitBehavior;
  autoCapitalize?: HostCapitalize;
  autoCorrect?: HostAutoCorrect;
  /** Form field name (registers the value with the nearest ToneForm, and matches its errors map). */
  name?: string;
  /** `nativeID` on the textarea (defaults to the nearest ToneField control id). */
  id?: string;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  testID?: string;
  style?: Live<InputStyle | undefined>;
  wrapperStyle?: Live<ViewStyle | undefined>;
  class?: string;
}

/** Minimum heights (points) for sm / md / lg textareas (Tone's 68 / 84 / 108). */
export const TONE_TEXTAREA_MIN_HEIGHTS: Record<ToneTextareaSize, number> = {
  sm: 68,
  md: 84,
  lg: 108,
};

/**
 * ToneTextarea: label + recessed multi-line input well + error/counter row,
 * built on `nsh/base`'s `Input` with `multiline`.
 */
export function ToneTextarea(props: ToneTextareaProps) {
  const uncontrolled = signal(props.defaultValue ?? "");
  const composing = signal(false);
  const contentHeight = signal(0);
  const field = ToneFieldContext();
  const fieldset = ToneFieldsetContext();
  const form = ToneFormContext();
  const resolvedName = props.name ?? field?.name;
  const size = (): ToneTextareaSize => props.size ?? "md";
  const surface = () => props.surface ?? "default";
  const current = () => (props.value !== undefined ? props.value : uncontrolled());
  useToneFormValue(resolvedName, () => current());
  const disabled = () => !!props.disabled || !!field?.disabled() || !!fieldset?.disabled();
  const required = () => (props.required !== undefined ? props.required : !!field?.required());
  const formError = () => (resolvedName ? form?.errorFor(resolvedName) ?? null : null);
  const inheritedError = () => (field ? null : formError());
  const errorMessage = (): string | undefined => {
    if (typeof props.error === "string" && props.error.length > 0) return props.error;
    if (props.error === false) return undefined;
    return inheritedError() ?? undefined;
  };
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    if (errorMessage() !== undefined) return true;
    if (field?.invalid()) return true;
    return false;
  };
  const length = () => current().length;
  const minHeight = () => props.minHeight ?? TONE_TEXTAREA_MIN_HEIGHTS[size()];
  const maxHeight = () => props.maxHeight;
  const heightNow = () => {
    const raw = contentHeight();
    if (!props.autoResize || raw <= 0) return undefined;
    const min = minHeight();
    const max = maxHeight() ?? Number.MAX_SAFE_INTEGER;
    return Math.max(min, Math.min(max, Math.ceil(raw)));
  };
  const atLimit = () => !!props.maxLength && length() >= props.maxLength;
  const nearLimit = () => !!props.maxLength && !atLimit() && length() >= Math.floor(props.maxLength * 0.9);

  const look = inputLook({
    size,
    surface,
    invalid,
    disabled,
    multiline: true,
    minHeight,
    verticalPad: () => (size() === "sm" ? 6 : size() === "lg" ? 10 : 8),
    startPad: () => (size() === "sm" ? 10 : size() === "lg" ? 14 : 12),
    endPad: () => (size() === "sm" ? 10 : size() === "lg" ? 14 : 12),
  });

  const handleChange = (e: { value: string }) => {
    if (props.value === undefined) uncontrolled.set(e.value);
    props.onChange?.(e);
  };
  const handleComposition = (e: { composing: boolean; text: string }) => {
    composing.set(e.composing);
    props.onCompositionChange?.(e);
  };
  const handleSubmit = (e: { text: string }) => {
    if (composing()) return;
    props.onSubmit?.(e);
  };
  const handleContentSize = (e: { size: { width: number; height: number } }) => {
    if (props.autoResize !== false) contentHeight.set(e.size.height);
    props.onContentSizeChange?.(e);
  };
  const styleNow = (): InputStyle => {
    const out: InputStyle = { ...look.style, ...(read(props.style) ?? {}) };
    if (props.autoResize !== false) {
      const h = heightNow();
      if (h !== undefined) {
        out.height = h;
        out.minHeight = h;
      }
    }
    if (maxHeight() !== undefined) out.maxHeight = maxHeight();
    return out;
  };
  const countColor = () =>
    atLimit()
      ? toneColor("tone-danger-ink")
      : nearLimit()
        ? toneColor("tone-warning-ink")
        : toneColor("tone-ink-muted");

  return (
    <View style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }}>
      {props.label !== undefined ? (
        <Text style={fieldLabelStyle()}>{required() ? `${props.label} *` : props.label}</Text>
      ) : null}
      <Input
        testID={props.testID}
        nativeID={props.id ?? field?.controlId}
        class={props.class}
        style={styleNow()}
        hoverStyle={look.hoverStyle}
        focusStyle={look.focusStyle}
        disabledStyle={look.disabledStyle}
        multiline
        value={current()}
        placeholder={props.placeholder}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCompositionChange={handleComposition}
        onContentSizeChange={handleContentSize}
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
        accessibilityDescription={errorMessage() ?? field?.errorMessage() ?? props.description ?? field?.description() ?? undefined}
        accessibilityState={{ invalid: invalid() }}
      />
      {props.showCount || (errorMessage() && !field?.errorMessage()) ? (
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
          {errorMessage() && !field?.errorMessage() ? (
            <View role="alert" style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}>
              <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
              <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
            </View>
          ) : !field && props.description ? (
            <Text style={{ ...fieldDescriptionStyle(), flex: 1 }}>{props.description}</Text>
          ) : (
            <View style={{ flex: 1 }} />
          )}
          {props.showCount ? (
            <Text
              testID={props.testID ? `${props.testID}-count` : undefined}
              style={{
                fontSize: 13,
                color: countColor(),
                fontWeight: atLimit() ? 500 : 400,
                fontVariant: ["tabular-nums"],
              }}
            >
              {`${length()}${props.maxLength ? ` / ${props.maxLength}` : ""}`}
            </Text>
          ) : null}
        </View>
      ) : !field && props.description ? (
        <Text style={fieldDescriptionStyle()}>{props.description}</Text>
      ) : null}
    </View>
  );
}

export default ToneTextarea;
