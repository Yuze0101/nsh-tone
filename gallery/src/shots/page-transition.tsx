import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { TonePageTransition, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const bg = () => String(token("tone-bg"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

function Fact(props: { label: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: card(),
        gap: 3,
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>{props.label}</Text>
      <Text style={{ fontSize: 12, color: muted() }}>{props.value}</Text>
    </View>
  );
}

function Crumb(props: { label: string; active?: boolean }) {
  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: props.active ? border() : "transparent",
        backgroundColor: props.active ? card() : "transparent",
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: props.active ? 500 : 400, color: props.active ? ink() : muted() }}>
        {props.label}
      </Text>
    </View>
  );
}

function PageTransitionShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: bg() }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
          TonePageTransition
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI spatial page transitions · 14pt forward / back travel · sibling cross-fade · presence wait mode
        </Text>
      </View>
      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          padding: 16,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
          <Crumb label="/" />
          <Crumb label="/components" />
          <Crumb label="/components/button" active />
          <Crumb label="/system" />
          <Text style={{ fontSize: 12, color: muted(), marginLeft: "auto" }}>forward · depth 2</Text>
        </View>
        <TonePageTransition testID="shot-pt-panel" transitionKey="/components/button" kind="forward" mode="enter">
          <View
            testID="shot-pt-page"
            style={{
              width: "100%",
              padding: 14,
              gap: 8,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: border(),
              backgroundColor: subtle(),
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Components / Button</Text>
            <Text style={{ fontSize: 12, color: muted() }}>
              resolveToneNavDirection compares pathname depth inside a section: deeper is forward, shallower is back, another
              top section or equal depth is sibling (locale prefixes and query/hash ignored).
            </Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <View style={{ flex: 1, padding: 10, borderRadius: 8, backgroundColor: card(), gap: 2 }}>
                <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Forward</Text>
                <Text style={{ fontSize: 12, color: muted() }}>enter +14 → 0 · exit → −6 · 180 / 120ms</Text>
              </View>
              <View style={{ flex: 1, padding: 10, borderRadius: 8, backgroundColor: card(), gap: 2 }}>
                <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Back</Text>
                <Text style={{ fontSize: 12, color: muted() }}>enter −14 → 0 · exit → +10 · RTL mirrors</Text>
              </View>
              <View style={{ flex: 1, padding: 10, borderRadius: 8, backgroundColor: card(), gap: 2 }}>
                <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Sibling · Fade</Text>
                <Text style={{ fontSize: 12, color: muted() }}>0pt travel · 180ms enter / 120ms exit fade</Text>
              </View>
            </View>
          </View>
        </TonePageTransition>
        <Text style={{ fontSize: 12, color: muted() }}>
          enter mode swaps at once · presence exits first then enters · first render settled · viewTransitionName → sharedElement
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Fact label="Enter · exit" value="180ms out curve in · 120ms exit curve out · reduced 120ms opacity fade" />
        <Fact label="Cuts" value="none & instant: plain container, 0ms · no travel" />
        <Fact label="Navigation" value="pathname depth → forward / back / sibling · locale prefixes stripped" />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <PageTransitionShot />
  </Window>
));
