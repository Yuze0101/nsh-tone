import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { ButtonGroupDemo } from "../demos/button-group";

function ButtonGroupShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneButtonGroup</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI attached button group · paper host · hairline dividers · variants · sizes · vertical · detached · disabled
        </Text>
      </View>
      <ButtonGroupDemo />
    </View>
  );
}

mount(() => <Window id="main"><ButtonGroupShot /></Window>);
