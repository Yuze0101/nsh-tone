import { View } from "nsh";
import { ToneSpinner } from "nsh-tone";

/**
 * Gallery demo for `spinner` (ToneSpinner): sizes, tones, labeled and
 * unlabeled loading indicators.
 */
export function SpinnerDemo() {
  return (
    <View testID="demo-spinner" style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
      <ToneSpinner testID="demo-spinner-sm" size="sm" label="Loading…" />
      <ToneSpinner size="md" tone="accent" label="Syncing" />
      <ToneSpinner size="lg" tone="success" label="Saving" accessibilityLabel="Saving changes" />
      <ToneSpinner tone="danger" label="Retrying" />
      <ToneSpinner tone="muted" />
    </View>
  );
}
