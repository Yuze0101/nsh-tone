import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneAccordion, type ToneAccordionItem } from "nsh-tone";

function AccordionFixture() {
  const log = signal("none");
  const changed = signal("none");
  const controlled = signal(["first"]);
  const note = (line: string) => log.set(line);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  const singleItems: ToneAccordionItem[] = [
    { id: "tokens", title: "Design tokens", content: <Text>Tokens body</Text> },
    { id: "motion", title: "Motion physics", content: <Text>Motion body</Text> },
    { id: "locked", title: "Locked section", disabled: true, content: <Text>Locked body</Text> },
  ];
  const multiItems: ToneAccordionItem[] = [
    { id: "one", title: "First layer", content: <Text>One body</Text> },
    { id: "two", title: "Second layer", content: <Text>Two body</Text> },
  ];
  const keepItems: ToneAccordionItem[] = [
    { id: "only", title: "Always open", content: <Text>Only body</Text> },
  ];
  const controlledItems: ToneAccordionItem[] = [
    { id: "first", title: "Controlled A", content: <Text>First body</Text> },
    { id: "second", title: "Controlled B", content: <Text>Second body</Text> },
  ];
  const disabledItems: ToneAccordionItem[] = [
    { id: "x", title: "Off whole", content: <Text>Off body</Text> },
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Accordion fixtures</Text>
      <ToneAccordion
        testID="acc-single"
        items={singleItems}
        defaultValue={["tokens"]}
        accessibilityLabel="Accordion sections"
        onValueChange={(v) => note(v.join(","))}
        onChange={(e) => changed.set(e.value.join(","))}
      />
      <ToneAccordion testID="acc-multi" items={multiItems} multiple />
      <ToneAccordion testID="acc-keep" items={keepItems} defaultValue={["only"]} collapsible={false} />
      <ToneAccordion
        testID="acc-controlled"
        items={controlledItems}
        value={controlled()}
        onValueChange={(v) => {
          controlled.set(v);
          note(`ctrl ${v.join(",")}`);
        }}
      />
      <ToneAccordion testID="acc-disabled" items={disabledItems} disabled defaultValue={["x"]} />
      <Text testID="log">{`Log: ${log()}`}</Text>
      <Text testID="changed">{`Changed: ${changed()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><AccordionFixture /></Window>);
