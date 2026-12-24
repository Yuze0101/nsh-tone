/**
 * Carousel look: Tone's slide gallery on `nsh/base` `Carousel`. The base owns
 * the slider (native swipe/wheel snapping, looping, keyboard, controls and
 * pagination semantics); this layer supplies the framed slide surface,
 * 28/32pt raised arrow controls with press/hover/focus/disabled states, and
 * 20/28pt pagination hit areas with a 6pt dot and a sliding 12pt ink pill
 * indicator.
 */
import type { ViewStyle } from "nsh";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export type ToneCarouselSlideVariant = "subtle" | "surface" | "plain";

export interface CarouselLookOptions {
  /** Viewport height (px, default 180). */
  height?: number;
  slideVariant?: Live<ToneCarouselSlideVariant | undefined>;
  /** More root style, over the look's. */
  style?: Live<ViewStyle | undefined>;
  /** More slide frame style, over the look's. */
  slideStyle?: Live<ViewStyle | undefined>;
}

export function carouselLook(options: CarouselLookOptions = {}) {
  const axis = useLookAxis();
  const side = axis.pointer ? 28 : 32;
  const icon = axis.pointer ? 14 : 16;
  const dotItem = axis.pointer ? 20 : 28;
  const indicatorInsetX = (dotItem - 12) / 2;
  const indicatorInsetY = (dotItem - 6) / 2;
  return {
    /** Root: content viewport stacked above the controls row. */
    get style(): ViewStyle {
      return {
        gap: 10,
        alignSelf: "stretch",
        ...read(options.style),
      } as ViewStyle;
    },
    get focusStyle(): ViewStyle {
      return { boxShadow: focusRing(), borderRadius: 10 };
    },
    /** The native scroll viewport the slides snap in. */
    get contentStyle(): ViewStyle {
      return { width: "100%", height: options.height ?? 180 };
    },
    /** One slide fills the viewport along both axes. */
    get itemStyle(): ViewStyle {
      return { width: "100%", height: "100%" } as ViewStyle;
    },
    /** The framed slide: subtle recessed paper by default, 10pt radius. */
    get slideStyle(): ViewStyle {
      const variant = (read(options.slideVariant) ?? "subtle") as ToneCarouselSlideVariant;
      const m = axis.metrics();
      const plain = variant === "plain";
      return {
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        minHeight: 0,
        overflow: "hidden",
        borderRadius: m.radii.md,
        borderCurve: "continuous" as const,
        borderWidth: plain ? 0 : 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: plain ? "transparent" : toneColor(variant === "surface" ? "tone-bg-surface" : "tone-bg-subtle"),
        padding: plain ? 0 : 16,
        ...read(options.slideStyle),
      } as ViewStyle;
    },
    get controlsStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "stretch" } as ViewStyle;
    },
    /** Arrow controls: circular raised paper with shadowXs. */
    get arrowStyle(): ViewStyle {
      return {
        width: side,
        height: side,
        borderRadius: side / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: toneColor("tone-bg-surface"),
        borderWidth: 1,
        borderColor: toneColor("tone-border-strong"),
        boxShadow: toneFinishes().elevation.shadowXs,
        ...transitionStyle(axis, "background-color, border-color, transform, opacity", { durationMs: 140 }),
      } as ViewStyle;
    },
    get arrowHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover"), borderColor: toneColor("tone-border-hover") };
    },
    get arrowActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active"), scale: 0.96 };
    },
    get arrowFocusStyle(): ViewStyle {
      return { boxShadow: `${toneFinishes().elevation.shadowXs}, ${focusRing()}` };
    },
    get arrowDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get iconSize(): number {
      return icon;
    },
    get iconTint(): string {
      return toneColor("tone-ink");
    },
    get prevIconStyle(): ViewStyle {
      return { transform: "rotate(180deg)" };
    },
    /** Pagination row: centered between the two arrows. */
    get paginationStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        flexGrow: 1,
        flexShrink: 1,
        height: dotItem,
        gap: 0,
      } as ViewStyle;
    },
    get dotItemStyle(): ViewStyle {
      return { width: dotItem, height: dotItem, alignItems: "center", justifyContent: "center", borderRadius: dotItem / 2 } as ViewStyle;
    },
    get dotItemHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get dotItemFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get dotStyle(): ViewStyle {
      return { width: 6, height: 6, borderRadius: 3, backgroundColor: toneColor("tone-border-strong") } as ViewStyle;
    },
    /** Sliding active pill, 12×6pt, inset inside the selected dot's hit area. */
    get indicatorStyle(): ViewStyle {
      return {
        left: indicatorInsetX,
        right: indicatorInsetX,
        top: indicatorInsetY,
        bottom: indicatorInsetY,
        borderRadius: 3,
        backgroundColor: toneColor("tone-ink"),
      } as ViewStyle;
    },
  };
}
