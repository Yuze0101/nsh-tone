import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneChartSyncProvider,
  ToneComboChart,
  type ToneBarSeries,
  type ToneChartPointClickPayload,
  type ToneChartSeries,
  type ToneComboReferenceLine,
} from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

function payloadText(prefix: string, p: ToneChartPointClickPayload): string {
  return `${prefix}:${p.index}:${p.label}:${JSON.stringify(p.values)}`;
}

const BASIC_BARS: ToneBarSeries[] = [
  { id: "revenue", label: "Revenue", data: [120, 180, 150, 210] },
  { id: "cost", label: "Cost", data: [80, 110, 95, 130] },
];
const BASIC_LINES: ToneChartSeries[] = [
  { id: "margin", label: "Margin", data: [22, 28, 25, 34] },
];

const STACK_BARS: ToneBarSeries[] = [
  { id: "core", label: "Core", data: [20, 35, 45] },
  { id: "edge", label: "Edge", data: [15, 25, 30] },
];
const STACK_LINES: ToneChartSeries[] = [
  { id: "rate", label: "Rate", data: [40, 55, 60] },
];

const LINE_BARS: ToneBarSeries[] = [];
const LINE_LINES: ToneChartSeries[] = [
  { id: "latency", label: "Latency", data: [120, 90, 140] },
  { id: "p95", label: "P95", data: [200, 160, 220], dashed: true },
];

const REFS: ToneComboReferenceLine[] = [
  { value: 120, label: "Left target" },
  { value: 25, label: "Right target", axis: "right", colorVar: "tone-danger" },
  { value: 130, colorVar: "#3366ff" },
];

const SYNC_A_BARS: ToneBarSeries[] = [
  { id: "p95", label: "P95", data: [78, 70, 62, 54, 46] },
  { id: "p50", label: "P50", data: [44, 40, 36, 32, 28] },
];
const SYNC_A_LINES: ToneChartSeries[] = [{ id: "rate", label: "Rate", data: [10, 20, 30, 40, 50] }];
const SYNC_B_BARS: ToneBarSeries[] = [{ id: "ops", label: "Ops", data: [20, 40, 60, 80, 100] }];
const SYNC_B_LINES: ToneChartSeries[] = [{ id: "sla", label: "SLA", data: [5, 10, 15, 20, 25] }];

const CTL_A_BARS: ToneBarSeries[] = [{ id: "a", label: "A", data: [1, 2, 3, 4, 5] }];
const CTL_A_LINES: ToneChartSeries[] = [{ id: "la", label: "LA", data: [5, 10, 15, 20, 25] }];
const CTL_B_BARS: ToneBarSeries[] = [{ id: "b", label: "B", data: [10, 20, 30, 40, 50] }];
const CTL_B_LINES: ToneChartSeries[] = [{ id: "lb", label: "LB", data: [100, 80, 60, 40, 20] }];

function ComboChartFixture() {
  const log = signal<string[]>([]);
  const syncLog = signal<string[]>([]);
  const ctlLog = signal<string[]>([]);
  const pin = signal<number | null>(null);
  const push = (target: typeof log, entry: string) =>
    target.update((list) => [...list.slice(-20), entry]);
  const pct = (v: number) => `${v}%`;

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
        <Text testID="cm-log" style={{ fontSize: 12, color: muted() }}>
          {log().join(" | ")}
        </Text>

        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-kbd"
            ariaLabel="Keyboard combo"
            labels={["K1", "K2", "K3"]}
            barSeries={[{ id: "b", label: "B", data: [10, 20, 30] }]}
            lineSeries={[{ id: "l", label: "L", data: [5, 10, 15] }]}
            showLegend={false}
            height={160}
            onPointClick={(p) => push(log, payloadText("kbd", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-basic"
            labels={["Q1", "Q2", "Q3", "Q4"]}
            barSeries={BASIC_BARS}
            lineSeries={BASIC_LINES}
            leftAxisLabel="Revenue"
            rightAxisLabel="Margin %"
            rightValueFormatter={pct}
            onPointClick={(p) => push(log, payloadText("basic", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-stacked"
            ariaLabel="Stacked combo"
            labels={["A", "B", "C"]}
            barSeries={STACK_BARS}
            lineSeries={STACK_LINES}
            stackedBars
            height={220}
            rightValueFormatter={pct}
            onPointClick={(p) => push(log, payloadText("stacked", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-lineonly"
            ariaLabel="Lines only"
            labels={["Jan", "Feb", "Mar"]}
            barSeries={LINE_BARS}
            lineSeries={LINE_LINES}
            onPointClick={(p) => push(log, payloadText("lineonly", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-nolines"
            ariaLabel="Bars only"
            labels={["A", "B"]}
            barSeries={[{ id: "s", label: "S", data: [10, 20] }]}
            lineSeries={[]}
            rightAxisLabel="Hidden"
            height={160}
            onPointClick={(p) => push(log, payloadText("nolines", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-refs"
            ariaLabel="Refs combo"
            labels={["Q1", "Q2"]}
            barSeries={[{ id: "rev", label: "Rev", data: [100, 150] }]}
            lineSeries={[{ id: "rate", label: "Rate", data: [20, 30], colorVar: "tone-success" }]}
            referenceLines={REFS}
            showLegend={false}
            onPointClick={(p) => push(log, payloadText("refs", p))}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-single"
            ariaLabel="Single point"
            labels={["Only"]}
            barSeries={[]}
            lineSeries={[{ id: "v", label: "V", data: [42] }]}
            showLegend={false}
            height={200}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-linear"
            ariaLabel="Linear combo"
            labels={["A", "B", "C"]}
            barSeries={[{ id: "s", label: "S", data: [1, 2, 3] }]}
            lineSeries={[{ id: "l", label: "L", data: [3, 1, 2] }]}
            curve="linear"
            showLegend={false}
            height={160}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-nogrid"
            ariaLabel="No grid combo"
            labels={["A", "B"]}
            barSeries={[{ id: "s", label: "S", data: [3, 6] }]}
            lineSeries={[{ id: "l", label: "L", data: [1, 2] }]}
            showGrid={false}
            showLegend={false}
            height={150}
          />
        </View>
      </View>

      <View style={{ width: 430, gap: 18 }}>
        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-empty"
            labels={[]}
            barSeries={[]}
            lineSeries={[]}
            locale="en"
            height={110}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-empty-zh"
            labels={["A"]}
            barSeries={[{ id: "e", label: "E", data: [] }]}
            lineSeries={[{ id: "l", label: "L", data: [] }]}
            locale="zh"
            height={110}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneComboChart
            testID="cm-empty-custom"
            labels={[]}
            barSeries={[]}
            lineSeries={[]}
            emptyLabel="Nothing yet"
            height={110}
          />
        </View>

        <Text testID="cm-sync-log" style={{ fontSize: 12, color: muted() }}>
          {syncLog().join(" | ")}
        </Text>
        <ToneChartSyncProvider>
          <View style={{ width: 430, gap: 12 }}>
            <ToneComboChart
              testID="cm-sync-a"
              ariaLabel="Synced combo A"
              labels={["01", "02", "03", "04", "05"]}
              barSeries={SYNC_A_BARS}
              lineSeries={SYNC_A_LINES}
              syncId="combo"
              showLegend={false}
              height={150}
              onPointClick={(p) => push(syncLog, payloadText("sync-a", p))}
            />
            <ToneComboChart
              testID="cm-sync-b"
              ariaLabel="Synced combo B"
              labels={["01", "02", "03", "04", "05"]}
              barSeries={SYNC_B_BARS}
              lineSeries={SYNC_B_LINES}
              syncId="combo"
              showLegend={false}
              height={150}
              rightValueFormatter={pct}
              onPointClick={(p) => push(syncLog, payloadText("sync-b", p))}
            />
          </View>
        </ToneChartSyncProvider>

        <Text testID="cm-ctl-log" style={{ fontSize: 12, color: muted() }}>
          {ctlLog().join(" | ")}
        </Text>
        <ToneChartSyncProvider activeIndex={pin()} onActiveIndexChange={(idx) => pin.set(idx)}>
          <View style={{ width: 430, gap: 12 }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <ToneButton testID="cm-pin" size="sm" onPress={() => pin.set(3)}>
                Pin 04
              </ToneButton>
              <ToneButton testID="cm-reset" size="sm" variant="ghost" onPress={() => pin.set(null)}>
                Reset
              </ToneButton>
            </View>
            <ToneComboChart
              testID="cm-ctl-a"
              ariaLabel="Controlled combo A"
              labels={["01", "02", "03", "04", "05"]}
              barSeries={CTL_A_BARS}
              lineSeries={CTL_A_LINES}
              syncId="ctl"
              showLegend={false}
              height={140}
              onPointClick={(p) => push(ctlLog, payloadText("ctl-a", p))}
            />
            <ToneComboChart
              testID="cm-ctl-b"
              ariaLabel="Controlled combo B"
              labels={["01", "02", "03", "04", "05"]}
              barSeries={CTL_B_BARS}
              lineSeries={CTL_B_LINES}
              syncId="ctl"
              showLegend={false}
              height={140}
              rightValueFormatter={pct}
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
    <ComboChartFixture />
  </Window>
));
