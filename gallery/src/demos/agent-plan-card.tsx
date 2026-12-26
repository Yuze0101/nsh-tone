import { signal, Text, token, View } from "nsh";
import {
  ToneAgentPlanCard,
  ToneButton,
  toneFontFamily,
  type ToneAgentPlanStep,
  type TonePlanStepStatus,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function initialSteps(zh: boolean): ToneAgentPlanStep[] {
  return zh
    ? [
        { id: "1", title: "拉取 handbook-v3 修订快照", status: "done" },
        { id: "2", title: "校验游标分页与离线防抖规则", status: "in_progress" },
        { id: "3", title: "核对 148 份文档外链完整性", status: "pending" },
      ]
    : [
        { id: "1", title: "Fetch handbook-v3 revision snapshot", status: "done" },
        { id: "2", title: "Verify cursor cap & reconnect debounce", status: "in_progress" },
        { id: "3", title: "Audit 148 docs external links", status: "pending" },
      ];
}

function cycleStatus(status: TonePlanStepStatus): TonePlanStepStatus {
  if (status === "pending") return "in_progress";
  if (status === "in_progress") return "done";
  return "pending";
}

export function AgentPlanCardDemo() {
  const locale = signal<"en" | "zh">("en");
  const steps = signal<ToneAgentPlanStep[]>(initialSteps(false));
  const nextId = signal(4);
  const lastAction = signal("none");

  const zh = (): boolean => locale() === "zh";
  const done = (): number => steps().filter((s) => s.status === "done").length;
  const statusLine = (): string =>
    `${locale()} · ${done()}/${steps().length} · last:${lastAction()}`;

  return (
    <View testID="demo-ap" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <ToneButton
          testID="demo-ap-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => {
            const next = !zh();
            locale.set(next ? "zh" : "en");
            steps.set(initialSteps(next));
            nextId.set(4);
            lastAction.set("locale");
          }}
        />
      </View>
      <View style={{ width: 448, maxWidth: "100%" }}>
        <ToneAgentPlanCard
          testID="demo-ap-card"
          steps={steps()}
          editable
          locale={locale()}
          onToggleStep={(id) => {
            steps.set(
              steps().map((s) => (s.id === id ? { ...s, status: cycleStatus(s.status) } : s)),
            );
            lastAction.set(`toggle:${id}`);
          }}
          onAddStep={(title) => {
            const id = `n${nextId()}`;
            steps.set([...steps(), { id, title, status: "pending" }]);
            nextId.set(nextId() + 1);
            lastAction.set(`add:${title}`);
          }}
          onRemoveStep={(id) => {
            steps.set(steps().filter((s) => s.id !== id));
            lastAction.set(`remove:${id}`);
          }}
        />
      </View>
      <Text
        testID="demo-ap-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
