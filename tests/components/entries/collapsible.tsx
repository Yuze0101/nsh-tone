import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCollapsible, collapsibleLook } from "nsh-tone";

function CollapsibleFixture() {
  const log = signal("none");
  const open = signal(true);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const note = (line: string) => log.set(line);
  const label = collapsibleLook().labelStyle;

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Collapsible fixtures</Text>
      <View style={{ width: 360 }}>
        <ToneCollapsible
          testID="col-default"
          trigger="Build logs (3)"
          onOpenChange={(next) => note(`default ${next}`)}
        >
          <Text>Log line one</Text>
          <Text>Log line two</Text>
        </ToneCollapsible>
      </View>
      <View style={{ width: 360 }}>
        <ToneCollapsible
          testID="col-open"
          defaultOpen
          trigger="Sync output (3 lines)"
          onOpenChange={(next) => note(`sync ${next}`)}
        >
          <View testID="col-open-body" style={{ padding: 12, borderRadius: 10, backgroundColor: String(token("tone-bg-subtle")) }}>
            <Text>handbook-v3 index (46 docs)</Text>
            <Text>verified in 0.9s</Text>
          </View>
        </ToneCollapsible>
      </View>
      <View style={{ width: 360 }}>
        <ToneCollapsible
          testID="col-border"
          variant="bordered"
          defaultOpen
          trigger="Bordered section"
          onOpenChange={(next) => note(`border ${next}`)}
        >
          <Text>Bordered body</Text>
        </ToneCollapsible>
      </View>
      <View style={{ width: 360 }}>
        <ToneCollapsible
          testID="col-no-chevron"
          chevronSide="start"
          showChevron={false}
          trigger={<Text style={label}>No chevron here</Text>}
          onOpenChange={(next) => note(`plain ${next}`)}
        >
          <Text>Plain body</Text>
        </ToneCollapsible>
      </View>
      <View style={{ width: 360 }}>
        <ToneCollapsible
          testID="col-controlled"
          open={open()}
          trigger="Controlled section"
          onOpenChange={(next) => {
            open.set(next);
            note(`ctrl ${next}`);
          }}
        >
          <Text>Controlled body</Text>
        </ToneCollapsible>
      </View>
      <View style={{ width: 360 }}>
        <ToneCollapsible
          testID="col-disabled"
          disabled
          defaultOpen
          trigger="Disabled section"
        >
          <Text>Disabled body</Text>
        </ToneCollapsible>
      </View>
      <View style={{ width: 360 }}>
        <ToneCollapsible testID="col-start" chevronSide="start" trigger="Start chevron">
          <Text>Start body</Text>
        </ToneCollapsible>
      </View>
      <Text testID="log">{`Log: ${log()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><CollapsibleFixture /></Window>);
