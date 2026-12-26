import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBottomTabBar, type ToneBottomTabItem } from "nsh-tone";

export function BottomTabBarFixedFixture() {
  const active = signal("home");
  const items: ToneBottomTabItem[] = [
    { id: "home", label: "Home", icon: "house" },
    { id: "explore", label: "Explore", icon: "compass" },
    { id: "me", label: "Me", icon: "user" },
  ];
  return (
      <View testID="btb-fixed-root" style={{ flex: 1, padding: 20, backgroundColor: String(token("tone-bg")) }}>
        <Text testID="btb-fixed-title" style={{ fontSize: 14, color: String(token("tone-ink")) }}>Fixed dock fixture</Text>
        <Text testID="btb-fixed-log">{active()}</Text>
        <ToneBottomTabBar
          testID="btb-fixed"
          position="fixed"
          items={items}
          activeId={active()}
          onChange={(id) => active.set(id)}
        />
      </View>
  );
}

mount(() => (
  <Window id="main">
    <BottomTabBarFixedFixture />
  </Window>
));
