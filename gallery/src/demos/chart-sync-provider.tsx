import { signal, Text, token, View, type JSX } from "nsh";
import {
  ToneBarChart,
  ToneButton,
  ToneChartSyncProvider,
  ToneLineAreaChart,
  formatToneNumber,
  toneFontFamily,
  useToneChartSync,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

const SYNC_LABELS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"];
const RPS = [1240, 1480, 1920, 1760, 2140, 2380, 1960];
const P95 = [18, 21, 32, 27, 36, 41, 29];

function SyncReadout(props: { locale: () => string }) {
  const sync = useToneChartSync("sync");
  const zh = (): boolean => props.locale() === "zh";
  const text = (): string => {
    const idx = sync.activeIndex();
    if (idx === null || idx === undefined || idx < 0 || idx >= SYNC_LABELS.length) {
      return zh() ? "暂无联动点 · 悬停或点击图表" : "No synced point · hover or click a chart";
    }
    const label = sync.activeLabel() ?? SYNC_LABELS[idx];
    const rps = formatToneNumber(RPS[idx], { locale: props.locale() });
    return `${label} · RPS ${rps} · P95 ${P95[idx]}ms`;
  };
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <Text testID="demo-cs-readout" style={{ fontSize: 13, color: muted() }}>
        {text()}
      </Text>
      <ToneButton
        testID="demo-cs-clear"
        size="xs"
        variant="ghost"
        label={zh() ? "清除" : "Clear"}
        onPress={() => sync.setActiveIndex(null)}
      />
    </View>
  );
}

function SyncPanel(props: { title: string; titleID: string; children?: JSX.Element }) {
  return (
    <View
      style={{
        flexGrow: 1,
        flexBasis: 0,
        minWidth: 280,
        padding: 16,
        gap: 10,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: card(),
      }}
    >
      <Text
        testID={props.titleID}
        style={{ fontSize: 14, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}
      >
        {props.title}
      </Text>
      {props.children}
    </View>
  );
}

export function ChartSyncProviderDemo() {
  const locale = signal<"en" | "zh">("en");
  const callbacks = signal(0);
  const last = signal("");
  const zh = (): boolean => locale() === "zh";

  const status = (): string =>
    `${locale()} · callbacks ${callbacks()} · last ${last() || "-"}`;

  return (
    <View testID="demo-cs" style={{ gap: 14 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-cs-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <ToneChartSyncProvider
        onActiveIndexChange={(index, label, syncId) => {
          callbacks.update((n) => n + 1);
          last.set(`${index === null ? "null" : index}:${label ?? "-"}:${syncId ?? "default"}`);
        }}
      >
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          <SyncPanel
            title={zh() ? "同步请求 (RPS)" : "Sync Throughput (RPS)"}
            titleID="demo-cs-title-a"
          >
            <ToneLineAreaChart
              testID="demo-cs-line"
              syncId="sync"
              height={176}
              labels={SYNC_LABELS}
              locale={locale()}
              series={[{ id: "rps", label: "RPS", data: RPS, area: true }]}
            />
          </SyncPanel>
          <SyncPanel
            title={zh() ? "P95 延迟 (ms)" : "P95 Latency (ms)"}
            titleID="demo-cs-title-b"
          >
            <ToneBarChart
              testID="demo-cs-bar"
              syncId="sync"
              height={176}
              labels={SYNC_LABELS}
              locale={locale()}
              valueFormatter={(v) => `${v}ms`}
              series={[{ id: "p95", label: "P95", data: P95, colorVar: "chart-2" }]}
            />
          </SyncPanel>
        </View>
        <SyncReadout locale={locale} />
      </ToneChartSyncProvider>
      <Text testID="demo-cs-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
