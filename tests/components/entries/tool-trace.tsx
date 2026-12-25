import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneToolTrace, type ToneToolTraceStep } from "nsh-tone";

const MAIN_STEPS: ReadonlyArray<ToneToolTraceStep> = [
  {
    id: "read_file",
    tool: "read_file",
    label: "Read handbook.md",
    status: "done",
    durationMs: 120,
    input: { path: "docs/handbook.md" },
    output: "# Tone UI\nMigration guide",
  },
  {
    id: "count",
    tool: "sql.query",
    label: "Count active workspaces",
    status: "done",
    durationMs: 1450,
    output: {
      rows: Array.from({ length: 12 }, (_, i) => ({ workspace: `ws-${i + 1}`, active: i % 3 !== 0 })),
    },
  },
  {
    id: "write",
    tool: "write_file",
    label: "Write release notes",
    status: "error",
    durationMs: 480,
    output: { error: "EACCES" },
  },
  {
    id: "deploy",
    tool: "deploy",
    label: "Deploy to staging",
    status: "pending",
  },
  {
    id: "webhook",
    tool: "http.request",
    label: "Notify webhook",
    status: "cancelled",
    durationMs: 90,
    input: "POST https://hooks.example/release",
  },
  {
    id: "apply_patch",
    tool: "apply_patch",
    label: "Update migration guide",
    status: "done",
    durationMs: 35,
    diff: [
      { kind: "ctx", line: "## Migrate" },
      { kind: "del", line: "Run tone upgrade" },
      { kind: "add", line: "Run tone migrate" },
      { kind: "ctx", line: "Done" },
    ],
  },
];

function ToolTraceFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const runningStatus = signal<"running" | "done">("running");
  const runningSteps = (): ReadonlyArray<ToneToolTraceStep> => [
    { id: "lint", tool: "lint", label: "Lint types", status: "done", durationMs: 210 },
    {
      id: "search_docs",
      tool: "search_docs",
      label: "Searching docs for migration",
      status: runningStatus(),
    },
  ];
  return (
    <View style={{ flex: 1, padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton testID="toggle-scheme" size="xs" variant="secondary" label="Toggle scheme" onPress={scheme} />
        <ToneButton
          testID="toggle-running"
          size="xs"
          variant="secondary"
          label={runningStatus() === "running" ? "Mark done" : "Mark running"}
          onPress={() => runningStatus.set(runningStatus() === "running" ? "done" : "running")}
        />
      </View>
      <View testID="tt-column" style={{ width: 860, gap: 18 }}>
        <ToneToolTrace testID="tt-main" locale="en" steps={MAIN_STEPS} />
        <ToneToolTrace testID="tt-running" locale="en" steps={runningSteps()} />
        <ToneToolTrace testID="tt-collapsed" locale="en" title="Collapsed trace" defaultOpen={false} steps={[
          { id: "cache", tool: "cache.get", label: "Load cached plan", status: "done", durationMs: 4 },
        ]} />
        <ToneToolTrace
          testID="tt-zh"
          locale="zh-CN"
          accessibilityLabel="工具调用"
          steps={[
            {
              id: "read",
              tool: "read_file",
              label: "读取发布说明",
              status: "done",
              durationMs: 12,
              input: { path: "docs/release.md" },
              output: "ok",
            },
          ]}
        />
      </View>
      <Text testID="tt-log" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`running ${runningStatus()}`}
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ToolTraceFixture />
  </Window>
));
