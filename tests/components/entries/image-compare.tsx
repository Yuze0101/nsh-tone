import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneImageCompare } from "nsh-tone";
import thumb from "../assets/file-thumb.png";

function append(current: string, entry: string): string {
  return current === "none" ? entry : `${current}|${entry}`;
}

function ImageCompareFixture() {
  const log = signal("none");
  const zh = signal(false);
  const step = signal(5);
  const push = (entry: string) => log.update((c) => append(c, entry));
  return (
    <View
      testID="ic-root"
      style={{
        flex: 1,
        padding: 20,
        gap: 16,
        backgroundColor: String(token("tone-bg")),
      }}
    >
      <Text style={{ fontSize: 16, fontWeight: 600, color: String(token("tone-ink")) }}>
        ImageCompare fixtures
      </Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View
          testID="ic-scheme"
          role="button"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
          style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: String(token("tone-bg-subtle")) }}
        >
          <Text style={{ fontSize: 12, color: String(token("tone-ink")) }}>Scheme</Text>
        </View>
        <View
          testID="ic-zh-btn"
          role="button"
          onPress={() => zh.update((v) => !v)}
          style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: String(token("tone-bg-subtle")) }}
        >
          <Text style={{ fontSize: 12, color: String(token("tone-ink")) }}>Locale</Text>
        </View>
        <View
          testID="ic-step"
          role="button"
          onPress={() => step.update((v) => (v === 5 ? 10 : 5))}
          style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: String(token("tone-bg-subtle")) }}
        >
          <Text style={{ fontSize: 12, color: String(token("tone-ink")) }}>Step</Text>
        </View>
      </View>
      <Text testID="ic-log" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{log()}</Text>

      <View style={{ width: 320 }}>
        <ToneImageCompare
          testID="ic-main"
          beforeSrc={thumb}
          afterSrc={thumb}
          beforeAlt="Before plate"
          afterAlt="After plate"
          beforeLabel="Light Glass"
          afterLabel="Dark Glass"
          defaultValue={50}
          onValueChange={(pct) => push(`main:${pct}`)}
        />
      </View>

      <View style={{ width: 320 }}>
        <ToneImageCompare
          testID="ic-step-comp"
          beforeSrc={thumb}
          afterSrc={thumb}
          defaultValue={40}
          step={step()}
          onValueChange={(pct) => push(`step:${pct}`)}
        />
      </View>

      <View style={{ width: 320 }}>
        <ToneImageCompare
          testID="ic-vert"
          beforeSrc={thumb}
          afterSrc={thumb}
          orientation="vertical"
          defaultValue={30}
          onValueChange={(pct) => push(`vert:${pct}`)}
        />
      </View>

      <View style={{ width: 326 }}>
        <ToneImageCompare
          testID="ic-controlled"
          beforeSrc={thumb}
          afterSrc={thumb}
          value={25}
          aspectRatio="16 / 9"
          onValueChange={(pct) => push(`ctl:${pct}`)}
        />
      </View>

      <View style={{ width: 320 }}>
        <ToneImageCompare
          testID="ic-err"
          beforeSrc="https://example.com/missing.png"
          afterSrc={thumb}
          beforeLabel="Broken"
        />
      </View>

      <View style={{ width: 320 }}>
        <ToneImageCompare
          testID="ic-dis"
          beforeSrc={thumb}
          afterSrc={thumb}
          disabled
          defaultValue={60}
          onValueChange={(pct) => push(`dis:${pct}`)}
        />
      </View>

      <View style={{ width: 320 }}>
        <ToneImageCompare
          testID="ic-zh"
          beforeSrc={thumb}
          afterSrc={thumb}
          locale={zh() ? "zh-CN" : "en"}
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ImageCompareFixture />
  </Window>
));
