import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneSoundProvider,
  toneSound,
  type ToneSoundName,
  type ToneSoundPlayEvent,
} from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function SoundFixture() {
  const enabled = signal(true);
  const volume = signal(1);
  const show = signal(true);
  const readyCalls = signal(0);
  const plays = signal("none");
  const errors = signal("none");
  const last = signal("none");
  const result = signal("none");

  const play = (name: ToneSoundName, options?: { volume?: number; rate?: number }) => {
    result.set(String(toneSound.play(name, options)));
  };
  const onPlay = (event: ToneSoundPlayEvent) => {
    last.set(event.name);
    plays.set(append(plays(), `${event.name}:${event.volume}:${event.rate}`));
  };

  return (
    <View style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      {show() ? (
        <ToneSoundProvider
          enabled={enabled()}
          volume={volume()}
          onPlay={onPlay}
          onError={(error) => errors.set(append(errors(), `${error.name ?? "?"}:${error.code}`))}
          onReady={() => readyCalls.set(readyCalls() + 1)}
        />
      ) : null}
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text>Sound fixtures</Text>
        <ToneButton
          testID="s-scheme"
          label="Toggle scheme"
          size="sm"
          variant="ghost"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", maxWidth: 700 }}>
        <ToneButton testID="play-click" label="Click" size="sm" variant="secondary" onPress={() => play("click")} />
        <ToneButton testID="play-toggle" label="Toggle" size="sm" variant="secondary" onPress={() => play("toggle")} />
        <ToneButton testID="play-open" label="Open" size="sm" variant="secondary" onPress={() => play("open")} />
        <ToneButton testID="play-close" label="Close" size="sm" variant="secondary" onPress={() => play("close")} />
        <ToneButton testID="play-success" label="Success" size="sm" variant="secondary" onPress={() => play("success")} />
        <ToneButton testID="play-error" label="Error" size="sm" variant="secondary" onPress={() => play("error")} />
        <ToneButton testID="play-mid" label="Mid" size="sm" variant="secondary" onPress={() => play("click", { volume: 0.5, rate: 1.5 })} />
        <ToneButton testID="play-clamp" label="Clamp" size="sm" variant="secondary" onPress={() => play("click", { volume: 4, rate: 9 })} />
        <ToneButton testID="play-slow" label="Slow" size="sm" variant="secondary" onPress={() => play("click", { volume: 0.25, rate: 0.1 })} />
        <ToneButton testID="play-silent" label="Silent" size="sm" variant="secondary" onPress={() => play("click", { volume: -1 })} />
        <ToneButton
          testID="play-unknown"
          label="Unknown"
          size="sm"
          variant="secondary"
          onPress={() => result.set(String(toneSound.play("bogus" as ToneSoundName)))}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", maxWidth: 700 }}>
        <ToneButton testID="stop-click" label="Stop click" size="sm" variant="ghost" onPress={() => toneSound.stop("click")} />
        <ToneButton testID="stop-all" label="Stop all" size="sm" variant="ghost" onPress={() => toneSound.stop()} />
        <ToneButton testID="toggle-enabled" label="Toggle enabled" size="sm" variant="ghost" onPress={() => enabled.set(!enabled())} />
        <ToneButton testID="vol-half" label="Vol half" size="sm" variant="ghost" onPress={() => volume.set(0.5)} />
        <ToneButton testID="vol-zero" label="Vol zero" size="sm" variant="ghost" onPress={() => volume.set(0)} />
        <ToneButton testID="vol-over" label="Vol over" size="sm" variant="ghost" onPress={() => volume.set(2)} />
        <ToneButton testID="vol-under" label="Vol under" size="sm" variant="ghost" onPress={() => volume.set(-1)} />
        <ToneButton testID="vol-full" label="Vol full" size="sm" variant="ghost" onPress={() => volume.set(1)} />
        <ToneButton testID="unmount" label="Unmount provider" size="sm" variant="ghost" onPress={() => show.set(false)} />
      </View>
      <View style={{ gap: 4 }}>
        <Text testID="s-status">{`ready:${toneSound.ready()}:loaded:${toneSound.loadedCount()}:unavail:${toneSound.unavailable()}:enabled:${toneSound.enabled()}:volume:${toneSound.volume()}:readyCalls:${readyCalls()}:show:${show()}`}</Text>
        <Text testID="s-error">{toneSound.error() ? `${toneSound.error()?.name ?? "?"}:${toneSound.error()?.code}:${toneSound.error()?.message}` : "none"}</Text>
        <Text testID="s-result">{result()}</Text>
        <Text testID="s-last">{last()}</Text>
        <Text testID="s-plays">{plays()}</Text>
        <Text testID="s-errors">{errors()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><SoundFixture /></Window>);
