import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneSoundProvider, toneSound, type ToneSoundPlayEvent } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function SoundErrorFixture() {
  const readyCalls = signal(0);
  const plays = signal("none");
  const errors = signal("none");
  const result = signal("none");

  const onPlay = (event: ToneSoundPlayEvent) => {
    plays.set(append(plays(), `${event.name}:${event.volume}:${event.rate}`));
  };

  return (
    <View style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <ToneSoundProvider
        sounds={{ click: new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]) }}
        onPlay={onPlay}
        onError={(error) => errors.set(append(errors(), `${error.name ?? "?"}:${error.code}`))}
        onReady={() => readyCalls.set(readyCalls() + 1)}
      />
      <Text>Error sound fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <ToneButton
          testID="bad-click"
          label="Play bad click"
          size="sm"
          variant="secondary"
          onPress={() => result.set(String(toneSound.play("click")))}
        />
        <ToneButton
          testID="good-success"
          label="Play success"
          size="sm"
          variant="secondary"
          onPress={() => result.set(String(toneSound.play("success")))}
        />
      </View>
      <View style={{ gap: 4 }}>
        <Text testID="e-status">{`ready:${toneSound.ready()}:loaded:${toneSound.loadedCount()}:readyCalls:${readyCalls()}:unavailable:${toneSound.unavailable()}`}</Text>
        <Text testID="e-error">{toneSound.error() ? `${toneSound.error()?.name ?? "?"}:${toneSound.error()?.code}` : "none"}</Text>
        <Text testID="e-message">{toneSound.error()?.message ?? "none"}</Text>
        <Text testID="e-errors">{errors()}</Text>
        <Text testID="e-plays">{plays()}</Text>
        <Text testID="e-result">{result()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><SoundErrorFixture /></Window>);
