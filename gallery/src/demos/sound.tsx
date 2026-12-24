import { signal, Text, View, token } from "nsh";
import {
  ToneButton,
  ToneSlider,
  ToneSoundProvider,
  ToneSwitch,
  toneSound,
  type ToneIconName,
  type ToneSoundName,
} from "nsh-tone";

const SOUNDS: ReadonlyArray<{ name: ToneSoundName; label: string; icon: ToneIconName }> = [
  { name: "click", label: "Click", icon: "zap" },
  { name: "toggle", label: "Toggle", icon: "sliders-horizontal" },
  { name: "open", label: "Open", icon: "folder" },
  { name: "close", label: "Close", icon: "x" },
  { name: "success", label: "Success", icon: "circle-check" },
  { name: "error", label: "Error", icon: "circle-alert" },
];

/**
 * Gallery demo for `sound` (ToneSoundProvider): the six synthesized micro-sound
 * palette tones, live enable switch, master volume slider and last-played log.
 */
export function SoundDemo() {
  const enabled = signal(true);
  const volume = signal(70);
  const last = signal("none");
  return (
    <View testID="demo-sound" style={{ gap: 10 }}>
      <ToneSoundProvider
        enabled={enabled()}
        volume={volume() / 100}
        onPlay={(event) => last.set(event.name)}
      />
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {SOUNDS.map((sound) => (
          <ToneButton
            testID={`demo-sound-${sound.name}`}
            label={sound.label}
            icon={sound.icon}
            size="sm"
            variant="secondary"
            onPress={() => toneSound.play(sound.name)}
          />
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 18, alignItems: "flex-end" }}>
        <View style={{ paddingBottom: 4 }}>
          <ToneSwitch
            testID="demo-sound-enabled"
            label="Sound feedback"
            checked={enabled()}
            onChange={(e) => enabled.set(e.checked)}
          />
        </View>
        <View style={{ flex: 1 }}>
          <ToneSlider
            testID="demo-sound-volume"
            label="Master volume"
            value={volume()}
            min={0}
            max={100}
            step={10}
            disabled={!enabled()}
            onChange={(e) => volume.set(e.value as number)}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <Text testID="demo-sound-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
          {`Loaded ${toneSound.loadedCount()} / 6 · Master ${volume()}% · ${enabled() ? "On" : "Muted"}`}
        </Text>
        <Text testID="demo-sound-last" style={{ fontSize: 12, color: String(token("tone-ink-secondary")) }}>
          {last() === "none" ? "Ready" : `Played: ${last()}`}
        </Text>
      </View>
    </View>
  );
}
