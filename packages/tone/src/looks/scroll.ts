/**
 * Scroll area look: rounded paper surfaces around a scrolling viewport and
 * Tone's overlay scrollbar (a subtle `tone-rail` pill track with a
 * `tone-ink-muted` thumb pill). `nsh` `Scroll` owns native scrolling and
 * `nsh/base` `Scrollbar` owns thumb metrics, dragging, track presses, show
 * timing and fades; this layer supplies surface, padding and bar styling.
 *
 * Variants: `plain` (transparent, no border, for filling a region),
 * `outline` (`tone-bg-surface` + 1px `tone-border`, 10pt radius), `raised`
 * (outline + `shadowXs`) and `subtle` (`tone-bg-subtle` + 1px `tone-border`,
 * 10pt radius) for code/log wells.
 */
import type { ViewStyle } from "nsh";
import { alphaOf, read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";

export type ToneScrollAreaVariant = "plain" | "outline" | "raised" | "subtle";

export interface ScrollAreaLookOptions {
  variant?: Live<ToneScrollAreaVariant | undefined>;
  /** Padding around the scrolling content (all sides). */
  padding?: Live<number | undefined>;
  /** Horizontal scrolling (the bar sits along the bottom edge). */
  horizontal?: boolean;
  /** More root style, over the look's. */
  style?: Live<ViewStyle | undefined>;
}

export function scrollAreaLook(options: ScrollAreaLookOptions = {}) {
  const axis = useLookAxis();
  return {
    /** Root wrapper: surface, edge, radius, clipping and positioning context. */
    get style(): ViewStyle {
      const variant = (read(options.variant) ?? "plain") as ToneScrollAreaVariant;
      const m = axis.metrics();
      const plain = variant === "plain";
      return {
        position: "relative",
        ...(plain
          ? {}
          : {
              overflow: "hidden",
              backgroundColor: toneColor(variant === "subtle" ? "tone-bg-subtle" : "tone-bg-surface"),
              borderWidth: 1,
              borderColor: toneColor("tone-border"),
              borderRadius: m.radii.md,
              borderCurve: "continuous" as const,
              ...(variant === "raised" ? { boxShadow: toneFinishes().elevation.shadowXs } : {}),
            }),
        ...read(options.style),
      } as ViewStyle;
    },
    /** The native `nsh` Scroll fills the root. */
    get viewportStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        minHeight: 0,
        alignSelf: "stretch",
      };
    },
    /** Content padding (scrolled with the content). */
    get contentStyle(): ViewStyle {
      return { padding: read(options.padding) ?? 0 };
    },
    /** Scrollbar track: a 12pt pill track inset 4pt from the scrolling edge. */
    get trackStyle(): ViewStyle {
      const horizontal = !!options.horizontal;
      const base: ViewStyle = {
        position: "absolute",
        borderRadius: 6,
        padding: 3,
        backgroundColor: toneColor("tone-rail"),
      };
      return horizontal
        ? { ...base, left: 4, right: 4, bottom: 4, height: 12, flexDirection: "row" }
        : { ...base, top: 4, bottom: 4, right: 4, width: 12, flexDirection: "column" };
    },
    /** Scrollbar thumb: a 6pt pill in muted ink, 55% alpha. */
    get thumbStyle(): ViewStyle {
      const horizontal = !!options.horizontal;
      return {
        borderRadius: 3,
        backgroundColor: alphaOf(toneColor("tone-ink-muted"), 0.55),
        ...(horizontal ? { height: 6 } : { width: 6 }),
      } as ViewStyle;
    },
  };
}
