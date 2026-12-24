import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneContextMenu, type ToneMenuItem } from "nsh-tone";

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

function ContextMenuFixture() {
  const fileLog = signal("none");
  const pick = signal("none");
  const pinLog = signal("none");
  const longLog = signal("none");
  const sheetLog = signal("none");
  const pin = signal(false);
  const sidebar = signal(true);
  const sort = signal("name");
  const add = (sig: any, line: string) => sig.set(append(sig(), line));
  const ink = String(token("tone-ink"));
  const muted = String(token("tone-ink-muted"));
  const border = String(token("tone-border"));
  const subtle = String(token("tone-bg-subtle"));

  const targetStyle = {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: border,
    backgroundColor: subtle,
  };

  const fileItems = (): ToneMenuItem[] => [
    { id: "open", label: "Open", icon: "folder", shortcut: "⌘O", onSelect: () => add(pick, "open") },
    { id: "duplicate", label: "Duplicate", icon: "copy", shortcut: "⌘D", onSelect: () => add(pick, "duplicate") },
    { id: "paste", label: "Paste", icon: "copy", shortcut: "⌘V", disabled: true, onSelect: () => add(pick, "paste") },
    { type: "separator" },
    {
      id: "sidebar",
      type: "checkbox",
      label: "Show sidebar",
      checked: sidebar(),
      keepOpen: true,
      onSelect: () => {
        sidebar.set(!sidebar());
        add(pick, `sidebar:${sidebar()}`);
      },
    },
    { id: "sort-label", type: "label", label: "Sort by" },
    {
      id: "sort-name",
      type: "radio",
      label: "Name",
      checked: sort() === "name",
      onSelect: () => {
        sort.set("name");
        add(pick, "sort:name");
      },
    },
    {
      id: "sort-date",
      type: "radio",
      label: "Date modified",
      checked: sort() === "date",
      onSelect: () => {
        sort.set("date");
        add(pick, "sort:date");
      },
    },
    { type: "separator" },
    { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => add(pick, "delete") },
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title" style={{ fontSize: 18, fontWeight: 600, color: ink }}>
        Context menu fixtures
      </Text>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <ToneContextMenu
          testID="cm-file"
          items={fileItems()}
          onOpenChange={(e) => add(fileLog, `${e.open}:${e.reason}`)}
          onSelect={(item) => add(pick, `picked:${item.id}`)}
          trigger={
            <View testID="cm-file-target" style={targetStyle}>
              <Text style={{ fontSize: 13, color: ink }}>Report.md</Text>
            </View>
          }
        />
        <ToneContextMenu
          testID="cm-pin"
          open={pin()}
          items={[
            { id: "share", label: "Share", icon: "send", onSelect: () => add(pinLog, "share") },
            { id: "remove", label: "Delete", icon: "trash", destructive: true, onSelect: () => add(pinLog, "delete") },
          ]}
          onOpenChange={(e) => {
            add(pinLog, `${e.open}:${e.reason}`);
            pin.set(e.open);
          }}
          trigger={
            <View testID="cm-pin-target" style={targetStyle}>
              <Text style={{ fontSize: 13, color: ink }}>Project notes</Text>
            </View>
          }
        />
        <ToneContextMenu
          testID="cm-off"
          disabled
          items={[{ id: "never", label: "Never", onSelect: () => add(pick, "never") }]}
          trigger={
            <View testID="cm-off-target" style={targetStyle}>
              <Text style={{ fontSize: 13, color: muted }}>Locked</Text>
            </View>
          }
        />
        <ToneContextMenu
          testID="cm-sheet"
          presentation="sheet"
          items={[
            { id: "rename", label: "Rename", icon: "copy", onSelect: () => add(sheetLog, "rename") },
            { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => add(sheetLog, "delete") },
          ]}
          onOpenChange={(e) => add(sheetLog, `${e.open}:${e.reason}`)}
          trigger={
            <View testID="cm-sheet-target" style={targetStyle}>
              <Text style={{ fontSize: 13, color: ink }}>Sheet target</Text>
            </View>
          }
        />
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <ToneContextMenu
          testID="cm-long"
          maxHeight={140}
          items={Array.from({ length: 18 }).map((_, i) => ({
            id: `item-${i + 1}`,
            label: `Row ${i + 1}`,
            shortcut: `⌥${i + 1}`,
            onSelect: () => add(longLog, `row:${i + 1}`),
          }))}
          onOpenChange={(e) => add(longLog, `${e.open}:${e.reason}`)}
          trigger={
            <View testID="cm-long-target" style={targetStyle}>
              <Text style={{ fontSize: 13, color: ink }}>Long menu</Text>
            </View>
          }
        />
        <ToneButton
          testID="cm-pin-toggle"
          size="sm"
          variant="secondary"
          label="Toggle pin"
          onPress={() => {
            pin.set(!pin());
            add(pinLog, `toggle:${pin()}`);
          }}
        />
        <ToneButton
          testID="cm-scheme"
          size="sm"
          variant="ghost"
          label="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
      </View>
      <Text testID="cm-file-log">{`file:${fileLog()}`}</Text>
      <Text testID="cm-pick">{`pick:${pick()}`}</Text>
      <Text testID="cm-pin-log">{`pin:${pinLog()}`}</Text>
      <Text testID="cm-long-log">{`long:${longLog()}`}</Text>
      <Text testID="cm-sheet-log">{`sheet:${sheetLog()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main"><ContextMenuFixture /></Window>);
