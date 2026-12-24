import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { AspectRatioDemo } from "../demos/aspect-ratio";

function AspectRatioShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneAspectRatio</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI aspect-ratio frame · native aspectRatio · ratio picker · radius ladder · relative clipping · style overrides
        </Text>
      </View>
      <AspectRatioDemo />
    </View>
  );
}

mount(() => <Window id="main"><AspectRatioShot /></Window>);
