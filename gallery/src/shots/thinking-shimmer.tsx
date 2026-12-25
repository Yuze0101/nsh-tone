import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneThinkingShimmer, toneFontFamily } from "nsh-tone";

function ThinkingShimmerShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneThinkingShimmer
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI inline loading status · pulsing label · elapsed seconds · truncation
        </Text>
      </View>
      <View
        style={{
          width: 420,
          padding: 16,
          gap: 12,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: String(token("tone-border")),
          backgroundColor: String(token("tone-bg-surface")),
        }}
      >
        <ToneThinkingShimmer
          testID="shot-ths-main"
          text="Analyzing context and design tokens..."
          elapsedSec={2.4}
        />
        <ToneThinkingShimmer
          testID="shot-ths-zh"
          text="正在检索组件契约与对比度指标…"
          elapsedSec={1.25}
        />
        <ToneThinkingShimmer testID="shot-ths-plain" text="Thinking…" />
        <ToneThinkingShimmer testID="shot-ths-zero" text="Reasoning" elapsedSec={0} />
        <View style={{ width: 240 }}>
          <ToneThinkingShimmer
            testID="shot-ths-long"
            text="Checking component contracts and contrast ratios across the whole design system"
            elapsedSec={12.34}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ThinkingShimmerShot />
  </Window>
));
