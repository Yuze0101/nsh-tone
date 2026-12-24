/**
 * ToneInputGroup — Tone UI's composite field wrapper on NSH `View` +
 * `ToneInput` context (`looks/input-group.ts`).
 *
 * `ToneInputGroup` draws the recessed Tone well (`radii.md` 10, 1pt control
 * edge, `tone-bg-input`, trough, accent focus-within halo, danger ring when
 * invalid) sized sm 32 / md 36 / lg 42 and provides size, invalid, disabled
 * and name to descendants. `ToneInputGroupAddon` is a `tone-bg-subtle` flush
 * strip with a 1pt divider and inner radius 9 on its outer edge;
 * `ToneInputGroupText` is a muted 500-weight label sized by the group;
 * `ToneInputGroupButton` is a flush side button with hover/active fills,
 * focus halo and 45% disabled dim. `ToneInput` detects the context and drops
 * its own well, label, description and error to fill the frame borderless.
 * NSH has no sibling CSS selectors, so buttons take an explicit `align`
 * (`inline-end` default, `inline-start` for a leading button).
 */
import { Button } from "nsh/base";
import { context, Text, View, type JSX, type ViewStyle } from "nsh";
import {
  inputGroupAddonLook,
  inputGroupButtonLook,
  inputGroupLook,
  inputGroupTextLook,
  read,
  type Live,
  type ToneInputGroupAlign,
  type ToneInputGroupSize,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export type { ToneInputGroupAlign, ToneInputGroupSize };

export interface ToneInputGroupContextValue {
  size: () => ToneInputGroupSize;
  invalid: () => boolean;
  disabled: () => boolean;
  name: string | undefined;
}

/** Group context: read by Addon/Text/Button for size and by ToneInput to become borderless. */
export const ToneInputGroupContext = context<ToneInputGroupContextValue | null>(null);

export interface ToneInputGroupProps {
  /** Group size: `sm` 32pt, `md` (default) 36pt, `lg` 42pt; inherited by addons, labels and inputs. */
  size?: Live<ToneInputGroupSize | undefined>;
  /** Danger edge + focus ring (inherited by ToneInput inside the group). */
  invalid?: Live<boolean | undefined>;
  /** Dims the frame to 50% and disables contained inputs/buttons. */
  disabled?: Live<boolean | undefined>;
  /** Form field name exposed through the group context (parity with Tone's field context). */
  name?: string;
  children?: JSX.Element | JSX.Element[];
  /** Reader name for the group. */
  accessibilityLabel?: string | null;
  "aria-label"?: string | null;
  /** Extra root styles (width, margin, flex) merged last over the frame. */
  style?: Live<ViewStyle | undefined>;
  /** Extra root classes (`class` / `className`). */
  class?: string;
  className?: string;
  testID?: string;
}

/** Composite input frame: addons, labels, inputs and side buttons in one recessed Tone well. */
export function ToneInputGroup(props: ToneInputGroupProps) {
  const size = (): ToneInputGroupSize => read(props.size) ?? "md";
  const invalid = () => !!read(props.invalid);
  const disabled = () => !!read(props.disabled);
  const look = inputGroupLook({ size, invalid, disabled, style: () => read(props.style) });
  const value: ToneInputGroupContextValue = { size, invalid, disabled, name: props.name };
  const label = () => props.accessibilityLabel ?? props["aria-label"] ?? undefined;
  return (
    <ToneInputGroupContext.Provider value={value}>
      <View
        testID={props.testID}
        class={props.className ?? props.class}
        role="group"
        accessibilityLabel={label()}
        accessibilityState={{ invalid: invalid(), disabled: disabled() }}
        style={look.style}
        hoverStyle={look.hoverStyle}
        focusWithinStyle={look.focusWithinStyle}
        focusVisibleStyle={look.focusVisibleStyle}
      >
        {props.children}
      </View>
    </ToneInputGroupContext.Provider>
  );
}

export interface ToneInputGroupAddonProps {
  /** `inline-start` (default; leading strip, divider on its end) or `inline-end` (trailing strip, divider on its start). */
  align?: Live<ToneInputGroupAlign | undefined>;
  children?: JSX.Element | JSX.Element[];
  accessibilityLabel?: string | null;
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  testID?: string;
}

/** Flush `tone-bg-subtle` addon strip with a 1pt divider and inner radius 9 on its outer edge. */
export function ToneInputGroupAddon(props: ToneInputGroupAddonProps) {
  const group = ToneInputGroupContext();
  const look = inputGroupAddonLook({
    size: () => group?.size() ?? "md",
    align: () => read(props.align),
    style: () => read(props.style),
  });
  return (
    <View
      testID={props.testID}
      class={props.className ?? props.class}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      style={look.style}
    >
      {props.children}
    </View>
  );
}

export interface ToneInputGroupTextProps {
  /** Text or inline content (e.g. `https://`, `.tonenote.app`, `USD`). */
  children?: JSX.Element | string | number;
  accessibilityLabel?: string | null;
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  testID?: string;
}

/** Muted 500-weight readout sized by the group (12 / 13 / 14pt for sm / md / lg). */
export function ToneInputGroupText(props: ToneInputGroupTextProps) {
  const group = ToneInputGroupContext();
  const look = inputGroupTextLook({
    size: () => group?.size() ?? "md",
    style: () => read(props.style) as never,
  });
  const content = props.children;
  if (typeof content === "string" || typeof content === "number") {
    return (
      <Text
        testID={props.testID}
        class={props.className ?? props.class}
        accessibilityLabel={props.accessibilityLabel ?? undefined}
        style={look.textStyle}
      >
        {content}
      </Text>
    );
  }
  return (
    <View
      testID={props.testID}
      class={props.className ?? props.class}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      style={look.rowStyle}
    >
      {content}
    </View>
  );
}

export interface ToneInputGroupButtonProps {
  /** Visible label; omit with `icon`/`children` for an icon-only button (set `accessibilityLabel`). */
  label?: string;
  /** Leading Lucide icon from the bundled subset. */
  icon?: ToneIconName;
  /** Custom content replacing the default icon + label row. */
  children?: JSX.Element;
  /** Side of the group the button sits on: `inline-end` (default; divider on its start) or `inline-start` (divider on its end). */
  align?: Live<ToneInputGroupAlign | undefined>;
  disabled?: Live<boolean | undefined>;
  onPress?: () => void;
  /** Reader name; defaults to `label`. */
  accessibilityLabel?: string | null;
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  testID?: string;
}

/** Flush side button (subtle fill, 1pt divider, end radius 9, hover/active fills, focus halo, 45% disabled dim). */
export function ToneInputGroupButton(props: ToneInputGroupButtonProps) {
  const group = ToneInputGroupContext();
  const disabled = () => !!read(props.disabled) || !!group?.disabled();
  const look = inputGroupButtonLook({
    size: () => group?.size() ?? "md",
    align: () => read(props.align),
    disabled,
    style: () => read(props.style),
  });
  const hasText = props.children === undefined && props.label !== undefined;
  return (
    <Button
      testID={props.testID}
      class={[props.className ?? props.class, "font-medium"].filter(Boolean).join(" ")}
      disabled={disabled()}
      onPress={props.onPress}
      accessibilityLabel={props.accessibilityLabel ?? props.label ?? null}
      style={look.style}
      hoverStyle={look.hoverStyle}
      activeStyle={look.activeStyle}
      focusVisibleStyle={look.focusVisibleStyle}
      disabledStyle={group?.disabled() ? { opacity: 1 } : look.disabledStyle}
    >
      {props.children ?? (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
          {props.icon ? <ToneIcon name={props.icon} size={look.iconSize} tint={look.iconTint} /> : null}
          {hasText ? <Text style={look.labelStyle}>{props.label!}</Text> : null}
        </View>
      )}
    </Button>
  );
}

export type InputGroupProps = ToneInputGroupProps;
export type InputGroupAddonProps = ToneInputGroupAddonProps;
export type InputGroupTextProps = ToneInputGroupTextProps;
export type InputGroupButtonProps = ToneInputGroupButtonProps;
export const InputGroup = ToneInputGroup;
export const InputGroupAddon = ToneInputGroupAddon;
export const InputGroupText = ToneInputGroupText;
export const InputGroupButton = ToneInputGroupButton;
export default ToneInputGroup;
