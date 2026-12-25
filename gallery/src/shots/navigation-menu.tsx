import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneNavigationMenu, toneFontFamily, type ToneNavigationMenuItem } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const borderSubtle = () => String(token("tone-border-subtle"));

function NavigationMenuShot() {
  const items: ToneNavigationMenuItem[] = [
    {
      id: "system",
      label: "Styles",
      columns: 2,
      links: [
        {
          title: "Design Tokens",
          description: "Color, type and motion tokens",
          icon: "layers",
          badge: "v2",
        },
        { title: "Components", icon: "layers" },
        { title: "Motion", description: "Springs and durations" },
        { title: "Icons", badge: "41" },
      ],
    },
    {
      id: "resources",
      label: "Sync & Reports",
      links: [
        { title: "Revisions API", badge: "API", description: "/v1/docs/handbook-v3/revisions" },
        { title: "Q4 Release Notes", description: "/docs/2026-q4-release" },
      ],
    },
    { id: "releases", label: "v3.4" },
  ];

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
          ToneNavigationMenu
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI navigation · floating glass panel · hover pill spring · two-column link grid
        </Text>
      </View>
      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          overflow: "hidden",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 18,
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderColor: borderSubtle(),
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: ink(),
              fontFamily: toneFontFamily("system"),
            }}
          >
            Tone
          </Text>
          <ToneNavigationMenu
            testID="shot-nm"
            items={items}
            defaultOpenItemId="system"
            locale="en"
            accessibilityLabel="Styles navigation"
          />
        </View>
        <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 3 }}>
          <Text style={{ fontSize: 14, fontWeight: 500, color: ink() }}>Design Tokens</Text>
          <Text style={{ fontSize: 12, color: secondary() }}>
            Floating glass panel with a 460pt two-column link grid
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            gap: 3,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Hover pill</Text>
          <Text style={{ fontSize: 12, color: muted() }}>snappy spring 520 / 38 / 0.9 · selected trigger fill</Text>
        </View>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            gap: 3,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Panel motion</Text>
          <Text style={{ fontSize: 12, color: muted() }}>180ms enter from −4pt / 0.95 · 110ms exit · ±14pt content shift</Text>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <NavigationMenuShot />
  </Window>
));
