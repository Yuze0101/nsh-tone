import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneApprovalCard, ToneButton, type ToneApprovalParameter, type ToneApprovalStatus } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function ApprovalFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const mainStatus = signal<ToneApprovalStatus>("pending");
  const approved = signal(0);
  const always = signal(0);
  const rejected = signal(0);
  const lastReject = signal("none");
  const params = signal<ReadonlyArray<ToneApprovalParameter>>([
    { key: "command", value: "tone migrate --apply", editable: true, description: "Migration command" },
    { key: "timeout", value: "30s", description: "Hard limit" },
  ]);
  return (
    <View style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneButton testID="toggle-scheme" size="xs" variant="secondary" label="Toggle scheme" onPress={scheme} />
        <ToneButton testID="ac-set-approved" size="xs" variant="secondary" label="Set approved" onPress={() => mainStatus.set("approved")} />
        <ToneButton testID="ac-set-rejected" size="xs" variant="secondary" label="Set rejected" onPress={() => mainStatus.set("rejected")} />
        <ToneButton testID="ac-set-pending" size="xs" variant="secondary" label="Set pending" onPress={() => mainStatus.set("pending")} />
      </View>
      <View testID="ac-column" style={{ width: 860, gap: 14 }}>
        <ToneApprovalCard
          testID="ac-main"
          title="Run shell command"
          riskLevel="high"
          scope={["shell.exec", "workspace: acme-prod", "dry-run: false"]}
          parameters={params()}
          onParameterChange={(key, value) => params.set(params().map((p) => (p.key === key ? { ...p, value } : p)))}
          status={mainStatus()}
          allowSessionToggle
          onApprove={() => approved.set(approved() + 1)}
          onApproveAlways={() => always.set(always() + 1)}
          requireRejectReason
          onReject={(reason) => {
            rejected.set(rejected() + 1);
            lastReject.set(reason ?? "none");
          }}
        />
        <ToneApprovalCard
          testID="ac-low"
          title="Read workspace file"
          riskLevel="low"
          scope={["fs.read", "docs/handbook.md"]}
          onApprove={() => approved.set(approved() + 1)}
          onReject={() => rejected.set(rejected() + 1)}
        />
        <ToneApprovalCard
          testID="ac-medium"
          title="Update deployment config"
          riskLevel="medium"
          scope={["config.write", "deploy/prod.yaml"]}
          parameters={[{ key: "replicas", value: "6", description: "Target replicas" }]}
          onApprove={() => approved.set(approved() + 1)}
          onReject={() => rejected.set(rejected() + 1)}
        />
        <ToneApprovalCard
          testID="ac-critical"
          title="Delete production database"
          riskLevel="critical"
          scope={["db.drop", "prod-primary"]}
          parameters={[{ key: "confirm", value: "prod-primary" }]}
          onApprove={() => approved.set(approved() + 1)}
          onReject={() => rejected.set(rejected() + 1)}
        />
        <ToneApprovalCard
          testID="ac-no-risk"
          title="Send notification"
          onApprove={() => approved.set(approved() + 1)}
          onReject={() => rejected.set(rejected() + 1)}
        />
        <ToneApprovalCard
          testID="ac-approved"
          title="Restart worker"
          riskLevel="high"
          status="approved"
          scope={["process.restart", "worker-7"]}
          parameters={[{ key: "grace", value: "10s", editable: true }]}
          onParameterChange={() => {}}
        />
        <ToneApprovalCard
          testID="ac-rejected"
          title="Publish release"
          riskLevel="high"
          status="rejected"
          scope={["release.publish", "v3.4.2"]}
        />
        <ToneApprovalCard
          testID="ac-zh"
          locale="zh-CN"
          title="执行终端命令"
          riskLevel="high"
          scope={["shell.exec"]}
          parameters={[{ key: "command", value: "tone migrate", description: "迁移命令" }]}
          requireRejectReason
          onApprove={() => approved.set(approved() + 1)}
          onReject={(reason) => {
            rejected.set(rejected() + 1);
            lastReject.set(reason ?? "none");
          }}
        />
      </View>
      <Text testID="ac-log" style={{ fontSize: 12, color: muted() }}>
        {`approved ${approved()} · always ${always()} · rejected ${rejected()} · last ${lastReject()} · cmd ${params()[0]?.value ?? ""}`}
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ApprovalFixture />
  </Window>
));
