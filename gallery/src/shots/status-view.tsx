import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneStatusView, toneFontFamily } from "nsh-tone";

function StatusViewShot() {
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
          ToneStatusView
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI status well · 6 presets · Canvas illustrations · trace copy · actions
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View style={{ width: 348, gap: 12 }}>
          <ToneStatusView
            testID="shot-sv-404"
            status="404"
            locale="en"
            primaryAction={{ label: "Retry", icon: "refresh-cw", onClick: () => undefined }}
            secondaryAction={{ label: "Back home", onClick: () => undefined }}
          />
          <ToneStatusView testID="shot-sv-offline" status="offline" locale="en" />
        </View>
        <View style={{ width: 348, gap: 12 }}>
          <ToneStatusView
            testID="shot-sv-500"
            status="500"
            locale="en"
            traceId="req_94f2a8c"
            primaryAction={{ label: "Retry", onClick: () => undefined }}
          />
          <ToneStatusView testID="shot-sv-compact" status="empty" compact locale="en" />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <StatusViewShot />
  </Window>
));
