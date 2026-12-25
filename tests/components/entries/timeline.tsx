import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneTimeline, type ToneTimelineItem } from "nsh-tone";

function TimelineFixture() {
  const muted = () => String(token("tone-ink-muted"));
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const extra = signal(false);

  const mainItems = (): ReadonlyArray<ToneTimelineItem> => [
    {
      id: "sync",
      title: "ToneNote sync 3.4.2 live",
      time: "Today 09:14",
      detail: "7d3c9b4 · cn-northwest-1",
      tone: "success",
      badge: <ToneBadge testID="tl-badge" tone="success" label="v3.4.2" />,
      meta: "Deployed by release-bot",
    },
    {
      id: "verified",
      title: "46 workspaces verified",
      time: "Today 09:08",
      detail: "1,482 docs · 37 ms P95",
      tone: "info",
      meta: <Text testID="tl-meta-jsx">meta slot jsx</Text>,
    },
    {
      id: "neutral",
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
      id: "danger",
      title: "Webhook rejected",
      time: "Yesterday 10:58",
      tone: "danger",
    },
    {
      id: "ai",
      title: "AI summary generated",
      time: "Yesterday 09:40",
      tone: "ai",
    },
    {
      id: "custom",
      title: "Manual rollback",
      time: "Monday 18:20",
      tone: "success",
      icon: (
        <Text testID="tl-custom-icon" style={{ fontSize: 12, lineHeight: 14 }}>
          R
        </Text>
      ),
    },
    {
      id: "empty",
      title: "No detail or meta",
      time: "Monday 09:00",
      detail: "",
    },
    ...(extra()
      ? [{ id: "extra", title: "Extra event", time: "Just now", tone: "info" as const }]
      : []),
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Timeline fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6 }}>
          <Text>toggle scheme</Text>
        </View>
        <View
          testID="toggle-extra"
          role="button"
          focusable
          onPress={() => extra.set(!extra())}
          style={{ padding: 6 }}
        >
          <Text>toggle extra</Text>
        </View>
      </View>
      <Text testID="tl-log" style={{ fontSize: 12, color: muted() }}>
        {`items ${mainItems().length}`}
      </Text>

      <View style={{ width: 420 }}>
        <ToneTimeline testID="tl-main" items={mainItems()} />
      </View>

      <View style={{ width: 420 }}>
        <ToneTimeline
          testID="tl-labeled"
          accessibilityLabel="Release history"
          items={[
            {
              id: "long",
              title: "Workspace sync verification completed across all edge regions",
              time: "Today 09:08",
              tone: "success",
              badge: <ToneBadge testID="tl-long-badge" tone="neutral" label="46" />,
            },
            {
              id: "second",
              title: "Second event",
              time: "Today 09:00",
              tone: "info",
            },
          ]}
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TimelineFixture />
  </Window>
));
