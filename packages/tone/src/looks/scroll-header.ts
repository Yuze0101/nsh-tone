/**
 * Scroll header look: `ToneScrollHeader`, Tone UI's scroll-aware sticky glass
 * header (catalog "Scroll Header" 滚动吸顶玻璃栏, registry item `glass`).
 *
 * A header that is flush and transparent at rest and crystallizes into the
 * solid chrome bar paper once the content scrolls past the threshold:
 *  - at rest: transparent fill, transparent bottom rule; with `borderedAtRest`
 *    the bottom rule is the subtle hairline `tone-border-subtle` while the
 *    fill stays transparent (Tone's inside-a-shell resting look);
 *  - scrolled, `blur` (default): `tone-bg` fill, 1pt `tone-rail` bottom rule
 *    (`tone-glass-bar-border`) and the bar hairline shadow
 *    (`tone-glass-bar-shadow`), i.e. `ToneGlass` `tier="bar"` paper with only
 *    a bottom edge;
 *  - scrolled, `blur={false}`: `tone-bg` fill, 1pt `tone-border` bottom rule,
 *    no shadow.
 * The surface transitions `background-color, border-color, box-shadow` over
 * the surface duration (220ms, `out`) honouring reduced/instant motion.
 *
 * `sticky` (default true) pins the header to the top of its scroll viewport
 * with `position: "sticky"`, `top: 0`, `zIndex: tone-z-header` (30); false
 * returns it to `position: "relative"`. The row is at least 48pt tall
 * (`min-h-12`), full width, non-shrinking, vertically centred.
 *
 * `progressiveBlur` additionally mounts Tone's top edge feathering while
 * scrolled: two backdrop layers (blur 2.5pt saturate 135% masked to 45%;
 * blur 10pt saturate 150% masked fading from 28% to 74%) as absolute fill
 * Views above the bar fill and below the content; on platforms without a
 * backdrop filter the feather is the `tone-bg` wash (82% → 42% at 52% →
 * transparent, the same fallback as `ToneProgressiveBlur`).
 *
 * NSH has no DOM window scroll events or HTML refs that read `scrollTop`
 * synchronously: pass the reactive `scrollY` from the scrolling `Scroll`'s
 * `onScroll` (the same idiom as `ToneToc`). `scrollTarget`, `scrollTargetRef`
 * and `scrollRef` are accepted for parity but not needed for detection.
 * Tone's module source defaults `threshold = 8` (its catalog props table lists
 * 12); the module source value is used here.
 */
import type { ViewStyle } from "nsh";
import { toneAlpha, toneBackdropFilter, toneFinishes } from "../finishes";
import { TONE_DURATIONS } from "../motion";
import { read, toneColor, toneNum, transitionStyle, useLookAxis, type Live } from "./common";
import { glassBackdropSupported } from "./glass";
import { progressiveBlurFallbackWash } from "./progressive-blur";

export interface ScrollHeaderLookOptions {
  scrollY?: Live<number | undefined>;
  sticky?: Live<boolean | undefined>;
  threshold?: Live<number | undefined>;
  blur?: Live<boolean | undefined>;
  progressiveBlur?: Live<boolean | undefined>;
  borderedAtRest?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export interface ScrollHeaderEdgeLayer {
  /** Backdrop blur in points. */
  blurPx: number;
  /** Saturate percentage. */
  saturate: number;
  /** Mask: opaque through this stop (%). */
  solidPercent: number;
  /** Mask: alpha at the mid stop (1 = stays opaque). */
  midAlpha: number;
  /** Mask: mid stop position (%). */
  midPercent: number;
  /** Mask: transparent at this stop (%). */
  fadePercent: number;
}

/** Minimum header height (`min-h-12`). */
export const SCROLL_HEADER_MIN_HEIGHT = 48;
/** Module-source default scroll threshold (Tone catalog lists 12). */
export const SCROLL_HEADER_DEFAULT_THRESHOLD = 8;
/** Bottom rule width in points. */
export const SCROLL_HEADER_RULE_WIDTH = 1;
/** Transitioned properties. */
export const SCROLL_HEADER_TRANSITION_PROPERTY = "background-color, border-color, box-shadow";

/** The two top-edge feather layers mounted while scrolled with `progressiveBlur` (Tone `.tone-edge-blur-top` before/after). */
export const SCROLL_HEADER_EDGE_LAYERS: ReadonlyArray<ScrollHeaderEdgeLayer> = [
  { blurPx: 2.5, saturate: 135, solidPercent: 45, midAlpha: 1, midPercent: 45, fadePercent: 100 },
  { blurPx: 10, saturate: 150, solidPercent: 0, midAlpha: 0.72, midPercent: 28, fadePercent: 74 },
];

/** Normalizes the threshold: finite and non-negative, else 8. */
export function resolveScrollHeaderThreshold(threshold?: number): number {
  return typeof threshold === "number" && Number.isFinite(threshold) && threshold >= 0
    ? threshold
    : SCROLL_HEADER_DEFAULT_THRESHOLD;
}

/** Whether a scroll offset is past the header threshold (`scrollTop > threshold`). */
export function isScrollHeaderScrolled(scrollY: number | undefined, threshold: number): boolean {
  return typeof scrollY === "number" && Number.isFinite(scrollY) && scrollY > threshold;
}

/** Mask gradient of one top-edge feather layer (`to bottom`, black → black@mid → transparent). */
export function scrollHeaderEdgeMask(layer: ScrollHeaderEdgeLayer, alphaColor: string): string {
  if (layer.midAlpha >= 1) {
    return `linear-gradient(to bottom, black 0%, black ${layer.solidPercent}%, transparent ${layer.fadePercent}%)`;
  }
  const mid = toneAlpha(alphaColor, layer.midAlpha);
  return `linear-gradient(to bottom, black 0%, ${mid} ${layer.midPercent}%, transparent ${layer.fadePercent}%)`;
}

/** Backdrop filter of one top-edge feather layer (via finishes). */
export function scrollHeaderEdgeFilter(layer: ScrollHeaderEdgeLayer): string {
  return toneBackdropFilter(layer.blurPx, layer.saturate);
}

/** Reactive scroll-header look. */
export function scrollHeaderLook(options: ScrollHeaderLookOptions = {}) {
  const axis = useLookAxis();
  const sticky = () => !!read(options.sticky, true);
  const threshold = () => resolveScrollHeaderThreshold(read(options.threshold));
  const blur = () => !!read(options.blur, true);
  const progressiveBlur = () => !!read(options.progressiveBlur, false);
  const borderedAtRest = () => !!read(options.borderedAtRest, false);
  const scrollY = () => read(options.scrollY, 0) ?? 0;
  const scrolled = () => isScrollHeaderScrolled(scrollY(), threshold());
  const extra = () => read(options.style) ?? {};
  const supported = () => glassBackdropSupported();
  const edgeVisible = () => progressiveBlur() && scrolled();

  return {
    get sticky(): boolean {
      return sticky();
    },
    get threshold(): number {
      return threshold();
    },
    get blur(): boolean {
      return blur();
    },
    get progressiveBlur(): boolean {
      return progressiveBlur();
    },
    get borderedAtRest(): boolean {
      return borderedAtRest();
    },
    get scrollY(): number {
      return scrollY();
    },
    /** Whether the header has crystallized (`scrollY > threshold`). */
    get scrolled(): boolean {
      return scrolled();
    },
    /** Whether the top-edge feather layer is shown (`progressiveBlur` and scrolled). */
    get edgeVisible(): boolean {
      return edgeVisible();
    },
    /** Backdrop slice count rendered inside the edge layer (2 on backdrop platforms while visible, else 0). */
    get edgeSliceCount(): number {
      return edgeVisible() && supported() ? SCROLL_HEADER_EDGE_LAYERS.length : 0;
    },
    /** Resolved surface tokens: fill, bottom rule colour and shadow for the current scroll state. */
    surface(): { backgroundColor: string; borderBottomColor: string; boxShadow?: string } {
      return scrollSurfaceStyle(scrolled(), blur(), borderedAtRest());
    },
    /** Root header: row, 48pt minimum, full width, sticky or relative, bottom rule, state transition. */
    rootStyle(): ViewStyle {
      const surface = scrollSurfaceStyle(scrolled(), blur(), borderedAtRest());
      return {
        ...(sticky()
          ? { position: "sticky" as const, top: 0, zIndex: toneNum("tone-z-header") }
          : { position: "relative" as const }),
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        flexShrink: 0,
        minHeight: SCROLL_HEADER_MIN_HEIGHT,
        borderBottomWidth: SCROLL_HEADER_RULE_WIDTH,
        ...surface,
        ...transitionStyle(axis, SCROLL_HEADER_TRANSITION_PROPERTY, {
          durationMs: TONE_DURATIONS.surface ?? 220,
          easing: "out",
        }),
        ...extra(),
      };
    },
    /** Edge feather root: absolute fill, pointer-transparent, non-selectable; wash gradient where no backdrop draws. */
    edgeStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        pointerEvents: "none",
        userSelect: "none",
        ...(supported() ? {} : { backgroundImage: progressiveBlurFallbackWash("top") }),
      };
    },
    /** One backdrop feather layer: absolute fill, backdrop filter and directional mask. */
    edgeSliceStyle(index: number): ViewStyle {
      const layer = SCROLL_HEADER_EDGE_LAYERS[Math.max(0, Math.min(SCROLL_HEADER_EDGE_LAYERS.length - 1, index))]!;
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        pointerEvents: "none",
        backdropFilter: scrollHeaderEdgeFilter(layer),
        maskImage: scrollHeaderEdgeMask(layer, toneColor("tone-ink")),
      };
    },
    /** Backdrop support of the current platform (for tests / docs). */
    get backdropSupported(): boolean {
      return supported();
    },
  };
}

/** Pure surface tokens for a scroll state (no reactive reads beyond theme tokens/finishes). */
export function scrollSurfaceStyle(scrolled: boolean, blurred: boolean, borderedAtRest: boolean) {
  const finishes = toneFinishes();
  if (scrolled) {
    if (blurred) {
      return {
        backgroundColor: toneColor("tone-bg"),
        borderBottomColor: toneColor("tone-rail"),
        boxShadow: finishes.glass.barShadow,
      };
    }
    return { backgroundColor: toneColor("tone-bg"), borderBottomColor: toneColor("tone-border") };
  }
  return {
    backgroundColor: "transparent",
    borderBottomColor: borderedAtRest ? toneColor("tone-border-subtle") : "transparent",
  };
}
