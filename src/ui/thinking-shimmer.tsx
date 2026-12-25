/**
 * ToneThinkingShimmer — Tone UI's inline reasoning/loading status label on a
 * plain View + Text (bucket B: View (animate-pulse)).
 *
 * Renders a 14pt/500 muted single-line truncated shimmer label with an
 * optional 13pt muted tabular elapsed duration (`N.Ns`) beside it. The root
 * is a polite `role="status"` live region; the label pulses through Tailwind
 * `animate-pulse` unless `reduceMotion()` is on.
 *
 * NSH deviations are documented in `docs-site/src/content/api/thinking-shimmer.*.md`:
 * Tone animates a muted → ink → muted `background-clip: text` gradient sweep
 * over 1.8s; NSH cannot animate gradient background positions, so the static
 * muted color pulses instead, and `className` maps to `class`/`className` with
 * an optional `style` and `testID`.
 */
import { reduceMotion, Text, View, type ViewStyle } from "nsh";
import {
  formatThinkingElapsed,
  read,
  thinkingShimmerLook,
  type Live,
} from "../looks";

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
 * ToneThinkingShimmer: a pulsing muted status label with optional elapsed
 * seconds inside a polite status region.
 */
export function ToneThinkingShimmer(props: ToneThinkingShimmerProps) {
  const look = thinkingShimmerLook({ style: () => read(props.style) });
  const elapsed = () => formatThinkingElapsed(read(props.elapsedSec));
  const rootClass = () =>
    [props.className, props.class, reduceMotion() ? "" : "animate-pulse"]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <View
      testID={props.testID}
      class={rootClass()}
      style={look.rootStyle}
      role="status"
      accessibilityLiveRegion="polite"
      accessibilityLabel={props.accessibilityLabel ?? undefined}
    >
      <Text
        testID={props.testID ? `${props.testID}-label` : undefined}
        style={look.labelStyle}
      >
        {props.text}
      </Text>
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
