import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { PresetTileDemo } from "../demos/preset-tile";

function PresetTileShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>TonePresetTile</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI preset tile · 2–4 columns · active overlay · tone tint · meta · disabled · standalone
        </Text>
      </View>
      <PresetTileDemo />
    </View>
  );
}

mount(() => <Window id="main"><PresetTileShot /></Window>);
