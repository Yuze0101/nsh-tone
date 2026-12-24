import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneStatefulButton, toneFontFamily } from "nsh-tone";

function StatefulButtonShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneStatefulButton</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI multi-state button · idle → loading → success / error · controlled or async onPress
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <ToneStatefulButton label="Save changes" state="idle" />
        <ToneStatefulButton label="Save changes" loadingLabel="Saving…" state="loading" />
        <ToneStatefulButton label="Saved" state="success" successVariant="secondary" />
        <ToneStatefulButton label="Try again" state="error" errorVariant="destructive" />
        <ToneStatefulButton label="Publish" icon="upload" variant="secondary" state="idle" />
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <ToneStatefulButton label="Small" size="sm" variant="secondary" state="idle" />
        <ToneStatefulButton label="Medium" size="md" variant="secondary" state="idle" />
        <ToneStatefulButton label="Large" size="lg" variant="secondary" state="idle" />
        <ToneStatefulButton label="Uploading" loadingLabel="Uploading…" size="lg" state="loading" />
        <ToneStatefulButton label="Retry" variant="secondary" state="error" errorVariant="destructive" icon="refresh-cw" />
        <ToneStatefulButton label="Done" variant="secondary" state="success" successVariant="primary" />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><StatefulButtonShot /></Window>);
