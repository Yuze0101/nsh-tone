import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneTabs, type ToneTabItem } from "nsh-tone";

function TabsFixture() {
  const log = signal("none");
  const changed = signal("none");
  const under = signal("plan");
  const vert = signal("first");
  const note = (line: string) => log.set(line);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  const segItems: ToneTabItem[] = [
    { id: "overview", label: "Overview", icon: "layers", content: <Text>Overview panel</Text> },
    { id: "tokens", label: "Tokens", content: <Text>Tokens panel</Text> },
    { id: "audit", label: "Audit", content: <Text>Audit panel</Text> },
    { id: "locked", label: "Locked", disabled: true, content: <Text>Locked panel</Text> },
  ];
  const underItems: ToneTabItem[] = [
    { id: "plan", label: "Plan", content: <Text>Plan panel</Text> },
    { id: "usage", label: "Usage", content: <Text>Usage panel</Text> },
    { id: "billing", label: "Billing", content: <Text>Billing panel</Text> },
  ];
  const vertItems: ToneTabItem[] = [
    { id: "first", label: "First", content: <Text>First panel</Text> },
    { id: "second", label: "Second", content: <Text>Second panel</Text> },
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 30, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Tabs fixtures</Text>
      <ToneTabs
        testID="tabs-seg"
        items={segItems}
        accessibilityLabel="Sections"
        onValueChange={(v) => note(v)}
        onChange={(e) => changed.set(e.value)}
      />
      <Text testID="log">{`Log: ${log()}`}</Text>
      <Text testID="changed">{`Changed: ${changed()}`}</Text>
      <ToneTabs
        testID="tabs-underline"
        variant="underline"
        value={under()}
        items={underItems}
        onValueChange={(v) => {
          under.set(v);
          note(`under ${v}`);
        }}
      />
      <ToneTabs
        testID="tabs-vert"
        orientation="vertical"
        value={vert()}
        items={vertItems}
        onValueChange={(v) => {
          vert.set(v);
          note(`vert ${v}`);
        }}
      />
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><TabsFixture /></Window>);
