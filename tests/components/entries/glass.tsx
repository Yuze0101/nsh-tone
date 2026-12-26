import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneGlass } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

export function GlassFixture() {
  const log = signal("none");
  return (
    <View testID="gl-root" style={{ padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 360, gap: 6 }}>
        <ToneGlass testID="gl-bar" tier="bar" rounded="none" style={{ paddingHorizontal: 14, paddingVertical: 8 }}>
          <Text testID="gl-bar-text">bar · solid</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 320, gap: 6 }}>
        <ToneGlass testID="gl-float" rounded="md" style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
          <Text testID="gl-float-text">floating · solid</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 320, gap: 6 }}>
        <ToneGlass testID="gl-xl" rounded="xl" style={{ padding: 16 }}>
          <Text testID="gl-xl-text">xl</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 220, gap: 6 }}>
        <ToneGlass testID="gl-media" media rounded="pill" style={{ paddingHorizontal: 14, paddingVertical: 6, alignSelf: "flex-start" }}>
          <Text testID="gl-media-text">Media Glass 16px</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 220, gap: 6 }}>
        <ToneGlass testID="gl-clear" media clarity="clear" rounded="pill" style={{ paddingHorizontal: 14, paddingVertical: 6, alignSelf: "flex-start" }}>
          <Text>clear</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 220, gap: 6 }}>
        <ToneGlass testID="gl-frosted" media clarity="frosted" rounded="pill" style={{ paddingHorizontal: 14, paddingVertical: 6, alignSelf: "flex-start" }}>
          <Text>frosted</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 220, gap: 6 }}>
        <ToneGlass testID="gl-tinted" media clarity="tinted" rounded="pill" style={{ paddingHorizontal: 14, paddingVertical: 6, alignSelf: "flex-start" }}>
          <Text>tinted</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 240, gap: 6 }}>
        <ToneGlass
          testID="gl-int"
          rounded="pill"
          interactive
          glintMode="both"
          accessibilityLabel="Interactive glass pill"
          onPress={() => log.set(`press:${log().split(":")[1] === "press" ? Number(log().split(":")[2]) + 1 : 1}`)}
          style={{ paddingHorizontal: 14, paddingVertical: 6, alignSelf: "flex-start" }}
        >
          <Text testID="gl-int-text">Interactive glass</Text>
        </ToneGlass>
        <Caption testID="gl-log">{log()}</Caption>
      </View>
      <View style={{ width: 240 }}>
        <ToneGlass testID="gl-int-press" rounded="lg" interactive glintMode="press" style={{ padding: 12 }}>
          <Text testID="gl-int-press-text">press only</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 240 }}>
        <ToneGlass testID="gl-btn" as="button" rounded="pill" accessibilityLabel="Enter media" onPress={() => log.set("button")} style={{ paddingHorizontal: 14, paddingVertical: 6, alignSelf: "flex-start" }}>
          <Text testID="gl-btn-text">Enter media</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 240 }}>
        <ToneGlass testID="gl-header" as="header" rounded="none" style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
          <Text testID="gl-header-text">header host</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 240 }}>
        <ToneGlass testID="gl-nav" as="nav" rounded="none" style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
          <Text>nav host</Text>
        </ToneGlass>
      </View>
      <View style={{ width: 240 }}>
        <ToneGlass testID="gl-section" as="section" rounded="lg" style={{ padding: 12 }}>
          <Text>section host</Text>
        </ToneGlass>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <GlassFixture />
  </Window>
));
