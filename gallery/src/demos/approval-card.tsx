import { signal, Text, token, View } from "nsh";
import {
  ToneApprovalCard,
  ToneButton,
  type ToneApprovalRiskLevel,
  type ToneApprovalStatus,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const RISKS: ReadonlyArray<ToneApprovalRiskLevel> = ["low", "medium", "high", "critical"];

/**
 * Gallery demo for `approval-card` (ToneApprovalCard): cycles risk levels,
 * approves (with or without the session checkbox), declines with a required
 * reason and resets to pending.
 */
export function ApprovalCardDemo() {
  const risk = signal<ToneApprovalRiskLevel>("high");
  const status = signal<ToneApprovalStatus>("pending");
  const approved = signal(0);
  const always = signal(0);
  const rejected = signal(0);
  const reason = signal("none");
  const command = signal("tone migrate --apply");
  const cycleRisk = () => {
    const i = RISKS.indexOf(risk());
    risk.set(RISKS[(i + 1) % RISKS.length]!);
  };
  const reset = () => {
    risk.set("high");
    status.set("pending");
    approved.set(0);
    always.set(0);
    rejected.set(0);
    reason.set("none");
    command.set("tone migrate --apply");
  };
  return (
    <View testID="demo-ac-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-ac-cycle-risk"
          size="xs"
          variant="secondary"
          label={`Risk: ${risk()}`}
          onPress={cycleRisk}
        />
        <ToneButton testID="demo-ac-reset" size="xs" variant="secondary" label="Reset" onPress={reset} />
      </View>
      <ToneApprovalCard
        testID="demo-ac"
        locale="en"
        title="Run shell command"
        riskLevel={risk()}
        scope={["shell.exec", "workspace: acme-prod"]}
        parameters={[
          { key: "command", value: command(), editable: true, description: "Migration command" },
          { key: "timeout", value: "30s" },
        ]}
        onParameterChange={(_, value) => command.set(value)}
        status={status()}
        allowSessionToggle
        requireRejectReason
        onApprove={() => {
          approved.set(approved() + 1);
          status.set("approved");
        }}
        onApproveAlways={() => {
          always.set(always() + 1);
          status.set("approved");
        }}
        onReject={(r) => {
          rejected.set(rejected() + 1);
          reason.set(r ?? "none");
          status.set("rejected");
        }}
      />
      <Text testID="demo-ac-log" style={{ fontSize: 12, color: muted() }}>
        {`status ${status()} · risk ${risk()} · approved ${approved()} · always ${always()} · rejected ${rejected()} · reason ${reason()} · cmd ${command()}`}
      </Text>
    </View>
  );
}
