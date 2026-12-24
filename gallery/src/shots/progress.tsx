import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily, ToneProgress, type ToneProgressTone } from "nsh-tone";
import { ProgressDemo } from "../demos/progress";

const TONES: Array<[ToneProgressTone, string, number]> = [
  ["primary", "Primary 主要", 64],
  ["accent", "Accent 强调", 52],
  ["success", "Success 成功", 80],
  ["warning", "Warning 警告", 36],
  ["danger", "Danger 危险", 24],
  ["info", "Info 信息", 70],
  ["ai", "AI 智能", 48],
];

function ProgressShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneProgress</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI linear progress · tones · sizes · labels · indeterminate
        </Text>
      </View>
      <ProgressDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {TONES.map(([tone, label, value]) => (
          <View style={{ width: 340 }}>
            <ToneProgress tone={tone} value={value} size="sm" label={label} accessibilityLabel={label} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <ToneProgress size="sm" value={55} label="Small · 4pt" accessibilityLabel="Small" />
        </View>
        <View style={{ flex: 1 }}>
          <ToneProgress size="md" value={55} label="Medium · 6pt" accessibilityLabel="Medium" />
        </View>
        <View style={{ flex: 1 }}>
          <ToneProgress size="lg" value={55} label="Large · 10pt" accessibilityLabel="Large" />
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ProgressShot /></Window>);
