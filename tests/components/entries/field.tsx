import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneField, ToneInput } from "nsh-tone";

function FieldFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Field fixtures</Text>
      <View style={{ width: 360, gap: 14 }}>
        <ToneField testID="field-basic" label="Email" description="Receipts and theme updates only">
          <ToneInput testID="field-basic-input" placeholder="you@example.com" />
        </ToneField>
        <ToneField testID="field-required" label="API key" required>
          <ToneInput testID="field-required-input" placeholder="sk-..." />
        </ToneField>
        <ToneField
          testID="field-error"
          label="Email"
          required
          description="We never share it"
          error="Enter a valid email"
        >
          <ToneInput testID="field-error-input" value="bad" invalid />
        </ToneField>
        <ToneField testID="field-error-true" label="Name" error={true} description="Required">
          <ToneInput testID="field-error-true-input" />
        </ToneField>
        <ToneField testID="field-optional" label="Website" optional optionalLabel="可选">
          <ToneInput testID="field-optional-input" />
        </ToneField>
        <ToneField testID="field-disabled" label="Locked" required disabled>
          <ToneInput testID="field-disabled-input" disabled value="read only" />
        </ToneField>
        <ToneField
          testID="field-trailing"
          label="Password"
          trailing={<Text testID="field-trailing-link" style={{ fontSize: 12, color: String(token("tone-accent")) }}>Forgot?</Text>}
        >
          <ToneInput testID="field-trailing-input" />
        </ToneField>
        <ToneField testID="field-unlabeled" description="Standalone help">
          <ToneInput testID="field-unlabeled-input" />
        </ToneField>
      </View>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><FieldFixture /></Window>);
