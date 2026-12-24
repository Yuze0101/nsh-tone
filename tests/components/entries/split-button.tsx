import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneSplitButton, type ToneMenuItem } from "nsh-tone";

function SplitButtonFixture() {
  const events = signal("none");
  const picked = signal("none");
  const ctlEvents = signal("none");
  const ctlOpen = signal(false);
  const sidebar = signal(true);
  const sort = signal("name");
  const append = (sig: ReturnType<typeof signal<string>>, entry: string) =>
    sig.set(sig() === "none" ? entry : `${sig()}|${entry}`);
  const log = (entry: string) => append(events, entry);

  const saveItems = (): ToneMenuItem[] => [
    { id: "save", label: "Save", icon: "check", shortcut: "⌘S", onSelect: () => picked.set("save") },
    { id: "save-as", label: "Save as…", icon: "folder", shortcut: "⇧⌘S", onSelect: () => picked.set("save-as") },
    { type: "separator" },
    { id: "download", label: "Download", icon: "download", shortcut: "⌘D", onSelect: () => picked.set("download") },
    { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => picked.set("delete") },
    { id: "archive", label: "Archive", icon: "lock", disabled: true },
  ];
  const viewItems = (): ToneMenuItem[] => [
    { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: () => { sidebar.set(!sidebar()); picked.set(`sidebar ${sidebar()}`); } },
    { type: "separator" },
    { id: "sort-label", type: "label", label: "Sort by" },
    { id: "sort-name", type: "radio", label: "Name", checked: sort() === "name", onSelect: () => { sort.set("name"); picked.set("sort name"); } },
    { id: "sort-date", type: "radio", label: "Date modified", checked: sort() === "date", onSelect: () => { sort.set("date"); picked.set("sort date"); } },
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text>SplitButton fixtures</Text>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <ToneSplitButton
          testID="sb-primary"
          label="Save changes"
          icon="check"
          items={saveItems()}
          onPress={() => log("press")}
          onSelect={(item) => log(`select:${item.id}`)}
          onOpenChange={(e) => log(`open:${e.open}:${e.reason}`)}
        />
        <ToneSplitButton
          testID="sb-secondary"
          label="Export"
          icon="download"
          variant="secondary"
          size="sm"
          items={[{ id: "pdf", label: "PDF", onSelect: () => picked.set("pdf") }]}
          onPress={() => log("export")}
        />
        <ToneSplitButton
          testID="sb-accent"
          label="Publish"
          icon="upload"
          variant="accent"
          size="lg"
          items={[{ id: "now", label: "Publish now", onSelect: () => picked.set("now") }]}
          onPress={() => log("publish")}
        />
        <ToneSplitButton
          testID="sb-ghost"
          label="More"
          variant="ghost"
          size="xs"
          items={[{ id: "one", label: "One" }]}
          onPress={() => log("more")}
        />
        <ToneSplitButton
          testID="sb-danger"
          label="Delete"
          icon="trash"
          variant="destructive"
          items={[{ id: "confirm", label: "Delete permanently", destructive: true, onSelect: () => picked.set("gone") }]}
          onPress={() => log("delete")}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <ToneSplitButton testID="sb-disabled" label="Locked" disabled items={[{ id: "noop", label: "Noop" }]} onPress={() => log("locked-press")} onSelect={() => log("locked-select")} />
        <ToneSplitButton testID="sb-menu-locked" label="Action" menuDisabled items={[{ id: "noop", label: "Noop" }]} onPress={() => log("action")} />
        <ToneSplitButton testID="sb-loading" label="Deploy" loading items={[{ id: "retry", label: "Retry deploy", onSelect: () => picked.set("retry") }]} onPress={() => log("deploy")} />
        <ToneSplitButton testID="sb-options" label="View" variant="secondary" items={viewItems()} onPress={() => log("view")} onSelect={(item) => log(`view:${item.id}`)} />
        <ToneSplitButton
          testID="sb-ctl"
          label="Controlled"
          variant="secondary"
          open={ctlOpen()}
          items={[{ id: "alpha", label: "Alpha", onSelect: () => picked.set("alpha") }]}
          onOpenChange={(e) => {
            ctlOpen.set(e.open);
            append(ctlEvents, `${e.open}:${e.reason}`);
          }}
        />
        <ToneButton testID="sb-ctl-toggle" label="Toggle controlled" size="sm" variant="ghost" onPress={() => ctlOpen.set(!ctlOpen())} />
      </View>
      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
        <Text testID="sb-events">{events()}</Text>
        <Text testID="sb-picked">{picked()}</Text>
        <Text testID="sb-ctl-events">{ctlEvents()}</Text>
        <Text testID="sb-state">{`Sidebar ${sidebar()} Sort ${sort()}`}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><SplitButtonFixture /></Window>);
