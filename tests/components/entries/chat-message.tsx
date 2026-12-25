import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneButton, ToneChatMessage } from "nsh-tone";

function AvatarLetter(props: { id: string; letter: string }) {
  return (
    <View
      testID={props.id}
      style={{
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: String(token("tone-bg-subtle")),
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: 600, lineHeight: 16, color: String(token("tone-ink")) }}>
        {props.letter}
      </Text>
    </View>
  );
}

const ASSISTANT_TEXT =
  "The 3.4.2 release ships on Thursday. Migration is automatic for workspaces on the current schema.";

function ChatFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const streaming = signal(false);
  const retries = signal(0);
  const actions = signal(0);
  const bumpAction = (name: string) => actions.set(actions() + 1);
  return (
    <View style={{ flex: 1, padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton testID="toggle-scheme" size="xs" variant="secondary" label="Toggle scheme" onPress={scheme} />
        <ToneButton
          testID="toggle-stream"
          size="xs"
          variant="secondary"
          label={streaming() ? "Streaming on" : "Toggle streaming"}
          onPress={() => streaming.set(!streaming())}
        />
      </View>
      <View testID="chat-column" style={{ width: 860, gap: 18 }}>
        <ToneChatMessage
          testID="cm-system"
          role="system"
          content="Context compacted — 12 earlier messages summarized."
        />
        <ToneChatMessage
          testID="cm-user"
          role="user"
          author="Ada"
          avatar={<AvatarLetter id="cm-user-avatar-el" letter="A" />}
          content="Explain the release timeline for Tone 3.4.2."
          copyText="Explain the release timeline for Tone 3.4.2."
          timestamp="09:14"
          actions={
            <ToneButton
              testID="cm-user-edit"
              variant="ghost"
              size="sm"
              label="Edit"
              onPress={() => bumpAction("edit")}
            />
          }
        />
        <ToneChatMessage
          testID="cm-ai"
          role="assistant"
          author="Tone"
          avatar={<AvatarLetter id="cm-ai-avatar-el" letter="T" />}
          meta={
            <View testID="cm-ai-meta-el">
              <ToneBadge tone="ai" label="Reasoning · 3 steps" />
            </View>
          }
          content={ASSISTANT_TEXT}
          citations={<Text testID="cm-ai-cite-el" style={{ fontSize: 13 }}>Sources: handbook.md</Text>}
          copyText={ASSISTANT_TEXT}
          onRetry={() => retries.set(retries() + 1)}
          timestamp="09:14"
          actions={
            <ToneButton
              testID="cm-ai-share"
              variant="ghost"
              size="sm"
              label="Share"
              onPress={() => bumpAction("share")}
            />
          }
        />
        <ToneChatMessage
          testID="cm-stream"
          role="assistant"
          status="aborted"
          streaming={streaming()}
          content="Streaming migration steps…"
          copyText="Streaming migration steps…"
          timestamp="09:15"
        />
        <ToneChatMessage
          testID="cm-error"
          role="assistant"
          status="error"
          content="Partial answer before the failure."
          timestamp="09:16"
          onRetry={() => retries.set(retries() + 1)}
        />
        <ToneChatMessage
          testID="cm-error-custom"
          role="assistant"
          status="error"
          error="Upstream timed out after 30s."
          content="Partial answer."
        />
        <ToneChatMessage
          testID="cm-jsx"
          role="assistant"
          streaming={true}
          content={<Text testID="cm-jsx-el">Custom JSX content</Text>}
        />
        <ToneChatMessage
          testID="cm-zh-user"
          role="user"
          locale="zh-CN"
          author="林"
          content="总结一下发布说明"
          copyText="总结一下发布说明"
          timestamp="09:20"
        />
        <ToneChatMessage
          testID="cm-zh-ai"
          role="assistant"
          locale="zh-CN"
          status="error"
          content="正在总结…"
          timestamp="09:20"
          onRetry={() => retries.set(retries() + 1)}
        />
      </View>
      <Text testID="cm-log" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`retries ${retries()} · actions ${actions()} · streaming ${streaming() ? "on" : "off"}`}
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ChatFixture />
  </Window>
));
