import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneToggle, ToneToolbar, ToneToolbarGroup, ToneToolbarSeparator, toneFontFamily } from "nsh-tone";

function ToolbarShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneToolbar</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI toolbar · raised / outline / ghost · named groups · hairline rules · sm / md / lg · one Tab stop
        </Text>
      </View>
      <ToneToolbar testID="shot-tb-format" accessibilityLabel="Formatting">
        <ToneToolbarGroup testID="shot-tb-history" accessibilityLabel="History">
          <ToneButton label="Undo" variant="ghost" size="sm" />
          <ToneButton label="Redo" variant="ghost" size="sm" disabled />
        </ToneToolbarGroup>
        <ToneToolbarSeparator />
        <ToneToolbarGroup testID="shot-tb-marks" accessibilityLabel="Marks">
          <ToneToggle label="Bold" size="sm" defaultPressed />
          <ToneToggle label="Italic" size="sm" defaultPressed />
          <ToneToggle label="Underline" size="sm" />
        </ToneToolbarGroup>
        <ToneToolbarSeparator />
        <ToneToolbarGroup testID="shot-tb-align" accessibilityLabel="Alignment">
          <ToneToggle label="Left" size="sm" defaultPressed />
          <ToneToggle label="Center" size="sm" />
          <ToneToggle label="Right" size="sm" />
        </ToneToolbarGroup>
      </ToneToolbar>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <ToneToolbar testID="shot-tb-view" accessibilityLabel="View bar" variant="outline" size="sm">
          <ToneToggle icon="bookmark" accessibilityLabel="Bookmarks" size="sm" defaultPressed />
          <ToneToggle icon="lock" accessibilityLabel="Lock" size="sm" />
          <ToneToggle icon="eye" accessibilityLabel="Preview" size="sm" />
          <ToneToolbarSeparator size="sm" />
          <ToneButton label="Share" variant="secondary" size="sm" />
        </ToneToolbar>
        <ToneToolbar testID="shot-tb-lg" accessibilityLabel="Large bar" variant="ghost" size="lg">
          <ToneToggle label="Large" size="lg" defaultPressed />
          <ToneButton label="Apply" variant="secondary" size="lg" />
        </ToneToolbar>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ToolbarShot /></Window>);
