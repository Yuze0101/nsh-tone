import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneInput, ToneButton } from "nsh-tone";

function InputFixture() {
  const basic = signal("Tone");
  const ime = signal("");
  const composing = signal("idle");
  const submits = signal(0);
  const cleared = signal(0);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneInput
        testID="input-basic"
        label="Display name"
        description="Shown on your profile"
        placeholder="Your name"
        leadingIcon="search"
        clearable
        value={basic()}
        onChange={(e) => basic.set(e.value)}
      />
      <Text testID="basic-mirror">{`Basic ${basic()}`}</Text>
      <ToneInput
        testID="input-uncontrolled"
        label="Uncontrolled"
        defaultValue="seed"
        clearable
        onClear={() => cleared.update((n) => n + 1)}
      />
      <Text testID="cleared">{`Cleared ${cleared()}`}</Text>
      <ToneInput
        testID="input-invalid"
        label="Email <工作邮箱>"
        required
        error="Enter a valid email"
        value="bad@"
      />
      <ToneInput testID="input-disabled" label="Disabled" disabled value="locked" description="Cannot edit" />
      <ToneInput testID="input-password" label="Password" togglePassword masked value="secret" trailingIcon="lock" />
      <ToneInput testID="input-ghost" label="Inline" surface="ghost" placeholder="Filter…" value="" />
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-end" }}>
        <ToneInput testID="input-sm" size="sm" label="Small" value="sm" />
        <ToneInput testID="input-md" size="md" label="Medium" value="md" />
        <ToneInput testID="input-lg" size="lg" label="Large" value="lg" />
      </View>
      <ToneInput
        testID="input-ime"
        label="IME search"
        placeholder="type pinyin"
        value={ime()}
        onChange={(e) => ime.set(e.value)}
        onCompositionChange={(e) => composing.set(`${e.composing}:${e.text}`)}
        onSubmit={() => submits.update((n) => n + 1)}
      />
      <Text testID="ime-state">{`Compose ${composing()} · Submit ${submits()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
      <ToneButton label="noop" variant="secondary" size="sm" />
    </View>
  );
}

mount(() => <Window id="main"><InputFixture /></Window>);
