import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneAudioPlayer } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function AudioPlayerFixture() {
  const playLog = signal("none");
  const seekLog = signal("none");
  const errorLog = signal("none");
  const onPlay = (id: string) => (value: boolean) => {
    playLog.set(append(playLog(), `${id}:${value}`));
  };
  const onSeek = (id: string) => (seconds: number) => {
    seekLog.set(append(seekLog(), `${id}:${Math.round(seconds * 10) / 10}`));
  };
  const onError = (id: string) => (error: unknown) => {
    const code = (error as { code?: string } | null)?.code;
    errorLog.set(append(errorLog(), `${id}:${code ?? String(error)}`));
  };

  return (
    <View
      testID="root"
      style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <Text>AudioPlayer fixtures</Text>
        <View
          testID="ap-scheme"
          role="button"
          accessibilityLabel="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
          style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
        >
          <Text>Toggle scheme</Text>
        </View>
        <Text testID="ap-playing">{playLog()}</Text>
        <Text testID="ap-seeks">{seekLog()}</Text>
        <Text testID="ap-errors">{errorLog()}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View testID="ap-md-wrap" style={{ width: 420, gap: 12 }}>
          <ToneAudioPlayer
            testID="ap-md"
            title="Voice memo"
            subtitle="Recorded yesterday"
            duration={60}
            size="md"
            tone="primary"
            locale="en"
            onPlayChange={onPlay("md")}
            onSeek={onSeek("md")}
            onAudioError={onError("md")}
          />
          <ToneAudioPlayer
            testID="ap-src"
            src="https://example.com/memo.mp3"
            title="Episode 12"
            duration={60}
            size="md"
            tone="primary"
            locale="en"
            onPlayChange={onPlay("src")}
            onSeek={onSeek("src")}
            onAudioError={onError("src")}
          />
          <ToneAudioPlayer
            testID="ap-zh"
            title="语音备忘"
            subtitle="昨天录制"
            duration={94}
            size="md"
            tone="accent"
            locale="zh-CN"
            onPlayChange={onPlay("zh")}
            onSeek={onSeek("zh")}
            onAudioError={onError("zh")}
          />
        </View>
        <View style={{ width: 360, gap: 12 }}>
          <View testID="ap-sm-wrap" style={{ width: 320 }}>
            <ToneAudioPlayer
              testID="ap-sm"
              size="sm"
              tone="accent"
              duration={30}
              peaks={[0.2, 0.5, 1, 0.4]}
              playbackRates={[1, 2]}
              locale="en"
              onPlayChange={onPlay("sm")}
              onSeek={onSeek("sm")}
            />
          </View>
          <ToneAudioPlayer
            testID="ap-plain"
            title="No extras"
            duration={45}
            playbackRates={[1]}
            showMute={false}
            locale="en"
          />
          <ToneAudioPlayer
            testID="ap-rtl"
            title="RTL"
            duration={40}
            playbackRates={[1, 1.5]}
            rtl
            locale="en"
            onSeek={onSeek("rtl")}
          />
          <ToneAudioPlayer
            testID="ap-custom"
            title={<Text testID="ap-custom-title-text">Custom title</Text>}
            subtitle={<Text testID="ap-custom-sub-text">Custom sub</Text>}
            duration={20}
            peaks={[0.5]}
            locale="en"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AudioPlayerFixture />
  </Window>
));
