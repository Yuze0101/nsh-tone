/**
 * Badge look: compact status/count pills in three variants (soft, solid,
 * outline), seven tones (neutral, accent, success, warning, danger, info,
 * ai), three sizes and pill/rounded shapes. Every colour comes from theme
 * tokens (semantic ink / border / solid / on-colour pairs, with translucent
 * soft fills derived through `alphaOf`).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { alphaOf, read, toneColor, useLookAxis, type Live } from "./common";

export type ToneBadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "ai";
export type ToneBadgeVariant = "soft" | "solid" | "outline";
export type ToneBadgeSize = "sm" | "md" | "lg";
export type ToneBadgeShape = "pill" | "rounded";

export interface BadgeLookOptions {
  tone?: Live<ToneBadgeTone | undefined>;
  variant?: Live<ToneBadgeVariant | undefined>;
  size?: Live<ToneBadgeSize | undefined>;
  shape?: Live<ToneBadgeShape | undefined>;
}

interface SizeSpec {
  height: number;
  paddingHorizontal: number;
  fontSize: number;
  gap: number;
  dot: number;
  icon: number;
}

const SIZES: Record<ToneBadgeSize, SizeSpec> = {
  sm: { height: 18, paddingHorizontal: 6, fontSize: 11, gap: 3, dot: 5, icon: 12 },
  md: { height: 22, paddingHorizontal: 8, fontSize: 12, gap: 4, dot: 6, icon: 14 },
  lg: { height: 26, paddingHorizontal: 10, fontSize: 13, gap: 5, dot: 6, icon: 16 },
};

function inkToken(tone: ToneBadgeTone): string {
  switch (tone) {
    case "neutral":
      return "tone-ink-secondary";
    case "accent":
      return "tone-accent-ink";
    default:
      return `tone-${tone}-ink`;
  }
}

function borderToken(tone: ToneBadgeTone): string {
  switch (tone) {
    case "neutral":
      return "tone-border";
    case "accent":
      return "tone-accent-border";
    default:
      return `tone-${tone}-border`;
  }
}

function solidTokens(tone: ToneBadgeTone): [backgroundColor: string, color: string] {
  switch (tone) {
    case "neutral":
      return [toneColor("tone-primary"), toneColor("tone-ink-on-primary")];
    case "accent":
      return [toneColor("tone-accent-solid"), toneColor("tone-ink-on-accent")];
    default:
      return [toneColor(`tone-${tone}-solid`), toneColor(`tone-ink-on-${tone}`)];
  }
}

export function badgeLook(options: BadgeLookOptions = {}) {
  const axis = useLookAxis();
  const tone = () => (read(options.tone, "neutral") ?? "neutral") as ToneBadgeTone;
  const variant = () => (read(options.variant, "soft") ?? "soft") as ToneBadgeVariant;
  const sizeKey = () => (read(options.size, "md") ?? "md") as ToneBadgeSize;
  const size = () => SIZES[sizeKey()] ?? SIZES.md;
  const shape = () => (read(options.shape, "pill") ?? "pill") as ToneBadgeShape;

  const ink = () => {
    if (variant() === "solid") return solidTokens(tone())[1];
    return toneColor(inkToken(tone()));
  };
  const background = () => {
    if (variant() === "solid") return solidTokens(tone())[0];
    if (variant() === "outline") return undefined;
    if (tone() === "neutral") return toneColor("tone-bg-muted");
    const source = tone() === "accent" ? toneColor("tone-accent-solid") : toneColor(inkToken(tone()));
    return alphaOf(source, 0.12);
  };
  const border = () => {
    if (variant() === "solid") return undefined;
    return toneColor(borderToken(tone()));
  };

  return {
    get style(): ViewStyle {
      const s = size();
      return {
        height: s.height,
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: s.gap,
        paddingHorizontal: s.paddingHorizontal,
        borderRadius: shape() === "pill" ? 9999 : axis.metrics().radii.sm,
        borderWidth: variant() === "solid" ? 0 : 1,
        borderColor: border(),
        backgroundColor: background(),
      };
    },
    get textStyle(): TextStyle {
      const s = size();
      return {
        fontSize: s.fontSize,
        fontWeight: 600,
        color: ink(),
        fontVariant: ["tabular-nums"],
      };
    },
    get ink(): string {
      return ink();
    },
    get dotSize(): number {
      return size().dot;
    },
    get iconSize(): number {
      return size().icon;
    },
  };
}
