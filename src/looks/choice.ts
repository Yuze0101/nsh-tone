/**
 * Choice controls: checkbox, radio, switch looks on `nsh/base` primitives
 * (checked/track/thumb styles follow live values and theme tokens).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export interface CheckboxLookOptions {
  checked?: Live<boolean | undefined>;
  indeterminate?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
}

export function checkboxLook(options: CheckboxLookOptions = {}) {
  const axis = useLookAxis();
  const on = () => !!read(options.checked) || !!read(options.indeterminate);
  const disabled = () => !!read(options.disabled);
  const box = () => {
    const m = axis.metrics();
    const size = Math.max(16, axis.pointer ? 16 : 22);
    return {
      width: size,
      height: size,
      borderRadius: Math.min(m.radii.sm, size / 3),
      borderWidth: 1,
      borderCurve: "continuous",
      alignItems: "center",
      justifyContent: "center",
      borderColor: toneColor(
        read(options.invalid) ? "tone-danger" : on() ? "tone-primary" : "tone-border-control"
      ),
      backgroundColor: toneColor(on() ? "tone-primary" : "tone-bg-input"),
      boxShadow: toneFinishes().elevation.inputTrough,
      ...transitionStyle(axis, "background-color, border-color, box-shadow"),
    } as ViewStyle;
  };
  return {
    get indicatorStyle(): ViewStyle {
      return box();
    },
    get class(): string {
      return disabled() ? "" : "group";
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled() || on()) return undefined;
      return { borderColor: toneColor("tone-border-hover") };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
  };
}

/** The mark inside a checked checkbox / indeterminate dash (`bg` on the primary fill). */
export function checkboxMarkStyle(options: CheckboxLookOptions = {}): ViewStyle {
  const indeterminate = !!read(options.indeterminate);
  return {
    width: indeterminate ? 8 : 8,
    height: 2,
    borderRadius: 1,
    backgroundColor: toneColor("tone-ink-on-primary"),
  };
}

export interface RadioLookOptions {
  checked?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
}

export function radioLook(options: RadioLookOptions = {}) {
  const axis = useLookAxis();
  const on = () => !!read(options.checked);
  const disabled = () => !!read(options.disabled);
  return {
    get indicatorStyle(): ViewStyle {
      const size = axis.pointer ? 16 : 22;
      return {
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        borderColor: toneColor(
          read(options.invalid) ? "tone-danger" : on() ? "tone-primary" : "tone-border-control"
        ),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "background-color, border-color, box-shadow"),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled() || on()) return undefined;
      return { borderColor: toneColor("tone-border-hover") };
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
  return {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: toneColor(read(options.checked) ? "tone-primary" : "transparent"),
    opacity: read(options.checked) ? 1 : 0,
  };
}

export interface SwitchLookOptions {
  disabled?: Live<boolean | undefined>;
}

/** Switch look (`on` is the live checked value): sunk track, traveling knob. */
export function switchLook(on: Live<boolean>, options: SwitchLookOptions = {}) {
  const axis = useLookAxis();
  const checked = () => !!read(on);
  const disabled = () => !!read(options.disabled);
  const dims = () => {
    const w = 40;
    const h = 22;
    const pad = 2;
    const thumb = 18;
    return { w, h, pad, thumb, travel: w - 2 * pad - thumb };
  };
  return {
    get trackStyle(): ViewStyle {
      const d = dims();
      return {
        width: d.w,
        height: d.h,
        padding: d.pad,
        borderRadius: d.h / 2,
        borderWidth: 0,
        backgroundColor: toneColor(checked() ? "tone-control-accent" : "tone-switch-track"),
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
        backgroundColor: toneColor(checked() ? "tone-switch-thumb-checked" : "tone-neutral-0"),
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
