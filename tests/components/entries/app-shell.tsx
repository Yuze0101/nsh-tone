import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton } from "nsh-tone";
import { ToneAppShell, type ToneBottomTabItem } from "nsh-tone";

const bg = () => String(token("tone-bg"));
const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));

function AppShellFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const log = signal("none");
  const inspOpen = signal(true);
  const inspTriggered = signal(0);
  const tab = signal("home");
  const sidebarTitle = signal("Workspace nav");
  const push = (entry: string) => log.set(entry);

  const tabs: ToneBottomTabItem[] = [
    { id: "home", label: "Home", icon: "house" },
    { id: "search", label: "Search", icon: "search" },
    { id: "me", label: "Me", icon: "user" },
  ];

  return (
    <View style={{ flex: 1, padding: 12, gap: 12, backgroundColor: bg() }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>App shell fixtures</Text>
        <ToneButton testID="as-scheme" size="sm" variant="ghost" label="Toggle scheme" onPress={scheme} />
        <ToneButton
          testID="as-reopen"
          size="sm"
          variant="ghost"
          label="Reopen inspector"
          onPress={() => inspOpen.set(true)}
        />
        <ToneButton
          testID="as-collapse"
          size="sm"
          variant="ghost"
          label="Collapse sidebar"
          onPress={() => sidebarTitle.set(sidebarTitle() === "Workspace nav" ? "Collapsed sidebar" : "Workspace nav")}
        />
      </View>

      {/* Desktop shell: sidebar, header, main, inspector column (window width >= 1024) */}
      <View testID="as-desktop" style={{ width: 1200, height: 520 }}>
        <ToneAppShell
          testID="as-desk"
          contained
          forceMobile={false}
          sidebarHeader={<Text testID="as-desk-side-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Tone</Text>}
          sidebar={
            <View style={{ gap: 6 }}>
              <Text testID="as-desk-nav" style={{ fontSize: 13, color: ink() }}>Overview</Text>
              <Text style={{ fontSize: 13, color: muted() }}>Settings</Text>
            </View>
          }
          sidebarFooter={<Text style={{ fontSize: 12, color: muted() }}>v1.3</Text>}
          header={<Text testID="as-desk-header-text" style={{ fontSize: 14, fontWeight: 500, color: ink() }}>Overview</Text>}
          inspectorTitle="Details"
          inspector={<Text testID="as-desk-inspector-body" style={{ fontSize: 13, color: ink() }}>Inspector body</Text>}
          inspectorOpen={inspOpen()}
          onInspectorClose={() => {
            inspOpen.set(false);
            push("inspector-closed");
          }}
        >
          <View style={{ gap: 8 }}>
            <Text testID="as-desk-main-text" style={{ fontSize: 14, color: ink() }}>Main content</Text>
            <ToneButton testID="as-desk-action" size="sm" label="Run" onPress={() => push("run")} />
          </View>
        </ToneAppShell>
      </View>

      {/* Collapsed sidebar shell */}
      <View testID="as-collapsed-wrap" style={{ width: 900, height: 220 }}>
        <ToneAppShell
          testID="as-collapsed"
          contained
          forceMobile={false}
          sidebarCollapsed
          sidebar={<Text testID="as-collapsed-nav" style={{ fontSize: 13, color: ink() }}>O</Text>}
          header={<Text style={{ fontSize: 13, color: ink() }}>Collapsed</Text>}
        >
          <Text style={{ fontSize: 13, color: ink() }}>Body</Text>
        </ToneAppShell>
      </View>

      {/* Mobile shell: menu opens sidebar sheet, inspector opens right sheet, tabs */}
      <View testID="as-mobile-wrap" style={{ width: 420, height: 560 }}>
        <ToneAppShell
          testID="as-mob"
          contained
          forceMobile
          sidebarHeader={<Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Nav header</Text>}
          sidebar={<Text testID="as-mob-nav" style={{ fontSize: 13, color: ink() }}>Inbox</Text>}
          sidebarFooter={<Text style={{ fontSize: 12, color: muted() }}>Footer</Text>}
          mobileSidebarTitle="Navigation"
          mobileTitle="Dashboard"
          mobileSubtitle="Today"
          mobileTabs={tabs}
          activeMobileTabId={tab()}
          onMobileTabChange={(id) => {
            tab.set(id);
            push(`tab:${id}`);
          }}
          inspectorTitle="Inspector"
          inspector={<Text testID="as-mob-inspector-body" style={{ fontSize: 13, color: ink() }}>Mobile inspector body</Text>}
          onInspectorClose={() => push("mobile-inspector-closed")}
        >
          <Text testID="as-mob-main-text" style={{ fontSize: 14, color: ink() }}>Mobile main content</Text>
        </ToneAppShell>
      </View>

      {/* Mobile shell with back button and custom right slot */}
      <View testID="as-mobile-back-wrap" style={{ width: 420, height: 240 }}>
        <ToneAppShell
          testID="as-mob-back"
          contained
          forceMobile
          mobileTitle="Detail"
          onMobileBack={() => push("back")}
          mobileHeaderRight={<Text testID="as-mob-right-slot" style={{ fontSize: 12, color: muted() }}>More</Text>}
        >
          <Text style={{ fontSize: 13, color: ink() }}>Detail body</Text>
        </ToneAppShell>
      </View>

      <Text testID="as-log">{`log:${log()}`}</Text>
      <Text testID="as-tab">{`tab:${tab()}`}</Text>
      <Text testID="as-insp-trig">{`trig:${inspTriggered()}`}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AppShellFixture />
  </Window>
));
