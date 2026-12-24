/**
 * Tag input looks: the Tone recessed field surface that wraps tag chips and
 * a borderless inline input (sm 32 / md 36 / lg 42pt minimums, 10pt radius,
 * 1pt edge, trough, accent focus-within halo, danger invalid edge/halo,
 * disabled fill), checklist-sized chips (13pt/500, 24pt tall, 10pt
 * concentric corners, idle subtle fill vs danger-soft while armed for
 * Backspace), the 16pt remove button, the 12pt max-count readout and the
 * inline danger error row.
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

export type ToneTagInputSize = "sm" | "md" | "lg";

export interface TagInputLookOptions {
  size?: Live<ToneTagInputSize | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Extra style on the field surface. */
  style?: Live<ViewStyle | undefined>;
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function tagInputLook(options: TagInputLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => (read(options.size, "md") ?? "md") as ToneTagInputSize;
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);
  const m = () => axis.metrics();
  const minHeight = () => {
    const metrics = m();
    switch (size()) {
      case "sm":
        return metrics.controlHSm;
      case "lg":
        return metrics.controlHLg;
      default:
        return metrics.controlHMd;
    }
  };

  return {
    get rootStyle(): ViewStyle {
      return { flexDirection: "column", width: "100%", minWidth: 0 };
    },
    get style(): ViewStyle {
      const metrics = m();
      const off = disabled();
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 6,
        width: "100%",
        minWidth: 0,
        minHeight: minHeight(),
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: metrics.radii.md,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor(off ? "tone-border" : invalid() ? "tone-danger" : "tone-border-control"),
        backgroundColor: toneColor(off ? "tone-bg-disabled" : "tone-bg-input"),
        boxShadow: toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "border-color, box-shadow, background-color"),
        ...read(options.style),
      } as ViewStyle;
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled() || invalid()) return undefined;
      return { borderColor: toneColor("tone-border-hover") };
    },
    get focusWithinStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      if (invalid()) {
        return { borderColor: toneColor("tone-danger"), boxShadow: dangerFocusRing() };
      }
      return { borderColor: toneColor("tone-control-accent"), boxShadow: inputFocusRing() };
    },
    get focusStyle(): ViewStyle | undefined {
      return this.focusWithinStyle;
    },
    chipStyle(armed: Live<boolean | undefined> = false): ViewStyle {
      const on = () => !!read(armed);
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        maxWidth: "100%",
        minWidth: 0,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: m().radiusConcentric,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor(on() ? "tone-danger" : "tone-border"),
        backgroundColor: toneColor(on() ? "tone-danger-soft" : "tone-bg-subtle"),
        ...transitionStyle(axis, "background-color, border-color, box-shadow, transform"),
      } as ViewStyle;
    },
    chipTextStyle(armed: Live<boolean | undefined> = false): TextStyle {
      const on = () => !!read(armed);
      const fontSize = m().text.sm;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: round(fontSize * 1.4),
        numberOfLines: 1,
        color: toneColor(on() ? "tone-danger-ink" : "tone-ink"),
      };
    },
    get removeStyle(): ViewStyle {
      return {
        width: 16,
        height: 16,
        minWidth: 16,
        minHeight: 16,
        paddingHorizontal: 0,
        paddingVertical: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        backgroundColor: "transparent",
      };
    },
    get removeFocusVisibleStyle(): ViewStyle {
      return { boxShadow: inputFocusRing() };
    },
    get removeDisabledStyle(): ViewStyle {
      return { opacity: 1 };
    },
    get removeHitSlop(): number | undefined {
      return axis.pointer ? undefined : 8;
    },
    get inputStyle(): InputStyle {
      const metrics = m();
      const pointer = axis.pointer;
      const fontSize = pointer ? metrics.text.caption : 16;
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 88,
        height: pointer ? 20 : 24,
        paddingStart: 0,
        paddingEnd: 0,
        paddingTop: 0,
        paddingBottom: 0,
        borderWidth: 0,
        borderRadius: 0,
        backgroundColor: "transparent",
        fontSize,
        color: toneColor(disabled() ? "tone-ink-disabled" : "tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
        caretColor: toneColor("tone-control-accent"),
      } as InputStyle;
    },
    get countStyle(): TextStyle {
      const metrics = m();
      return {
        marginStart: "auto",
        flexShrink: 0,
        fontSize: metrics.text.xs,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
      };
    },
    get errorRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, paddingTop: 4 };
    },
    get errorTextStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.sm,
        fontWeight: 500,
        lineHeight: round(metrics.text.sm * 1.45),
        color: toneColor("tone-danger-ink"),
      };
    },
    get liveStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        left: 0,
        width: 1,
        height: 1,
        overflow: "hidden",
      };
    },
    get liveTextStyle(): TextStyle {
      return { numberOfLines: 1 };
    },
  };
}
