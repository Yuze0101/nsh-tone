import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { RatingDemo } from "../demos/rating";

function RatingShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneRating</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI rating · star / circle glyphs · half steps · clearable · tones · sizes · readOnly · disabled · error
        </Text>
      </View>
      <RatingDemo />
    </View>
  );
}

mount(() => <Window id="main"><RatingShot /></Window>);
