import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneKbd, toneFontFamily } from "nsh-tone";

function KbdShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneKbd</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI shortcut keys · keycap / outline / flat · sizes · key combinations
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneKbd keys={["⌘", "K"]} />
        <ToneKbd keys={["Ctrl", "Shift", "P"]} separator="+" />
        <ToneKbd keys={["⌘", "⌥", "Space"]} />
        <ToneKbd label="Esc" />
        <ToneKbd label="Enter" />
        <ToneKbd label="Tab" />
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>Sizes</Text>
        <ToneKbd size="sm" label="K" />
        <ToneKbd size="md" label="K" />
        <ToneKbd size="lg" label="K" />
        <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>Variants</Text>
        <ToneKbd variant="keycap" label="Keycap" />
        <ToneKbd variant="outline" label="Outline" />
        <ToneKbd variant="flat" label="Flat" />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><KbdShot /></Window>);
