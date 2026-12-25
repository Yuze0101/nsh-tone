import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneNumberKeyboard } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));

function Ctl(props: { id: string; label: string; onPress: () => void }) {
  return (
    <View
      testID={props.id}
      role="button"
      onPress={props.onPress}
      style={{
        height: 28,
        paddingHorizontal: 8,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: surface(),
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ fontSize: 12, color: ink() }}>{props.label}</Text>
    </View>
  );
}

function NumberKeyboardFixture() {
  const log = signal<ReadonlyArray<string>>([]);
  const dockOpen = signal(true);
  const dockMode = signal<"default" | "sidebar">("default");
  const dockExtra = signal<string | null>(".");
  const dockShuffle = signal(false);
  const dockTitle = signal<string | undefined>("Dock PIN");
  const dockZh = signal(false);
  const dockDisabled = signal(false);
  const dockConfirmDisabled = signal(false);
  const push = (message: string) => log.set([...log(), message]);

  return (
    <View
      style={{
        flex: 1,
        padding: 16,
        gap: 12,
        backgroundColor: String(token("tone-bg")),
      }}
    >
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <Ctl id="ctl-dock" label="Dock" onPress={() => dockOpen.set(!dockOpen())} />
          <Ctl
            id="ctl-sidebar"
            label="Sidebar"
            onPress={() => dockMode.set(dockMode() === "sidebar" ? "default" : "sidebar")}
          />
          <Ctl
            id="ctl-extra"
            label="Extra"
            onPress={() => dockExtra.set(dockExtra() === null ? "." : null)}
          />
          <Ctl id="ctl-shuffle" label="Shuffle" onPress={() => dockShuffle.set(!dockShuffle())} />
          <Ctl
            id="ctl-title"
            label="Title"
            onPress={() => dockTitle.set(dockTitle() === undefined ? "Dock PIN" : undefined)}
          />
          <Ctl id="ctl-zh" label="Zh" onPress={() => dockZh.set(!dockZh())} />
          <Ctl id="ctl-disabled" label="Disabled" onPress={() => dockDisabled.set(!dockDisabled())} />
          <Ctl
            id="ctl-confirm"
            label="Confirm off"
            onPress={() => dockConfirmDisabled.set(!dockConfirmDisabled())}
          />
          <Ctl
            id="ctl-reset"
            label="Reset"
            onPress={() => {
              log.set([]);
              dockOpen.set(true);
              dockMode.set("default");
              dockExtra.set(".");
              dockShuffle.set(false);
              dockTitle.set("Dock PIN");
              dockZh.set(false);
              dockDisabled.set(false);
              dockConfirmDisabled.set(false);
            }}
          />
        </View>
        <Text testID="nk-log" style={{ fontSize: 12, color: muted() }}>
          {log().join("|")}
        </Text>

        <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
          <View style={{ width: 320 }}>
            <ToneNumberKeyboard
              testID="nk-inline"
              inline
              title="PIN"
              locale="en"
              onClose={() => push("inline:close")}
              onInput={(key) => push(`inline:in:${key}`)}
              onDelete={() => push("inline:del")}
              onConfirm={() => push("inline:ok")}
            />
          </View>
          <View style={{ width: 360 }}>
            <ToneNumberKeyboard
              testID="nk-sidebar"
              inline
              mode="sidebar"
              title="金额"
              locale="zh-CN"
              onClose={() => push("sidebar:close")}
              onInput={(key) => push(`sidebar:in:${key}`)}
              onDelete={() => push("sidebar:del")}
              onConfirm={() => push("sidebar:ok")}
            />
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
          <View style={{ width: 320 }}>
            <ToneNumberKeyboard
              testID="nk-special"
              inline
              extraKey={null}
              locale="en"
              onInput={(key) => push(`special:in:${key}`)}
              onDelete={() => push("special:del")}
            />
          </View>
          <View style={{ width: 320 }}>
            <ToneNumberKeyboard
              testID="nk-hide"
              inline
              extraKey={null}
              locale="en"
              onClose={() => push("hide:close")}
              onInput={(key) => push(`hide:in:${key}`)}
              onDelete={() => push("hide:del")}
            />
          </View>
        </View>

        <ToneNumberKeyboard
          testID="nk-dock"
          open={dockOpen()}
          onClose={() => {
            push("dock:close");
            dockOpen.set(false);
          }}
          onInput={(key) => push(`dock:in:${key}`)}
          onDelete={() => push("dock:del")}
          onConfirm={() => push("dock:ok")}
          mode={dockMode()}
          extraKey={dockExtra()}
          shuffle={dockShuffle()}
          title={dockTitle()}
          locale={dockZh() ? "zh-CN" : "en"}
          disabled={dockDisabled()}
          confirmDisabled={dockConfirmDisabled()}
        />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <NumberKeyboardFixture />
  </Window>
));
