import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSpinner, toneFontFamily, type ToneSpinnerTone } from "nsh-tone";

const TONES: Array<[ToneSpinnerTone, string]> = [
  ["primary", "Primary"],
  ["accent", "Accent"],
  ["muted", "Muted"],
  ["success", "Success"],
  ["warning", "Warning"],
  ["danger", "Danger"],
  ["info", "Info"],
  ["ai", "AI"],
];

function SpinnerShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneSpinner</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI loading spinner · sizes · tones · label end / bottom · busy progressbar
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "center" }}>
        <ToneSpinner size="sm" label="Small 14" />
        <ToneSpinner size="md" label="Medium 18" />
        <ToneSpinner size="lg" label="Large 24" />
        <ToneSpinner size={32} label="Custom 32" tone="accent" />
        <ToneSpinner label="Unlabeled" />
      </View>
      <View style={{ flexDirection: "row", gap: 18, alignItems: "center" }}>
        {TONES.map(([tone, label]) => (
          <ToneSpinner tone={tone} label={label} />
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start" }}>
        <ToneSpinner label="Uploading" labelPlacement="bottom" />
        <ToneSpinner label="Saving changes" labelPlacement="bottom" tone="success" size="lg" />
        <ToneSpinner label="Loading" accessibilityLabel="Fetching data" />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><SpinnerShot /></Window>);
