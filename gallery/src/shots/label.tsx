import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneLabel, toneFontFamily } from "nsh-tone";

function LabelShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneLabel</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI label · sizes · required / optional · muted · invalid · disabled
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "baseline" }}>
        <ToneLabel size="sm" label="Small label" />
        <ToneLabel size="md" label="Medium label" />
        <ToneLabel size="lg" label="Large label" />
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "baseline" }}>
        <ToneLabel label="Email" required />
        <ToneLabel label="Website" optional />
        <ToneLabel label="API key" required invalid />
        <ToneLabel label="Locked" required disabled />
        <ToneLabel label="Hint" tone="muted" />
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "baseline" }}>
        <ToneLabel label="备注" optional optionalLabel="可选" />
        <ToneLabel label="Custom label" size="lg" accessibilityLabel="Custom label" />
        <ToneLabel label="Locked hint" tone="muted" disabled />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><LabelShot /></Window>);
