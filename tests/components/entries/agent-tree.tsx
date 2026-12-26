import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneAgentTree, type ToneAgentTreeNode } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

const MAIN_NODES: ToneAgentTreeNode[] = [
  {
    id: "root",
    name: "docs-coordinator",
    role: "planner",
    status: "done",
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
        status: "done",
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
        status: "running",
        startMs: 820,
        durationMs: 540,
        tokens: 890,
        input: { links: 412 },
        output: { broken: 0 },
      },
    ],
  },
];

const UNCONTROLLED_NODES: ToneAgentTreeNode[] = [
  {
    id: "r",
    name: "orchestrator",
    role: "lead",
    status: "running",
    startMs: 0,
    durationMs: 1200,
    tokens: 3000,
    input: { task: "audit" },
    children: [
      {
        id: "a",
        name: "planner",
        status: "done",
        startMs: 100,
        durationMs: 500,
        tokens: 400,
        output: { steps: 3 },
        children: [
          {
            id: "a1",
            name: "scout",
            status: "error",
            startMs: 200,
            durationMs: 300,
            tokens: 50,
            error: "timeout after 300ms",
          },
        ],
      },
      {
        id: "b",
        name: "verifier",
        status: "queued",
        startMs: 650,
        durationMs: 550,
      },
    ],
  },
];

const ZH_NODES: ToneAgentTreeNode[] = [
  {
    id: "root",
    name: "编排器",
    status: "done",
    startMs: 0,
    durationMs: 2500,
    tokens: 1234,
    input: { 任务: "核对文档" },
    output: { 完成: true },
    children: [
      {
        id: "child",
        name: "检索代理",
        role: "检索",
        status: "done",
        startMs: 500,
        durationMs: 1500,
        tokens: 2000,
      },
    ],
  },
];

function ControlledMain() {
  const selected = signal<string | null>("c1");
  const log = signal<string[]>([]);
  return (
    <View testID="at-main-wrap" style={{ gap: 6 }}>
      <ToneAgentTree
        testID="at-main"
        nodes={MAIN_NODES}
        totalDurationMs={1400}
        defaultExpandedIds={["root"]}
        selectedNodeId={selected()}
        locale="en"
        onSelectNode={(node) => {
          selected.set(node?.id ?? null);
          log.set([...log(), node ? `select:${node.id}` : "select:null"]);
        }}
      />
      <Caption testID="at-main-log">{`${selected() ?? "none"} | ${log().join(" ; ") || "none"}`}</Caption>
    </View>
  );
}

function Fixture() {
  return (
    <View
      testID="at-root"
      style={{
        flex: 1,
        padding: 16,
        gap: 16,
        backgroundColor: bg(),
      }}
    >
      <ControlledMain />
      <ToneAgentTree testID="at-unc" nodes={UNCONTROLLED_NODES} locale="en" />
      <ToneAgentTree testID="at-zh" nodes={ZH_NODES} locale="zh-CN" />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <Fixture />
  </Window>
));
