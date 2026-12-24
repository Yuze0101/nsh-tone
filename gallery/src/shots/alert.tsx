import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneAlert, ToneButton, toneFontFamily } from "nsh-tone";

function AlertShot() {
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
          ToneAlert
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI inline notice surface · neutral / info / success / warning / destructive / ai
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View style={{ width: 348, gap: 8 }}>
          <ToneAlert testID="shot-al-neutral" tone="neutral" title="Neutral" locale="en">
            Drafts save automatically after 30s idle.
          </ToneAlert>
          <ToneAlert testID="shot-al-info" tone="info" title="Info" dismissible locale="en">
            Changes take effect across devices after saving.
          </ToneAlert>
          <ToneAlert testID="shot-al-warning" tone="warning" title="Warning" locale="en">
            Monthly export quota has reached 85%.
          </ToneAlert>
          <ToneAlert
            testID="shot-al-destructive"
            tone="destructive"
            title="Destructive"
            locale="en"
            action={<ToneButton testID="shot-al-undo" size="xs" variant="secondary" label="Undo" />}
          >
            handbook-v3 archived; public links paused.
          </ToneAlert>
          <ToneAlert testID="shot-al-ai" tone="ai" title="AI" locale="en">
            Detected 2 inconsistent glossary terms across linked docs.
          </ToneAlert>
        </View>
        <View style={{ width: 348, gap: 8 }}>
          <ToneAlert
            testID="shot-al-outline"
            tone="destructive"
            variant="outline"
            title="Outline destructive"
            locale="en"
          >
            Transparent paper with a danger edge.
          </ToneAlert>
          <ToneAlert testID="shot-al-soft-info" tone="info" variant="soft" title="Soft info" locale="en">
            Changes take effect across devices after saving.
          </ToneAlert>
          <ToneAlert
            testID="shot-al-soft-success"
            tone="success"
            variant="soft"
            title="Soft success"
            locale="en"
          >
            All 46 document indexes passed verification.
          </ToneAlert>
          <ToneAlert
            testID="shot-al-soft-warning"
            tone="warning"
            variant="soft"
            title="Soft warning"
            locale="en"
          >
            Monthly export quota has reached 85%.
          </ToneAlert>
          <ToneAlert testID="shot-al-soft-ai" tone="ai" variant="soft" title="Soft AI" locale="en">
            Detected 2 inconsistent glossary terms across linked docs.
          </ToneAlert>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AlertShot />
  </Window>
));
