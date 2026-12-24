/**
 * ToneScrollArea — Tone UI's scroll container on `nsh` `Scroll` and
 * `nsh/base` `Scrollbar` with the look in `looks/scroll.ts`.
 *
 * Native scrolling, flings, snapping, pull-to-refresh passthrough and scroll
 * events stay on `nsh` `Scroll`; the platform indicator is replaced by a
 * Tone `Scrollbar` overlay (12pt `tone-rail` track, 6pt muted thumb) that
 * follows the viewport, drags/presses scroll it, shows by `mode` and fades
 * with `motion`. Wrap it in a bounded box (`style={{ height }}` or
 * `style={{ flex: 1 }}`).
 */
import { reduceMotion, Scroll, View, type JSX, type ScrollEvent, type ScrollRef, type ViewStyle } from "nsh";
import { Scrollbar, type ScrollbarMode, type ScrollbarMotion } from "nsh/base";
import { read, scrollAreaLook, type Live, type ToneScrollAreaVariant } from "../looks";

export type { ToneScrollAreaVariant };

/** Tone's default bar timing: 160ms in, 220ms out, 1200ms idle. */
export const TONE_SCROLLBAR_MOTION: ScrollbarMotion = {
  enter: 160,
  exit: 220,
  idle: 1200,
  entrance: "fade",
  thumbHoverEntrance: "fade",
};

export interface ToneScrollAreaProps {
  children?: JSX.Element;
  /** `plain` (default, transparent), `outline`, `raised` (+ shadowXs) or `subtle` (recessed paper). */
  variant?: Live<ToneScrollAreaVariant | undefined>;
  /** Content padding in points (default 0), scrolled with the content. */
  padding?: Live<number | undefined>;
  /** Scroll sideways instead of vertically. */
  horizontal?: boolean;
  /** Show Tone's overlay scrollbar (default true). `false` hides it entirely. */
  scrollbar?: boolean;
  /** When the bar shows: `scrolling` (default), `hover` or `always`. */
  mode?: ScrollbarMode;
  /** Override the show/hide timing; defaults to `TONE_SCROLLBAR_MOTION` (reduced to instant under reduce-motion). */
  motion?: ScrollbarMotion;
  /** Shortest thumb length in points (default 36). */
  minThumbLength?: number;
  /** Fade content at edges with more content beyond (points, or per-edge start/end). */
  fadingEdgeLength?: number | { start?: number; end?: number };
  /** Overscroll past the edges (default true). */
  bounces?: boolean;
  /** Smooth mouse-wheel gliding on desktops. */
  smoothWheel?: boolean;
  /** Stop at viewport multiples. */
  pagingEnabled?: boolean;
  /** Stop at multiples of this length. */
  snapToInterval?: number;
  snapToOffsets?: number[];
  /** Room around the content. */
  contentInset?: Partial<{ top: number; right: number; bottom: number; left: number }>;
  /** Where the view starts. */
  contentOffset?: Partial<{ x: number; y: number }>;
  /** Reader name for the scrollbar, e.g. "Messages". */
  accessibilityLabel?: string | null;
  /** Root id; viewport defaults `${testID}-viewport` and bar `${testID}-bar`. */
  testID?: string;
  /** Extra root style (height, flex, width). */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes appended to the root. */
  class?: string;
  onScroll?: (e: ScrollEvent) => void;
  onScrollEnd?: (e: { offset: { x: number; y: number } }) => void;
  onScrollDragStart?: (e: { offset: { x: number; y: number } }) => void;
  onScrollDragEnd?: (e: { offset: { x: number; y: number } }) => void;
  onMomentumStart?: (e: { offset: { x: number; y: number } }) => void;
  onMomentumEnd?: (e: { offset: { x: number; y: number } }) => void;
}

export function ToneScrollArea(props: ToneScrollAreaProps) {
  let scroll!: ScrollRef;
  const horizontal = props.horizontal === true;
  const look = scrollAreaLook({
    variant: props.variant,
    padding: props.padding,
    horizontal,
    style: props.style,
  });
  const motion = (): ScrollbarMotion =>
    props.motion ?? (reduceMotion() ? { ...TONE_SCROLLBAR_MOTION, enter: 0, exit: 0 } : TONE_SCROLLBAR_MOTION);
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  return (
    <View testID={props.testID} class={props.class} style={look.style}>
      <Scroll
        ref={scroll}
        testID={id("viewport")}
        horizontal={horizontal}
        scrollbar={false}
        style={look.viewportStyle}
        contentStyle={look.contentStyle}
        fadingEdgeLength={props.fadingEdgeLength}
        bounces={props.bounces}
        smoothWheel={props.smoothWheel}
        pagingEnabled={props.pagingEnabled}
        snapToInterval={props.snapToInterval}
        snapToOffsets={props.snapToOffsets}
        contentInset={props.contentInset}
        contentOffset={props.contentOffset}
        onScroll={props.onScroll}
        onScrollEnd={props.onScrollEnd}
        onScrollDragStart={props.onScrollDragStart}
        onScrollDragEnd={props.onScrollDragEnd}
        onMomentumStart={props.onMomentumStart}
        onMomentumEnd={props.onMomentumEnd}
      >
        {props.children}
      </Scroll>
      {props.scrollbar === false ? null : (
        <Scrollbar
          scroll={scroll}
          testID={id("bar")}
          axis={horizontal ? "horizontal" : "vertical"}
          mode={props.mode ?? "scrolling"}
          motion={motion()}
          minThumbLength={props.minThumbLength ?? 36}
          accessibilityLabel={props.accessibilityLabel ?? undefined}
          style={look.trackStyle}
          thumbStyle={look.thumbStyle}
        />
      )}
    </View>
  );
}

export default ToneScrollArea;
