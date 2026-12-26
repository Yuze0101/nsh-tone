import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSpatialPin, ToneSpatialStage, ToneThemeScope } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const subtle = () => String(token("tone-bg-subtle"));
const surface = () => String(token("tone-bg-surface"));
const elevated = () => String(token("tone-bg-elevated"));
const border = () => String(token("tone-border"));
const bg = () => String(token("tone-bg"));

export function SpatialStageFixture() {
  const warm = signal(true);
  const log = signal("none");
  const locale = signal<"en" | "zh">("en");
  const zh = (): boolean => locale() === "zh";
  return (
    <View testID="ss-root" style={{ flex: 1, padding: 20, gap: 16, backgroundColor: bg(), alignItems: "flex-start" }}>
      <Text testID="ss-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Spatial stage fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Text testID="ss-toggle-tone" role="button" focusable onPress={() => warm.set(!warm())}>toggle</Text>
        <Text testID="ss-locale" role="button" focusable onPress={() => locale.set(zh() ? "en" : "zh")}>locale</Text>
      </View>
      <Text testID="ss-log" style={{ fontSize: 12, color: muted() }}>{`log:${log()}`}</Text>

      {/* Main: framed warm/cool stage with pins, 384×210 */}
      <ToneSpatialStage
        testID="ss-main"
        frameMarks
        ambient={warm() ? "warm" : "cool"}
        ambientIntensity={0.78}
        style={{ width: 384, height: 210, backgroundColor: subtle() }}
      >
        <View testID="ss-main-well" style={{ position: "absolute", left: 128, top: 62, width: 112, height: 112, borderRadius: 16, backgroundColor: elevated(), borderWidth: 1, borderColor: border() }} />
        <ToneSpatialPin testID="ss-pin-center" x="50%" y="14%" active label={zh() ? "主内容区 · 180 ms" : "Content well · 180 ms"} />
        <ToneSpatialPin
          testID="ss-pin-nav"
          x="18%"
          y="54%"
          active={warm()}
          onClick={() => log.set(`nav:${warm() ? "warm" : "cool"}`)}
        >
          {zh() ? "导航栏 · 锚定" : "Nav · pinned"}
        </ToneSpatialPin>
        <ToneSpatialPin testID="ss-pin-inspect" x="82%" y="82%" icon={null}>
          {zh() ? "检视器 · 按需" : "Inspector · on demand"}
        </ToneSpatialPin>
      </ToneSpatialStage>

      {/* Bare stage token check (no style override) */}
      <ToneSpatialStage testID="ss-token" style={{ width: 120, height: 40, padding: 4 }} />

      {/* Unframed, default ambient, numeric coords, custom icon */}
      <ToneSpatialStage testID="ss-plain" style={{ width: 240, height: 120, backgroundColor: surface() }}>
        <ToneSpatialPin testID="ss-pin-num" x={30} y={50} icon={<Text testID="ss-pin-custom-icon" style={{ fontSize: 12, color: ink() }}>★</Text>}>
          Numeric
        </ToneSpatialPin>
        <ToneSpatialPin testID="ss-pin-aria" x="80%" y="20%" ariaLabel="Named pin" label="Visible label" />
      </ToneSpatialStage>

      {/* showFrame only + custom ambient position/intensity props ignored */}
      <ToneSpatialStage testID="ss-frame" showFrame ambient="none" ambientIntensity="strong" ambientPosition="top left" style={{ width: 200, height: 80, backgroundColor: surface() }}>
        <ToneSpatialPin testID="ss-pin-plain" x="50%" y="50%">Plain pin</ToneSpatialPin>
      </ToneSpatialStage>

      {/* prism ambient accepted */}
      <ToneSpatialStage testID="ss-prism" frameMarks ambient="prism" style={{ width: 200, height: 80, backgroundColor: subtle() }}>
        <ToneSpatialPin testID="ss-pin-prism" x={25} y={25} active={false} label="Prism" />
      </ToneSpatialStage>

      {/* Instant-motion scope: no press scale, no glint layer */}
      <ToneThemeScope motion="instant">
        <ToneSpatialStage testID="ss-instant" frameMarks style={{ width: 200, height: 80, backgroundColor: subtle() }}>
          <ToneSpatialPin testID="ss-pin-instant" x="50%" y="50%" label="Instant pin" />
        </ToneSpatialStage>
      </ToneThemeScope>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SpatialStageFixture />
  </Window>
));
