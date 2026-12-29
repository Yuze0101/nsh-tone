/**
 * ToneProgressiveBlur — Tone UI's opt-in progressive edge blur (catalog
 * "Progressive Blur" 渐进模糊, registry item `glass`): a feathered band on
 * one edge (`top` / `bottom` / `left` / `right`) of a scrolling container.
 *
 * Vertical edges render Tone's 4-slice stepped haze (blur 0.5 / 1.5 / 4+135%
 * / 8+150% with directional linear-gradient masks), each slice a real
 * absolute `View` with `backdropFilter` + `maskImage`; on platforms without
 * backdrops (Linux, terminals, GPUI) the band becomes a surface wash
 * gradient (82% → 42% → transparent, `tone-bg` by default or the `color`
 * prop) in the same direction. Horizontal edges render one band (width =
 * `height`) with a 78% surface tint gradient and
 * an opaque-to-transparent mask, plus a 4pt (`subtle`) or 8pt (`regular` /
 * `strong`) backdrop blur on backdrop platforms. `intensity="subtle"` dims
 * the band to 0.72 opacity. The layer is absolute, pointer-transparent,
 * non-selectable and hidden from accessibility.
 *
 * Mount it as the last child of a `position: relative` clipped container; it
 * sits above the scrolling content. NSH deviations are documented in
 * `docs-site/src/content/api/progressive-blur.*.md`: the slices are child
 * Views with inline `backdropFilter` / `maskImage` from the look rather than
 * `.tone-edge-blur-slice` CSS classes, the `-webkit-` mask prefix is drawn by
 * NSH, `data-tone-progressive-blur` / `data-tone-surface="solid"` attributes
 * are not built, and `class` / `className` / `testID` / `style` are NSH
 * additions.
 */
import { View, type JSX, type ViewStyle } from "nsh";
import {
  PROGRESSIVE_BLUR_SLICES,
  progressiveBlurLook,
  type ToneProgressiveBlurEdge,
  type ToneProgressiveBlurIntensity,
} from "../looks";

export {
  PROGRESSIVE_BLUR_DEFAULT_EDGE,
  PROGRESSIVE_BLUR_DEFAULT_HEIGHT,
  PROGRESSIVE_BLUR_DEFAULT_INTENSITY,
  PROGRESSIVE_BLUR_EDGES,
  PROGRESSIVE_BLUR_FALLBACK_STOPS,
  PROGRESSIVE_BLUR_HORIZONTAL_BLUR,
  PROGRESSIVE_BLUR_HORIZONTAL_TINT_ALPHA,
  PROGRESSIVE_BLUR_INTENSITIES,
  PROGRESSIVE_BLUR_SLICES,
  PROGRESSIVE_BLUR_SUBTLE_OPACITY,
  PROGRESSIVE_BLUR_VERTICAL_Z,
  isVerticalProgressiveBlurEdge,
  progressiveBlurDirection,
  progressiveBlurFallbackWash,
  progressiveBlurHorizontalMask,
  progressiveBlurHorizontalTint,
  progressiveBlurLook,
  progressiveBlurOpacity,
  progressiveBlurSliceFilter,
  progressiveBlurSliceMask,
  progressiveBlurUsesSlices,
  resolveProgressiveBlurEdge,
  resolveProgressiveBlurHeight,
  resolveProgressiveBlurIntensity,
} from "../looks";
export type {
  ProgressiveBlurLookOptions,
  ProgressiveBlurSlice,
  ToneProgressiveBlurEdge,
  ToneProgressiveBlurIntensity,
} from "../looks";

export interface ToneProgressiveBlurProps {
  /** Feathered edge orientation (`top` default; `bottom`, `left`, `right`). */
  edge?: ToneProgressiveBlurEdge;
  /** Blur strength preset (`regular` default; `subtle` dims to 0.72, `strong` keeps the 8pt/4-slice stack). */
  intensity?: ToneProgressiveBlurIntensity;
  /** Band thickness: points (default 56) or a percentage string (`"12%"`), applied as height (vertical) or width (horizontal). */
  height?: number | string;
  /** Surface color behind the band for the fallback wash / horizontal tint; defaults to `tone-bg`. */
  color?: string;
  /** Extra classes appended after the look's. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Root test ID; slices add `-slice-${index}`. */
  testID?: string;
  /** Extra root style merged last. */
  style?: ViewStyle;
}

/**
 * ToneProgressiveBlur: a decorative feathered edge band (4 backdrop slices
 * vertically, one tinted masked band horizontally, gradient wash fallback on
 * platforms without backdrops). Hidden from accessibility.
 */
export function ToneProgressiveBlur(props: ToneProgressiveBlurProps): JSX.Element {
  const look = progressiveBlurLook({
    edge: () => props.edge,
    intensity: () => props.intensity,
    height: () => props.height,
    color: () => props.color,
    style: () => props.style,
  });
  const showSlices = (): boolean => look.sliceCount > 0;
  const sliceId = (index: number): string | undefined => (props.testID ? `${props.testID}-slice-${index}` : undefined);

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={look.rootStyle()}
    >
      {showSlices() ? (
        <>
          <View testID={sliceId(0)} style={look.sliceStyle(0)} />
          <View testID={sliceId(1)} style={look.sliceStyle(1)} />
          <View testID={sliceId(2)} style={look.sliceStyle(2)} />
          <View testID={sliceId(3)} style={look.sliceStyle(3)} />
        </>
      ) : null}
    </View>
  );
}

export const ProgressiveBlur = ToneProgressiveBlur;
export type ProgressiveBlurProps = ToneProgressiveBlurProps;
export default ToneProgressiveBlur;
