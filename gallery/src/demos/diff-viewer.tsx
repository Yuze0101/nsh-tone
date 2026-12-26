import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneDiffViewer,
  toneFontFamily,
  type ToneDiffDecision,
  type ToneDiffHunk,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

export function DiffViewerDemo() {
  const locale = signal<"en" | "zh">("en");
  const decision = signal<ToneDiffDecision>("pending");
  const action = signal("");

  const zh = (): boolean => locale() === "zh";
  const hunks = (): ToneDiffHunk[] => [
    {
      id: "h1",
      header: "@@ -12,4 +12,5 @@",
      decision: decision(),
      lines: [
        { kind: "context", oldLine: 12, newLine: 12, content: "export const syncPolicy = {" },
        { kind: "del", oldLine: 13, content: "  pageCap: 50," },
        { kind: "add", newLine: 13, content: "  pageCap: 100," },
        { kind: "add", newLine: 14, content: "  reconnectDebounceSec: 90," },
        { kind: "context", oldLine: 14, newLine: 15, content: "};" },
      ],
    },
  ];
  const statusLine = (): string =>
    `${locale()} · ${decision()} · action: ${action() || "none"}`;

  return (
    <View testID="demo-dv" style={{ gap: 12, width: "100%" }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }}>
        <ToneButton
          testID="demo-dv-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <ToneDiffViewer
        testID="demo-dv-viewer"
        filename="sync/reconnect-policy.ts"
        language="ts"
        hunks={hunks()}
        locale={locale()}
        onDecision={(_id, next) => {
          decision.set(next);
          action.set(`decision:${next}`);
        }}
        onApplyAll={() => action.set("apply-all")}
      />
      {decision() !== "pending" ? (
        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
          <ToneButton
            testID="demo-dv-reset"
            variant="secondary"
            size="sm"
            label={zh() ? "重置审阅态" : "Reset review"}
            onPress={() => {
              decision.set("pending");
              action.set("");
            }}
          />
        </View>
      ) : null}
      <Text
        testID="demo-dv-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
