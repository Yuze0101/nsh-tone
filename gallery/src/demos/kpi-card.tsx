import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneKpiCard } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

interface RangeMetric {
  value: number;
  delta: string;
  goal: number;
  spark: ReadonlyArray<number>;
}

const METRICS: Record<"7d" | "30d", RangeMetric> = {
  "7d": { value: 1482, delta: "+1.83%", goal: 2000, spark: [12, 15, 13, 18, 17, 22, 20, 26] },
  "30d": { value: 6240, delta: "+9.42%", goal: 8000, spark: [14, 18, 16, 21, 19, 25, 23, 29] },
};

/**
 * Gallery demo for `kpi-card` (ToneKpiCard): a two-card dashboard tile grid
 * with a 7d/30d range switch that updates the first card's value, delta,
 * sparkline and target progress, and a clickable card whose presses are
 * recorded in a status line.
 */
export function KpiCardDemo() {
  const period = signal<"7d" | "30d">("7d");
  const opens = signal(0);
  const metric = () => METRICS[period()];
  return (
    <View testID="demo-kc-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-kc-7d"
          size="xs"
          variant="secondary"
          selected={period() === "7d"}
          label="7 days"
          onPress={() => period.set("7d")}
        />
        <ToneButton
          testID="demo-kc-30d"
          size="xs"
          variant="secondary"
          selected={period() === "30d"}
          label="30 days"
          onPress={() => period.set("30d")}
        />
      </View>
      <View style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
        <ToneKpiCard
          testID="demo-kc-card"
          label="Active Docs"
          value={metric().value}
          delta={metric().delta}
          deltaTone="success"
          icon="file-text"
          sparkline={metric().spark}
          target={{ current: metric().value, goal: metric().goal }}
          onClick={() => opens.set(opens() + 1)}
          locale="en"
        />
        <ToneKpiCard
          testID="demo-kc-latency"
          label="Sync P95"
          value={37}
          suffix=" ms"
          delta="-14 ms"
          deltaTone="success"
          comparison="vs last week"
          locale="en"
        />
      </View>
      <Text testID="demo-kc-status" style={{ fontSize: 12, color: muted() }}>
        {`range ${period()} · progress ${Math.round((metric().value / metric().goal) * 100)}% · opens ${opens()}`}
      </Text>
    </View>
  );
}
