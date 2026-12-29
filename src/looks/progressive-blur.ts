/**
 * Progressive blur look: `ToneProgressiveBlur`, Tone UI's opt-in scroll-edge
 * feathering layer (catalog "Progressive Blur" 渐进模糊, registry item `glass`).
 *
 * A feathered band that sits on one edge of a scrolling container (top,
 * bottom, left or right) and fades into it:
 *  - Vertical edges (`top` / `bottom`) use Tone's 4-slice stepped haze: four
 *    overlaid absolute layers, each a backdrop filter with a directional
 *    linear-gradient mask that keeps the outer part opaque and fades inward —
 *    slice 1 `blur(0.5pt)` solid to 75% fading at 100%, slice 2 `blur(1.5pt)`
 *    solid to 50% fading at 82%, slice 3 `blur(4pt) saturate(135%)` solid to
 *    30% fading at 62%, slice 4 `blur(8pt) saturate(150%)` solid to 14% fading
 *    at 44%. On platforms that draw no backdrop filter (Linux, terminals,
 *    GPUI) the band falls back to a same-direction `tone-bg` wash
 *    (82% → 42% at 52% → transparent) as the spike prescribes.
 *  - Horizontal edges (`left` / `right`) use a single band whose width is
 *    the `height` prop: a `tone-bg` 78% → transparent tint gradient multiplied
 *    by a same-direction opaque → transparent mask, over a backdrop blur of
 *    4pt (`subtle`) or 8pt (`regular`, `strong`) on backdrop platforms.
 *  - `intensity="subtle"` dims the whole band to 0.72 opacity; `regular` and
 *    `strong` stay at 1. The layer is absolute, pointer-transparent,
 *    non-selectable and hidden from accessibility.
 *
 * Tone's catalog metadata lists defaults `edge="bottom"` / `height=64` while
 * the module source defaults are `edge="top"` / `height=56`; the module source
 * values are used here.
 */
import type { DimensionValue, ViewStyle } from "nsh";
import { toneAlpha, toneBackdropFilter } from "../finishes";
import { read, toneColor, toneNum, type Live } from "./common";
import { glassBackdropSupported } from "./glass";

export type ToneProgressiveBlurEdge = "top" | "bottom" | "left" | "right";
export type ToneProgressiveBlurIntensity = "subtle" | "regular" | "strong";

export interface ProgressiveBlurLookOptions {
  edge?: Live<ToneProgressiveBlurEdge | undefined>;
  intensity?: Live<ToneProgressiveBlurIntensity | undefined>;
  height?: Live<number | string | undefined>;
  /** Custom solid color behind the band (fallback wash / horizontal tint); defaults to `tone-bg`. */
  color?: Live<string | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export interface ProgressiveBlurSlice {
  /** Backdrop blur in points. */
  blurPx: number;
  /** Saturate percentage for the blur stack (100 = neutral). */
  saturate: number;
  /** Mask: opaque from the outer edge through this stop (%). */
  solidPercent: number;
  /** Mask: transparent at this stop (%). */
  fadePercent: number;
}

/** Edge values. */
export const PROGRESSIVE_BLUR_EDGES: ReadonlyArray<ToneProgressiveBlurEdge> = ["top", "bottom", "left", "right"];
/** Intensity values. */
export const PROGRESSIVE_BLUR_INTENSITIES: ReadonlyArray<ToneProgressiveBlurIntensity> = ["subtle", "regular", "strong"];

export const PROGRESSIVE_BLUR_DEFAULT_EDGE: ToneProgressiveBlurEdge = "top";
export const PROGRESSIVE_BLUR_DEFAULT_INTENSITY: ToneProgressiveBlurIntensity = "regular";
export const PROGRESSIVE_BLUR_DEFAULT_HEIGHT = 56;
/** Subtle intensity dims the layer to 0.72 opacity (regular/strong keep 1). */
export const PROGRESSIVE_BLUR_SUBTLE_OPACITY = 0.72;
/** Layering: vertical bands sit at z 10, horizontal bands at `tone-z-sticky` (20). */
export const PROGRESSIVE_BLUR_VERTICAL_Z = 10;
/** Tone's 4-slice stepped haze (0.5 / 1.5 / 4+135% / 8+150%). */
export const PROGRESSIVE_BLUR_SLICES: ReadonlyArray<ProgressiveBlurSlice> = [
  { blurPx: 0.5, saturate: 100, solidPercent: 75, fadePercent: 100 },
  { blurPx: 1.5, saturate: 100, solidPercent: 50, fadePercent: 82 },
  { blurPx: 4, saturate: 135, solidPercent: 30, fadePercent: 62 },
  { blurPx: 8, saturate: 150, solidPercent: 14, fadePercent: 44 },
];
/** Horizontal band backdrop blur by intensity (subtle 4pt, regular/strong 8pt). */
export const PROGRESSIVE_BLUR_HORIZONTAL_BLUR: Record<ToneProgressiveBlurIntensity, number> = {
  subtle: 4,
  regular: 8,
  strong: 8,
};
/** Horizontal band tint alpha at the outer edge (Tone `color-mix(bg 78%, transparent)`). */
export const PROGRESSIVE_BLUR_HORIZONTAL_TINT_ALPHA = 0.78;
/** Vertical fallback wash stops on backdrop-less platforms (Tone `.tone-edge-blur-*` background-image). */
export const PROGRESSIVE_BLUR_FALLBACK_STOPS: ReadonlyArray<{ at: number; alpha: number }> = [
  { at: 0, alpha: 0.82 },
  { at: 52, alpha: 0.42 },
  { at: 100, alpha: 0 },
];

const DIRECTION: Record<ToneProgressiveBlurEdge, string> = {
  top: "to bottom",
  bottom: "to top",
  left: "to right",
  right: "to left",
};

/** Gradient direction for an edge (`to bottom` / `to top` / `to right` / `to left`). */
export function progressiveBlurDirection(edge: ToneProgressiveBlurEdge): string {
  return DIRECTION[edge] ?? DIRECTION.top;
}

/** Normalizes an edge (unknown values fall back to `top`). */
export function resolveProgressiveBlurEdge(edge?: string): ToneProgressiveBlurEdge {
  return edge === "bottom" || edge === "left" || edge === "right" || edge === "top" ? edge : PROGRESSIVE_BLUR_DEFAULT_EDGE;
}

/** Normalizes an intensity (unknown values fall back to `regular`). */
export function resolveProgressiveBlurIntensity(intensity?: string): ToneProgressiveBlurIntensity {
  return intensity === "subtle" || intensity === "strong" || intensity === "regular"
    ? intensity
    : PROGRESSIVE_BLUR_DEFAULT_INTENSITY;
}

/** Whether an edge is a vertical band (top / bottom) using the 4-slice stack. */
export function isVerticalProgressiveBlurEdge(edge: ToneProgressiveBlurEdge): boolean {
  return edge === "top" || edge === "bottom";
}

/** Band thickness: positive finite numbers in points, percentage strings passed through, else default 56. */
export function resolveProgressiveBlurHeight(height?: number | string): DimensionValue {
  if (typeof height === "number") return Number.isFinite(height) && height > 0 ? height : PROGRESSIVE_BLUR_DEFAULT_HEIGHT;
  if (typeof height === "string" && /^\d+(?:\.\d+)?%$/.test(height)) return height as DimensionValue;
  return PROGRESSIVE_BLUR_DEFAULT_HEIGHT;
}

/** Layer opacity by intensity: subtle → 0.72, regular / strong → 1. */
export function progressiveBlurOpacity(intensity: ToneProgressiveBlurIntensity): number {
  return intensity === "subtle" ? PROGRESSIVE_BLUR_SUBTLE_OPACITY : 1;
}

/** Backdrop filter string of one vertical slice (`blur(Npt) saturate(M%)` via finishes). */
export function progressiveBlurSliceFilter(slice: ProgressiveBlurSlice): string {
  return toneBackdropFilter(slice.blurPx, slice.saturate);
}

/** Mask gradient of one vertical slice. */
export function progressiveBlurSliceMask(edge: ToneProgressiveBlurEdge, slice: ProgressiveBlurSlice): string {
  return `linear-gradient(${progressiveBlurDirection(edge)}, black 0%, black ${slice.solidPercent}%, transparent ${slice.fadePercent}%)`;
}

/** Horizontal band tint gradient: `tone-bg` 78% at the edge fading to transparent. */
export function progressiveBlurHorizontalTint(edge: ToneProgressiveBlurEdge, bg?: string): string {
  const base = bg ?? toneColor("tone-bg");
  return `linear-gradient(${progressiveBlurDirection(edge)}, ${toneAlpha(base, PROGRESSIVE_BLUR_HORIZONTAL_TINT_ALPHA)} 0%, transparent 100%)`;
}

/** Horizontal band mask: opaque at the edge fading to transparent. */
export function progressiveBlurHorizontalMask(edge: ToneProgressiveBlurEdge): string {
  return `linear-gradient(${progressiveBlurDirection(edge)}, black 0%, transparent 100%)`;
}

/** Vertical fallback wash for backdrop-less platforms: 82% → 42% → transparent `tone-bg` gradient. */
export function progressiveBlurFallbackWash(edge: ToneProgressiveBlurEdge, bg?: string): string {
  const base = bg ?? toneColor("tone-bg");
  const stops = PROGRESSIVE_BLUR_FALLBACK_STOPS.map((s) => `${toneAlpha(base, s.alpha)} ${s.at}%`).join(", ");
  return `linear-gradient(${progressiveBlurDirection(edge)}, ${stops})`;
}

/** Whether the vertical band renders as backdrop slices (true) or the solid wash fallback (false). */
export function progressiveBlurUsesSlices(): boolean {
  return glassBackdropSupported();
}


/** Reactive progressive-blur look. */
export function progressiveBlurLook(options: ProgressiveBlurLookOptions = {}) {
  const edge = (): ToneProgressiveBlurEdge => resolveProgressiveBlurEdge(read(options.edge));
  const intensity = (): ToneProgressiveBlurIntensity => resolveProgressiveBlurIntensity(read(options.intensity));
  const height = (): DimensionValue => resolveProgressiveBlurHeight(read(options.height));
  const rawColor = (): string | undefined => {
    const value = read(options.color);
    return value ? value : undefined;
  };
  const extra = () => read(options.style) ?? {};
  const supported = () => glassBackdropSupported();

  return {
    get edge(): ToneProgressiveBlurEdge {
      return edge();
    },
    get intensity(): ToneProgressiveBlurIntensity {
      return intensity();
    },
    get height(): DimensionValue {
      return height();
    },
    /** Resolved surface color behind the band; falls back to `tone-bg`. */
    get color(): string {
      return rawColor() ?? toneColor("tone-bg");
    },
    get vertical(): boolean {
      return isVerticalProgressiveBlurEdge(edge());
    },
    get backdropSupported(): boolean {
      return supported();
    },
    /** `slices` (vertical + backdrop), `wash` (vertical fallback) or `band` (horizontal). */
    get mode(): "slices" | "wash" | "band" {
      if (!isVerticalProgressiveBlurEdge(edge())) return "band";
      return supported() ? "slices" : "wash";
    },
    /** Number of slice children rendered (4 when vertical slices are active, else 0). */
    get sliceCount(): number {
      return isVerticalProgressiveBlurEdge(edge()) && supported() ? PROGRESSIVE_BLUR_SLICES.length : 0;
    },
    /** Layer opacity (0.72 subtle, 1 regular/strong). */
    get opacity(): number {
      return progressiveBlurOpacity(intensity());
    },
    /** Outer band: absolute on the chosen edge, pointer-transparent, non-selectable, hidden from accessibility. */
    rootStyle(): ViewStyle {
      const e = edge();
      const h = height();
      const op = progressiveBlurOpacity(intensity());
      if (isVerticalProgressiveBlurEdge(e)) {
        const fallback = supported() ? {} : { backgroundImage: progressiveBlurFallbackWash(e, rawColor()) };
        return {
          position: "absolute",
          left: 0,
          right: 0,
          ...(e === "top" ? { top: 0 } : { bottom: 0 }),
          height: h,
          zIndex: PROGRESSIVE_BLUR_VERTICAL_Z,
          opacity: op,
          pointerEvents: "none",
          userSelect: "none",
          overflow: "hidden",
          ...fallback,
          ...extra(),
        };
      }
      return {
        position: "absolute",
        ...(e === "left" ? { left: 0 } : { right: 0 }),
        top: 0,
        bottom: 0,
        width: h,
        zIndex: toneNum("tone-z-sticky"),
        opacity: op,
        pointerEvents: "none",
        userSelect: "none",
        backgroundImage: progressiveBlurHorizontalTint(e, rawColor()),
        maskImage: progressiveBlurHorizontalMask(e),
        ...(supported() ? { backdropFilter: toneBackdropFilter(PROGRESSIVE_BLUR_HORIZONTAL_BLUR[intensity()], 100) } : {}),
        ...extra(),
      };
    },
    /** Style of one vertical slice layer (0-indexed): absolute fill, backdrop filter and directional mask. */
    sliceStyle(index: number): ViewStyle {
      const slice = PROGRESSIVE_BLUR_SLICES[Math.max(0, Math.min(PROGRESSIVE_BLUR_SLICES.length - 1, index))]!;
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        pointerEvents: "none",
        backdropFilter: progressiveBlurSliceFilter(slice),
        maskImage: progressiveBlurSliceMask(edge(), slice),
      };
    },
  };
}
