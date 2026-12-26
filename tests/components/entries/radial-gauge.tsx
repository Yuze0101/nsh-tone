import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneRadialGauge, type ToneRadialGaugeThreshold } from "nsh-tone";

const bg = () => String(token("tone-bg"));

const CPU_THRESHOLDS: ToneRadialGaugeThreshold[] = [
  { value: 0, colorVar: "var(--tone-success)" },
  { value: 65, colorVar: "var(--tone-warning)" },
  { value: 85, colorVar: "var(--tone-danger)" },
];

const UNSORTED: ToneRadialGaugeThreshold[] = [
  { value: 85, colorVar: "tone-danger" },
  { value: 0, colorVar: "tone-success" },
  { value: 65, colorVar: "tone-warning" },
];

const BELOW: ToneRadialGaugeThreshold[] = [
  { value: 10, colorVar: "tone-danger" },
  { value: 50, colorVar: "tone-warning" },
];

function RadialGaugeFixture() {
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
        <Text testID="rg-title" style={{ fontSize: 14, fontWeight: 600 }}>
          Radial gauge
        </Text>
        <ToneRadialGauge
          testID="rg-semi"
          value={76}
          label="Cluster CPU"
          sublabel="target 70"
          valueFormatter={(v) => `${Math.round(v)}%`}
          thresholds={CPU_THRESHOLDS}
          locale="en"
        />
        <ToneRadialGauge
          testID="rg-full"
          variant="full"
          value={34}
          size={140}
          thickness={12}
          label="P95"
          valueFormatter={(v) => `${v}ms`}
          locale="en"
        />
        <ToneRadialGauge testID="rg-range" value={55} min={40} max={60} label="Temp" locale="en" />
        <ToneRadialGauge testID="rg-clamp" value={250} label="Clamp high" locale="en" />
        <ToneRadialGauge
          testID="rg-nan"
          value={Number.NaN}
          min={10}
          max={200}
          label="NaN"
          locale="en"
        />
        <ToneRadialGauge
          testID="rg-nobounds"
          value={50}
          showBounds={false}
          label="No bounds"
          locale="en"
        />
      </View>

      <View style={{ width: 430, gap: 18 }}>
        <ToneRadialGauge
          testID="rg-colorvar"
          variant="full"
          value={70}
          size={120}
          thickness={10}
          colorVar="var(--tone-chart-5)"
          ariaLabel="Coverage"
          locale="en"
        />
        <ToneRadialGauge
          testID="rg-thresholds"
          value={90}
          thresholds={UNSORTED}
          label="Queue"
          locale="en"
        />
        <ToneRadialGauge
          testID="rg-edge"
          value={65}
          thresholds={UNSORTED}
          label="Edge"
          locale="en"
        />
        <ToneRadialGauge
          testID="rg-below"
          value={5}
          thresholds={BELOW}
          label="Below"
          locale="en"
        />
        <ToneRadialGauge
          testID="rg-full-bounds"
          variant="full"
          value={25}
          size={120}
          showBounds
          label="Full bounds"
          locale="en"
        />
        <ToneRadialGauge testID="rg-zh-semi" value={40} locale="zh" />
        <ToneRadialGauge testID="rg-zh-full" variant="full" value={40} size={120} locale="zh" />
        <ToneRadialGauge
          testID="rg-aria"
          value={80}
          label="Battery"
          ariaLabel="Battery level"
          locale="en"
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <RadialGaugeFixture />
  </Window>
));
