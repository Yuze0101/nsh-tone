import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneDescriptions, type ToneDescriptionItem } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const ITEMS: ReadonlyArray<ToneDescriptionItem> = [
  { id: "version", label: "Version", value: "v3.4.2", mono: true, copyable: true },
  { id: "region", label: "Region", value: "cn-east-1", mono: true },
  { id: "service", label: "Service", value: "Edge runtime" },
  { id: "checksum", label: "Checksum", value: "9f2a8c47e1b0", mono: true, copyable: true },
  { id: "domain", label: "Domain", value: "handbook.tonenote.app", span: "full", mono: true, copyable: true },
  { id: "missing", label: "Fallback", value: "" },
];

/**
 * Gallery demo for `descriptions` (ToneDescriptions): a metadata card whose
 * column count and bordered card style can be toggled, with copyable mono
 * values, a full-span domain row, an empty fallback and a header Refresh extra.
 */
export function DescriptionsDemo() {
  const columns = signal<1 | 2>(2);
  const bordered = signal(true);
  const refreshes = signal(0);
  return (
    <View testID="demo-de-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-de-col1"
          size="xs"
          variant="secondary"
          selected={columns() === 1}
          label="1 Col"
          onPress={() => columns.set(1)}
        />
        <ToneButton
          testID="demo-de-col2"
          size="xs"
          variant="secondary"
          selected={columns() === 2}
          label="2 Cols"
          onPress={() => columns.set(2)}
        />
        <ToneButton
          testID="demo-de-bordered"
          size="xs"
          variant="secondary"
          selected={bordered()}
          label={bordered() ? "Bordered: on" : "Bordered: off"}
          onPress={() => bordered.set(!bordered())}
        />
      </View>
      <ToneDescriptions
        testID="demo-de"
        title="ToneNote sync metadata"
        columns={columns()}
        bordered={bordered()}
        locale="en"
        items={ITEMS}
        extra={
          <ToneButton
            testID="demo-de-refresh"
            size="xs"
            variant="secondary"
            label="Refresh"
            onPress={() => refreshes.set(refreshes() + 1)}
          />
        }
      />
      <Text testID="demo-de-status" style={{ fontSize: 12, color: muted() }}>
        {`cols ${columns()} · bordered ${bordered() ? "on" : "off"} · refreshes ${refreshes()}`}
      </Text>
    </View>
  );
}
