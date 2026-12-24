import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { CodeBlockDemo } from "../demos/code-block";

function CodeBlockShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneCodeBlock</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI code block · tabs · highlight · diff lines · wrap · copy · collapse
        </Text>
      </View>
      <CodeBlockDemo />
    </View>
  );
}

mount(() => <Window id="main"><CodeBlockShot /></Window>);
