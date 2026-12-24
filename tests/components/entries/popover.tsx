import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, TonePopover } from "nsh-tone";

function PopoverFixture() {
  const basic = signal(false);
  const pos = signal(false);
  const log = signal("none");
  const cancels = signal(0);
  const position = signal("none");
  const outsidePress = signal(0);
  const note = (line: string) => log.set(line);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Popover fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", alignItems: "flex-start" }}>
      <TonePopover
        testID="pop-basic"
        trigger={<ToneButton testID="pop-basic-trigger" variant="secondary" label="Open card" />}
        open={basic()}
        title="Dimensions"
        description="Set the layout constraints"
        onCancel={() => cancels.set(cancels() + 1)}
        onOpenChange={(e) => {
          note(`basic ${e.open} ${e.reason}`);
          basic.set(e.open);
        }}
        footer={
          <ToneButton
            testID="pop-basic-done"
            size="sm"
            label="Done"
            onPress={() => {
              basic.set(false);
              note("done");
            }}
          />
        }
      >
        <View style={{ gap: 4 }}>
          <Text>Width 100%</Text>
          <Text>Height Auto</Text>
        </View>
      </TonePopover>
      <TonePopover
        testID="pop-plain"
        trigger={<ToneButton testID="pop-plain-trigger" variant="ghost" label="Plain popover" />}
        onOpenChange={(e) => note(`plain ${e.open} ${e.reason}`)}
      >
        <Text>Plain popover body</Text>
        <Text>Second line</Text>
      </TonePopover>
      <TonePopover
        testID="pop-close"
        showClose
        title="Notifications"
        description="Manage alerts"
        trigger={<ToneButton testID="pop-close-trigger" variant="ghost" label="Notifications" />}
        onOpenChange={(e) => note(`close ${e.open} ${e.reason}`)}
      >
        <Text>All caught up</Text>
      </TonePopover>
      <TonePopover
        testID="pop-pos"
        placement="right"
        align="start"
        offset={12}
        width={200}
        compact
        open={pos()}
        title="Placed"
        trigger={<ToneButton testID="pop-pos-trigger" label="Positioned" />}
        onOpenChange={(e) => {
          note(`pos ${e.open} ${e.reason}`);
          pos.set(e.open);
        }}
        onPosition={(e) => position.set(e.placement)}
      >
        <Text>Anchored right</Text>
      </TonePopover>
        <ToneButton testID="outside" label="Outside" onPress={() => outsidePress.set(outsidePress() + 1)} />
      </View>
      <Text testID="log">{`Log: ${log()}`}</Text>
      <Text testID="cancels">{`Cancels: ${cancels()}`}</Text>
      <Text testID="outside-presses">{`Outside: ${outsidePress()}`}</Text>
      <Text testID="position">{`Position: ${position()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><PopoverFixture /></Window>);
