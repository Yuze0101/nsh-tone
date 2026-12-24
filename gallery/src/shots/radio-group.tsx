import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { RadioGroupDemo } from "../demos/radio-group";

function RadioGroupShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneRadioGroup</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI radio group · list · cards · invalid · horizontal · 14/16/20pt rings
        </Text>
      </View>
      <RadioGroupDemo />
    </View>
  );
}

mount(() => <Window id="main"><RadioGroupShot /></Window>);
