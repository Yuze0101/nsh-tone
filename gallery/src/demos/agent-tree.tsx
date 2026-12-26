import { cleanup, signal, Text, token, View } from "nsh";
import {
  ToneAgentTree,
  ToneButton,
  toneFontFamily,
  type ToneAgentTreeNode,
  type ToneAgentTreeNodeStatus,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

type Phase = 0 | 1 | 2;

function nodesForPhase(phase: Phase): ToneAgentTreeNode[] {
  const rootStatus: ToneAgentTreeNodeStatus = phase === 2 ? "done" : "running";
  const c1Status: ToneAgentTreeNodeStatus = phase === 0 ? "running" : "done";
  const c2Status: ToneAgentTreeNodeStatus = phase === 0 ? "queued" : phase === 1 ? "running" : "done";
  return [
    {
      id: "root",
      name: "docs-coordinator",
      role: "planner",
      status: rootStatus,
      startMs: 0,
      durationMs: 1400,
      tokens: 2450,
      input: { space: "handbook-v3" },
      output: { tracks: ["index", "links"] },
      children: [
        {
          id: "c1",
          name: "doc-indexer",
          role: "worker",
          status: c1Status,
          startMs: 180,
          durationMs: 620,
          tokens: 1120,
          input: { docs: 148 },
          output: { indexed: 148 },
        },
        {
          id: "c2",
          name: "link-verifier",
          role: "qa",
          status: c2Status,
          startMs: 820,
          durationMs: 540,
          tokens: 890,
          input: { links: 412 },
          output: phase === 2 ? { broken: 0 } : undefined,
        },
      ],
    },
  ];
}

export function AgentTreeDemo() {
  const locale = signal<"en" | "zh">("en");
  const phase = signal<Phase>(1);
  const selected = signal<string | null>("c1");
  const action = signal("");
  let timer: ReturnType<typeof setTimeout> | undefined;

  cleanup(() => {
    if (timer !== undefined) clearTimeout(timer);
  });

  const zh = (): boolean => locale() === "zh";
  const statusLine = (): string =>
    `${locale()} · phase:${phase()} · selected:${selected() ?? "none"} · action:${action() || "none"}`;

  const simulate = () => {
    if (timer !== undefined) clearTimeout(timer);
    phase.set(0);
    action.set("simulate");
    timer = setTimeout(() => {
      phase.set(1);
      timer = setTimeout(() => {
        phase.set(2);
        timer = undefined;
      }, 600);
    }, 600);
  };

  return (
    <View testID="demo-at" style={{ gap: 12, width: "100%" }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <ToneButton
          testID="demo-at-simulate"
          size="xs"
          variant="secondary"
          label={zh() ? "模拟执行" : "Simulate"}
          onPress={simulate}
        />
        <ToneButton
          testID="demo-at-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <ToneAgentTree
        testID="demo-at-tree"
        nodes={nodesForPhase(phase())}
        totalDurationMs={1400}
        selectedNodeId={selected()}
        locale={locale()}
        onSelectNode={(node) => {
          selected.set(node ? node.id : null);
          action.set(node ? `select:${node.id}` : "select:null");
        }}
      />
      <Text
        testID="demo-at-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
