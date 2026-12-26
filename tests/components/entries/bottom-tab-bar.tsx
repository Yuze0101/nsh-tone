import { mount, Scroll, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBottomTabBar, type ToneBottomTabItem, ToneButton, ToneIcon } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const surface = () => String(token("tone-bg-surface"));
const bg = () => String(token("tone-bg"));
const strong = () => String(token("tone-border-strong"));

export function BottomTabBarFixture() {
  const active = signal("home");
  const staticActive = signal("explore");
  const fixedActive = signal("home");
  const locale = signal<"en" | "zh" | "ar">("en");
  const log = signal("none");
  const textKey = signal(0);
  const logChange = (id: string) => log.set(`tab:${id}`);
  const items: ToneBottomTabItem[] = [
    { id: "home", label: locale() === "zh" ? "首页" : locale() === "ar" ? "الرئيسية" : "Home", icon: "house" },
    { id: "explore", label: locale() === "zh" ? "发现" : locale() === "ar" ? "استكشاف" : "Explore", icon: "compass", badge: true },
    { id: "inbox", label: locale() === "zh" ? "消息" : locale() === "ar" ? "الرسائل" : "Inbox", icon: "message-square", badge: 12 },
    { id: "me", label: locale() === "zh" ? "我的" : locale() === "ar" ? "حسابي" : "Me", icon: "user" },
  ];
  const badgeItems: ToneBottomTabItem[] = [
    { id: "home", label: "Home", icon: <ToneIcon name="house" size={16} tint={muted()} /> },
    { id: "inbox", label: "Inbox", icon: "message-square", badge: 150 },
    { id: "explore", label: "Explore", icon: "compass", badge: 0 },
    { id: "me", label: "Me", icon: "user", badge: 3, disabled: true },
  ];

  return (
    <View testID="btb-root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: bg(), alignItems: "flex-start" }}>
      <Text testID="btb-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Bottom tab bar fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Text testID="btb-locale" role="button" focusable onPress={() => { locale.set(locale() === "en" ? "zh" : locale() === "zh" ? "ar" : "en"); textKey.set(textKey() + 1); }}>Locale</Text>
        <Text testID="btb-reset" role="button" focusable onPress={() => { active.set("home"); staticActive.set("explore"); fixedActive.set("home"); log.set("none"); }}>Reset</Text>
      </View>
      <Text testID="btb-log" style={{ fontSize: 12, color: muted() }}>{`log:${log()}`}</Text>
      <Text testID="btb-tick" style={{ fontSize: 0, color: muted() }}>{`${textKey()}`}</Text>

      {/* Sticky bar in a phone-sized scroll frame */}
      <View testID="btb-frame" style={{ width: 360, height: 300, borderRadius: 22, borderWidth: 1, borderColor: strong(), overflow: "hidden", backgroundColor: bg() }}>
        <Scroll testID="btb-scroll" bounces={false} style={{ height: 298 }}>
          <View>
            <View style={{ padding: 12, gap: 8 }}>
              {["Edge Overview", "Latency Budget", "Release 1.0", "Incidents", "Billing", "Members", "Regions", "Audit"].map((t) => (
                <View style={{ borderRadius: 14, backgroundColor: surface(), padding: 14 }}>
                  <Text style={{ fontSize: 14, color: ink() }}>{t}</Text>
                </View>
              ))}
            </View>
            <ToneBottomTabBar
              testID="btb-sticky"
              items={items}
              activeId={active()}
              onChange={(id) => { active.set(id); logChange(id); }}
              locale={locale()}
            />
          </View>
        </Scroll>
      </View>

      {/* Static bar standalone */}
      <View testID="btb-static-wrap" style={{ width: 400 }}>
        <ToneBottomTabBar
          testID="btb-static"
          position="static"
          items={badgeItems}
          activeId={staticActive()}
          onChange={(id) => { staticActive.set(id); logChange(`static:${id}`); }}
          ariaLabel="Sections"
        />
      </View>

      {/* Custom aria label + custom icon node + no items edge */}
      <View testID="btb-aria-wrap" style={{ width: 320 }}>
        <ToneBottomTabBar testID="btb-aria" position="static" items={badgeItems} activeId="explore" onChange={(id) => logChange(`aria:${id}`)} locale="zh" />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <BottomTabBarFixture />
  </Window>
));
