import {
  cleanup,
  colorScheme,
  effect,
  mount,
  setColorScheme,
  signal,
  Text,
  token,
  untracked,
  View,
  type JSX,
} from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneCollapse,
  TonePresence,
  ToneThemeScope,
  type TonePresenceVariant,
} from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function TracedChild(props: {
  id: string;
  title: string;
  onMount: () => void;
  onUnmount: () => void;
  children?: JSX.Element;
}) {
  effect(() => {
    untracked(() => props.onMount());
  });
  cleanup(() => {
    untracked(() => props.onUnmount());
  });
  return (
    <View
      testID={props.id}
      style={{
        padding: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: String(token("tone-border")),
        backgroundColor: String(token("tone-bg-card")),
      }}
    >
      <Text testID={`${props.id}-title`}>{props.title}</Text>
      {props.children}
    </View>
  );
}

function PresenceFixture() {
  const log = signal("none");
  const push = (entry: string) => log.set(append(log(), entry));

  const show = signal(false);
  const variant = signal<TonePresenceVariant>("fade-scale");
  const pkey = signal<number>(1);
  const raceShow = signal(false);
  const revShow = signal(true);
  const iShow = signal(false);
  const icOpen = signal(false);
  const cOpen = signal(false);
  const cuOpen = signal(false);
  const pcShow = signal(false);

  const btn = (id: string, label: string, onPress: () => void) => (
    <View
      testID={id}
      role="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
    >
      <Text>{label}</Text>
    </View>
  );

  return (
    <View
      testID="root"
      style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <Text>Presence fixtures</Text>
        {btn("pr-scheme", "Toggle scheme", () =>
          setColorScheme(colorScheme() === "dark" ? "light" : "dark"),
        )}
        <Text testID="pr-log">{log()}</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 250, gap: 6 }}>
          <Text>Presence main</Text>
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
            {btn("pr-toggle", "Toggle main", () => show.set(!show()))}
            {btn("pr-key", "Change key", () => pkey.set(pkey() === 1 ? 2 : 1))}
          </View>
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
            {btn("pr-v-fade", "fade", () => variant.set("fade-scale"))}
            {btn("pr-v-up", "up", () => variant.set("slide-up"))}
            {btn("pr-v-down", "down", () => variant.set("slide-down"))}
            {btn("pr-v-pop", "pop", () => variant.set("pop"))}
          </View>
          <TonePresence show={show()} variant={variant()} triggerKey={pkey()} testID="pr-main">
            <TracedChild
              id="pr-child"
              title={pkey() === 1 ? "Presence alpha" : "Presence beta"}
              onMount={() => push("main:mount")}
              onUnmount={() => push("main:unmount")}
            >
              <Text testID="pr-child-text">{pkey() === 1 ? "alpha" : "beta"}</Text>
            </TracedChild>
          </TonePresence>
        </View>

        <View style={{ width: 250, gap: 6 }}>
          <Text>Race &amp; reverse</Text>
          {btn("pr-race", "Race", () => {
            raceShow.set(true);
            setTimeout(() => raceShow.set(false), 40);
          })}
          <TonePresence show={raceShow()} variant="fade-scale" testID="pr-race-presence">
            <TracedChild
              id="pr-race-child"
              title="Race body"
              onMount={() => push("race:mount")}
              onUnmount={() => push("race:unmount")}
            >
              <Text>Race content</Text>
            </TracedChild>
          </TonePresence>
          {btn("pr-reverse", "Reverse", () => {
            revShow.set(false);
            setTimeout(() => revShow.set(true), 40);
          })}
          <TonePresence show={revShow()} variant="slide-up" testID="pr-rev-presence">
            <TracedChild
              id="pr-rev-child"
              title="Reverse body"
              onMount={() => push("rev:mount")}
              onUnmount={() => push("rev:unmount")}
            >
              <Text>Reverse content</Text>
            </TracedChild>
          </TonePresence>
        </View>

        <View style={{ width: 250, gap: 6 }}>
          <Text>Collapse</Text>
          {btn("col-toggle", "Toggle collapse", () => cOpen.set(!cOpen()))}
          <ToneCollapse
            testID="col-main"
            open={cOpen()}
            onTransitionDone={(next) => push(`col:${next}`)}
          >
            <TracedChild
              id="col-main-body"
              title="Collapse body"
              onMount={() => push("col:mount")}
              onUnmount={() => push("col:unmount")}
            >
              <Text testID="col-main-text">Collapse card</Text>
            </TracedChild>
          </ToneCollapse>
          <View testID="col-after" style={{ height: 24 }}>
            <Text>After collapse</Text>
          </View>
          {btn("col-u-toggle", "Toggle unmount collapse", () => cuOpen.set(!cuOpen()))}
          <ToneCollapse
            testID="col-u"
            open={cuOpen()}
            unmountOnExit
            onTransitionDone={(next) => push(`colu:${next}`)}
          >
            <TracedChild
              id="col-u-child"
              title="Unmount body"
              onMount={() => push("colu:mount")}
              onUnmount={() => push("colu:unmount")}
            >
              <Text>Unmount content</Text>
            </TracedChild>
          </ToneCollapse>
        </View>

        <View style={{ width: 250, gap: 6 }}>
          <Text>Presence collapse</Text>
          {btn("pc-toggle", "Toggle presence collapse", () => pcShow.set(!pcShow()))}
          <TonePresence show={pcShow()} variant="collapse" testID="pc-main">
            <View
              testID="pc-body"
              style={{
                padding: 10,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: String(token("tone-border")),
                backgroundColor: String(token("tone-bg-card")),
              }}
            >
              <Text testID="pc-text">Presence collapse body</Text>
            </View>
          </TonePresence>
        </View>

        <View style={{ width: 250, gap: 6 }}>
          <Text>Instant scope</Text>
          <ToneThemeScope motion="instant">
            {btn("pr-inst-toggle", "Toggle instant presence", () => iShow.set(!iShow()))}
            <TonePresence show={iShow()} variant="fade-scale" testID="pr-inst">
              <View testID="pr-inst-child" style={{ padding: 8 }}>
                <Text>Instant presence</Text>
              </View>
            </TonePresence>
            {btn("col-inst-toggle", "Toggle instant collapse", () => icOpen.set(!icOpen()))}
            <ToneCollapse
              testID="col-inst"
              open={icOpen()}
              onTransitionDone={(next) => push(`colinst:${next}`)}
            >
              <View style={{ padding: 8 }}>
                <Text>Instant collapse</Text>
              </View>
            </ToneCollapse>
          </ToneThemeScope>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <PresenceFixture />
  </Window>
));
