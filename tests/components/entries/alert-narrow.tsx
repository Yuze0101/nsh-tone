import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneAlert, ToneButton } from "nsh-tone";

function AlertNarrowFixture() {
  return (
    <View testID="narrow-root" style={{ flex: 1, padding: 16, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>narrow alert fixture</Text>
      <ToneAlert
        testID="al-narrow"
        tone="warning"
        title="Monthly export quota has almost been reached on this workspace"
        dismissible
        action={<ToneButton testID="al-narrow-action" size="xs" variant="secondary" label="Upgrade" />}
      >
        Your workspace has used 85% of the monthly export allowance. Exports above the limit are queued until the next cycle or until the plan is upgraded.
      </ToneAlert>
      <ToneAlert testID="al-narrow-soft" tone="success" variant="soft" title="Saved">
        All changes are synced.
      </ToneAlert>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AlertNarrowFixture />
  </Window>
));
