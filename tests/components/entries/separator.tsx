import { mount, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSeparator } from "nsh-tone";

function SeparatorFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Separator fixtures</Text>
      <View style={{ width: 300, gap: 12 }}>
        <ToneSeparator testID="sep-default" />
        <ToneSeparator testID="sep-subtle" tone="subtle" />
        <ToneSeparator testID="sep-strong" tone="strong" />
        <ToneSeparator testID="sep-thick" thickness={2} />
        <ToneSeparator testID="sep-styled" tone="strong" thickness={3} style={{ height: 7 }} />
        <ToneSeparator testID="sep-labeled" label="or continue with" />
        <ToneSeparator testID="sep-labeled-subtle" tone="subtle" label="Section 分组" thickness={2} />
      </View>
      <View testID="vertical-row" style={{ flexDirection: "row", alignItems: "center", gap: 12, height: 64 }}>
        <Text>Left · 左</Text>
        <ToneSeparator testID="sep-vertical" orientation="vertical" />
        <Text>Right · 右</Text>
        <ToneSeparator testID="sep-vertical-thick" orientation="vertical" tone="strong" thickness={3} />
        <Text>End</Text>
      </View>
      <View style={{ width: 200, height: 24 }}>
        <ToneSeparator testID="sep-vertical-label" orientation="vertical" label="ignored" />
      </View>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><SeparatorFixture /></Window>);
