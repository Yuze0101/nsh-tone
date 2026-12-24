import { signal, Text, View, token } from "nsh";
import { ToneInput } from "nsh-tone";

/**
 * Gallery demo for `input` (ToneInput): recessed well, label/description/error,
 * clearable, password toggle with lock trailing icon, ghost surface, disabled
 * and the sm/md/lg height ladder.
 */
export function InputDemo() {
  const email = signal("tone@example.com");
  const key = signal("tone-123");
  const password = signal("ToneUI2026");
  const filter = signal("");
  return (
    <View style={{ gap: 10 }}>
      <ToneInput
        testID="demo-input-email"
        label="Email"
        description="Receipts and theme updates only"
        placeholder="you@example.com"
        leadingIcon="search"
        clearable
        value={email()}
        onChange={(e) => email.set(e.value)}
      />
      <ToneInput
        testID="demo-input-key"
        label="API key"
        required
        error="Key must start with sk-"
        trailingIcon="lock"
        value={key()}
        onChange={(e) => key.set(e.value)}
      />
      <ToneInput
        testID="demo-input-password"
        label="Password"
        togglePassword
        masked
        value={password()}
        onChange={(e) => password.set(e.value)}
      />
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <ToneInput
          testID="demo-input-ghost"
          label="Inline filter"
          surface="ghost"
          placeholder="Filter…"
          leadingIcon="search"
          value={filter()}
          onChange={(e) => filter.set(e.value)}
          wrapperStyle={{ flex: 1 }}
        />
        <ToneInput testID="demo-input-disabled" label="Locked" disabled value="Read only" wrapperStyle={{ flex: 1 }} />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-end" }}>
        <ToneInput testID="demo-input-sm" label="Small" size="sm" value="32pt" wrapperStyle={{ flex: 1 }} />
        <ToneInput testID="demo-input-md" label="Medium" size="md" value="36pt" wrapperStyle={{ flex: 1 }} />
        <ToneInput testID="demo-input-lg" label="Large" size="lg" value="42pt" wrapperStyle={{ flex: 1 }} />
      </View>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Live email: ${email()} · filter: ${filter() || "—"}`}</Text>
    </View>
  );
}
