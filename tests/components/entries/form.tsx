import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneForm,
  ToneFieldset,
  ToneFormField,
  ToneField,
  ToneInput,
  ToneTextarea,
  ToneButton,
  type ToneFormErrorsMap,
} from "nsh-tone";

const mirrorStyle = () => ({ fontSize: 12, color: String(token("tone-ink-muted")) });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const lastPrevented = signal(false);

function FormFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  // Basic form: errors map, submit handler precedence, values from named controls.
  const name = signal("ag");
  const email = signal("ops@acme.dev");
  const errors = signal<ToneFormErrorsMap>({ name: "At least 3 characters" });
  const submits = signal(0);
  const raws = signal(0);
  const cancels = signal(0);
  const saved = signal("none");
  const lastValues = signal("none");
  const clearError = (key: string) =>
    errors.update((prev) => {
      if (prev[key] === undefined) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  // Extra form: bare input error, textarea form error, explicit override, error={false}, card/disabled fieldsets.
  const ws = signal("tone-ui");
  const extraErrors = signal<ToneFormErrorsMap>({
    apiKey: "API key is required",
    bio: ["Too short", "Needs detail"],
    slug: "Slug taken",
    ignored: "Should be suppressed",
  });
  const lockedPresses = signal(0);
  const slugOverride = signal("Override error");
  const extraSubmits = signal(0);
  const extraRaw = signal(0);
  const extraValues = signal("none");

  // ToneFormField adapter.
  const touched = signal(false);
  const adapterErrors = signal<ReadonlyArray<unknown>>(["Too short"]);

  // Prevent default + explicit values merge.
  const preventNext = signal(false);
  const preventRaw = signal(0);
  const preventSubmits = signal(0);
  const preventLog = signal<string[]>(["start"]);
  const preventValues = signal("none");

  return (
    <View testID="root" style={{ flex: 1, padding: 20, flexDirection: "row", alignItems: "flex-start", gap: 20, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 420, gap: 14 }}>
        <ToneForm
          testID="form-basic"
          aria-label="Project form"
          errors={errors()}
          onSubmit={(ev) => {
            raws.update((n) => n + 1);
            lastPrevented.set(ev.defaultPrevented);
          }}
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
            saved.set(`saved ${v.name}|${v.email}`);
            lastValues.set(`name=${v.name};email=${v.email}`);
          }}
        >
          <ToneFieldset testID="form-profile" legend="Project" description="Manage core settings">
            <ToneField
              testID="field-name"
              name="name"
              label="Project name"
              required
              hint="3+ chars"
              description="At least 3 characters"
            >
              <ToneInput
                testID="input-name"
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
            <ToneField testID="field-email" name="email" label="Alert email" required description="Used for build alerts">
              <ToneInput
                testID="input-email"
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
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <ToneButton testID="btn-submit" type="submit" size="sm" label="Submit" />
            <ToneButton
              testID="btn-cancel"
              size="sm"
              variant="secondary"
              label="Cancel"
              onPress={() => cancels.update((n) => n + 1)}
            />
          </View>
        </ToneForm>
        <Text testID="form-basic-mirror" style={mirrorStyle()}>
          {`values ${lastValues()} · submits ${submits()} · raw ${raws()} · cancel ${cancels()} · ${saved()} · prevented ${preventedText()}`}
        </Text>

        <ToneForm
          testID="form-prevent"
          values={{ extra: "extra-value" }}
          onSubmit={(ev) => {
            if (preventNext()) ev.preventDefault();
            preventRaw.update((n) => n + 1);
            preventLog.update((l) => [...l, `${preventNext() ? "prevented" : "raw"}:${ev.defaultPrevented}`]);
          }}
          onFormSubmit={(values) => {
            preventSubmits.update((n) => n + 1);
            preventValues.set(JSON.stringify(values));
          }}
        >
          <ToneField name="note" label="Note">
            <ToneInput testID="input-note" name="note" accessibilityLabel="Note" defaultValue="hello" />
          </ToneField>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <ToneButton testID="btn-prevent-submit" type="submit" size="xs" label="Send" />
            <ToneButton
              testID="btn-toggle-prevent"
              size="xs"
              variant="secondary"
              label={preventNext() ? "Prevent: on" : "Prevent: off"}
              onPress={() => preventNext.set(!preventNext())}
            />
          </View>
          <Text testID="form-prevent-mirror" style={mirrorStyle()}>
            {`prevent ${preventNext() ? "on" : "off"} · submits ${preventSubmits()} · raw ${preventRaw()} · log ${preventLog().join(" | ")} · values ${preventValues()}`}
          </Text>
        </ToneForm>
      </View>

      <View style={{ width: 420, gap: 14 }}>
        <ToneForm
          testID="form-extra"
          aria-label="Extra form"
          errors={extraErrors()}
          onSubmit={() => extraRaw.update((n) => n + 1)}
          onFormSubmit={(values) => {
            const v = values as Record<string, unknown>;
            extraSubmits.update((n) => n + 1);
            extraValues.set(`apiKey=${v.apiKey};bio=${v.bio};slug=${v.slug};ignored=${v.ignored};ws=${v.ws}`);
          }}
        >
          <ToneInput
            testID="input-apikey"
            name="apiKey"
            accessibilityLabel="API key"
            placeholder="sk_..."
            defaultValue="sk_test"
          />
          <ToneField testID="field-bio" name="bio" label="Bio">
            <ToneTextarea testID="input-bio" name="bio" accessibilityLabel="Bio" placeholder="About the project" defaultValue="hi" />
          </ToneField>
          <ToneField testID="field-slug" name="slug" label="Slug" error={slugOverride()}>
            <ToneInput testID="input-slug" name="slug" accessibilityLabel="Slug" defaultValue="taken" />
          </ToneField>
          <ToneField testID="field-ignored" name="ignored" label="Ignored" error={false}>
            <ToneInput testID="input-ignored" name="ignored" accessibilityLabel="Ignored" defaultValue="ok" />
          </ToneField>
          <ToneField name="ws" label="Workspace name" description="Card field">
            <ToneInput testID="input-ws" name="ws" accessibilityLabel="Workspace name" value={ws()} onChange={(e) => ws.set(e.value)} />
          </ToneField>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <ToneButton testID="btn-extra-submit" type="submit" size="xs" label="Extra submit" />
            <ToneButton
              testID="btn-clear-extra"
              size="xs"
              variant="secondary"
              label="Clear errors"
              onPress={() => {
                extraErrors.set({});
                slugOverride.set("");
              }}
            />
          </View>
        </ToneForm>
        <Text testID="form-extra-mirror" style={mirrorStyle()}>
          {`extra ${extraSubmits()} raw ${extraRaw()} values ${extraValues()} · ws ${ws()}`}
        </Text>

        <ToneFieldset testID="form-card" legend="Workspace" description="Card surface" variant="card">
          <ToneField name="cardField" label="Card field" description="Inside the card">
            <ToneInput testID="input-card" name="cardField" accessibilityLabel="Card field" defaultValue="card" />
          </ToneField>
        </ToneFieldset>

        <ToneFieldset testID="form-off" legend="Locked" disabled>
          <ToneField testID="field-locked" name="locked" label="Locked field">
            <ToneInput testID="input-locked" name="locked" accessibilityLabel="Locked field" defaultValue="locked" />
          </ToneField>
          <ToneButton
            testID="btn-locked"
            size="sm"
            label="Locked action"
            onPress={() => lockedPresses.update((n) => n + 1)}
          />
        </ToneFieldset>
        <Text testID="form-off-mirror" style={mirrorStyle()}>
          {`locked ${lockedPresses()}`}
        </Text>

        <ToneFormField
          testID="adapter-field"
          field={{
            name: "handle",
            state: { meta: { isTouched: touched(), errors: adapterErrors() } },
          }}
          label="Handle"
          description="Public handle"
        >
          <ToneInput testID="input-handle" name="handle" accessibilityLabel="Handle" defaultValue="tone" />
        </ToneFormField>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <ToneButton testID="btn-toggle-touched" size="xs" variant="secondary" label="Touch" onPress={() => touched.set(true)} />
          <ToneButton
            testID="btn-object-error"
            size="xs"
            variant="secondary"
            label="Object error"
            onPress={() => adapterErrors.set([{ message: "Object issue" }, "Second"])}
          />
        </View>

        <View
          testID="toggle-scheme"
          role="button"
          onPress={scheme}
          style={{ alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 6 }}
        >
          <Text style={{ fontSize: 12, color: String(token("tone-ink")) }}>Toggle scheme</Text>
        </View>
      </View>
    </View>
  );
}

const preventedText = () => (lastPrevented() ? "yes" : "no");

mount(() => (
  <Window id="main">
    <FormFixture />
  </Window>
));
