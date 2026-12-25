/**
 * Status view look: Tone's borderless empty/error well (`.tone-status-view` /
 * `.tone-empty-well`) on calm paper.
 *
 * Root: centred column, 24pt horizontal / 40pt vertical padding (16/24 when
 * compact), 16pt continuous corners, 1pt-less border, `tone-bg-subtle` fill.
 * Children stack without a gap and carry Tone's margins: a 96×64 illustration
 * (12pt below) or a 36×36 compact icon box (10pt below, 22pt secondary glyph),
 * optional mono 13pt/500 muted code (4pt below, tabular), 15pt/600 tracked ink
 * title, 14pt/400 muted description at body leading (6pt above, max 384pt,
 * centred), an optional secondary trace button (12pt above) and an optional
 * wrapping centred action row (16pt above, 8pt gap).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";
import { buttonGlyph, buttonLabel } from "./button";

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export interface StatusViewLookOptions {
  compact?: Live<boolean | undefined>;
  /** More style on the root well (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

export function statusViewLook(options: StatusViewLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const compact = () => !!read(options.compact);
  const caption = () => m.text.caption;
  const base = () => m.text.base;
  const sm = () => m.text.sm;
  const xs = () => m.text.xs;
  const glyph = buttonGlyph("primary", { size: "sm" });
  const primaryLabel = buttonLabel("primary", { size: "sm" });

  return {
    get compact(): boolean {
      return compact();
    },
    /** Root well: centred column, 16/24 (compact) or 24/40 padding, 16pt continuous corners. */
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: compact() ? 16 : 24,
        paddingVertical: compact() ? 24 : 40,
        borderWidth: 0,
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
        backgroundColor: toneColor("tone-bg-subtle"),
        gap: 0,
        ...(read(options.style) ?? {}),
      };
    },
    /** Illustration slot: 96×64 Canvas, 12pt below. */
    get illustrationWrapStyle(): ViewStyle {
      return { marginBottom: 12, alignItems: "center", justifyContent: "center", flexShrink: 0 };
    },
    get illustrationStyle(): ViewStyle {
      return { width: 96, height: 64, flexShrink: 0 };
    },
    /** Compact icon box: 36×36 centred, 10pt below, non-shrinking. */
    get iconWrapStyle(): ViewStyle {
      return {
        width: 36,
        height: 36,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 10,
        flexShrink: 0,
      };
    },
    /** Compact icon size: 22pt. */
    get iconSize(): number {
      return 22;
    },
    /** Compact icon tint: secondary ink. */
    get iconTint(): string {
      return toneColor("tone-ink-secondary");
    },
    /** Status code: mono 13pt/500 muted, tabular, 4pt below. */
    get codeStyle(): TextStyle {
      return {
        fontFamily: MONO_FONT,
        fontSize: sm(),
        fontWeight: 500,
        lineHeight: sm() * 1.5,
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-muted"),
        marginBottom: 4,
      };
    },
    /** Title: 15pt/600, heading tracking (−0.015em), ink. */
    get titleStyle(): TextStyle {
      return {
        fontSize: base(),
        fontWeight: 600,
        lineHeight: base() * 1.5,
        letterSpacing: -0.015 * base(),
        color: toneColor("tone-ink"),
        textAlign: "center",
      };
    },
    /** Description: 14pt/400 muted at body leading, 6pt above, max 384pt wide, centred. */
    get descriptionStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 400,
        lineHeight: caption() * m.leadingBody,
        color: toneColor("tone-ink-muted"),
        marginTop: 6,
        maxWidth: 384,
        width: "100%",
        textAlign: "center",
      };
    },
    /** Trace slot: 12pt above, fills up to 320pt (min(100%, 320px) in Tone). */
    get traceWrapStyle(): ViewStyle {
      return { marginTop: 12, width: "100%", maxWidth: 320, alignItems: "center" };
    },
    /** Trace button: secondary xs, never wider than its slot. */
    get traceButtonStyle(): ViewStyle {
      return { maxWidth: "100%" };
    },
    /** Trace button content row: shrinks to the button's inner width. */
    get traceRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        maxWidth: "100%",
      };
    },
    /** Trace prefix "trace:" in muted mono. */
    get traceLabelStyle(): TextStyle {
      return { fontFamily: MONO_FONT, fontSize: xs(), color: toneColor("tone-ink-muted"), flexShrink: 0 };
    },
    /** Trace value in ink mono, tabular, single line truncating. */
    get traceValueStyle(): TextStyle {
      return {
        fontFamily: MONO_FONT,
        fontSize: xs(),
        fontWeight: 500,
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Trace copy/check glyph size: 12pt. */
    get traceIconSize(): number {
      return 12;
    },
    /** Trace glyph tint: muted idle, ink once copied. */
    traceIconTint(copied: boolean): string {
      return toneColor(copied ? "tone-ink" : "tone-ink-muted");
    },
    /** Action row: wrapping, centred, 16pt above, 8pt gap. */
    get actionsStyle(): ViewStyle {
      return {
        marginTop: 16,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      };
    },
    /** Primary action content row when a custom icon is supplied. */
    get primaryRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 };
    },
    /** Primary action glyph size tint (matches ToneButton's sm primary glyph). */
    get primaryGlyphSize(): number {
      return glyph.size;
    },
    get primaryGlyphTint(): string {
      return glyph.tint;
    },
    /** Primary action label style when a custom icon is supplied. */
    get primaryLabelStyle(): TextStyle {
      return primaryLabel;
    },
  };
}
