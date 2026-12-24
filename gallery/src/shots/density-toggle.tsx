import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { DensityToggleDemo } from "../demos/density-toggle";

function DensityToggleShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneDensityToggle</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI density toggle · compact / default / spacious · ToggleGroup track · local theme scope · legacy comfortable · zh/en
        </Text>
      </View>
      <DensityToggleDemo />
    </View>
  );
}

mount(() => <Window id="main"><DensityToggleShot /></Window>);
