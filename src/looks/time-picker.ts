/**
 * TimePicker look: Tone's recessed time-field well around `nsh/base`
 * `TimeField` segments — clock icon slot, 32/36/42pt frame heights, focus
 * ring/danger states, token-class segments with a primary focused pill and
 * muted `:` separators. No colour literals.
 */
import type { TextStyle, ViewStyle } from "nsh";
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

export type ToneTimePickerSize = "sm" | "md" | "lg";

export interface TimePickerLookOptions {
  size?: Live<ToneTimePickerSize | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Extra style on the frame around icon/segments. */
  style?: Live<ViewStyle | undefined>;
}

interface TimePickerDims {
  height: number;
  padX: number;
  icon: number;
  font: number;
  lineHeight: number;
  segMin: number;
}

function dimensions(axis: ReturnType<typeof useLookAxis>, size: ToneTimePickerSize): TimePickerDims {
  const m = axis.metrics();
  const height = size === "sm" ? m.controlHSm : size === "lg" ? m.controlHLg : m.controlHMd;
  const font = size === "sm" ? m.text.sm : size === "lg" ? m.text.base : m.text.sm + 1;
  return {
    height,
    padX: size === "sm" ? 10 : 12,
    icon: size === "sm" ? 14 : size === "lg" ? 18 : 16,
    font,
    lineHeight: size === "lg" ? 20 : 18,
    segMin: size === "sm" ? 18 : size === "lg" ? 24 : 22,
  };
}

/** Tone time-picker look for `ToneTimePicker` wrapping `nsh/base` `TimeField`. */
export function timePickerLook(options: TimePickerLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => read(options.size, "md") as ToneTimePickerSize;
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);
  const m = () => axis.metrics();

  return {
    /** Frame around the clock icon and the segment row. */
    get style(): ViewStyle {
      const d = dimensions(axis, size());
      return {
        height: d.height,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: d.padX,
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(invalid() ? "tone-danger" : "tone-border-control"),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "border-color, box-shadow, background-color"),
        ...(disabled() ? { opacity: 0.5 } : {}),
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
    get iconSize(): number {
      return dimensions(axis, size()).icon;
    },
    get iconTint(): string {
      if (disabled()) return toneColor("tone-ink-disabled");
      return toneColor(invalid() ? "tone-danger" : "tone-ink-muted");
    },
    /** TimeField row: fills the rest of the frame after the icon. */
    get fieldStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        flexGrow: 1,
        flexShrink: 1,
        gap: 2,
      };
    },
    /** Segment boxes: primary pill on the focused selected segment. */
    get segmentClass(): string {
      return "group items-center justify-center rounded-sm focus:bg-tone-primary disabled:opacity-45";
    },
    get segmentStyle(): TextStyle {
      const d = dimensions(axis, size());
      return {
        minWidth: d.segMin,
        height: 26,
        paddingHorizontal: 3,
      };
    },
    get segmentTextClass(): string {
      return "text-tone-ink group-focus:text-tone-ink-on-primary";
    },
    get segmentTextStyle(): TextStyle {
      const d = dimensions(axis, size());
      return {
        fontSize: d.font,
        fontWeight: 500,
        lineHeight: d.lineHeight,
        textAlign: "center",
        fontVariant: ["tabular-nums"],
      };
    },
    get separatorStyle(): TextStyle {
      const d = dimensions(axis, size());
      return {
        fontSize: d.font,
        fontWeight: 500,
        lineHeight: d.lineHeight,
        color: toneColor("tone-ink-muted"),
      };
    },
  };
}
