import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton } from "nsh-tone";

function ButtonFixture() {
  const presses = signal(0);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const bg = String(token("tone-bg"));
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: bg }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton testID="btn-primary" label="Primary" variant="primary" onPress={() => presses.update((n) => n + 1)} />
        <ToneButton testID="btn-accent" label="Accent" variant="accent" />
        <ToneButton testID="btn-secondary" label="Secondary" variant="secondary" />
        <ToneButton testID="btn-ghost" label="Ghost" variant="ghost" />
        <ToneButton testID="btn-destructive" label="Delete" variant="destructive" />
        <ToneButton testID="btn-link" label="Link" variant="link" />
        <ToneButton testID="btn-disabled" label="Disabled" disabled />
        <ToneButton testID="btn-selected" label="Selected" variant="secondary" selected />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton testID="btn-xs" label="XS" size="xs" />
        <ToneButton testID="btn-sm" label="SM" size="sm" />
        <ToneButton testID="btn-md" label="MD" size="md" />
        <ToneButton testID="btn-lg" label="LG" size="lg" />
        <ToneButton testID="btn-icon" variant="secondary" size="icon" icon="search" accessibilityLabel="Search" />
        <ToneButton testID="btn-icon-sm" variant="ghost" size="icon-sm" icon="bell" accessibilityLabel="Alerts" />
        <ToneButton testID="btn-icon-lg" variant="accent" size="icon-lg" icon="plus" accessibilityLabel="Add" />
        <ToneButton testID="btn-leading" label="Search docs" variant="secondary" icon="search" trailingIcon="arrow-right" />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton testID="btn-loading" label="Saving" loading onPress={() => presses.update((n) => n + 10)} />
        <ToneButton testID="btn-loading-accent" label="Running" variant="accent" loading />
        <ToneButton testID="btn-full" label="Full width" fullWidth />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton testID="btn-busy" label="Busy" busy />
        <ToneButton testID="btn-scheme" label="Toggle scheme" variant="ghost" size="sm" onPress={scheme} />
        <Text testID="presses">{`Pressed ${presses()}`}</Text>
        <Text testID="scheme">{colorScheme()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ButtonFixture /></Window>);
