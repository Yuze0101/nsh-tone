import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSidebarNav, type ToneSidebarNavGroup } from "nsh-tone";

const GROUPS: ReadonlyArray<ToneSidebarNavGroup> = [
  {
    label: "Workspace",
    items: [
      { id: "inbox", label: "Inbox with a very long navigation label that should truncate", icon: "bell", badge: 12 },
      {
        id: "projects",
        label: "Projects",
        icon: "layers",
        children: [
          { id: "website", label: "Website" },
          { id: "mobile", label: "Mobile applications", badge: 3 },
        ],
      },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
  },
];

function SidebarNavNarrowFixture() {
  const active = signal("mobile");
  return (
    <View testID="narrow-root" style={{ flex: 1, padding: 16, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>narrow sidebar nav fixture</Text>
      <ToneSidebarNav
        testID="sn-narrow"
        groups={GROUPS}
        activeId={active()}
        onSelect={(id) => active.set(id)}
      />
      <Text testID="sn-narrow-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`active ${active()}`}
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SidebarNavNarrowFixture />
  </Window>
));
