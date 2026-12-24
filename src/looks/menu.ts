/**
 * Menu looks (Tone floating paper, row highlight, separator, group label).
 * Spread `menuItemLook` on `nsh/base` `MenuItem`; `menuPopupLook` on the
 * `Menu`'s `popupStyle`, `menuSheetLook` on a phone sheet; `menuSeparator`,
 * `menuLabelStyle` and `menuItemLabel` style the parts.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export interface MenuItemLookOptions {
  destructive?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  selected?: Live<boolean | undefined>;
  tall?: boolean;
  style?: Live<ViewStyle | undefined>;
}

export function menuPopupLook(options: { style?: Live<ViewStyle | undefined> } = {}): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  const extra = options.style ? (typeof options.style === "function" ? options.style() : options.style) : undefined;
  return {
    backgroundColor: toneColor("tone-bg-popover"),
    borderColor: toneColor("tone-border"),
    borderWidth: 1,
    borderRadius: m.radii.md,
    borderCurve: "continuous",
    padding: 4,
    gap: 1,
    minWidth: 180,
    boxShadow: toneFinishes().elevation.shadowPopover,
    ...extra,
  };
}

export function menuSheetLook(): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    backgroundColor: toneColor("tone-bg-popover"),
    borderColor: toneColor("tone-border"),
    borderTopLeftRadius: m.radii.lg,
    borderTopRightRadius: m.radii.lg,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderCurve: "continuous",
    padding: 8,
    gap: 2,
    boxShadow: toneFinishes().elevation.shadowPopover,
  };
}

export function menuItemLook(options: MenuItemLookOptions = {}) {
  const axis = useLookAxis();
  const disabled = () => !!read(options.disabled);
  return {
    get class(): string {
      return "group";
    },
    get style(): ViewStyle {
      const m = axis.metrics();
      const tall = !!options.tall;
      return {
        flexDirection: "row",
        alignItems: tall ? "flex-start" : "center",
        gap: 8,
        ...(tall
          ? { paddingVertical: axis.pointer ? 6 : 10 }
          : { height: axis.pointer ? Math.max(28, m.controlHMd - 6) : 44 }),
        paddingHorizontal: 8,
        borderRadius: m.radii.sm,
        ...transitionStyle(axis, "background-color"),
        ...read(options.style),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get focusStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get activeStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get selectedStyle(): ViewStyle | undefined {
      if (!read(options.selected)) return undefined;
      return { backgroundColor: toneColor("tone-bg-selected") };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
  };
}

export function menuItemLabel(options: { destructive?: Live<boolean | undefined>; selected?: Live<boolean | undefined>; disabled?: Live<boolean | undefined> } = {}): TextStyle {
  const axis = useLookAxis();
  return {
    get color() {
      if (read(options.disabled)) return toneColor("tone-ink-disabled");
      if (read(options.destructive)) return toneColor("tone-danger-ink");
      return toneColor("tone-ink");
    },
    get fontSize() {
      return axis.metrics().text.sm;
    },
    get fontWeight() {
      return read(options.selected) ? 500 : 400;
    },
    numberOfLines: 1,
    flexGrow: 1,
  };
}

export function menuItemNote(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.xs,
    color: toneColor("tone-ink-faint"),
    fontVariant: ["tabular-nums"],
  };
}

export function menuItemGlyph(options: { destructive?: Live<boolean | undefined>; disabled?: Live<boolean | undefined> } = {}) {
  const axis = useLookAxis();
  return {
    get size() {
      return axis.pointer ? 14 : 18;
    },
    get tint() {
      if (read(options.disabled)) return toneColor("tone-ink-disabled");
      if (read(options.destructive)) return toneColor("tone-danger-ink");
      return toneColor("tone-ink-muted");
    },
  };
}

export function menuSeparator(): ViewStyle {
  return { height: 1, backgroundColor: toneColor("tone-rail"), marginVertical: 4 };
}

export function menuLabelStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.xs,
    fontWeight: 500,
    color: toneColor("tone-ink-muted"),
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 4,
  };
}
