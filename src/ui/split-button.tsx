/**
 * ToneSplitButton — Tone UI's split button on `nsh/base` `Menu` (through
 * `ToneDropdownMenu`) and two joined `ToneButton`s with the look in
 * `looks/split-button.ts`.
 *
 * The left half fires the primary action (`onPress`); the right chevron
 * opens the menu of `ToneMenuItem`s with the base menu's keyboard, typeahead,
 * placement and popup/sheet presentation (default aligned to the end). The
 * trigger mirrors the active button variant and size and turns its chevron
 * while open. `disabled` locks both halves; `menuDisabled` locks only the
 * trigger; `loading` shows the main spinner while leaving the menu usable.
 */
import { signal, View, type JSX, type ViewStyle } from "nsh";
import type { OpenChangeReason } from "nsh/base";
import {
  buttonGlyph,
  read,
  splitButtonIconSize,
  splitButtonLook,
  type Live,
  type ToneButtonSize,
  type ToneButtonVariant,
  type ToneSplitButtonSize,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";
import { ToneDropdownMenu, type ToneMenuItem } from "./dropdown-menu";

export type { ToneMenuItem, ToneSplitButtonSize };

/** Split-button variants: every ToneButton variant except the text-only `link`. */
export type ToneSplitButtonVariant = Exclude<ToneButtonVariant, "link">;

export interface ToneSplitButtonProps {
  /** Visible main-action label. */
  label: string;
  /** Leading icon on the main half. */
  icon?: ToneIconName;
  /** Menu rows: actions, checkable items, separators and group labels, in order. */
  items: ReadonlyArray<ToneMenuItem>;
  /** Main half pressed: run the primary action. */
  onPress?: () => void;
  /** A menu row was chosen (after its own `onSelect`). */
  onSelect?: (item: ToneMenuItem) => void;
  /** `primary` (default), `accent`, `secondary`, `ghost` or `destructive`. */
  variant?: Live<ToneSplitButtonVariant | undefined>;
  /** `xs` / `sm` / `md` (default) / `lg`; both halves share the height. */
  size?: Live<ToneSplitButtonSize | undefined>;
  /** Locks both halves (45% opacity, refuses presses). */
  disabled?: Live<boolean | undefined>;
  /** Locks only the chevron trigger, keeping the main action usable. */
  menuDisabled?: Live<boolean | undefined>;
  /** Main half busy: shows a spinner and refuses its press; the menu stays usable. */
  loading?: Live<boolean | undefined>;
  /** Stretch the main half; the trigger stays square at the right end. */
  fullWidth?: boolean;
  /** Controlled menu visibility. */
  open?: boolean;
  /** Open at first while `open` is not set. */
  defaultOpen?: boolean;
  /** `"auto"` popup on desktops and sheet on phones, `"popover"` or `"sheet"` forced. */
  presentation?: "auto" | "popover" | "sheet";
  /** Side the popup goes on (default `"bottom"`). */
  placement?: "top" | "bottom" | "left" | "right";
  /** Alignment along that side (default `"end"`, flush with the trigger). */
  align?: "start" | "center" | "end";
  /** Gap between trigger and popup (default `4`). */
  offset?: number;
  /** Distance from safe-area edges (default `8`). */
  margin?: number;
  /** A press outside closes the menu (default true). */
  closeOnPressOutside?: boolean;
  /** Opened or closed (trigger, item, outside press, Escape); follow with `open` when controlled. */
  onOpenChange?: (e: { open: boolean; reason: OpenChangeReason }) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onCancel?: () => void;
  onPosition?: (e: { placement: "top" | "bottom" | "left" | "right"; bounds: unknown; available: unknown }) => void;
  /** What screen readers say for the main action (default `label`). */
  accessibilityLabel?: string | null;
  /** Reader name for the chevron trigger (default `<main label> options`). */
  menuAccessibilityLabel?: string | null;
  /** Root id; main `${testID}-action`, trigger `${testID}-trigger`, rows `${testID}-menu-${id}`. */
  testID?: string;
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
  /** Extra popup style over `menuPopupLook`. */
  menuStyle?: Live<ViewStyle | undefined>;
  /** Extra classes on the root. */
  class?: string;
}

export function ToneSplitButton(props: ToneSplitButtonProps) {
  const menuOpen = signal(!!props.defaultOpen);
  const isOpen = () => (props.open !== undefined ? props.open : menuOpen());
  const variant = () => (read(props.variant) ?? "primary") as ToneSplitButtonVariant;
  const size = () => (read(props.size) ?? "md") as ToneSplitButtonSize;
  const iconSize = () => splitButtonIconSize(size());
  const disabled = () => !!read(props.disabled);
  const menuDisabled = () => disabled() || !!read(props.menuDisabled);
  const look = splitButtonLook({ open: isOpen, fullWidth: props.fullWidth, style: props.style });
  const glyph = buttonGlyph(variant, { size: iconSize(), disabled: menuDisabled });
  const mainLabel = () => props.accessibilityLabel ?? props.label;
  const triggerLabel = () => props.menuAccessibilityLabel ?? `${mainLabel()} options`;
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const trigger: JSX.Element = (
    <ToneButton
      testID={id("trigger")}
      variant={variant()}
      size={iconSize()}
      disabled={menuDisabled()}
      accessibilityLabel={triggerLabel()}
      style={look.triggerStyle}
    >
      <ToneIcon testID={id("chevron")} name="chevron-down" size={glyph.size} tint={glyph.tint} style={look.chevronStyle} />
    </ToneButton>
  );

  return (
    <View testID={props.testID} class={props.class} style={look.style}>
      <ToneButton
        testID={id("action")}
        variant={variant()}
        size={size()}
        icon={props.icon}
        label={props.label}
        loading={props.loading}
        disabled={disabled()}
        accessibilityLabel={props.accessibilityLabel ?? props.label}
        style={look.actionStyle}
        onPress={props.onPress}
      />
      <ToneDropdownMenu
        testID={id("menu")}
        trigger={trigger}
        items={props.items}
        open={props.open}
        defaultOpen={props.defaultOpen}
        presentation={props.presentation}
        placement={props.placement ?? "bottom"}
        align={props.align ?? "end"}
        offset={props.offset ?? 4}
        margin={props.margin ?? 8}
        closeOnPressOutside={props.closeOnPressOutside}
        onOpenChange={(e) => {
          if (props.open === undefined) menuOpen.set(e.open);
          props.onOpenChange?.(e);
        }}
        onOpen={props.onOpen}
        onClose={props.onClose}
        onCancel={props.onCancel}
        onPosition={props.onPosition}
        onSelect={props.onSelect}
        style={props.menuStyle}
      />
    </View>
  );
}

export default ToneSplitButton;
