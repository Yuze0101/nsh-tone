/**
 * Rating look: Tone's `ToneRating` (monochrome-first 1.5pt geometric star or
 * circle rating). Fixed glyph sizes sm 16 / md 20 / lg 26; each item is a
 * square press target (32pt with a pointer, 40pt on touch (min), radius
 * `radii.sm` 6) with a tone ink colour (default ink, accent accent,
 * warning warning); disabled dims the group to 45%; invalid draws a 1pt
 * danger edge (always present as transparent to avoid layout shift). Values
 * and labels sit 10pt beside the glyphs in 13pt type (value semibold ink
 * tabular, `/ max` and tier label muted; label reserves an approximate
 * min-width from the longest label). The error row is 13pt medium danger
 * ink with a 12pt alert icon. Colours are `tone-*` tokens only.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  pressTransition,
  read,
  toneColor,
  useLookAxis,
  type Live,
} from "./common";

export type ToneRatingSize = "sm" | "md" | "lg";
export type ToneRatingShape = "star" | "circle";
export type ToneRatingTone = "default" | "accent" | "warning";

export const RATING_SIZE_PX: Record<ToneRatingSize, number> = { sm: 16, md: 20, lg: 26 };

export const RATING_TONE_TOKEN: Record<ToneRatingTone, string> = {
  default: "tone-ink",
  accent: "tone-accent",
  warning: "tone-warning",
};

/** Tone's max clamp (1..10, integer; default 5 for non-finite input). */
export function safeRatingMax(max: number | undefined): number {
  const n = typeof max === "number" && Number.isFinite(max) ? Math.floor(max) : 5;
  return Math.max(1, Math.min(10, n));
}

/** Clamp a score into `0..max`, snapping to 0.5 steps when `allowHalf`. */
export function clampRatingScore(value: number | undefined, max: number, allowHalf: boolean): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  const clamped = Math.min(max, Math.max(0, value));
  return allowHalf ? Math.round(clamped * 2) / 2 : Math.round(clamped);
}

export interface RatingLookOptions {
  size?: Live<ToneRatingSize | undefined>;
  tone?: Live<ToneRatingTone | undefined>;
  interactive?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  error?: Live<boolean | undefined>;
  labels?: Live<ReadonlyArray<string> | undefined>;
  /** More style on the root column (margin, flex, alignSelf). */
  style?: Live<ViewStyle | undefined>;
}

const round = (n: number, digits = 2) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

export function ratingLook(options: RatingLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const size = (): ToneRatingSize => (read(options.size, "md") ?? "md") as ToneRatingSize;
  const tone = (): ToneRatingTone => (read(options.tone, "default") ?? "default") as ToneRatingTone;
  const interactive = () => !!read(options.interactive);
  const disabled = () => !!read(options.disabled);
  const error = () => !!read(options.error);
  const px = () => RATING_SIZE_PX[size()] ?? 20;
  const reduced = () => axis.motion.state().reduced;
  const touch = () => !axis.pointer;
  const itemSize = () => Math.max(touch() ? 40 : 32, px() + 8);
  const labelLineHeight = () => round((m().text.sm ?? 13) * 1.35, 2);
  const labelMinWidth = () => {
    const labels = read(options.labels);
    if (!labels || labels.length === 0) return 0;
    const longest = labels.reduce((n, label) => Math.max(n, [...label].length), 0);
    return Math.round(longest * (m().text.sm ?? 13) * 0.56);
  };

  return {
    get rootStyle(): ViewStyle {
      return {
        alignSelf: "flex-start",
        flexDirection: "column",
        gap: 4,
        minWidth: 0,
        ...(read(options.style) ?? {}),
      };
    },
    get rowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 10 };
    },
    get groupStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        borderRadius: m().radii.sm,
        borderWidth: 1,
        borderColor: error() ? toneColor("tone-danger") : "transparent",
        ...(disabled() ? { opacity: 0.45 } : {}),
      };
    },
    get glyphSize(): number {
      return px();
    },
    get tint(): string {
      return toneColor(RATING_TONE_TOKEN[tone()] ?? "tone-ink");
    },
    get itemSize(): number {
      return itemSize();
    },
    get itemStyle(): ViewStyle {
      const side = itemSize();
      return {
        width: side,
        height: side,
        borderRadius: m().radii.sm,
        padding: 4,
        alignItems: "center",
        justifyContent: "center",
        cursor: interactive() ? "pointer" : "not-allowed",
        ...pressTransition(axis),
      };
    },
    get itemHoverStyle(): ViewStyle | undefined {
      if (!interactive() || reduced()) return undefined;
      return { scale: 1.14 };
    },
    get itemActiveStyle(): ViewStyle | undefined {
      if (!interactive() || reduced()) return undefined;
      return { scale: 0.92 };
    },
    get itemFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get readOnlyGlyphStyle(): ViewStyle {
      return { padding: 2, alignItems: "center", justifyContent: "center" };
    },
    get valueRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6 };
    },
    get valueGroupStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center" };
    },
    get valueStyle(): TextStyle {
      const font = m().text.sm ?? 13;
      return {
        fontSize: font,
        fontWeight: 600,
        lineHeight: round(font * m().leadingNormal),
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
      };
    },
    get maxStyle(): TextStyle {
      const font = m().text.sm ?? 13;
      return {
        fontSize: font,
        fontWeight: 400,
        lineHeight: round(font * m().leadingNormal),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    get labelWrapStyle(): ViewStyle {
      const width = labelMinWidth();
      return {
        flexDirection: "row",
        alignItems: "center",
        ...(width > 0 ? { minWidth: width } : {}),
        minHeight: labelLineHeight(),
      };
    },
    get labelStyle(): TextStyle {
      const font = m().text.sm ?? 13;
      return {
        fontSize: font,
        fontWeight: 500,
        lineHeight: labelLineHeight(),
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    get errorRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingTop: 4,
        maxWidth: "100%",
      };
    },
    get errorTextStyle(): TextStyle {
      const font = m().text.sm ?? 13;
      return {
        fontSize: font,
        fontWeight: 500,
        lineHeight: round(font * m().leadingNormal),
        color: toneColor("tone-danger-ink"),
        flexShrink: 1,
      };
    },
  };
}
