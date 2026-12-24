import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily, ToneToaster, toast } from "nsh-tone";

toast({
  id: "failed",
  title: "Upload failed",
  description: "Check your connection and try again.",
  kind: "danger",
  duration: Infinity,
});
toast({
  id: "saved",
  title: "Saved",
  description: "Theme changes applied live.",
  kind: "success",
  action: { label: "Undo" },
  duration: Infinity,
});

function ToasterShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneToaster</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI toast stack · kinds · action · close · swipe · Escape
        </Text>
      </View>
      <ToneToaster testID="tone-toaster" />
    </View>
  );
}

mount(() => <Window id="main"><ToasterShot /></Window>);
