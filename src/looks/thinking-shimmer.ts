/**
 * Thinking shimmer look: Tone's inline reasoning/status label ("思考微光文案")
 * with an optional elapsed duration.
 *
 * Root: inline row (gap 6, centered, shrinking label): a 14pt/500 muted
 * single-line truncated label and an optional 13pt muted tabular elapsed
 * `N.Ns` duration that does not shrink. `ToneThinkingShimmer` runs a 1.8s
 * muted → ink → muted sweep over the label's per-character colors (dropped
 * under reduced motion) since NSH does not animate gradient background
 * positions; the static typography and colors match Tone's muted ink stops
 * and follow theme tokens.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";

export interface ThinkingShimmerLookOptions {
  /** Extra root style merged over the inline row. */
  style?: Live<ViewStyle | undefined>;
}

/** Formats an elapsed duration in seconds as `N.Ns`; negative or non-finite values return `null`. */
export function formatThinkingElapsed(elapsedSec?: number): string | null {
  if (typeof elapsedSec !== "number" || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    return null;
  }
  return `${elapsedSec.toFixed(1)}s`;
}

export function thinkingShimmerLook(options: ThinkingShimmerLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    /** Inline status row: centered, 6pt gap, content up to the available width. */
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        minWidth: 0,
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    /** Shimmer label: caption 14pt/500 muted, one truncated line that shrinks. */
    get labelStyle(): TextStyle {
      const fontSize = m().text.caption;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: round(fontSize * 1.5),
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Elapsed duration beside the label: sm 13pt muted tabular numerals, never shrinks. */
    get elapsedStyle(): TextStyle {
      const fontSize = m().text.sm;
      return {
        fontSize,
        fontWeight: 400,
        lineHeight: round(fontSize * 1.5),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
        flexShrink: 0,
      };
    },
  };
}
