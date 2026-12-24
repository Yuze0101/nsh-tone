import { signal, Text, token, View } from "nsh";
import {
  ToneForm,
  ToneFieldset,
  ToneField,
  ToneInput,
  ToneButton,
  type ToneFormErrorsMap,
} from "nsh-tone";

const inkMuted = () => String(token("tone-ink-muted"));
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Gallery demo for `form` (ToneForm + ToneFieldset): a card fieldset with
 * required project name and alert email fields, an errors map that blocks
 * submit until valid, onFormSubmit validation, Enter submission and a live
 * status line.
 */
export function FormDemo() {
  const name = signal("ag");
  const email = signal("ops@acme.dev");
  const errors = signal<ToneFormErrorsMap>({ name: "At least 3 characters" });
  const submits = signal(0);
  const raws = signal(0);
  const saved = signal("none");
  const clearError = (key: string) =>
    errors.update((prev) => {
      if (prev[key] === undefined) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  return (
    <View testID="demo-form-wrap" style={{ gap: 10 }}>
      <ToneForm
        testID="demo-form"
        aria-label="Project form"
        errors={errors()}
        onSubmit={() => raws.update((n) => n + 1)}
        onFormSubmit={(values) => {
          const v = values as { name?: string; email?: string };
          if (!v.name || v.name.trim().length < 3) {
            errors.update((prev) => ({ ...prev, name: "At least 3 characters" }));
            return;
          }
          if (!v.email || !EMAIL_RE.test(v.email.trim())) {
            errors.update((prev) => ({ ...prev, email: "Enter a valid email" }));
            return;
          }
          errors.set({});
          submits.update((n) => n + 1);
          saved.set(`${v.name} · ${v.email}`);
        }}
      >
        <ToneFieldset
          testID="demo-form-project"
          variant="card"
          legend="Project"
          description="Shown on builds and alert emails"
        >
          <ToneField
            name="name"
            label="Project name"
            required
            hint="3+ chars"
            description="At least 3 characters"
          >
            <ToneInput
              testID="demo-form-name"
              name="name"
              accessibilityLabel="Project name"
              placeholder="e.g. alpha"
              value={name()}
              onChange={(e) => {
                name.set(e.value);
                if (e.value.trim().length >= 3) clearError("name");
              }}
            />
          </ToneField>
          <ToneField
            name="email"
            label="Alert email"
            required
            description="Used for build alerts"
          >
            <ToneInput
              testID="demo-form-email"
              name="email"
              accessibilityLabel="Alert email"
              placeholder="name@tone.dev"
              value={email()}
              onChange={(e) => {
                email.set(e.value);
                if (EMAIL_RE.test(e.value.trim())) clearError("email");
              }}
            />
          </ToneField>
        </ToneFieldset>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <Text testID="demo-form-status" style={{ fontSize: 12, color: inkMuted() }}>
            {`submits ${submits()} · raw ${raws()} · saved ${saved()}`}
          </Text>
          <ToneButton testID="demo-form-submit" type="submit" size="sm" label="Submit" />
        </View>
      </ToneForm>
    </View>
  );
}
