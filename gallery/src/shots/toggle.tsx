import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneToggle, toneFontFamily } from "nsh-tone";

function ToggleShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneToggle</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI toggle button · ghost / outline · off muted, on selected fill · sm / md / lg · 44pt touch hit slop
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <ToneToggle label="Bold" />
        <ToneToggle label="Italic" defaultPressed />
        <ToneToggle label="Favorite" icon="heart" defaultPressed />
        <ToneToggle label="Outline" variant="outline" />
        <ToneToggle label="Pinned" icon="bookmark" variant="outline" defaultPressed />
        <ToneToggle label="Locked" icon="lock" disabled />
      </View>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <ToneToggle icon="bell" size="sm" accessibilityLabel="Small bell" />
        <ToneToggle icon="bell" size="md" accessibilityLabel="Medium bell" defaultPressed />
        <ToneToggle icon="bell" size="lg" variant="outline" accessibilityLabel="Large bell" />
        <ToneToggle label="Small" size="sm" />
        <ToneToggle label="Medium" size="md" defaultPressed />
        <ToneToggle label="Large" size="lg" variant="outline" defaultPressed />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ToggleShot /></Window>);
