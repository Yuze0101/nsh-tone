/**
 * Spinner look: circular rotating ring (track at 22% tint, leading arc in the
 * tone) in three sizes (14 / 18 / 24pt) or an explicit diameter, eight tints
 * (primary, accent, muted, success, warning, danger, info, ai) and a label
 * beside or below it.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { alphaOf, read, toneColor, useLookAxis, type Live } from "./common";

export type ToneSpinnerSize = "sm" | "md" | "lg";
export type ToneSpinnerTone = "primary" | "accent" | "muted" | "success" | "warning" | "danger" | "info" | "ai";

export interface SpinnerLookOptions {
  size?: Live<ToneSpinnerSize | number | undefined>;
  tone?: Live<ToneSpinnerTone | undefined>;
}

const SPINNER_SIZES: Record<ToneSpinnerSize, number> = { sm: 14, md: 18, lg: 24 };

export function spinnerDiameter(size: Live<ToneSpinnerSize | number | undefined> | undefined): number {
  const raw = read(size, "md");
  if (typeof raw === "number") return Number.isFinite(raw) && raw > 0 ? Math.max(8, raw) : SPINNER_SIZES.md;
  return SPINNER_SIZES[(raw ?? "md") as ToneSpinnerSize] ?? SPINNER_SIZES.md;
}

export function spinnerLook(options: SpinnerLookOptions = {}) {
  const axis = useLookAxis();
  const diameter = () => spinnerDiameter(options.size);
  const thickness = () => Math.max(2, Math.round(diameter() / 8));
  const tint = () => {
    const tone = (read(options.tone, "primary") ?? "primary") as ToneSpinnerTone;
    switch (tone) {
      case "primary":
        return toneColor("tone-ink");
      case "accent":
        return toneColor("tone-accent-solid");
      case "muted":
        return toneColor("tone-ink-muted");
      default:
        return toneColor(`tone-${tone}-ink`);
    }
  };
  return {
    get diameter(): number {
      return diameter();
    },
    get thickness(): number {
      return thickness();
    },
    get ringStyle(): ViewStyle {
      const d = diameter();
      const t = thickness();
      return {
        width: d,
        height: d,
        borderRadius: d / 2,
        borderWidth: t,
        borderColor: alphaOf(tint(), 0.22),
        borderTopColor: tint(),
      };
    },
    get labelStyle(): TextStyle {
      const d = diameter();
      return {
        fontSize: d <= 14 ? 12 : d <= 20 ? 13 : 15,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
      };
    },
    get labelGap(): number {
      return diameter() <= 14 ? 6 : 8;
    },
  };
}
