/**
 * ToneButton — Tone UI's button on `nsh/base` `Button`.
 *
 * Wraps the base button behavior (presses, disabled, selected, busy, button
 * role, keyboard activation, hit slop) and applies `buttonLook` from the
 * look layer: 6 variants × 8 sizes, tactile press (scale 0.98), focus ring,
 * optional leading/trailing icons and a loading state that shows a spinner
 * and refuses presses while keeping the label for screen readers.
 */
import { reduceMotion, Text, View, type JSX, type ViewStyle } from "nsh";
import { Button, type ButtonProps } from "nsh/base";
import {
  alphaOf,
  buttonGlyph,
  buttonLabel,
  buttonLook,
  read,
  type Live,
  type ToneButtonSize,
  type ToneButtonVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButtonGroupContext } from "./button-group";
import { ToneFieldsetContext, ToneFormContext } from "./form-context";

export interface ToneButtonProps {
  /** Visible label. Icons contrast with no label use `accessibilityLabel`. */
  label?: string;
  /** Custom content in place of the default label row. */
  children?: JSX.Element;
  /** `primary` (default): the one main action; `accent`: the Tone accent fill;
   * `secondary`: raised neutral; `ghost`: quiet; `destructive`: danger;
   * `link`: text-only accent action. */
  variant?: Live<ToneButtonVariant | undefined>;
  /** `md` default; `xs` / `sm` / `md` / `lg`, plus `icon*` square sizes. */
  size?: Live<ToneButtonSize | undefined>;
  /** Leading icon from the bundled Lucide subset. */
  icon?: ToneIconName;
  /** Trailing icon from the bundled Lucide subset. */
  trailingIcon?: ToneIconName;
  /** Work is under way: shows a spinner and refuses presses; the label stays. */
  loading?: Live<boolean | undefined>;
  /** Alias of `loading` (NSH's `busy` vocabulary). */
  busy?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Toggled/current state (screen readers hear a selected button; look uses the selected fill). */
  selected?: Live<boolean | undefined>;
  /** `"button"` (default) or `"submit"`: inside a ToneForm, `"submit"` presses submit the nearest form. `"reset"` is accepted for parity. */
  type?: Live<"button" | "submit" | "reset" | undefined>;
  /** Stretch to the width of the row. */
  fullWidth?: boolean;
  /** What screen readers say when `label` is absent or shorter (defaults to `label`). */
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  /** More style (margin, flex, width), over the look's. */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes appended after the look's. */
  class?: string;
  testID?: string;
  onPress?: () => void;
  onPressDown?: () => void;
  onPressUp?: () => void;
}

function ButtonSpinner(props: { size: number; tint: string }) {
  const size = Math.max(10, props.size);
  const rotate = reduceMotion() ? "" : "animate-spin";
  return (
    <View
      class={rotate}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: Math.max(1.5, size / 11),
        borderColor: alphaOf(props.tint, 0.28),
        borderTopColor: props.tint,
      }}
    />
  );
}

/**
 * ToneButton: a button with Tone's G² geometry, matte fills, 90ms tactile
 * press and double-ring focus halo, implemented over `nsh/base`'s `Button`.
 */
export function ToneButton(props: ToneButtonProps) {
  const group = ToneButtonGroupContext();
  const form = ToneFormContext();
  const fieldset = ToneFieldsetContext();
  const variant = () => read(props.variant, "primary") as ToneButtonVariant;
  const size = () => (read(props.size) ?? group.size() ?? "md") as ToneButtonSize;
  const loading = () => !!read(props.loading, false) || !!read(props.busy, false);
  const disabled = () => !!read(props.disabled, false) || group.disabled() || !!fieldset?.disabled();
  const buttonType = () => read(props.type, "button") ?? "button";
  const handlePress = () => {
    props.onPress?.();
    if (buttonType() === "submit") form?.submit();
  };
  const selected = () => !!read(props.selected, false);
  const attached = () => group.attached();
  group.register({
    active: () => selected() || variant() === "primary" || variant() === "accent",
  });

  const look = buttonLook(variant, {
    size,
    selected,
    disabled: () => disabled() || loading(),
    busy: loading,
    attached,
    style: props.style,
  });
  const glyphOpts = { size, selected, disabled: () => disabled() || loading(), busy: loading, attached };
  const glyph = buttonGlyph(variant, glyphOpts);
  const labelStyle = buttonLabel(variant, glyphOpts);
  // A loading button refuses presses like a disabled one but keeps its
  // enabled look (no 45% dim); a genuinely disabled one stays dimmed.
  const mergedDisabledStyle = (): ViewStyle | undefined =>
    loading() && !disabled() ? { opacity: 1 } : look.disabledStyle;
  const lookDisabled = () => disabled() || loading();

  return (
    <Button
      testID={props.testID}
      disabled={lookDisabled()}
      selected={selected()}
      busy={loading()}
      accessibilityLabel={props.accessibilityLabel ?? props.label ?? null}
      accessibilityHint={props.accessibilityHint ?? null}
      onPress={buttonType() === "submit" ? handlePress : props.onPress}
      onPressDown={props.onPressDown}
      onPressUp={props.onPressUp}
      class={[props.class, look.class].filter(Boolean).join(" ")}
      style={fullWidthStyle(props.fullWidth, look.style)}
      hoverStyle={look.hoverStyle}
      activeStyle={look.activeStyle}
      selectedStyle={look.selectedStyle}
      focusStyle={look.focusStyle}
      focusVisibleStyle={look.focusVisibleStyle}
      disabledStyle={mergedDisabledStyle()}
      hitSlop={look.hitSlop}
    >
      {props.children ?? (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: look.contentGap }}>
          {loading() ? (
            <ButtonSpinner size={glyph.size} tint={glyph.tint} />
          ) : props.icon ? (
            <ToneIcon name={props.icon} size={glyph.size} tint={glyph.tint} />
          ) : null}
          {props.label !== undefined ? <Text style={labelStyle}>{props.label}</Text> : null}
          {props.trailingIcon && !loading() ? (
            <ToneIcon name={props.trailingIcon} size={glyph.size} tint={glyph.tint} />
          ) : null}
        </View>
      )}
    </Button>
  );
}

function fullWidthStyle(fullWidth: boolean | undefined, style: ViewStyle): ViewStyle {
  return fullWidth ? { alignSelf: "stretch", ...style } : style;
}

export type { ToneButtonSize, ToneButtonVariant };
export default ToneButton;
