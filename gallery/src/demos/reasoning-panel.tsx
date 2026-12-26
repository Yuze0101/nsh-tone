import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneReasoningPanel,
  ToneSegmentedControl,
  toneFontFamily,
  type ToneReasoningPanelStatus,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const STEPS_EN = [
  "Load handbook-v3.md revision log",
  "Verify sync-protocol.ts keyset cursor cap",
  "Synthesize review summary and rollout notes",
];

const STEPS_ZH = [
  "读取 handbook-v3.md 修订记录",
  "核对 sync-protocol.ts 游标上限规则",
  "生成修订摘要与上线检查结论",
];

export function ReasoningPanelDemo() {
  const locale = signal<"en" | "zh">("en");
  const status = signal<ToneReasoningPanelStatus>("done");
  const log = signal<string[]>([]);

  const zh = (): boolean => locale() === "zh";
  const steps = (): string[] => (zh() ? STEPS_ZH : STEPS_EN);
  const statusLine = (): string =>
    `${locale()} · ${status()} · toggles: ${log().join(",") || "none"}`;

  return (
    <View testID="demo-rp" style={{ gap: 12, width: 448, maxWidth: "100%", alignSelf: "center" }}>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <ToneSegmentedControl
          testID="demo-rp-ctl"
          size="sm"
          locale={locale()}
          accessibilityLabel={zh() ? "推理状态" : "Reasoning status"}
          value={status()}
          onChange={(value) => status.set(value as ToneReasoningPanelStatus)}
          options={[
            { value: "thinking", label: zh() ? "思考中" : "Thinking" },
            { value: "done", label: zh() ? "已完成" : "Done" },
          ]}
        />
        <ToneButton
          testID="demo-rp-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <ToneReasoningPanel
        testID="demo-rp-panel"
        status={status()}
        durationSec={1.8}
        defaultOpen
        locale={locale()}
        steps={steps()}
        onOpenChange={(open) => log.set([...log(), String(open)])}
      />
      <Text
        testID="demo-rp-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
