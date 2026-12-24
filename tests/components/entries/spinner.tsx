import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSpinner } from "nsh-tone";

function SpinnerFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Spinner fixtures</Text>
      <View style={{ flexDirection: "row", gap: 18, alignItems: "flex-start" }}>
        <ToneSpinner testID="spin-labeled" label="Loading…" />
        <ToneSpinner testID="spin-plain" />
        <ToneSpinner testID="spin-sm" size="sm" label="Small" />
        <ToneSpinner testID="spin-lg" size="lg" label="Large" />
        <ToneSpinner testID="spin-num" size={32} label="Huge" />
      </View>
      <View style={{ flexDirection: "row", gap: 18, alignItems: "flex-start" }}>
        <ToneSpinner testID="spin-primary" tone="primary" label="Primary" />
        <ToneSpinner testID="spin-accent" tone="accent" label="Accent" />
        <ToneSpinner testID="spin-muted" tone="muted" label="Muted" />
        <ToneSpinner testID="spin-success" tone="success" label="Saving" />
        <ToneSpinner testID="spin-warning" tone="warning" label="Warning" />
        <ToneSpinner testID="spin-danger" tone="danger" label="Danger" />
        <ToneSpinner testID="spin-info" tone="info" label="Info" />
        <ToneSpinner testID="spin-ai" tone="ai" label="AI" />
      </View>
      <View style={{ flexDirection: "row", gap: 18, alignItems: "flex-start" }}>
        <ToneSpinner testID="spin-bottom" label="Uploading" labelPlacement="bottom" />
        <ToneSpinner testID="spin-a11y" label="Loading…" accessibilityLabel="Fetching data" />
      </View>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><SpinnerFixture /></Window>);
