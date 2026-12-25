import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneThinkingShimmer } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const STATES: ReadonlyArray<{ text: string; elapsed?: number }> = [
  { text: "Analyzing context and design tokens...", elapsed: 2.4 },
  { text: "Checking component contracts and contrast ratios…", elapsed: 12 },
  { text: "Thinking", elapsed: 0.4 },
];

function ThinkingShimmerFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const index = signal(0);
  const current = () => STATES[index()]!;
  return (
    <View style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton testID="ts-toggle-scheme" size="xs" variant="secondary" label="Toggle scheme" onPress={scheme} />
        <ToneButton
          testID="ts-cycle"
          size="xs"
          variant="secondary"
          label="Cycle"
          onPress={() => index.set((index() + 1) % STATES.length)}
        />
      </View>
      <View testID="ts-column" style={{ width: 420, gap: 14 }}>
        <ToneThinkingShimmer
          testID="ts-main"
          text={current().text}
          elapsedSec={current().elapsed}
        />
        <ToneThinkingShimmer testID="ts-text" text="Thinking…" />
        <ToneThinkingShimmer testID="ts-zero" text="Reasoning" elapsedSec={0} />
        <ToneThinkingShimmer testID="ts-negative" text="Checking" elapsedSec={-3} />
        <ToneThinkingShimmer testID="ts-nan" text="Checking" elapsedSec={Number.NaN} />
        <ToneThinkingShimmer testID="ts-inf" text="Checking" elapsedSec={Number.POSITIVE_INFINITY} />
        <ToneThinkingShimmer
          testID="ts-zh"
          text="正在检索组件契约与对比度指标…"
          elapsedSec={1.25}
        />
        <ToneThinkingShimmer
          testID="ts-labelled"
          text="Running tools"
          elapsedSec={0.4}
          accessibilityLabel="Agent is thinking"
        />
        <View testID="ts-long-wrap" style={{ width: 240 }}>
          <ToneThinkingShimmer
            testID="ts-long"
            text="Checking component contracts and contrast ratios across the whole design system"
            elapsedSec={12.34}
          />
        </View>
        <ToneThinkingShimmer
          testID="ts-styled"
          class="opacity-100"
          className="min-w-0"
          text="Styled shimmer"
          elapsedSec={3.04}
          style={{ paddingLeft: 10, marginTop: 6 }}
        />
      </View>
      <Text testID="ts-log" style={{ fontSize: 12, color: muted() }}>
        {`state ${index()} · ${current().text} · ${current().elapsed ?? "none"}`}
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ThinkingShimmerFixture />
  </Window>
));
