import { signal, Text, token, View } from "nsh";
import { ToneHoverHighlight, type ToneHoverHighlightItem, type ToneHoverHighlightIcon, type ToneIconName } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

const FOLDER_ICONS = new Map<string, ToneIconName>([
  ["inbox", "bell"],
  ["sent", "send"],
  ["drafts", "file-text"],
  ["starred", "heart"],
  ["archive", "folder"],
  ["trash", "trash"],
]);

const folderItems = (): ToneHoverHighlightItem[] =>
  [
    ["inbox", "Inbox", "12"],
    ["sent", "Sent", "4"],
    ["drafts", "Drafts", "2"],
    ["starred", "Starred", ""],
    ["archive", "Archive", "99+"],
    ["trash", "Trash", ""],
  ].map(([id, label, meta]) => ({
    id,
    label,
    meta: meta || undefined,
    icon: FOLDER_ICONS.get(id)!,
  }));

const TABS = ["overview", "activity", "settings"];
const tabItems = (): ToneHoverHighlightItem[] => [
  { id: "overview", label: "Overview", icon: "layers" },
  { id: "activity", label: "Activity", meta: "3", icon: "clock" },
  { id: "settings", label: "Settings", icon: "settings" },
];

/**
 * Gallery demo for `hover-highlight` (ToneHoverHighlight): an interactive
 * sidebar listbox with a shared spring highlight, a menu card with shortcuts,
 * and a horizontal tab group — all wired to a live status line.
 */
export function HoverHighlightDemo() {
  const active = signal("inbox");
  const tab = signal("activity");
  const log = signal("Hover a row · press to select · arrows move focus");

  return (
    <View testID="demo-hh-wrap" style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View
          testID="demo-hh-list-card"
          style={{
            width: 236,
            padding: 6,
            backgroundColor: card(),
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
          }}
        >
          <ToneHoverHighlight
            testID="demo-hh-list"
            role="listbox"
            ariaLabel="Mail folders"
            items={folderItems()}
            activeId={active()}
            onSelect={(id) => {
              active.set(id);
              log.set(`Folder selected: ${id}`);
            }}
          />
        </View>
        <View
          testID="demo-hh-menu-card"
          style={{
            width: 236,
            padding: 6,
            backgroundColor: card(),
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
          }}
        >
          <ToneHoverHighlight
            testID="demo-hh-menu"
            role="menu"
            ariaLabel="Account menu"
            activeId="preferences"
            items={[
              { id: "profile", label: "Notifications", meta: "Ctrl+N", icon: "bell" },
              { id: "preferences", label: "Preferences", meta: "Ctrl+,", icon: "settings" },
              { id: "signout", label: "Sign out", icon: "lock" },
            ]}
            onSelect={(id) => log.set(`Menu action: ${id}`)}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneHoverHighlight
          testID="demo-hh-tabs"
          role="group"
          orientation="horizontal"
          ariaLabel="View switcher"
          items={tabItems()}
          activeId={tab()}
          onSelect={(id) => {
            tab.set(id);
            log.set(`View selected: ${id}`);
          }}
        />
        <ToneHoverHighlight
          testID="demo-hh-rtl"
          role="group"
          orientation="horizontal"
          ariaLabel="RTL switcher"
          locale="ar"
          activeId="one"
          items={[
            { id: "one", label: "One" },
            { id: "two", label: "Two" },
            { id: "three", label: "Three" },
          ]}
          onSelect={(id) => log.set(`RTL selected: ${id}`)}
        />
      </View>
      <Text testID="demo-hh-status" style={{ fontSize: 12, color: muted() }}>
        <Text style={{ fontSize: 12, color: ink() }}>{log()}</Text>
        {` · active ${active()} · tab ${tab()}`}
      </Text>
    </View>
  );
}
