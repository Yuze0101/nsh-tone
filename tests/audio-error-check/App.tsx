import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneAudioPlayer } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function DeniedAudioFixture() {
  const errors = signal("none");
  const plays = signal("none");
  return (
    <View testID="denied-root" style={{ padding: 20, width: 420, gap: 10 }}>
      <Text>Audio capability denied</Text>
      <ToneAudioPlayer
        testID="denied"
        src="https://example.com/denied.mp3"
        title="Denied source"
        duration={30}
        locale="en"
        onAudioError={(error) => {
          const code = (error as { code?: string } | null)?.code;
          errors.set(append(errors(), code ?? String(error)));
        }}
        onPlayChange={(value) => plays.set(append(plays(), String(value)))}
      />
      <Text testID="denied-errors">{errors()}</Text>
      <Text testID="denied-plays">{plays()}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DeniedAudioFixture />
  </Window>
));
