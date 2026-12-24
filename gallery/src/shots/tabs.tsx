import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { TabsDemo } from "../demos/tabs";

function TabsShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneTabs</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI tabs · segmented + underline · panels · controlled value
        </Text>
      </View>
      <TabsDemo />
      <View style={{ height: 8 }} />
      <TabsDemo variant="underline" initialValue="tokens" />
    </View>
  );
}

mount(() => <Window id="main"><TabsShot /></Window>);
