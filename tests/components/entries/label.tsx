import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneLabel } from "nsh-tone";

function LabelFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 24, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Label fixtures</Text>
      <ToneLabel testID="label-default" label="Email" />
      <ToneLabel testID="label-required" label="Email" required />
      <ToneLabel testID="label-optional" label="Website" optional />
      <ToneLabel testID="label-optional-custom" label="备注" optional optionalLabel="可选" />
      <ToneLabel testID="label-optional-required" label="Both" optional required />
      <ToneLabel testID="label-muted" label="Hint" tone="muted" />
      <ToneLabel testID="label-invalid" label="API key" invalid required />
      <ToneLabel testID="label-disabled" label="Locked" disabled required />
      <ToneLabel testID="label-disabled-muted" label="Locked hint" disabled tone="muted" />
      <ToneLabel testID="label-sm" label="Small" size="sm" />
      <ToneLabel testID="label-lg" label="Large" size="lg" />
      <ToneLabel testID="label-a11y" label="Password" required accessibilityLabel="Password (required)" />
      <ToneLabel testID="label-custom">
        <Text style={{ fontSize: 18, color: String(token("tone-ink")) }}>Custom label</Text>
      </ToneLabel>
      <ToneLabel testID="label-styled" label="Styled" style={{ marginLeft: 12 }} />
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><LabelFixture /></Window>);
