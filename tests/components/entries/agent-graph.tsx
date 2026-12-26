import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneAgentGraph, type ToneAgentGraphEdge, type ToneAgentGraphNode } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

const NODES: ToneAgentGraphNode[] = [
  { id: "planner", name: "planner", role: "plan", status: "done", durationMs: 420, tokens: 1800, input: { goal: "ship handbook" }, output: { steps: 3 } },
  { id: "author", name: "demo-author", role: "write", status: "done", durationMs: 1460, tokens: 12400, input: { outline: true }, output: { docs: 148 } },
  { id: "verify", name: "verifier", role: "verify", status: "running", durationMs: 640, tokens: 2100 },
  { id: "critic", name: "critic", role: "review", status: "queued", tokens: 900 },
  { id: "fixer", name: "fixer", role: "patch", status: "error", durationMs: 1200, tokens: 4800, input: { target: "a11y" }, output: { ok: false }, error: "Patch failed: context window exceeded" },
];

const EDGES: ToneAgentGraphEdge[] = [
  { id: "e1", from: "planner", to: "author", critical: true, label: "outline" },
  { id: "e2", from: "author", to: "verify", critical: true },
  { id: "e3", from: "author", to: "critic", label: "review" },
  { id: "e4", from: "verify", to: "fixer" },
  { id: "e5", from: "critic", to: "fixer", label: "merge" },
  { id: "e6", from: "fixer", to: "author", retry: true, label: "retry" },
];

const SMALL_NODES: ToneAgentGraphNode[] = [
  { id: "planner", name: "planner", status: "done", durationMs: 420 },
  { id: "author", name: "demo-author", status: "done", durationMs: 1460 },
  { id: "verify", name: "verifier", status: "running", durationMs: 640 },
];

const SMALL_EDGES: ToneAgentGraphEdge[] = [
  { from: "planner", to: "author", critical: true },
  { from: "author", to: "verify", critical: true },
];

export function AgentGraphFixture() {
  const lastSel = signal("none");
  const ctlSel = signal<string | null>("author");
  const ctlCb = signal("none");

  return (
    <View testID="ag-root" style={{ padding: 16, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 760, gap: 6 }}>
        <ToneAgentGraph
          testID="ag-main"
          nodes={NODES}
          edges={EDGES}
          showMiniMap
          locale="en"
          onSelectNode={(node) => lastSel.set(node?.id ?? "null")}
        />
        <Caption testID="ag-main-log">{`sel:${lastSel()}`}</Caption>
      </View>

      <View style={{ width: 640, gap: 6 }}>
        <ToneAgentGraph
          testID="ag-fixed"
          title="Docs Build Pipeline"
          nodes={SMALL_NODES}
          edges={SMALL_EDGES}
          height={300}
          draggable={false}
          locale="en"
        />
      </View>

      <View style={{ width: 640, gap: 6 }}>
        <ToneAgentGraph
          testID="ag-ctrl"
          nodes={NODES}
          edges={EDGES}
          selectedNodeId={ctlSel()}
          locale="en"
          onSelectNode={(node) => ctlCb.set(node?.id ?? "null")}
        />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <ToneButton
            testID="ag-ctrl-set-fixer"
            size="xs"
            variant="secondary"
            label="Select fixer"
            onPress={() => ctlSel.set("fixer")}
          />
          <ToneButton
            testID="ag-ctrl-clear"
            size="xs"
            variant="secondary"
            label="Clear"
            onPress={() => ctlSel.set(null)}
          />
        </View>
        <Caption testID="ag-ctrl-log">{`sel:${ctlSel() ?? "null"}|cb:${ctlCb()}`}</Caption>
      </View>

      <View style={{ width: 640, gap: 6 }}>
        <ToneAgentGraph
          testID="ag-zh"
          nodes={NODES}
          edges={EDGES}
          selectedNodeId="author"
          locale="zh-CN"
        />
      </View>

      <View style={{ width: 640 }}>
        <ToneAgentGraph testID="ag-empty" nodes={[]} edges={[]} locale="en" />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AgentGraphFixture />
  </Window>
));
