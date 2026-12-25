import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneChartSyncProvider,
  ToneLineAreaChart,
  type ToneChartPointClickPayload,
  type ToneChartSeries,
} from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

const TAGS = ["A", "B", "C", "D", "E"];
const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];
const MONTHS_ZH = ["1月", "2月", "3月"];
const SYNC_LABELS = ["01", "02", "03", "04", "05"];

const KEY_SERIES: ToneChartSeries[] = [
  { id: "primary", label: "Primary", data: [10, 20, 30, 25, 40] },
  { id: "secondary", label: "Secondary", data: [5, 15, 20, 18, 30], dashed: true },
];

const MAIN_SERIES: ToneChartSeries[] = [
  { id: "rate", label: "Conversion", data: [0.12, 0.34, 0.56, 0.88], area: true },
  { id: "target", label: "Target", data: [0.3, 0.45, 0.6, 0.75], dashed: true },
];

const STACKED_SERIES: ToneChartSeries[] = [
  { id: "core", label: "核心", data: [20, 35, 45] },
  { id: "edge", label: "边缘", data: [15, 25, 30] },
];

const SYNC_A_SERIES: ToneChartSeries[] = [
  { id: "p95", label: "P95", data: [78, 70, 62, 54, 46] },
  { id: "p50", label: "P50", data: [44, 40, 36, 32, 28], dashed: true },
];

const SYNC_B_SERIES: ToneChartSeries[] = [
  { id: "ops", label: "OPS", data: [20, 40, 60, 80, 100] },
];

const CTL_A_SERIES: ToneChartSeries[] = [{ id: "a", label: "A", data: [1, 2, 3, 4, 5] }];
const CTL_B_SERIES: ToneChartSeries[] = [{ id: "b", label: "B", data: [10, 20, 30, 40, 50] }];

function payloadText(prefix: string, p: ToneChartPointClickPayload): string {
  return `${prefix}:${p.index}:${p.label}:${JSON.stringify(p.values)}`;
}

function LineAreaChartFixture() {
  const log = signal<string[]>([]);
  const syncLog = signal<string[]>([]);
  const ctlLog = signal<string[]>([]);
  const pin = signal<number | null>(null);
  const push = (target: typeof log, entry: string) =>
    target.update((list) => [...list.slice(-20), entry]);

  return (
    <View
      testID="root"
      style={{
        flex: 1,
        padding: 20,
        gap: 24,
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: bg(),
      }}
    >
      <View style={{ width: 430, gap: 18 }}>
        <Text testID="lc-log" style={{ fontSize: 12, color: muted() }}>
          {log().join(" | ")}
        </Text>

        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-keys"
            ariaLabel="Keys chart"
            labels={TAGS}
            series={KEY_SERIES}
            showLegend={false}
            referenceLines={[{ value: 28, label: "Ref" }]}
            thresholdBands={[{ from: 10, to: 20, label: "Band" }]}
            onPointClick={(p) => push(log, payloadText("keys", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-main"
            ariaLabel="Conversion chart"
            labels={QUARTERS}
            series={MAIN_SERIES}
            valueFormatter={(v) => `${Math.round(v * 100)}%`}
            referenceLines={[{ value: 0.5, label: "Goal" }]}
            thresholdBands={[{ from: 0.2, to: 0.4, label: "Band" }]}
            onPointClick={(p) => push(log, payloadText("main", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-stacked"
            ariaLabel="Stacked chart"
            labels={MONTHS_ZH}
            series={STACKED_SERIES}
            stacked
            locale="zh"
            referenceLines={[{ value: 50, label: "基线" }]}
            thresholdBands={[{ from: 20, to: 60, label: "目标带" }]}
            onPointClick={(p) => push(log, payloadText("stacked", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-neg"
            ariaLabel="Negative chart"
            labels={["A", "B", "C", "D"]}
            series={[{ id: "delta", label: "Net Delta", data: [-45, -10, 15, 40] }]}
            showLegend={false}
            height={180}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-single"
            ariaLabel="Single chart"
            labels={["Today"]}
            series={[{ id: "p99", label: "P99", data: [42] }]}
            showLegend={false}
            height={180}
            onPointClick={(p) => push(log, payloadText("single", p))}
          />
        </View>
      </View>

      <View style={{ width: 430, gap: 18 }}>
        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-empty-zh"
            labels={[]}
            series={[]}
            locale="zh"
            height={120}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-empty-en"
            labels={["A"]}
            series={[{ id: "empty", label: "Empty", data: [] }]}
            locale="en"
            height={120}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-empty-custom"
            labels={[]}
            series={[]}
            emptyLabel="Nothing yet"
            height={120}
          />
        </View>

        <View style={{ flexDirection: "row", gap: 18 }}>
          <View style={{ width: 430 }}>
            <ToneLineAreaChart
              testID="lc-linear"
              ariaLabel="Linear chart"
              labels={["A", "B", "C"]}
              series={[{ id: "s", label: "S", data: [10, 30, 20] }]}
              curve="linear"
              showLegend={false}
              height={160}
            />
          </View>
        </View>
        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-step"
            ariaLabel="Step chart"
            labels={["A", "B", "C"]}
            series={[{ id: "s", label: "S", data: [10, 30, 20] }]}
            curve="step"
            showLegend={false}
            height={160}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-compact"
            ariaLabel="Compact chart"
            labels={["Mon", "Tue"]}
            series={[{ id: "v", label: "Visits", data: [1200, 3400] }]}
            showLegend={false}
            height={160}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-yfmt"
            ariaLabel="Formatted ticks chart"
            labels={["A", "B", "C"]}
            series={[{ id: "ms", label: "Latency", data: [120, 240, 180] }]}
            yTickFormatter={(v) => `${v} ms`}
            showLegend={false}
            height={160}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="lc-grid-off"
            ariaLabel="No grid chart"
            labels={["A", "B", "C"]}
            series={[{ id: "s", label: "S", data: [10, 20, 30] }]}
            showGrid={false}
            showLegend={false}
            height={160}
          />
        </View>

        <Text testID="lc-sync-log" style={{ fontSize: 12, color: muted() }}>
          {syncLog().join(" | ")}
        </Text>
        <ToneChartSyncProvider>
          <View style={{ width: 430, gap: 12 }}>
            <ToneLineAreaChart
              testID="lc-sync-a"
              ariaLabel="Synced line"
              labels={SYNC_LABELS}
              series={SYNC_A_SERIES}
              syncId="pair"
              showLegend={false}
              height={150}
              onPointClick={(p) => push(syncLog, payloadText("sync-a", p))}
            />
            <ToneLineAreaChart
              testID="lc-sync-b"
              ariaLabel="Synced area"
              labels={SYNC_LABELS}
              series={SYNC_B_SERIES}
              syncId="pair"
              showLegend={false}
              height={150}
              onPointClick={(p) => push(syncLog, payloadText("sync-b", p))}
            />
          </View>
        </ToneChartSyncProvider>

        <Text testID="lc-ctl-log" style={{ fontSize: 12, color: muted() }}>
          {ctlLog().join(" | ")}
        </Text>
        <ToneChartSyncProvider activeIndex={pin()} onActiveIndexChange={(idx) => pin.set(idx)}>
          <View style={{ width: 430, gap: 12 }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <ToneButton testID="lc-pin" size="sm" onPress={() => pin.set(3)}>
                Pin 04
              </ToneButton>
              <ToneButton testID="lc-reset" size="sm" variant="ghost" onPress={() => pin.set(null)}>
                Reset
              </ToneButton>
            </View>
            <ToneLineAreaChart
              testID="lc-ctl-a"
              ariaLabel="Controlled A"
              labels={SYNC_LABELS}
              series={CTL_A_SERIES}
              syncId="ctl"
              showLegend={false}
              height={140}
              onPointClick={(p) => push(ctlLog, payloadText("ctl-a", p))}
            />
            <ToneLineAreaChart
              testID="lc-ctl-b"
              ariaLabel="Controlled B"
              labels={SYNC_LABELS}
              series={CTL_B_SERIES}
              syncId="ctl"
              showLegend={false}
              height={140}
              onPointClick={(p) => push(ctlLog, payloadText("ctl-b", p))}
            />
          </View>
        </ToneChartSyncProvider>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <LineAreaChartFixture />
  </Window>
));
