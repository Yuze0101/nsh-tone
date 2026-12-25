import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneButton, ToneChatMessage, toneFontFamily } from "nsh-tone";

function ShotAvatar(props: { letter: string }) {
  return (
    <View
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

const ANSWER =
  "The 3.4.2 release ships on Thursday. Migration is automatic for workspaces on the current schema; legacy archives keep read-only access.";

function ChatMessageShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneChatMessage
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI conversation messages · system pill · user bubble · assistant stream / aborted / error
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View style={{ width: 348, gap: 10 }}>
          <ToneChatMessage
            testID="shot-cm-system"
            role="system"
            locale="en"
            content="Context compacted — 12 earlier messages summarized."
          />
          <ToneChatMessage
            testID="shot-cm-user"
            role="user"
            locale="en"
            author="Ada"
            avatar={<ShotAvatar letter="A" />}
            content="Explain the 3.4.2 release timeline and migration steps."
            copyText="Explain the 3.4.2 release timeline and migration steps."
            timestamp="09:14"
          />
          <ToneChatMessage
            testID="shot-cm-ai"
            role="assistant"
            locale="en"
            author="Tone"
            avatar={<ShotAvatar letter="T" />}
            meta={<ToneBadge tone="ai" label="Reasoning · 3 steps" />}
            content={ANSWER}
            citations={<Text style={{ fontSize: 13, color: String(token("tone-ink-muted")) }}>Sources: handbook.md</Text>}
            copyText={ANSWER}
            timestamp="09:14"
            onRetry={() => {}}
            actions={<ToneButton variant="ghost" size="sm" label="Share" />}
          />
        </View>
        <View style={{ width: 348, gap: 10 }}>
          <ToneChatMessage
            testID="shot-cm-stream"
            role="assistant"
            locale="en"
            author="Tone"
            avatar={<ShotAvatar letter="T" />}
            streaming
            content="Streaming the migration checklist"
          />
          <ToneChatMessage
            testID="shot-cm-aborted"
            role="assistant"
            locale="en"
            status="aborted"
            author="Tone"
            avatar={<ShotAvatar letter="T" />}
            content="The answer was cut off after the quota reset."
            copyText="The answer was cut off after the quota reset."
            timestamp="09:15"
          />
          <ToneChatMessage
            testID="shot-cm-error"
            role="assistant"
            locale="en"
            status="error"
            author="Tone"
            avatar={<ShotAvatar letter="T" />}
            content="Partial answer before the upstream timeout."
            error="Upstream timed out after 30s."
            timestamp="09:16"
            onRetry={() => {}}
          />
          <ToneChatMessage
            testID="shot-cm-zh"
            role="user"
            locale="zh-CN"
            author="林"
            content="总结一下发布说明"
            copyText="总结一下发布说明"
            timestamp="09:20"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ChatMessageShot />
  </Window>
));
