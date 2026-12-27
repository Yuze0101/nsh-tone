/**
 * Kbd look: raised keycaps for keyboard shortcuts. Three variants (keycap,
 * outline, flat) across three sizes (18 / 22 / 26pt), using theme surface,
 * border and ink tokens with the app's kbd font role (`font-kbd`).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";

export type ToneKbdVariant = "keycap" | "outline" | "flat" | "plain";
export type ToneKbdSize = "sm" | "md" | "lg";

export interface KbdLookOptions {
  variant?: Live<ToneKbdVariant | undefined>;
  size?: Live<ToneKbdSize | undefined>;
}

interface KbdSizeSpec {
  height: number;
  minWidth: number;
  paddingHorizontal: number;
  fontSize: number;
}

const KBD_SIZES: Record<ToneKbdSize, KbdSizeSpec> = {
  sm: { height: 18, minWidth: 18, paddingHorizontal: 5, fontSize: 11 },
  md: { height: 22, minWidth: 22, paddingHorizontal: 6, fontSize: 12 },
  lg: { height: 26, minWidth: 26, paddingHorizontal: 8, fontSize: 13 },
};

export function kbdLook(options: KbdLookOptions = {}) {
  const axis = useLookAxis();
  const variant = () => (read(options.variant, "keycap") ?? "keycap") as ToneKbdVariant;
  const size = () => KBD_SIZES[(read(options.size, "md") ?? "md") as ToneKbdSize] ?? KBD_SIZES.md;
  return {
    get capStyle(): ViewStyle {
      const s = size();
      const base: ViewStyle = {
        height: s.height,
        minWidth: s.minWidth,
        paddingHorizontal: s.paddingHorizontal,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: axis.metrics().radii.sm,
        borderCurve: "continuous",
      };
      if (variant() === "plain") {
        // Tone's `plain` (ToneKbd variant): no chrome at all — transparent, unmounted text of the kbd role, faint ink.
        return {
          height: "auto",
          minWidth: 0,
          paddingHorizontal: 0,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        };
      }
      if (variant() === "flat") {
        return { ...base, backgroundColor: toneColor("tone-bg-muted") };
      }
      if (variant() === "outline") {
        return { ...base, borderWidth: 1, borderColor: toneColor("tone-border-strong") };
      }
      return {
        ...base,
        backgroundColor: toneColor("tone-bg-card"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        boxShadow: toneFinishes().elevation.shadowXs,
      };
    },
    get textStyle(): TextStyle {
      const s = size();
      return {
        fontSize: s.fontSize,
        fontWeight: 500,
        color: toneColor(
          variant() === "plain"
            ? "tone-ink-faint"
            : variant() === "flat"
              ? "tone-ink-muted"
              : "tone-ink-secondary"
        ),
        fontVariant: ["tabular-nums"],
      };
    },
    get separatorStyle(): TextStyle {
      return {
        fontSize: 11,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
      };
    },
    get gap(): number {
      return size().height <= 18 ? 3 : 4;
    },
  };
}
