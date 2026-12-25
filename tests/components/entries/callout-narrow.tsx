import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneCallout } from "nsh-tone";

function CalloutNarrow() {
  return (
    <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneCallout
        testID="co-narrow"
        tone="warning"
        title="Rate limits apply to every workspace"
        dismissible
        collapsible
        locale="en"
        cite="API Handbook · v2.4"
        action={<ToneButton testID="co-narrow-action" size="xs" variant="secondary" label="Learn" />}
      >
        Workspaces exceeding the per-minute request budget receive HTTP 429 responses with a Retry-After header.
      </ToneCallout>
      <ToneCallout testID="co-narrow-plain" tone="info" title={null} locale="en">
        Untitled callout in the narrow column.
      </ToneCallout>
      <Text testID="co-narrow-caption" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        narrow callout fixture
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <CalloutNarrow />
  </Window>
));
