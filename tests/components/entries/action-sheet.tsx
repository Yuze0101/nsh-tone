import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneActionSheet,
  ToneButton,
  ToneIcon,
  ToneThemeScope,
  type ToneActionSheetItem,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));
const strong = () => String(token("tone-border-strong"));
const surface = () => String(token("tone-bg-surface"));

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

export function ActionSheetFixture() {
  const modal = signal(false);
  const plain = signal(false);
  const zh = signal(false);
  const contained = signal(false);
  const containedNoHeader = signal(false);
  const reducedPlain = signal(false);
  const log = signal("none");
  const add = (line: string) => log.set(append(log(), line));
  const locale = () => (zh() ? "zh" : "en");

  const actions = (): ToneActionSheetItem[] => [
    {
      id: "copy",
      label: zh() ? "复制下载链接" : "Copy link",
      icon: "copy",
      onSelect: () => add("copy"),
    },
    {
      id: "archive",
      label: zh() ? "移入归档" : "Archive file",
      icon: "archive",
      onSelect: () => add("archive"),
    },
    {
      id: "locked",
      label: "Locked action",
      icon: <ToneIcon name="lock" size={16} tint={muted()} />,
      disabled: true,
      onSelect: () => add("locked"),
    },
    {
      id: "delete",
      label: zh() ? "永久删除" : "Delete permanently",
      icon: "trash",
      destructive: true,
      onSelect: () => add("delete"),
    },
  ];

  return (
    <View testID="as-root" style={{ flex: 1, padding: 20, gap: 8, backgroundColor: bg() }}>
      <Text testID="as-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
        Action sheet fixtures
      </Text>
      <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
        <ToneButton testID="as-open-modal" size="sm" label="Open modal" onPress={() => modal.set(true)} />
        <ToneButton testID="as-open-plain" size="sm" label="Open plain" onPress={() => plain.set(true)} />
        <ToneButton testID="as-open-zh" size="sm" label="Open zh" onPress={() => zh.set(true)} />
        <ToneButton testID="as-open-reduced" size="sm" label="Open reduced" onPress={() => containedNoHeader.set(true)} />
        <ToneButton testID="as-open-reduced-plain" size="sm" label="Open reduced plain" onPress={() => reducedPlain.set(true)} />
        <ToneButton testID="as-reset-log" size="sm" variant="ghost" label="Reset log" onPress={() => log.set("none")} />
        <ToneButton testID="as-toggle-scheme" size="sm" variant="ghost" label="Toggle scheme" onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")} />
      </View>
      <Text testID="as-log" style={{ fontSize: 12, color: muted() }}>
        {`log:${log()}`}
      </Text>
      {/* Pressing the page behind an open modal sheet hits the scrim (the modal root covers the window). */}
      <View testID="as-bg" onPress={() => add("bg")} style={{ width: 120, height: 20, backgroundColor: bg() }}>
        <Text style={{ fontSize: 10, color: muted() }}>page</Text>
      </View>

      {/* Contained sheet inside a relative phone-sized frame */}
      <View
        testID="as-frame"
        style={{
          position: "relative",
          width: 340,
          height: 440,
          borderRadius: 22,
          borderWidth: 1,
          borderColor: strong(),
          overflow: "hidden",
          backgroundColor: surface(),
        }}
      >
        <View style={{ padding: 16, gap: 8 }}>
          <Text style={{ fontSize: 15, fontWeight: 600, color: ink() }}>tokens-v1.json</Text>
          <Text style={{ fontSize: 13, color: muted() }}>18.4 KB · 2m ago</Text>
          <ToneButton testID="as-open-contained" size="sm" variant="secondary" label="Actions" onPress={() => contained.set(true)} />
        </View>
        <ToneActionSheet
          testID="as-contained"
          open={contained()}
          contained
          onClose={() => {
            add("close:contained");
            contained.set(false);
          }}
          title="File actions"
          description="tokens-v1.json"
          locale={locale()}
          actions={actions()}
        />
      </View>

      {/* Contained sheet without header inside a reduced-motion scope */}
      <ToneThemeScope motion="reduced">
        <View
          testID="as-frame-reduced"
          style={{
            position: "relative",
            width: 340,
            height: 260,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: strong(),
            overflow: "hidden",
            backgroundColor: surface(),
          }}
        >
          <ToneActionSheet
            testID="as-reduced"
            open={containedNoHeader()}
            contained
            onClose={() => {
              add("close:reduced");
              containedNoHeader.set(false);
            }}
            actions={[
              { id: "share", label: "Share", icon: "send", onSelect: () => add("share") },
              { id: "remove", label: "Delete", destructive: true, onSelect: () => add("remove") },
            ]}
          />
        </View>
      </ToneThemeScope>

      <ToneThemeScope motion="reduced">
        <View
          testID="as-frame-reduced-plain"
          style={{
            position: "relative",
            width: 340,
            height: 220,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: strong(),
            overflow: "hidden",
            backgroundColor: surface(),
          }}
        >
          <ToneActionSheet
            testID="as-reduced-plain"
            open={reducedPlain()}
            contained
            onClose={() => {
              add("close:reduced-plain");
              reducedPlain.set(false);
            }}
            actions={[{ id: "ok", label: "Confirm", onSelect: () => add("ok") }]}
          />
        </View>
      </ToneThemeScope>

      {/* Modal sheet, controlled: opens from the app, closes through onClose */}
      <ToneActionSheet
        testID="as-modal"
        open={modal()}
        onClose={() => {
          add("close:modal");
          modal.set(false);
        }}
        title="File actions"
        description="tokens-v1.json"
        locale={locale()}
        actions={actions()}
      />

      {/* Modal sheet without header and with custom cancel label, uncontrolled by the fixture */}
      <ToneActionSheet
        testID="as-plain"
        open={plain()}
        onClose={() => {
          add("close:plain");
          plain.set(false);
        }}
        cancelLabel="Dismiss"
        actions={[
          { id: "share", label: "Share", icon: "send", onSelect: () => add("share") },
          { id: "download", label: "Download", icon: "download", onSelect: () => add("download") },
        ]}
      />

      {/* zh modal with no actions */}
      <ToneActionSheet
        testID="as-zh"
        open={zh()}
        onClose={() => {
          add("close:zh");
          zh.set(false);
        }}
        title="节点操作"
        description="HKG-01"
        locale="zh-CN"
        actions={[]}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ActionSheetFixture />
  </Window>
));
