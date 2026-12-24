import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneSoundProvider, toneSound, type ToneSoundPlayEvent } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function SoundLazyFixture() {
  const show = signal(true);
  const readyCalls = signal(0);
  const plays = signal("none");
  const last = signal("none");
  const result = signal("none");

  const onPlay = (event: ToneSoundPlayEvent) => {
    last.set(event.name);
    plays.set(append(plays(), `${event.name}:${event.volume}:${event.rate}`));
  };

  return (
    <View style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      {show() ? (
        <ToneSoundProvider
          preload={false}
          onPlay={onPlay}
          onReady={() => readyCalls.set(readyCalls() + 1)}
        />
      ) : null}
      <Text>Lazy sound fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <ToneButton
          testID="lazy-success"
          label="Success lazy"
          size="sm"
          variant="secondary"
          onPress={() => result.set(String(toneSound.play("success")))}
        />
        <ToneButton
          testID="lazy-click"
          label="Click lazy"
          size="sm"
          variant="secondary"
          onPress={() => result.set(String(toneSound.play("click")))}
        />
        <ToneButton
          testID="lazy-toggle"
          label="Toggle lazy opts"
          size="sm"
          variant="secondary"
          onPress={() => result.set(String(toneSound.play("toggle", { volume: 0.4, rate: 1.25 })))}
        />
        <ToneButton testID="lazy-unmount" label="Unmount" size="sm" variant="ghost" onPress={() => show.set(false)} />
      </View>
      <View style={{ gap: 4 }}>
        <Text testID="l-status">{`ready:${toneSound.ready()}:loaded:${toneSound.loadedCount()}:readyCalls:${readyCalls()}:show:${show()}`}</Text>
        <Text testID="l-result">{result()}</Text>
        <Text testID="l-last">{last()}</Text>
        <Text testID="l-plays">{plays()}</Text>
        <Text testID="l-error">{toneSound.error() ? `${toneSound.error()?.name ?? "?"}:${toneSound.error()?.code}` : "none"}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><SoundLazyFixture /></Window>);
