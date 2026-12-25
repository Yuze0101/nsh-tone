import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCollapse, TonePresence, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

const surface = () => ({
  paddingHorizontal: 14,
  paddingVertical: 10,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: border(),
  backgroundColor: card(),
});

function PresenceShot() {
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
          TonePresence &amp; ToneCollapse
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI enter/exit presence · spring fade-scale and pop · zero-reflow collapse
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 350, ...surface() }}>
          <TonePresence testID="shot-pr-fade" show variant="fade-scale">
            <View style={{ gap: 2 }}>
              <Text style={{ fontSize: 13, color: ink() }}>TonePresence fade-scale</Text>
              <Text style={{ fontSize: 12, color: secondary() }}>
                Spring enter from 0.96 · exits over 110ms
              </Text>
            </View>
          </TonePresence>
        </View>
        <View style={{ width: 350, ...surface() }}>
          <TonePresence testID="shot-pr-pop" show variant="pop">
            <View style={{ gap: 2 }}>
              <Text style={{ fontSize: 13, color: ink() }}>TonePresence pop</Text>
              <Text style={{ fontSize: 12, color: secondary() }}>
                Tactile spring from 0.9 · reduced fades 120ms
              </Text>
            </View>
          </TonePresence>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 350, gap: 6 }}>
          <Text style={{ fontSize: 12, color: muted() }}>ToneCollapse open</Text>
          <ToneCollapse testID="shot-pr-collapse-open" open>
            <View style={surface()}>
              <Text style={{ fontSize: 13, color: ink() }}>Expanded zero-reflow body</Text>
              <Text style={{ fontSize: 12, color: secondary() }}>
                Natural height · layout-animated 180ms enter
              </Text>
            </View>
          </ToneCollapse>
        </View>
        <View style={{ width: 350, gap: 6 }}>
          <Text style={{ fontSize: 12, color: muted() }}>ToneCollapse closed (height 0, clipped)</Text>
          <View style={surface()}>
            <ToneCollapse testID="shot-pr-collapse-closed" open={false}>
              <View style={{ height: 36 }}>
                <Text style={{ fontSize: 13, color: ink() }}>Mounted but clipped at zero height</Text>
              </View>
            </ToneCollapse>
            <Text style={{ fontSize: 12, color: secondary() }}>
              Closed content stays mounted · inert · hidden from screen readers
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <PresenceShot />
  </Window>
));
