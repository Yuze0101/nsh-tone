import { signal, Text, token, View } from "nsh";
import { ToneBarChart, ToneButton, type ToneBarOrientation } from "nsh-tone";

const LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const REVENUE = [42, 58, 51, 68, 74, 86];
const COST = [30, 36, 34, 42, 46, 52];
const MODES = ["grouped", "stacked", "normalized"] as const;
type DemoMode = (typeof MODES)[number];

const muted = () => String(token("tone-ink-muted"));

export function BarChartDemo() {
  const modeIdx = signal(0);
  const orient = signal<ToneBarOrientation>("vertical");
  const valuesOn = signal(false);
  const empty = signal(false);
  const clicked = signal<string | null>(null);

  const mode = (): DemoMode => MODES[modeIdx() % MODES.length]!;
  const normalized = (): boolean => mode() === "normalized";
  const stacked = (): boolean => mode() !== "grouped";
  const showValues = (): boolean => mode() !== "grouped" || valuesOn();
  const labels = (): ReadonlyArray<string> => (empty() ? [] : LABELS);
  const series = () =>
    empty()
      ? []
      : [
          { id: "revenue", label: "Revenue", data: REVENUE },
          { id: "cost", label: "Cost", data: COST },
        ];
  const status = (): string => {
    if (empty()) return "empty · No data";
    const hit = clicked();
    if (hit) return hit;
    return `${LABELS.length} months · ${mode()} · ${orient()}`;
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-bar-mode"
          size="xs"
          variant="secondary"
          label={`Mode: ${mode()}`}
          onPress={() => {
            modeIdx.update((n) => (n + 1) % MODES.length);
            clicked.set(null);
          }}
        />
        <ToneButton
          testID="demo-bar-orient"
          size="xs"
          variant="secondary"
          label={`Orientation: ${orient()}`}
          onPress={() => {
            orient.set(orient() === "vertical" ? "horizontal" : "vertical");
            clicked.set(null);
          }}
        />
        <ToneButton
          testID="demo-bar-values"
          size="xs"
          variant="ghost"
          label={`Values: ${valuesOn() ? "On" : "Off"}`}
          onPress={() => valuesOn.update((v) => !v)}
        />
        <ToneButton
          testID="demo-bar-empty"
          size="xs"
          variant="ghost"
          label={empty() ? "Fill" : "Empty"}
          onPress={() => {
            empty.update((e) => !e);
            clicked.set(null);
          }}
        />
        <ToneButton
          testID="demo-bar-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={() => {
            modeIdx.set(0);
            orient.set("vertical");
            valuesOn.set(false);
            empty.set(false);
            clicked.set(null);
          }}
        />
      </View>
      <ToneBarChart
        testID="demo-bar-chart"
        ariaLabel="Monthly revenue and cost bars"
        labels={labels()}
        series={series()}
        orientation={orient()}
        height={orient() === "horizontal" ? 280 : 240}
        stacked={stacked()}
        normalized={normalized()}
        showValues={showValues()}
        locale="en"
        valueFormatter={(v) => `$${v}k`}
        referenceLines={
          normalized()
            ? [{ value: 90, label: "Target 90%" }]
            : mode() === "stacked"
              ? [{ value: 150, label: "Target 150k" }]
              : [{ value: 90, label: "Target $90k" }]
        }
        thresholdBands={
          normalized()
            ? [{ from: 10, to: 25, label: "Baseline" }]
            : mode() === "stacked"
              ? [{ from: 20, to: 60, label: "Baseline band" }]
              : [{ from: 8, to: 22, label: "Baseline band" }]
        }
        emptyLabel="No months to compare"
        onPointClick={(p) =>
          clicked.set(
            `clicked ${p.label} · Revenue $${p.values.revenue ?? 0}k · Cost $${p.values.cost ?? 0}k`
          )
        }
      />
      <Text testID="demo-bar-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
