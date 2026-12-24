import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSwitch, ToneThemeController, switchLook } from "nsh-tone";

function SwitchFixture() {
  const on = signal(true);
  const auto = signal(false);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const cycleAccent = () => ToneThemeController.setAccent("cobalt");
  const mdAccent = () => switchLook(() => true, { size: () => "md", tone: () => "accent" });
  const mdOff = () => switchLook(() => false, { size: () => "md", tone: () => "accent" });
  const mdPrimary = () => switchLook(() => true, { size: () => "md", tone: () => "primary" });
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <ToneSwitch
        testID="sw-controlled"
        label="Notifications"
        description="Email and push"
        checked={on()}
        onChange={(e) => on.set(e.checked)}
      />
      <Text testID="on-mirror">{`On ${String(on())}`}</Text>
      <ToneSwitch
        testID="sw-auto"
        label="Auto save"
        defaultChecked={false}
        onCheckedChange={(v) => auto.set(v)}
      />
      <Text testID="auto-mirror">{`Auto ${String(auto())}`}</Text>
      <ToneSwitch testID="sw-primary" label="Primary tone" tone="primary" checked={true} />
      <ToneSwitch testID="sw-disabled" label="Locked" disabled checked={true} />
      <ToneSwitch testID="sw-invalid" label="Invalid" required invalid checked={false} />
      <ToneSwitch testID="sw-bare" accessibilityLabel="Bare switch" checked={true} />
      <ToneSwitch testID="sw-start" label="Label first" labelPosition="start" checked={false} />
      <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
        <ToneSwitch testID="sw-sm" label="Small" size="sm" checked={true} />
        <ToneSwitch testID="sw-md" label="Medium" size="md" checked={true} />
        <ToneSwitch testID="sw-lg" label="Large" size="lg" checked={false} />
      </View>
      {/* Look previews to assert track/thumb token colours and sizes directly. */}
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <View testID="pv-track-accent" style={mdAccent().trackStyle} />
        <View testID="pv-track-off" style={mdOff().trackStyle} />
        <View testID="pv-track-primary" style={mdPrimary().trackStyle} />
        <View testID="pv-track-sm" style={switchLook(() => false, { size: () => "sm" }).trackStyle} />
        <View testID="pv-track-lg" style={switchLook(() => false, { size: () => "lg" }).trackStyle} />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <View style={{ position: "relative", width: 40, height: 22 }}>
          <View testID="pv-thumb-on" style={mdAccent().thumbStyle} />
        </View>
        <View style={{ position: "relative", width: 40, height: 22 }}>
          <View testID="pv-thumb-off" style={mdOff().thumbStyle} />
        </View>
        <View style={{ position: "relative", width: 40, height: 22 }}>
          <View testID="pv-thumb-primary" style={mdPrimary().thumbStyle} />
        </View>
      </View>
      <View testID="cycle-accent" onPress={cycleAccent}><Text>cycle accent</Text></View>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><SwitchFixture /></Window>);
