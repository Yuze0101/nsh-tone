import { signal, Text, View, token, type TextStyle, type ViewStyle } from "nsh";
import {
  ToneBadge,
  ToneButton,
  ToneMobileNavStack,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  toneFinishes,
  type ToneMobileNavEntry,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));
const borderSubtle = () => String(token("tone-border-subtle"));
const hoverBg = () => String(token("tone-bg-hover"));
const activeBg = () => String(token("tone-bg-active"));
const surfaceBg = () => String(token("tone-bg-surface"));
const ground = () => String(token("tone-bg"));

const headerStyle = (): ViewStyle => ({
  height: 52,
  flexDirection: "row",
  alignItems: "center",
  gap: 4,
  paddingHorizontal: 8,
  borderBottomWidth: 1,
  borderBottomColor: borderSubtle(),
  backgroundColor: ground(),
});
const backStyle = (): ViewStyle => ({
  width: 44,
  height: 44,
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 9999,
});
const backGlyphStyle = (): TextStyle => ({
  fontSize: 30,
  lineHeight: 32,
  color: ink(),
});
const titleStyle = (centered: boolean): TextStyle => ({
  fontSize: 17,
  fontWeight: 600,
  color: ink(),
  flexGrow: 1,
  textAlign: centered ? "center" : "left",
  numberOfLines: 1,
  marginRight: centered ? 40 : 0,
});
const pageStyle = (): ViewStyle => ({ flex: 1, width: "100%", padding: 12, gap: 10 });
const monoStyle = (): TextStyle => ({
  fontSize: 13,
  color: inkMuted(),
  fontVariant: ["tabular-nums"],
});

function MobileBar(props: { title: string; onBack?: () => void; backTestID?: string }) {
  return (
    <View style={headerStyle()}>
      {props.onBack ? (
        <View
          testID={props.backTestID}
          role="button"
          focusable
          accessibilityLabel="Back"
          onPress={props.onBack}
          style={backStyle()}
          hoverStyle={{ backgroundColor: hoverBg() }}
          activeStyle={{ backgroundColor: activeBg() }}
        >
          <Text style={backGlyphStyle()}>‹</Text>
        </View>
      ) : null}
      <Text style={titleStyle(Boolean(props.onBack))}>{props.title}</Text>
    </View>
  );
}

function RouteRow(props: { testID: string; title: string; value: string; onPress: () => void }) {
  return (
    <View
      testID={props.testID}
      role="button"
      focusable
      accessibilityLabel={props.title}
      onPress={props.onPress}
      style={{
        height: 48,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 12,
      }}
      hoverStyle={{ backgroundColor: hoverBg() }}
      activeStyle={{ backgroundColor: activeBg() }}
    >
      <Text style={{ fontSize: 15, color: ink() }}>{props.title}</Text>
      <Text style={monoStyle()}>{props.value}</Text>
    </View>
  );
}

/**
 * Gallery demo for `mobile-nav-stack` (ToneMobileNavStack): a bounded phone
 * preview with Explore → Route Detail → Confirm pages pushed by in-page
 * buttons, back buttons popping programmatically, and the status line
 * tracking the top page and native pop count.
 */
export function MobileNavStackDemo() {
  const depth = signal(1);
  const pops = signal(0);
  const pages = ["Explore", "Route Detail", "Confirm"] as const;
  const status = () => `${pages[depth() - 1] ?? "Explore"} · pops ${pops()}`;
  const pop = () => {
    depth.set(Math.max(1, depth() - 1));
    pops.set(pops() + 1);
  };

  const stack = (): ToneMobileNavEntry[] => {
    const entries: ToneMobileNavEntry[] = [
      {
        key: "root",
        title: "Explore",
        render: () => (
          <View style={{ flex: 1, backgroundColor: ground() }}>
            <MobileBar title="Explore" />
            <View style={{ padding: 12, gap: 8 }}>
              <Text style={{ fontSize: 13, fontWeight: 500, color: inkMuted(), paddingHorizontal: 4 }}>
                Nearby routes
              </Text>
              <View
                style={{
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: borderSubtle(),
                  backgroundColor: surfaceBg(),
                  overflow: "hidden",
                }}
              >
                <RouteRow testID="demo-mnav-route-walk" title="City Walk Routes" value="12" onPress={() => depth.set(2)} />
                <View style={{ height: 1, backgroundColor: borderSubtle(), marginLeft: 12 }} />
                <RouteRow testID="demo-mnav-route-camp" title="Weekend Camps" value="8" onPress={() => depth.set(2)} />
              </View>
            </View>
          </View>
        ),
      },
    ];
    if (depth() >= 2) {
      entries.push({
        key: "detail",
        title: "Route Detail",
        render: () => (
          <View style={{ flex: 1, backgroundColor: ground() }}>
            <MobileBar title="Route Detail" onBack={() => depth.set(1)} backTestID="demo-mnav-back-detail" />
            <View style={{ ...pageStyle(), justifyContent: "space-between", padding: 16 }}>
              <View style={{ gap: 8 }}>
                <Text style={{ fontSize: 15, fontWeight: 600, color: ink() }}>Plane Tree Loop · 5.4 km</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <ToneBadge tone="accent" size="sm" label="4.9" />
                  <Text style={monoStyle()}>75 min</Text>
                </View>
              </View>
              <ToneButton testID="demo-mnav-book" variant="primary" size="sm" label="Book" onPress={() => depth.set(3)} />
            </View>
          </View>
        ),
      });
    }
    if (depth() >= 3) {
      entries.push({
        key: "checkout",
        title: "Confirm",
        render: () => (
          <View style={{ flex: 1, backgroundColor: ground() }}>
            <MobileBar title="Confirm" onBack={() => depth.set(2)} backTestID="demo-mnav-back-checkout" />
            <View style={{ ...pageStyle(), justifyContent: "space-between", padding: 16 }}>
              <Text style={{ fontSize: 22, fontWeight: 600, color: ink(), fontVariant: ["tabular-nums"] }}>¥68.00</Text>
              <ToneButton testID="demo-mnav-home" variant="secondary" size="sm" label="Back to Root" onPress={() => depth.set(1)} />
            </View>
          </View>
        ),
      });
    }
    return entries;
  };

  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Mobile Nav Stack 移动端导航栈</Text>
          <Text testID="demo-mnav-status" style={{ ...monoStyle(), fontSize: 12, flexShrink: 1, numberOfLines: 1 }}>
            {status()}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          A controlled page stack on NSH NavStack: push/pop with slide transitions, elevated foreground page, native back keys and swipe-back, bounded preview.
        </Text>
        <View
          testID="demo-mnav-frame"
          style={{
            width: 340,
            height: 320,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            overflow: "hidden",
            backgroundColor: ground(),
            boxShadow: toneFinishes().elevation.shadowXs,
          }}
        >
          <ToneMobileNavStack testID="demo-mnav" stack={stack()} onPop={pop} />
        </View>
      </View>
    </View>
  );
}
