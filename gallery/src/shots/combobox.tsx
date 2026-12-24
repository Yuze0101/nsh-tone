import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { ComboboxDemo } from "../demos/combobox";

function ComboboxShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneCombobox</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI combobox · editable filter · multiple chips · clearable · invalid · disabled
        </Text>
      </View>
      <ComboboxDemo />
    </View>
  );
}

mount(() => <Window id="main"><ComboboxShot /></Window>);
