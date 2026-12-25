import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneSparkline, type ToneSparklineVariant } from "nsh-tone";

const DATA = [24, 31, 28, 42, 38, 51, 46, 58, 54, 66, 61, 74];
const LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const VARIANTS = ["area", "line", "bars"] as const;
const SIZES = [
  { width: 140, height: 40 },
  { width: 84, height: 28 },
  { width: 240, height: 56 },
] as const;
const COLORS = ["tone-chart-1", "tone-chart-2", "tone-chart-3", "tone-chart-4"] as const;

const muted = () => String(token("tone-ink-muted"));

export function SparklineDemo() {
  const variantIdx = signal(0);
  const sizeIdx = signal(0);
  const colorIdx = signal(0);
  const refOn = signal(false);
  const empty = signal(false);

  const variant = (): ToneSparklineVariant => VARIANTS[variantIdx() % VARIANTS.length]!;
  const size = () => SIZES[sizeIdx() % SIZES.length]!;
  const colorVar = (): string => COLORS[colorIdx() % COLORS.length]!;
  const data = (): ReadonlyArray<number> => (empty() ? [] : DATA);
  const status = (): string => {
    if (empty()) return "empty · nothing rendered";
    const s = size();
    return `${DATA.length} points · ${variant()} · ${s.width}×${s.height}${refOn() ? " · ref 40" : ""}`;
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-spark-variant"
          size="xs"
          variant="secondary"
          label={`Variant: ${variant()}`}
          onPress={() => variantIdx.update((n) => (n + 1) % VARIANTS.length)}
        />
        <ToneButton
          testID="demo-spark-size"
          size="xs"
          variant="secondary"
          label={`Size: ${size().width}×${size().height}`}
          onPress={() => sizeIdx.update((n) => (n + 1) % SIZES.length)}
        />
        <ToneButton
          testID="demo-spark-color"
          size="xs"
          variant="ghost"
          label={`Color: ${colorVar().replace("tone-chart-", "chart-")}`}
          onPress={() => colorIdx.update((n) => (n + 1) % COLORS.length)}
        />
        <ToneButton
          testID="demo-spark-ref"
          size="xs"
          variant="ghost"
          label={`Reference: ${refOn() ? "On" : "Off"}`}
          onPress={() => refOn.update((v) => !v)}
        />
        <ToneButton
          testID="demo-spark-empty"
          size="xs"
          variant="ghost"
          label={empty() ? "Fill" : "Empty"}
          onPress={() => empty.update((e) => !e)}
        />
        <ToneButton
          testID="demo-spark-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={() => {
            variantIdx.set(0);
            sizeIdx.set(0);
            colorIdx.set(0);
            refOn.set(false);
            empty.set(false);
          }}
        />
      </View>
      <ToneSparkline
        testID="demo-spark-chart"
        data={data()}
        labels={LABELS}
        variant={variant()}
        width={size().width}
        height={size().height}
        colorVar={colorVar()}
        referenceValue={refOn() ? 40 : undefined}
        interactive
        valueFormatter={(v) => `$${v}k`}
        ariaLabel="Monthly recurring revenue trend"
      />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
        <ToneSparkline testID="demo-spark-mini-line" data={DATA} variant="line" width={84} height={28} />
        <ToneSparkline testID="demo-spark-mini-area" data={DATA} colorVar="tone-chart-2" width={84} height={28} />
        <ToneSparkline
          testID="demo-spark-mini-bars"
          data={DATA}
          variant="bars"
          colorVar="tone-chart-3"
          width={84}
          height={28}
        />
      </View>
      <Text testID="demo-spark-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
