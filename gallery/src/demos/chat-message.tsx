import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneChatMessage, type ToneChatMessageStatus } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const STATES: ReadonlyArray<ToneChatMessageStatus> = ["normal", "aborted", "error"];

/**
 * Gallery demo for `chat-message` (ToneChatMessage): a compact system/user/
 * assistant thread with live streaming, outcome cycling (normal / aborted /
 * error), retry counting and copy/regenerate footers.
 */
export function ChatMessageDemo() {
  const streaming = signal(false);
  const state = signal<ToneChatMessageStatus>("normal");
  const retries = signal(0);
  const cycle = () => {
    const i = STATES.indexOf(state());
    state.set(STATES[(i + 1) % STATES.length]!);
  };
  return (
    <View testID="demo-cm-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-cm-stream"
          size="xs"
          variant="secondary"
          label={streaming() ? "Streaming on" : "Toggle streaming"}
          onPress={() => streaming.set(!streaming())}
        />
        <ToneButton
          testID="demo-cm-state"
          size="xs"
          variant="secondary"
          label={`State: ${state()}`}
          onPress={cycle}
        />
        <ToneButton
          testID="demo-cm-reset"
          size="xs"
          variant="secondary"
          label="Reset"
          onPress={() => {
            streaming.set(false);
            state.set("normal");
            retries.set(0);
          }}
        />
      </View>
      <ToneChatMessage
        testID="demo-cm-thread"
        role="system"
        locale="en"
        content="Context compacted — 3 earlier messages summarized."
      />
      <ToneChatMessage
        testID="demo-cm-user"
        role="user"
        locale="en"
        author="Ada"
        content="Summarize the migration notes for 3.4.2."
        copyText="Summarize the migration notes for 3.4.2."
        timestamp="09:14"
      />
      <ToneChatMessage
        testID="demo-cm-ai"
        role="assistant"
        locale="en"
        author="Tone"
        content="Migration is automatic for workspaces on the current schema; legacy archives keep read-only access."
        copyText="Migration is automatic for workspaces on the current schema; legacy archives keep read-only access."
        streaming={streaming()}
        status={streaming() ? "normal" : state()}
        timestamp="09:14"
        onRetry={() => retries.set(retries() + 1)}
      />
      <Text testID="demo-cm-status" style={{ fontSize: 12, color: muted() }}>
        {`retries ${retries()} · streaming ${streaming() ? "on" : "off"} · state ${state()}`}
      </Text>
    </View>
  );
}
