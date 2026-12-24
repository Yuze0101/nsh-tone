import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge } from "nsh-tone";

function BadgeFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 24, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Badge fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneBadge testID="badge-soft-success" tone="success" label="Active" />
        <ToneBadge testID="badge-soft-neutral" tone="neutral" label="Draft" />
        <ToneBadge testID="badge-soft-accent" tone="accent" label="New" />
        <ToneBadge testID="badge-soft-warning" tone="warning" label="Pending" />
        <ToneBadge testID="badge-soft-danger" tone="danger" label="Failed" />
        <ToneBadge testID="badge-soft-info" tone="info" label="Info" />
        <ToneBadge testID="badge-soft-ai" tone="ai" label="AI" />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneBadge testID="badge-solid-success" tone="success" variant="solid" label="Solid" />
        <ToneBadge testID="badge-solid-warning" tone="warning" variant="solid" label="Warn" />
        <ToneBadge testID="badge-solid-neutral" tone="neutral" variant="solid" label="Neutral" />
        <ToneBadge testID="badge-solid-danger" tone="danger" variant="solid" label="Danger" />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneBadge testID="badge-outline-success" tone="success" variant="outline" label="Outline" />
        <ToneBadge testID="badge-outline-neutral" tone="neutral" variant="outline" label="Outline" />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneBadge testID="badge-sm" size="sm" label="Small" />
        <ToneBadge testID="badge-md" size="md" label="Medium" />
        <ToneBadge testID="badge-lg" size="lg" label="Large" />
        <ToneBadge testID="badge-rounded" shape="rounded" label="Rounded" />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneBadge testID="badge-dot" tone="success" dot label="Online" />
        <ToneBadge testID="badge-dot-only" tone="danger" dot accessibilityLabel="Offline" />
        <ToneBadge testID="badge-icon" tone="ai" icon="cpu" label="Model" />
        <ToneBadge testID="badge-count" tone="danger" count={7} />
        <ToneBadge testID="badge-count-over" tone="neutral" count={120} max={99} />
        <ToneBadge testID="badge-count-custom" count={5} max={4} />
        <ToneBadge testID="badge-custom" tone="accent" variant="solid">
          <Text style={{ fontSize: 11, fontWeight: 600, color: String(token("tone-ink-on-accent")) }}>v1.3</Text>
        </ToneBadge>
        <ToneBadge testID="badge-styled" tone="info" label="Styled" style={{ borderWidth: 2 }} />
      </View>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><BadgeFixture /></Window>);
