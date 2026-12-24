import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { HoverCardDemo } from "../demos/hover-card";

function HoverCardShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneHoverCard</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI hover preview · profile card · 256pt paper · height-capped body · delays
        </Text>
      </View>
      <HoverCardDemo initialOpen />
    </View>
  );
}

mount(() => <Window id="main"><HoverCardShot /></Window>);
