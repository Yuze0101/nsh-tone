import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneCommandDialog, type ToneCommandItem } from "nsh-tone";

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

function CommandDialogFixture() {
  const open = signal(false);
  const log = signal("none");
  const pick = signal("none");
  const queryLog = signal("none");
  const runLog = signal("none");
  const add = (sig: any, line: string) => sig.set(append(sig(), line));
  const ink = String(token("tone-ink"));
  const muted = String(token("tone-ink-muted"));
  const border = String(token("tone-border"));
  const subtle = String(token("tone-bg-subtle"));

  const items = (): ToneCommandItem[] => [
    { id: "go-inbox", label: "Go to Inbox", icon: "folder", shortcut: "⌘1", keywords: ["mail"], group: "Go to", onSelect: () => add(runLog, "inbox") },
    { id: "go-drafts", label: "Go to Drafts", icon: "file-text", shortcut: "⌘2", group: "Go to", onSelect: () => add(runLog, "drafts") },
    { id: "go-archive", label: "Go to Archive", icon: "layers", shortcut: "⌘3", keywords: ["storage"], group: "Go to", onSelect: () => add(runLog, "archive") },
    { id: "go-sent", label: "Go to Sent", icon: "send", shortcut: "⌘4", group: "Go to", onSelect: () => add(runLog, "sent") },
    { id: "new-message", label: "New Message", icon: "plus", shortcut: "⌘N", keywords: ["compose", "write"], group: "Actions", onSelect: () => add(runLog, "new") },
    { id: "reply-all", label: "Reply All", icon: "arrow-right", shortcut: "⌘⇧R", group: "Actions", onSelect: () => add(runLog, "reply") },
    { id: "archive-conversation", label: "Archive Conversation", icon: "layers", shortcut: "⌘E", group: "Actions", onSelect: () => add(runLog, "archive-conversation") },
    { id: "star", label: "Star Conversation", icon: "heart", shortcut: "⌘⇧L", checked: true, group: "Actions", onSelect: () => add(runLog, "star") },
    { id: "export", label: "Export Mailbox", icon: "download", disabled: true, group: "Actions", onSelect: () => add(runLog, "export") },
    { id: "theme-dark", label: "Dark Appearance", icon: "sun-moon", hint: "Theme", keywords: ["night"], group: "Appearance", onSelect: () => add(runLog, "dark") },
    { id: "theme-light", label: "Light Appearance", icon: "sun-moon", hint: "Theme", keywords: ["day"], group: "Appearance", onSelect: () => add(runLog, "light") },
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title" style={{ fontSize: 18, fontWeight: 600, color: ink }}>
        Command dialog fixtures
      </Text>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <ToneButton
          testID="cmd-open"
          size="sm"
          label="Open palette"
          onPress={() => {
            open.set(true);
          }}
        />
        <ToneButton
          testID="cmd-scheme"
          size="sm"
          variant="ghost"
          label="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
        <View style={{ paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: border, backgroundColor: subtle }}>
          <Text style={{ fontSize: 13, color: muted }}>Behind the palette</Text>
        </View>
      </View>
      <Text testID="cmd-log">{`log:${log()}`}</Text>
      <Text testID="cmd-pick">{`pick:${pick()}`}</Text>
      <Text testID="cmd-query">{`query:${queryLog()}`}</Text>
      <Text testID="cmd-run">{`run:${runLog()}`}</Text>

      <ToneCommandDialog
        testID="cmd-palette"
        open={open()}
        items={items()}
        onOpenChange={(e) => {
          add(log, `${e.open}:${e.reason}`);
          open.set(e.open);
        }}
        onSelect={(item) => add(pick, item.id)}
        onQueryChange={(q) => queryLog.set(q)}
        onCancel={() => add(log, "cancel-attempt")}
      />
    </View>
  );
}

mount(() => <Window id="main"><CommandDialogFixture /></Window>);
