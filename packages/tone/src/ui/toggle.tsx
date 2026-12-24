/**
 * ToneToggle — Tone UI's on/off button on `nsh/base` `Toggle` + `looks/toggle.ts`.
 *
 * The base owns presses, keyboard activation, the button role and the
 * pressed state readers hear; this wrapper adds Tone's variants (`ghost`
 * default, `outline`), sizes (sm / md / lg), label + icon content, controlled
 * (`pressed` + `onChange`/`onPressedChange`) and uncontrolled
 * (`defaultPressed`) values, disabled and hit slop.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Toggle } from "nsh/base";
import {
  read,
  toggleGlyph,
  toggleLabel,
  toggleLook,
  type Live,
  type ToneToggleSize,
  type ToneToggleVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export type { ToneToggleSize, ToneToggleVariant };

export interface ToneToggleProps {
  /** Visible label; omit with `icon` for an icon-only toggle (set `accessibilityLabel`). */
  label?: string;
  /** Leading icon from the bundled Lucide subset. */
  icon?: ToneIconName;
  /** Custom content replacing the default icon + label row (not auto-styled). */
  children?: JSX.Element;
  /** Controlled pressed value; omit for uncontrolled use with `defaultPressed`. */
  pressed?: Live<boolean | undefined>;
  /** Initial pressed value when uncontrolled (default false). */
  defaultPressed?: boolean;
  /** Called with the next pressed value on press (Space / Return / click / tap). */
  onChange?: (pressed: boolean) => void;
  /** Alias of `onChange`, both are called. */
  onPressedChange?: (pressed: boolean) => void;
  /** `ghost` (default): bare while off, selected fill while on. `outline`: raised paper while off. */
  variant?: Live<ToneToggleVariant | undefined>;
  /** `sm` / `md` (default) / `lg` — 28/32/38pt with a pointer, 32/36/42pt on touch. */
  size?: Live<ToneToggleSize | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Screen-reader name; defaults to `label` (required for icon-only toggles). */
  accessibilityLabel?: string | null;
  /** Extra style (margin, flex, width). */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes appended after the look's. */
  class?: string;
  testID?: string;
}

export function ToneToggle(props: ToneToggleProps) {
  const internal = signal(props.defaultPressed === true);
  const controlled = () => props.pressed !== undefined;
  const pressed = (): boolean => (controlled() ? !!read(props.pressed) : internal());
  const disabled = () => !!read(props.disabled);
  const size = () => read(props.size) as ToneToggleSize | undefined;
  const variant = () => read(props.variant) as ToneToggleVariant | undefined;
  const hasText = () => props.children === undefined && props.label !== undefined;

  const lookOptions = {
    size,
    variant,
    pressed,
    text: hasText,
    disabled,
    style: props.style,
  };
  const look = toggleLook(lookOptions);
  const labelStyle = toggleLabel(pressed, { size });
  const glyph = toggleGlyph(pressed, { size });

  const onChange = (event: { pressed: boolean }) => {
    const next = event.pressed;
    if (!controlled()) internal.set(next);
    props.onChange?.(next);
    props.onPressedChange?.(next);
  };

  return (
    <Toggle
      testID={props.testID}
      pressed={pressed()}
      disabled={disabled()}
      accessibilityLabel={props.accessibilityLabel ?? props.label ?? null}
      onChange={onChange}
      class={[props.class, look.class].filter(Boolean).join(" ")}
      style={look.style}
      pressedStyle={look.pressedStyle}
      hoverStyle={look.hoverStyle}
      activeStyle={look.activeStyle}
      focusVisibleStyle={look.focusVisibleStyle}
      disabledStyle={look.disabledStyle}
      hitSlop={look.hitSlop}
    >
      {props.children ?? (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
          {props.icon ? <ToneIcon name={props.icon} size={glyph.size} tint={glyph.tint} /> : null}
          {props.label !== undefined ? <Text style={labelStyle}>{props.label}</Text> : null}
        </View>
      )}
    </Toggle>
  );
}

export default ToneToggle;
