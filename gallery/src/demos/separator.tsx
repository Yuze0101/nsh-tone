import { Text, View, token } from "nsh";
import { ToneSeparator } from "nsh-tone";

/**
 * Gallery demo for `separator` (ToneSeparator): default and strong
 * hairlines, a centered label and a vertical divider in one compact row.
 */
export function SeparatorDemo() {
  return (
    <View testID="demo-separator" style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Default</Text>
        <View style={{ flex: 1 }}>
          <ToneSeparator testID="demo-sep-default" />
        </View>
        <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Strong</Text>
        <View style={{ width: 60 }}>
          <ToneSeparator testID="demo-sep-strong" tone="strong" />
        </View>
        <View style={{ height: 16 }}>
          <ToneSeparator testID="demo-sep-vertical" orientation="vertical" />
        </View>
        <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Vertical</Text>
      </View>
      <View style={{ width: 220 }}>
        <ToneSeparator testID="demo-sep-labeled" label="or continue with 或" />
      </View>
    </View>
  );
}
