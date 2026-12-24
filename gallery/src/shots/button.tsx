import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { ButtonDemo } from "../demos/button";

function ButtonShot() {
  return (
    <View
      style={{
        flex: 1,
        padding: 24,
        gap: 14,
        backgroundColor: String(token("tone-bg")),
      }}
    >
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneButton</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI button · 6 variants × xs–lg · loading · selected · disabled
        </Text>
      </View>
      <ButtonDemo />
    </View>
  );
}

mount(() => <Window id="main"><ButtonShot /></Window>);
