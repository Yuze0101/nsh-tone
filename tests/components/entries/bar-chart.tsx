import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneBarChart,
  ToneButton,
  ToneChartSyncProvider,
  type ToneChartPointClickPayload,
  type ToneBarSeries,
} from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

const BASIC_SERIES: ToneBarSeries[] = [
  { id: "revenue", label: "Revenue", data: [120, 180, 150, 210] },
  { id: "cost", label: "Cost", data: [80, 110, 95, 130] },
];

const LEGEND_SERIES: ToneBarSeries[] = [
  { id: "alpha", label: "Alpha", data: [12, 18, 24] },
  { id: "beta", label: "Beta", data: [8, 14, 10] },
];

const STACKED_SERIES: ToneBarSeries[] = [
  { id: "core", label: "核心", data: [20, 35, 45] },
  { id: "edge", label: "边缘", data: [15, 25, 30] },
];

const NORMALIZED_SERIES: ToneBarSeries[] = [
  { id: "cloud", label: "Cloud", data: [60, 72] },
  { id: "edge", label: "Edge", data: [30, 18] },
  { id: "other", label: "Other", data: [10, 10] },
];

const HORIZONTAL_SERIES: ToneBarSeries[] = [
  { id: "p95", label: "P95", data: [120, 90, 60, 150] },
];

const NEG_SERIES: ToneBarSeries[] = [
  { id: "delta", label: "Net Delta", data: [-40, 25, 60] },
];

const SYNC_A_SERIES: ToneBarSeries[] = [
  { id: "p95", label: "P95", data: [78, 70, 62, 54, 46] },
  { id: "p50", label: "P50", data: [44, 40, 36, 32, 28] },
];
const SYNC_B_SERIES: ToneBarSeries[] = [{ id: "ops", label: "OPS", data: [20, 40, 60, 80, 100] }];

const CTL_A_SERIES: ToneBarSeries[] = [{ id: "a", label: "A", data: [1, 2, 3, 4, 5] }];
const CTL_B_SERIES: ToneBarSeries[] = [{ id: "b", label: "B", data: [10, 20, 30, 40, 50] }];

function payloadText(prefix: string, p: ToneChartPointClickPayload): string {
  return `${prefix}:${p.index}:${p.label}:${JSON.stringify(p.values)}`;
}

function BarChartFixture() {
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
        <Text testID="bc-log" style={{ fontSize: 12, color: muted() }}>
          {log().join(" | ")}
        </Text>

        <View style={{ width: 430 }}>
          <ToneBarChart
            testID="bc-basic"
            ariaLabel="Basic bars"
            labels={["Q1", "Q2", "Q3", "Q4"]}
            series={BASIC_SERIES}
            showLegend={false}
            referenceLines={[{ value: 200, label: "Target" }]}
            thresholdBands={[{ from: 100, to: 150, label: "Band" }]}
            onPointClick={(p) => push(log, payloadText("basic", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneBarChart
            testID="bc-legend"
            ariaLabel="Legend bars"
            labels={["Mon", "Tue", "Wed"]}
            series={LEGEND_SERIES}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneBarChart
            testID="bc-stacked"
            ariaLabel="Stacked bars"
            labels={["A", "B", "C"]}
            series={STACKED_SERIES}
            stacked
            showValues
            locale="zh"
            referenceLines={[{ value: 50, label: "基线" }]}
            thresholdBands={[{ from: 20, to: 60, label: "目标带" }]}
            onPointClick={(p) => push(log, payloadText("stacked", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneBarChart
            testID="bc-norm"
            ariaLabel="Normalized bars"
            labels={["FY24", "FY25"]}
            series={NORMALIZED_SERIES}
            normalized
            showValues
            locale="en"
            onPointClick={(p) => push(log, payloadText("norm", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneBarChart
            testID="bc-horiz"
            ariaLabel="Horizontal bars"
            labels={["Search", "Billing", "Auth", "Gateway-Edge-01"]}
            series={HORIZONTAL_SERIES}
            orientation="horizontal"
            showLegend={false}
            showValues
            onPointClick={(p) => push(log, payloadText("horiz", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneBarChart
            testID="bc-neg"
            ariaLabel="Negative bars"
            labels={["A", "B", "C"]}
            series={NEG_SERIES}
            showLegend={false}
            showValues
            height={200}
          />
        </View>
      </View>

      <View style={{ width: 430, gap: 18 }}>
        <View style={{ width: 430 }}>
          <ToneBarChart testID="bc-empty-zh" labels={[]} series={[]} locale="zh" height={110} />
        </View>
        <View style={{ width: 430 }}>
          <ToneBarChart
            testID="bc-empty-en"
            labels={["A"]}
            series={[{ id: "empty", label: "Empty", data: [] }]}
            locale="en"
            height={110}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneBarChart
            testID="bc-empty-custom"
            labels={[]}
            series={[]}
            emptyLabel="Nothing yet"
            height={110}
          />
        </View>

        <Text testID="bc-sync-log" style={{ fontSize: 12, color: muted() }}>
          {syncLog().join(" | ")}
        </Text>
        <ToneChartSyncProvider>
          <View style={{ width: 430, gap: 12 }}>
            <ToneBarChart
              testID="bc-sync-a"
              ariaLabel="Synced bars A"
              labels={["01", "02", "03", "04", "05"]}
              series={SYNC_A_SERIES}
              syncId="bars"
              showLegend={false}
              height={150}
              onPointClick={(p) => push(syncLog, payloadText("sync-a", p))}
            />
            <ToneBarChart
              testID="bc-sync-b"
              ariaLabel="Synced bars B"
              labels={["01", "02", "03", "04", "05"]}
              series={SYNC_B_SERIES}
              syncId="bars"
              showLegend={false}
              height={150}
              onPointClick={(p) => push(syncLog, payloadText("sync-b", p))}
            />
          </View>
        </ToneChartSyncProvider>

        <Text testID="bc-ctl-log" style={{ fontSize: 12, color: muted() }}>
          {ctlLog().join(" | ")}
        </Text>
        <ToneChartSyncProvider activeIndex={pin()} onActiveIndexChange={(idx) => pin.set(idx)}>
          <View style={{ width: 430, gap: 12 }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <ToneButton testID="bc-pin" size="sm" onPress={() => pin.set(3)}>
                Pin 04
              </ToneButton>
              <ToneButton testID="bc-reset" size="sm" variant="ghost" onPress={() => pin.set(null)}>
                Reset
              </ToneButton>
            </View>
            <ToneBarChart
              testID="bc-ctl-a"
              ariaLabel="Controlled bars A"
              labels={["01", "02", "03", "04", "05"]}
              series={CTL_A_SERIES}
              syncId="ctl"
              showLegend={false}
              height={140}
              onPointClick={(p) => push(ctlLog, payloadText("ctl-a", p))}
            />
            <ToneBarChart
              testID="bc-ctl-b"
              ariaLabel="Controlled bars B"
              labels={["01", "02", "03", "04", "05"]}
              series={CTL_B_SERIES}
              syncId="ctl"
              showLegend={false}
              height={140}
              onPointClick={(p) => push(ctlLog, payloadText("ctl-b", p))}
            />
          </View>
        </ToneChartSyncProvider>

        <View style={{ width: 430 }}>
          <ToneBarChart
            testID="bc-grid-off"
            ariaLabel="No grid bars"
            labels={["A", "B"]}
            series={[{ id: "s", label: "S", data: [10, 20] }]}
            showGrid={false}
            showLegend={false}
            height={140}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneBarChart
            testID="bc-radius"
            ariaLabel="Radius bars"
            labels={["A", "B"]}
            series={[{ id: "s", label: "S", data: [10, 20] }]}
            showLegend={false}
            barRadius={12}
            height={140}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <BarChartFixture />
  </Window>
));
