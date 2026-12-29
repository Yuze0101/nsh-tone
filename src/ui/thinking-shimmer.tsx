/**
 * ToneThinkingShimmer — Tone UI's inline reasoning/loading status label.
 *
 * Renders a 14pt/500 muted single-line truncated shimmer label with an
 * optional 13pt muted tabular elapsed duration (`N.Ns`) beside it. The root
 * is a polite `role="status"` live region.
 *
 * Tone's web CSS sweeps a `muted → ink → muted` gradient across the text with
 * `background-clip: text` over 1.8s. NSH cannot animate gradient background
 * positions or per-span text colors inside one text, so the label is rendered
 * as a row of single-character `<Text>` nodes, each with its own interpolated
 * color from an `AnimatedValue`: a soft highlight band travels across the
 * characters on the same 1.8s loop. Under `reduceMotion()` the plain muted
 * single-text label is rendered instead and no animation runs.
 */
import {
  Animated,
  cleanup,
  createAnimatedValue,
  Easing,
  effect,
  reduceMotion,
  Text,
  View,
  type AnimatedNode,
  type TextStyle,
  type ViewStyle,
} from "nsh";
import {
  formatThinkingElapsed,
  read,
  thinkingShimmerLook,
  toneColor,
  type Live,
} from "../looks";

/** Duration of one left-to-right highlight sweep, matching Tone's CSS 1.8s. */
export const THINKING_SHIMMER_DURATION_MS = 1800;
/** Half-width of the highlight band as a fraction of the label length. */
const SHIMMER_BAND = 0.28;

export interface ToneThinkingShimmerProps {
  /** Shimmering status label displayed during reasoning or generation. */
  text: string;
  /** Optional elapsed reasoning duration in seconds, rendered as `N.Ns`; negative or non-finite values are hidden. */
  elapsedSec?: number;
  /** Reader name override for the status region (NSH addition). */
  accessibilityLabel?: string | null;
  /** Extra root classes (alias of `className`). */
  class?: string;
  /** Extra root classes. */
  className?: string;
  /** Extra root style merged over the inline row (NSH addition). */
  style?: Live<ViewStyle | undefined>;
  /** Root `testID`; suffixes `-label` and `-elapsed`. */
  testID?: string;
}

/**
 * Builds the color node for one character: the sweep value `0..1` moves a
 * highlight center from `-BAND` to `1 + BAND`, so a character at `position`
 * peaks when the center passes over it. `inputRange` stays strictly ascending
 * for every centered character position `(index + 0.5) / count` in `(0, 1)`.
 */
function shimmerColor(
  sweep: AnimatedNode,
  position: number,
  base: string,
  highlight: string,
): AnimatedNode {
  const center = (position + SHIMMER_BAND) / (1 + 2 * SHIMMER_BAND);
  const half = SHIMMER_BAND / (1 + 2 * SHIMMER_BAND);
  const start = center - half;
  const end = center + half;
  return sweep.interpolate({
    inputRange: [0, start, center, end, 1],
    outputRange: [base, base, highlight, base, base],
  });
}

function ShimmerLabel(props: {
  text: string;
  sweep: AnimatedNode;
  containerStyle: ViewStyle;
  textStyle: TextStyle;
  testID?: string;
}) {
  const chars = () => Array.from(props.text);
  const base = () => toneColor("tone-ink-muted");
  const highlight = () => toneColor("tone-ink");
  const charStyle = (index: number): TextStyle => ({
    ...props.textStyle,
    flexShrink: 0,
    color: shimmerColor(
      props.sweep,
      (index + 0.5) / chars().length,
      base(),
      highlight(),
    ),
  });
  return (
    <View
      testID={props.testID}
      style={props.containerStyle}
      accessibilityElementsHidden
    >
      {chars().map((char, index) => (
        <Text style={charStyle(index)}>{char}</Text>
      ))}
    </View>
  );
}

/**
 * ToneThinkingShimmer: a shimmering muted status label with optional elapsed
 * seconds inside a polite status region.
 */
export function ToneThinkingShimmer(props: ToneThinkingShimmerProps) {
  const look = thinkingShimmerLook({ style: () => read(props.style) });
  const elapsed = () => formatThinkingElapsed(read(props.elapsedSec));
  const sweeping = () => !reduceMotion();
  const sweep = createAnimatedValue(0);
  const loop = Animated.loop(
    Animated.timing(sweep, {
      toValue: 1,
      duration: THINKING_SHIMMER_DURATION_MS,
      easing: Easing.linear,
    }),
    { resetBeforeIteration: true },
  );

  effect(() => {
    if (!sweeping()) {
      loop.stop();
      sweep.set(0);
      return;
    }
    loop.start();
  });
  cleanup(() => {
    loop.stop();
  });

  const rootClass = () =>
    [props.className, props.class].filter(Boolean).join(" ") || undefined;
  const statusLabel = () => {
    const duration = elapsed();
    return props.accessibilityLabel ?? (duration ? `${props.text} ${duration}` : props.text);
  };
  const labelContainerStyle: ViewStyle = {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
    minWidth: 0,
    overflow: "hidden",
  };
  const label = () => {
    const testID = props.testID ? `${props.testID}-label` : undefined;
    if (!sweeping()) {
      return (
        <Text testID={testID} style={look.labelStyle}>
          {props.text}
        </Text>
      );
    }
    return (
      <ShimmerLabel
        testID={testID}
        text={props.text}
        sweep={sweep}
        containerStyle={labelContainerStyle}
        textStyle={look.labelStyle}
      />
    );
  };

  return (
    <View
      testID={props.testID}
      class={rootClass()}
      style={look.rootStyle}
      role="status"
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={statusLabel()}
    >
      {label()}
      {elapsed() !== null ? (
        <Text
          testID={props.testID ? `${props.testID}-elapsed` : undefined}
          style={look.elapsedStyle}
        >
          {elapsed()}
        </Text>
      ) : null}
    </View>
  );
}

export type ThinkingShimmerProps = ToneThinkingShimmerProps;
export const ThinkingShimmer = ToneThinkingShimmer;
export default ToneThinkingShimmer;
