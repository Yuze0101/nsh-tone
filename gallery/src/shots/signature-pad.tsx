import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSignaturePad, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const primary = () => String(token("tone-primary"));

const panel = (extra: Record<string, unknown> = {}) => ({
  paddingHorizontal: 14,
  paddingVertical: 12,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: border(),
  backgroundColor: card(),
  gap: 8,
  ...extra,
});

function SignaturePadShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: ink(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneSignaturePad
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI Canvas signature pad · pressure ink · dashed baseline · undo / clear · PNG export
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={panel({ width: 400 })}>
          <Text style={{ fontSize: 12, color: muted() }}>Signed · 2 strokes</Text>
          <ToneSignaturePad testID="shot-sp-main" locale="en" accessibilityLabel="Signature" />
          <Text style={{ fontSize: 12, color: secondary() }}>
            Round-capped quadratic ink · baseline 32pt · 1.2pt sample spacing
          </Text>
        </View>
        <View style={panel({ width: 300 })}>
          <Text style={{ fontSize: 12, color: muted() }}>Invalid · error + required</Text>
          <ToneSignaturePad
            testID="shot-sp-invalid"
            height={112}
            error="Signature is required"
            required
            locale="en"
            accessibilityLabel="Invalid signature"
          />
          <Text style={{ fontSize: 12, color: secondary() }}>
            Danger edge · inline alert through ToneCollapse
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={panel({ flex: 1 })}>
          <Text style={{ fontSize: 12, color: muted() }}>zh-CN · locale</Text>
          <ToneSignaturePad
            testID="shot-sp-zh"
            height={104}
            locale="zh-CN"
            accessibilityLabel="中文签名"
          />
        </View>
        <View style={panel({ flex: 1 })}>
          <Text style={{ fontSize: 12, color: muted() }}>Disabled · 0.45</Text>
          <ToneSignaturePad
            testID="shot-sp-disabled"
            height={104}
            disabled
            locale="en"
            accessibilityLabel="Disabled signature"
          />
        </View>
        <View style={panel({ flex: 1 })}>
          <Text style={{ fontSize: 12, color: muted() }}>No baseline · custom ink</Text>
          <ToneSignaturePad
            testID="shot-sp-custom"
            height={104}
            showBaseline={false}
            exportInkColor={primary()}
            locale="en"
            accessibilityLabel="Custom ink signature"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SignaturePadShot />
  </Window>
));
