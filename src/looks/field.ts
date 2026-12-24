/**
 * Field and input looks (Tone `.tone-field-surface` + field-trigger recipe).
 *
 * `fieldLook` / `fieldText` compose a wrapper (trough, border, focus-within
 * ring, affixes); `inputLook` styles a lone `nsh/base` `Input` or `Textarea`
 * as the same recessed well. Invalid and disabled states follow Tone tokens.
 */
import type { InputStyle, TextStyle, ViewStyle } from "nsh";
import {
  alphaOf,
  dangerFocusRing,
  inputFocusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type ToneFieldSize = "sm" | "md" | "lg";

export interface FieldLookOptions {
  size?: Live<ToneFieldSize | undefined>;
  multiline?: boolean;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Extra style over the wrapper. */
  style?: Live<ViewStyle | undefined>;
}

export interface FieldDimensions {
  height: number;
  padX: number;
  padY: number;
  font: number;
  radius: number;
}

function dimensions(axis: ReturnType<typeof useLookAxis>, size: ToneFieldSize): FieldDimensions {
  const m = axis.metrics();
  const pointer = axis.pointer;
  const height = size === "sm" ? m.controlHSm : size === "lg" ? m.controlHLg : m.controlHMd;
  const padX = size === "sm" ? 12 : 14;
  const padY = pointer ? 7 : 13;
  return {
    height,
    padX,
    padY,
    font: size === "lg" ? m.text.base : m.text.sm,
    radius: m.radii.md,
  };
}

/** The recessed well itself (background, edge, trough, radius), shared by wrapper and lone input. */
function wellStyle(axis: ReturnType<typeof useLookAxis>, p: { size: ToneFieldSize; invalid: boolean; multiline: boolean }): ViewStyle {
  const d = dimensions(axis, p.size);
  return {
    borderRadius: d.radius,
    borderWidth: 1,
    borderCurve: "continuous",
    borderColor: toneColor(p.invalid ? "tone-danger" : "tone-border-control"),
    backgroundColor: toneColor("tone-bg-input"),
    boxShadow: toneFinishes().elevation.inputTrough,
    ...transitionStyle(axis, "border-color, box-shadow, background-color"),
  };
}

/**
 * A field wrapper (`nsh/base` `View` around an input, trigger or picker):
 * recessed well, 1pt control edge, 36pt/32pt/42pt height by size, row layout
 * with 10pt gap, focus-within ring in the accent, hover edge, invalid danger.
 */
export function fieldLook(options: FieldLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => read(options.size, "md") as ToneFieldSize;
  const invalid = () => !!read(options.invalid);
  const fluid = () => !!read(options.multiline);

  return {
    get style(): ViewStyle {
      const d = dimensions(axis, size());
      const p = { size: size(), invalid: invalid(), multiline: fluid() };
      return {
        ...wellStyle(axis, p),
        flexDirection: "row",
        alignItems: fluid() ? "flex-start" : "center",
        gap: 8,
        minHeight: d.height,
        paddingHorizontal: d.padX,
        ...(fluid() ? { paddingVertical: d.padY } : {}),
        ...read(options.style),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (read(options.disabled) || invalid()) return undefined;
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
    get disabledStyle(): ViewStyle {
      return { opacity: 0.5 };
    },
  };
}

/**
 * Text style for the input inside a field (or alone): size by field size,
 * ink color, faint placeholder, accent caret and selection.
 */
export function fieldText(options: FieldLookOptions = {}): InputStyle {
  const axis = useLookAxis();
  const d = dimensions(axis, read(options.size, "md") as ToneFieldSize);
  return {
    fontSize: d.font,
    color: toneColor("tone-ink"),
    placeholderColor: toneColor("tone-ink-faint"),
    caretColor: toneColor("tone-control-accent"),
    ...(options.multiline
      ? { minHeight: d.height, paddingTop: d.padY, paddingBottom: d.padY, textAlignVertical: "top" }
      : { height: d.height }),
    flexGrow: 1,
    flexShrink: 1,
  } as InputStyle;
}

export interface InputLookOptions extends FieldLookOptions {
  /** `default`: the recessed Tone well; `ghost`: transparent until hover/focus (borderless inline input). */
  surface?: Live<"default" | "ghost" | undefined>;
  /** Start/end content padding overrides (points), for leading/trailing adornments. */
  startPad?: Live<number | undefined>;
  endPad?: Live<number | undefined>;
  /** Multiline vertical padding override (points). */
  verticalPad?: Live<number | undefined>;
  /** Multiline minimum height override (points), e.g. ToneTextarea's 68/84/108pt. */
  minHeight?: Live<number | undefined>;
}

/**
 * A lone `nsh/base` `Input` / `Textarea` styled as a Tone field: same well,
 * padding, text style, focusStyle with accent edge + 3pt halo, hover edge,
 * invalid danger halo, disabled 50% opacity. `surface="ghost"` is transparent
 * until hover/focus. Spread on `<Input {...inputLook()}>`.
 */
export function inputLook(options: InputLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => read(options.size, "md") as ToneFieldSize;
  const invalid = () => !!read(options.invalid);
  const ghost = () => read(options.surface, "default") === "ghost";
  return {
    get style(): InputStyle {
      const d = dimensions(axis, size());
      const multiline = !!options.multiline;
      const well: ViewStyle = ghost()
        ? {
            borderRadius: d.radius,
            borderWidth: 1,
            borderCurve: "continuous",
            borderColor: "transparent",
            backgroundColor: "transparent",
          }
        : wellStyle(axis, { size: size(), invalid: invalid(), multiline });
      const startPad = read(options.startPad) ?? d.padX;
      const endPad = read(options.endPad) ?? d.padX;
      const padY = read(options.verticalPad) ?? d.padY;
      const minH = read(options.minHeight) ?? d.height;
      const out: InputStyle = {
        ...well,
        ...(multiline
          ? { minHeight: minH, paddingTop: padY, paddingBottom: padY }
          : { height: d.height }),
        paddingStart: startPad,
        paddingEnd: endPad,
        fontSize: d.font,
        color: toneColor("tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
        caretColor: toneColor("tone-control-accent"),
        ...transitionStyle(axis, "border-color, box-shadow, background-color"),
      };
      return out;
    },
    get hoverStyle(): ViewStyle | undefined {
      if (read(options.disabled) || invalid()) return undefined;
      if (ghost()) return { backgroundColor: toneColor("tone-bg-hover") };
      return { borderColor: toneColor("tone-border-hover") };
    },
    get focusStyle(): ViewStyle {
      if (invalid()) {
        return { borderColor: toneColor("tone-danger"), boxShadow: dangerFocusRing() };
      }
      return {
        borderColor: toneColor("tone-control-accent"),
        ...(ghost() ? { backgroundColor: toneColor("tone-bg-surface") } : {}),
        boxShadow: inputFocusRing(),
      };
    },
    get disabledStyle(): ViewStyle {
      if (ghost()) return { opacity: 0.45 };
      return {
        backgroundColor: toneColor("tone-bg-disabled"),
        borderColor: toneColor("tone-border"),
        opacity: 0.5,
      };
    },
  };
}

/** Field label text (12–13pt medium ink). */
export function fieldLabelStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.sm,
    fontWeight: 500,
    color: toneColor("tone-ink"),
  };
}

/** Help/description text under a field (muted). */
export function fieldDescriptionStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.xs,
    color: toneColor("tone-ink-muted"),
    lineHeight: axis.metrics().text.xs * axis.metrics().leadingNormal,
  };
}

/** Error text under an invalid field (danger ink). */
export function fieldErrorStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.xs,
    color: toneColor("tone-danger-ink"),
    lineHeight: axis.metrics().text.xs * axis.metrics().leadingNormal,
  };
}

export { alphaOf };
