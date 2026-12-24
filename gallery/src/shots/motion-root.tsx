import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { MotionRootDemo } from "../demos/motion-root";

function MotionRootShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneMotionRoot</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI motion boundary · full / reduced / instant · transparent layout · transition styles follow the resolved tier
        </Text>
      </View>
      <MotionRootDemo />
    </View>
  );
}

mount(() => <Window id="main"><MotionRootShot /></Window>);
