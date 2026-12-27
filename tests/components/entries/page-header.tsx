import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneBreadcrumb, ToneButton } from "nsh-tone";
import { TonePageHeader } from "nsh-tone";

const bg = () => String(token("tone-bg"));
const ink = () => String(token("tone-ink"));

function PageHeaderFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const log = signal("none");
  return (
    <View testID="ph-root" style={{ flex: 1, padding: 24, gap: 24, backgroundColor: bg() }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Page header fixtures</Text>
        <ToneButton testID="ph-scheme" size="sm" variant="ghost" label="Toggle scheme" onPress={scheme} />
      </View>

      <TonePageHeader
        testID="ph-main"
        breadcrumb={<ToneBreadcrumb testID="ph-crumbs" items={[{ label: "Workspace", href: "/" }, { label: "Releases" }]} />}
        title="Release history"
        status={<ToneBadge tone="success" label="Live" />}
        meta="Today 09:14 · 128 events"
        actions={
          <>
            <ToneButton testID="ph-secondary" size="sm" variant="secondary" label="Preview" onPress={() => log.set("preview")} />
            <ToneButton testID="ph-publish" size="sm" label="Publish revision" onPress={() => log.set("publish")} />
          </>
        }
      />

      <TonePageHeader
        testID="ph-plain"
        title="Billing"
        headingAs="h2"
        bordered={false}
        meta="3 plans"
      />

      <TonePageHeader
        testID="ph-narrow"
        viewportWidth={500}
        title="Invoices"
        status={<ToneBadge tone="neutral" label="Draft" />}
        meta="Updated today"
        actions={<ToneButton size="sm" label="New invoice" onPress={() => log.set("new")} />}
      />

      <Text testID="ph-log">{`log:${log()}`}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <PageHeaderFixture />
  </Window>
));
