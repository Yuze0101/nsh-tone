import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneDonutChart, type ToneDonutSegment } from "nsh-tone";

const SEGMENTS: ToneDonutSegment[] = [
  { id: "ui", label: "UI", value: 66 },
  { id: "ext", label: "Extensions", value: 15 },
  { id: "blocks", label: "Blocks", value: 5 },
];
const SIZES = [164, 120, 200] as const;
const THICKNESSES = [18, 12, 26] as const;

const muted = () => String(token("tone-ink-muted"));

export function DonutChartDemo() {
  const sizeIdx = signal(0);
  const thickIdx = signal(0);
  const legendOn = signal(true);
  const empty = signal(false);

  const size = (): number => SIZES[sizeIdx() % SIZES.length]!;
  const thickness = (): number => THICKNESSES[thickIdx() % THICKNESSES.length]!;
  const segments = (): ReadonlyArray<ToneDonutSegment> => (empty() ? [] : SEGMENTS);
  const status = (): string =>
    empty()
      ? "empty · No data"
      : `3 segments · ${size()}pt · thickness ${thickness()}pt`;

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-donut-size"
          size="xs"
          variant="secondary"
          label={`Size: ${size()}`}
          onPress={() => sizeIdx.update((n) => (n + 1) % SIZES.length)}
        />
        <ToneButton
          testID="demo-donut-thickness"
          size="xs"
          variant="secondary"
          label={`Thickness: ${thickness()}`}
          onPress={() => thickIdx.update((n) => (n + 1) % THICKNESSES.length)}
        />
        <ToneButton
          testID="demo-donut-legend"
          size="xs"
          variant="ghost"
          label={`Legend: ${legendOn() ? "On" : "Off"}`}
          onPress={() => legendOn.update((v) => !v)}
        />
        <ToneButton
          testID="demo-donut-empty"
          size="xs"
          variant="ghost"
          label={empty() ? "Fill" : "Empty"}
          onPress={() => empty.update((e) => !e)}
        />
        <ToneButton
          testID="demo-donut-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={() => {
            sizeIdx.set(0);
            thickIdx.set(0);
            legendOn.set(true);
            empty.set(false);
          }}
        />
      </View>
      <ToneDonutChart
        testID="demo-donut-chart"
        segments={segments()}
        size={size()}
        thickness={thickness()}
        showLegend={legendOn()}
        centerLabel="Total"
        locale="en"
        emptyLabel="No segments to show"
      />
      <Text testID="demo-donut-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
