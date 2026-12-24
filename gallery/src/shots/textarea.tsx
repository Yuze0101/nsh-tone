import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { TextareaDemo } from "../demos/textarea";

function TextareaShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneTextarea</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI textarea · counter · error · ghost · sm/md/lg · auto-grow
        </Text>
      </View>
      <TextareaDemo />
    </View>
  );
}

mount(() => <Window id="main"><TextareaShot /></Window>);
