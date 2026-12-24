import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { MenubarDemo } from "../demos/menubar";

function MenubarShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneMenubar</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI menubar · titles · dropdown menus · shortcuts · checkable rows · hover switching
        </Text>
      </View>
      <MenubarDemo initialOpen />
    </View>
  );
}

mount(() => <Window id="main"><MenubarShot /></Window>);
