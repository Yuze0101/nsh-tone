import { signal, Text, token, View } from "nsh";
import { ToneAudioPlayer, formatAudioTime } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));

/**
 * Gallery demo for `audio-player` (ToneAudioPlayer): a full md voice-memo
 * card over a compact accent sm row, both driven by the deterministic
 * preview clock, with live play/seek status and the shared rate/mute controls.
 */
export function AudioPlayerDemo() {
  const events = signal("Tap play · scrub the waveform · cycle rate · mute");
  const playing = signal(false);

  const onChange = (id: string) => (value: boolean) => {
    playing.set(value);
    events.set(`${id} ${value ? "playing" : "paused"}`);
  };
  const onSeek = (id: string) => (seconds: number) => {
    events.set(`${id} seek ${formatAudioTime(seconds)}`);
  };

  return (
    <View testID="demo-audio-wrap" style={{ gap: 10 }}>
      <ToneAudioPlayer
        testID="demo-audio"
        title="Voice memo"
        subtitle="Team stand-up · preview clock"
        duration={94}
        size="md"
        tone="primary"
        locale="en"
        onPlayChange={onChange("Memo")}
        onSeek={onSeek("Memo")}
      />
      <ToneAudioPlayer
        testID="demo-audio-sm"
        size="sm"
        tone="accent"
        duration={30}
        playbackRates={[1, 1.25, 1.5, 2]}
        peaks={[
          0.32, 0.58, 0.86, 0.44, 0.7, 0.98, 0.52, 0.38, 0.78, 0.64, 0.42, 0.9, 0.56, 0.34, 0.72,
          0.6,
        ]}
        locale="en"
        onPlayChange={onChange("Clip")}
        onSeek={onSeek("Clip")}
      />
      <Text testID="demo-audio-status" style={{ fontSize: 12, color: muted() }}>
        <Text style={{ fontSize: 12, color: ink() }}>{events()}</Text>
        {` · ${playing() ? "playing" : "idle"}`}
      </Text>
    </View>
  );
}
