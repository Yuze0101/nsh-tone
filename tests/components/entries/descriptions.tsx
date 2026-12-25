import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneDescriptions, type ToneDescriptionItem } from "nsh-tone";

function DescriptionsFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const muted = () => String(token("tone-ink-muted"));
  const extraLog = signal("none");
  const mainItems: ReadonlyArray<ToneDescriptionItem> = [
    { id: "version", label: "Version", value: "v3.4.2", mono: true, copyable: true },
    { id: "region", label: "Region", value: "cn-east-1", mono: true },
    { id: "service", label: "Service", value: "Edge runtime", copyable: "runtime-svc" },
    { id: "checksum", label: "Checksum", value: "9f2a8c47e1b0", mono: true, copyable: true },
    { id: "domain", label: "Domain", value: "handbook.tonenote.app", span: "full", mono: true, copyable: true },
    { id: "empty", label: "Empty value", value: "" },
  ];
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Descriptions fixtures</Text>
      <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Text>toggle scheme</Text>
      </View>
      <Text testID="de-extra-log" style={{ fontSize: 12, color: muted() }}>{`extra ${extraLog()}`}</Text>

      <View style={{ gap: 12, width: 860 }}>
        <ToneDescriptions
          testID="de-main"
          title="Sync metadata"
          columns={2}
          items={mainItems}
          extra={
            <ToneButton
              testID="de-extra-btn"
              size="xs"
              variant="secondary"
              label="Refresh"
              onPress={() => extraLog.set("refresh")}
            />
          }
        />
        <ToneDescriptions
          testID="de-horizontal"
          title="Horizontal"
          layout="horizontal"
          columns={2}
          items={[
            { id: "release", label: "Release", value: "2026.12" },
            { id: "channel", label: "Channel", value: "stable" },
            {
              id: "notes",
              label: "Long release notes label",
              value: "Workspaces exceeding the per-minute request budget receive HTTP 429 responses.",
              span: "full",
            },
          ]}
        />
        <ToneDescriptions
          testID="de-compact"
          title="Compact"
          density="compact"
          columns={2}
          items={[
            { id: "a", label: "Alpha", value: "one" },
            { id: "b", label: "Beta", value: "two" },
          ]}
        />
        <ToneDescriptions
          testID="de-spacious"
          title="Spacious"
          density="spacious"
          columns={2}
          items={[
            { id: "a", label: "Alpha", value: "one" },
            { id: "b", label: "Beta", value: "two" },
          ]}
        />
        <ToneDescriptions
          testID="de-plain"
          title="Plain grid"
          bordered={false}
          columns={2}
          items={[
            { id: "owner", label: "Owner", value: "Platform" },
            { id: "tier", label: "Tier", value: "Enterprise" },
            { id: "since", label: "Since", value: "2024-03" },
            { id: "status", label: "Status", value: "Active" },
          ]}
        />
        <ToneDescriptions
          testID="de-minimal"
          bordered={false}
          columns={1}
          items={[
            { id: "a", label: "Alpha", value: "one" },
            { id: "b", label: "Beta", value: "two" },
          ]}
        />
        <ToneDescriptions
          testID="de-cols1"
          title="One column"
          columns={1}
          items={[
            { id: "a", label: "Alpha", value: "one" },
            { id: "b", label: "Beta", value: "two" },
          ]}
        />
        <ToneDescriptions
          testID="de-cols3"
          title="Three columns"
          columns={3}
          items={[
            { id: "a", label: "Alpha", value: "one" },
            { id: "b", label: "Beta", value: "two" },
            { id: "c", label: "Gamma", value: "three", span: 3 },
            { id: "d", label: "Delta", value: "four" },
            { id: "e", label: "Epsilon", value: "five", span: 2 },
            { id: "f", label: "Zeta", value: "six" },
          ]}
        />
        <ToneDescriptions
          testID="de-cols4"
          title="Four columns"
          columns={4}
          items={[
            { id: "a", label: "Alpha", value: "one" },
            { id: "b", label: "Beta", value: "two" },
            { id: "c", label: "Gamma", value: "three" },
            { id: "d", label: "Delta", value: "four" },
            { id: "e", label: "Epsilon", value: "five", span: 3 },
            { id: "f", label: "Zeta", value: "six" },
            { id: "g", label: "Eta", value: "seven", span: 4 },
            { id: "h", label: "Theta", value: "eight", span: "full" },
          ]}
        />
        <ToneDescriptions
          testID="de-empty-fallback"
          title="Fallbacks"
          emptyFallback="N/A"
          columns={2}
          items={[
            { id: "missing", label: "Missing", value: "" },
            { id: "present", label: "Present", value: "ok" },
          ]}
        />
        <ToneDescriptions
          testID="de-empty-jsx"
          title="JSX fallback"
          columns={1}
          emptyFallback={<Text testID="de-fallback-jsx">None</Text>}
          items={[{ id: "missing", label: "Missing", value: null }]}
        />
        <ToneDescriptions
          testID="de-jsx"
          title={
            <Text testID="de-jsx-title-text" style={{ fontSize: 15, fontWeight: 600 }}>
              Rich metadata
            </Text>
          }
          extra={<Text testID="de-jsx-extra-text">v2</Text>}
          columns={2}
          items={[
            {
              id: "rich",
              label: (
                <Text testID="de-jsx-label-text" style={{ fontSize: 13 }}>
                  Rich label
                </Text>
              ),
              value: (
                <Text testID="de-jsx-value-text" style={{ fontSize: 14 }}>
                  Rich value
                </Text>
              ),
            },
            { id: "zero", label: "Zero port", value: 0, copyable: true, mono: true },
            { id: "port", label: "Port", value: 8080, copyable: true, mono: true },
            { id: "token", label: "Token", value: "hidden", copyable: "explicit-copy" },
            { id: "empty-copy", label: "Empty copyable", value: null, copyable: true },
          ]}
        />
        <ToneDescriptions
          testID="de-zh"
          title="中文元信息"
          locale="zh-CN"
          columns={2}
          items={[
            { id: "version", label: "版本", value: "1.0.0", copyable: true, mono: true },
            { id: "region", label: "区域", value: "华东" },
          ]}
        />
        <ToneDescriptions
          testID="de-labeled"
          accessibilityLabel="Instance metadata"
          title="Labeled"
          columns={2}
          items={[
            { id: "a", label: "Alpha", value: "one" },
            { id: "b", label: "Beta", value: "two" },
          ]}
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DescriptionsFixture />
  </Window>
));
