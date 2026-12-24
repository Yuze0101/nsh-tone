import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { CheckboxDemo } from "../demos/checkbox";

function CheckboxShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneCheckbox</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI checkbox · controlled · indeterminate · invalid · disabled · sm/md/lg
        </Text>
      </View>
      <CheckboxDemo />
    </View>
  );
}

mount(() => <Window id="main"><CheckboxShot /></Window>);
