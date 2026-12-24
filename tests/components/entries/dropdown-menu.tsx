import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneDropdownMenu, type ToneMenuItem } from "nsh-tone";

function DropdownFixture() {
  const log = signal("none");
  const picked = signal("none");
  const outsidePress = signal(0);
  const sidebar = signal(true);
  const minimap = signal(false);
  const sort = signal("name");
  const note = (line: string) => log.set(line);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  const fileItems = (): ToneMenuItem[] => [
    { id: "new", label: "New", icon: "plus", shortcut: "⌘N", onSelect: () => picked.set("new") },
    { id: "open", label: "Open…", icon: "folder", shortcut: "⌘O", onSelect: () => picked.set("open") },
    { id: "paste", label: "Paste", icon: "copy", shortcut: "⌘V", disabled: true },
    { type: "separator" },
    { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => picked.set("delete") },
  ];

  const viewItems = (): ToneMenuItem[] => [
    { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: () => { sidebar.set(!sidebar()); picked.set(`sidebar ${sidebar()}`); } },
    { id: "minimap", type: "checkbox", label: "Show minimap", checked: minimap(), keepOpen: true, onSelect: () => { minimap.set(!minimap()); picked.set(`minimap ${minimap()}`); } },
    { type: "separator" },
    { id: "sort-label", type: "label", label: "Sort by" },
    { id: "sort-name", type: "radio", label: "Name", checked: sort() === "name", onSelect: () => { sort.set("name"); picked.set("sort name"); } },
    { id: "sort-date", type: "radio", label: "Date modified", checked: sort() === "date", onSelect: () => { sort.set("date"); picked.set("sort date"); } },
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 30, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Dropdown fixtures</Text>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <ToneDropdownMenu
          testID="menu-file"
          trigger={<ToneButton testID="menu-file-trigger" variant="secondary" label="File" />}
          items={fileItems()}
          onOpenChange={(e) => note(`file ${e.open} ${e.reason}`)}
        />
        <ToneDropdownMenu
          testID="menu-view"
          trigger={<ToneButton testID="menu-view-trigger" variant="secondary" label="View" />}
          items={viewItems()}
          onOpenChange={(e) => note(`view ${e.open} ${e.reason}`)}
        />
        <ToneButton testID="outside" label="Outside" onPress={() => outsidePress.set(outsidePress() + 1)} />
      </View>
      <Text testID="log">{`Log: ${log()}`}</Text>
      <Text testID="picked">{`Picked: ${picked()}`}</Text>
      <Text testID="outside-presses">{`Outside: ${outsidePress()}`}</Text>
      <Text testID="state">{`Sidebar ${sidebar()} Minimap ${minimap()} Sort ${sort()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><DropdownFixture /></Window>);
