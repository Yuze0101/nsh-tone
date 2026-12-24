import { signal, Text, View, token } from "nsh";
import {
  ToneContextMenu,
  ToneIcon,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type ToneMenuItem,
} from "nsh-tone";

/**
 * Gallery demo for `context-menu` (ToneContextMenu): a file row that opens a
 * cursor-anchored menu (bottom sheet on touch) with actions, shortcuts, a
 * keep-open checkbox and a destructive row, reporting outcomes in the status
 * line.
 */
export function ContextMenuDemo(props: { initialOpen?: boolean } = {}) {
  const open = signal(!!props.initialOpen);
  const sidebar = signal(true);
  const note = signal(props.initialOpen ? "Context menu open" : "ToneContextMenu · right click or hold");
  const items = (): ToneMenuItem[] => [
    { id: "open", label: "Open", icon: "folder", shortcut: "⌘O", onSelect: () => note.set("Opened Report.md") },
    { id: "duplicate", label: "Duplicate", icon: "copy", shortcut: "⌘D", onSelect: () => note.set("Duplicated Report.md") },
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
    { type: "separator" },
    { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => note.set("Deleted Report.md") },
  ];
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>ContextMenu 右键菜单</Text>
          <Text
            testID="demo-context-status"
            style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}
          >
            {note()}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Right-click the file row (hold it on touch) for actions, shortcuts, a keep-open checkbox and a destructive item.
        </Text>
        <ToneContextMenu
          testID="demo-context"
          open={open()}
          items={items()}
          onOpenChange={(e) => {
            open.set(e.open);
            if (e.open) note.set("Context menu open");
            else if (e.reason === "cancel") note.set("Context dismissed");
            else if (e.reason === "pressOutside" || e.reason === "backdropPress") note.set("Context closed");
          }}
          trigger={
            <View
              testID="demo-context-target"
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                paddingHorizontal: 10,
                paddingVertical: 8,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: String(token("tone-border")),
                backgroundColor: String(token("tone-bg-subtle")),
              }}
            >
              <ToneIcon name="folder" size={16} tint={String(token("tone-ink-muted"))} />
              <View style={{ gap: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: 500, color: String(token("tone-ink")) }}>Report.md</Text>
                <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Right-click or hold</Text>
              </View>
            </View>
          }
        />
      </View>
    </View>
  );
}
