import { colorScheme, mount, setColorScheme, signal, Text, token, View, type ViewStyle } from "nsh";
import { Window } from "nsh/desktop";
import { ToneAnimatedItem, ToneAnimatedList, ToneThemeScope } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const bg = () => String(token("tone-bg"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));
const ink = () => String(token("tone-ink"));

interface RowItem {
  id: string;
  label: string;
  meta: string;
}

interface SimpleItem {
  id: string;
  label: string;
}

function rowStyle(height: number): ViewStyle {
  return {
    height,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: border(),
    backgroundColor: card(),
  };
}

const chipStyle: ViewStyle = {
  paddingHorizontal: 10,
  paddingVertical: 6,
  borderRadius: 8,
  borderWidth: 1,
  borderColor: border(),
  backgroundColor: subtle(),
};

function AnimatedListFixture() {
  const basic = signal<RowItem[]>([
    { id: "alpha", label: "alpha.tsx", meta: "8.6 KB" },
    { id: "beta", label: "beta.tsx", meta: "7.4 KB" },
  ]);
  const basicSeq = signal(1);
  const count = signal(0);
  const staggerItems = signal<SimpleItem[]>([{ id: "s1", label: "stagger-1" }]);
  const staggerSeq = signal(2);
  const redItems = signal<SimpleItem[]>([
    { id: "r1", label: "reduced-1" },
    { id: "r2", label: "reduced-2" },
  ]);
  const redSeq = signal(3);
  const instItems = signal<SimpleItem[]>([
    { id: "i1", label: "instant-1" },
    { id: "i2", label: "instant-2" },
  ]);
  const instSeq = signal(3);
  const staticItems = signal<SimpleItem[]>([
    { id: "st1", label: "static-1" },
    { id: "st2", label: "static-2" },
  ]);
  const solo = signal(false);

  const removeBasic = (id: string) => basic.set(basic().filter((item) => item.id !== id));
  const addBasic = () => {
    const n = basicSeq();
    basicSeq.set(n + 1);
    basic.set([{ id: `gamma-${n}`, label: `gamma-${n}.tsx`, meta: "3.8 KB" }, ...basic()]);
  };
  const updateAlpha = () =>
    basic.set(
      basic().map((item) =>
        item.id === "alpha" ? { ...item, label: "alpha-v2.tsx", meta: "9.1 KB" } : item,
      ),
    );
  const addStagger = () => {
    const n = staggerSeq();
    staggerSeq.set(n + 2);
    staggerItems.set([
      { id: `s${n}`, label: `stagger-${n}` },
      { id: `s${n + 1}`, label: `stagger-${n + 1}` },
      ...staggerItems(),
    ]);
  };
  const addReduced = () => {
    const n = redSeq();
    redSeq.set(n + 1);
    redItems.set([{ id: `r${n}`, label: `reduced-${n}` }, ...redItems()]);
  };
  const addInstant = () => {
    const n = instSeq();
    instSeq.set(n + 1);
    instItems.set([{ id: `i${n}`, label: `instant-${n}` }, ...instItems()]);
  };
  const addStatic = () => staticItems.set([{ id: "st0", label: "static-0" }, ...staticItems()]);
  const toggleScheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, width: 680, backgroundColor: bg() }}>
      <Text testID="root-title" style={{ fontSize: 15, fontWeight: 600, color: ink() }}>
        Animated list fixtures
      </Text>

      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <View style={{ width: 316, gap: 8 }}>
          <Text style={{ fontSize: 13, fontWeight: 600, color: secondary() }}>Basic · full motion</Text>
          <ToneAnimatedList
            testID="al-basic"
            items={() => basic()}
            keyOf={(item) => item.id}
            style={{ gap: 6 }}
          >
            {(item) => (
              <ToneAnimatedItem testID={`al-basic-content-${item().id}`} style={rowStyle(44)}>
                <View style={{ gap: 1, flexShrink: 1 }}>
                  <Text
                    testID={`al-basic-label-${item().id}`}
                    style={{ fontSize: 13, fontWeight: 500, color: ink() }}
                  >
                    {item().label}
                  </Text>
                  <Text
                    testID={`al-basic-meta-${item().id}`}
                    style={{ fontSize: 12, color: muted() }}
                  >
                    {`${item().meta} · count ${count()}`}
                  </Text>
                </View>
                <View
                  testID={`al-basic-remove-${item().id}`}
                  onPress={() => removeBasic(item().id)}
                  style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}
                >
                  <Text style={{ fontSize: 12, color: muted() }}>×</Text>
                </View>
              </ToneAnimatedItem>
            )}
          </ToneAnimatedList>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            <View testID="al-add-top" onPress={addBasic} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Insert top</Text>
            </View>
            <View testID="al-remove-beta" onPress={() => removeBasic("beta")} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Remove beta</Text>
            </View>
            <View testID="al-reorder" onPress={() => basic.set([...basic()].reverse())} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Reverse</Text>
            </View>
            <View testID="al-update-alpha" onPress={updateAlpha} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Update alpha</Text>
            </View>
            <View testID="al-inc" onPress={() => count.set(count() + 1)} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Count</Text>
            </View>
          </View>
        </View>

        <View style={{ width: 316, gap: 8 }}>
          <Text style={{ fontSize: 13, fontWeight: 600, color: secondary() }}>Stagger · bounded wave</Text>
          <ToneAnimatedList
            testID="al-stagger"
            items={() => staggerItems()}
            keyOf={(item) => item.id}
            stagger
            style={{ gap: 6 }}
          >
            {(item) => (
              <ToneAnimatedItem style={rowStyle(36)}>
                <Text
                  testID={`al-stagger-label-${item().id}`}
                  style={{ fontSize: 12, color: ink() }}
                >
                  {item().label}
                </Text>
                <Text style={{ fontSize: 12, color: muted() }}>40ms step · cap 160ms</Text>
              </ToneAnimatedItem>
            )}
          </ToneAnimatedList>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            <View testID="al-stagger-add" onPress={addStagger} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Insert two</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <View style={{ width: 316, gap: 8 }}>
          <Text style={{ fontSize: 13, fontWeight: 600, color: secondary() }}>Reduced motion</Text>
          <ToneThemeScope motion="reduced">
            <ToneAnimatedList
              testID="al-reduced"
              items={() => redItems()}
              keyOf={(item) => item.id}
              style={{ gap: 6 }}
            >
              {(item) => (
                <ToneAnimatedItem style={rowStyle(36)}>
                  <Text
                    testID={`al-reduced-label-${item().id}`}
                    style={{ fontSize: 12, color: ink() }}
                  >
                    {item().label}
                  </Text>
                </ToneAnimatedItem>
              )}
            </ToneAnimatedList>
          </ToneThemeScope>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            <View testID="al-reduced-add" onPress={addReduced} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Insert</Text>
            </View>
            <View
              testID="al-reduced-remove"
              onPress={() => redItems.set(redItems().slice(1))}
              style={chipStyle}
            >
              <Text style={{ fontSize: 12, color: ink() }}>Remove first</Text>
            </View>
          </View>
        </View>

        <View style={{ width: 316, gap: 8 }}>
          <Text style={{ fontSize: 13, fontWeight: 600, color: secondary() }}>Instant motion</Text>
          <ToneThemeScope motion="instant">
            <ToneAnimatedList
              testID="al-instant"
              items={() => instItems()}
              keyOf={(item) => item.id}
              style={{ gap: 6 }}
            >
              {(item) => (
                <ToneAnimatedItem style={rowStyle(36)}>
                  <Text
                    testID={`al-instant-label-${item().id}`}
                    style={{ fontSize: 12, color: ink() }}
                  >
                    {item().label}
                  </Text>
                </ToneAnimatedItem>
              )}
            </ToneAnimatedList>
          </ToneThemeScope>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            <View testID="al-instant-add" onPress={addInstant} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Insert</Text>
            </View>
            <View
              testID="al-instant-remove"
              onPress={() => instItems.set(instItems().slice(1))}
              style={chipStyle}
            >
              <Text style={{ fontSize: 12, color: ink() }}>Remove first</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <View style={{ width: 316, gap: 8 }}>
          <Text style={{ fontSize: 13, fontWeight: 600, color: secondary() }}>
            Static children · upstream composition
          </Text>
          <ToneAnimatedList testID="al-static" style={{ gap: 6 }}>
            <Each of={staticItems()} key={(item) => item.id}>
              {(item) => (
                <ToneAnimatedItem testID={`al-static-item-${item().id}`} style={rowStyle(36)}>
                  <Text
                    testID={`al-static-label-${item().id}`}
                    style={{ fontSize: 12, color: ink() }}
                  >
                    {item().label}
                  </Text>
                  <Text style={{ fontSize: 12, color: muted() }}>static</Text>
                </ToneAnimatedItem>
              )}
            </Each>
          </ToneAnimatedList>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            <View testID="al-static-add" onPress={addStatic} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Insert</Text>
            </View>
            <View
              testID="al-static-remove"
              onPress={() =>
                staticItems.set(staticItems().filter((item) => item.id !== "st2"))
              }
              style={chipStyle}
            >
              <Text style={{ fontSize: 12, color: ink() }}>Remove static-2</Text>
            </View>
          </View>
        </View>

        <View style={{ width: 316, gap: 8 }}>
          <Text style={{ fontSize: 13, fontWeight: 600, color: secondary() }}>
            Standalone ToneAnimatedItem
          </Text>
          <If when={solo()}>
            <ToneAnimatedItem
              testID="al-solo"
              layoutId="solo-card"
              staggerIndex={2}
              style={rowStyle(40)}
            >
              <Text testID="al-solo-label" style={{ fontSize: 12, color: ink() }}>
                Standalone item
              </Text>
              <Text style={{ fontSize: 12, color: muted() }}>staggerIndex 2</Text>
            </ToneAnimatedItem>
          </If>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            <View testID="al-solo-toggle" onPress={() => solo.set(!solo())} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Toggle standalone</Text>
            </View>
            <View testID="al-toggle-scheme" onPress={toggleScheme} style={chipStyle}>
              <Text style={{ fontSize: 12, color: ink() }}>Toggle scheme</Text>
            </View>
          </View>
        </View>
      </View>

      <Text testID="al-log" style={{ fontSize: 12, color: muted() }}>
        {`basic:${basic().map((item) => item.id).join(",")} count:${count()} stagger:${staggerItems().length} red:${redItems().map((item) => item.id).join(",")} inst:${instItems().map((item) => item.id).join(",")} static:${staticItems().map((item) => item.id).join(",")} solo:${solo()}`}
      </Text>
      <Text testID="al-tail" style={{ fontSize: 12, color: muted() }}>
        End of animated list fixtures
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AnimatedListFixture />
  </Window>
));
