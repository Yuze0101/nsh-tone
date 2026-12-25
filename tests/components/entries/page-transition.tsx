import { colorScheme, mount, setColorScheme, signal, Text, token, View, type ViewStyle } from "nsh";
import { Window } from "nsh/desktop";
import {
  TonePageTransition,
  ToneThemeScope,
  useToneViewTransition,
  type TonePageTransitionKind,
  type TonePageTransitionMode,
} from "nsh-tone";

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

function ViewTransitionProbe(props: { testID: string }) {
  const vt = useToneViewTransition();
  const hits = signal(0);
  const log = signal("none");
  return (
    <View style={{ gap: 4 }}>
      <View
        testID={`${props.testID}-start`}
        onPress={() => {
          const handle = vt.start(() => {
            hits.set(hits() + 1);
          });
          log.set(handle === null ? "null" : "handle");
        }}
      >
        <Text>{`${props.testID} start`}</Text>
      </View>
      <Text testID={`${props.testID}-log`} style={{ fontSize: 12, color: muted() }}>{`${log()}:${hits()}`}</Text>
      <Text testID={`${props.testID}-info`} style={{ fontSize: 12, color: muted() }}>
        {`supported:${vt.isSupported()} reduced:${vt.reduced()}`}
      </Text>
    </View>
  );
}

const ENTER_KINDS: TonePageTransitionKind[] = ["sibling", "forward", "back", "fade"];
const PRESENCE_KINDS: TonePageTransitionKind[] = ["sibling", "forward", "back", "fade"];
const nextOf = (kinds: TonePageTransitionKind[], current: TonePageTransitionKind) =>
  kinds[(kinds.indexOf(current) + 1) % kinds.length]!;

function PageTransitionFixture() {
  const enterKey = signal<"a" | "b" | "c">("a");
  const enterKind = signal<TonePageTransitionKind>("sibling");
  const presenceKey = signal<"a" | "b" | "c">("a");
  const presenceKind = signal<TonePageTransitionKind>("sibling");
  const presenceMode = signal<TonePageTransitionMode>("presence");
  const noneKey = signal<"a" | "b">("a");
  const reducedKey = signal<"a" | "b">("a");
  const predKey = signal<"a" | "b">("a");
  const instKey = signal<"a" | "b">("a");
  const count = signal(0);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const cycle = (key: "a" | "b" | "c"): "a" | "b" | "c" => (key === "a" ? "b" : key === "b" ? "c" : "a");

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, width: 680, backgroundColor: bg() }}>
      <Text testID="root-title">Page transition fixtures</Text>
      <View style={{ width: 360 }}>
        <TonePageTransition
          testID="pt-enter"
          transitionKey={enterKey()}
          kind={enterKind()}
          mode="enter"
          viewTransitionName="fixture-enter"
        >
          {enterKey() === "a" ? (
            <View testID="pt-enter-a" style={pageStyle(100)}>
              <Text testID="pt-enter-a-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                Enter A
              </Text>
              <Text testID="pt-enter-a-count" style={{ fontSize: 12, color: muted() }}>{`count ${count()}`}</Text>
            </View>
          ) : enterKey() === "b" ? (
            <View testID="pt-enter-b" style={pageStyle(70)}>
              <Text testID="pt-enter-b-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                Enter B
              </Text>
              <Text testID="pt-enter-b-count" style={{ fontSize: 12, color: muted() }}>{`count ${count()}`}</Text>
            </View>
          ) : (
            <View testID="pt-enter-c" style={pageStyle(90)}>
              <Text testID="pt-enter-c-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                Enter C
              </Text>
            </View>
          )}
        </TonePageTransition>
      </View>
      <View style={{ width: 360 }}>
        <TonePageTransition testID="pt-presence" transitionKey={presenceKey()} kind={presenceKind()} mode={presenceMode()}>
          {presenceKey() === "a" ? (
            <View testID="pt-presence-a" style={pageStyle(110)}>
              <Text testID="pt-presence-a-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                Presence A
              </Text>
            </View>
          ) : presenceKey() === "b" ? (
            <View testID="pt-presence-b" style={pageStyle(64)}>
              <Text testID="pt-presence-b-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                Presence B
              </Text>
            </View>
          ) : (
            <View testID="pt-presence-c" style={pageStyle(88)}>
              <Text testID="pt-presence-c-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                Presence C
              </Text>
            </View>
          )}
        </TonePageTransition>
      </View>
      <View style={{ width: 300 }}>
        <TonePageTransition testID="pt-none" transitionKey={noneKey()} kind="none">
          {noneKey() === "a" ? (
            <View testID="pt-none-a" style={pageStyle(90)}>
              <Text style={{ fontSize: 13, color: ink() }}>None A</Text>
            </View>
          ) : (
            <View testID="pt-none-b" style={pageStyle(54)}>
              <Text style={{ fontSize: 13, color: ink() }}>None B</Text>
            </View>
          )}
        </TonePageTransition>
      </View>
      <ToneThemeScope motion="reduced">
        <View style={{ width: 300 }}>
          <TonePageTransition testID="pt-reduced" transitionKey={reducedKey()} kind="forward" mode="enter">
            {reducedKey() === "a" ? (
              <View testID="pt-reduced-a" style={pageStyle(84)}>
                <Text style={{ fontSize: 13, color: ink() }}>Reduced A</Text>
              </View>
            ) : (
              <View testID="pt-reduced-b" style={pageStyle(60)}>
                <Text style={{ fontSize: 13, color: ink() }}>Reduced B</Text>
              </View>
            )}
          </TonePageTransition>
        </View>
        <View style={{ width: 300 }}>
          <TonePageTransition testID="pt-presence-reduced" transitionKey={predKey()} kind="back" mode="presence">
            {predKey() === "a" ? (
              <View testID="pt-pred-a" style={pageStyle(76)}>
                <Text style={{ fontSize: 13, color: ink() }}>Presence Reduced A</Text>
              </View>
            ) : (
              <View testID="pt-pred-b" style={pageStyle(44)}>
                <Text style={{ fontSize: 13, color: ink() }}>Presence Reduced B</Text>
              </View>
            )}
          </TonePageTransition>
        </View>
        <ViewTransitionProbe testID="vt-reduced" />
      </ToneThemeScope>
      <ToneThemeScope motion="instant">
        <View style={{ width: 300 }}>
          <TonePageTransition testID="pt-instant" transitionKey={instKey()} kind="forward" mode="presence">
            {instKey() === "a" ? (
              <View testID="pt-instant-a" style={pageStyle(80)}>
                <Text style={{ fontSize: 13, color: ink() }}>Instant A</Text>
              </View>
            ) : (
              <View testID="pt-instant-b" style={pageStyle(50)}>
                <Text style={{ fontSize: 13, color: ink() }}>Instant B</Text>
              </View>
            )}
          </TonePageTransition>
        </View>
      </ToneThemeScope>
      <ViewTransitionProbe testID="vt-normal" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <View testID="pt-enter-next" onPress={() => enterKey.set(cycle(enterKey()))}>
          <Text>Enter next</Text>
        </View>
        <View testID="pt-enter-kind" onPress={() => enterKind.set(nextOf(ENTER_KINDS, enterKind()))}>
          <Text>Enter kind</Text>
        </View>
        <View testID="pt-presence-next" onPress={() => presenceKey.set(cycle(presenceKey()))}>
          <Text>Presence next</Text>
        </View>
        <View testID="pt-presence-kind" onPress={() => presenceKind.set(nextOf(PRESENCE_KINDS, presenceKind()))}>
          <Text>Presence kind</Text>
        </View>
        <View testID="pt-presence-mode" onPress={() => presenceMode.set(presenceMode() === "presence" ? "enter" : "presence")}>
          <Text>Presence mode</Text>
        </View>
        <View testID="pt-none-next" onPress={() => noneKey.set(noneKey() === "a" ? "b" : "a")}>
          <Text>None next</Text>
        </View>
        <View testID="pt-reduced-next" onPress={() => reducedKey.set(reducedKey() === "a" ? "b" : "a")}>
          <Text>Reduced next</Text>
        </View>
        <View testID="pt-pred-next" onPress={() => predKey.set(predKey() === "a" ? "b" : "a")}>
          <Text>Presence reduced next</Text>
        </View>
        <View testID="pt-instant-next" onPress={() => instKey.set(instKey() === "a" ? "b" : "a")}>
          <Text>Instant next</Text>
        </View>
        <View testID="pt-inc" onPress={() => count.set(count() + 1)}>
          <Text>Count</Text>
        </View>
        <View testID="pt-toggle-scheme" onPress={scheme}>
          <Text>toggle scheme</Text>
        </View>
      </View>
      <Text testID="pt-log" style={{ fontSize: 12, color: muted() }}>
        {`enter:${enterKey()} kind:${enterKind()} count:${count()}`}
      </Text>
      <Text testID="pt-presence-log" style={{ fontSize: 12, color: muted() }}>
        {`presence:${presenceKey()} kind:${presenceKind()} mode:${presenceMode()}`}
      </Text>
      <Text testID="pt-none-log" style={{ fontSize: 12, color: muted() }}>{`none:${noneKey()}`}</Text>
      <Text testID="pt-reduced-log" style={{ fontSize: 12, color: muted() }}>{`reduced:${reducedKey()}`}</Text>
      <Text testID="pt-pred-log" style={{ fontSize: 12, color: muted() }}>{`pred:${predKey()}`}</Text>
      <Text testID="pt-instant-log" style={{ fontSize: 12, color: muted() }}>{`instant:${instKey()}`}</Text>
      <Text testID="pt-tail" style={{ fontSize: 12, color: muted() }}>End of page transition fixtures</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <PageTransitionFixture />
  </Window>
));
