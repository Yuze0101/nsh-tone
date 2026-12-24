/**
 * Number-field look (Tone recessed well + flush stepper buttons).
 *
 * `numberFieldLook` styles the `nsh/base` `NumberInput` host (`style`,
 * hover/focus-within/disabled states), its centre field (`inputStyle`), the
 * flush decrement/increment buttons (styles + token state classes) and the
 * optional right-hand button column, all from design tokens/finishes.
 */
import type { InputStyle, TextStyle, ViewStyle } from "nsh";
import {
  dangerFocusRing,
  inputFocusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type ToneNumberFieldSize = "sm" | "md" | "lg";
export type ToneNumberFieldAlign = "start" | "center" | "end";

export interface NumberFieldLookOptions {
  /** Field size: sm 32pt, md 36pt, lg 42pt (Tone control heights). */
  size?: Live<ToneNumberFieldSize | undefined>;
  /** Text alignment inside the field (default `center`). */
  align?: Live<ToneNumberFieldAlign | undefined>;
  /** Danger edge and halo (error). */
  invalid?: Live<boolean | undefined>;
  /** Dim to 50% and suppress hover. */
  disabled?: Live<boolean | undefined>;
  /** Stack increment over decrement in a column after the field. */
  controlsRight?: boolean;
  /** Extra style merged over the frame (the `NumberInput` root). */
  style?: Live<ViewStyle | undefined>;
}

interface NumberFieldDimensions {
  height: number;
  radius: number;
  font: number;
  affixFont: number;
  stepperWidth: number;
  glyphSize: number;
}

function dimensions(axis: ReturnType<typeof useLookAxis>, size: ToneNumberFieldSize): NumberFieldDimensions {
  const m = axis.metrics();
  const height = size === "sm" ? m.controlHSm : size === "lg" ? m.controlHLg : m.controlHMd;
  const pointer = axis.pointer;
  return {
    height,
    radius: m.radii.md,
    font: size === "lg" ? m.text.base : m.text.sm,
    affixFont: m.text.sm,
    stepperWidth: pointer ? (size === "sm" ? 28 : size === "lg" ? 38 : 32) : 44,
    glyphSize: size === "sm" ? 14 : size === "lg" ? 18 : 16,
  };
}

const textAlignOf = (align: ToneNumberFieldAlign) => (align === "start" ? "left" : align === "end" ? "right" : "center");

/** Button state classes shared by both steppers (hover/active/disabled + reduced motion). */
export const NUMBER_FIELD_STEPPER_CLASS =
  "items-center justify-center enabled:hover:bg-tone-bg-hover active:bg-tone-bg-active disabled:opacity-45 transition-colors motion-reduce:transition-none";

/** Tone number-field look for `ToneNumberField` wrapping `nsh/base` `NumberInput`. */
export function numberFieldLook(options: NumberFieldLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => read(options.size, "md") as ToneNumberFieldSize;
  const align = () => read(options.align, "center") as ToneNumberFieldAlign;
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);

  return {
    get style(): ViewStyle {
      const d = dimensions(axis, size());
      return {
        flexDirection: "row",
        alignItems: "stretch",
        height: d.height,
        borderRadius: d.radius,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor(invalid() ? "tone-danger" : "tone-border-control"),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: toneFinishes().elevation.inputTrough,
        overflow: "hidden",
        ...transitionStyle(axis, "border-color, box-shadow, background-color"),
        ...read(options.style),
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
    get disabledStyle(): ViewStyle {
      return { opacity: 0.5 };
    },
    get inputStyle(): InputStyle {
      const d = dimensions(axis, size());
      return {
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        height: d.height - 2,
        paddingStart: 8,
        paddingEnd: 8,
        fontSize: d.font,
        fontWeight: 400,
        fontVariant: ["tabular-nums"],
        textAlign: textAlignOf(align()),
        color: toneColor("tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
        caretColor: toneColor("tone-control-accent"),
        backgroundColor: "transparent",
      };
    },
    get decrementButtonStyle(): ViewStyle {
      const d = dimensions(axis, size());
      if (options.controlsRight) {
        return { flexGrow: 1, flexShrink: 1, flexBasis: 0, alignItems: "center", justifyContent: "center" };
      }
      return { width: d.stepperWidth, flexShrink: 0, alignItems: "center", justifyContent: "center" };
    },
    get incrementButtonStyle(): ViewStyle {
      const d = dimensions(axis, size());
      if (options.controlsRight) {
        return { flexGrow: 1, flexShrink: 1, flexBasis: 0, alignItems: "center", justifyContent: "center" };
      }
      return { width: d.stepperWidth, flexShrink: 0, alignItems: "center", justifyContent: "center" };
    },
    get controlsStyle(): ViewStyle {
      const d = dimensions(axis, size());
      return {
        flexDirection: "column",
        width: d.stepperWidth,
        flexShrink: 0,
        alignSelf: "stretch",
      };
    },
    get stepperClass(): string {
      return NUMBER_FIELD_STEPPER_CLASS;
    },
    get glyphStyle(): TextStyle {
      const d = dimensions(axis, size());
      return {
        fontSize: d.glyphSize,
        fontWeight: 500,
        lineHeight: d.glyphSize,
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
        pointerEvents: "none",
      };
    },
    get affixStyle(): TextStyle {
      const d = dimensions(axis, size());
      return {
        fontSize: d.affixFont,
        fontWeight: 400,
        lineHeight: d.affixFont * 1.35,
        color: toneColor("tone-ink-muted"),
        paddingHorizontal: 8,
        flexShrink: 0,
        alignSelf: "center",
      };
    },
  };
}
