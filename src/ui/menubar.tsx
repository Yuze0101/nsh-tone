/**
 * ToneMenubar — Tone UI's desktop application menubar on `nsh/base` `Menu`
 * inside `nsh/base` `Toolbar`.
 *
 * A horizontal strip of menu titles (`menus: [{ id, label, items }]`): each
 * title is a toolbar `Button` whose `Menu` opens Tone's paper popup with the
 * shared declarative `ToneMenuItem` rows (actions, icons, shortcuts,
 * checkable keep-open rows, radios, separators, group labels, disabled and
 * destructive rows). The base `Toolbar` gives the strip its roving keyboard
 * focus (Left/Right/Home/End between titles, Return/Space opens the focused
 * menu); the base `Menu` gives each list its keys, typeahead, Escape,
 * outside-press dismissal and focus return. One menu is open at a time;
 * hovering another title while one is open switches to it.
 */
import { platform, Scroll, signal, Text, View, type JSX, type KeyEvent, type ViewStyle } from "nsh";
import { Button, Menu, MenuItem, MenuSeparator, type OpenChangeReason } from "nsh/base";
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
  menubarLook,
  read,
  toneColor,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import type { ToneMenuItem } from "./dropdown-menu";

export interface ToneMenubarMenu {
  /** Stable menu id used for test ids and open/selection callbacks. */
  id: string;
  /** Title shown in the bar. */
  label: string;
  /** No menu: the title is dimmed and disabled. */
  disabled?: boolean;
  /** Rows: actions, checkable items, separators and group labels, in order. */
  items: ReadonlyArray<ToneMenuItem>;
}

export interface ToneMenubarProps {
  /** The menus of the bar, left to right. */
  menus: ReadonlyArray<ToneMenubarMenu>;
  /** Disable every title (and close any open menu). */
  disabled?: boolean;
  /** Id of the menu opened at first (uncontrolled); useful for a pinned demo or screenshot. */
  defaultOpenMenuId?: string | null;
  /** Accessible name of the bar (default `"Menubar"`). */
  accessibilityLabel?: string | null;
  /** Alias of `accessibilityLabel` for Tone parity. */
  ariaLabel?: string | null;
  /** A menu opened or closed, with the base reason (`triggerPress`, `select`, `cancel`, `pressOutside`, …). */
  onOpenChange?: (e: { menuId: string; open: boolean; reason: OpenChangeReason }) => void;
  /** Any row was chosen (after its own `onSelect`). */
  onSelect?: (menu: ToneMenubarMenu, item: ToneMenuItem) => void;
  /** Bar id; titles `${testID}-trigger-${menu.id}`, rows `${testID}-${menu.id}-${item.id}`, body `${testID}-${menu.id}-body`. */
  testID?: string;
  /** Extra bar style over `menubarLook().barStyle`. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
}

/** The check/dot mark of a checkable row; shows when the item is checked. */
function MenubarMark(props: { kind: "check" | "dot" }) {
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
 * ToneMenubar: a desktop menubar of Tone title triggers with popup menus
 * carrying the shared `ToneMenuItem` rows.
 */
export function ToneMenubar(props: ToneMenubarProps) {
  const openMenu = signal<string | null>(props.defaultOpenMenuId ?? null);
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const isDisabled = (menu: ToneMenubarMenu) => !!props.disabled || !!menu.disabled;
  const isOpen = (menu: ToneMenubarMenu) => !isDisabled(menu) && openMenu() === menu.id;

  const bar = menubarLook();
  const refs = new Map<string, { focus(): void }>();
  let focusedId = "";

  // Roving keyboard focus across the enabled titles (Left/Right/Home/End),
  // wrapping like Tone's `loopFocus` default; disabled titles are skipped.
  const moveFocus = (direction: "left" | "right" | "first" | "last") => {
    const enabled = props.menus.filter((menu) => !isDisabled(menu));
    if (enabled.length === 0) return;
    let index = enabled.findIndex((menu) => menu.id === focusedId);
    if (direction === "first") index = 0;
    else if (direction === "last") index = enabled.length - 1;
    else if (index < 0) index = 0;
    else index = (index + (direction === "right" ? 1 : -1) + enabled.length) % enabled.length;
    refs.get(enabled[index]!.id)?.focus();
  };

  const onBarKeyDown = (e: KeyEvent) => {
    if (e.key === "ArrowRight") moveFocus("right");
    else if (e.key === "ArrowLeft") moveFocus("left");
    else if (e.key === "Home") moveFocus("first");
    else if (e.key === "End") moveFocus("last");
  };

  const setMenuOpen = (menu: ToneMenubarMenu, open: boolean, reason: OpenChangeReason) => {
    if (open) {
      if (!isDisabled(menu)) openMenu.set(menu.id);
    } else if (openMenu() === menu.id) {
      openMenu.set(null);
    }
    props.onOpenChange?.({ menuId: menu.id, open, reason });
  };

  const renderItem = (menu: ToneMenubarMenu, item: ToneMenuItem, index: number) => {
    const kind = item.type ?? "item";
    const rowId = (suffix: string) => id(`${menu.id}-${suffix}`);
    if (kind === "separator") {
      return <MenuSeparator testID={rowId(`separator-${index}`)} style={menuSeparator()} />;
    }
    if (kind === "label") {
      return (
        <Text testID={props.testID && item.id ? rowId(item.id) : undefined} style={menuLabelStyle()}>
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
      props.onSelect?.(menu, item);
      // Close non-keep-open rows ourselves so the controlled Menu's state and
      // the reported reason move together (and a checked prop change in the
      // parent cannot race the base's own close).
      if (!item.keepOpen) setMenuOpen(menu, false, "select");
    };
    return (
      <MenuItem
        testID={props.testID && item.id ? rowId(item.id) : undefined}
        disabled={item.disabled}
        destructive={item.destructive}
        checked={checkable ? !!item.checked : undefined}
        role={kind === "radio" ? "menuitemradio" : undefined}
        closeOnSelect={false}
        onSelect={choose}
        indicatorClass={checkable ? "group" : undefined}
        indicator={checkable ? <MenubarMark kind={kind === "radio" ? "dot" : "check"} /> : undefined}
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
    ...(platform.idiom !== "desktop" ? menuSheetLook() : contextMenuLook()),
    transitionProperty: "opacity, transform",
    transitionDuration: 160,
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
  });

  return (
    <View
      testID={props.testID}
      role="toolbar"
      accessibilityLabel={props.accessibilityLabel ?? props.ariaLabel ?? "Menubar"}
      class={props.class}
      style={{ ...bar.barStyle, ...(read(props.style) ?? {}) }}
      onKeyDown={onBarKeyDown}
    >
      {props.menus.map((menu) => {
        const disabled = isDisabled(menu);
        const open = isOpen(menu);
        return (
          <Menu
            testID={id(menu.id)}
            trigger={
              <Button
                testID={id(`trigger-${menu.id}`)}
                ref={(node: unknown) => {
                  if (node) refs.set(menu.id, node as { focus(): void });
                  else refs.delete(menu.id);
                }}
                onFocusIn={() => {
                  focusedId = menu.id;
                }}
                disabled={disabled}
                selected={open}
                expanded={open}
                hasPopup
                accessibilityLabel={menu.label}
                class={bar.triggerClass}
                style={bar.triggerStyle}
                hoverStyle={bar.triggerHoverStyle}
                activeStyle={bar.triggerActiveStyle}
                selectedStyle={bar.triggerSelectedStyle}
                focusVisibleStyle={bar.triggerFocusVisibleStyle}
                disabledStyle={bar.triggerDisabledStyle}
                onMouseEnter={() => {
                  if (!disabled && openMenu() !== null && openMenu() !== menu.id) openMenu.set(menu.id);
                }}
              >
                <Text class={bar.labelClass} style={bar.labelStyle}>
                  {menu.label}
                </Text>
              </Button>
            }
            open={open}
            placement="bottom"
            align="start"
            offset={6}
            margin={8}
            popupStyle={popupStyle()}
            popupStartingStyle={{ opacity: 0, transform: "scale(0.96)" }}
            popupEndingStyle={{ opacity: 0, transform: "scale(0.96)" }}
            backdropStyle={{ backgroundColor: toneColor("tone-scrim") }}
            onOpenChange={(e) => setMenuOpen(menu, e.open, e.reason)}
          >
            <Scroll
              testID={id(`${menu.id}-body`)}
              scrollbar={false}
              style={contextMenuBodyStyle()}
              contentStyle={contextMenuContentStyle()}
            >
              {menu.items.map((item, index) => renderItem(menu, item, index))}
            </Scroll>
          </Menu>
        );
      })}
    </View>
  );
}

export default ToneMenubar;
