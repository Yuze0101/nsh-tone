import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneApprovalCard, toneFontFamily } from "nsh-tone";

function ApprovalCardShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneApprovalCard
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI action approval · risk edges · scope · parameters · session · reject reason · approve / decline
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View style={{ width: 348, gap: 12 }}>
          <ToneApprovalCard
            testID="shot-ac-high"
            locale="en"
            title="Run shell command"
            riskLevel="high"
            scope={["shell.exec", "workspace: acme-prod", "dry-run: false"]}
            parameters={[
              { key: "command", value: "tone migrate --apply", editable: true, description: "Migration command" },
              { key: "timeout", value: "30s", description: "Hard limit" },
            ]}
            onParameterChange={() => {}}
            allowSessionToggle
            onApprove={() => {}}
            onReject={() => {}}
          />
          <ToneApprovalCard
            testID="shot-ac-low"
            locale="en"
            title="Read workspace file"
            riskLevel="low"
            scope={["fs.read", "docs/handbook.md"]}
            onApprove={() => {}}
            onReject={() => {}}
          />
        </View>
        <View style={{ width: 348, gap: 12 }}>
          <ToneApprovalCard
            testID="shot-ac-critical"
            locale="en"
            title="Delete production database"
            riskLevel="critical"
            scope={["db.drop", "prod-primary"]}
            parameters={[{ key: "confirm", value: "prod-primary" }]}
            onApprove={() => {}}
            onReject={() => {}}
          />
          <ToneApprovalCard
            testID="shot-ac-approved"
            locale="en"
            title="Update deployment config"
            riskLevel="medium"
            status="approved"
            scope={["config.write", "deploy/prod.yaml"]}
            parameters={[{ key: "replicas", value: "6", description: "Target replicas" }]}
          />
          <ToneApprovalCard
            testID="shot-ac-rejected"
            locale="en"
            title="Publish release"
            riskLevel="high"
            status="rejected"
            scope={["release.publish", "v3.4.2"]}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ApprovalCardShot />
  </Window>
));
