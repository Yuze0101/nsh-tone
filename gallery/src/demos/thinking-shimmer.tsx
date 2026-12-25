import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneThinkingShimmer } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const PHASES: ReadonlyArray<string> = [
  "Analyzing context and design tokens...",
  "Checking component contracts and contrast ratios…",
  "Composing the answer",
];

/**
 * Gallery demo for `thinking-shimmer` (ToneThinkingShimmer): advances the
 * shimmer copy, ticks the elapsed seconds and shows zh and truncated rows.
 */
export function ThinkingShimmerDemo() {
  const index = signal(0);
  const elapsed = signal(2.4);
  const phase = () => PHASES[index()]!;
  return (
    <View testID="demo-ths-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <ToneButton
          testID="demo-ths-next"
          size="xs"
          variant="secondary"
          label="Next phase"
          onPress={() => index.set((index() + 1) % PHASES.length)}
        />
        <ToneButton
          testID="demo-ths-tick"
          size="xs"
          variant="secondary"
          label="+1.0s"
          onPress={() => elapsed.set(Number((elapsed() + 1).toFixed(1)))}
        />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
        <ToneThinkingShimmer testID="demo-ths-main" text={phase()} elapsedSec={elapsed()} />
        <ToneThinkingShimmer testID="demo-ths-zh" text="正在思考与校验…" elapsedSec={1.2} />
      </View>
      <View style={{ width: 260 }}>
        <ToneThinkingShimmer
          testID="demo-ths-long"
          text="Reading repository context and matching design tokens"
          elapsedSec={12}
        />
      </View>
      <Text testID="demo-ths-log" style={{ fontSize: 12, color: muted() }}>
        {`phase ${index()} · elapsed ${elapsed().toFixed(1)}s`}
      </Text>
    </View>
  );
}
