import { mount, Scroll, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneProgressiveBlur } from "nsh-tone";

const subtle = () => String(token("tone-bg-subtle"));

const ROWS = ["edge-layer-1", "edge-layer-2", "edge-layer-3", "edge-layer-4", "edge-layer-5", "edge-layer-6", "edge-layer-7"];

export function ProgressiveBlurFixture() {
  return (
    <View testID="pb-root" style={{ padding: 20, gap: 24, backgroundColor: String(token("tone-bg")), alignItems: "flex-start" }}>
      <View testID="pb-card" style={{ width: 320, height: 200, borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: String(token("tone-border")), backgroundColor: String(token("tone-bg-surface")) }}>
        <Scroll testID="pb-scroll" scrollbar={false} style={{ height: 200 }}>
          <View style={{ padding: 14, gap: 8 }}>
            {ROWS.map((row) => (
              <View testID={`pb-row-${row}`} style={{ height: 36, borderRadius: 10, backgroundColor: subtle(), paddingHorizontal: 14, alignItems: "center", justifyContent: "center" }}>
                <Text testID={`pb-row-${row}-text`} style={{ fontSize: 13, color: String(token("tone-ink")) }}>{row} · 24 ms</Text>
              </View>
            ))}
          </View>
        </Scroll>
        <ToneProgressiveBlur testID="pb-top" edge="top" intensity="regular" height={52} />
        <ToneProgressiveBlur testID="pb-bottom" edge="bottom" intensity="subtle" height={56} />
      </View>
      <View testID="pb-hcard" style={{ width: 320, height: 120, borderRadius: 16, overflow: "hidden", backgroundColor: subtle(), position: "relative" }}>
        <View style={{ padding: 14, gap: 6 }}>
          <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>left fade</Text>
        </View>
        <ToneProgressiveBlur testID="pb-left" edge="left" intensity="subtle" height={40} />
        <ToneProgressiveBlur testID="pb-right" edge="right" intensity="strong" height={36} />
      </View>
      <View testID="pb-pct" style={{ width: 320, height: 100, overflow: "hidden", position: "relative" }}>
        <ToneProgressiveBlur testID="pb-top-pct" edge="top" height="15%" />
        <ToneProgressiveBlur testID="pb-default" />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ProgressiveBlurFixture />
  </Window>
));
