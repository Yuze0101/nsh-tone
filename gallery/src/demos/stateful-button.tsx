import { View } from "nsh";
import { ToneStatefulButton } from "nsh-tone";

/**
 * Gallery demo for `stateful-button` (ToneStatefulButton): an async save
 * action plus controlled loading/success/error states side by side.
 */
export function StatefulButtonDemo() {
  return (
    <View testID="demo-stateful" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <ToneStatefulButton
        testID="demo-stateful-save"
        label="Save changes"
        loadingLabel="Saving…"
        successLabel="Saved"
        duration={900}
        onPress={() => new Promise<void>((resolve) => setTimeout(resolve, 250))}
      />
      <ToneStatefulButton label="Publish" variant="secondary" icon="upload" successVariant="secondary" />
      <ToneStatefulButton label="Saving" loadingLabel="Saving…" state="loading" size="sm" />
      <ToneStatefulButton label="Saved" state="success" successVariant="secondary" size="sm" />
      <ToneStatefulButton label="Failed" state="error" errorVariant="destructive" size="sm" />
    </View>
  );
}
