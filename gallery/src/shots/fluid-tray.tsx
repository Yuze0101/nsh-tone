import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { FluidTrayDemo } from "../demos/fluid-tray";

function FluidTrayShot() {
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
          ToneFluidTray
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI single-surface height-morphing tray · inline card · bottom / centre glass · swipe dismiss · zh / en
        </Text>
      </View>
      <FluidTrayDemo />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FluidTrayShot />
  </Window>
));
