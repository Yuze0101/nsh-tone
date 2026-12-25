import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneComboChart, type ToneBarSeries, type ToneChartSeries } from "nsh-tone";

const LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const BARS: ToneBarSeries[] = [
  { id: "revenue", label: "Revenue", data: [120, 180, 150, 210, 170, 230] },
  { id: "cost", label: "Cost", data: [80, 110, 95, 130, 105, 140] },
];
const LINES: ToneChartSeries[] = [
  { id: "margin", label: "Margin", data: [22, 28, 25, 34, 30, 36] },
];

const muted = () => String(token("tone-ink-muted"));

export function ComboChartDemo() {
  const stacked = signal(false);
  const gridOn = signal(true);
  const legendOn = signal(true);
  const captions = signal(true);
  const linear = signal(false);
  const empty = signal(false);
  const last = signal<string | null>(null);

  const labels = (): ReadonlyArray<string> => (empty() ? [] : LABELS);
  const barSeries = (): ReadonlyArray<ToneBarSeries> => (empty() ? [] : BARS);
  const lineSeries = (): ReadonlyArray<ToneChartSeries> => (empty() ? [] : LINES);
  const status = (): string => {
    if (empty()) return "empty · No data";
    if (last()) return last()!;
    const parts = ["6 categories", "3 series"];
    if (stacked()) parts.push("stacked");
    if (!gridOn()) parts.push("no grid");
    if (!legendOn()) parts.push("no legend");
    if (!captions()) parts.push("no captions");
    if (linear()) parts.push("linear");
    return parts.join(" · ");
  };
  const reset = (): void => {
    stacked.set(false);
    gridOn.set(true);
    legendOn.set(true);
    captions.set(true);
    linear.set(false);
    empty.set(false);
    last.set(null);
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-combo-stacked"
          size="xs"
          variant="secondary"
          label={`Stacked: ${stacked() ? "On" : "Off"}`}
          onPress={() => {
            stacked.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-combo-grid"
          size="xs"
          variant="secondary"
          label={`Grid: ${gridOn() ? "On" : "Off"}`}
          onPress={() => {
            gridOn.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-combo-legend"
          size="xs"
          variant="secondary"
          label={`Legend: ${legendOn() ? "On" : "Off"}`}
          onPress={() => {
            legendOn.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-combo-captions"
          size="xs"
          variant="secondary"
          label={`Captions: ${captions() ? "On" : "Off"}`}
          onPress={() => {
            captions.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-combo-curve"
          size="xs"
          variant="ghost"
          label={`Curve: ${linear() ? "Linear" : "Smooth"}`}
          onPress={() => {
            linear.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-combo-empty"
          size="xs"
          variant="ghost"
          label={empty() ? "Fill" : "Empty"}
          onPress={() => {
            empty.update((e) => !e);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-combo-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={reset}
        />
      </View>
      <ToneComboChart
        testID="demo-combo-chart"
        labels={labels()}
        barSeries={barSeries()}
        lineSeries={lineSeries()}
        height={260}
        leftAxisLabel={captions() ? "Revenue" : undefined}
        rightAxisLabel={captions() ? "Margin %" : undefined}
        leftValueFormatter={(v) => `$${v}k`}
        rightValueFormatter={(v) => `${v}%`}
        stackedBars={stacked()}
        curve={linear() ? "linear" : "smooth"}
        showGrid={gridOn()}
        showLegend={legendOn()}
        referenceLines={empty() ? [] : [{ value: 200, label: "Target" }]}
        locale="en"
        onPointClick={(p) => {
          const values = Object.entries(p.values)
            .map(([id, v]) => {
              if (id === "margin") return `Margin ${v}%`;
              if (id === "revenue") return `Revenue $${v}k`;
              if (id === "cost") return `Cost $${v}k`;
              return `${id} ${v}`;
            })
            .join(", ");
          last.set(`click ${p.label}: ${values}`);
        }}
      />
      <Text testID="demo-combo-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
