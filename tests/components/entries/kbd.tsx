import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneKbd } from "nsh-tone";

function KbdFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Kbd fixtures</Text>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <ToneKbd testID="kbd-single" label="Esc" />
        <ToneKbd testID="kbd-combo" keys={["⌘", "K"]} />
        <ToneKbd testID="kbd-ctrl" keys={["Ctrl", "Shift", "K"]} separator="+" accessibilityLabel="Command Shift K" />
        <ToneKbd testID="kbd-outline" variant="outline" label="Enter" />
        <ToneKbd testID="kbd-flat" variant="flat" label="Tab" />
        <ToneKbd testID="kbd-plain" variant="plain" label="⌘K" />
        <ToneKbd testID="kbd-sm" size="sm" label="A" />
        <ToneKbd testID="kbd-lg" size="lg" label="Esc" />
        <ToneKbd testID="kbd-styled" label="F1" style={{ marginLeft: 12 }} />
      </View>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><KbdFixture /></Window>);
