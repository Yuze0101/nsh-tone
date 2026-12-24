/**
 * Font size control look: Tone UI's base font-size switcher (13 / 14 / 15 /
 * 16px steps). The segmented variant reuses the toggle-group track; the
 * stepper variant is a recessed pill with 2pt padding, a `tone-border` edge
 * and `tone-bg-subtle` fill, 28pt ghost A- / A+ buttons (12pt semibold
 * labels), a 40pt minimum tabular `Npx` readout in 13pt medium `tone-ink`,
 * and 4pt gaps. Colours are `tone-*` tokens only.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";

export type ToneFontSizeStep = 13 | 14 | 15 | 16;

/** Tone's default font-size steps in pixels. */
export const FONT_SIZE_STEPS: readonly ToneFontSizeStep[] = [13, 14, 15, 16];

export interface FontSizeControlLookOptions {
  disabled?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function fontSizeControlLook(options: FontSizeControlLookOptions = {}) {
  const axis = useLookAxis();
  return {
    get stepperGroupStyle(): ViewStyle {
      const m = axis.metrics();
      return {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 4,
        padding: 2,
        borderRadius: m.radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        ...(read(options.style) ?? {}),
      };
    },
    get stepperButtonStyle(): ViewStyle {
      return { width: 28, height: 28, minWidth: 28 };
    },
    get stepperLabelStyle(): TextStyle {
      return {
        fontSize: axis.metrics().text.xs,
        fontWeight: 600,
        color: toneColor("tone-ink-secondary"),
      };
    },
    get stepperReadoutStyle(): TextStyle {
      return {
        minWidth: 40,
        textAlign: "center",
        fontSize: axis.metrics().text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
      };
    },
  };
}
