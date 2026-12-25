import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneHeatmapGrid, type ToneHeatmapCell } from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

function iso(dayOffset: number): string {
  const d = new Date(Date.UTC(2026, 0, 1 + dayOffset));
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${d.getUTCFullYear()}-${m}-${day}`;
}

const BASIC_DATA: ToneHeatmapCell[] = [
  { date: "2026-01-01", count: 4, label: "Release" },
  { date: "2026-01-02", count: 0 },
  { date: "2026-01-03", count: 0, label: "Quiet" },
  { date: "2026-01-04", count: 1 },
  { date: "2026-01-05", count: 2, label: "Review" },
  { date: "2026-01-06", count: 3 },
  { date: "2026-01-07", count: 4 },
  { date: "2026-01-08", count: 0 },
  { date: "2026-01-09", count: 2 },
  { date: "2026-01-10", count: 4 },
];

const ZH_DATA: ToneHeatmapCell[] = [
  { date: "2026-01-01", count: 1 },
  { date: "2026-01-02", count: 2 },
  { date: "2026-01-03", count: 3 },
];

const UNIT_DATA: ToneHeatmapCell[] = [
  { date: "2026-01-01", count: 2, label: "Fix" },
  { date: "2026-01-02", count: 3 },
];

const BAD_DATA: ToneHeatmapCell[] = [
  { date: "2026-01-01", count: Number.NaN },
  { date: "2026-01-02", count: -3 },
  { date: "2026-01-03", count: 5 },
];

const BIG_DATA: ToneHeatmapCell[] = Array.from({ length: 60 }, (_, i) => ({
  date: iso(i),
  count: i % 7,
}));

function HeatmapFixture() {
  const log = signal<string[]>([]);
  return (
    <View
      testID="root"
      style={{
        flex: 1,
        padding: 20,
        gap: 24,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "flex-start",
        backgroundColor: bg(),
      }}
    >
      <Text testID="hm-title" style={{ fontSize: 12, color: muted() }}>
        Heatmaps {log().length}
      </Text>
      <View style={{ width: 360 }}>
        <ToneHeatmapGrid testID="hm-basic" data={BASIC_DATA} />
      </View>
      <View style={{ width: 360 }}>
        <ToneHeatmapGrid testID="hm-zh" data={ZH_DATA} locale="zh" />
      </View>
      <View style={{ width: 360 }}>
        <ToneHeatmapGrid testID="hm-unit" data={UNIT_DATA} unitLabel="commits" />
      </View>
      <View style={{ width: 360 }}>
        <ToneHeatmapGrid testID="hm-bad" data={BAD_DATA} />
      </View>
      <View style={{ width: 360 }}>
        <ToneHeatmapGrid testID="hm-empty" data={[]} />
      </View>
      <View style={{ width: 320 }}>
        <ToneHeatmapGrid testID="hm-empty-zh" data={[]} locale="zh" emptyLabel="暂无记录" />
      </View>
      <View style={{ width: 120 }}>
        <ToneHeatmapGrid testID="hm-big" data={BIG_DATA} />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <HeatmapFixture />
  </Window>
));
