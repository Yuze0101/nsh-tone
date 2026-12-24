import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneTooltip } from "nsh-tone";

function TooltipFixture() {
  const pinned = signal(false);
  const log = signal("none");
  const note = (line: string) => log.set(line);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 40, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Tooltip fixtures</Text>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneTooltip testID="tip-copy" label="Copy link" shortcut="⌘C" delay={100}>
          <ToneButton testID="tip-copy-btn" variant="secondary" label="Copy" />
        </ToneTooltip>
        <ToneTooltip testID="tip-del" label="Delete forever" placement="bottom" offset={10} delay={100}>
          <ToneButton testID="tip-del-btn" variant="ghost" label="Delete" />
        </ToneTooltip>
        <ToneTooltip
          testID="tip-rich"
          rich
          placement="right"
          delay={100}
          content={
            <View style={{ gap: 2 }}>
              <Text style={{ fontSize: 13 }}>Shipped yesterday</Text>
              <Text style={{ fontSize: 12 }}>Arriving Friday</Text>
            </View>
          }
        >
          <ToneButton testID="tip-rich-btn" variant="ghost" label="Order" />
        </ToneTooltip>
        <ToneTooltip
          testID="tip-pin"
          label="Pinned hint"
          delay={100}
          open={pinned()}
          onOpenChange={(e) => {
            pinned.set(e.open);
            note(`pin ${e.open} ${e.reason}`);
          }}
        >
          <ToneButton testID="tip-pin-btn" variant="ghost" label="Pin" />
        </ToneTooltip>
        <ToneTooltip testID="tip-off" label="Never shown" disabled>
          <ToneButton testID="tip-off-btn" variant="ghost" label="Off" />
        </ToneTooltip>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneButton
          testID="toggle-pin"
          size="sm"
          label="Toggle pinned"
          onPress={() => {
            pinned.set(!pinned());
            note(`pin toggle ${pinned()}`);
          }}
        />
        <Text testID="log">{`Log: ${log()}`}</Text>
        <View testID="toggle-scheme" onPress={scheme}>
          <Text>toggle scheme</Text>
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><TooltipFixture /></Window>);
