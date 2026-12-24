/**
 * Input group look: Tone's composite field frame with flush leading/trailing
 * addons, inline text labels and optional side buttons. The frame is the
 * same recessed Tone well as a lone input (1pt control edge, `radii.md` 10,
 * `tone-bg-input`, input trough; accent focus-within halo, danger ring when
 * invalid, 50% dim when disabled) sized sm 32 / md 36 / lg 42. Addons are
 * `tone-bg-subtle` strips with 1pt `tone-border` dividers, inner radius
 * `radii.md - 1` (9) on the outer edge and 6pt gaps; labels are muted
 * 500-weight (12/13/14pt by size). Buttons share the addon surface with
 * hover/active fills, ink-secondary labels, focus halo and 45% disabled dim.
 * Colours are `tone-*` tokens only.
 */
import type { InputStyle, TextStyle, ViewStyle } from "nsh";
import {
  dangerFocusRing,
  focusRing,
  inputFocusRing,
  pressTransition,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type ToneInputGroupSize = "sm" | "md" | "lg";
export type ToneInputGroupAlign = "inline-start" | "inline-end";

interface GroupDims {
  height: number;
  font: number;
  addonFont: number;
  addonPad: number;
  buttonPad: number;
  inputPad: number;
  radius: number;
  innerRadius: number;
  icon: number;
}

function dims(axis: ReturnType<typeof useLookAxis>, size: ToneInputGroupSize): GroupDims {
  const m = axis.metrics();
  const height = size === "sm" ? m.controlHSm : size === "lg" ? m.controlHLg : m.controlHMd;
  return {
    height,
    font: size === "lg" ? m.text.base : m.text.sm,
    addonFont: size === "sm" ? m.text.xs : size === "lg" ? m.text.caption : m.text.sm,
    addonPad: size === "sm" ? 8 : size === "lg" ? 12 : 10,
    buttonPad: size === "sm" ? 10 : size === "lg" ? 14 : 12,
    inputPad: size === "sm" ? 10 : 12,
    radius: m.radii.md,
    innerRadius: Math.max(0, m.radii.md - 1),
    icon: size === "sm" ? 12 : size === "lg" ? 16 : 14,
  };
}

export interface InputGroupLookOptions {
  size?: Live<ToneInputGroupSize | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function inputGroupLook(options: InputGroupLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => (read(options.size, "md") ?? "md") as ToneInputGroupSize;
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);
  return {
    get style(): ViewStyle {
      const d = dims(axis, size());
      return {
        flexDirection: "row",
        alignItems: "stretch",
        width: "100%",
        minWidth: 0,
        height: d.height,
        borderRadius: d.radius,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(invalid() ? "tone-danger" : "tone-border-control"),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: toneFinishes().elevation.inputTrough,
        overflow: "visible",
        ...transitionStyle(axis, "border-color, box-shadow, background-color"),
        ...(disabled() ? { opacity: 0.5 } : {}),
        ...(read(options.style) ?? {}),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled() || invalid()) return undefined;
      return { borderColor: toneColor("tone-border-hover") };
    },
    get focusWithinStyle(): ViewStyle {
      if (invalid()) {
        return { borderColor: toneColor("tone-danger"), boxShadow: dangerFocusRing() };
      }
      return { borderColor: toneColor("tone-control-accent"), boxShadow: inputFocusRing() };
    },
    get focusVisibleStyle(): ViewStyle {
      if (invalid()) {
        return { borderColor: toneColor("tone-danger"), boxShadow: dangerFocusRing() };
      }
      return { borderColor: toneColor("tone-control-accent"), boxShadow: inputFocusRing() };
    },
  };
}

export interface InputGroupAddonLookOptions {
  size?: Live<ToneInputGroupSize | undefined>;
  align?: Live<ToneInputGroupAlign | undefined>;
  style?: Live<ViewStyle | undefined>;
}

function edgeStyle(d: GroupDims, align: ToneInputGroupAlign): ViewStyle {
  const start = align !== "inline-end";
  const base: ViewStyle = {
    borderColor: toneColor("tone-border"),
    borderTopLeftRadius: start ? d.innerRadius : 0,
    borderBottomLeftRadius: start ? d.innerRadius : 0,
    borderTopRightRadius: start ? 0 : d.innerRadius,
    borderBottomRightRadius: start ? 0 : d.innerRadius,
  };
  if (start) base.borderEndWidth = 1;
  else base.borderStartWidth = 1;
  return base;
}

export function inputGroupAddonLook(options: InputGroupAddonLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => (read(options.size, "md") ?? "md") as ToneInputGroupSize;
  const align = () => (read(options.align, "inline-start") ?? "inline-start") as ToneInputGroupAlign;
  return {
    get style(): ViewStyle {
      const d = dims(axis, size());
      const a = align();
      return {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "stretch",
        flexShrink: 0,
        gap: 6,
        paddingHorizontal: d.addonPad,
        backgroundColor: toneColor("tone-bg-subtle"),
        userSelect: "none",
        ...edgeStyle(d, a),
        ...(read(options.style) ?? {}),
      };
    },
  };
}

export interface InputGroupTextLookOptions {
  size?: Live<ToneInputGroupSize | undefined>;
  style?: Live<TextStyle | undefined>;
}

export function inputGroupTextLook(options: InputGroupTextLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => (read(options.size, "md") ?? "md") as ToneInputGroupSize;
  return {
    get textStyle(): TextStyle {
      const d = dims(axis, size());
      return {
        fontSize: d.addonFont,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
        ...(read(options.style) ?? {}),
      };
    },
    get rowStyle(): ViewStyle {
      const d = dims(axis, size());
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        flexShrink: 0,
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
  };
}

export interface InputGroupButtonLookOptions {
  size?: Live<ToneInputGroupSize | undefined>;
  align?: Live<ToneInputGroupAlign | undefined>;
  disabled?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function inputGroupButtonLook(options: InputGroupButtonLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => (read(options.size, "md") ?? "md") as ToneInputGroupSize;
  const align = () => (read(options.align, "inline-end") ?? "inline-end") as ToneInputGroupAlign;
  const disabled = () => !!read(options.disabled);
  return {
    get style(): ViewStyle {
      const d = dims(axis, size());
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "stretch",
        flexShrink: 0,
        gap: 6,
        paddingHorizontal: d.buttonPad,
        backgroundColor: toneColor("tone-bg-subtle"),
        ...edgeStyle(d, align()),
        ...pressTransition(axis),
        ...(read(options.style) ?? {}),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get activeStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-active"), scale: 0.98 };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get labelStyle(): TextStyle {
      const d = dims(axis, size());
      return {
        fontSize: d.addonFont,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        numberOfLines: 1,
      };
    },
    get iconSize(): number {
      return dims(axis, size()).icon;
    },
    get iconTint(): string {
      return toneColor("tone-ink-secondary");
    },
  };
}

export interface InputGroupInputLookOptions {
  size?: Live<ToneInputGroupSize | undefined>;
}

/** Borderless, transparent input styling used by `ToneInput` inside a group frame. */
export function inputGroupInputLook(options: InputGroupInputLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => (read(options.size, "md") ?? "md") as ToneInputGroupSize;
  return {
    get style(): InputStyle {
      const d = dims(axis, size());
      return {
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        height: d.height - 2,
        alignSelf: "stretch",
        borderWidth: 0,
        borderRadius: 0,
        backgroundColor: "transparent",
        paddingStart: d.inputPad,
        paddingEnd: d.inputPad,
        fontSize: d.font,
        color: toneColor("tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
        caretColor: toneColor("tone-control-accent"),
      };
    },
  };
}
