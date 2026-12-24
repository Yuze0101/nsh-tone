/**
 * Label look: typographic labels with three sizes, muted/disabled/invalid
 * ink states, and the required star / optional note marks.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";

export type ToneLabelSize = "sm" | "md" | "lg";
export type ToneLabelTone = "default" | "muted";

export interface LabelLookOptions {
  size?: Live<ToneLabelSize | undefined>;
  tone?: Live<ToneLabelTone | undefined>;
  disabled?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
}

interface LabelSizeSpec {
  fontSize: number;
  fontWeight: number;
}

const LABEL_SIZES: Record<ToneLabelSize, LabelSizeSpec> = {
  sm: { fontSize: 12, fontWeight: 500 },
  md: { fontSize: 13, fontWeight: 500 },
  lg: { fontSize: 15, fontWeight: 600 },
};

export function labelLook(options: LabelLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => {
    const raw = read(options.size, "md") ?? "md";
    return LABEL_SIZES[raw as ToneLabelSize] ?? LABEL_SIZES.md;
  };
  const disabled = () => !!read(options.disabled);
  const invalid = () => !!read(options.invalid);
  return {
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "baseline",
        alignSelf: "flex-start",
        maxWidth: "100%",
        gap: 2,
      };
    },
    get textStyle(): TextStyle {
      const s = size();
      const color = disabled()
        ? toneColor("tone-ink-disabled")
        : invalid()
          ? toneColor("tone-danger-ink")
          : read(options.tone) === "muted"
            ? toneColor("tone-ink-muted")
            : toneColor("tone-ink");
      return {
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
        color,
      };
    },
    get requiredStyle(): TextStyle {
      const s = size();
      return {
        fontSize: s.fontSize,
        fontWeight: 500,
        color: toneColor(disabled() ? "tone-ink-disabled" : "tone-danger"),
        flexShrink: 0,
      };
    },
    get optionalStyle(): TextStyle {
      const s = size();
      return {
        fontSize: s.fontSize,
        fontWeight: 400,
        color: toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted"),
        flexShrink: 0,
      };
    },
  };
}
