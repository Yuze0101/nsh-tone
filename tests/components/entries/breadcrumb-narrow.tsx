import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBreadcrumb } from "nsh-tone";

function BreadcrumbNarrowFixture() {
  return (
    <View testID="narrow-root" style={{ flex: 1, padding: 16, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>narrow breadcrumb fixture</Text>
      <ToneBreadcrumb
        testID="bc-narrow"
        items={[
          { label: "Workspace", href: "#ws" },
          { label: "Components", href: "#components" },
          { label: "Navigation", href: "#navigation" },
          { label: "Breadcrumb", href: "#breadcrumb" },
          { label: "A very long current page title that should truncate", href: "#current" },
        ]}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <BreadcrumbNarrowFixture />
  </Window>
));
