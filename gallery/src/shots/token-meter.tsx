import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { TokenMeterDemo } from "../demos/token-meter";

function TokenMeterShot() {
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
          ToneTokenMeter
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI context-window token meter · progress ring · segmented breakdown · telemetry · budget tray
        </Text>
      </View>
      <TokenMeterDemo />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TokenMeterShot />
  </Window>
));
