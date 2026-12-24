import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneDropdownMenu, type ToneMenuItem } from "nsh-tone";

/**
 * Gallery demo for `dropdown-menu` (ToneDropdownMenu): a trigger opening a
 * Tone menu with actions/shortcuts, a disabled row, a destructive row,
 * group label, keep-open checkbox settings and single-choice radio rows.
 */
export function DropdownDemo(props: { initialOpen?: boolean } = {}) {
  const open = signal(!!props.initialOpen);
  const note = signal(props.initialOpen ? "Open (triggerPress)" : "ToneDropdownMenu · actions · checkable");
  const sidebar = signal(true);
  const minimap = signal(false);
  const sort = signal("name");
  const items = (): ToneMenuItem[] => [
    { id: "new", label: "New file", icon: "plus", shortcut: "⌘N", onSelect: () => note.set("Created new file") },
    { id: "open", label: "Open…", icon: "folder", shortcut: "⌘O", onSelect: () => note.set("Opened file") },
    { id: "paste", label: "Paste", icon: "copy", shortcut: "⌘V", disabled: true },
    { type: "separator" },
    {
      id: "sidebar",
      type: "checkbox",
      label: "Show sidebar",
      checked: sidebar(),
      keepOpen: true,
      onSelect: () => {
        sidebar.set(!sidebar());
        note.set(sidebar() ? "Sidebar shown" : "Sidebar hidden");
      },
    },
    {
      id: "minimap",
      type: "checkbox",
      label: "Show minimap",
      checked: minimap(),
      keepOpen: true,
      onSelect: () => {
        minimap.set(!minimap());
        note.set(minimap() ? "Minimap shown" : "Minimap hidden");
      },
    },
    { type: "separator" },
    { id: "sort-label", type: "label", label: "Sort by" },
    {
      id: "sort-name",
      type: "radio",
      label: "Name",
      checked: sort() === "name",
      onSelect: () => {
        sort.set("name");
        note.set("Sorted by name");
      },
    },
    {
      id: "sort-date",
      type: "radio",
      label: "Date modified",
      checked: sort() === "date",
      onSelect: () => {
        sort.set("date");
        note.set("Sorted by date");
      },
    },
    { type: "separator" },
    { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => note.set("Deleted") },
  ];
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <ToneDropdownMenu
        testID="demo-dropdown"
        trigger={<ToneButton testID="demo-dropdown-trigger" size="sm" variant="secondary" label="Actions" />}
        open={open()}
        items={items()}
        onOpenChange={(e) => {
          open.set(e.open);
          if (!e.open && e.reason === "cancel") note.set("Dismissed");
        }}
      />
      <Text testID="demo-dropdown-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {note()}
      </Text>
    </View>
  );
}
