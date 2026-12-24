/**
 * ToneCheckbox — Tone UI's checkbox on `nsh/base` `Checkbox`.
 *
 * Supports `checked` (boolean | "indeterminate") or uncontrolled
 * `defaultChecked`, `onChange`/`onCheckedChange`, a label and description
 * beside the box (whole row pressable, column layout on narrow rows),
 * sm/md/lg sizes (14/16/20pt), invalid state (danger fill/edge), disabled,
 * keyboard activation from the base, and a check glyph / dash mark drawn
 * from the bundled icons.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Checkbox, type CheckboxProps } from "nsh/base";
import {
  checkboxLook,
  checkboxMarkStyle,
  choiceDescriptionStyle,
  choiceLabelStyle,
  read,
  toneColor,
  useLookAxis,
  type Live,
} from "../looks";
import { ToneIcon } from "../icons";

export type ToneCheckboxSize = "sm" | "md" | "lg";
export type ToneCheckedState = boolean | "indeterminate";

export interface ToneCheckboxProps {
  /** Controlled value: `true`, `false` or `"indeterminate"` (mixed). */
  checked?: ToneCheckedState;
  /** Uncontrolled initial value (used when `checked` is not given). */
  defaultChecked?: ToneCheckedState;
  /** Fired with the next boolean the base checkbox asks for. */
  onChange?: (e: { checked: boolean }) => void;
  /** Convenience form of `onChange` giving the boolean directly. */
  onCheckedChange?: (checked: boolean) => void;
  /** Label beside the box. */
  label?: string;
  /** Secondary description under the label. */
  description?: string;
  /** Custom label content (replaces `label`/`description`). */
  children?: JSX.Element;
  size?: ToneCheckboxSize;
  disabled?: boolean;
  /** Invalid: danger edge/fill and screen-reader invalid state. */
  invalid?: boolean;
  /** Appends `*` to the label. */
  required?: boolean;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  /** Whether the checkbox is a Tab stop (default true; tables pass `false` so their rows/keys own focus). */
  focusable?: boolean;
  testID?: string;
  style?: Live<ViewStyle | undefined>;
  class?: string;
  hitSlop?: CheckboxProps["hitSlop"];
}

function markSize(size: ToneCheckboxSize): number {
  return size === "sm" ? 9 : size === "lg" ? 14 : 11;
}

/**
 * ToneCheckbox: a Tone checkbox (accent fill, matte bevel, check/dash mark)
 * with an optional label + description, over `nsh/base`'s `Checkbox`.
 */
export function ToneCheckbox(props: ToneCheckboxProps) {
  const internalChecked = signal(props.defaultChecked === true);
  const internalIndeterminate = signal(props.defaultChecked === "indeterminate");
  const axis = useLookAxis();
  const size = () => props.size ?? "md";
  const disabled = () => !!props.disabled;
  const invalid = () => !!props.invalid;
  const controlled = () => props.checked !== undefined;
  const isChecked = () => (controlled() ? props.checked === true : internalChecked());
  const isIndeterminate = () => (controlled() ? props.checked === "indeterminate" : internalIndeterminate());
  const on = () => isChecked() || isIndeterminate();
  const hasLabel = () => props.children !== undefined || props.label !== undefined || props.description !== undefined;

  const look = checkboxLook({
    checked: isChecked,
    indeterminate: isIndeterminate,
    disabled,
    invalid,
    size: () => size(),
  });

  const handleChange = (e: { checked: boolean }) => {
    if (!controlled()) {
      internalIndeterminate.set(false);
      internalChecked.set(e.checked);
    }
    props.onChange?.(e);
    props.onCheckedChange?.(e.checked);
  };

  const markColor = () => toneColor(invalid() ? "tone-ink-on-danger" : "tone-ink-on-accent");
  const labelText = () => {
    const base = props.label ?? "";
    return props.required ? `${base} *` : base;
  };
  const resolvedHitSlop = (): CheckboxProps["hitSlop"] | undefined => {
    if (props.hitSlop !== undefined) return props.hitSlop;
    if (hasLabel() || axis.pointer) return undefined;
    // A standalone box reaches the 44pt touch target.
    return { top: 14, bottom: 14, left: 14, right: 14 };
  };

  return (
    <Checkbox
      testID={props.testID}
      checked={isChecked()}
      indeterminate={isIndeterminate()}
      disabled={disabled()}
      invalid={invalid()}
      onChange={handleChange}
      accessibilityLabel={props.accessibilityLabel ?? (props.label ?? undefined)}
      accessibilityHint={props.accessibilityHint ?? undefined}
      accessibilityDescription={props.description ?? undefined}
      hitSlop={resolvedHitSlop()}
      focusable={props.focusable}
      class={[props.class, look.class].filter(Boolean).join(" ")}
      style={{
        flexDirection: "row",
        alignItems: props.description ? "flex-start" : "center",
        gap: 10,
        minHeight: axis.pointer ? undefined : 44,
        paddingVertical: 2,
        ...read(props.style),
      }}
      focusVisibleStyle={look.focusVisibleStyle}
      activeStyle={look.activeStyle}
      disabledStyle={look.disabledStyle}
      indicatorStyle={look.indicatorStyle}
      indicator={
        on() ? (
          isIndeterminate() ? (
            <View style={checkboxMarkStyle({ indeterminate: true, invalid, size: () => size() })} />
          ) : (
            <ToneIcon name="check" size={markSize(size())} tint={markColor()} strokeWidth={2.4} />
          )
        ) : undefined
      }
    >
      {props.children ?? (
        hasLabel() ? (
          <View style={{ flexDirection: "column", gap: 2, flexShrink: 1 }}>
            {props.label !== undefined ? (
              <Text style={choiceLabelStyle({ disabled })}>{labelText()}</Text>
            ) : null}
            {props.description !== undefined ? (
              <Text style={choiceDescriptionStyle()}>{props.description}</Text>
            ) : null}
          </View>
        ) : (
          <View />
        )
      )}
    </Checkbox>
  );
}

export default ToneCheckbox;
