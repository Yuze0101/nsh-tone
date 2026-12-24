import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneDensityToggle,
  ToneThemeScope,
  useToneMetrics,
  type ToneDensity,
  type ToneDensityValue,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));
const mut = () => String(token("tone-bg-muted"));

function DensityPreview() {
  const metrics = useToneMetrics();
  const m = () => metrics();
  return (
    <View
      testID="demo-density-card"
      style={{
        width: 360,
        padding: m().cardP,
        gap: m().gapField,
        borderWidth: 1,
        borderColor: border(),
        borderRadius: m().radii.lg,
        backgroundColor: surface(),
      }}
    >
      <Text testID="demo-density-metrics" style={{ fontSize: 12, color: inkMuted() }}>
        {`card p ${m().cardP} · gap ${m().gapField} · row py ${m().rowPy} · control ${m().controlH}`}
      </Text>
      <View style={{ flexDirection: "row", gap: m().gapInline, alignItems: "center" }}>
        <ToneButton testID="demo-density-action" label="Apply" size="sm" variant="primary" />
        <Text style={{ fontSize: 13, color: ink() }}>Preview row</Text>
      </View>
      <View style={{ height: m().rowPy * 2, borderRadius: 6, backgroundColor: mut() }} />
    </View>
  );
}

/**
 * Gallery demo for `density-toggle` (ToneDensityToggle): controlled density
 * switcher bound to a local `ToneThemeScope`, showing metrics and layout
 * changes live, plus a legacy comfortable sample and a zh locale sample.
 */
export function DensityToggleDemo() {
  const density = signal<ToneDensity>("default");
  const changes = signal(0);
  const legacy = signal<ToneDensityValue>("comfortable");
  const legacyLog = signal<ToneDensityValue>("comfortable");
  const zh = signal<ToneDensity>("spacious");
  const status = () => `${density()} · ${changes()} updates · legacy ${legacyLog()} · zh ${zh()}`;
  return (
    <View testID="demo-density" style={{ gap: 10 }}>
      <ToneDensityToggle
        testID="demo-density-toggle"
        density={density()}
        onChange={(d) => {
          density.set(d);
          changes.update((n) => n + 1);
        }}
      />
      <ToneThemeScope density={density()}>
        <DensityPreview />
      </ToneThemeScope>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <ToneDensityToggle
          testID="demo-density-legacy"
          density={legacy()}
          onChange={(d) => {
            legacy.set(d);
            legacyLog.set(d);
          }}
        />
        <ToneDensityToggle
          testID="demo-density-zh"
          density={zh()}
          locale="zh"
          onChange={(d) => zh.set(d)}
        />
      </View>
      <Text testID="demo-density-status" style={{ fontSize: 12, color: inkMuted() }}>
        {status()}
      </Text>
    </View>
  );
}
