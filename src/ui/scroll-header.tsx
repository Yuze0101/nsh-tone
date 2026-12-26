/**
 * ToneScrollHeader — Tone UI's scroll-aware sticky glass header (catalog
 * "Scroll Header" 滚动吸顶玻璃栏, registry item `glass`): a `header`
 * landmark that is flush and transparent at rest and crystallizes into the
 * solid chrome bar paper (`tone-bg` fill, 1pt `tone-rail` bottom rule, bar
 * hairline shadow) once the content scrolls past `threshold`, transitioning
 * background / border / shadow over the surface duration.
 *
 * With `blur={false}` the scrolled header uses the plain `tone-bg` fill and
 * `tone-border` bottom rule without shadow. `borderedAtRest` keeps a subtle
 * `tone-border-subtle` bottom rule while at rest (fill stays transparent).
 * `progressiveBlur` mounts a two-layer top-edge backdrop feather above the
 * bar fill while scrolled (blur 2.5pt saturate 135% masked to 45%; blur 10pt
 * saturate 150% fading 28% → 74%), or the `tone-bg` wash on platforms
 * without backdrops.
 *
 * NSH has no DOM window scroll events: wire `scrollY` from the scrolling
 * `Scroll`'s `onScroll` (as `ToneToc` does); `scrollTarget`,
 * `scrollTargetRef` and `scrollRef` are accepted for parity. `sticky`
 * (default true) pins the header at the top of its scroll viewport
 * (`position: sticky`, `top: 0`, `zIndex: tone-z-header` 30); false makes it
 * `relative`.
 */
import { View, type JSX, type ScrollRef, type ViewStyle } from "nsh";
import {
  SCROLL_HEADER_EDGE_LAYERS,
  scrollHeaderLook,
} from "../looks";

export {
  SCROLL_HEADER_DEFAULT_THRESHOLD,
  SCROLL_HEADER_EDGE_LAYERS,
  SCROLL_HEADER_MIN_HEIGHT,
  SCROLL_HEADER_RULE_WIDTH,
  SCROLL_HEADER_TRANSITION_PROPERTY,
  isScrollHeaderScrolled,
  resolveScrollHeaderThreshold,
  scrollHeaderEdgeFilter,
  scrollHeaderEdgeMask,
  scrollHeaderLook,
  scrollSurfaceStyle,
} from "../looks";
export type { ScrollHeaderEdgeLayer, ScrollHeaderLookOptions } from "../looks";

export interface ToneScrollHeaderProps {
  /** Reactive content scroll offset (wire from the scrolling `Scroll`'s `onScroll`); `scrollY > threshold` crystallizes the bar. */
  scrollY?: number;
  /** Accepted for parity: NSH resets scroll through the same `scrollY` wiring, not a DOM target. */
  scrollTarget?: unknown;
  /** Accepted for parity (alias of `scrollTarget`). */
  scrollTargetRef?: unknown;
  /** Accepted for parity: the content `Scroll` ref that emits `scrollY` (also usable for programmatic `scrollTo`). */
  scrollRef?: ScrollRef | null;
  /** Pin the header to the top of its scroll viewport (default true); false keeps it in flow (`relative`). */
  sticky?: boolean;
  /** Scroll distance in points after which the header crystallizes (default 8, Tone's module source). */
  threshold?: number;
  /** Use the solid glass bar paper when scrolled (default true); false uses plain `tone-bg` + `tone-border`. */
  blur?: boolean;
  /** Mount the top-edge progressive feather above the bar while scrolled. */
  progressiveBlur?: boolean;
  /** Keep a subtle `tone-border-subtle` bottom rule visible while at rest (e.g. inside an app shell). */
  borderedAtRest?: boolean;
  children?: JSX.Element | JSX.Element[] | string;
  /** Extra classes appended after the look's. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Root test ID; the edge feather adds `-edge` and `-edge-slice-0` / `-edge-slice-1`. */
  testID?: string;
  /** Extra root style merged last. */
  style?: ViewStyle;
}

/**
 * ToneScrollHeader: scroll-aware sticky glass header that turns from
 * transparent paper into the solid chrome bar once scrolled.
 */
export function ToneScrollHeader(props: ToneScrollHeaderProps): JSX.Element {
  const look = scrollHeaderLook({
    scrollY: () => props.scrollY,
    sticky: () => props.sticky,
    threshold: () => props.threshold,
    blur: () => props.blur,
    progressiveBlur: () => props.progressiveBlur,
    borderedAtRest: () => props.borderedAtRest,
    style: () => props.style,
  });
  const edgeVisible = (): boolean => look.edgeVisible;
  const sliceCount = (): number => look.edgeSliceCount;
  const sliceId = (index: number): string | undefined => (props.testID ? `${props.testID}-edge-slice-${index}` : undefined);

  return (
    <View
      testID={props.testID}
      role="header"
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle()}
    >
      {edgeVisible() ? (
        <View
          testID={props.testID ? `${props.testID}-edge` : undefined}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.edgeStyle()}
        >
          {sliceCount() > 0 ? (
            <>
              <View testID={sliceId(0)} style={look.edgeSliceStyle(0)} />
              <View testID={sliceId(1)} style={look.edgeSliceStyle(1)} />
            </>
          ) : null}
        </View>
      ) : null}
      {props.children}
    </View>
  );
}

export const ScrollHeader = ToneScrollHeader;
export type ScrollHeaderProps = ToneScrollHeaderProps;
export default ToneScrollHeader;
