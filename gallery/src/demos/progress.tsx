import { signal, Text, View, token } from "nsh";
import { ToneProgress } from "nsh-tone";

/**
 * Gallery demo for `progress` (ToneProgress): a labeled budget bar driven by
 * a signal, a success bar without a header, an indeterminately pulsing accent
 * bar and a +10% trigger to exercise reactive updates.
 */
export function ProgressDemo() {
  const amount = signal(68);
  return (
    <View style={{ gap: 10 }}>
      <ToneProgress
        testID="demo-progress-budget"
        value={amount()}
        label="Import budget 导入预算"
        accessibilityLabel="Import budget"
      />
      <ToneProgress value={42} tone="success" accessibilityLabel="Synced" />
      <ToneProgress indeterminate tone="accent" accessibilityLabel="Syncing" />
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <View
          testID="gallery-progress-actions"
          onPress={() => amount.update((n) => (n + 10 > 100 ? 20 : n + 10))}
        >
          <Text style={{ fontSize: 12, fontWeight: 500, color: String(token("tone-ink")) }}>+10%</Text>
        </View>
        <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Tap +10% to test meter</Text>
      </View>
    </View>
  );
}
