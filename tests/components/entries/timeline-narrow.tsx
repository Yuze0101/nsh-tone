import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneTimeline } from "nsh-tone";

function TimelineNarrowFixture() {
  return (
    <View testID="root" style={{ flex: 1, padding: 16, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="narrow-title">narrow timeline fixture</Text>
      <ToneTimeline
        testID="tl-narrow"
        items={[
          {
            id: "long",
            title: "ToneNote sync service 3.4.2 rollout completed across every edge region",
            time: "Today 09:14",
            detail: "7d3c9b4 · cn-northwest-1 · 1,482 documents · 37 ms P95",
            tone: "success",
            badge: <ToneBadge testID="tl-narrow-badge" tone="success" label="v3.4.2" />,
            meta: "Deployed by release-bot · rollback window 30 minutes",
          },
          {
            id: "second",
            title: "46 workspaces verified",
            time: "Today 09:08",
            tone: "info",
          },
        ]}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TimelineNarrowFixture />
  </Window>
));
