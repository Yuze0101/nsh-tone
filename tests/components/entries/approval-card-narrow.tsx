import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneApprovalCard } from "nsh-tone";

function ApprovalNarrowFixture() {
  return (
    <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneApprovalCard
        testID="acn"
        title="Run shell command across every production workspace"
        riskLevel="critical"
        scope={[
          "shell.exec",
          "workspace: acme-production-environment-with-a-very-long-name",
          "dry-run: false",
        ]}
        parameters={[
          { key: "command", value: "tone migrate --apply --workspace=acme-prod", editable: true, description: "Long command line" },
          { key: "timeout", value: "30s", description: "Hard limit" },
        ]}
        onParameterChange={() => {}}
        allowSessionToggle
        requireRejectReason
        onApprove={() => {}}
        onReject={() => {}}
      />
      <Text testID="acn-log" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        narrow
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ApprovalNarrowFixture />
  </Window>
));
