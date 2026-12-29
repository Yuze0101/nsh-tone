import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneHoverHighlight, type ToneHoverHighlightItemState } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

let isolatedMetaCalls = 0;

function HoverHighlightFixture() {
  const active = signal("inbox");
  const log = signal("none");

  const listItems = [
    { id: "inbox", label: "Inbox", meta: "12", icon: "bell" as const },
    { id: "sent", label: "Sent", meta: "4", icon: "send" as const },
    { id: "drafts", label: "Drafts", meta: "2", icon: "file-text" as const },
    { id: "starred", label: "Starred", icon: "heart" as const },
    { id: "archive", label: "Archive", meta: "99+", icon: "folder" as const },
    { id: "trash", label: "Trash", meta: (state: ToneHoverHighlightItemState) => (state.hovered ? "hovered" : "0"), icon: "trash" as const },
  ];

  const menuItems = [
    { id: "profile", label: "Profile", meta: "Ctrl+P" },
    { id: "preferences", label: "Preferences", meta: "Ctrl+," },
    { id: "help", label: <Text testID="hh-jsx-label">Help &amp; support</Text>, meta: <Text testID="hh-jsx-meta">F1</Text> },
    { id: "signout", label: "Sign out" },
  ];

  const tabItems = [
    { id: "overview", label: "Overview", icon: "layers" as const },
    { id: "activity", label: "Activity", icon: "clock" as const, meta: "3" },
    { id: "settings", label: "Settings", icon: "settings" as const },
  ];

  const rtlItems = [
    { id: "one", label: "One" },
    { id: "two", label: "Two" },
    { id: "three", label: "Three" },
  ];

  const isolatedItems = [
    {
      id: "first",
      label: "First isolated",
      meta: (state: ToneHoverHighlightItemState) => {
        void state.hovered;
        isolatedMetaCalls += 1;
        return "calls:" + isolatedMetaCalls;
      },
    },
    { id: "second", label: "Second isolated" },
  ];

  return (
    <View
      testID="root"
      style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <Text>HoverHighlight fixtures</Text>
        <View
          testID="hh-scheme"
          role="button"
          accessibilityLabel="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
          style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
        >
          <Text>Toggle scheme</Text>
        </View>
        <Text testID="hh-log">{log()}</Text>
        <Text testID="hh-active">{active()}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start" }}>
        <View style={{ width: 240, gap: 8 }}>
          <ToneHoverHighlight
            testID="hh-list"
            role="listbox"
            ariaLabel="Mail folders"
            items={listItems}
            activeId={active()}
            onSelect={(id) => {
              active.set(id);
              log.set(append(log(), `list:${id}`));
            }}
          />
        </View>
        <View style={{ width: 240, gap: 8 }}>
          <ToneHoverHighlight
            testID="hh-menu"
            role="menu"
            ariaLabel="Account menu"
            items={menuItems}
            onSelect={(id) => log.set(append(log(), `menu:${id}`))}
          />
        </View>
        <View style={{ width: 360, gap: 12 }}>
          <ToneHoverHighlight
            testID="hh-tabs"
            role="group"
            orientation="horizontal"
            ariaLabel="View switcher"
            items={tabItems}
            activeId="activity"
            onSelect={(id) => log.set(append(log(), `tabs:${id}`))}
          />
          <ToneHoverHighlight
            testID="hh-rtl"
            role="group"
            orientation="horizontal"
            ariaLabel="RTL switcher"
            locale="ar"
            items={rtlItems}
            activeId="one"
            onSelect={(id) => log.set(append(log(), `rtl:${id}`))}
          />
          <ToneHoverHighlight
            testID="hh-empty"
            role="listbox"
            ariaLabel="Empty list"
            items={[]}
            onSelect={(id) => log.set(append(log(), `empty:${id}`))}
          />
          <ToneHoverHighlight
            testID="hh-isolated"
            role="listbox"
            ariaLabel="Isolated rows"
            items={isolatedItems}
            onSelect={() => {}}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <HoverHighlightFixture />
  </Window>
));
