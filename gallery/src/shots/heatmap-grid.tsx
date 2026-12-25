import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { HeatmapGridDemo } from "../demos/heatmap-grid";

function HeatmapGridShot() {
  return (
    <View
      style={{
        flex: 1,
        paddingLeft: 38,
        paddingRight: 38,
        paddingTop: 20,
        paddingBottom: 20,
        gap: 12,
        backgroundColor: String(token("tone-bg")),
      }}
    >
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneHeatmapGrid
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI activity heatmap · 7-day weeks · 5 intensity levels · roving focus + hover readout
        </Text>
      </View>
      <HeatmapGridDemo />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <HeatmapGridShot />
  </Window>
));
