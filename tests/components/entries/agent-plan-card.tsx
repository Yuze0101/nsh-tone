import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneAgentPlanCard,
  type ToneAgentPlanStep,
  type TonePlanStepStatus,
} from "nsh-tone";

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
      {props.children}
    </Text>
  );
}

const STEPS: ToneAgentPlanStep[] = [
  { id: "1", title: "Fetch handbook-v3 revision snapshot", status: "done" },
  {
    id: "2",
    title: "Verify cursor cap & reconnect debounce",
    detail: "Keeps at most 100 keyset rows and waits 90s before reconnecting.",
    status: "in_progress",
  },
  { id: "3", title: "Audit 148 docs external links", status: "pending" },
  { id: "4", title: "Publish changelog draft", status: "skipped" },
];

const DEFAULT_STEPS: ToneAgentPlanStep[] = [
  { id: "a", title: "Scan exports", status: "done" },
  { id: "b", title: "Typecheck", status: "in_progress" },
];

const ZH_STEPS: ToneAgentPlanStep[] = [
  { id: "1", title: "拉取 handbook-v3 修订快照", status: "done" },
  { id: "2", title: "校验游标分页与离线防抖规则", status: "in_progress" },
  { id: "3", title: "核对 148 份文档外链完整性", status: "pending" },
];

const EDIT_STEPS: ToneAgentPlanStep[] = [
  { id: "e1", title: "Scan exports", status: "done" },
  { id: "e2", title: "Run typecheck", detail: "tsc --noEmit across packages", status: "in_progress" },
];

function cycleStatus(status: TonePlanStepStatus): TonePlanStepStatus {
  if (status === "pending") return "in_progress";
  if (status === "in_progress") return "done";
  return "pending";
}

export function AgentPlanCardFixture() {
  const toggles = signal(0);
  const lastToggle = signal("none");
  const editSteps = signal<ToneAgentPlanStep[]>(EDIT_STEPS);
  const nextId = signal(3);

  const editLog = () =>
    editSteps()
      .map((s) => `${s.id}:${s.status}`)
      .join(" | ");

  return (
    <View testID="ap-root" style={{ padding: 16, gap: 20, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 448, gap: 6 }}>
        <ToneAgentPlanCard
          testID="ap-main"
          title="Execution Plan"
          steps={STEPS}
          locale="en"
          onToggleStep={(id) => {
            toggles.set(toggles() + 1);
            lastToggle.set(id);
          }}
        />
        <Caption testID="ap-main-log">{`${lastToggle()} x${toggles()}`}</Caption>
      </View>

      <View style={{ width: 448, gap: 6 }}>
        <ToneAgentPlanCard testID="ap-default" steps={DEFAULT_STEPS} locale="en" />
      </View>

      <View style={{ width: 448, gap: 6 }}>
        <ToneAgentPlanCard testID="ap-zh" steps={ZH_STEPS} locale="zh-CN" />
      </View>

      <View style={{ width: 448, gap: 6 }}>
        <ToneAgentPlanCard
          testID="ap-edit"
          title="Execution Plan"
          steps={editSteps()}
          editable
          locale="en"
          onToggleStep={(id) =>
            editSteps.set(
              editSteps().map((s) => (s.id === id ? { ...s, status: cycleStatus(s.status) } : s)),
            )
          }
          onAddStep={(title) => {
            editSteps.set([...editSteps(), { id: `n${nextId()}`, title, status: "pending" }]);
            nextId.set(nextId() + 1);
          }}
          onRemoveStep={(id) => editSteps.set(editSteps().filter((s) => s.id !== id))}
        />
        <Caption testID="ap-edit-log">{editLog()}</Caption>
      </View>

      <View style={{ width: 448, gap: 6 }}>
        <ToneAgentPlanCard testID="ap-empty" steps={[]} locale="en" />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AgentPlanCardFixture />
  </Window>
));
