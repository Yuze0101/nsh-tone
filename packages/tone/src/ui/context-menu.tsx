/**
 * ToneContextMenu — Tone UI's right-click menu on `nsh/base` `ContextMenu`.
 *
 * Wraps a trigger so a secondary click (desktops), a held finger (touch) or
 * Shift+F10 / the Menu key opens Tone's cursor-anchored menu: the base
 * `ContextMenu` places it at the pointer (or as a bottom sheet on phones via
 * `presentation`), handles outside-press/Escape/back cancellation, focus
 * return and item keys, and reports placement/reasons. Items come from the
 * declarative `ToneMenuItem` list (actions, checkable rows, separators and
 * group labels) drawn with the shared menu looks inside a height-capped
 * scroll area.
 */
import { platform, Scroll, Text, View, type JSX, type ViewStyle } from "nsh";
import { ContextMenu, MenuItem, MenuSeparator, type OpenChangeReason } from "nsh/base";
import {
  contextMenuBodyStyle,
  contextMenuContentStyle,
  contextMenuLook,
  menuItemGlyph,
  menuItemLabel,
  menuItemLook,
  menuItemNote,
  menuLabelStyle,
  menuSeparator,
  menuSheetLook,
  read,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import type { ToneMenuItem } from "./dropdown-menu";

export type ToneContextMenuPresentation = "auto" | "popover" | "sheet";

export interface ToneContextMenuProps {
  /** What the menu is about: a secondary click (desktops), a held finger (touch) or Shift+F10/Menu opens the menu. */
  trigger: JSX.Element;
  /** Rows: actions, checkable items, separators and group labels, in order. */
  items: ReadonlyArray<ToneMenuItem>;
  /** Controlled visibility; without it the menu keeps its own state. */
  open?: boolean;
  /** No menu: the secondary button and held fingers do nothing. */
  disabled?: boolean;
  /** `"auto"` popup on desktops/regular tablets and bottom sheet on phones, or force `"popover"` / `"sheet"`. */
  presentation?: ToneContextMenuPresentation;
  /** As a popup: gap between the pointer and the popup (default `4`). */
  offset?: number;
  /** Distance kept from the safe-area edges (default `8`). */
  margin?: number;
  /** As a popup: a press outside closes it (default true). */
  closeOnPressOutside?: boolean;
  /** Maximum body height in points (default `360`). */
  maxHeight?: number;
  /** It opened or closed (secondary click, held finger, outside press, Escape, item chosen); follow with `open` when controlled. */
  onOpenChange?: (e: { open: boolean; reason: OpenChangeReason }) => void;
  /** It is shown. */
  onOpen?: () => void;
  /** It is gone. */
  onClose?: () => void;
  /** The user tried to close it without choosing (Escape/back, outside press/backdrop). */
  onCancel?: () => void;
  /** The popup was placed: side, frame and room. */
  onPosition?: (e: { placement: "top" | "bottom" | "left" | "right"; bounds: unknown; available: unknown }) => void;
  /** Any row was chosen (after its own `onSelect`). */
  onSelect?: (item: ToneMenuItem) => void;
  /** Root id; rows are `${testID}-${item.id}`, body `${testID}-body`. */
  testID?: string;
  /** Extra popup style over `contextMenuLook` (or the sheet look). */
  style?: Live<ViewStyle | undefined>;
  /** Extra body scroll style. */
  bodyStyle?: ViewStyle;
  class?: string;
  /** Extra backdrop style over `tone-scrim` (sheet presentation). */
  backdropStyle?: ViewStyle;
}

/** The check/dot mark of a checkable row; shows when the item is checked. */
function ContextMenuMark(props: { kind: "check" | "dot" }) {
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
 * ToneContextMenu: a right-click/held-finger menu anchored to its trigger,
 * wrapping `nsh/base` `ContextMenu` with Tone's paper surface and menu rows.
 */
export function ToneContextMenu(props: ToneContextMenuProps) {
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  // On touch phones/tablets the base presents a bottom sheet; use the sheet look there.
  const sheetPresentation = () =>
    props.presentation === "sheet" || (props.presentation !== "popover" && platform.idiom !== "desktop");

  const popupStyle = (): ViewStyle => ({
    ...(sheetPresentation() ? menuSheetLook() : contextMenuLook({ style: props.style })),
    transitionProperty: "opacity, transform",
    transitionDuration: 160,
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
  });

  const renderItem = (item: ToneMenuItem, index: number) => {
    const kind = item.type ?? "item";
    if (kind === "separator") {
      return <MenuSeparator testID={id(`separator-${index}`)} style={menuSeparator()} />;
    }
    if (kind === "label") {
      return (
        <Text testID={props.testID && item.id ? id(item.id) : undefined} style={menuLabelStyle()}>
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
        testID={props.testID && item.id ? id(item.id) : undefined}
        disabled={item.disabled}
        destructive={item.destructive}
        checked={checkable ? !!item.checked : undefined}
        role={kind === "radio" ? "menuitemradio" : undefined}
        closeOnSelect={!item.keepOpen}
        onSelect={choose}
        indicatorClass={checkable ? "group" : undefined}
        indicator={checkable ? <ContextMenuMark kind={kind === "radio" ? "dot" : "check"} /> : undefined}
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

  return (
    <ContextMenu
      testID={props.testID}
      trigger={props.trigger}
      open={props.open}
      disabled={props.disabled}
      presentation={props.presentation ?? "auto"}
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
      <Scroll
        testID={id("body")}
        scrollbar={false}
        style={{ ...contextMenuBodyStyle(props.maxHeight), ...(read(props.bodyStyle) ?? {}) }}
        contentStyle={contextMenuContentStyle()}
      >
        {props.items.map(renderItem)}
      </Scroll>
    </ContextMenu>
  );
}

export default ToneContextMenu;
