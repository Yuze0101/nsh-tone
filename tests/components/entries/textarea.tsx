import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneTextarea } from "nsh-tone";

function TextareaFixture() {
  const bio = signal("Line one\nLine two");
  const ime = signal("");
  const composing = signal("idle");
  const submits = signal(0);
  const grow = signal("single line");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <ToneTextarea
        testID="ta-bio"
        label="Bio"
        description="Markdown supported"
        placeholder="Tell us about yourself"
        maxLength={120}
        showCount
        value={bio()}
        onChange={(e) => bio.set(e.value)}
      />
      <Text testID="bio-mirror">{`BioLen ${[...bio()].length}`}</Text>
      <ToneTextarea testID="ta-invalid" label="Feedback" required error="Too short" value="ny" />
      <ToneTextarea testID="ta-limit" label="Limit" maxLength={10} showCount value="0123456789" />
      <ToneTextarea testID="ta-near" label="Near" maxLength={10} showCount value="012345678" />
      <ToneTextarea testID="ta-under" label="Under" maxLength={10} showCount value="abc" />
      <ToneTextarea testID="ta-ghost" label="Ghost" surface="ghost" placeholder="Notes…" value="" />
      <ToneTextarea testID="ta-disabled" label="Locked" disabled value="read only" />
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
        <ToneTextarea testID="ta-sm" size="sm" value="sm" wrapperStyle={{ flex: 1 }} />
        <ToneTextarea testID="ta-md" size="md" value="md" wrapperStyle={{ flex: 1 }} />
        <ToneTextarea testID="ta-lg" size="lg" value="lg" wrapperStyle={{ flex: 1 }} />
      </View>
      <ToneTextarea
        testID="ta-ime"
        label="IME"
        value={ime()}
        onChange={(e) => ime.set(e.value)}
        onCompositionChange={(e) => composing.set(`${e.composing}:${e.text}`)}
        onSubmit={() => submits.update((n) => n + 1)}
        submitBehavior="submit"
      />
      <Text testID="ime-state">{`Compose ${composing()} · Submit ${submits()}`}</Text>
      <ToneTextarea testID="ta-grow" label="Auto grow" value={grow()} onChange={(e) => grow.set(e.value)} minHeight={60} maxHeight={160} />
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><TextareaFixture /></Window>);
