import { Scroll, signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneIcon,
  ToneProgressiveBlur,
  ToneSegmentedControl,
  toneFinishes,
  toneFontFamily,
  type ToneProgressiveBlurEdge,
  type ToneProgressiveBlurIntensity,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const cardBg = () => String(token("tone-bg-card"));
const surface = () => String(token("tone-bg-surface"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));
const accentInk = () => String(token("tone-accent-ink"));

type EdgeMode = "both" | "bottom" | "top";

const EDGES: ReadonlyArray<{ value: EdgeMode; label: string }> = [
  { value: "both", label: "Both" },
  { value: "bottom", label: "Bottom" },
  { value: "top", label: "Top" },
];

const INTENSITIES: ReadonlyArray<{ value: ToneProgressiveBlurIntensity; label: string }> = [
  { value: "subtle", label: "Subtle" },
  { value: "regular", label: "Regular" },
  { value: "strong", label: "Strong" },
];

const EDGES_ZH: ReadonlyArray<{ value: EdgeMode; label: string }> = [
  { value: "both", label: "上下" },
  { value: "bottom", label: "底部" },
  { value: "top", label: "顶部" },
];

const INTENSITIES_ZH: ReadonlyArray<{ value: ToneProgressiveBlurIntensity; label: string }> = [
  { value: "subtle", label: "轻" },
  { value: "regular", label: "标准" },
  { value: "strong", label: "强" },
];

const ROWS: ReadonlyArray<{ id: string; region: string; ms: string; accent: boolean }> = [
  { id: "edge-layer-1", region: "HKG", ms: "24 ms", accent: false },
  { id: "edge-layer-2", region: "NRT", ms: "28 ms", accent: true },
  { id: "edge-layer-3", region: "SIN", ms: "32 ms", accent: false },
  { id: "edge-layer-4", region: "FRA", ms: "36 ms", accent: false },
  { id: "edge-layer-5", region: "SJC", ms: "41 ms", accent: true },
  { id: "edge-layer-6", region: "IAD", ms: "44 ms", accent: false },
  { id: "edge-layer-7", region: "LHR", ms: "47 ms", accent: false },
];

export function ProgressiveBlurDemo() {
  const locale = signal<"en" | "zh">("en");
  const edge = signal<EdgeMode>("both");
  const intensity = signal<ToneProgressiveBlurIntensity>("regular");

  const zh = (): boolean => locale() === "zh";
  const statusLine = (): string => `${locale()} · edge:${edge()} · intensity:${intensity()} · rows:${ROWS.length}`;

  return (
    <View testID="demo-pb" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <ToneSegmentedControl
            testID="demo-pb-edges"
            size="sm"
            locale={locale()}
            accessibilityLabel={zh() ? "渐进模糊方向" : "Blur edge"}
            value={edge()}
            onChange={(next) => edge.set(next as EdgeMode)}
            options={zh() ? EDGES_ZH : EDGES}
          />
          <ToneButton
            testID="demo-pb-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <ToneSegmentedControl
            testID="demo-pb-intensities"
            size="sm"
            locale={locale()}
            accessibilityLabel={zh() ? "渐进模糊强度" : "Blur intensity"}
            value={intensity()}
            onChange={(next) => intensity.set(next as ToneProgressiveBlurIntensity)}
            options={zh() ? INTENSITIES_ZH : INTENSITIES}
          />
          <Text
            testID="demo-pb-readout"
            style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: muted() }}
          >
            {`${edge()} · ${intensity()} · ${edge() === "top" ? 52 : edge() === "bottom" ? 56 : 52 + 56}pt`}
          </Text>
        </View>
        <View
          testID="demo-pb-card"
          style={{
            position: "relative",
            width: "100%",
            height: 244,
            borderRadius: 16,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: cardBg(),
            overflow: "hidden",
            boxShadow: toneFinishes().elevation.shadowCard,
          }}
        >
          <Scroll testID="demo-pb-scroll" scrollbar={false} style={{ height: 244 }}>
            <View style={{ paddingHorizontal: 14, paddingVertical: 20, gap: 8 }}>
              {ROWS.map((r) => (
                <View
                  testID={`demo-pb-row-${r.id}`}
                  style={{
                    height: 40,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderRadius: 10,
                    backgroundColor: subtle(),
                    paddingHorizontal: 14,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <ToneIcon name="zap" size={14} tint={r.accent ? accentInk() : muted()} />
                    <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, fontWeight: 500, color: ink() }}>{r.id}</Text>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: muted() }}>{r.region}</Text>
                    <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: ink(), fontVariant: ["tabular-nums"] }}>{r.ms}</Text>
                  </View>
                </View>
              ))}
            </View>
          </Scroll>
          {edge() === "top" || edge() === "both" ? (
            <ToneProgressiveBlur testID="demo-pb-top" edge="top" height={52} intensity={intensity()} />
          ) : null}
          {edge() === "bottom" || edge() === "both" ? (
            <ToneProgressiveBlur testID="demo-pb-bottom" edge="bottom" height={56} intensity={intensity()} />
          ) : null}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-pb-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "上下滚动的行在边缘渐隐 · 切换方向与强度" : "Scrolling rows feather at the edges · switch edge and intensity"}
          </Text>
          <Text testID="demo-pb-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {statusLine()}
          </Text>
        </View>
        {/* Horizontal bands over a small panel */}
        <View
          testID="demo-pb-hpanel"
          style={{
            position: "relative",
            width: "100%",
            height: 56,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: surface(),
            overflow: "hidden",
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16,
          }}
        >
          <Text style={{ fontSize: 13, color: ink(), fontFamily: toneFontFamily("system") }}>
            Horizontal bands · left 40pt / right 36pt
          </Text>
          <ToneProgressiveBlur testID="demo-pb-left" edge="left" intensity="subtle" height={40} />
          <ToneProgressiveBlur testID="demo-pb-right" edge="right" intensity="strong" height={36} />
        </View>
      </View>
    </View>
  );
}
