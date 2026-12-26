import { mount, Scroll, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneScrollHeader } from "nsh-tone";

const surface = () => String(token("tone-bg-surface"));
const subtle = () => String(token("tone-bg-subtle"));
const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const bg = () => String(token("tone-bg"));

const ROWS = [
  { id: "Homepage Redesign", tag: "v2.4" },
  { id: "Dark Mode Polish", tag: "Ready" },
  { id: "Mobile Navigation", tag: "Review" },
  { id: "Copy & Localization", tag: "Auto" },
  { id: "Motion Tokens", tag: "Draft" },
  { id: "Icon Subset", tag: "Ready" },
];

function Body() {
  return (
    <View style={{ padding: 16, gap: 8 }}>
      <View style={{ height: 100, backgroundColor: subtle(), borderRadius: 12 }} />
      {ROWS.map((r) => (
        <View
          testID={`sh-row-${r.tag}`}
          style={{ height: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 16, backgroundColor: surface(), borderWidth: 1, borderColor: border(), paddingHorizontal: 14 }}
        >
          <Text style={{ fontSize: 14, fontWeight: 500, color: ink() }}>{r.id}</Text>
          <Text style={{ fontSize: 12, color: muted() }}>{r.tag}</Text>
        </View>
      ))}
      <View style={{ height: 60 }} />
    </View>
  );
}

export function ScrollHeaderFixture() {
  const y1 = signal(0);
  const y2 = signal(0);
  const y3 = signal(0);
  const y4 = signal(0);
  const y5 = signal(0);
  return (
    <View testID="sh-root" style={{ padding: 16, gap: 16, backgroundColor: bg(), alignItems: "flex-start" }}>
      {/* Standard sticky blur header with local scroll target */}
      <View testID="sh-card1" style={{ width: 360, height: 240, borderRadius: 22, borderWidth: 1, borderColor: border(), overflow: "hidden", backgroundColor: bg() }}>
        <Scroll
          testID="sh-scroll1"
          scrollbar={false}
          bounces={false}
          onScroll={(e) => y1.set(e.offset.y)}
          style={{ height: 240 }}
        >
          <ToneScrollHeader testID="sh-header1" scrollY={y1()} threshold={12}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, width: 358 }}>
              <Text testID="sh-title1" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Tone Studio</Text>
              <Text testID="sh-state1" style={{ fontSize: 12, color: muted() }}>{`y=${y1()}`}</Text>
            </View>
          </ToneScrollHeader>
          <Body />
        </Scroll>
      </View>

      {/* Progressive blur header */}
      <View testID="sh-card2" style={{ width: 360, height: 200, borderRadius: 22, borderWidth: 1, borderColor: border(), overflow: "hidden", backgroundColor: bg() }}>
        <Scroll testID="sh-scroll2" scrollbar={false} bounces={false} onScroll={(e) => y2.set(e.offset.y)} style={{ height: 200 }}>
          <ToneScrollHeader testID="sh-header2" scrollY={y2()} threshold={12} progressiveBlur>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, width: 358 }}>
              <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Progressive</Text>
              <Text style={{ fontSize: 12, color: muted() }}>{`y=${y2()}`}</Text>
            </View>
          </ToneScrollHeader>
          <Body />
        </Scroll>
      </View>

      {/* Non-sticky, no blur, bordered at rest, small threshold */}
      <View testID="sh-card3" style={{ width: 360, height: 180, borderRadius: 22, borderWidth: 1, borderColor: border(), overflow: "hidden", backgroundColor: bg() }}>
        <Scroll testID="sh-scroll3" scrollbar={false} bounces={false} onScroll={(e) => y3.set(e.offset.y)} style={{ height: 180 }}>
          <ToneScrollHeader testID="sh-header3" scrollY={y3()} sticky={false} blur={false} borderedAtRest threshold={0}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, width: 358 }}>
              <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Plain</Text>
            </View>
          </ToneScrollHeader>
          <Body />
        </Scroll>
      </View>

      {/* Default threshold (8) and default props header */}
      <View testID="sh-card4" style={{ width: 360, height: 160, borderRadius: 22, borderWidth: 1, borderColor: border(), overflow: "hidden", backgroundColor: bg() }}>
        <Scroll testID="sh-scroll4" scrollbar={false} bounces={false} onScroll={(e) => y4.set(e.offset.y)} style={{ height: 160 }}>
          <ToneScrollHeader testID="sh-header4" scrollY={y4()}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, width: 358 }}>
              <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Default</Text>
              <Text style={{ fontSize: 12, color: muted() }}>{`y=${y4()}`}</Text>
            </View>
          </ToneScrollHeader>
          <Body />
        </Scroll>
      </View>

      {/* At rest bordered, and custom style + class test */}
      <View testID="sh-card5" style={{ width: 360, height: 140, borderRadius: 22, borderWidth: 1, borderColor: border(), overflow: "hidden", backgroundColor: bg() }}>
        <Scroll testID="sh-scroll5" scrollbar={false} bounces={false} onScroll={(e) => y5.set(e.offset.y)} style={{ height: 140 }}>
          <ToneScrollHeader testID="sh-header5" scrollY={y5()} borderedAtRest style={{ paddingHorizontal: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Bordered at rest</Text>
          </ToneScrollHeader>
          <Body />
        </Scroll>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ScrollHeaderFixture />
  </Window>
));
