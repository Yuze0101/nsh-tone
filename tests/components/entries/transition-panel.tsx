import { colorScheme, mount, setColorScheme, signal, Text, token, View, type ViewStyle } from "nsh";
import { Window } from "nsh/desktop";
import { ToneThemeScope, ToneTransitionPanel } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const ink = () => String(token("tone-ink"));

function pageStyle(height: number): ViewStyle {
  return {
    height,
    width: "100%",
    padding: 12,
    gap: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: border(),
    backgroundColor: card(),
  };
}

function TransitionPanelFixture() {
  const page = signal<"a" | "b" | "c">("a");
  const dir = signal(1);
  const locale = signal("en");
  const count = signal(0);
  const rtlPage = signal<"a" | "b">("a");
  const redPage = signal<"a" | "b">("a");
  const instPage = signal<"a" | "b">("a");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const nextPage = () => page.set(page() === "a" ? "b" : page() === "b" ? "c" : "a");

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 14, width: 680, backgroundColor: bg() }}>
      <Text testID="root-title">Transition panel fixtures</Text>
      <View style={{ width: 360 }}>
        <ToneTransitionPanel testID="tp-main" activeKey={page()} direction={dir()} locale={locale()}>
          {page() === "a" ? (
            <View testID="tp-page-a" style={pageStyle(120)}>
              <Text testID="tp-title-a" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                Page A
              </Text>
              <Text testID="tp-count-a" style={{ fontSize: 12, color: muted() }}>{`count ${count()}`}</Text>
            </View>
          ) : page() === "b" ? (
            <View testID="tp-page-b" style={pageStyle(72)}>
              <Text testID="tp-title-b" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                Page B
              </Text>
              <Text testID="tp-count-b" style={{ fontSize: 12, color: muted() }}>{`count ${count()}`}</Text>
            </View>
          ) : (
            <View testID="tp-page-c" style={pageStyle(96)}>
              <Text testID="tp-title-c" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                Page C
              </Text>
            </View>
          )}
        </ToneTransitionPanel>
      </View>
      <View style={{ width: 280 }}>
        <ToneTransitionPanel testID="tp-rtl-panel" activeKey={rtlPage()} locale="ar">
          {rtlPage() === "a" ? (
            <View testID="tp-rtl-a" style={pageStyle(60)}>
              <Text style={{ fontSize: 13, color: ink() }}>RTL A</Text>
            </View>
          ) : (
            <View testID="tp-rtl-b" style={pageStyle(60)}>
              <Text style={{ fontSize: 13, color: ink() }}>RTL B</Text>
            </View>
          )}
        </ToneTransitionPanel>
      </View>
      <ToneThemeScope motion="reduced">
        <View style={{ width: 300 }}>
          <ToneTransitionPanel testID="tp-reduced" activeKey={redPage()}>
            {redPage() === "a" ? (
              <View testID="tp-reduced-a" style={pageStyle(100)}>
                <Text style={{ fontSize: 13, color: ink() }}>Reduced A</Text>
              </View>
            ) : (
              <View testID="tp-reduced-b" style={pageStyle(60)}>
                <Text style={{ fontSize: 13, color: ink() }}>Reduced B</Text>
              </View>
            )}
          </ToneTransitionPanel>
        </View>
      </ToneThemeScope>
      <ToneThemeScope motion="instant">
        <View style={{ width: 300 }}>
          <ToneTransitionPanel testID="tp-instant" activeKey={instPage()}>
            {instPage() === "a" ? (
              <View testID="tp-instant-a" style={pageStyle(90)}>
                <Text style={{ fontSize: 13, color: ink() }}>Instant A</Text>
              </View>
            ) : (
              <View testID="tp-instant-b" style={pageStyle(50)}>
                <Text style={{ fontSize: 13, color: ink() }}>Instant B</Text>
              </View>
            )}
          </ToneTransitionPanel>
        </View>
      </ToneThemeScope>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <View testID="tp-next" onPress={nextPage}>
          <Text>Next</Text>
        </View>
        <View testID="tp-dir-neg" onPress={() => dir.set(dir() === 1 ? -1 : 1)}>
          <Text>Direction</Text>
        </View>
        <View testID="tp-rtl" onPress={() => locale.set(locale() === "en" ? "ar" : "en")}>
          <Text>Locale</Text>
        </View>
        <View testID="tp-inc" onPress={() => count.set(count() + 1)}>
          <Text>Count</Text>
        </View>
        <View testID="tp-rtl-next" onPress={() => rtlPage.set(rtlPage() === "a" ? "b" : "a")}>
          <Text>RTL next</Text>
        </View>
        <View testID="tp-reduced-next" onPress={() => redPage.set(redPage() === "a" ? "b" : "a")}>
          <Text>Reduced next</Text>
        </View>
        <View testID="tp-instant-next" onPress={() => instPage.set(instPage() === "a" ? "b" : "a")}>
          <Text>Instant next</Text>
        </View>
        <View testID="tp-toggle-scheme" onPress={scheme}>
          <Text>toggle scheme</Text>
        </View>
      </View>
      <Text testID="tp-log" style={{ fontSize: 12, color: muted() }}>
        {`page:${page()} dir:${dir()} locale:${locale()} count:${count()}`}
      </Text>
      <Text testID="tp-reduced-log" style={{ fontSize: 12, color: muted() }}>{`reduced:${redPage()}`}</Text>
      <Text testID="tp-instant-log" style={{ fontSize: 12, color: muted() }}>{`instant:${instPage()}`}</Text>
      <Text testID="tp-tail" style={{ fontSize: 12, color: muted() }}>End of transition panel fixtures</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TransitionPanelFixture />
  </Window>
));
