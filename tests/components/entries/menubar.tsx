import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneMenubar, type ToneMenubarMenu } from "nsh-tone";

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

function MenubarFixture() {
  const openLog = signal("none");
  const pickLog = signal("none");
  const runLog = signal("none");
  const offLog = signal("none");
  const sidebar = signal(true);
  const sort = signal("name");
  const add = (sig: any, line: string) => sig.set(append(sig(), line));
  const ink = String(token("tone-ink"));
  const muted = String(token("tone-ink-muted"));

  const menus = (): ToneMenubarMenu[] => [
    {
      id: "file",
      label: "File",
      items: [
        { id: "new", label: "New", icon: "plus", shortcut: "⌘N", onSelect: () => add(runLog, "new") },
        { id: "open", label: "Open…", icon: "folder", shortcut: "⌘O", onSelect: () => add(runLog, "open") },
        { type: "separator" },
        {
          id: "sidebar",
          type: "checkbox",
          label: "Show sidebar",
          checked: sidebar(),
          keepOpen: true,
          onSelect: () => {
            sidebar.set(!sidebar());
            add(runLog, `sidebar:${sidebar()}`);
          },
        },
        { type: "separator" },
        { id: "export", label: "Export", icon: "download", disabled: true },
        { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => add(runLog, "delete") },
      ],
    },
    {
      id: "edit",
      label: "Edit",
      items: [
        { id: "undo", label: "Undo", icon: "arrow-right", shortcut: "⌘Z", disabled: true },
        { id: "redo", label: "Redo", icon: "arrow-right", shortcut: "⌘⇧Z", onSelect: () => add(runLog, "redo") },
        { type: "separator" },
        { id: "sort-label", type: "label", label: "Sort by" },
        {
          id: "sort-name",
          type: "radio",
          label: "Name",
          checked: sort() === "name",
          onSelect: () => {
            sort.set("name");
            add(runLog, "sort:name");
          },
        },
        {
          id: "sort-date",
          type: "radio",
          label: "Date modified",
          checked: sort() === "date",
          onSelect: () => {
            sort.set("date");
            add(runLog, "sort:date");
          },
        },
      ],
    },
    { id: "view", label: "View", disabled: true, items: [{ id: "minimize", label: "Minimize" }] },
    {
      id: "help",
      label: "Help",
      items: [
        { id: "docs", label: "Documentation", icon: "file-text", onSelect: () => add(runLog, "docs") },
      ],
    },
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title" style={{ fontSize: 18, fontWeight: 600, color: ink }}>
        Menubar fixtures
      </Text>
      <ToneMenubar
        testID="mb"
        menus={menus()}
        defaultOpenMenuId="file"
        onOpenChange={(e) => add(openLog, `${e.menuId}:${e.open}:${e.reason}`)}
        onSelect={(menu, item) => add(pickLog, `${menu.id}/${item.id}`)}
      />
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <ToneButton testID="mb-outside" size="sm" variant="secondary" label="Outside" onPress={() => add(runLog, "outside")} />
        <ToneButton
          testID="mb-scheme"
          size="sm"
          variant="ghost"
          label="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
      </View>
      <ToneMenubar
        testID="mb-off"
        disabled
        accessibilityLabel="Window menu"
        menus={[{ id: "window", label: "Window", items: [{ id: "minimize", label: "Minimize", onSelect: () => add(offLog, "min") }] }]}
        onSelect={() => add(offLog, "off-select")}
      />
      <Text testID="mb-open-log">{`open:${openLog()}`}</Text>
      <Text testID="mb-pick-log">{`pick:${pickLog()}`}</Text>
      <Text testID="mb-run-log">{`run:${runLog()}`}</Text>
      <Text testID="mb-off-log">{`off:${offLog()}`}</Text>
      <Text style={{ fontSize: 12, color: muted }}>Menu bar fixture</Text>
    </View>
  );
}

mount(() => <Window id="main"><MenubarFixture /></Window>);
