/**
 * Callout look: Tone's knowledge-base callout (`ToneCallout`) on the shared
 * `.tone-alert-surface` calm paper.
 *
 * Same paper as Alert: 1pt edge (neutral or `tone-danger-border` for
 * destructive), 16pt continuous corners, `tone-bg-subtle` fill, 14pt
 * horizontal / 10pt vertical padding. Two layouts: with a heading, a 10pt-gap
 * top-aligned header row (15pt glyph in a 2pt-down column beside a column whose
 * first row holds the 14pt/600 tracked title — or a pressable trigger when
 * `collapsible` — and trailing actions, then the 14pt/400 secondary body with a
 * 6pt top inset and an optional 13pt/500 muted upright citation); without a
 * heading (`title={null}`), a single top-aligned 10pt-gap row with the glyph
 * shifted down `(1.375em − 15) / 2` and the body taking the remaining width.
 * Trailing actions use a 4pt gap; the dismiss button is a 28×28 ghost icon-sm.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import {
  focusRing,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

/** Semantic callout tone (`"destructive"` canonical; `"danger"` kept as a backward-compatible alias). */
export type ToneCalloutTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "danger"
  | "ai";

export type ResolvedCalloutTone = Exclude<ToneCalloutTone, "danger">;
export type ToneCalloutVariant = ToneCalloutTone;

export interface CalloutLookOptions {
  tone?: Live<ToneCalloutTone | undefined>;
  /** More style on the callout surface (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

function resolveTone(tone: ToneCalloutTone | undefined): ResolvedCalloutTone {
  if (tone === "danger") return "destructive";
  return tone ?? "neutral";
}

export function calloutLook(options: CalloutLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const tone = (): ResolvedCalloutTone => resolveTone(read(options.tone));
  const caption = () => m.text.caption;
  const iconSize = 15;

  return {
    get tone(): ResolvedCalloutTone {
      return tone();
    },
    /** Shared notice paper: full width, 1pt semantic edge, 16pt continuous corners, 14/10pt padding. */
    get surfaceStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        borderWidth: 1,
        borderColor: toneColor(tone() === "destructive" ? "tone-danger-border" : "tone-border"),
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: 14,
        paddingVertical: 10,
        ...(read(options.style) ?? {}),
      };
    },
    /** Titled layout: header row top-aligned with a 10pt gap. */
    get headerRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "flex-start", gap: 10 };
    },
    /** Titled layout: glyph column shifted 2pt down (`pt-[2px]`). */
    get headerIconColStyle(): ViewStyle {
      return { paddingTop: 2 };
    },
    /** Leading glyph box: 15×15 centred, non-shrinking. */
    iconWrapStyle(withTitle: boolean): ViewStyle {
      return {
        width: iconSize,
        height: iconSize,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        marginTop: withTitle ? 0 : Math.max(0, (caption() * 1.375 - iconSize) / 2),
      };
    },
    /** Leading glyph size: 15pt. */
    get iconSize(): number {
      return iconSize;
    },
    /** Leading glyph tint by tone. */
    iconTint(t: ToneCalloutTone = tone()): string {
      const resolved = resolveTone(t);
      if (resolved === "neutral") return toneColor("tone-ink-muted");
      if (resolved === "warning") return toneColor("tone-warning");
      if (resolved === "destructive") return toneColor("tone-danger");
      return toneColor("tone-ink-secondary");
    },
    /** Content column under the title: grows/shrinks, min width 0. */
    get columnStyle(): ViewStyle {
      return { flexDirection: "column", flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    /** Title row: title (or trigger) on the start, trailing actions on the end, 8pt gap. */
    get titleRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    /**
     * Collapsible trigger: a borderless row button spanning the title slot,
     * padded 4/2 with matching −4/−2 negative margins, 8pt gap, sm corners.
     */
    get triggerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        paddingHorizontal: 4,
        paddingVertical: 2,
        marginLeft: -4,
        marginRight: -4,
        marginTop: -2,
        marginBottom: -2,
        borderRadius: m.radii.sm,
        backgroundColor: "transparent",
        ...(axis.pointer ? {} : { minHeight: 44 }),
      };
    },
    /** Trigger focus ring (double ring). */
    get triggerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Title: 14pt/600 tracked ink (danger ink for destructive). */
    titleStyle(t: ToneCalloutTone = tone()): TextStyle {
      const resolved = resolveTone(t);
      return {
        fontSize: caption(),
        fontWeight: 600,
        lineHeight: caption() * 1.5,
        letterSpacing: -0.015 * caption(),
        color: toneColor(resolved === "destructive" ? "tone-danger-ink" : "tone-ink"),
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** JSX title wrapper: grows/shrinks in the title slot. */
    get titleWrapStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    /** Chevron box: 14×14, rotates 180° when open with the micro transition. */
    chevronWrapStyle(open: boolean): ViewStyle {
      return {
        width: 14,
        height: 14,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", {
          durationMs: TONE_DURATIONS.control ?? 160,
          easing: "out",
        }),
      };
    },
    /** Chevron size: 14pt, muted ink. */
    get chevronSize(): number {
      return 14;
    },
    get chevronTint(): string {
      return toneColor("tone-ink-muted");
    },
    /** Trailing actions: action + dismiss, 4pt gap, non-shrinking. */
    get trailingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 };
    },
    /** Body wrapper under the title: 6pt top inset. */
    get bodyWrapStyle(): ViewStyle {
      return { paddingTop: 6, minWidth: 0 };
    },
    /** Body text: 14pt/400 secondary at body leading (`caption × leadingBody`). */
    get bodyTextStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 400,
        lineHeight: caption() * m.leadingBody,
        color: toneColor("tone-ink-secondary"),
      };
    },
    /** Citation footer: 13pt/500 muted, upright, 8pt above. */
    get citeStyle(): TextStyle {
      return {
        marginTop: 8,
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Citation wrapper for JSX citations: 8pt above, row with the em dash. */
    get citeRowStyle(): ViewStyle {
      return { marginTop: 8, flexDirection: "row", alignItems: "center", gap: 4 };
    },
    /** Body text without top margin (inside the citation wrapper). */
    get citeDashStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Untitled layout: single top-aligned 10pt-gap row. */
    get noTitleRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "flex-start", gap: 10, width: "100%" };
    },
    /** Untitled layout body column: grow/shrink 1, min width 0, complementary top inset. */
    get noTitleBodyStyle(): ViewStyle {
      return {
        flexDirection: "column",
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        marginTop: Math.max(0, (iconSize - caption() * 1.375) / 2),
      };
    },
  };
}
