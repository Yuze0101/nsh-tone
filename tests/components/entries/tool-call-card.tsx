import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneToolCallCard, type ToneToolSearchResult } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

const SHOT_SVG =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240"><rect width="640" height="240" fill="#f4f4f5"/><rect x="20" y="20" width="200" height="24" rx="6" fill="#d4d4d8"/><rect x="20" y="60" width="560" height="12" rx="4" fill="#e4e4e7"/></svg>',
  );

const SEARCH_RESULTS: ToneToolSearchResult[] = [
  {
    title: "Doc Sync Spec v3.4 — ToneNote",
    domain: "tonenote.app",
    url: "https://tonenote.app/docs/sync-protocol",
    snippet: "List endpoints return opaque keyset cursors capped at 100 rows and sorted by updated_at desc.",
  },
  {
    title: "Reconnect Debounce Guide — ToneNote",
    domain: "handbook.tonenote.app",
    url: "https://handbook.tonenote.app/guides/offline",
    snippet: "Waits 90 seconds before surfacing the offline banner to keep writing calm.",
  },
  {
    title: "Unsafe Link Example",
    domain: "example.test",
    url: "javascript:alert(1)",
    snippet: "Unsafe schemes fall back to plain text titles without an external-link glyph.",
  },
  {
    title: "No Link Result",
    domain: "local.test",
    snippet: "Entries without a URL stay plain text.",
  },
];

export function ToolCallCardFixture() {
  const cancelCount = signal(0);
  const retryCount = signal(0);
  const approveCount = signal(0);
  const rejectCount = signal(0);
  const expandLog = signal("none");
  const ctlExpanded = signal(false);

  const log = () =>
    `cancel:${cancelCount()}|retry:${retryCount()}|approve:${approveCount()}|reject:${rejectCount()}|expand:${expandLog()}|ctl:${ctlExpanded()}`;

  return (
    <View testID="tc-root" style={{ padding: 16, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-main"
          kind="terminal"
          toolName="run_command"
          title="Verify handbook-v3 link graph"
          status="success"
          durationMs={612}
          command="tonenote audit --space handbook-v3"
          exitCode={0}
          logs={[
            "✓ Loaded 148 markdown documents from spaces/handbook-v3",
            "✓ Verified 412 internal cross-references within 37 ms P95",
            "✓ All bilingual glossary entries match glossary.json",
          ]}
          locale="en"
          onExpandedChange={(open) => expandLog.set(`main:${open}`)}
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-sql"
          kind="sql"
          toolName="postgres_query"
          title="Query slow docs routes (24h)"
          status="success"
          durationMs={84}
          query="SELECT route, p95_ms, error_rate FROM docs_metrics ORDER BY p95_ms DESC LIMIT 3;"
          sqlResult={{
            columns: ["route", "p95_ms", "error_rate"],
            rows: [
              ["/v1/reports/2026-q3/export", 214, "0.08%"],
              ["/v1/docs/mobile-draft/revisions", 84, "0.02%"],
              ["/v1/docs/handbook-v3/sync", 37, null],
            ],
            rowCount: 3,
          }}
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-search"
          kind="search"
          toolName="docs_search"
          title="Search offline sync & merge spec"
          status="success"
          durationMs={245}
          searchQuery="keyset cursor reconnect debounce 90s"
          searchResults={SEARCH_RESULTS}
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-shot"
          kind="screenshot"
          toolName="browser_capture"
          title="Capture handbook-v3 viewport"
          status="success"
          durationMs={318}
          url="https://tonenote.app/handbook/v3"
          viewportLabel="1440 × 900"
          imageSrc={SHOT_SVG}
          imageAlt="ToneNote handbook screenshot preview"
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-shot-waiting"
          kind="screenshot"
          toolName="browser_capture"
          status="running"
          onCancel={() => cancelCount.set(cancelCount() + 1)}
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-generic"
          kind="generic"
          toolName="publish_space"
          title="Push handbook release config"
          status="success"
          durationMs={430}
          input={{ space: "handbook-v3", region: "global", canaryPercent: 25 }}
          output={{ revision: "rev-8421", healthy: true, edgePops: 312 }}
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-approval"
          toolName="send_email"
          title="Send release summary"
          status="awaiting_approval"
          durationMs={12}
          onApprove={() => approveCount.set(approveCount() + 1)}
          onReject={() => rejectCount.set(rejectCount() + 1)}
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-approval-custom"
          toolName="deploy_prod"
          status="awaiting_approval"
          approvalReason="Deploys to production require sign-off."
          onReject={() => rejectCount.set(rejectCount() + 1)}
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-error"
          toolName="run_command"
          status="error"
          durationMs={1200}
          command="tonenote publish"
          logs="Error: manifest missing"
          exitCode={2}
          error="Command failed with exit code 2"
          onRetry={() => retryCount.set(retryCount() + 1)}
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-cancelled"
          kind="terminal"
          toolName="run_command"
          status="cancelled"
          onRetry={() => retryCount.set(retryCount() + 1)}
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-queued"
          toolName="render_pdf"
          status="queued"
          durationMs={0}
          onCancel={() => cancelCount.set(cancelCount() + 1)}
          defaultExpanded={false}
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-ctl"
          toolName="controlled_tool"
          status="success"
          expanded={ctlExpanded()}
          defaultExpanded={false}
          input={{ flag: true }}
          locale="en"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-zh"
          kind="terminal"
          toolName="run_command"
          title="构建项目"
          status="running"
          durationMs={500}
          command="tonenote build"
          logs={["正在编译 12 个模块", "完成 8/12"]}
          onCancel={() => cancelCount.set(cancelCount() + 1)}
          locale="zh-CN"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneToolCallCard
          testID="tc-zh-approval"
          toolName="send_email"
          status="awaiting_approval"
          input={{ to: "lin@tonenote.app", template: "release-summary" }}
          onApprove={() => approveCount.set(approveCount() + 1)}
          onReject={() => rejectCount.set(rejectCount() + 1)}
          locale="zh-CN"
        />
      </View>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <ToneButton
          testID="tc-ctl-toggle"
          size="xs"
          variant="secondary"
          label="Toggle controlled"
          onPress={() => ctlExpanded.set(!ctlExpanded())}
        />
      </View>
      <Caption testID="tc-log">{log()}</Caption>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ToolCallCardFixture />
  </Window>
));
