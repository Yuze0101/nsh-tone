import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { DrawerDemo } from "../demos/drawer";

function DrawerShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>
          ToneDrawer
        </Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI bottom drawer · grabber · swipe to dismiss · icon header · scrollable body · fixed footer
        </Text>
      </View>
      <DrawerDemo initialOpen />
    </View>
  );
}

mount(() => <Window id="main"><DrawerShot /></Window>);
