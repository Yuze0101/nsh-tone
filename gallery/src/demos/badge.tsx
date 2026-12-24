import { View } from "nsh";
import { ToneBadge } from "nsh-tone";

/**
 * Gallery demo for `badge` (ToneBadge): status dots, soft / solid / outline
 * tones, icons and numeric counts with overflow.
 */
export function BadgeDemo() {
  return (
    <View testID="demo-badges" style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      <ToneBadge testID="demo-badge-active" tone="success" dot label="Active" />
      <ToneBadge tone="neutral" label="Draft" />
      <ToneBadge tone="accent" label="New" />
      <ToneBadge tone="warning" dot label="Pending" />
      <ToneBadge tone="danger" variant="solid" count={3} />
      <ToneBadge tone="info" variant="outline" icon="info" label="Beta" />
      <ToneBadge tone="ai" icon="cpu" label="AI" />
      <ToneBadge tone="neutral" variant="outline" count={120} />
    </View>
  );
}
