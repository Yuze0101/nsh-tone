import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { FontSizeControlDemo } from "../demos/font-size-control";

function FontSizeControlShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneFontSizeControl</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI font size control · segmented 13/14/15/16px · stepper A-/Npx/A+ · theme fontSize scope · zh labels
        </Text>
      </View>
      <FontSizeControlDemo />
    </View>
  );
}

mount(() => <Window id="main"><FontSizeControlShot /></Window>);
