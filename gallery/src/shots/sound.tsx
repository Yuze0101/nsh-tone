import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneSlider,
  ToneSoundProvider,
  ToneSwitch,
  toneFontFamily,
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

function SoundShot() {
  const enabled = signal(true);
  const volume = signal(70);
  const last = signal("none");
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <ToneSoundProvider
        enabled={enabled()}
        volume={volume() / 100}
        onPlay={(event) => last.set(event.name)}
      />
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneSoundProvider</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI micro-sound feedback · six synthesized WAV tones · NSH Sound · mute and master volume
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {SOUNDS.map((sound) => (
          <ToneButton
            testID={`shot-sound-${sound.name}`}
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
          <ToneSwitch testID="shot-sound-enabled" label="Sound feedback" checked={enabled()} onChange={(e) => enabled.set(e.checked)} />
        </View>
        <View style={{ flex: 1 }}>
          <ToneSlider
            testID="shot-sound-volume"
            label="Master volume"
            value={volume()}
            min={0}
            max={100}
            step={10}
            onChange={(e) => volume.set(e.value as number)}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <Text testID="shot-sound-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          {`Loaded ${toneSound.loadedCount()} / 6 · Master ${volume()}% · ${enabled() ? "On" : "Muted"}`}
        </Text>
        <Text testID="shot-sound-last" style={{ fontSize: 12, color: String(token("tone-ink-secondary")), fontFamily: toneFontFamily("system") }}>
          {last() === "none" ? "Ready" : `Played: ${last()}`}
        </Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><SoundShot /></Window>);
