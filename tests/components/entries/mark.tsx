import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  markLook,
  ToneButton,
  ToneMark,
  ToneSealDot,
  type ToneMarkVariant,
  type ToneSealDotSize,
  type ToneSealDotTone,
} from "nsh-tone";

const TONES: ToneSealDotTone[] = ["neutral", "accent", "info", "success", "warning", "destructive", "danger", "ai"];
const SIZES: ToneSealDotSize[] = ["sm", "md", "lg"];

function LookProbe() {
  const l = markLook({ size: 32 });
  return <Text testID="mark-look">{`${l.surfaceInk}|${l.surfaceAccent}|${l.monoShell}|${l.monoInk}|${l.monoAccent}`}</Text>;
}

function MarkFixture() {
  const variant = signal<ToneMarkVariant>("surface");
  const size = signal(28);
  return (
    <View testID="mark-fixture" style={{ width: 900, padding: 20, gap: 16 }}>
      <Text style={{ fontSize: 16, fontWeight: 600 }}>Brand marks and seal dots</Text>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
        <ToneMark testID="mark-surface" />
        <ToneMark testID="mark-surface-40" size={40} />
        <ToneMark testID="mark-mono" variant="mono" />
        <ToneMark testID="mark-mono-48" variant="mono" size={48} />
        <ToneMark testID="mark-titled" title="Tone brand" />
        <ToneMark testID="mark-mono-titled" variant="mono" title="Tone mono" size={36} />
        <ToneMark testID="mark-styled" size={24} style={{ width: 52, height: 52 }} />
        <ToneMark testID="mark-live" variant={variant()} size={size()} />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton testID="mark-toggle-variant" label="Toggle variant" size="sm" variant="secondary" onPress={() => variant.set(variant() === "surface" ? "mono" : "surface")} />
        <ToneButton testID="mark-toggle-size" label="Toggle size" size="sm" variant="secondary" onPress={() => size.set(size() === 28 ? 44 : 28)} />
        <Text testID="mark-state">{`${variant()} ${size()}`}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        {TONES.map((tone) => (
          <ToneSealDot testID={`dot-tone-${tone}`} tone={tone} />
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        {SIZES.map((s) => (
          <ToneSealDot testID={`dot-${s}`} tone="success" size={s} />
        ))}
        <ToneSealDot testID="dot-custom" tone="accent" size={14} />
        <ToneSealDot testID="dot-pulse" tone="success" size="md" pulse />
        <ToneSealDot testID="dot-ring" tone="destructive" size="lg" ring />
        <ToneSealDot testID="dot-label" tone="warning" label="Degraded" />
        <ToneSealDot testID="dot-a11y" tone="info" accessibilityLabel="Syncing" />
      </View>
      <LookProbe />
    </View>
  );
}

mount(() => <Window id="main"><MarkFixture /></Window>);
