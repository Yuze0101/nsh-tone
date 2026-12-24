import { signal, Text, View, token } from "nsh";
import {
  ToneMenubar,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type ToneMenubarMenu,
} from "nsh-tone";

/**
 * Gallery demo for `menubar` (ToneMenubar): a File / Edit / Help menubar
 * strip whose popups carry Tone menu rows — actions with shortcuts, a
 * keep-open checkbox and a disabled item — reporting opens and outcomes in
 * the status line.
 */
export function MenubarDemo(props: { initialOpen?: boolean } = {}) {
  const note = signal(props.initialOpen ? "File menu open" : "ToneMenubar · File / Edit / Help");
  const sidebar = signal(true);
  const menus = (): ToneMenubarMenu[] => [
    {
      id: "file",
      label: "File",
      items: [
        { id: "new", label: "New document", icon: "plus", shortcut: "⌘N", onSelect: () => note.set("New document created") },
        { id: "open", label: "Open…", icon: "folder", shortcut: "⌘O", onSelect: () => note.set("Open dialog") },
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
        { id: "export", label: "Export", icon: "download", disabled: true },
      ],
    },
    {
      id: "edit",
      label: "Edit",
      items: [
        { id: "find", label: "Find", icon: "search", shortcut: "⌘F", onSelect: () => note.set("Find opened") },
        { id: "duplicate", label: "Duplicate", icon: "copy", shortcut: "⌘D", onSelect: () => note.set("Duplicated") },
      ],
    },
    {
      id: "help",
      label: "Help",
      items: [{ id: "docs", label: "Documentation", icon: "file-text", onSelect: () => note.set("Documentation opened") }],
    },
  ];
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Menubar 应用菜单栏</Text>
          <Text
            testID="demo-menubar-status"
            style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}
          >
            {note()}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          A desktop menubar: press or hover a title for its Tone menu — shortcuts, a keep-open checkbox and a disabled row.
        </Text>
        <ToneMenubar
          testID="demo-menubar"
          menus={menus()}
          defaultOpenMenuId={props.initialOpen ? "file" : undefined}
          onOpenChange={(e) => {
            if (e.open) note.set(`${e.menuId === "file" ? "File" : e.menuId === "edit" ? "Edit" : "Help"} menu open`);
            else if (e.reason !== "select") note.set("Menu closed");
          }}
        />
      </View>
    </View>
  );
}
