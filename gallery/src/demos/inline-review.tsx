import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneInlineReview,
  toneFontFamily,
  type ToneInlineReviewStatus,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const ORIGINAL = "maxRetries: 1, timeoutMs: 2000, keepAlive: false";
const PROPOSED = "maxRetries: 3, timeoutMs: 5000, keepAlive: true";

export function InlineReviewDemo() {
  const locale = signal<"en" | "zh">("en");
  const status = signal<ToneInlineReviewStatus>("pending");
  const action = signal("");

  const zh = (): boolean => locale() === "zh";
  const rationale = (): string =>
    zh()
      ? "开启长连接与指数退避，可减少 92% 的瞬时连接抖动。"
      : "Keep-alive with bounded retries removes 92% of connection spikes.";
  const statusLine = (): string =>
    `${locale()} · ${status()} · action: ${action() || "none"}`;

  return (
    <View testID="demo-ir" style={{ gap: 12, width: 512, maxWidth: "100%", alignSelf: "center" }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }}>
        <ToneButton
          testID="demo-ir-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <ToneInlineReview
        testID="demo-ir-review"
        original={ORIGINAL}
        proposed={PROPOSED}
        confidence={0.96}
        source={{ label: "client-pool.ts:42" }}
        status={status()}
        locale={locale()}
        rationale={rationale()}
        onStatusChange={(next) => status.set(next)}
        onAccept={() => action.set("accept")}
        onRevert={() => action.set("revert")}
      />
      {status() !== "pending" ? (
        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
          <ToneButton
            testID="demo-ir-reset"
            variant="secondary"
            size="sm"
            label={zh() ? "重置审阅态" : "Reset review"}
            onPress={() => {
              status.set("pending");
              action.set("");
            }}
          />
        </View>
      ) : null}
      <Text
        testID="demo-ir-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
