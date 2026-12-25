/**
 * Timeline look: Tone's chronological event stream (`<ol>` with calm
 * architectural paper nodes).
 *
 * Root: a 14pt-gap column (`space-y-3.5`) with no margins, padding or list
 * markers. Each item is relative with a 32pt start padding (`ps-8`). A 1pt
 * `tone-border` connector runs at the node centre (start 12pt) from 24pt
 * down to −14pt, meeting the next item across the gap and never trailing
 * past the last node. The 24×24 round node sits at the start/top with a 1pt
 * tone border and `tone-bg-surface` fill:
 *
 * - neutral / unset — `tone-border` edge, muted 8pt ring glyph
 * - success — `tone-border` edge, secondary 12pt check
 * - info — `tone-border` edge, secondary 12pt info
 * - warning — `tone-border` edge, `tone-warning` 12pt triangle alert
 * - destructive / danger — `tone-danger-border` edge, `tone-danger` 12pt
 *   circle-x
 * - ai — `tone-border` edge, secondary 12pt cpu
 *
 * Content: a wrapping baseline header row (8pt gap) with a shrinkable
 * title + badge group (title 14pt/500 ink, line height 21; badge shrink 0)
 * and a non-shrinking 13pt tabular muted time; an optional 14pt muted detail
 * 2pt below the header at body leading (`leadingBody`); an optional 13pt
 * muted meta slot 6pt below.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";
import type { ToneIconName } from "../icons";

export type ToneTimelineTone = "neutral" | "success" | "info" | "warning" | "destructive" | "danger" | "ai";
export type ToneTimelineResolvedTone = "neutral" | "success" | "info" | "warning" | "destructive" | "ai";

export interface TimelineLookOptions {
  /** More style on the root list (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

/** Canonical tone: `danger` aliases `destructive`; unset is `neutral`. */
export function resolveTimelineTone(tone?: ToneTimelineTone): ToneTimelineResolvedTone {
  if (!tone) return "neutral";
  return tone === "danger" ? "destructive" : tone;
}

/** Node border token by tone. */
export function timelineNodeBorder(tone?: ToneTimelineTone): string {
  return resolveTimelineTone(tone) === "destructive"
    ? toneColor("tone-danger-border")
    : toneColor("tone-border");
}

/** Node glyph ink token by tone. */
export function timelineNodeInk(tone?: ToneTimelineTone): string {
  const resolved = resolveTimelineTone(tone);
  if (resolved === "destructive") return toneColor("tone-danger");
  if (resolved === "warning") return toneColor("tone-warning");
  if (resolved === "neutral") return toneColor("tone-ink-muted");
  return toneColor("tone-ink-secondary");
}

/** Bundled icon name for a tone; `null` means the 8pt neutral ring. */
export function timelineNodeIcon(tone?: ToneTimelineTone): ToneIconName | null {
  switch (resolveTimelineTone(tone)) {
    case "success":
      return "check";
    case "info":
      return "info";
    case "warning":
      return "triangle-alert";
    case "destructive":
      return "circle-x";
    case "ai":
      return "cpu";
    default:
      return null;
  }
}

/** Default glyph size: 8pt for the neutral ring, 12pt for tone icons. */
export function timelineNodeIconSize(tone?: ToneTimelineTone): number {
  return resolveTimelineTone(tone) === "neutral" ? 8 : 12;
}

export function timelineLook(options: TimelineLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const caption = () => m.text.caption;
  const sm = () => m.text.sm;

  return {
    /** Root event list: 14pt-gap column, no margins/padding/markers. */
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "column",
        gap: 14,
        margin: 0,
        padding: 0,
        minWidth: 0,
        ...(read(options.style) ?? {}),
      };
    },
    /** Item row: relative, 32pt start padding. */
    get itemStyle(): ViewStyle {
      return { position: "relative", paddingStart: 32, minWidth: 0 };
    },
    /** 1pt connector at start 12pt, from 24pt down to −14pt (spans the gap). */
    get connectorStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 11.5,
        top: 24,
        bottom: -14,
        width: 1,
        backgroundColor: toneColor("tone-border"),
        pointerEvents: "none",
      };
    },
    /** 24×24 round node at start/top with a 1pt tone edge and surface fill. */
    nodeStyle(tone?: ToneTimelineTone): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        top: 0,
        width: 24,
        height: 24,
        borderRadius: 9999,
        borderWidth: 1,
        borderColor: timelineNodeBorder(tone),
        backgroundColor: toneColor("tone-bg-surface"),
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10,
      };
    },
    /** Neutral 8pt ring glyph (Lucide Circle at 8pt, 1.5pt stroke). */
    nodeRingStyle(tone?: ToneTimelineTone): ViewStyle {
      return {
        width: 8,
        height: 8,
        borderRadius: 9999,
        borderWidth: 1.5,
        borderColor: timelineNodeInk(tone),
      };
    },
    /** Custom icon box inside the node. */
    get nodeCustomStyle(): ViewStyle {
      return { alignItems: "center", justifyContent: "center" };
    },
    /** Header row: wrapping baseline space-between row, 8pt gap. */
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    /** Title + badge group: 8pt gap, shrinkable, min-width 0. */
    get titleGroupStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Title: 14pt/500 ink, line height 21. */
    get titleStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 500,
        lineHeight: caption() * 1.5,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Badge wrapper: non-shrinking row. */
    get badgeWrapStyle(): ViewStyle {
      return { flexShrink: 0, flexDirection: "row", alignItems: "center" };
    },
    /** Time: 13pt tabular muted, non-shrinking. */
    get timeStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: sm() * 1.5,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
      };
    },
    /** Detail: 14pt muted at body leading, 2pt below the header. */
    get detailStyle(): TextStyle {
      return {
        marginTop: 2,
        fontSize: caption(),
        lineHeight: caption() * m.leadingBody,
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Meta wrapper: 13pt muted, 6pt below. */
    get metaStyle(): ViewStyle {
      return { marginTop: 6 };
    },
    get metaTextStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: sm() * 1.5,
        color: toneColor("tone-ink-muted"),
      };
    },
  };
}
