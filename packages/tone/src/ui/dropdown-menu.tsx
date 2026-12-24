/**
 * ToneDropdownMenu — Tone UI's dropdown menu on `nsh/base` `Menu`.
 *
 * A trigger opens a Tone menu: `menuPopupLook` paper (1px edge, 10pt
 * corners, matte popover shadow) or the base sheet on touch, with rows from
 * `menuItemLook` (highlight/accent states, destructive tint, disabled), an
 * optional leading icon, shortcut note, check/dot indicators for checkable
 * rows, separators and group labels. The base menu handles keyboard
 * navigation, typeahead, outside-press/Escape/back cancellation, submenu-
 * free items, placement and screen-reader roles.
 */
import { Text, View, type JSX, type ViewStyle } from "nsh";
import {
  Menu,
  MenuItem,
  MenuSeparator,
  type OpenChangeReason,
} from "nsh/base";
import {
  menuItemGlyph,
  menuItemLabel,
  menuItemLook,
  menuItemNote,
  menuLabelStyle,
  menuPopupLook,
  menuSeparator,
  read,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export type ToneMenuItemKind = "item" | "checkbox" | "radio" | "separator" | "label";

export interface ToneMenuItem {
  /** Stable id used for test ids and selection callbacks (required for item/checkbox/radio). */
  id?: string;
  /** Row kind (default `"item"`). `"separator"` and `"label"` draw no row. */
  type?: ToneMenuItemKind;
  /** Row text (for `"label"` rows this is the section title). */
  label?: string;
  /** Leading icon (item/checkbox/radio): a bundled icon name or custom JSX. */
  icon?: ToneIconName | JSX.Element;
  /** Trailing shortcut or note, e.g. `"⌘N"`. */
  shortcut?: string;
  disabled?: boolean;
  /** Destructive action: danger ink/glyph and row class hook. */
  destructive?: boolean;
  /** Checked state for checkbox/radio rows. */
  checked?: boolean;
  /** Keep the menu open after choosing (settings toggles). */
  keepOpen?: boolean;
  onSelect?: () => void;
}

export interface ToneDropdownMenuProps {
  /** The element that opens the menu (usually a `ToneButton`). */
  trigger: JSX.Element;
  /** Rows: actions, checkable items, separators and group labels, in order. */
  items: ReadonlyArray<ToneMenuItem>;
  /** Controlled visibility; without it the base menu owns state. */
  open?: boolean;
  /** Open at first while `open` is not set. */
  defaultOpen?: boolean;
  /** `"auto"` popup on desktops and sheet on phones, `"popover"` or `"sheet"` forced. */
  presentation?: "auto" | "popover" | "sheet";
  /** Side the popup goes on (default `"bottom"`). */
  placement?: "top" | "bottom" | "left" | "right";
  /** Alignment along that side (default `"start"`). */
  align?: "start" | "center" | "end";
  /** Gap between trigger and popup (default `4`). */
  offset?: number;
  /** Distance from the safe-area edges (default `8`). */
  margin?: number;
  /** A press outside closes it (default true). */
  closeOnPressOutside?: boolean;
  /** Opened or closed (trigger, item, outside press, Escape); follow with `open` when controlled. */
  onOpenChange?: (e: { open: boolean; reason: OpenChangeReason }) => void;
  /** It is shown. */
  onOpen?: () => void;
  /** It is gone. */
  onClose?: () => void;
  /** The user tried to close it without choosing (Escape, outside press, backdrop). */
  onCancel?: () => void;
  /** The popup was placed: side, frame and room. */
  onPosition?: (e: { placement: "top" | "bottom" | "left" | "right"; bounds: unknown; available: unknown }) => void;
  /** Any row was chosen (after its own `onSelect`). */
  onSelect?: (item: ToneMenuItem) => void;
  /** Root id; rows are `${testID}-${item.id}`. */
  testID?: string;
  /** Extra popup style over `menuPopupLook`. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  /** Extra backdrop style over `tone-scrim` (sheet presentation). */
  backdropStyle?: ViewStyle;
}

/** The check/dot mark of a checkable row; shows when the item is checked. */
function MenuMark(props: { kind: "check" | "dot" }) {
  return (
    <View class="items-center justify-center opacity-0 scale-75 transition duration-150 ease-out motion-reduce:transition-none group-checked:opacity-100 group-checked:scale-100" style={{ width: 14, height: 14 }}>
      {props.kind === "dot" ? (
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: toneColor("tone-control-accent") }} />
      ) : (
        <ToneIcon name="check" size={13} tint={toneColor("tone-ink")} />
      )}
    </View>
  );
}

/**
 * ToneDropdownMenu: a declarative menus of actions/checkable rows anchored
 * to its trigger, wrapping `nsh/base` `Menu`.
 */
export function ToneDropdownMenu(props: ToneDropdownMenuProps) {
  const renderItem = (item: ToneMenuItem, index: number) => {
    const kind = item.type ?? "item";
    if (kind === "separator") {
      return <MenuSeparator testID={props.testID ? `${props.testID}-separator-${index}` : undefined} style={menuSeparator()} />;
    }
    if (kind === "label") {
      return (
        <Text testID={props.testID && item.id ? `${props.testID}-${item.id}` : undefined} style={menuLabelStyle()}>
          {item.label}
        </Text>
      );
    }
    const checkable = kind === "checkbox" || kind === "radio";
    const rowLook = menuItemLook({
      destructive: () => !!item.destructive,
      disabled: () => !!item.disabled,
    });
    const choose = () => {
      item.onSelect?.();
      props.onSelect?.(item);
    };
    return (
      <MenuItem
        testID={props.testID && item.id ? `${props.testID}-${item.id}` : undefined}
        disabled={item.disabled}
        destructive={item.destructive}
        checked={checkable ? !!item.checked : undefined}
        role={kind === "radio" ? "menuitemradio" : undefined}
        closeOnSelect={!item.keepOpen}
        onSelect={choose}
        indicatorClass={checkable ? "group" : undefined}
        indicator={checkable ? <MenuMark kind={kind === "radio" ? "dot" : "check"} /> : undefined}
        {...rowLook}
      >
        {item.icon ? (
          typeof item.icon === "string" ? (
            <ToneIcon
              name={item.icon as ToneIconName}
              size={menuItemGlyph({ destructive: () => !!item.destructive, disabled: () => !!item.disabled }).size}
              tint={menuItemGlyph({ destructive: () => !!item.destructive, disabled: () => !!item.disabled }).tint}
            />
          ) : (
            item.icon
          )
        ) : null}
        <Text style={menuItemLabel({ destructive: () => !!item.destructive, disabled: () => !!item.disabled })}>
          {item.label ?? ""}
        </Text>
        {item.shortcut !== undefined ? <Text style={menuItemNote()}>{item.shortcut}</Text> : null}
      </MenuItem>
    );
  };

  const popupStyle = (): ViewStyle => ({
    ...menuPopupLook({ style: props.style }),
    transitionProperty: "opacity, transform",
    transitionDuration: 160,
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
  });

  return (
    <Menu
      testID={props.testID}
      trigger={props.trigger}
      open={props.open}
      defaultOpen={props.defaultOpen}
      presentation={props.presentation}
      placement={props.placement ?? "bottom"}
      align={props.align ?? "start"}
      offset={props.offset ?? 4}
      margin={props.margin ?? 8}
      closeOnPressOutside={props.closeOnPressOutside}
      popupStyle={popupStyle()}
      popupClass={props.class}
      popupStartingStyle={{ opacity: 0, transform: "scale(0.96)" }}
      popupEndingStyle={{ opacity: 0, transform: "scale(0.96)" }}
      backdropStyle={{ backgroundColor: toneColor("tone-scrim"), ...props.backdropStyle }}
      onOpenChange={props.onOpenChange}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onCancel={props.onCancel}
      onPosition={props.onPosition as never}
    >
      {() => props.items.map(renderItem)}
    </Menu>
  );
}

export default ToneDropdownMenu;
