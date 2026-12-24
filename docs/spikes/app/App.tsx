import { mount, signal, Text, View, setTheme, token, colorScheme } from "nsh";
import { Input } from "nsh/base";
import { Window } from "nsh/desktop";

function App() {
  const text = signal("");
  const composing = signal("none");
  const custom = signal(false);
  const toggleTheme = () => {
    if (custom()) {
      setTheme(null);
      custom.set(false);
    } else {
      setTheme({ cssVars: { theme: { radius: "22px" }, light: { primary: "#ff0000" }, dark: { primary: "#ff0000" } } });
      custom.set(true);
    }
  };
  return (
    <View style={{ flex: 1, padding: 20, gap: 8 }}>
      <Text testID="scheme">{colorScheme()}</Text>
      <Text testID="primary">{token("primary")}</Text>
      <Text testID="radius">{`${token("radius")}`}</Text>
      <Text testID="composing">{composing()}</Text>
      <Text testID="value">{text()}</Text>
      <View testID="grad" class="bg-clip-text text-transparent bg-linear-to-r from-sky-500 to-purple-600">
        <Text>Gradient</Text>
      </View>
      <View testID="mask" style={{ maskImage: "linear-gradient(to bottom, transparent 0%, black 100%)" }} />
      <View testID="squircle" class="rounded-xl corner-squircle" />
      <View testID="glass" class="backdrop-blur-md" />
      <Input
        value={text()}
        onChange={(e: { value: string }) => text.set(e.value)}
        onCompositionChange={(e: { composing: boolean; text: string }) => composing.set(`${e.composing}:${e.text}`)}
      />
      <View testID="toggle" onPress={toggleTheme}>
        <Text>toggle</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main">{App}</Window>);
