import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneTimeline, type ToneTimelineItem } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const SEED: ReadonlyArray<ToneTimelineItem> = [
  {
    id: "sync",
    title: "ToneNote sync 3.4.2 live",
    time: "Today 09:14",
    detail: "7d3c9b4 · cn-northwest-1",
    tone: "success",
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
];

const TONES = ["info", "success", "warning"] as const;
const TITLES = ["Workspace restored from snapshot", "Edge config replicated", "Retry budget nearing limit"];

/**
 * Gallery demo for `timeline` (ToneTimeline): appends events to a live list
 * (connectors hand off as the last item changes) and resets to the seed.
 */
export function TimelineDemo() {
  const items = signal<ReadonlyArray<ToneTimelineItem>>(SEED);
  const append = () => {
    const n = items().length - SEED.length;
    const next: ToneTimelineItem = {
      id: `e${items().length + 1}`,
      title: TITLES[n % TITLES.length]!,
      time: "Just now",
      detail: `auto event ${n + 1}`,
      tone: TONES[n % TONES.length]!,
    };
    items.set([...items(), next]);
  };
  return (
    <View testID="demo-tl-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton testID="demo-tl-append" size="xs" variant="secondary" label="Append event" onPress={append} />
        <ToneButton
          testID="demo-tl-reset"
          size="xs"
          variant="secondary"
          label="Reset"
          onPress={() => items.set(SEED)}
        />
      </View>
      <ToneTimeline testID="demo-tl" items={items()} />
      <Text testID="demo-tl-status" style={{ fontSize: 12, color: muted() }}>
        {`events ${items().length}`}
      </Text>
    </View>
  );
}
