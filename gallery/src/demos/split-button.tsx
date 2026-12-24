import { signal, Text, View, token } from "nsh";
import { ToneSplitButton } from "nsh-tone";
import type { ToneMenuItem } from "nsh-tone";

/**
 * Gallery demo for `split-button` (ToneSplitButton): a primary split save
 * action with a popup menu of actions, shortcuts and a destructive row, plus
 * a secondary publish split button.
 */
export function SplitButtonDemo() {
  const status = signal("Ready");
  const saveItems = (): ToneMenuItem[] => [
    { id: "save", label: "Save", icon: "check", shortcut: "⌘S" },
    { id: "save-as", label: "Save as…", icon: "folder", shortcut: "⇧⌘S" },
    { type: "separator" },
    { id: "export", label: "Export PDF", icon: "download" },
    { id: "delete", label: "Delete draft", icon: "trash", destructive: true },
  ];
  const publishItems = (): ToneMenuItem[] => [
    { id: "now", label: "Publish now", icon: "upload" },
    { id: "schedule", label: "Schedule…", icon: "calendar" },
    { type: "separator" },
    { id: "discard", label: "Discard changes", destructive: true },
  ];
  return (
    <View testID="demo-split-button" style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <ToneSplitButton
          testID="demo-split-save"
          label="Save changes"
          icon="check"
          items={saveItems()}
          onPress={() => status.set("Pressed: Save changes")}
          onSelect={(item) => status.set(`Menu: ${item.label}`)}
        />
        <ToneSplitButton
          testID="demo-split-publish"
          label="Publish"
          icon="upload"
          variant="secondary"
          items={publishItems()}
          onPress={() => status.set("Pressed: Publish")}
          onSelect={(item) => status.set(`Menu: ${item.label}`)}
        />
        <Text testID="demo-split-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
          {status()}
        </Text>
      </View>
    </View>
  );
}
