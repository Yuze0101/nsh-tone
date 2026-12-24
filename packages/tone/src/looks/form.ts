/**
 * Form and fieldset looks: the Tone form column (16pt gap, full width,
 * minWidth 0) and the grouped fieldset (plain or `card` surface: 16pt
 * radius, 1pt `tone-border` edge, `tone-bg-surface` fill, 16pt padding;
 * 15pt/600 heading-tracking legend with 2pt bottom margin, 13pt muted
 * description pulled up under the legend, 12pt inner stack; disabled dims
 * to 45%). Every colour is a `tone-*` token.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";

export type ToneFormValidationMode = "onSubmit" | "onBlur" | "onChange";
export type ToneFieldsetVariant = "plain" | "card";

export interface FormLookOptions {
  /** Extra style on the form column. */
  style?: Live<ViewStyle | undefined>;
}

export interface FieldsetLookOptions {
  /** `plain` (default; no frame) or `card` (surface, 1pt border, 16pt radius and padding). */
  variant?: Live<ToneFieldsetVariant | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Extra style on the fieldset root. */
  style?: Live<ViewStyle | undefined>;
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function formLook(options: FormLookOptions = {}) {
  return {
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "column",
        alignItems: "stretch",
        gap: 16,
        width: "100%",
        minWidth: 0,
        ...read(options.style),
      };
    },
  };
}

export function fieldsetLook(options: FieldsetLookOptions = {}) {
  const axis = useLookAxis();
  const variant = () => (read(options.variant, "plain") ?? "plain") as ToneFieldsetVariant;
  const disabled = () => !!read(options.disabled);
  const m = () => axis.metrics();
  return {
    get rootStyle(): ViewStyle {
      const metrics = m();
      const card = variant() === "card";
      return {
        flexDirection: "column",
        alignItems: "stretch",
        gap: 12,
        minWidth: 0,
        margin: 0,
        padding: 0,
        borderWidth: 0,
        ...(card
          ? {
              borderRadius: metrics.radii.lg,
              borderWidth: 1,
              borderCurve: "continuous",
              borderColor: toneColor("tone-border"),
              backgroundColor: toneColor("tone-bg-surface"),
              padding: 16,
            }
          : {}),
        ...(disabled() ? { opacity: 0.45 } : {}),
        ...read(options.style),
      } as ViewStyle;
    },
    get legendStyle(): TextStyle {
      const metrics = m();
      const font = metrics.text.base;
      return {
        fontSize: font,
        fontWeight: metrics.weights.semibold,
        lineHeight: round(font * metrics.leadingBody),
        letterSpacing: round(font * -0.015, 3),
        color: toneColor("tone-ink"),
        marginBottom: 2,
      };
    },
    descriptionStyle(underLegend = true): TextStyle {
      const metrics = m();
      const font = metrics.text.sm;
      return {
        fontSize: font,
        lineHeight: round(font * 1.625),
        color: toneColor("tone-ink-muted"),
        marginTop: underLegend ? -8 : 0,
      };
    },
    get innerStyle(): ViewStyle {
      return { flexDirection: "column", alignItems: "stretch", gap: 12, minWidth: 0 };
    },
  };
}
