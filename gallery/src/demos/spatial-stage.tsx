import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneIcon, ToneSpatialPin, ToneSpatialStage, toneFontFamily } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const subtle = () => String(token("tone-bg-subtle"));
const elevated = () => String(token("tone-bg-elevated"));
const border = () => String(token("tone-border"));

export function SpatialStageDemo() {
  const locale = signal<"en" | "zh">("en");
  const warm = signal(true);
  const selected = signal("nav");
  const log = signal("none");
  const zh = (): boolean => locale() === "zh";
  const ambient = (): "warm" | "cool" => (warm() ? "warm" : "cool");
  const statusLine = (): string => `${locale()} · ambient:${ambient()} · pin:${selected()} · log:${log()}`;

  const pick = (id: string) => {
    selected.set(id);
    log.set(`${id}:${ambient()}`);
    if (id === "nav") warm.set(!warm());
  };

  return (
    <View testID="demo-sst" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <ToneButton
            testID="demo-sst-tone"
            size="sm"
            variant="secondary"
            label={zh() ? "切换光晕色调" : "Toggle Ambient Tone"}
            onPress={() => {
              warm.set(!warm());
              log.set(`tone:${warm() ? "warm" : "cool"}`);
            }}
          />
          <ToneButton
            testID="demo-sst-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
          <ToneButton
            testID="demo-sst-reset"
            size="xs"
            variant="ghost"
            label={zh() ? "重置" : "Reset"}
            onPress={() => {
              warm.set(true);
              selected.set("nav");
              log.set("none");
            }}
          />
        </View>

        <ToneSpatialStage
          testID="demo-sst-stage"
          frameMarks
          ambient={ambient()}
          ambientIntensity={0.78}
          style={{ width: "100%", height: 230, backgroundColor: subtle() }}
        >
          <View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
            <View
              testID="demo-sst-well"
              style={{
                width: 122,
                height: 122,
                borderRadius: 18,
                borderWidth: 1,
                borderColor: border(),
                backgroundColor: elevated(),
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
              }}
            >
              <ToneIcon name="layers" size={18} tint={secondary()} />
              <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 12, color: muted() }}>180 ms</Text>
            </View>
          </View>
          <ToneSpatialPin
            testID="demo-sst-pin-center"
            x="50%"
            y="15%"
            active
            label={zh() ? "主内容区 · 180 ms" : "Content well · 180 ms"}
          />
          <ToneSpatialPin
            testID="demo-sst-pin-nav"
            x="18%"
            y="56%"
            active={warm()}
            ariaLabel={zh() ? "导航栏 · 锚定" : "Nav · pinned"}
            onClick={() => pick("nav")}
          >
            {zh() ? "导航栏 · 锚定" : "Nav · pinned"}
          </ToneSpatialPin>
          <ToneSpatialPin
            testID="demo-sst-pin-inspect"
            x="72%"
            y="80%"
            active={selected() === "inspect"}
            icon={null}
            onClick={() => pick("inspect")}
          >
            {zh() ? "检视器 · 按需" : "Inspector · on demand"}
          </ToneSpatialPin>
        </ToneSpatialStage>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-sst-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "纯中性空间舞台 · 四角裁切标记 · 锚点胶囊（点击切换激活与色调）" : "Pure-neutral spatial stage · corner registration marks · glass pins"}
          </Text>
          <Text testID="demo-sst-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {statusLine()}
          </Text>
        </View>
      </View>
    </View>
  );
}
