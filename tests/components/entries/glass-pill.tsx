import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneGlassPill, ToneIcon, ToneKbd } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

export function GlassPillFixture() {
  const log = signal("none");
  const selectedTab = signal<"optics" | "search" | "live">("optics");
  return (
    <View testID="gp-root" style={{ padding: 20, gap: 14, backgroundColor: String(token("tone-bg")), alignItems: "flex-start" }}>
      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
        <ToneGlassPill
          testID="gp-optics"
          interactive
          icon={<ToneIcon name="layers" size={14} tint={String(token("tone-ink"))} />}
          selected={selectedTab() === "optics"}
          onPress={() => {
            selectedTab.set("optics");
            log.set("optics");
          }}
        >
          {String("Optics Layer")}
        </ToneGlassPill>
        <ToneGlassPill
          testID="gp-search"
          interactive
          icon={<ToneIcon name="search" size={14} tint={String(token("tone-ink"))} />}
          badge={<ToneKbd keys={["⌘", "K"]} variant="flat" size="sm" />}
          selected={selectedTab() === "search"}
          onPress={() => {
            selectedTab.set("search");
            log.set("search");
          }}
        >
          {String("Quick Search")}
        </ToneGlassPill>
        <ToneGlassPill
          testID="gp-live"
          interactive
          glintMode="both"
          badge="New"
          onPress={() => {
            selectedTab.set("live");
            log.set("live");
          }}
        >
          {String("Live Sync")}
        </ToneGlassPill>
      </View>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <ToneGlassPill testID="gp-plain">Plain pill</ToneGlassPill>
        <ToneGlassPill testID="gp-badge-num" badge={12}>Alerts</ToneGlassPill>
        <ToneGlassPill
          testID="gp-media"
          interactive
          media
          clarity="frosted"
          badge="Live"
          onPress={() => log.set("media")}
        >
          Media pill
        </ToneGlassPill>
      </View>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <ToneGlassPill testID="gp-bar" tier="bar" badge="⌘P">Bar tier</ToneGlassPill>
        <ToneGlassPill testID="gp-custom-badge" badge={<Text testID="gp-custom-badge-text" style={{ fontSize: 12, color: muted() }}>custom</Text>}>Custom badge</ToneGlassPill>
        <ToneGlassPill testID="gp-label-only" accessibilityLabel="Named pill">Named</ToneGlassPill>
      </View>
      <Text testID="gp-log" style={{ fontSize: 12, color: muted() }}>{log()}</Text>
      <Text testID="gp-tab" style={{ fontSize: 12, color: muted() }}>{selectedTab()}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <GlassPillFixture />
  </Window>
));
