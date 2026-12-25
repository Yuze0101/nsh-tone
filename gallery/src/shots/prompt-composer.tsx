import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import thumb from "../assets/file-thumb.png";
import {
  TonePromptComposer,
  toneFontFamily,
  type ToneMentionChip,
  type ToneModelOption,
  type TonePromptAttachment,
  type ToneSlashCommand,
} from "nsh-tone";

const COMMANDS: ReadonlyArray<ToneSlashCommand> = [
  { id: "summarize", command: "summarize", label: "Summarize the thread", description: "Condense the conversation" },
  { id: "translate", command: "translate", label: "Translate selection", description: "Localize to zh-CN" },
  { id: "review", command: "review", label: "Review changes", description: "Check the working diff" },
];

const CANDIDATES: ReadonlyArray<ToneMentionChip> = [
  { id: "handbook", label: "handbook.md", kind: "file" },
  { id: "release", label: "release-notes.md", kind: "file" },
  { id: "summarize", label: "summarize", kind: "skill" },
];

const MODELS: ReadonlyArray<ToneModelOption> = [
  { value: "gpt-5", label: "GPT-5", group: "OpenAI", provider: "OpenAI", badge: "5" },
  { value: "claude", label: "Claude", group: "Anthropic", provider: "Anthropic", badge: "4" },
  { value: "legacy", label: "Legacy 3.5", group: "OpenAI", disabled: true },
];

const ATTACHMENTS: ReadonlyArray<TonePromptAttachment> = [
  { id: "a1", name: "release-notes.md", kind: "file", size: "12 KB" },
  { id: "a2", name: "file-thumb.png", kind: "image", previewUrl: thumb, size: "12 KB" },
];

const MENTIONS_ZH: ReadonlyArray<ToneMentionChip> = [
  { id: "h", label: "handbook.md", kind: "file" },
  { id: "s", label: "summarize", kind: "skill" },
];

function PromptComposerShot() {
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
          TonePromptComposer
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI prompt card · attachments · mentions · model picker · context ring · send / stop
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View style={{ width: 348, gap: 12 }}>
          <TonePromptComposer
            testID="shot-pc-main"
            value="Draft the v3.4.2 release post from @handbook.md for review"
            locale="en"
            onChange={() => {}}
            onSubmit={() => {}}
            mentions={[{ id: "m1", label: "handbook.md", kind: "file" }]}
            attachments={ATTACHMENTS}
            slashCommands={COMMANDS}
            mentionCandidates={CANDIDATES}
            models={MODELS}
            model="gpt-5"
            contextPercent={42}
          />
          <TonePromptComposer testID="shot-pc-mention" value="Ask @sum" locale="en" onChange={() => {}} onSubmit={() => {}} mentionCandidates={CANDIDATES} contextPercent={64} />
        </View>
        <View style={{ width: 348, gap: 12 }}>
          <TonePromptComposer
            testID="shot-pc-stream"
            value="Generating the migration summary…"
            onChange={() => {}}
            onSubmit={() => {}}
            streaming
            onStop={() => {}}
            contextPercent={85}
          />
          <TonePromptComposer
            testID="shot-pc-zh"
            locale="zh-CN"
            value="总结这份文档的关键改动"
            onChange={() => {}}
            onSubmit={() => {}}
            mentions={MENTIONS_ZH}
            attachments={[ATTACHMENTS[0]!]}
            slashCommands={COMMANDS}
            models={MODELS}
            model="claude"
            contextPercent={100}
            accept=".md,.png"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <PromptComposerShot />
  </Window>
));
