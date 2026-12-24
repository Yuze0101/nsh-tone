/**
 * Alert look: Tone's inline notice surface (`.tone-alert-surface`).
 *
 * Calm architectural paper: 1pt edge, 16pt continuous corners, `tone-bg-subtle`
 * fill (transparent for `outline`; semantic soft fill for `soft`) and 14/10pt
 * padding (14pt horizontal, 10pt vertical), 12pt gap between the content row
 * and trailing actions. Six tones share the same paper and differ only in icon
 * tint, destructive title + edge, and optional soft fills: neutral (muted
 * icon), info / success / ai (secondary icon), warning (warning icon + soft
 * border), destructive (danger icon + edge + danger-ink title, alone using
 * `tone-danger-border`/`tone-danger-soft`; `danger` aliases it). The content
 * row is a 10pt-gap row (top-aligned when both title and body exist); the
 * leading glyph is a 15pt box shifted down `(1.375em − 15) / 2` in multi-block
 * alerts. Title is 14pt/600 with heading tracking (−0.015em) and ink (danger
 * ink for destructive); body is 14pt/400 secondary ink at body leading
 * (`caption × leadingBody`), 2pt below the title.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  read,
  toneColor,
  useLookAxis,
  type Live,
} from "./common";

/** Semantic alert tone (`"destructive"` canonical; `"danger"` kept as a backward-compatible alias). */
export type ToneAlertTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "danger"
  | "ai";

export type ResolvedAlertTone = Exclude<ToneAlertTone, "danger">;
export type ToneAlertVariant = "default" | "outline" | "soft";

export interface AlertLookOptions {
  tone?: Live<ToneAlertTone | undefined>;
  variant?: Live<ToneAlertVariant | undefined>;
  /** More style on the alert surface (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

function resolveTone(tone: ToneAlertTone | undefined): ResolvedAlertTone {
  if (tone === "danger") return "destructive";
  return tone ?? "neutral";
}

export function alertLook(options: AlertLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const tone = (): ResolvedAlertTone => resolveTone(read(options.tone));
  const variant = (): ToneAlertVariant => read(options.variant) ?? "default";
  const caption = () => m.text.caption;
  const iconSize = 15;

  const borderToken = (): string => {
    const t = tone();
    const v = variant();
    if (t === "destructive") return "tone-danger-border";
    if (v === "soft") {
      if (t === "info") return "tone-info-border";
      if (t === "success") return "tone-success-border";
      if (t === "warning") return "tone-warning-border";
      if (t === "ai") return "tone-border-strong";
    }
    return "tone-border";
  };

  const fillToken = (): string | "transparent" => {
    if (variant() === "outline") return "transparent";
    if (variant() === "soft") {
      const t = tone();
      if (t === "info") return "tone-info-soft";
      if (t === "success") return "tone-success-soft";
      if (t === "warning") return "tone-warning-soft";
      if (t === "destructive") return "tone-danger-soft";
    }
    return "tone-bg-subtle";
  };

  return {
    get tone(): ResolvedAlertTone {
      return tone();
    },
    get variant(): ToneAlertVariant {
      return variant();
    },
    /** Surface: row, space-between, 14/10pt padding, gap 12, 16pt corners, 1pt semantic edge. */
    surfaceStyle(multiline: boolean): ViewStyle {
      const fill = fillToken();
      return {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: multiline ? "flex-start" : "center",
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: toneColor(borderToken()),
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
        backgroundColor: fill === "transparent" ? "transparent" : toneColor(fill),
        ...(read(options.style) ?? {}),
      };
    },
    /** Content row: 10pt gap between glyph and text column. */
    rowStyle(multiline: boolean): ViewStyle {
      return {
        flexDirection: "row",
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        gap: 10,
        alignItems: multiline ? "flex-start" : "center",
      };
    },
    /** Leading glyph box: 15×15, shifted down (1.375em − 15) / 2 in multi-block alerts. */
    iconWrapStyle(multiline: boolean): ViewStyle {
      return {
        width: iconSize,
        height: iconSize,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        marginTop: multiline ? Math.max(0, (caption() * 1.375 - iconSize) / 2) : 0,
      };
    },
    /** Leading glyph size: 15pt. */
    get iconSize(): number {
      return iconSize;
    },
    /** Leading glyph tint by tone. */
    iconTint(t: ToneAlertTone = tone()): string {
      const resolved = resolveTone(t);
      if (resolved === "neutral") return toneColor("tone-ink-muted");
      if (resolved === "warning") return toneColor("tone-warning");
      if (resolved === "destructive") return toneColor("tone-danger");
      return toneColor("tone-ink-secondary");
    },
    /** Text column: title + body stacked with a 2pt gap. */
    bodyWrapStyle(multiline: boolean): ViewStyle {
      return {
        flexDirection: "column",
        gap: 2,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        marginTop: multiline ? Math.max(0, (iconSize - caption() * 1.375) / 2) : 0,
      };
    },
    /** Title: 14pt/600, heading tracking, ink (danger ink for destructive). */
    titleStyle(t: ToneAlertTone = tone()): TextStyle {
      const resolved = resolveTone(t);
      return {
        fontSize: caption(),
        fontWeight: 600,
        lineHeight: caption() * 1.5,
        letterSpacing: -0.015 * caption(),
        color: toneColor(resolved === "destructive" ? "tone-danger-ink" : "tone-ink"),
      };
    },
    /** Body: 14pt/400 secondary ink at body leading (caption × leadingBody). */
    get bodyTextStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 400,
        lineHeight: caption() * m.leadingBody,
        color: toneColor("tone-ink-secondary"),
      };
    },
    /** Trailing group: action + dismiss, 6pt gap, non-shrinking. */
    get trailingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 };
    },
  };
}
