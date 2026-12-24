/**
 * OTP-input look (Tone one-time-code cells).
 *
 * `otpInputLook` styles `nsh/base` `OtpInput`: the group row and gaps, each
 * cell's size/radius/typography/inset trough, token state classes for the
 * active cell (`focus:`) and filled cells (`data-filled:`), invalid borders,
 * and the blinking caret colour. The base field itself is transparent and
 * owns typing, paste/autofill, masking and focus.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type ToneOtpInputSize = "sm" | "md" | "lg";

export interface OtpInputLookOptions {
  /** Cell size: sm 34×40, md 40×48 (default), lg 48×56. */
  size?: Live<ToneOtpInputSize | undefined>;
  /** Danger cell borders (error). */
  invalid?: Live<boolean | undefined>;
  /** Root dims to 50% when disabled. */
  disabled?: Live<boolean | undefined>;
  /** Extra style merged over the input root. */
  style?: Live<ViewStyle | undefined>;
}

interface OtpDimensions {
  cellWidth: number;
  cellHeight: number;
  radius: number;
  font: number;
  cellGap: number;
  groupGap: number;
  caretHeight: number;
}

function dimensions(axis: ReturnType<typeof useLookAxis>, size: ToneOtpInputSize): OtpDimensions {
  const m = axis.metrics();
  const cellWidth = size === "sm" ? 34 : size === "lg" ? 48 : 40;
  const cellHeight = size === "sm" ? 40 : size === "lg" ? 56 : 48;
  const font = size === "sm" ? m.text.xl : size === "lg" ? m.text["2xl"] : m.text["xl-plus"];
  const cellGap = size === "sm" ? 6 : size === "lg" ? 10 : 8;
  return {
    cellWidth,
    cellHeight,
    radius: m.radii.md,
    font,
    cellGap,
    groupGap: cellGap + 4,
    caretHeight: Math.round(font * 1.05),
  };
}

/** Tone OTP look for `ToneOtpInput` wrapping `nsh/base` `OtpInput`. */
export function otpInputLook(options: OtpInputLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => read(options.size, "md") as ToneOtpInputSize;
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);

  return {
    get style(): ViewStyle {
      const d = dimensions(axis, size());
      return {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "nowrap",
        gap: d.groupGap,
        opacity: disabled() ? 0.5 : 1,
        ...read(options.style),
      };
    },
    get groupStyle(): ViewStyle {
      const d = dimensions(axis, size());
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: d.cellGap,
      };
    },
    get cellStyle(): TextStyle {
      const d = dimensions(axis, size());
      return {
        width: d.cellWidth,
        height: d.cellHeight,
        borderRadius: d.radius,
        borderWidth: 1,
        borderCurve: "continuous",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: toneFinishes().elevation.inputTrough,
        fontSize: d.font,
        fontWeight: 600,
        lineHeight: d.font,
        color: toneColor("tone-ink"),
        textAlign: "center",
        fontVariant: ["tabular-nums"],
        ...transitionStyle(axis, "border-color, background-color, outline-color"),
      };
    },
    get cellClass(): string {
      if (invalid()) {
        return "border-tone-danger bg-tone-bg-input data-filled:border-tone-danger data-filled:bg-tone-bg-subtle focus:border-tone-danger focus:bg-tone-bg-surface focus:outline-2 focus:outline-offset-1 focus:outline-tone-danger/45";
      }
      return "border-tone-border-control bg-tone-bg-input data-filled:border-tone-border-strong data-filled:bg-tone-bg-subtle focus:border-tone-control-accent focus:bg-tone-bg-surface focus:outline-2 focus:outline-offset-1 focus:outline-tone-control-accent/35";
    },
    get caretStyle(): ViewStyle {
      const d = dimensions(axis, size());
      return {
        width: 2,
        height: d.caretHeight,
        borderRadius: 1,
        backgroundColor: toneColor(invalid() ? "tone-danger" : "tone-control-accent"),
      };
    },
  };
}
