/**
 * Banner look: Tone's full-width page-level announcement strip (`.tone-banner`).
 *
 * An edge-to-edge horizontal bar: 1pt top and bottom edges, no corners, 16pt
 * horizontal padding, 6pt (`sm`) or 10pt (`md`) vertical padding, a 10pt gap
 * between the leading glyph and copy, and an 8pt column / 2pt row gap when the
 * title and body flow inline and wrap. The leading row is a 10pt-gap row
 * (`flexGrow: 1`, `flexShrink: 1`, `minWidth: 0`): a 15pt tone-tinted glyph
 * then a wrapping baseline row (`title` + body, 8pt column gap, 2pt row gap),
 * both 14pt (`caption`): title 600 at `1.45em` line height, body 400 at
 * `1.375em` (`leading-snug`). Trailing actions sit in an 8pt-gap non-shrinking
 * row. Three variants: `default` (subtle paper, neutral edge; destructive
 * swaps to the danger edge), `accent` (semantic soft fills + semantic edges;
 * neutral/ai `tone-bg-recessed` + `tone-border-strong`) and `solid`
 * (`tone-primary` fill / on-primary ink, destructive `tone-danger-solid` /
 * on-danger ink; transparent edge, body and glyph at 90%). Six tones
 * (`destructive` canonical, `danger` alias).
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  read,
  toneColor,
  toneNum,
  useLookAxis,
  type Live,
} from "./common";

/** Semantic banner tone (`"destructive"` canonical; `"danger"` kept as a backward-compatible alias). */
export type ToneBannerTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "danger"
  | "ai";

export type ResolvedBannerTone = Exclude<ToneBannerTone, "danger">;
export type ToneBannerVariant = "default" | "accent" | "solid";
export type ToneBannerSize = "sm" | "md";

export interface BannerLookOptions {
  tone?: Live<ToneBannerTone | undefined>;
  variant?: Live<ToneBannerVariant | undefined>;
  size?: Live<ToneBannerSize | undefined>;
  /** More style on the banner surface (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

function resolveTone(tone: ToneBannerTone | undefined): ResolvedBannerTone {
  if (tone === "danger") return "destructive";
  return tone ?? "neutral";
}

export function bannerLook(options: BannerLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const tone = (): ResolvedBannerTone => resolveTone(read(options.tone));
  const variant = (): ToneBannerVariant => read(options.variant) ?? "default";
  const size = (): ToneBannerSize => read(options.size) ?? "md";
  const caption = () => m.text.caption;
  const iconSize = 15;
  const solid = () => variant() === "solid";
  const stickyStyle = (): ViewStyle => ({
    position: "sticky",
    top: 0,
    zIndex: toneNum("tone-z-sticky"),
  });

  const borderToken = (): string => {
    const t = tone();
    if (solid()) return "transparent";
    if (t === "destructive") return "tone-danger-border";
    if (variant() === "accent") {
      if (t === "info") return "tone-info-border";
      if (t === "success") return "tone-success-border";
      if (t === "warning") return "tone-warning-border";
      if (t === "neutral" || t === "ai") return "tone-border-strong";
    }
    return "tone-border";
  };

  const fillToken = (): string => {
    const t = tone();
    if (solid()) return t === "destructive" ? "tone-danger-solid" : "tone-primary";
    if (variant() === "accent") {
      if (t === "info") return "tone-info-soft";
      if (t === "success") return "tone-success-soft";
      if (t === "warning") return "tone-warning-soft";
      if (t === "destructive") return "tone-danger-soft";
      return "tone-bg-recessed";
    }
    return "tone-bg-subtle";
  };

  const onToken = (): string => {
    const t = tone();
    return t === "destructive" ? "tone-ink-on-danger" : "tone-ink-on-primary";
  };

  return {
    get tone(): ResolvedBannerTone {
      return tone();
    },
    get variant(): ToneBannerVariant {
      return variant();
    },
    get size(): ToneBannerSize {
      return size();
    },
    /** Wrapper style when the banner is collapsible (sticky lifts the whole wrapper). */
    rootStyle(sticky: boolean): ViewStyle {
      return { width: "100%", ...(sticky ? stickyStyle() : {}) };
    },
    /**
     * Surface: full-width wrapping row (space-between, 16pt column gap,
     * 8pt row gap), 16pt horizontal and 6/10pt vertical padding, 1pt top and
     * bottom edges, no corners, variant fill and edge. Sticky applies to the
     * surface itself only when it isn't wrapped in a collapsible.
     */
    surfaceStyle(collapsible: boolean, sticky: boolean): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        columnGap: 16,
        rowGap: 8,
        paddingHorizontal: 16,
        paddingVertical: size() === "sm" ? 6 : 10,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: borderToken() === "transparent" ? "transparent" : toneColor(borderToken()),
        borderRadius: 0,
        backgroundColor: toneColor(fillToken()),
        ...(sticky && !collapsible ? stickyStyle() : {}),
        ...(read(options.style) ?? {}),
      };
    },
    /** Leading row: glyph + copy, 10pt gap, growing and shrinking. */
    get leadingStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
      };
    },
    /** Leading glyph box: 15×15, shrinks never; 90% on solid fills. */
    get iconWrapStyle(): ViewStyle {
      return {
        width: iconSize,
        height: iconSize,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        ...(solid() ? { opacity: 0.9 } : {}),
      };
    },
    /** Leading glyph size: 15pt. */
    get iconSize(): number {
      return iconSize;
    },
    /** Leading glyph tint by tone (on-color for solid fills). */
    iconTint(t: ToneBannerTone = tone()): string {
      if (solid()) return toneColor(onToken());
      const resolved = resolveTone(t);
      if (resolved === "neutral") return toneColor("tone-ink-muted");
      if (resolved === "warning") return toneColor("tone-warning");
      if (resolved === "destructive") return toneColor("tone-danger");
      return toneColor("tone-ink-secondary");
    },
    /** Copy group: title + body flowing inline and wrapping on a baseline. */
    get textGroupStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "baseline",
        columnGap: 8,
        rowGap: 2,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Title: 14pt/600 at 1.45em leading; ink (danger ink for destructive; on-color on solid). */
    titleStyle(t: ToneBannerTone = tone()): TextStyle {
      const resolved = resolveTone(t);
      return {
        fontSize: caption(),
        fontWeight: 600,
        lineHeight: caption() * 1.45,
        flexShrink: 1,
        minWidth: 0,
        maxWidth: "100%",
        color: toneColor(
          solid()
            ? onToken()
            : resolved === "destructive"
              ? "tone-danger-ink"
              : "tone-ink",
        ),
      };
    },
    /** Body: 14pt/400 at 1.375em leading (snug), secondary ink; 90% on solid. */
    get bodyTextStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 400,
        lineHeight: caption() * 1.375,
        flexShrink: 1,
        minWidth: 0,
        maxWidth: "100%",
        color: toneColor(solid() ? onToken() : "tone-ink-secondary"),
        ...(solid() ? { opacity: 0.9 } : {}),
      };
    },
    /** Trailing group: action + dismiss, 8pt gap, non-shrinking. */
    get trailingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 0 };
    },
    /** Dismiss glyph tint (custom child on solid fills; ghost ToneButton handles the rest). */
    get dismissTint(): string {
      return toneColor(solid() ? onToken() : "tone-ink");
    },
  };
}
