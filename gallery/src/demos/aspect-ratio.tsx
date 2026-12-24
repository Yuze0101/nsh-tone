import { signal, Text, token, View } from "nsh";
import { ToneAspectRatio, ToneButton, ToneButtonGroup, toneFinishes, type ToneAspectRatioRounded } from "nsh-tone";

const RATIOS = [
  { key: "16:9", value: 16 / 9, label: "16:9" },
  { key: "4:3", value: 4 / 3, label: "4:3" },
  { key: "21:9", value: 21 / 9, label: "21:9" },
  { key: "1:1", value: 1, label: "1:1" },
] as const;

const RADII: ToneAspectRatioRounded[] = ["none", "sm", "md", "lg", "xl"];

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const borderStrong = () => String(token("tone-border-strong"));
const surface = () => String(token("tone-bg-subtle"));
const card = () => String(token("tone-bg-card"));

/**
 * Gallery demo for `aspect-ratio` (ToneAspectRatio): an interactive
 * proportion viewfinder with ratio picker, radius cycle and live frame.
 */
export function AspectRatioDemo() {
  const ratioKey = signal<(typeof RATIOS)[number]["key"]>("16:9");
  const radius = signal<ToneAspectRatioRounded>("xl");
  const current = () => RATIOS.find((r) => r.key === ratioKey()) ?? RATIOS[0];
  const nextRadius = () => {
    const i = RADII.indexOf(radius());
    radius.set(RADII[(i + 1) % RADII.length]!);
  };
  const ratioLabel = () => ratioKey().replace(":", " : ");
  return (
    <View testID="demo-aspect" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <ToneButtonGroup testID="demo-ar-ratios" size="sm" accessibilityLabel="Aspect ratio">
          {RATIOS.map((r) => (
            <ToneButton
              testID={`demo-ar-ratio-${r.key.replace(":", "x")}`}
              label={r.label}
              variant="ghost"
              selected={ratioKey() === r.key}
              onPress={() => ratioKey.set(r.key)}
            />
          ))}
        </ToneButtonGroup>
        <ToneButton
          testID="demo-ar-radius"
          label={`Radius: ${radius()}`}
          variant="secondary"
          size="sm"
          onPress={nextRadius}
        />
      </View>
      <View style={{ alignItems: "center" }}>
        <ToneAspectRatio
          testID="demo-ar-frame"
          ratio={current().value}
          rounded={radius()}
          style={{
            width: 420,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: surface(),
          }}
        >
          <View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, justifyContent: "center" }}>
            <View style={{ height: 1, marginHorizontal: 16, backgroundColor: borderStrong() }} />
          </View>
          <View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center" }}>
            <View style={{ flex: 1, width: 1, marginVertical: 16, backgroundColor: borderStrong() }} />
          </View>
          <View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center" }}>
            <View
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: border(),
                backgroundColor: card(),
                boxShadow: toneFinishes().elevation.shadowXs,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: 600, color: ink(), fontVariant: ["tabular-nums"] }}>{ratioLabel()}</Text>
            </View>
          </View>
          <View style={{ position: "absolute", left: 10, top: 10, width: 10, height: 10, borderLeftWidth: 1, borderTopWidth: 1, borderColor: borderStrong() }} />
          <View style={{ position: "absolute", right: 10, top: 10, width: 10, height: 10, borderRightWidth: 1, borderTopWidth: 1, borderColor: borderStrong() }} />
          <View style={{ position: "absolute", left: 10, bottom: 10, width: 10, height: 10, borderLeftWidth: 1, borderBottomWidth: 1, borderColor: borderStrong() }} />
          <View style={{ position: "absolute", right: 10, bottom: 10, width: 10, height: 10, borderRightWidth: 1, borderBottomWidth: 1, borderColor: borderStrong() }} />
        </ToneAspectRatio>
      </View>
      <Text testID="demo-ar-status" style={{ fontSize: 12, color: inkMuted() }}>
        {`${ratioKey()} · radius ${radius()}`}
      </Text>
    </View>
  );
}
