import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneDescriptions } from "nsh-tone";

function DescriptionsNarrow() {
  return (
    <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneDescriptions
        testID="de-narrow"
        title="Narrow metadata"
        columns={2}
        items={[
          { id: "version", label: "Version", value: "v3.4.2", mono: true, copyable: true },
          { id: "region", label: "Region", value: "cn-east-1", mono: true },
          { id: "domain", label: "Domain", value: "handbook.tonenote.app", span: "full", mono: true, copyable: true },
        ]}
      />
      <ToneDescriptions
        testID="de-narrow-horizontal"
        title="Narrow horizontal"
        layout="horizontal"
        columns={2}
        items={[
          { id: "channel", label: "Channel", value: "stable" },
          {
            id: "notes",
            label: "Long release notes label",
            value: "Workspaces exceeding the per-minute request budget receive HTTP 429 responses.",
            span: "full",
          },
        ]}
      />
      <Text testID="de-narrow-caption" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        narrow descriptions fixture
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DescriptionsNarrow />
  </Window>
));
