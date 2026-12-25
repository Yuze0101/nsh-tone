import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneMatrixHeatmap, type ToneMatrixHeatmapCell } from "nsh-tone";

const X_LABELS = ["00", "04", "08", "12", "16", "20"];
const Y_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const MATRIX: number[][] = [
  [12, 8, 42, 68, 55, 30],
  [10, 9, 48, 86, 70, 36],
  [14, 11, 50, 78, 64, 38],
  [16, 13, 52, 82, 72, 41],
  [18, 15, 60, 90, 76, 44],
];

const CELLS: ToneMatrixHeatmapCell[] = [];
for (let y = 0; y < Y_LABELS.length; y++) {
  for (let x = 0; x < X_LABELS.length; x++) {
    const cell: ToneMatrixHeatmapCell = { x, y, value: MATRIX[y]![x]! };
    if (x === 3 && y === 1) cell.label = "peak";
    CELLS.push(cell);
  }
}

const muted = () => String(token("tone-ink-muted"));

export function MatrixHeatmapDemo() {
  const showValues = signal(true);
  const tint = signal(false);
  const zh = signal(false);
  const empty = signal(false);
  const last = signal<string | null>(null);

  const unit = (): string => (zh() ? "次" : "req");
  const status = (): string => {
    if (empty()) return zh() ? "空 · 暂无数据" : "empty · No data";
    if (last()) return last()!;
    const head = zh() ? "6 × 5 格" : "6 × 5 cells";
    const range = zh() ? `区间 8 – 90 ${unit()}` : `range 8 – 90 ${unit()}`;
    const suffix = tint() ? (zh() ? " · 琥珀染色" : " · amber tint") : "";
    return `${head} · ${range}${suffix}`;
  };
  const reset = (): void => {
    showValues.set(true);
    tint.set(false);
    zh.set(false);
    empty.set(false);
    last.set(null);
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-matrix-values"
          size="xs"
          variant="secondary"
          label={`Values: ${showValues() ? "On" : "Off"}`}
          onPress={() => {
            showValues.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-matrix-tint"
          size="xs"
          variant="secondary"
          label={`Tint: ${tint() ? "Amber" : "Seq"}`}
          onPress={() => {
            tint.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-matrix-zh"
          size="xs"
          variant="secondary"
          label={`Locale: ${zh() ? "中文" : "en"}`}
          onPress={() => {
            zh.update((v) => !v);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-matrix-empty"
          size="xs"
          variant="ghost"
          label={empty() ? "Fill" : "Empty"}
          onPress={() => {
            empty.update((e) => !e);
            last.set(null);
          }}
        />
        <ToneButton
          testID="demo-matrix-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={reset}
        />
      </View>
      <ToneMatrixHeatmap
        testID="demo-matrix-chart"
        xLabels={empty() ? [] : X_LABELS}
        yLabels={empty() ? [] : Y_LABELS}
        cells={empty() ? [] : CELLS}
        colorVar={tint() ? "tone-chart-6" : undefined}
        showValues={showValues()}
        unitLabel={empty() ? undefined : unit()}
        locale={zh() ? "zh" : "en"}
        onCellClick={(cell) => {
          last.set(
            `${cell.yLabel} × ${cell.xLabel}: ${cell.value} ${unit()}${cell.label ? ` · ${cell.label}` : ""}`
          );
        }}
      />
      <Text testID="demo-matrix-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
