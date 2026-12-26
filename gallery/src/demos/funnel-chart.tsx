import { signal, Text, token, View } from "nsh";
import { formatToneNumber, ToneButton, ToneFunnelChart, type ToneFunnelStage } from "nsh-tone";

const STAGES: ToneFunnelStage[] = [
  { id: "visit", label: "Visited store", value: 12480, detail: "all sessions" },
  { id: "product", label: "Viewed product", value: 7290, compareValue: 6800 },
  { id: "cart", label: "Added to cart", value: 2840, compareValue: 3120 },
  { id: "checkout", label: "Started checkout", value: 1640, compareValue: 1500 },
  { id: "paid", label: "Purchased", value: 812, compareValue: 865 },
];

const muted = () => String(token("tone-ink-muted"));
const fmt = (v: number): string => `$${formatToneNumber(v, { locale: "en" })}`;

export function FunnelChartDemo() {
  const compare = signal(true);
  const steps = signal(true);
  const overall = signal(true);
  const zh = signal(false);
  const empty = signal(false);
  const last = signal<string | null>(null);

  const stages = (): ReadonlyArray<ToneFunnelStage> => {
    if (empty()) return [];
    if (!compare()) {
      return STAGES.map((s) => ({
        id: s.id,
        label: s.label,
        value: s.value,
        detail: s.detail,
        colorVar: s.colorVar,
      }));
    }
    return STAGES;
  };
  const status = (): string => {
    if (empty()) return zh() ? "空 · 暂无数据" : "empty · No data";
    if (last()) return last()!;
    return zh() ? "5 个阶段 · 整体转化 6.5%" : "5 stages · 6.5% overall";
  };
  const reset = (): void => {
    compare.set(true);
    steps.set(true);
    overall.set(true);
    zh.set(false);
    empty.set(false);
    last.set(null);
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-funnel-compare"
          size="xs"
          variant="secondary"
          label={`Compare: ${compare() ? "On" : "Off"}`}
          onPress={() => {
            compare.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-funnel-rates"
          size="xs"
          variant="secondary"
          label={`Steps: ${steps() ? "On" : "Off"}`}
          onPress={() => {
            steps.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-funnel-overall"
          size="xs"
          variant="secondary"
          label={`Overall: ${overall() ? "On" : "Off"}`}
          onPress={() => {
            overall.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-funnel-zh"
          size="xs"
          variant="secondary"
          label={`Locale: ${zh() ? "中文" : "en"}`}
          onPress={() => {
            zh.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-funnel-empty"
          size="xs"
          variant="ghost"
          label={empty() ? "Fill" : "Empty"}
          onPress={() => {
            empty.update((e) => !e);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-funnel-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={reset}
        />
      </View>
      <ToneFunnelChart
        testID="demo-funnel-chart"
        stages={stages()}
        valueFormatter={fmt}
        showStepRates={steps()}
        showOverallRates={overall()}
        locale={zh() ? "zh" : "en"}
        onStageClick={(stage, idx) => {
          last.set(`click ${String(idx + 1).padStart(2, "0")} ${stage.label}: ${fmt(stage.value)}`);
        }}
      />
      <Text testID="demo-funnel-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
