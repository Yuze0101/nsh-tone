import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneToolTrace, toneFontFamily, type ToneToolTraceStep } from "nsh-tone";

const PIPELINE: ReadonlyArray<ToneToolTraceStep> = [
  {
    id: "read",
    tool: "read_file",
    label: "Read handbook.md",
    status: "done",
    durationMs: 120,
    input: { path: "docs/handbook.md" },
    output: "# Release 3.4.2",
  },
  {
    id: "count",
    tool: "sql.query",
    label: "Count active workspaces",
    status: "done",
    durationMs: 1450,
    output: { rows: 1482 },
  },
  {
    id: "write",
    tool: "write_file",
    label: "Write release notes",
    status: "error",
    durationMs: 480,
    output: { error: "EACCES" },
  },
  { id: "deploy", tool: "deploy", label: "Deploy to staging", status: "pending" },
  {
    id: "patch",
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

const RUNNING: ReadonlyArray<ToneToolTraceStep> = [
  { id: "lint", tool: "lint", label: "Lint types", status: "done", durationMs: 210 },
  { id: "search", tool: "search_docs", label: "Searching docs for migration", status: "running" },
];

const ZH: ReadonlyArray<ToneToolTraceStep> = [
  {
    id: "read",
    tool: "read_file",
    label: "读取发布说明",
    status: "done",
    durationMs: 12,
    input: { path: "docs/release.md" },
    output: "ok",
  },
  { id: "write", tool: "write_file", label: "写入发布说明", status: "cancelled", durationMs: 90 },
];

function ToolTraceShot() {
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
          ToneToolTrace
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI tool-call trace · status glyphs · durations · diff · running shimmer · collapsed
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View style={{ width: 348 }}>
          <ToneToolTrace testID="shot-tt-main" locale="en" title="Release pipeline" steps={PIPELINE} />
        </View>
        <View style={{ width: 348, gap: 12 }}>
          <ToneToolTrace testID="shot-tt-running" locale="en" steps={RUNNING} />
          <ToneToolTrace
            testID="shot-tt-collapsed"
            locale="en"
            title="Collapsed trace"
            defaultOpen={false}
            steps={[{ id: "cache", tool: "cache.get", label: "Load cached plan", status: "done", durationMs: 4 }]}
          />
          <ToneToolTrace testID="shot-tt-zh" locale="zh-CN" steps={ZH} />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ToolTraceShot />
  </Window>
));
