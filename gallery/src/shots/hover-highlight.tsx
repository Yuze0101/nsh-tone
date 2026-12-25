import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneHoverHighlight, toneFontFamily, type ToneHoverHighlightItem } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

const noop = () => {};

const FOLDER_ITEMS: ToneHoverHighlightItem[] = [
  { id: "inbox", label: "Inbox", meta: "12", icon: "bell" },
  { id: "sent", label: "Sent", meta: "4", icon: "send" },
  { id: "drafts", label: "Drafts", meta: "2", icon: "file-text" },
  { id: "starred", label: "Starred", icon: "heart" },
  { id: "archive", label: "Archive", meta: "99+", icon: "folder" },
  { id: "trash", label: "Trash", meta: "0", icon: "trash" },
];

const MENU_ITEMS: ToneHoverHighlightItem[] = [
  { id: "notifications", label: "Notifications", meta: "Ctrl+N", icon: "bell" },
  { id: "preferences", label: "Preferences", meta: "Ctrl+,", icon: "settings" },
  { id: "help", label: "Help & support", meta: "F1", icon: "info" },
  { id: "signout", label: "Sign out", icon: "lock" },
];

const TAB_ITEMS: ToneHoverHighlightItem[] = [
  { id: "overview", label: "Overview", icon: "layers" },
  { id: "activity", label: "Activity", meta: "3", icon: "clock" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const RTL_ITEMS: ToneHoverHighlightItem[] = [
  { id: "one", label: "One" },
  { id: "two", label: "Two" },
  { id: "three", label: "Three" },
];

const cardStyle = () => ({
  padding: 6,
  backgroundColor: card(),
  borderRadius: 12,
  borderWidth: 1,
  borderColor: border(),
});

function HoverHighlightShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: ink(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneHoverHighlight
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: muted(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI shared hover highlight · listbox · menu · horizontal tabs · RTL · spring glide
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View testID="shot-hh-list-card" style={{ width: 350, ...cardStyle() }}>
          <ToneHoverHighlight
            testID="shot-hh-list"
            role="listbox"
            ariaLabel="Mail folders"
            activeId="inbox"
            items={FOLDER_ITEMS}
            onSelect={noop}
          />
        </View>
        <View style={{ width: 350, gap: 12 }}>
          <View testID="shot-hh-menu-card" style={cardStyle()}>
            <ToneHoverHighlight
              testID="shot-hh-menu"
              role="menu"
              ariaLabel="Account menu"
              activeId="preferences"
              items={MENU_ITEMS}
              onSelect={noop}
            />
          </View>
          <View testID="shot-hh-tabs-card" style={cardStyle()}>
            <ToneHoverHighlight
              testID="shot-hh-tabs"
              role="group"
              orientation="horizontal"
              ariaLabel="View switcher"
              activeId="activity"
              items={TAB_ITEMS}
              onSelect={noop}
            />
          </View>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View testID="shot-hh-rtl-card" style={{ width: 350, ...cardStyle() }}>
          <ToneHoverHighlight
            testID="shot-hh-rtl"
            role="group"
            orientation="horizontal"
            ariaLabel="RTL switcher"
            locale="ar"
            activeId="one"
            items={RTL_ITEMS}
            onSelect={noop}
          />
        </View>
        <View
          testID="shot-hh-plain-card"
          style={{ width: 350, ...cardStyle() }}
        >
          <ToneHoverHighlight
            testID="shot-hh-plain"
            role="menu"
            ariaLabel="View menu"
            items={[
              { id: "grid", label: "Grid view", meta: "Ctrl+1" },
              { id: "list", label: "List view", meta: "Ctrl+2" },
              { id: "board", label: "Board view", meta: "Ctrl+3" },
            ]}
            onSelect={noop}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <HoverHighlightShot />
  </Window>
));
