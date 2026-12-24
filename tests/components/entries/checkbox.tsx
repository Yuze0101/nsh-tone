import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCheckbox, checkboxLook, type ToneCheckedState } from "nsh-tone";

function CheckboxFixture() {
  const checked = signal(true);
  const mixed = signal<ToneCheckedState>("indeterminate");
  const auto = signal(false);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <ToneCheckbox
        testID="cb-controlled"
        label="Notifications"
        description="Email and push"
        checked={checked()}
        onChange={(e) => checked.set(e.checked)}
      />
      <Text testID="checked-mirror">{`Checked ${String(checked())}`}</Text>
      <ToneCheckbox
        testID="cb-mixed"
        label="Mixed selection"
        checked={mixed()}
        onChange={(e) => mixed.set(e.checked)}
      />
      <Text testID="mixed-mirror">{`Mixed ${String(mixed())}`}</Text>
      <ToneCheckbox
        testID="cb-uncontrolled"
        label="Auto save"
        defaultChecked={false}
        onCheckedChange={(on) => auto.set(on)}
      />
      <Text testID="auto-mirror">{`Auto ${String(auto())}`}</Text>
      <ToneCheckbox testID="cb-invalid" label="Terms" required invalid description="Must accept" checked={false} />
      <ToneCheckbox testID="cb-disabled" label="Locked" disabled checked={false} />
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
        <ToneCheckbox testID="cb-sm" label="Small" size="sm" checked={true} />
        <ToneCheckbox testID="cb-md" label="Medium" size="md" checked={false} />
        <ToneCheckbox testID="cb-lg" label="Large" size="lg" checked={true} />
        <ToneCheckbox testID="cb-bare" accessibilityLabel="Select row" checked={true} />
      </View>
      {/* Look previews to assert indicator token colours and sizes directly. */}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View testID="ind-accent" style={checkboxLook({ checked: () => true, size: () => "md" }).indicatorStyle} />
        <View testID="ind-invalid" style={checkboxLook({ checked: () => true, invalid: () => true, size: () => "md" }).indicatorStyle} />
        <View testID="ind-unchecked" style={checkboxLook({ checked: () => false, size: () => "md" }).indicatorStyle} />
        <View testID="ind-sm" style={checkboxLook({ checked: () => false, size: () => "sm" }).indicatorStyle} />
        <View testID="ind-lg" style={checkboxLook({ checked: () => false, size: () => "lg" }).indicatorStyle} />
      </View>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><CheckboxFixture /></Window>);
