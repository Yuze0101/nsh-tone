import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneFloatingDock, type ToneFloatingDockItem, ToneButton, ToneIcon, ToneThemeScope } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const bg = () => String(token("tone-bg"));
const surface = () => String(token("tone-bg-surface"));

export function FloatingDockFixture() {
  const active = signal("home");
  const searchableActive = signal("home");
  const query = signal("");
  const open = signal(false);
  const changes = signal(0);
  const locale = signal<"en" | "zh" | "ar">("en");
  const log = signal("none");
  const zh = (): boolean => locale() === "zh";
  const items = (): ToneFloatingDockItem[] => [
    { id: "home", label: zh() ? "首页" : "Home", icon: "house" },
    { id: "explore", label: zh() ? "发现" : "Explore", icon: "compass" },
    { id: "alerts", label: zh() ? "通知" : "Alerts", icon: "bell", badge: true },
  ];
  const badgeItems: ToneFloatingDockItem[] = [
    { id: "home", label: "Home", icon: "house" },
    { id: "explore", label: "Explore", icon: "compass", badge: 12 },
    { id: "alerts", label: "Alerts", icon: "bell", badge: 150 },
    { id: "me", label: "Me", icon: "user", disabled: true },
  ];
  const customItems: ToneFloatingDockItem[] = [
    { id: "a", label: "Alpha", icon: <ToneIcon name="layers" size={16} tint={secondary()} />, badge: 0 },
    { id: "b", label: "Beta", icon: "zap", badge: 3 },
    { id: "c", label: "Gamma" },
  ];

  return (
    <View testID="fd-root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: bg(), alignItems: "flex-start" }}>
      <Text testID="fd-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Floating dock fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Text testID="fd-locale" role="button" focusable onPress={() => locale.set(locale() === "en" ? "zh" : locale() === "zh" ? "ar" : "en")}>Locale</Text>
        <Text testID="fd-open" role="button" focusable onPress={() => open.set(!open())}>Toggle search</Text>
        <Text testID="fd-clear" role="button" focusable onPress={() => { query.set(""); log.set("none"); }}>Clear</Text>
      </View>
      <Text testID="fd-log" style={{ fontSize: 12, color: muted() }}>{`log:${log()} active:${active()} query:${query()} open:${open()} changes:${changes()}`}</Text>

      {/* Plain dock with labels, locale and trailing action */}
      <View testID="fd-plain-wrap" style={{ width: 440, padding: 12, borderRadius: 18, backgroundColor: surface(), alignItems: "center" }}>
        <ToneFloatingDock
          testID="fd-plain"
          items={items()}
          activeId={active()}
          onChange={(id) => { active.set(id); changes.set(changes() + 1); log.set(`tab:${id}`); }}
          locale={locale()}
          trailingAction={<ToneButton testID="fd-trailing" size="sm" variant="secondary" label="New" onPress={() => log.set("trailing")} />}
        />
      </View>

      {/* Searchable dock: controlled query and controlled open */}
      <View testID="fd-search-wrap" style={{ width: 440, padding: 12, borderRadius: 18, backgroundColor: surface(), alignItems: "center" }}>
        <ToneFloatingDock
          testID="fd-search-dock"
          items={items()}
          activeId={searchableActive()}
          onChange={(id) => { searchableActive.set(id); log.set(`stab:${id}`); }}
          locale={locale()}
          searchable
          searchOpen={open()}
          onSearchOpenChange={(next) => { open.set(next); log.set(`open:${next}`); }}
          searchValue={query()}
          onSearchChange={(val) => { query.set(val); }}
        />
      </View>

      {/* Icon-only dock (tooltips) with badges and a disabled tab */}
      <View testID="fd-icons-wrap" style={{ width: 320, padding: 12, borderRadius: 18, backgroundColor: surface(), alignItems: "center" }}>
        <ToneFloatingDock
          testID="fd-icons"
          showLabels={false}
          items={badgeItems}
          activeId="explore"
          onChange={(id) => log.set(`icon:${id}`)}
          ariaLabel="Quick actions"
        />
      </View>

      {/* Custom icon node, default icon, badge 0, locale label, reduced motion search */}
      <View testID="fd-custom-wrap" style={{ width: 360, padding: 12, borderRadius: 18, backgroundColor: surface(), alignItems: "center" }}>
        <ToneFloatingDock
          testID="fd-custom"
          items={customItems}
          activeId="b"
          onChange={(id) => log.set(`custom:${id}`)}
          locale="zh"
          searchable
          searchPlaceholder="查找…"
        />
      </View>
      <ToneThemeScope motion="reduced">
        <View testID="fd-reduced-wrap" style={{ width: 360, padding: 12, borderRadius: 18, backgroundColor: surface(), alignItems: "center" }}>
          <ToneFloatingDock
            testID="fd-reduced"
            items={items()}
            activeId="alerts"
            onChange={(id) => log.set(`reduced:${id}`)}
            searchable
          />
        </View>
      </ToneThemeScope>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FloatingDockFixture />
  </Window>
));
