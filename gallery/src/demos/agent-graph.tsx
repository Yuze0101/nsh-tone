import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneAgentGraph,
  toneFontFamily,
  type ToneAgentGraphEdge,
  type ToneAgentGraphNode,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function nodesFor(zh: boolean, phase: number): ToneAgentGraphNode[] {
  const verifyStatus = phase === 0 ? "running" : "done";
  const criticStatus = phase === 0 ? "queued" : phase === 1 ? "running" : "done";
  const fixerStatus = phase <= 1 ? "queued" : phase === 2 ? "running" : "done";
  return [
    {
      id: "planner",
      name: zh ? "规划" : "planner",
      role: "plan",
      status: "done",
      durationMs: 420,
      tokens: 1800,
      input: { goal: zh ? "发布 v3 手册" : "ship v3 handbook" },
      output: { steps: 3 },
    },
    {
      id: "author",
      name: zh ? "撰写" : "demo-author",
      role: "write",
      status: "done",
      durationMs: 1460,
      tokens: 12400,
      input: { outline: true },
      output: { docs: 148 },
    },
    {
      id: "verify",
      name: zh ? "校验" : "verifier",
      role: "verify",
      status: verifyStatus,
      durationMs: verifyStatus === "running" ? 640 : 820,
      tokens: 2100,
    },
    {
      id: "critic",
      name: zh ? "审阅" : "critic",
      role: "review",
      status: criticStatus,
      durationMs: criticStatus === "queued" ? undefined : 510,
      tokens: 900,
    },
    {
      id: "fixer",
      name: zh ? "修复" : "fixer",
      role: "patch",
      status: fixerStatus,
      durationMs: fixerStatus === "queued" ? undefined : 1200,
      tokens: 4800,
      input: { target: "a11y" },
      output: { ok: fixerStatus === "done" },
    },
  ];
}

function edgesFor(zh: boolean): ToneAgentGraphEdge[] {
  return [
    { id: "e1", from: "planner", to: "author", critical: true, label: zh ? "提纲" : "outline" },
    { id: "e2", from: "author", to: "verify", critical: true },
    { id: "e3", from: "author", to: "critic", label: zh ? "审阅" : "review" },
    { id: "e4", from: "verify", to: "fixer" },
    { id: "e5", from: "critic", to: "fixer", label: zh ? "合并" : "merge" },
    { id: "e6", from: "fixer", to: "author", retry: true, label: zh ? "重试" : "retry" },
  ];
}

export function AgentGraphDemo() {
  const locale = signal<"en" | "zh">("en");
  const phase = signal(0);
  const selected = signal("none");

  const zh = (): boolean => locale() === "zh";
  const statusLine = (): string => `${locale()} · phase:${phase()} · selected:${selected()}`;

  return (
    <View testID="demo-ag" style={{ gap: 10, width: "100%", alignItems: "center" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <ToneButton
          testID="demo-ag-step"
          size="xs"
          variant="secondary"
          label={phase() >= 3 ? (zh() ? "已完成" : "Completed") : zh() ? "推进阶段" : "Advance phase"}
          disabled={phase() >= 3}
          onPress={() => phase.set(Math.min(3, phase() + 1))}
        />
        {phase() > 0 ? (
          <ToneButton
            testID="demo-ag-reset"
            size="xs"
            variant="ghost"
            label={zh() ? "重置" : "Reset"}
            onPress={() => phase.set(0)}
          />
        ) : null}
        <ToneButton
          testID="demo-ag-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <View style={{ width: 760, maxWidth: "100%" }}>
        <ToneAgentGraph
          testID="demo-ag-graph"
          title={zh() ? "文档构建流水线" : "Docs Build Pipeline"}
          nodes={nodesFor(zh(), phase())}
          edges={edgesFor(zh())}
          defaultZoom={0.7}
          showMiniMap
          locale={locale()}
          onSelectNode={(node) => selected.set(node?.id ?? "none")}
        />
      </View>
      <Text
        testID="demo-ag-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
