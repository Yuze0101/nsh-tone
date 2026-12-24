import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSeparator, toneFontFamily } from "nsh-tone";

function SeparatorShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneSeparator</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI separator · subtle / default / strong · thickness · labeled · vertical
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 16 }}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>Subtle</Text>
          <ToneSeparator tone="subtle" />
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>Default</Text>
          <ToneSeparator />
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>Strong · 2pt</Text>
          <ToneSeparator tone="strong" thickness={2} />
        </View>
      </View>
      <View style={{ paddingVertical: 4 }}>
        <ToneSeparator label="or continue with 或继续" />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16, height: 64 }}>
        <Text style={{ fontSize: 13, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>Left · 左</Text>
        <ToneSeparator orientation="vertical" />
        <Text style={{ fontSize: 13, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>Middle · 中</Text>
        <ToneSeparator orientation="vertical" tone="strong" thickness={2} />
        <Text style={{ fontSize: 13, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>Right · 右</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><SeparatorShot /></Window>);
