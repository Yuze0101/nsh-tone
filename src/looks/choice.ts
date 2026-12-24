/**
 * Choice controls: checkbox, radio, switch looks on `nsh/base` primitives
 * (checked/track/thumb styles follow live values and theme tokens).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export type ChoiceSize = "sm" | "md" | "lg";

function choiceBoxSize(size: ChoiceSize): number {
  return size === "sm" ? 14 : size === "lg" ? 20 : 16;
}

export interface CheckboxLookOptions {
  checked?: Live<boolean | undefined>;
  indeterminate?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  size?: Live<ChoiceSize | undefined>;
}

export function checkboxLook(options: CheckboxLookOptions = {}) {
  const axis = useLookAxis();
  const on = () => !!read(options.checked) || !!read(options.indeterminate);
  const disabled = () => !!read(options.disabled);
  const invalid = () => !!read(options.invalid);
  const sizeOf = () => choiceBoxSize((read(options.size) ?? "md") as ChoiceSize);
  const box = () => {
    const m = axis.metrics();
    const size = sizeOf();
    return {
      width: size,
      height: size,
      borderRadius: Math.min(m.radii.sm, Math.max(4, size / 3)),
      borderWidth: 1,
      borderCurve: "continuous",
      alignItems: "center",
      justifyContent: "center",
      borderColor: toneColor(
        invalid() && on()
          ? "tone-danger-solid"
          : invalid()
            ? "tone-danger-solid"
            : on()
              ? "tone-accent-solid"
              : "tone-border-control"
      ),
      backgroundColor: toneColor(
        invalid() && on() ? "tone-danger-solid" : on() ? "tone-accent-solid" : "tone-bg-surface"
      ),
      boxShadow: on()
        ? toneFinishes().elevation.bevelSolid
        : toneFinishes().elevation.inputTrough,
      ...transitionStyle(axis, "background-color, border-color, box-shadow, transform"),
    } as ViewStyle;
  };
  return {
    get indicatorStyle(): ViewStyle {
      return box();
    },
    get class(): string {
      return disabled() ? "" : "group";
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get activeStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { scale: 0.97 };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
  };
}

/** The dash of an indeterminate checkbox (checked uses `ToneIcon name="check"`). */
export function checkboxMarkStyle(options: CheckboxLookOptions = {}): ViewStyle {
  const size = choiceBoxSize((read(options.size) ?? "md") as ChoiceSize);
  return {
    width: size <= 14 ? 6 : size >= 20 ? 10 : 8,
    height: 2,
    borderRadius: 1,
    backgroundColor: toneColor(read(options.invalid) ? "tone-ink-on-danger" : "tone-ink-on-accent"),
  };
}

export interface RadioLookOptions {
  checked?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  size?: Live<ChoiceSize | undefined>;
}

export function radioLook(options: RadioLookOptions = {}) {
  const axis = useLookAxis();
  const on = () => !!read(options.checked);
  const disabled = () => !!read(options.disabled);
  const invalid = () => !!read(options.invalid);
  const sizeOf = () => choiceBoxSize((read(options.size) ?? "md") as ChoiceSize);
  return {
    get indicatorStyle(): ViewStyle {
      const size = sizeOf();
      return {
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        borderColor: toneColor(invalid() ? "tone-danger-solid" : on() ? "tone-accent-solid" : "tone-border-control"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "background-color, border-color, box-shadow"),
      };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
  };
}

export function radioDotStyle(options: RadioLookOptions = {}): ViewStyle {
  const size = choiceBoxSize((read(options.size) ?? "md") as ChoiceSize);
  const dot = size <= 14 ? 5 : size >= 20 ? 8 : 6;
  return {
    width: dot,
    height: dot,
    borderRadius: dot / 2,
    backgroundColor: toneColor(read(options.checked) ? (read(options.invalid) ? "tone-danger-solid" : "tone-accent-solid") : "transparent"),
    opacity: read(options.checked) ? 1 : 0,
  };
}

export type SwitchSize = "sm" | "md" | "lg";
export type SwitchTone = "accent" | "primary";

export interface SwitchLookOptions {
  disabled?: Live<boolean | undefined>;
  size?: Live<SwitchSize | undefined>;
  /** Track when on: `accent` (default, `tone-control-accent`) or `primary` (`tone-primary`). */
  tone?: Live<SwitchTone | undefined>;
}

const SWITCH_SIZES: Record<SwitchSize, { w: number; h: number; pad: number; thumb: number }> = {
  sm: { w: 34, h: 18, pad: 2, thumb: 14 },
  md: { w: 40, h: 22, pad: 2, thumb: 18 },
  lg: { w: 48, h: 26, pad: 2, thumb: 22 },
};

/** Switch look (`on` is the live checked value): sunk track, traveling knob. */
export function switchLook(on: Live<boolean>, options: SwitchLookOptions = {}) {
  const axis = useLookAxis();
  const checked = () => !!read(on);
  const disabled = () => !!read(options.disabled);
  const tone = () => (read(options.tone) ?? "accent") as SwitchTone;
  const dims = () => {
    const d = SWITCH_SIZES[(read(options.size) ?? "md") as SwitchSize] ?? SWITCH_SIZES.md;
    return { ...d, travel: d.w - 2 * d.pad - d.thumb };
  };
  const thumbOn = () => toneColor(tone() === "primary" ? "tone-ink-on-primary" : "tone-switch-thumb-checked");
  return {
    get trackStyle(): ViewStyle {
      const d = dims();
      return {
        width: d.w,
        height: d.h,
        padding: d.pad,
        borderRadius: d.h / 2,
        borderWidth: 0,
        backgroundColor: toneColor(
          checked() ? (tone() === "primary" ? "tone-primary" : "tone-control-accent") : "tone-switch-track"
        ),
        boxShadow: toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "background-color, box-shadow", { durationMs: 160 }),
      };
    },
    get thumbStyle(): ViewStyle {
      const d = dims();
      return {
        position: "absolute",
        left: d.pad,
        top: d.pad,
        width: d.thumb,
        height: d.thumb,
        borderRadius: d.thumb / 2,
        backgroundColor: checked() ? thumbOn() : toneColor("tone-neutral-0"),
        boxShadow: toneFinishes().elevation.shadowXs,
        translate: [checked() ? d.travel : 0, 0],
        ...transitionStyle(axis, "transform, background-color, box-shadow", { durationMs: 230 }),
      };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get hitSlop(): number | undefined {
      if (axis.pointer) return undefined;
      return (44 - dims().h) / 2;
    },
    get class(): string {
      return disabled() ? "" : "group";
    },
  };
}

export function choiceLabelStyle(options: { disabled?: Live<boolean | undefined> } = {}): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.sm,
    color: toneColor(read(options.disabled) ? "tone-ink-disabled" : "tone-ink"),
    fontWeight: 400,
  };
}

export function choiceDescriptionStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.xs,
    color: toneColor("tone-ink-muted"),
    lineHeight: axis.metrics().text.xs * axis.metrics().leadingNormal,
  };
}
