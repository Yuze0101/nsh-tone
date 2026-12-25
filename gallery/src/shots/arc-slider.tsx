import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneArcSlider, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

const panel = () => ({
  flex: 1,
  paddingHorizontal: 14,
  paddingVertical: 12,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: border(),
  backgroundColor: card(),
  alignItems: "center" as const,
});

function ArcSliderShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: ink(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneArcSlider
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI Canvas arc dial · ticks · warm gradient · drag tooltip · invalid / disabled states
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "stretch" }}>
        <View style={panel()}>
          <Text style={{ fontSize: 12, color: muted() }}>Warm bottom arc · 68%</Text>
          <ToneArcSlider
            testID="shot-as-warm"
            value={68}
            width={260}
            ticks={21}
            tone="warm"
            showDragTooltip
            startIcon="sun-moon"
            endIcon="zap"
            accessibilityLabel="Brightness"
            formatValue={(v) => `${v}%`}
          />
          <Text style={{ fontSize: 12, color: secondary() }}>
            Bottom sweep 76° · 21 ticks (majors every 5) · warm gradient
          </Text>
        </View>
        <View style={panel()}>
          <Text style={{ fontSize: 12, color: muted() }}>Accent top arch · 35</Text>
          <ToneArcSlider
            testID="shot-as-top"
            value={35}
            min={0}
            max={100}
            step={5}
            width={240}
            ticks={13}
            arc="top"
            tone="accent"
            accessibilityLabel="Tilt"
          />
          <Text style={{ fontSize: 12, color: secondary() }}>
            Top arch mirrors the sweep · accent active arc · step 5
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "stretch" }}>
        <View style={panel()}>
          <Text style={{ fontSize: 12, color: muted() }}>Primary · 72</Text>
          <ToneArcSlider testID="shot-as-primary" value={72} width={200} ticks={11} accessibilityLabel="Level" />
        </View>
        <View style={panel()}>
          <Text style={{ fontSize: 12, color: muted() }}>Invalid · 85</Text>
          <ToneArcSlider
            testID="shot-as-invalid"
            value={85}
            width={200}
            ticks={5}
            invalid
            error="Out of range"
            accessibilityLabel="Limit"
          />
        </View>
        <View style={panel()}>
          <Text style={{ fontSize: 12, color: muted() }}>Disabled · 40</Text>
          <ToneArcSlider
            testID="shot-as-disabled"
            value={40}
            width={200}
            ticks={5}
            disabled
            accessibilityLabel="Disabled slider"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ArcSliderShot />
  </Window>
));
