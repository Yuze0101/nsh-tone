import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneDescriptions, toneFontFamily } from "nsh-tone";

function DescriptionsShot() {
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
          ToneDescriptions
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI metadata grid · bordered / plain · densities · spans · copyable · horizontal
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View style={{ width: 348, gap: 12 }}>
          <ToneDescriptions
            testID="shot-de-main"
            title="Sync metadata"
            columns={1}
            locale="en"
            extra={<ToneButton testID="shot-de-refresh" size="xs" variant="secondary" label="Refresh" />}
            items={[
              { id: "version", label: "Version", value: "v3.4.2", mono: true, copyable: true },
              { id: "region", label: "Region", value: "cn-east-1", mono: true },
              { id: "domain", label: "Domain", value: "handbook.tonenote.app", mono: true, copyable: true },
            ]}
          />
          <ToneDescriptions
            testID="shot-de-compact"
            title="Compact"
            density="compact"
            columns={2}
            locale="en"
            items={[
              { id: "owner", label: "Owner", value: "Platform" },
              { id: "tier", label: "Tier", value: "Enterprise" },
            ]}
          />
        </View>
        <View style={{ width: 348, gap: 12 }}>
          <ToneDescriptions
            testID="shot-de-horizontal"
            title="Release"
            layout="horizontal"
            columns={1}
            locale="en"
            items={[
              { id: "channel", label: "Channel", value: "stable" },
              { id: "release", label: "Release", value: "2026.12", mono: true },
              { id: "notes", label: "Notes", value: "ETag responses keep polling cheap.", span: "full" },
            ]}
          />
          <ToneDescriptions
            testID="shot-de-plain"
            title="Plain grid"
            bordered={false}
            columns={2}
            locale="en"
            items={[
              { id: "owner", label: "Owner", value: "Platform" },
              { id: "tier", label: "Tier", value: "Enterprise" },
              { id: "since", label: "Since", value: "2024-03" },
              { id: "status", label: "Status", value: "Active" },
            ]}
          />
          <ToneDescriptions
            testID="shot-de-spacious"
            title="Spacious"
            density="spacious"
            columns={2}
            locale="en"
            items={[
              { id: "version", label: "Version", value: "v3.4.2", mono: true },
              { id: "region", label: "Region", value: "cn-east-1", mono: true },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DescriptionsShot />
  </Window>
));
