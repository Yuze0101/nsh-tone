import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSidebarNav, type ToneSidebarNavGroup } from "nsh-tone";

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

const CUSTOM_GROUPS: ReadonlyArray<ToneSidebarNavGroup> = [
  {
    items: [
      {
        id: "doc",
        label: "Docs",
        icon: (
          <Text testID="sn-custom-icon" style={{ fontSize: 12 }}>
            A
          </Text>
        ),
      },
    ],
  },
];

function SidebarNavFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const basicActive = signal("inbox");
  const basicLog = signal("none");
  const nestedActive = signal("mobile");
  const nestedLog = signal("none");
  const collapsedActive = signal("inbox");
  const collapsedLog = signal("none");
  const zhActive = signal("members");
  const rtlActive = signal("inbox");
  const muted = () => String(token("tone-ink-muted"));
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 18, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Sidebar nav fixtures</Text>
      <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Text>toggle scheme</Text>
      </View>

      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 20 }}>
        <View style={{ width: 240 }}>
          <ToneSidebarNav
            testID="sn-basic"
            groups={GROUPS}
            activeId={basicActive()}
            onSelect={(id) => {
              basicActive.set(id);
              basicLog.set(`select ${id}`);
            }}
          />
        </View>
        <View style={{ width: 60 }}>
          <ToneSidebarNav
            testID="sn-collapsed"
            groups={GROUPS}
            activeId={collapsedActive()}
            collapsed
            onSelect={(id) => {
              collapsedActive.set(id);
              collapsedLog.set(`select ${id}`);
            }}
          />
        </View>
        <View style={{ width: 240 }}>
          <ToneSidebarNav
            testID="sn-nested"
            groups={GROUPS}
            activeId={nestedActive()}
            onSelect={(id) => {
              nestedActive.set(id);
              nestedLog.set(`select ${id}`);
            }}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View
          testID="sn-activate-website"
          role="button"
          focusable
          onPress={() => {
            nestedActive.set("website");
            nestedLog.set("activate website");
          }}
          style={{ padding: 6 }}
        >
          <Text>activate website</Text>
        </View>
        <View
          testID="sn-activate-mobile"
          role="button"
          focusable
          onPress={() => {
            nestedActive.set("mobile");
            nestedLog.set("activate mobile");
          }}
          style={{ padding: 6 }}
        >
          <Text>activate mobile</Text>
        </View>
      </View>
      <Text testID="sn-basic-status" style={{ fontSize: 12, color: muted() }}>{`active ${basicActive()} · log ${basicLog()}`}</Text>
      <Text testID="sn-nested-status" style={{ fontSize: 12, color: muted() }}>{`active ${nestedActive()} · log ${nestedLog()}`}</Text>
      <Text testID="sn-collapsed-status" style={{ fontSize: 12, color: muted() }}>{`active ${collapsedActive()} · log ${collapsedLog()}`}</Text>

      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 20 }}>
        <View style={{ width: 240 }}>
          <ToneSidebarNav
            testID="sn-zh"
            groups={GROUPS}
            activeId={zhActive()}
            locale="zh-CN"
            onSelect={(id) => zhActive.set(id)}
          />
        </View>
        <View style={{ width: 240 }}>
          <ToneSidebarNav
            testID="sn-rtl"
            groups={GROUPS}
            activeId={rtlActive()}
            locale="ar"
            ariaLabel="التنقل الجانبي"
            onSelect={(id) => rtlActive.set(id)}
          />
        </View>
        <View style={{ width: 200 }}>
          <ToneSidebarNav
            testID="sn-custom"
            groups={CUSTOM_GROUPS}
            activeId="doc"
            onSelect={() => undefined}
          />
        </View>
      </View>

      <Text testID="fixture-muted" style={{ fontSize: 12, color: muted() }}>sidebar nav fixture ready</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SidebarNavFixture />
  </Window>
));
