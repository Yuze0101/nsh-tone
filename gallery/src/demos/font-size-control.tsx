import { signal, Text, token, View } from "nsh";
import {
  ToneFontSizeControl,
  ToneThemeScope,
  useToneMetrics,
  type ToneFontSize,
  type ToneFontSizeStep,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));

function TypePreview() {
  const metrics = useToneMetrics();
  const m = () => metrics();
  return (
    <View
      testID="demo-fs-preview"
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
      <Text testID="demo-fs-metrics" style={{ fontSize: 12, color: inkMuted() }}>
        {`ui ${m().uiFontSize} · base ${m().text.base} · sm ${m().text.sm} · caption ${m().text.caption}`}
      </Text>
      <Text testID="demo-fs-sample" style={{ fontSize: m().text.base, color: ink() }}>
        Typography scale preview
      </Text>
      <Text style={{ fontSize: m().text.sm, color: inkMuted() }}>清风明月 · 正文字号预览</Text>
    </View>
  );
}

/**
 * Gallery demo for `font-size-control` (ToneFontSizeControl): a segmented
 * control and stepper bound to one size signal and a local `ToneThemeScope
 * fontSize`, with live metrics/type preview plus a zh stepper and a disabled
 * segmented sample.
 */
export function FontSizeControlDemo() {
  const size = signal<ToneFontSizeStep>(15);
  const updates = signal(0);
  const zhSize = signal<number>(14);
  const pick = (next: ToneFontSizeStep) => {
    size.set(next);
    updates.update((n) => n + 1);
  };
  const status = () => `${size()}px · ${updates()} updates · zh ${zhSize()}px`;
  return (
    <View testID="demo-fs" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        <ToneFontSizeControl testID="demo-fs-seg" size={size()} onChange={pick} />
        <ToneFontSizeControl testID="demo-fs-stepper" variant="stepper" size={size()} onChange={pick} />
      </View>
      <ToneThemeScope fontSize={String(size()) as ToneFontSize}>
        <TypePreview />
      </ToneThemeScope>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        <ToneFontSizeControl
          testID="demo-fs-zh"
          variant="stepper"
          size={zhSize()}
          locale="zh"
          onChange={zhSize.set}
        />
        <ToneFontSizeControl testID="demo-fs-disabled" size={15} disabled onChange={() => {}} />
      </View>
      <Text testID="demo-fs-status" style={{ fontSize: 12, color: inkMuted() }}>
        {status()}
      </Text>
    </View>
  );
}
