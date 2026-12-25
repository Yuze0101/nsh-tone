import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneTimeline, toneFontFamily } from "nsh-tone";

function TimelineShot() {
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
          ToneTimeline
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI chronological event stream · tone nodes · connectors · badges · details · meta
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View style={{ width: 348 }}>
          <ToneTimeline
            testID="shot-tl-release"
            items={[
              {
                id: "sync",
                title: "ToneNote sync 3.4.2 live",
                time: "Today 09:14",
                detail: "7d3c9b4 · cn-northwest-1",
                tone: "success",
                badge: <ToneBadge tone="success" label="v3.4.2" />,
                meta: "Deployed by release-bot",
              },
              {
                id: "verified",
                title: "46 workspaces verified",
                time: "Today 09:08",
                detail: "1,482 docs · 37 ms P95",
                tone: "info",
              },
              {
                id: "legacy",
                title: "Legacy archive policy enabled",
                time: "Yesterday 16:42",
                tone: "neutral",
              },
              {
                id: "warn",
                title: "Rate limit approaching",
                time: "Yesterday 15:10",
                detail: "Workspace at 82% of hourly quota",
                tone: "warning",
              },
              {
                id: "fail",
                title: "Sync job failed",
                time: "Yesterday 11:02",
                detail: "HTTP 500 from edge origin",
                tone: "destructive",
              },
              {
                id: "ai",
                title: "AI summary generated",
                time: "Yesterday 09:40",
                tone: "ai",
              },
            ]}
          />
        </View>
        <View style={{ width: 348 }}>
          <ToneTimeline
            testID="shot-tl-pipeline"
            items={[
              {
                id: "build",
                title: "Build passed",
                time: "09:12",
                detail: "main · 7d3c9b4",
                tone: "success",
                meta: "2m 14s · linux x64",
              },
              {
                id: "upload",
                title: "Uploaded release artifacts",
                time: "09:10",
                detail: "3 bundles · 118 MB",
                tone: "info",
                badge: <ToneBadge tone="info" label="ci" />,
              },
              {
                id: "webhook",
                title: "Webhook rejected",
                time: "09:08",
                tone: "danger",
              },
              {
                id: "manual",
                title: "Manual rollback",
                time: "08:55",
                icon: (
                  <Text style={{ fontSize: 12, fontWeight: 600, lineHeight: 14, color: String(token("tone-ink")) }}>
                    R
                  </Text>
                ),
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TimelineShot />
  </Window>
));
