import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneFloatingBar, toneFontFamily } from "nsh-tone";

function FloatingBarShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneFloatingBar
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI selection dock · count pill · actions · clear · floating glass
        </Text>
      </View>
      <View style={{ alignItems: "center", gap: 12 }}>
        <ToneFloatingBar testID="shot-fb-basic" open count={3} label="selected" onClear={() => {}}>
          <ToneButton testID="shot-fb-archive" size="xs" variant="secondary" label="Archive" />
          <ToneButton testID="shot-fb-tag" size="xs" variant="ghost" label="Tag" />
        </ToneFloatingBar>
        <ToneFloatingBar testID="shot-fb-large" open count={128} label="selected" onClear={() => {}}>
          <ToneButton testID="shot-fb-read" size="xs" variant="secondary" label="Mark all read" />
          <ToneButton testID="shot-fb-delete" size="xs" variant="ghost" label="Delete" />
        </ToneFloatingBar>
        <ToneFloatingBar testID="shot-fb-zh" open count={2} label="项已选" locale="zh" onClear={() => {}}>
          <ToneButton testID="shot-fb-zh-archive" size="xs" variant="secondary" label="归档" />
        </ToneFloatingBar>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FloatingBarShot />
  </Window>
));
