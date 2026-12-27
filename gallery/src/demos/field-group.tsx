import { signal, Text, token, View } from "nsh";
import {
  ToneField,
  ToneFieldGroup,
  ToneInput,
  ToneSwitch,
  ToneToggleGroup,
  type ToneFieldGroupColumns,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

/**
 * Gallery demo for `field-group` (ToneFieldGroup): a two-column "Billing
 * profile" with a ruled legend/description header, a single-column "Shipping
 * address", and a lockable "Archived contact" group whose disabled state dims
 * to 45% and disables its nested ToneInputs through context. A column toggle
 * (2 / 1) and a lock switch drive a live status line and last-action log.
 */
export function FieldGroupDemo() {
  const columns = signal<ToneFieldGroupColumns>(2);
  const locked = signal(false);
  const org = signal("Tone Labs");
  const tax = signal("US-94-2026");
  const email = signal("billing@tone.dev");
  const street = signal("88 Market St");
  const city = signal("San Francisco");
  const contact = signal("Ada Wong");
  const role = signal("Founder");
  const last = signal("Billing profile");
  return (
    <View testID="demo-fg" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 700, gap: 16 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ gap: 2 }}>
            <Text testID="demo-fg-caption" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
              Billing &amp; shipping
            </Text>
            <Text style={{ fontSize: 12, color: muted() }}>
              Ruled legend header · responsive two-column grid · disabled group context
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
            <ToneToggleGroup
              testID="demo-fg-layout"
              accessibilityLabel="Columns"
              size="sm"
              value={String(columns())}
              items={[
                { value: "2", label: "2 col" },
                { value: "1", label: "1 col" },
              ]}
              onChange={({ value }) => {
                columns.set(value === "1" ? 1 : 2);
                last.set(`${value === "1" ? "Single" : "Two"}-column layout`);
              }}
            />
            <ToneSwitch
              testID="demo-fg-lock"
              label="Lock"
              size="sm"
              checked={locked()}
              onCheckedChange={(v) => {
                locked.set(v);
                last.set(v ? "Locked archived group" : "Unlocked archived group");
              }}
            />
          </View>
        </View>
        <ToneFieldGroup
          testID="demo-fg-billing"
          legend="Billing profile"
          description="Printed on invoices and receipts"
          columns={columns()}
        >
          <ToneField name="org" label="Organization" required>
            <ToneInput
              testID="demo-fg-org"
              name="org"
              accessibilityLabel="Organization"
              value={org()}
              onChange={(e) => {
                org.set(e.value);
                last.set(`org → ${e.value || "empty"}`);
              }}
            />
          </ToneField>
          <ToneField name="tax" label="Tax ID">
            <ToneInput
              testID="demo-fg-tax"
              name="tax"
              accessibilityLabel="Tax ID"
              value={tax()}
              onChange={(e) => {
                tax.set(e.value);
                last.set(`tax → ${e.value || "empty"}`);
              }}
            />
          </ToneField>
          <ToneField name="email" label="Billing email">
            <ToneInput
              testID="demo-fg-email"
              name="email"
              accessibilityLabel="Billing email"
              value={email()}
              onChange={(e) => {
                email.set(e.value);
                last.set(`email → ${e.value || "empty"}`);
              }}
            />
          </ToneField>
        </ToneFieldGroup>
        <ToneFieldGroup testID="demo-fg-shipping" legend="Shipping address" columns={1}>
          <ToneField name="street" label="Street">
            <ToneInput
              testID="demo-fg-street"
              name="street"
              accessibilityLabel="Street"
              value={street()}
              onChange={(e) => {
                street.set(e.value);
                last.set(`street → ${e.value || "empty"}`);
              }}
            />
          </ToneField>
          <ToneField name="city" label="City">
            <ToneInput
              testID="demo-fg-city"
              name="city"
              accessibilityLabel="City"
              value={city()}
              onChange={(e) => {
                city.set(e.value);
                last.set(`city → ${e.value || "empty"}`);
              }}
            />
          </ToneField>
        </ToneFieldGroup>
        <ToneFieldGroup
          testID="demo-fg-archive"
          legend="Archived contact"
          description="Locked group dims to 45% and disables its fields"
          columns={2}
          disabled={locked()}
        >
          <ToneField name="contact" label="Contact">
            <ToneInput
              testID="demo-fg-contact"
              name="contact"
              accessibilityLabel="Contact"
              value={contact()}
              onChange={(e) => {
                contact.set(e.value);
                last.set(`contact → ${e.value || "empty"}`);
              }}
            />
          </ToneField>
          <ToneField name="role" label="Role">
            <ToneInput
              testID="demo-fg-role"
              name="role"
              accessibilityLabel="Role"
              value={role()}
              onChange={(e) => {
                role.set(e.value);
                last.set(`role → ${e.value || "empty"}`);
              }}
            />
          </ToneField>
        </ToneFieldGroup>
      </View>
      <View
        testID="demo-fg-status-row"
        style={{
          width: "100%",
          maxWidth: 700,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 10,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: subtle(),
        }}
      >
        <Text testID="demo-fg-status" style={{ fontSize: 12, color: muted() }}>
          {`${columns()} col · ${locked() ? "locked" : "editable"} · ${org()} · ${tax()}`}
        </Text>
        <Text testID="demo-fg-last" style={{ fontSize: 12, fontWeight: 500, color: ink() }}>
          {last()}
        </Text>
      </View>
    </View>
  );
}
