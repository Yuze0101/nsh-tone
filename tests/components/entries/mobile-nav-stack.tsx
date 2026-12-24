import { colorScheme, mount, setColorScheme, signal, Text, token, View, type TextStyle, type ViewStyle } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneMobileNavStack, type ToneMobileNavEntry } from "nsh-tone";

const pageStyle = (): ViewStyle => ({ flex: 1, width: "100%", padding: 12, gap: 10 });
const titleStyle = (): TextStyle => ({ fontSize: 17, fontWeight: 600, color: String(token("tone-ink")) });
const bodyStyle = (): TextStyle => ({ fontSize: 14, color: String(token("tone-ink-secondary")) });

function MobileNavFixture() {
  const log = signal("none");
  const popCount = signal(0);
  const depth = signal(1);
  const zh = signal(false);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  const stack = (): ToneMobileNavEntry[] => {
    const d = depth();
    const entries: ToneMobileNavEntry[] = [
      {
        key: "root",
        title: "Explore",
        render: () => (
          <View testID="mnav-root-content" style={pageStyle()}>
            <Text style={titleStyle()}>Explore</Text>
            <Text style={bodyStyle()}>City Walk Routes · 12</Text>
            <ToneButton
              testID="mnav-push-detail"
              size="sm"
              variant="primary"
              label="Open route detail"
              onPress={() => {
                log.set("push:detail");
                depth.set(2);
              }}
            />
          </View>
        ),
      },
    ];
    if (d >= 2) {
      entries.push({
        key: "detail",
        title: "Route Detail",
        render: () => (
          <View testID="mnav-detail-content" style={pageStyle()}>
            <Text style={titleStyle()}>Route Detail</Text>
            <Text style={bodyStyle()}>Plane Tree Loop · 5.4 km</Text>
            <ToneButton
              testID="mnav-push-checkout"
              size="sm"
              variant="primary"
              label="Book"
              onPress={() => {
                log.set("push:checkout");
                depth.set(3);
              }}
            />
            <ToneButton
              testID="mnav-pop-to-root"
              size="sm"
              variant="secondary"
              label="Jump to root"
              onPress={() => {
                log.set("program:root");
                depth.set(1);
              }}
            />
          </View>
        ),
      });
    }
    if (d >= 3) {
      entries.push({
        key: "checkout",
        title: "Confirm",
        render: () => (
          <View testID="mnav-checkout-content" style={pageStyle()}>
            <Text style={titleStyle()}>Confirm</Text>
            <Text style={bodyStyle()}>¥68.00</Text>
            <ToneButton
              testID="mnav-pop-to-detail"
              size="sm"
              variant="secondary"
              label="Back to detail"
              onPress={() => {
                log.set("program:detail");
                depth.set(2);
              }}
            />
          </View>
        ),
      });
    }
    return entries;
  };

  return (
    <View style={{ padding: 20, gap: 16, width: 800 }}>
      <Text style={{ fontSize: 20, fontWeight: 600 }}>Mobile nav stack fixtures</Text>
      <Text testID="mnav-log" style={{ fontSize: 12 }}>{`${log()} · pops ${popCount()}`}</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <ToneButton testID="mnav-toggle-scheme" size="xs" variant="secondary" label="Toggle scheme" onPress={scheme} />
        <ToneButton testID="mnav-ext-push" size="xs" variant="secondary" label="External push" onPress={() => { log.set("ext:detail"); depth.set(2); }} />
        <ToneButton testID="mnav-ext-root" size="xs" variant="secondary" label="External root" onPress={() => { log.set("ext:root"); depth.set(1); }} />
        <ToneButton testID="mnav-toggle-locale" size="xs" variant="secondary" label="Toggle locale" onPress={() => zh.set(!zh())} />
      </View>

      <View
        testID="mnav-frame"
        style={{ width: 340, height: 360, borderRadius: 22, borderWidth: 1, borderColor: String(token("tone-border")), overflow: "hidden", backgroundColor: String(token("tone-bg")) }}
      >
        <ToneMobileNavStack
          testID="mnav"
          stack={stack()}
          locale={zh() ? "zh-CN" : "en"}
          onPop={() => {
            const prev = depth();
            const next = Math.max(1, prev - 1);
            depth.set(next);
            popCount.set(popCount() + 1);
            log.set(`pop:${prev}->${next}`);
          }}
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <MobileNavFixture />
  </Window>
));
