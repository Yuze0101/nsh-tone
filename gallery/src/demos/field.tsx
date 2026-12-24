import { signal, Text, View, token } from "nsh";
import { ToneField, ToneInput } from "nsh-tone";

/**
 * Gallery demo for `field` (ToneField): a labeled work email with description
 * and trailing link, beside an invalid required API key with an alert error.
 */
export function FieldDemo() {
  const email = signal("");
  return (
    <View testID="demo-field" style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
      <View style={{ flex: 1 }}>
        <ToneField
          testID="demo-field-email"
          label="Work email"
          required
          description="Used for receipts"
          trailing={<Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Help</Text>}
        >
          <ToneInput
            testID="demo-field-email-input"
            placeholder="you@team.com"
            value={email()}
            onChange={(e) => email.set(e.value)}
          />
        </ToneField>
      </View>
      <View style={{ flex: 1 }}>
        <ToneField
          testID="demo-field-error"
          label="API key"
          required
          error="Key must start with sk-"
          description="Hidden while the error shows"
        >
          <ToneInput testID="demo-field-error-input" value="tone-123" invalid />
        </ToneField>
      </View>
    </View>
  );
}
