import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneAudioPlayer, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));

const MEMO_PEAKS = [
  0.32, 0.58, 0.86, 0.44, 0.7, 0.98, 0.52, 0.38, 0.78, 0.64, 0.42, 0.9, 0.56, 0.34, 0.72, 0.6, 0.46,
  0.82, 0.66, 0.4, 0.74, 0.54, 0.36, 0.88,
];

const CLIP_PEAKS = [
  0.28, 0.5, 0.72, 0.4, 0.86, 0.6, 0.36, 0.94, 0.7, 0.44, 0.8, 0.52, 0.34, 0.68, 0.9, 0.48,
];

function AudioPlayerShot() {
  const noop = () => {};
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: ink(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneAudioPlayer
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: muted(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI audio waveform player · md card · sm row · waveform scrub · playback rate · mute
        </Text>
      </View>
      <View style={{ width: 712 }}>
        <ToneAudioPlayer
          testID="shot-audio-md"
          title="Team stand-up · March 12"
          subtitle="Product sync recording"
          duration={94}
          size="md"
          tone="primary"
          locale="en"
          onPlayChange={noop}
          onSeek={noop}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 350 }}>
          <ToneAudioPlayer
            testID="shot-audio-accent"
            title="Voice memo"
            subtitle="Recorded yesterday · 0:48"
            duration={48}
            peaks={MEMO_PEAKS}
            size="md"
            tone="accent"
            locale="en"
            onPlayChange={noop}
            onSeek={noop}
          />
        </View>
        <View style={{ width: 350, gap: 12 }}>
          <ToneAudioPlayer
            testID="shot-audio-sm-primary"
            duration={30}
            peaks={CLIP_PEAKS}
            size="sm"
            tone="primary"
            locale="en"
            onPlayChange={noop}
            onSeek={noop}
          />
          <ToneAudioPlayer
            testID="shot-audio-sm-accent"
            duration={45}
            peaks={MEMO_PEAKS}
            playbackRates={[1, 1.5, 2]}
            size="sm"
            tone="accent"
            locale="en"
            onPlayChange={noop}
            onSeek={noop}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AudioPlayerShot />
  </Window>
));
