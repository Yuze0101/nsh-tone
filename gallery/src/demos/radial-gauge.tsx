import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneRadialGauge, type ToneRadialGaugeThreshold } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const THRESHOLDS: ToneRadialGaugeThreshold[] = [
  { value: 0, colorVar: "tone-danger" },
  { value: 60, colorVar: "tone-warning" },
  { value: 85, colorVar: "tone-success" },
];

const fmtPct = (v: number): string => `${Math.round(v)}%`;
const fmtMs = (v: number): string => `${v}ms`;

export function RadialGaugeDemo() {
  const value = signal(86);

  const state = (): string => {
    const v = value();
    if (v >= 85) return "healthy";
    if (v >= 60) return "warning";
    return "critical";
  };
  const status = (): string => `${state()} · ${fmtPct(value())} · P95 34ms`;

  return (
    <View testID="demo-radial" style={{ gap: 14 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-radial-low"
          size="xs"
          variant="secondary"
          label="Low 42"
          onPress={() => value.set(42)}
        />
        <ToneButton
          testID="demo-radial-mid"
          size="xs"
          variant="secondary"
          label="Mid 72"
          onPress={() => value.set(72)}
        />
        <ToneButton
          testID="demo-radial-high"
          size="xs"
          variant="secondary"
          label="High 92"
          onPress={() => value.set(92)}
        />
        <ToneButton
          testID="demo-radial-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={() => value.set(86)}
        />
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <ToneRadialGauge
          testID="demo-radial-semi"
          value={value()}
          size={156}
          label="Cache Hit"
          sublabel="SLA >= 85%"
          valueFormatter={fmtPct}
          thresholds={THRESHOLDS}
          locale="en"
        />
        <ToneRadialGauge
          testID="demo-radial-full"
          variant="full"
          value={34}
          size={116}
          label="P95"
          valueFormatter={fmtMs}
          locale="en"
        />
      </View>
      <Text testID="demo-radial-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
