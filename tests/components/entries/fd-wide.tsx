import { mount, signal, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneFloatingDock, type ToneFloatingDockItem } from "nsh-tone";

export function FloatingDockWideFixture() {
  const active = signal("home");
  const items: ToneFloatingDockItem[] = [
    { id: "home", label: "Home", icon: "house" },
    { id: "explore", label: "Explore", icon: "compass", badge: true },
    { id: "alerts", label: "Alerts", icon: "bell", badge: 5 },
  ];
  return (
    <View testID="fdw-root" style={{ flex: 1, padding: 20, backgroundColor: String(token("tone-bg")), alignItems: "center", justifyContent: "flex-end" }}>
      <View testID="fdw-wrap" style={{ padding: 12, alignItems: "center" }}>
        <ToneFloatingDock
          testID="fdw-icons"
          showLabels={false}
          items={items}
          activeId={active()}
          onChange={(id) => active.set(id)}
        />
      </View>
      <View testID="fdw-wrap-labels" style={{ padding: 12, alignItems: "center" }}>
        <ToneFloatingDock
          testID="fdw-labels"
          items={items}
          activeId={active()}
          onChange={(id) => active.set(id)}
          searchable
          locale="zh"
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FloatingDockWideFixture />
  </Window>
));
