import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneChartCard,
  ToneLineAreaChart,
  ToneSegmentedControl,
  toneFontFamily,
  type ToneChartCardTableData,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const successInk = () => String(token("tone-success-ink"));

type RangeKey = "7d" | "30d";
type LocaleKey = "en" | "zh";

interface RangeData {
  labels: string[];
  zhLabels: string[];
  requests: number[];
  cached: number[];
  metric: string;
  delta: string;
  subtitle: string;
  zhSubtitle: string;
}

const DATA: Record<RangeKey, RangeData> = {
  "7d": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    zhLabels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    requests: [48, 62, 59, 74, 83, 71, 92],
    cached: [38, 51, 49, 63, 71, 62, 81],
    metric: "14,820",
    delta: "+6.42%",
    subtitle: "Last 7 days",
    zhSubtitle: "最近 7 天",
  },
  "30d": {
    labels: ["W1", "W2", "W3", "W4"],
    zhLabels: ["第1周", "第2周", "第3周", "第4周"],
    requests: [310, 385, 422, 496],
    cached: [264, 336, 378, 452],
    metric: "312,940",
    delta: "+11.8%",
    subtitle: "Last 30 days",
    zhSubtitle: "最近 30 天",
  },
};

const RANGE_OPTIONS = [
  { value: "7d" as const, label: "7d" },
  { value: "30d" as const, label: "30d" },
];

export function ChartCardDemo() {
  const range = signal<RangeKey>("7d");
  const locale = signal<LocaleKey>("en");
  const empty = signal(false);
  const loading = signal(false);
  const exportMsg = signal("");

  const data = (): RangeData => DATA[range()];
  const zh = (): boolean => locale() === "zh";
  const labels = (): string[] => (zh() ? data().zhLabels : data().labels);
  const viewsLabel = (): string => (zh() ? "浏览量" : "Views");
  const cachedLabel = (): string => (zh() ? "缓存命中" : "Cache hits");
  const title = (): string => (zh() ? "文档访问与缓存命中" : "Docs Views & Cache Hits");
  const subtitle = (): string => (zh() ? data().zhSubtitle : data().subtitle);
  const rangeLabel = (): string => (zh() ? "时间窗口" : "Time range");

  const tableData = (): ToneChartCardTableData => {
    const d = data();
    return {
      headers: zh()
        ? ["时间", "浏览量", "缓存命中", "命中率"]
        : ["Bucket", "Views", "Cache hits", "Hit rate"],
      rows: d.requests.map((req, i) => {
        const hit = d.cached[i] ?? 0;
        const rate = req > 0 ? Math.round((hit / req) * 100) : 0;
        return [labels()[i] ?? String(i + 1), req, hit, `${rate}%`];
      }),
    };
  };

  const onExport = (): void => {
    const file = `handbook-${range()}.csv`;
    exportMsg.set(zh() ? `已导出 ${file}` : `Exported ${file}`);
  };

  const status = (): string => {
    const parts = [range(), data().metric, exportMsg() || "no export", locale()];
    if (empty()) parts.push("empty");
    if (loading()) parts.push("loading");
    return parts.join(" · ");
  };

  return (
    <View testID="demo-cc" style={{ gap: 14 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-cc-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
        <ToneButton
          testID="demo-cc-empty"
          size="xs"
          variant="secondary"
          label={empty() ? "Empty: on" : "Empty: off"}
          onPress={() => empty.set(!empty())}
        />
        <ToneButton
          testID="demo-cc-loading"
          size="xs"
          variant="secondary"
          label={loading() ? "Loading: on" : "Loading: off"}
          onPress={() => loading.set(!loading())}
        />
        <ToneButton
          testID="demo-cc-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={() => {
            range.set("7d");
            locale.set("en");
            empty.set(false);
            loading.set(false);
            exportMsg.set("");
          }}
        />
      </View>
      <ToneChartCard
        testID="demo-cc-card"
        title={title()}
        subtitle={subtitle()}
        metric={data().metric}
        delta={data().delta}
        deltaTone="success"
        loading={loading()}
        empty={empty()}
        emptyDescription={zh() ? "换个时间范围试试" : "Try another time range"}
        locale={locale()}
        tableData={tableData()}
        onExportCsv={onExport}
        controls={
          <ToneSegmentedControl
            testID="demo-cc-range"
            size="sm"
            locale={locale()}
            accessibilityLabel={rangeLabel()}
            value={range()}
            onChange={(next) => range.set(next)}
            options={RANGE_OPTIONS}
          />
        }
        footer={
          exportMsg() ? (
            <Text
              testID="demo-cc-export-msg"
              style={{
                fontSize: 13,
                color: successInk(),
                fontFamily: toneFontFamily("system", "mono"),
                textAlign: "right",
                alignSelf: "flex-end",
              }}
            >
              {exportMsg()}
            </Text>
          ) : undefined
        }
      >
        <ToneLineAreaChart
          testID="demo-cc-line"
          height={200}
          labels={labels()}
          locale={locale()}
          series={[
            { id: "views", label: viewsLabel(), data: data().requests, area: true },
            { id: "cached", label: cachedLabel(), data: data().cached, dashed: true },
          ]}
        />
      </ToneChartCard>
      <Text testID="demo-cc-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
