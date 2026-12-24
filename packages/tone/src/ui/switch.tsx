/**
 * ToneSwitch — Tone UI's on/off switch on `nsh/base` `Switch`.
 *
 * Track and thumb from `switchLook` (sm 34×18, md 40×22, lg 48×26, 2pt inset,
 * spring-timed travel 16/18/22pt, unchecked `tone-switch-track`, checked accent
 * or primary tone), optional label/description that makes the whole row
 * pressable, invalid/disabled states, touch hit slop to 44pt and accessibility
 * semantics from the base switch.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Switch, type SwitchProps } from "nsh/base";
import {
  choiceDescriptionStyle,
  choiceLabelStyle,
  read,
  switchLook,
  useLookAxis,
  type Live,
} from "../looks";

export type ToneSwitchSize = "sm" | "md" | "lg";
export type ToneSwitchTone = "accent" | "primary";

export interface ToneSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (e: { checked: boolean }) => void;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  children?: JSX.Element;
  /** Track when on: `accent` (default) or `primary`. */
  tone?: ToneSwitchTone;
  size?: ToneSwitchSize;
  /** Where the label sits: `end` (default, after the track) or `start` (before it). */
  labelPosition?: "end" | "start";
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  testID?: string;
  style?: Live<ViewStyle | undefined>;
  class?: string;
  hitSlop?: SwitchProps["hitSlop"];
}

/**
 * ToneSwitch: an on/off switch with Tone's 40×22 (or sm/lg) track, matte knob
 * and spring travel, optionally labelled as a whole-row setting.
 */
export function ToneSwitch(props: ToneSwitchProps) {
  const internal = signal(props.defaultChecked === true);
  const axis = useLookAxis();
  const size = () => props.size ?? "md";
  const disabled = () => !!props.disabled;
  const isChecked = () => (props.checked !== undefined ? props.checked : internal());
  const hasLabel = () => props.children !== undefined || props.label !== undefined || props.description !== undefined;

  const look = switchLook(isChecked, {
    disabled,
    size: () => size(),
    tone: () => props.tone ?? "accent",
  });

  const handleChange = (e: { checked: boolean }) => {
    if (props.checked === undefined) internal.set(e.checked);
    props.onChange?.(e);
    props.onCheckedChange?.(e.checked);
  };
  const labelText = () => (props.required && props.label !== undefined ? `${props.label} *` : props.label ?? "");
  const resolvedHitSlop = (): SwitchProps["hitSlop"] | undefined => {
    if (hasLabel()) return undefined;
    return props.hitSlop ?? look.hitSlop;
  };
  const content = props.children ?? (
    hasLabel() ? (
      <View style={{ flexDirection: "column", gap: 2, flexShrink: 1 }}>
        {props.label !== undefined ? <Text style={choiceLabelStyle({ disabled })}>{labelText()}</Text> : null}
        {props.description !== undefined ? <Text style={choiceDescriptionStyle()}>{props.description}</Text> : null}
      </View>
    ) : undefined
  );

  return (
    <Switch
      testID={props.testID}
      checked={isChecked()}
      disabled={disabled()}
      invalid={!!props.invalid}
      onChange={handleChange}
      accessibilityLabel={props.accessibilityLabel ?? (props.label ?? undefined)}
      accessibilityHint={props.accessibilityHint ?? undefined}
      accessibilityDescription={props.description ?? undefined}
      hitSlop={resolvedHitSlop()}
      class={[props.class, look.class].filter(Boolean).join(" ")}
      style={{
        flexDirection: props.labelPosition === "start" ? "row-reverse" : "row",
        alignItems: props.description ? "flex-start" : "center",
        justifyContent: props.labelPosition === "start" ? "flex-end" : "flex-start",
        gap: 10,
        minHeight: hasLabel() && !axis.pointer ? 44 : undefined,
        ...read(props.style),
      }}
      focusVisibleStyle={look.focusVisibleStyle}
      disabledStyle={look.disabledStyle}
      trackStyle={look.trackStyle}
      thumbStyle={look.thumbStyle}
      children={content}
    />
  );
}

export default ToneSwitch;
