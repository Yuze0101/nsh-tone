import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { InlineEditDemo } from "../demos/inline-edit";

function InlineEditShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneInlineEdit</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI inline edit · click-to-edit trigger · input well · validation · controls · multiline auto-grow · sizes
        </Text>
      </View>
      <InlineEditDemo />
    </View>
  );
}

mount(() => <Window id="main"><InlineEditShot /></Window>);
