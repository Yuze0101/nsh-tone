import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneMatrixHeatmap, type ToneMatrixHeatmapCell } from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

const BASIC: ToneMatrixHeatmapCell[] = [
  { x: 0, y: 0, value: 10 },
  { x: 1, y: 0, value: 40 },
  { x: 2, y: 0, value: 70, label: "peak" },
  { x: 3, y: 0, value: 100 },
  { x: 0, y: 1, value: 20 },
  { x: 1, y: 1, value: 50 },
  { x: 2, y: 1, value: 80 },
  { x: 3, y: 1, value: 60 },
  { x: 0, y: 2, value: 0 },
  { x: 1, y: 2, value: 30 },
  { x: 2, y: 2, value: 90 },
  { x: 3, y: 2, value: 35 },
];

const TINT: ToneMatrixHeatmapCell[] = [
  { x: 0, y: 0, value: 10 },
  { x: 1, y: 0, value: 40 },
  { x: 2, y: 0, value: 70 },
  { x: 3, y: 0, value: 100 },
];

const SPARSE: ToneMatrixHeatmapCell[] = [
  { x: 1, y: 0, value: 5, label: "only" },
  { x: 0, y: 1, value: Number.NaN },
];

const WIDE_CELLS: ToneMatrixHeatmapCell[] = [];
for (let y = 0; y < 2; y++) {
  for (let x = 0; x < 8; x++) {
    WIDE_CELLS.push({ x, y, value: (x + 1) * 10 + y });
  }
}

function MatrixHeatmapFixture() {
  const log = signal<string[]>([]);
  const push = (entry: string) => log.update((list) => [...list.slice(-20), entry]);
  const logCell = (prefix: string) => (cell: ToneMatrixHeatmapCell & { xLabel: string; yLabel: string }) =>
    push(`${prefix}:${cell.y}:${cell.x}:${cell.yLabel}:${cell.xLabel}:${cell.value}`);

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
        <Text testID="mm-title" style={{ fontSize: 14, fontWeight: 600 }}>
          Matrix heatmap
        </Text>
        <Text testID="mm-log" style={{ fontSize: 12, color: muted() }}>
          {log().join(" | ")}
        </Text>

        <View style={{ width: 430 }}>
          <ToneMatrixHeatmap
            testID="mm-basic"
            xLabels={["Mon", "Tue", "Wed", "Thu"]}
            yLabels={["Search", "Billing", "Auth"]}
            cells={BASIC}
            unitLabel="req"
            locale="en"
            onCellClick={logCell("basic")}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneMatrixHeatmap
            testID="mm-tint"
            xLabels={["P", "Q", "R", "S"]}
            yLabels={["Load"]}
            cells={TINT}
            colorVar="var(--tone-chart-6)"
            locale="en"
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneMatrixHeatmap
            testID="mm-sparse"
            xLabels={["A", "B"]}
            yLabels={["R1", "R2"]}
            cells={SPARSE}
            locale="en"
            onCellClick={logCell("sparse")}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneMatrixHeatmap
            testID="mm-fixed"
            xLabels={["A", "B"]}
            yLabels={["R"]}
            cells={[
              { x: 0, y: 0, value: 10 },
              { x: 1, y: 0, value: 100 },
            ]}
            minValue={0}
            maxValue={200}
            locale="en"
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneMatrixHeatmap
            testID="mm-novalues"
            xLabels={["A"]}
            yLabels={["R"]}
            cells={[{ x: 0, y: 0, value: 7 }]}
            showValues={false}
            locale="en"
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneMatrixHeatmap
            testID="mm-formatter"
            xLabels={["A"]}
            yLabels={["R"]}
            cells={[{ x: 0, y: 0, value: 42 }]}
            valueFormatter={(v) => `${v}%`}
            locale="en"
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneMatrixHeatmap
            testID="mm-zh"
            xLabels={["一", "二"]}
            yLabels={["行甲"]}
            cells={[
              { x: 0, y: 0, value: 0 },
              { x: 1, y: 0, value: 100 },
            ]}
            unitLabel="次"
            locale="zh"
          />
        </View>
      </View>

      <View style={{ width: 430, gap: 18 }}>
        <View style={{ width: 430 }}>
          <ToneMatrixHeatmap testID="mm-empty" xLabels={[]} yLabels={[]} cells={[]} locale="en" />
        </View>
        <View style={{ width: 430 }}>
          <ToneMatrixHeatmap
            testID="mm-empty-zh"
            xLabels={["A"]}
            yLabels={[]}
            cells={[]}
            locale="zh"
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneMatrixHeatmap
            testID="mm-empty-custom"
            xLabels={[]}
            yLabels={[]}
            cells={[]}
            ariaLabel="Custom grid"
            emptyLabel="Nothing yet"
            locale="en"
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneMatrixHeatmap
            testID="mm-wide"
            xLabels={["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"]}
            yLabels={["R1", "R2"]}
            cells={WIDE_CELLS}
            locale="en"
            onCellClick={logCell("wide")}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <MatrixHeatmapFixture />
  </Window>
));
