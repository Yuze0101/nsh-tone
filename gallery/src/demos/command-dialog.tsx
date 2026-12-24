import { signal, Text, View, token } from "nsh";
import {
  ToneButton,
  ToneCommandDialog,
  ToneKbd,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type ToneCommandItem,
} from "nsh-tone";

/**
 * Gallery demo for `command-dialog` (ToneCommandDialog): a trigger that
 * opens the search-first command palette — grouped commands with icons,
 * hints and shortcuts, a keep-open-free action list, a destructive-free
 * appearance group — reporting the chosen command in the status line.
 */
export function CommandDialogDemo(props: { initialOpen?: boolean } = {}) {
  const open = signal(!!props.initialOpen);
  const note = signal(props.initialOpen ? "Command palette open" : "ToneCommandDialog · search · groups · keys");
  const items = (): ToneCommandItem[] => [
    { id: "go-inbox", label: "Go to Inbox", icon: "folder", shortcut: "⌘1", keywords: ["mail"], group: "Go to", onSelect: () => note.set("Inbox selected") },
    { id: "go-drafts", label: "Go to Drafts", icon: "file-text", shortcut: "⌘2", group: "Go to", onSelect: () => note.set("Drafts selected") },
    { id: "new-message", label: "New Message", icon: "plus", shortcut: "⌘N", keywords: ["compose", "write"], group: "Commands", onSelect: () => note.set("New message composed") },
    { id: "star", label: "Star Conversation", icon: "heart", shortcut: "⌘⇧L", checked: true, group: "Commands", onSelect: () => note.set("Starred conversation") },
    { id: "export", label: "Export Mailbox", icon: "download", disabled: true, group: "Commands" },
    { id: "theme-dark", label: "Dark Appearance", icon: "sun-moon", hint: "Theme", keywords: ["night"], group: "Commands", onSelect: () => note.set("Dark appearance selected") },
  ];
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>CommandDialog 命令面板</Text>
          <Text
            testID="demo-command-status"
            style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}
          >
            {note()}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Open the palette, type to filter grouped commands, move with the arrow keys and run with Return; Escape clears then closes.
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <ToneButton
            testID="demo-command-open"
            size="sm"
            variant="secondary"
            icon="search"
            label="Search commands"
            trailingIcon="chevron-right"
            onPress={() => {
              open.set(true);
              note.set("Command palette open");
            }}
          />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <ToneKbd keys={["⌘", "K"]} size="sm" />
            <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>to open</Text>
          </View>
        </View>
      </View>

      <ToneCommandDialog
        testID="demo-command"
        open={open()}
        items={items()}
        onOpenChange={(e) => {
          open.set(e.open);
          if (!e.open && e.reason === "cancel") note.set("Command dismissed");
          else if (!e.open && e.reason === "backdropPress") note.set("Command closed");
        }}
      />
    </View>
  );
}
