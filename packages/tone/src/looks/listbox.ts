/**
 * Select / Combobox / listbox looks (Tone picker trigger, popup list, rows).
 * Spread `pickerLook` on `Select`/`Combobox` (or their trigger), and
 * `listboxPopupLook` + `listboxOptionLook` on their popup/list/item props.
 */
import type { InputStyle, TextStyle, ViewStyle } from "nsh";
import {
  hitSlopFor,
  inputFocusRing,
  dangerFocusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export interface PickerLookOptions {
  open?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  size?: Live<"sm" | "md" | "lg" | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** A select/combobox trigger: the recessed field well with a trailing chevron slot. */
export function pickerLook(options: PickerLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => read(options.size, "md");
  const open = () => !!read(options.open);
  const invalid = () => !!read(options.invalid);
  const metrics = () => axis.metrics();
  return {
    get class(): string {
      return "flex-row items-center";
    },
    get style(): ViewStyle {
      const m = metrics();
      const s = size();
      const height = s === "sm" ? m.controlHSm : s === "lg" ? m.controlHLg : m.controlHMd;
      const focused = open();
      return {
        height,
        minWidth: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: s === "sm" ? 12 : 14,
        borderRadius: m.radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(
          invalid() || focused ? (invalid() ? "tone-danger" : "tone-control-accent") : "tone-border-control"
        ),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: invalid()
          ? dangerFocusRing()
          : focused
            ? inputFocusRing()
            : toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "border-color, box-shadow, background-color"),
        ...read(options.style),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (read(options.disabled) || open() || invalid()) return undefined;
      return { borderColor: toneColor("tone-border-hover") };
    },
    get focusVisibleStyle(): ViewStyle {
      return {
        borderColor: toneColor(invalid() ? "tone-danger" : "tone-control-accent"),
        boxShadow: invalid() ? dangerFocusRing() : inputFocusRing(),
      };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.5 };
    },
    get hitSlop(): number | undefined {
      const m = metrics();
      const s = size();
      return hitSlopFor(s === "sm" ? m.controlHSm : s === "lg" ? m.controlHLg : m.controlHMd, axis);
    },
  };
}

/** The popup list surface (menus and listboxes share the floating paper). */
export function listboxPopupLook(options: { style?: Live<ViewStyle | undefined> } = {}): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    backgroundColor: toneColor("tone-bg-popover"),
    borderColor: toneColor("tone-border"),
    borderWidth: 1,
    borderRadius: m.radii.md,
    borderCurve: "continuous",
    padding: 6,
    gap: 2,
    minWidth: 160,
    boxShadow: toneFinishes().elevation.shadowPopover,
    ...(options.style ? (typeof options.style === "function" ? options.style() : options.style) : {}),
  };
}

export interface ListboxOptionOptions {
  selected?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** One option row in the listbox popup / menu. */
export function listboxOptionLook(options: ListboxOptionOptions = {}) {
  const axis = useLookAxis();
  const selected = () => !!read(options.selected);
  const disabled = () => !!read(options.disabled);
  return {
    get class(): string {
      return selected() ? "font-medium" : "";
    },
    get style(): ViewStyle {
      const m = axis.metrics();
      return {
        minHeight: axis.pointer ? Math.max(28, m.controlHMd - 6) : 44,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 8,
        borderRadius: m.radii.sm,
        backgroundColor: selected() ? toneColor("tone-bg-selected") : "transparent",
        ...transitionStyle(axis, "background-color"),
        ...read(options.style),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled() || selected()) return undefined;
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
      if (!selected()) return undefined;
      return { backgroundColor: toneColor("tone-bg-selected") };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get hitSlop(): number | undefined {
      const m = axis.metrics();
      return hitSlopFor(axis.pointer ? Math.max(28, m.controlHMd - 6) : 44, axis);
    },
  };
}

/** Option label text: ink, danger for destructive rows, faint when disabled. */
export function listboxOptionLabel(
  options: { destructive?: Live<boolean | undefined>; disabled?: Live<boolean | undefined>; selected?: Live<boolean | undefined> } = {}
): TextStyle {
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

/** Group header inside a listbox (`Group` label). */
export function listboxHeaderStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.xs,
    fontWeight: 500,
    color: toneColor("tone-ink-muted"),
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 2,
  };
}

/** Empty / no-results text inside the listbox. */
export function listboxEmptyStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.sm,
    color: toneColor("tone-ink-muted"),
    paddingHorizontal: 8,
    paddingVertical: 12,
  };
}

/** Search field inside a combobox popup. */
export function listboxSearchStyle(): InputStyle {
  const axis = useLookAxis();
  return {
    height: axis.metrics().controlHSm,
    paddingHorizontal: 8,
    fontSize: axis.metrics().text.sm,
    color: toneColor("tone-ink"),
    placeholderColor: toneColor("tone-ink-faint"),
    caretColor: toneColor("tone-control-accent"),
    borderRadius: axis.metrics().radii.sm,
  };
}

/** Combobox trigger (same well as `pickerLook`, with input padding). */
export function comboboxLook(options: PickerLookOptions = {}) {
  const picker = pickerLook(options);
  return {
    get class(): string {
      return picker.class;
    },
    get style(): ViewStyle {
      return { ...picker.style, paddingHorizontal: 14 };
    },
    get hoverStyle(): ViewStyle | undefined {
      return picker.hoverStyle;
    },
    get focusVisibleStyle(): ViewStyle {
      return picker.focusVisibleStyle;
    },
    get disabledStyle(): ViewStyle {
      return picker.disabledStyle;
    },
    get hitSlop(): number | undefined {
      return picker.hitSlop;
    },
  };
}
