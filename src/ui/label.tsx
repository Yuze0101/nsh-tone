/**
 * ToneLabel — Tone UI's typographic label on `View` + `Text` (no base Label;
 * bucket B composite) styled by `looks/label.ts`.
 *
 * Three sizes (sm 12 / md 13 / lg 15pt), default ink or muted tone, disabled
 * (ink-disabled) and invalid (danger ink) states, a required star in
 * `tone-danger`, an optional note ("Optional", localizable) and custom
 * children. When a required star or optional note is shown, the row becomes
 * one accessible element named "Label required" / "Label Optional" (or the
 * explicit `accessibilityLabel`).
 */
import { Text, View, type JSX, type ViewStyle } from "nsh";
import {
  labelLook,
  read,
  type Live,
  type ToneLabelSize,
  type ToneLabelTone,
} from "../looks";

export type { ToneLabelSize, ToneLabelTone };

export interface ToneLabelProps {
  /** Label text; `children` takes precedence for custom content. */
  label?: string;
  /** Custom label content. */
  children?: JSX.Element;
  /** Show a danger-coloured `*` after the label and name it "required" for readers. */
  required?: Live<boolean | undefined>;
  /** Show a muted note after the label (ignored while `required`). */
  optional?: Live<boolean | undefined>;
  /** Text of the optional note (default "Optional"). */
  optionalLabel?: string;
  /** `sm` 12 / `md` 13 (default) / `lg` 15pt (600). */
  size?: Live<ToneLabelSize | undefined>;
  /** `default` ink or `muted`. */
  tone?: Live<ToneLabelTone | undefined>;
  /** Disabled ink (overrides tone/invalid; dims the marks). */
  disabled?: Live<boolean | undefined>;
  /** Invalid ink (danger) when not disabled. */
  invalid?: Live<boolean | undefined>;
  /** Reader name override (e.g. "Email (required)"). */
  accessibilityLabel?: string | null;
  testID?: string;
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
  /** Extra root classes. */
  class?: string;
}

export function ToneLabel(props: ToneLabelProps) {
  const look = labelLook({
    size: () => read(props.size) as ToneLabelSize | undefined,
    tone: () => read(props.tone) as ToneLabelTone | undefined,
    disabled: () => read(props.disabled),
    invalid: () => read(props.invalid),
  });
  const required = () => !!read(props.required);
  const optional = () => !!read(props.optional) && !required();
  const optionalLabel = () => props.optionalLabel ?? "Optional";
  const groupingLabel = () => {
    if (props.accessibilityLabel !== undefined) return props.accessibilityLabel ?? undefined;
    if (props.label !== undefined) {
      if (required()) return `${props.label} required`;
      if (optional()) return `${props.label} ${optionalLabel()}`;
    }
    return undefined;
  };
  const rootStyle = (): ViewStyle => ({
    ...look.rootStyle,
    ...(read(props.style) ?? {}),
  });

  return (
    <View
      testID={props.testID}
      class={props.class}
      style={rootStyle()}
      accessible={groupingLabel() !== undefined ? true : undefined}
      accessibilityLabel={groupingLabel()}
    >
      {props.children !== undefined ? (
        props.children
      ) : props.label !== undefined ? (
        <Text testID={props.testID ? `${props.testID}-text` : undefined} style={look.textStyle}>{props.label}</Text>
      ) : null}
      {required() ? (
        <Text testID={props.testID ? `${props.testID}-required` : undefined} style={look.requiredStyle}>*</Text>
      ) : null}
      {optional() ? (
        <Text testID={props.testID ? `${props.testID}-optional` : undefined} style={look.optionalStyle}>{optionalLabel()}</Text>
      ) : null}
    </View>
  );
}

export default ToneLabel;
