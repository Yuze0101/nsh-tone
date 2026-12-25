import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneTransitionPanel, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const bg = () => String(token("tone-bg"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

function Fact(props: { label: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: subtle(),
        gap: 3,
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: 600, color: ink() }}>{props.label}</Text>
      <Text style={{ fontSize: 12, color: muted() }}>{props.value}</Text>
    </View>
  );
}

function TransitionPanelShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: bg() }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
          ToneTransitionPanel
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI keyed view transition · directional slide + cross-fade · popped-out exit · RTL-aware
        </Text>
      </View>
      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          padding: 16,
          gap: 12,
        }}
      >
        <ToneTransitionPanel testID="shot-tp-panel" activeKey="2" direction={1}>
          <View
            testID="shot-tp-page"
            style={{
              width: "100%",
              padding: 14,
              gap: 8,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: border(),
              backgroundColor: subtle(),
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Step 2 · Motion</Text>
              <Text style={{ fontSize: 12, color: muted() }}>forward · direction 1</Text>
            </View>
            <Text style={{ fontSize: 12, color: muted() }}>
              Changing activeKey cross-fades the incoming scene from 14pt on the gentle spring while the outgoing scene slides
              away at 65% travel and fades in 110ms.
            </Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <View style={{ flex: 1, padding: 10, borderRadius: 8, backgroundColor: card(), gap: 2 }}>
                <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Enter</Text>
                <Text style={{ fontSize: 12, color: muted() }}>opacity 0→1 · x +14→0</Text>
              </View>
              <View style={{ flex: 1, padding: 10, borderRadius: 8, backgroundColor: card(), gap: 2 }}>
                <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Exit</Text>
                <Text style={{ fontSize: 12, color: muted() }}>opacity→0 · x −9.1pt</Text>
              </View>
              <View style={{ flex: 1, padding: 10, borderRadius: 8, backgroundColor: card(), gap: 2 }}>
                <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Settle</Text>
                <Text style={{ fontSize: 12, color: muted() }}>110ms exit curve · unmount</Text>
              </View>
            </View>
          </View>
        </ToneTransitionPanel>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <ToneButton size="xs" variant="ghost" label="Previous" />
          <ToneButton size="xs" variant="secondary" label="Next" />
          <ToneButton size="xs" variant="ghost" label="RTL" />
          <Text style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}>
            keyed scenes · first render settled · clips travel on both sides
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Fact label="Enter" value="Gentle spring 320 / 34 / 1 · opacity 0→1 from ±14pt" />
        <Fact label="Exit · popLayout" value="Absolute overlay, pointer + a11y off · −offset × 0.65 in 110ms" />
        <Fact label="Reduced · Instant · RTL" value="120ms fade · 0ms cut · RTL mirrors the travel sign" />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TransitionPanelShot />
  </Window>
));
