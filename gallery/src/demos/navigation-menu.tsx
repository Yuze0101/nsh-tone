import { signal, Text, token, View } from "nsh";
import { ToneNavigationMenu, type ToneNavigationMenuItem } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const borderSubtle = () => String(token("tone-border-subtle"));

/**
 * Gallery demo for `navigation-menu` (ToneNavigationMenu): a compact product
 * header with two dropdown groups and a plain release link; selecting any
 * entry reports the active target in a status row.
 */
export function NavigationMenuDemo() {
  const active = signal("Tokens");

  const items = (): ToneNavigationMenuItem[] => [
    {
      id: "system",
      label: "Styles",
      columns: 2,
      links: [
        { title: "Tokens", onSelect: () => active.set("Tokens") },
        { title: "Motion", badge: "spring", onSelect: () => active.set("Motion") },
        { title: "Icons", badge: "41", onSelect: () => active.set("Icons") },
        { title: "Overlay Glass", description: "Floating panels", onSelect: () => active.set("Overlay Glass") },
      ],
    },
    {
      id: "resources",
      label: "Sync & Reports",
      links: [
        {
          title: "Revisions API",
          badge: "API",
          description: "/v1/docs/handbook-v3/revisions",
          onSelect: () => active.set("Revisions API"),
        },
        {
          title: "Q4 Release Notes",
          description: "/docs/2026-q4-release",
          onSelect: () => active.set("Q4 Release Notes"),
        },
      ],
    },
    { id: "releases", label: "v3.4", onSelect: () => active.set("ToneNote v3.4.2") },
  ];

  return (
    <View testID="demo-nm-wrap" style={{ gap: 8 }}>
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
            justifyContent: "space-between",
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderColor: borderSubtle(),
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Tone</Text>
          <ToneNavigationMenu
            testID="demo-nm"
            items={items()}
            accessibilityLabel="Demo navigation"
            locale="en"
          />
        </View>
        <Text testID="demo-nm-status" style={{ paddingHorizontal: 14, paddingVertical: 10, fontSize: 13, fontWeight: 500, color: secondary() }}>
          {`Active: ${active()}`}
        </Text>
      </View>
      <Text style={{ fontSize: 12, color: muted() }}>
        Hover or press a trigger · two-column and single-column glass panels · hover pill spring
      </Text>
    </View>
  );
}
