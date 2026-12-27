import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneField, ToneFieldGroup, ToneFieldset, ToneInput, type ToneFieldGroupColumns } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

function FieldGroupFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const columns = signal<ToneFieldGroupColumns>(2);
  const disabled = signal(false);
  const locked = signal(true);
  const org = signal("Tone Labs");
  const tax = signal("US-94-2026");
  const presses = signal(0);
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 16, backgroundColor: bg() }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Text>Field group fixtures</Text>
        <ToneButton testID="fg-scheme" size="sm" variant="ghost" label="Toggle scheme" onPress={scheme} />
        <ToneButton
          testID="fg-columns"
          size="sm"
          variant="ghost"
          label={`Columns ${columns()}`}
          onPress={() => columns.set(columns() === 2 ? 1 : 2)}
        />
        <ToneButton
          testID="fg-disabled"
          size="sm"
          variant="ghost"
          label={disabled() ? "Enabled" : "Disabled"}
          onPress={() => disabled.set(!disabled())}
        />
        <ToneButton
          testID="fg-locked"
          size="sm"
          variant="ghost"
          label={locked() ? "Unlock fieldset" : "Lock fieldset"}
          onPress={() => locked.set(!locked())}
        />
      </View>
      <View style={{ width: 640, gap: 16 }}>
        <ToneFieldGroup
          testID="fg-billing"
          legend="Billing Profile"
          description="Details printed on invoices"
          columns={columns()}
        >
          <ToneField name="org" label="Organization" required>
            <ToneInput
              testID="fg-org"
              name="org"
              accessibilityLabel="Organization"
              value={org()}
              onChange={(e) => org.set(e.value)}
            />
          </ToneField>
          <ToneField name="tax" label="Tax ID">
            <ToneInput
              testID="fg-tax"
              name="tax"
              accessibilityLabel="Tax ID"
              value={tax()}
              onChange={(e) => tax.set(e.value)}
            />
          </ToneField>
        </ToneFieldGroup>
        <ToneFieldGroup testID="fg-single" legend="Address" columns={1}>
          <ToneField name="street" label="Street">
            <ToneInput testID="fg-street" name="street" accessibilityLabel="Street" defaultValue="88 Market St" />
          </ToneField>
          <ToneField name="city" label="City">
            <ToneInput testID="fg-city" name="city" accessibilityLabel="City" defaultValue="San Francisco" />
          </ToneField>
        </ToneFieldGroup>
        <ToneFieldGroup testID="fg-bare">
          <ToneField name="note" label="Note">
            <ToneInput testID="fg-note" name="note" accessibilityLabel="Note" placeholder="Optional" />
          </ToneField>
        </ToneFieldGroup>
        <ToneFieldGroup
          testID="fg-jsx"
          legend={
            <Text testID="fg-jsx-legend-text" style={{ fontSize: 15, fontWeight: 600, color: String(token("tone-ink")) }}>
              Custom legend
            </Text>
          }
          description={
            <Text testID="fg-jsx-description-text" style={{ fontSize: 14, color: muted() }}>
              Custom description
            </Text>
          }
          columns={2}
        >
          <ToneField name="a" label="Alpha">
            <ToneInput testID="fg-alpha" name="alpha" accessibilityLabel="Alpha" />
          </ToneField>
          <ToneField name="b" label="Beta">
            <ToneInput testID="fg-beta" name="beta" accessibilityLabel="Beta" />
          </ToneField>
        </ToneFieldGroup>
        <ToneFieldGroup
          testID="fg-desc"
          description="Only a description"
          columns={2}
        >
          <ToneField name="d1" label="First">
            <ToneInput testID="fg-d1" name="d1" accessibilityLabel="First" />
          </ToneField>
          <ToneField name="d2" label="Second">
            <ToneInput testID="fg-d2" name="d2" accessibilityLabel="Second" />
          </ToneField>
        </ToneFieldGroup>
        <ToneFieldGroup
          testID="fg-dis"
          legend="Locked group"
          description="Disabled with context"
          columns={2}
          disabled={disabled()}
        >
          <ToneField name="x" label="Field A">
            <ToneInput testID="fg-x" name="x" accessibilityLabel="Field A" defaultValue="locked" />
          </ToneField>
          <ToneButton
            testID="fg-press"
            label="Press"
            onPress={() => presses.update((n) => n + 1)}
          />
        </ToneFieldGroup>
        <ToneFieldset testID="fg-set" variant="card" legend="Fieldset" description="Inherited" disabled={locked()}>
          <ToneFieldGroup testID="fg-inherit" legend="Inherited group" columns={2}>
            <ToneField name="i1" label="Inherited A">
              <ToneInput testID="fg-i1" name="i1" accessibilityLabel="Inherited A" defaultValue="inside" />
            </ToneField>
            <ToneField name="i2" label="Inherited B">
              <ToneInput testID="fg-i2" name="i2" accessibilityLabel="Inherited B" defaultValue="inside" />
            </ToneField>
          </ToneFieldGroup>
        </ToneFieldset>
        <ToneFieldGroup
          testID="fg-narrow"
          legend="Narrow group"
          columns={2}
          viewportWidth={500}
        >
          <ToneField name="n1" label="Narrow A">
            <ToneInput testID="fg-n1" name="n1" accessibilityLabel="Narrow A" />
          </ToneField>
          <ToneField name="n2" label="Narrow B">
            <ToneInput testID="fg-n2" name="n2" accessibilityLabel="Narrow B" />
          </ToneField>
        </ToneFieldGroup>
        <Text testID="fg-log" style={{ fontSize: 12, color: muted() }}>
          {`presses ${presses()}`}
        </Text>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FieldGroupFixture />
  </Window>
));
