import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneBarChart,
  ToneButton,
  ToneChartSyncProvider,
  ToneLineAreaChart,
  useToneChartSync,
} from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

const LABELS = ["01", "02", "03", "04", "05"];
const RPS = [10, 20, 30, 25, 40];
const P95 = [11, 22, 33, 44, 55];

function logLine(index: number | null, label?: string, syncId?: string): string {
  return `${index === null ? "null" : index}:${label ?? "-"}:${syncId ?? "default"}`;
}

function SyncReadout(props: { id: string; channel?: string }) {
  const sync = useToneChartSync(props.channel);
  const text = (): string => {
    const idx = sync.activeIndex();
    return `${sync.isSynced ? "synced" : "local"} · ${idx === null ? "none" : idx} · ${sync.activeLabel() ?? "-"}`;
  };
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Text testID={props.id} style={{ fontSize: 13, color: muted() }}>
        {text()}
      </Text>
      <ToneButton
        testID={`${props.id}-set`}
        size="xs"
        variant="secondary"
        label="Set"
        onPress={() => sync.setActiveIndex(1, "L1")}
      />
      <ToneButton
        testID={`${props.id}-clear`}
        size="xs"
        variant="ghost"
        label="Clear"
        onPress={() => sync.setActiveIndex(null)}
      />
    </View>
  );
}

function ChartSyncFixture() {
  const syncLog = signal<string[]>([]);
  const ctrlLog = signal<string[]>([]);
  const pin = signal<number | null>(null);
  const push = (target: typeof syncLog, entry: string): void => {
    target.update((list) => [...list.slice(-20), entry]);
  };

  return (
    <View
      testID="root"
      style={{
        width: 960,
        padding: 20,
        gap: 18,
        backgroundColor: bg(),
      }}
    >
      {/* A. Cross-chart sync: line + bar share syncId "sync". */}
      <Text testID="cs-log" style={{ fontSize: 12, color: muted() }}>
        {syncLog().join(" | ")}
      </Text>
      <ToneChartSyncProvider
        onActiveIndexChange={(index, label, syncId) =>
          push(syncLog, logLine(index, label, syncId))
        }
      >
        <SyncReadout id="cs-readout" channel="sync" />
        <SyncReadout id="cs-other" channel="other" />
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ width: 430 }}>
            <ToneLineAreaChart
              testID="cs-line"
              ariaLabel="Synced line"
              labels={LABELS}
              series={[{ id: "rps", label: "RPS", data: RPS, area: true }]}
              syncId="sync"
              showLegend={false}
              height={150}
            />
          </View>
          <View style={{ width: 430 }}>
            <ToneBarChart
              testID="cs-bar"
              ariaLabel="Synced bars"
              labels={LABELS}
              series={[{ id: "p95", label: "P95", data: P95 }]}
              valueFormatter={(v) => `${v}ms`}
              syncId="sync"
              showLegend={false}
              height={150}
            />
          </View>
        </View>
      </ToneChartSyncProvider>

      {/* B. Uncontrolled provider seeded with defaultActiveIndex. */}
      <ToneChartSyncProvider defaultActiveIndex={3}>
        <SyncReadout id="cs-default" />
      </ToneChartSyncProvider>

      {/* C. Named channels are isolated from each other. */}
      <ToneChartSyncProvider>
        <SyncReadout id="cs-chan-a" channel="a" />
        <SyncReadout id="cs-chan-b" channel="b" />
      </ToneChartSyncProvider>

      {/* D. Outside any provider: not synced, no-op setter. */}
      <SyncReadout id="cs-outside" channel="a" />

      {/* E. Controlled provider driven by consumer `pin` signal. */}
      <Text testID="cs-ctrl-log" style={{ fontSize: 12, color: muted() }}>
        {ctrlLog().join(" | ")}
      </Text>
      <ToneChartSyncProvider
        activeIndex={pin()}
        onActiveIndexChange={(index, label, syncId) => {
          pin.set(index);
          push(ctrlLog, logLine(index, label, syncId));
        }}
      >
        <SyncReadout id="cs-ctrl" channel="ctl" />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <ToneButton testID="cs-ctrl-pin" size="sm" label="Pin 04" onPress={() => pin.set(3)} />
          <ToneButton
            testID="cs-ctrl-reset"
            size="sm"
            variant="ghost"
            label="Reset"
            onPress={() => pin.set(null)}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneLineAreaChart
            testID="cs-ctrl-line"
            ariaLabel="Controlled line"
            labels={LABELS}
            series={[{ id: "c", label: "C", data: [5, 6, 7, 8, 9] }]}
            syncId="ctl"
            showLegend={false}
            height={140}
          />
        </View>
      </ToneChartSyncProvider>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ChartSyncFixture />
  </Window>
));
