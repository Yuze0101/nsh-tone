import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSplitButton, toneFontFamily, type ToneMenuItem } from "nsh-tone";

const SAVE_ITEMS: ToneMenuItem[] = [
  { id: "save", label: "Save", icon: "check", shortcut: "⌘S" },
  { id: "save-as", label: "Save as…", icon: "folder", shortcut: "⇧⌘S" },
  { type: "separator" },
  { id: "download", label: "Download", icon: "download", shortcut: "⌘D" },
  { id: "delete", label: "Delete", icon: "trash", destructive: true },
  { id: "archive", label: "Archive", icon: "lock", disabled: true },
];
const PUBLISH_ITEMS: ToneMenuItem[] = [
  { id: "now", label: "Publish now", icon: "upload" },
  { id: "schedule", label: "Schedule…", icon: "calendar" },
];

function SplitButtonShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneSplitButton</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI split button · joined action + menu · 5 variants · xs / sm / md / lg · open menu
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start" }}>
        <View style={{ width: 200 }}>
          <ToneSplitButton testID="shot-sb-open" label="Save changes" icon="check" items={SAVE_ITEMS} defaultOpen />
        </View>
        <View style={{ flex: 1, gap: 10 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <ToneSplitButton label="Export" icon="download" variant="secondary" size="sm" items={PUBLISH_ITEMS} />
            <ToneSplitButton label="Publish" icon="upload" variant="accent" size="lg" items={PUBLISH_ITEMS} />
            <ToneSplitButton label="Delete" icon="trash" variant="destructive" size="md" items={PUBLISH_ITEMS} />
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <ToneSplitButton label="More" variant="ghost" size="xs" items={PUBLISH_ITEMS} />
            <ToneSplitButton label="Locked" disabled items={PUBLISH_ITEMS} />
            <ToneSplitButton label="Saving" loading items={PUBLISH_ITEMS} />
          </View>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
            Left half fires onPress; the chevron opens the Tone menu (aligned to the end), turning while open.
          </Text>
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><SplitButtonShot /></Window>);
