import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneField, ToneInput, toneFontFamily } from "nsh-tone";

function FieldShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneField</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI form field · label row · description · alert error · optional / disabled · trailing
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <View style={{ flex: 1, gap: 12 }}>
          <ToneField
            label="Email"
            required
            description="Receipts and theme updates only"
            trailing={<Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>Help</Text>}
          >
            <ToneInput testID="shot-field-email" placeholder="you@example.com" />
          </ToneField>
          <ToneField label="API key" required error="Key must start with sk-" description="Hidden while the error shows">
            <ToneInput testID="shot-field-key" value="tone-123" invalid />
          </ToneField>
        </View>
        <View style={{ flex: 1, gap: 12 }}>
          <ToneField label="Website" optional optionalLabel="可选">
            <ToneInput testID="shot-field-site" placeholder="https://" />
          </ToneField>
          <ToneField label="Locked" required disabled>
            <ToneInput testID="shot-field-locked" value="Read only" disabled />
          </ToneField>
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><FieldShot /></Window>);
