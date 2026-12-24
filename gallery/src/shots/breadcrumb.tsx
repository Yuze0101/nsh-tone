import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBreadcrumb, toneFontFamily } from "nsh-tone";

const SIX = [
  { label: "Workspace", href: "#workspace" },
  { label: "Docs", href: "#docs" },
  { label: "Guides", href: "/guides" },
  { label: "API", href: "https://example.com/api" },
  { label: "Components", href: "/components" },
  { label: "Button" },
];

function BreadcrumbShot() {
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
          ToneBreadcrumb
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI trail navigation · links · current page · ellipsis collapse · custom separator
        </Text>
      </View>
      <View style={{ gap: 12, alignItems: "flex-start" }}>
        <ToneBreadcrumb
          testID="shot-bc-basic"
          items={[
            { label: "Workspace", href: "#workspace", icon: "folder" },
            { label: "Components", href: "#components", icon: "layers" },
            { label: "Guides" },
            { label: "Button" },
          ]}
        />
        <ToneBreadcrumb
          testID="shot-bc-md"
          size="md"
          items={[
            { label: "Docs", href: "#docs", icon: "file-text" },
            { label: "UI", href: "#ui" },
            { label: "Components", href: "#components" },
            { label: "Button" },
          ]}
        />
        <ToneBreadcrumb testID="shot-bc-collapsed" maxItems={4} items={SIX} />
        <ToneBreadcrumb
          testID="shot-bc-sep"
          items={[
            { label: "Docs", href: "#docs" },
            { label: "UI", href: "#ui" },
            { label: "Button" },
          ]}
          separator={<Text style={{ fontSize: 13, color: String(token("tone-ink-faint")), fontFamily: toneFontFamily("system") }}>/</Text>}
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <BreadcrumbShot />
  </Window>
));
