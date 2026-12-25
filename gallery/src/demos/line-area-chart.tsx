import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneLineAreaChart, type ToneChartCurve } from "nsh-tone";

const LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const REVENUE = [42, 48, 51, 58, 64, 61, 72, 78, 74, 82, 88, 94];
const COST = [30, 32, 35, 37, 40, 42, 44, 46, 48, 50, 52, 54];
const CURVES: ToneChartCurve[] = ["smooth", "linear", "step"];

const muted = () => String(token("tone-ink-muted"));

export function LineAreaChartDemo() {
  const curveIdx = signal(0);
  const stacked = signal(false);
  const empty = signal(false);
  const clicked = signal<string | null>(null);

  const curve = (): ToneChartCurve => CURVES[curveIdx() % CURVES.length]!;
  const labels = (): ReadonlyArray<string> => (empty() ? [] : LABELS);
  const series = () =>
    empty()
      ? []
      : [
          { id: "revenue", label: "Revenue", data: REVENUE, area: true },
          { id: "cost", label: "Cost", data: COST, dashed: true },
        ];
  const status = (): string => {
    if (empty()) return "empty · No data";
    const hit = clicked();
    if (hit) return hit;
    return `12 months · curve ${curve()} · ${stacked() ? "stacked" : "overlay"}`;
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-lac-curve"
          size="xs"
          variant="secondary"
          label={`Curve: ${curve()}`}
          onPress={() => {
            curveIdx.update((n) => (n + 1) % CURVES.length);
            clicked.set(null);
          }}
        />
        <ToneButton
          testID="demo-lac-stack"
          size="xs"
          variant="secondary"
          label={`Stacked: ${stacked() ? "On" : "Off"}`}
          onPress={() => {
            stacked.update((s) => !s);
            clicked.set(null);
          }}
        />
        <ToneButton
          testID="demo-lac-empty"
          size="xs"
          variant="ghost"
          label={empty() ? "Fill" : "Empty"}
          onPress={() => {
            empty.update((e) => !e);
            clicked.set(null);
          }}
        />
        <ToneButton
          testID="demo-lac-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={() => {
            curveIdx.set(0);
            stacked.set(false);
            empty.set(false);
            clicked.set(null);
          }}
        />
      </View>
      <ToneLineAreaChart
        testID="demo-lac-chart"
        ariaLabel="Monthly revenue and cost"
        labels={labels()}
        series={series()}
        curve={curve()}
        stacked={stacked()}
        height={240}
        locale="en"
        valueFormatter={(v) => `$${v}k`}
        referenceLines={[{ value: 80, label: "Target $80k" }]}
        thresholdBands={[{ from: 30, to: 45, label: "Baseline band" }]}
        emptyLabel="No months to plot"
        onPointClick={(p) =>
          clicked.set(
            `clicked ${p.label} · Revenue $${p.values.revenue ?? 0}k · Cost $${p.values.cost ?? 0}k`
          )
        }
      />
      <Text testID="demo-lac-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
