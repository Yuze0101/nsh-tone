import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { DropdownDemo } from "../demos/dropdown-menu";

function DropdownShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneDropdownMenu</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI dropdown menu · actions · shortcuts · checkable · destructive
        </Text>
      </View>
      <DropdownDemo initialOpen />
    </View>
  );
}

mount(() => <Window id="main"><DropdownShot /></Window>);
