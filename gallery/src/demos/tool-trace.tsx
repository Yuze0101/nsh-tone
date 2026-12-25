import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneToolTrace, type ToneToolTraceStep } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `tool-trace` (ToneToolTrace): toggles a running step to
 * done (shimmer trigger → summary), flips a pending step into an error, and
 * expands the read_file step's IO panel.
 */
export function ToolTraceDemo() {
  const search = signal<"running" | "done">("running");
  const write = signal<"pending" | "error">("pending");
  const steps = (): ReadonlyArray<ToneToolTraceStep> => [
    {
      id: "read",
      tool: "read_file",
      label: "Read handbook.md",
      status: "done",
      durationMs: 120,
      input: { path: "docs/handbook.md" },
      output: "# Release 3.4.2\nMigration is automatic.",
    },
    {
      id: "search",
      tool: "search_docs",
      label: "Search docs for migration",
      status: search(),
      durationMs: search() === "done" ? 240 : undefined,
    },
    {
      id: "write",
      tool: "write_file",
      label: "Write release notes",
      status: write(),
      durationMs: write() === "error" ? 480 : undefined,
      output: write() === "error" ? { error: "EACCES" } : undefined,
    },
  ];
  return (
    <View testID="demo-tt-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-tt-run"
          size="xs"
          variant="secondary"
          label={search() === "running" ? "Mark done" : "Mark running"}
          onPress={() => search.set(search() === "running" ? "done" : "running")}
        />
        <ToneButton
          testID="demo-tt-error"
          size="xs"
          variant="secondary"
          label={write() === "pending" ? "Trigger error" : "Clear error"}
          onPress={() => write.set(write() === "pending" ? "error" : "pending")}
        />
        <ToneButton
          testID="demo-tt-reset"
          size="xs"
          variant="secondary"
          label="Reset"
          onPress={() => {
            search.set("running");
            write.set("pending");
          }}
        />
      </View>
      <ToneToolTrace testID="demo-tt" locale="en" steps={steps()} />
      <Text testID="demo-tt-status" style={{ fontSize: 12, color: muted() }}>
        {`search ${search()} · write ${write()} · steps ${steps().length}`}
      </Text>
    </View>
  );
}
