import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { ScrollHeaderDemo } from "../demos/scroll-header";

function ScrollHeaderShot() {
  return (
    <View
      style={{
        flex: 1,
        paddingLeft: 38,
        paddingRight: 38,
        paddingTop: 20,
        paddingBottom: 20,
        gap: 12,
        backgroundColor: String(token("tone-bg")),
      }}
    >
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneScrollHeader
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI scroll-aware sticky glass header · flush at rest · bar paper when scrolled · feather / plain / bordered
        </Text>
      </View>
      <ScrollHeaderDemo />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ScrollHeaderShot />
  </Window>
));
