import { View } from "nsh";
import { ToneLabel } from "nsh-tone";

/**
 * Gallery demo for `label` (ToneLabel): required, optional, invalid, disabled,
 * muted and larger label variants in one row.
 */
export function LabelDemo() {
  return (
    <View testID="demo-label" style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "baseline" }}>
      <ToneLabel testID="demo-label-email" label="Email" required />
      <ToneLabel label="Website" optional />
      <ToneLabel label="API key" invalid required />
      <ToneLabel label="Locked" disabled />
      <ToneLabel label="Muted" tone="muted" size="lg" />
    </View>
  );
}
