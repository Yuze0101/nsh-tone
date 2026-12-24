import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSidebarNav, toneFontFamily, type ToneSidebarNavGroup } from "nsh-tone";

const GROUPS: ReadonlyArray<ToneSidebarNavGroup> = [
  {
    label: "Workspace",
    items: [
      { id: "inbox", label: "Inbox", icon: "bell", badge: 4 },
      {
        id: "projects",
        label: "Projects",
        icon: "layers",
        children: [
          { id: "website", label: "Website" },
          { id: "mobile", label: "Mobile", badge: 2 },
        ],
      },
      { id: "members", label: "Members", icon: "heart" },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
  },
  {
    label: "Manage",
    items: [
      { id: "billing", label: "Billing", icon: "file-text", badge: "Pro" },
      { id: "audit", label: "Audit log", icon: "shield-check" },
    ],
  },
];

function SidebarNavShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneSidebarNav
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI sidebar navigation · groups · badges · collapsible submenu · collapsed rail
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View
          style={{
            width: 230,
            padding: 8,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            backgroundColor: String(token("tone-bg-surface")),
          }}
        >
          <ToneSidebarNav testID="shot-sn-expanded" groups={GROUPS} activeId="inbox" onSelect={() => undefined} />
        </View>
        <View
          style={{
            width: 76,
            padding: 8,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            backgroundColor: String(token("tone-bg-surface")),
          }}
        >
          <ToneSidebarNav
            testID="shot-sn-collapsed"
            groups={GROUPS}
            activeId="inbox"
            collapsed
            onSelect={() => undefined}
          />
        </View>
        <View
          style={{
            width: 230,
            padding: 8,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            backgroundColor: String(token("tone-bg-surface")),
          }}
        >
          <ToneSidebarNav
            testID="shot-sn-nested"
            groups={[
              {
                label: "Workspace",
                items: [
                  { id: "inbox", label: "Inbox", icon: "bell", badge: 4 },
                  {
                    id: "projects",
                    label: "Projects",
                    icon: "layers",
                    children: [
                      { id: "website", label: "Website" },
                      { id: "mobile", label: "Mobile", badge: 2 },
                    ],
                  },
                  { id: "members", label: "Members", icon: "heart" },
                ],
              },
            ]}
            activeId="mobile"
            onSelect={() => undefined}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SidebarNavShot />
  </Window>
));
