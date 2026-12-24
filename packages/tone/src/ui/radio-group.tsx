/**
 * ToneRadio / ToneRadioGroup — Tone UI's radio controls on `nsh/base`
 * `Radio` and `RadioGroup`.
 *
 * `ToneRadio` draws the Tone radio ring (`radioLook`) and growing dot
 * (`radioDotStyle`) around a label/description row, with sm/md/lg rings
 * (14/16/20pt), invalid/disabled states and accessibility labels.
 * `ToneRadioGroup` lays out a set of options (value/defaultValue,
 * onValueChange/onChange), optional label/description/inline error and the
 * `list` (vertical/horizontal) or `cards` variants, over `RadioGroup`'s
 * keyboard/focus semantics.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Radio, RadioGroup, type RadioProps } from "nsh/base";
import {
  choiceDescriptionStyle,
  choiceLabelStyle,
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  radioDotStyle,
  radioLook,
  read,
  toneColor,
  useLookAxis,
  type ChoiceSize,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export type ToneRadioSize = ChoiceSize;

export interface ToneRadioProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (e: { checked: boolean }) => void;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  /** Secondary note at the trailing edge (a price, a mode). */
  meta?: string;
  icon?: ToneIconName;
  children?: JSX.Element;
  size?: ToneRadioSize;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  /** Render as a selectable card (border + padding, accent when chosen). */
  card?: boolean;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  testID?: string;
  style?: Live<ViewStyle | undefined>;
  class?: string;
  hitSlop?: RadioProps["hitSlop"];
}

/**
 * One Tone radio: ring + dot indicator followed by label/description (or a
 * custom child row). Controlled by `checked` or uncontrolled from
 * `defaultChecked`.
 */
export function ToneRadio(props: ToneRadioProps) {
  const internal = signal(props.defaultChecked === true);
  const axis = useLookAxis();
  const size = () => props.size ?? "md";
  const disabled = () => !!props.disabled;
  const invalid = () => !!props.invalid;
  const isChecked = () => (props.checked !== undefined ? props.checked : internal());
  const hasLabel = () => props.children !== undefined || props.label !== undefined || props.description !== undefined;

  const look = radioLook({ checked: isChecked, disabled, invalid, size: () => size() });
  const handleChange = (e: { checked: boolean }) => {
    if (props.checked === undefined) internal.set(e.checked);
    props.onChange?.(e);
    props.onCheckedChange?.(e.checked);
  };
  const labelText = () => (props.required && props.label !== undefined ? `${props.label} *` : props.label ?? "");
  const cardStyle = (): ViewStyle | undefined =>
    props.card
      ? {
          paddingVertical: 10,
          paddingHorizontal: 12,
          borderRadius: 10,
          borderWidth: 1,
          borderCurve: "continuous",
          borderColor: toneColor(isChecked() ? "tone-accent-solid" : "tone-border"),
          backgroundColor: toneColor(isChecked() ? "tone-accent-soft" : "tone-bg-surface"),
        }
      : undefined;

  return (
    <Radio
      testID={props.testID}
      checked={isChecked()}
      disabled={disabled()}
      invalid={invalid()}
      onChange={handleChange}
      accessibilityLabel={props.accessibilityLabel ?? (props.label ?? undefined)}
      accessibilityHint={props.accessibilityHint ?? undefined}
      accessibilityDescription={props.description ?? undefined}
      hitSlop={props.hitSlop ?? (!hasLabel() && !props.card ? { top: 14, bottom: 14, left: 14, right: 14 } : undefined)}
      class={[props.class, disabled() ? "" : "group"].filter(Boolean).join(" ")}
      style={{
        paddingVertical: 2,
        borderRadius: 8,
        ...cardStyle(),
        ...read(props.style),
      }}
      focusVisibleStyle={look.focusVisibleStyle}
      disabledStyle={look.disabledStyle}
    >
      <View style={{ flexDirection: "row", alignItems: props.description ? "flex-start" : "center", gap: 10, minHeight: axis.pointer ? 24 : 44 }}>
        <View testID={props.testID ? `${props.testID}-indicator` : undefined} style={look.indicatorStyle}>
          <View testID={props.testID ? `${props.testID}-dot` : undefined} style={radioDotStyle({ checked: isChecked, invalid, size: () => size() })} />
        </View>
        {props.children ?? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 1, flexGrow: 1 }}>
            {props.icon ? <ToneIcon name={props.icon} size={size() === "sm" ? 14 : 16} tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")} /> : null}
            <View style={{ flexDirection: "column", gap: 2, flexShrink: 1, flexGrow: 1 }}>
              {props.label !== undefined ? (
                <Text style={choiceLabelStyle({ disabled })}>{labelText()}</Text>
              ) : null}
              {props.description !== undefined ? (
                <Text style={choiceDescriptionStyle()}>{props.description}</Text>
              ) : null}
            </View>
            {props.meta !== undefined ? (
              <Text style={{ ...choiceDescriptionStyle(), color: toneColor("tone-ink-faint"), fontVariant: ["tabular-nums"] }}>{props.meta}</Text>
            ) : null}
          </View>
        )}
      </View>
    </Radio>
  );
}

export interface ToneRadioOption {
  value: string;
  label: string;
  description?: string;
  meta?: string;
  icon?: ToneIconName;
  disabled?: boolean;
  testID?: string;
}

export interface ToneRadioGroupProps {
  /** Controlled selected value. */
  value?: string;
  /** Uncontrolled initial value (used when `value` is absent). */
  defaultValue?: string;
  onChange?: (value: string) => void;
  onValueChange?: (value: string) => void;
  options: ReadonlyArray<ToneRadioOption>;
  label?: string;
  description?: string;
  error?: string | boolean | null;
  invalid?: boolean;
  required?: boolean;
  orientation?: "vertical" | "horizontal";
  /** `list`: plain rows; `cards`: bordered selectable tiles (accent when chosen). */
  variant?: "list" | "cards";
  size?: ToneRadioSize;
  disabled?: boolean;
  accessibilityLabel?: string | null;
  testID?: string;
  style?: Live<ViewStyle | undefined>;
  wrapperStyle?: Live<ViewStyle | undefined>;
  class?: string;
}

/**
 * A Tone radio group: label/description/error framing plus the option rows
 * (or cards) on `nsh/base`'s `RadioGroup`, with controlled or uncontrolled
 * selection and arrow-key movement from the base.
 */
export function ToneRadioGroup(props: ToneRadioGroupProps) {
  const internal = signal(props.defaultValue ?? "");
  const size = () => props.size ?? "md";
  const disabled = () => !!props.disabled;
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () => (typeof props.error === "string" && props.error.length > 0 ? props.error : undefined);
  const current = () => (props.value !== undefined ? props.value : internal());
  const select = (value: string) => {
    if (props.value === undefined) internal.set(value);
    props.onChange?.(value);
    props.onValueChange?.(value);
  };
  const horizontal = () => props.orientation === "horizontal";
  const cards = () => props.variant === "cards";

  return (
    <View style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }}>
      {props.label !== undefined ? (
        <Text style={fieldLabelStyle()}>{props.required ? `${props.label} *` : props.label}</Text>
      ) : null}
      <RadioGroup
        testID={props.testID}
        axis={horizontal() ? "horizontal" : "vertical"}
        invalid={invalid()}
        accessibilityLabel={props.accessibilityLabel ?? props.label ?? undefined}
      >
        <View
          class={props.class}
          style={{
            flexDirection: horizontal() ? "row" : "column",
            flexWrap: horizontal() || cards() ? "wrap" : "nowrap",
            gap: cards() ? 8 : horizontal() ? 18 : 8,
            alignItems: horizontal() ? "center" : "stretch",
            ...read(props.style),
          }}
        >
          {props.options.map((opt) => (
            <ToneRadio
              testID={opt.testID}
              label={opt.label}
              description={opt.description}
              meta={opt.meta}
              icon={opt.icon}
              size={size()}
              card={cards()}
              checked={current() === opt.value}
              disabled={disabled() || !!opt.disabled}
              invalid={invalid()}
              onChange={(e) => {
                if (e.checked) select(opt.value);
              }}
            />
          ))}
        </View>
      </RadioGroup>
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

export default ToneRadioGroup;
