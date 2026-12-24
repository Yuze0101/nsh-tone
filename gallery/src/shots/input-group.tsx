import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { InputGroupDemo } from "../demos/input-group";

function InputGroupShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneInputGroup</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI input group · frame · addons · labels · flush buttons · sizes · invalid · disabled
        </Text>
      </View>
      <InputGroupDemo />
    </View>
  );
}

mount(() => <Window id="main"><InputGroupShot /></Window>);
