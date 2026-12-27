import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { DesktopTitlebarDemo } from "../demos/desktop-titlebar";

function DesktopTitlebarShot() {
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
          ToneDesktopTitlebar
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI desktop titlebar · macOS &amp; Windows chrome · title block · command search trigger
        </Text>
      </View>
      <DesktopTitlebarDemo initialSearch />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DesktopTitlebarShot />
  </Window>
));
