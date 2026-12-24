import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { MarkDemo } from "../demos/mark";

function MarkShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneMark · ToneSealDot</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI brand mark · surface / mono · seal dots · tones · sizes · pulse · cutout ring · status label
        </Text>
      </View>
      <MarkDemo />
    </View>
  );
}

mount(() => <Window id="main"><MarkShot /></Window>);
