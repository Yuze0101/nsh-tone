import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneButtonGroup,
  ToneMark,
  ToneSealDot,
  type ToneMarkVariant,
  type ToneSealDotTone,
} from "nsh-tone";

const VARIANTS: ToneMarkVariant[] = ["surface", "mono"];
const SIZES = [28, 40, 56] as const;
const TONES: ToneSealDotTone[] = ["neutral", "accent", "info", "success", "warning", "destructive", "ai"];

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));

/**
 * Gallery demo for `mark` (ToneMark + ToneSealDot): live brand mark with
 * variant/size pickers, a lockup with wordmark, seal dot tones and sizes,
 * and pulse / ring / status-label toggles.
 */
export function MarkDemo() {
  const variant = signal<ToneMarkVariant>("surface");
  const size = signal(40);
  const pulse = signal(true);
  const ring = signal(false);
  const status = () => `${variant()} · ${size()}pt · pulse ${pulse() ? "on" : "off"} · ring ${ring() ? "on" : "off"}`;
  return (
    <View testID="demo-mark" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <ToneButtonGroup testID="demo-mark-variants" size="sm" accessibilityLabel="Mark variant">
          {VARIANTS.map((v) => (
            <ToneButton
              testID={`demo-mark-variant-${v}`}
              label={v === "surface" ? "Surface" : "Mono"}
              variant="ghost"
              size="sm"
              selected={variant() === v}
              onPress={() => variant.set(v)}
            />
          ))}
        </ToneButtonGroup>
        <ToneButtonGroup testID="demo-mark-sizes" size="sm" accessibilityLabel="Mark size">
          {SIZES.map((s) => (
            <ToneButton
              testID={`demo-mark-size-${s}`}
              label={`${s}pt`}
              variant="ghost"
              size="sm"
              selected={size() === s}
              onPress={() => size.set(s)}
            />
          ))}
        </ToneButtonGroup>
        <ToneButton
          testID="demo-mark-pulse-toggle"
          label={`Pulse: ${pulse() ? "on" : "off"}`}
          variant="secondary"
          size="sm"
          onPress={() => pulse.set(!pulse())}
        />
        <ToneButton
          testID="demo-mark-ring-toggle"
          label={`Ring: ${ring() ? "on" : "off"}`}
          variant="secondary"
          size="sm"
          onPress={() => ring.set(!ring())}
        />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
        <ToneMark testID="demo-mark-main" variant={variant()} size={size()} title={`Tone ${variant()} mark`} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <ToneMark variant="surface" size={28} />
          <Text style={{ fontSize: 17, fontWeight: 600, color: ink() }}>Tone</Text>
        </View>
        <ToneMark variant="surface" size={56} />
        <ToneMark variant="mono" size={56} />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            borderRadius: 9999,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: surface(),
            paddingHorizontal: 14,
            paddingVertical: 8,
          }}
        >
          {TONES.map((tone) => (
            <ToneSealDot testID={`demo-mark-tone-${tone}`} tone={tone} />
          ))}
          <Text style={{ fontSize: 12, color: inkMuted() }}>SealDot</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
          <ToneSealDot testID="demo-mark-sm" tone="success" size="sm" />
          <ToneSealDot testID="demo-mark-md" tone="success" size="md" />
          <ToneSealDot testID="demo-mark-lg" tone="success" size="lg" />
        </View>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <ToneSealDot testID="demo-mark-live" tone="success" size="md" pulse={pulse()} />
          <Text style={{ fontSize: 12, color: inkMuted() }}>live</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <ToneSealDot testID="demo-mark-ring-seal" tone="destructive" size="lg" ring={ring()} />
          <Text style={{ fontSize: 12, color: inkMuted() }}>ring</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <ToneSealDot testID="demo-mark-status-dot" tone="warning" label="System healthy" />
          <Text style={{ fontSize: 12, color: inkMuted() }}>status</Text>
        </View>
      </View>
      <Text testID="demo-mark-status" style={{ fontSize: 12, color: inkMuted() }}>
        {status()}
      </Text>
    </View>
  );
}
