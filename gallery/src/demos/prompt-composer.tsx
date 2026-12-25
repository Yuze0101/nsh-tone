import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneIcon,
  TonePromptComposer,
  type ToneMentionChip,
  type ToneModelOption,
  type TonePromptAttachment,
  type ToneSlashCommand,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const COMMANDS: ReadonlyArray<ToneSlashCommand> = [
  { id: "summarize", command: "summarize", label: "Summarize the thread", description: "Condense the conversation", icon: <ToneIcon name="file-text" size={14} /> },
  { id: "translate", command: "translate", label: "Translate selection", icon: <ToneIcon name="layers" size={14} /> },
  { id: "review", command: "review", label: "Review changes", icon: <ToneIcon name="search" size={14} /> },
];

const MENTIONS: ReadonlyArray<ToneMentionChip> = [
  { id: "handbook", label: "handbook.md", kind: "file" },
  { id: "release", label: "release-notes.md", kind: "file" },
  { id: "summarize", label: "summarize", kind: "skill" },
];

const MODELS: ReadonlyArray<ToneModelOption> = [
  { value: "gpt-5", label: "GPT-5", group: "OpenAI", provider: "OpenAI", badge: "5" },
  { value: "claude", label: "Claude", group: "Anthropic", provider: "Anthropic", badge: "4" },
  { value: "legacy", label: "Legacy 3.5", group: "OpenAI", disabled: true },
];

const SEED_ATTACHMENTS: ReadonlyArray<TonePromptAttachment> = [
  { id: "a1", name: "release-notes.md", kind: "file", size: "12 KB" },
];

/**
 * Gallery demo for `prompt-composer` (TonePromptComposer): live text, slash
 * completion, mention chips, attachment chips, model picker, context ring and
 * streaming stop.
 */
export function PromptComposerDemo() {
  const value = signal("Draft the v3.4.2 release post from @handbook.md for review");
  const mentions = signal<ReadonlyArray<ToneMentionChip>>([{ id: "handbook", label: "handbook.md", kind: "file" }]);
  const attachments = signal<ReadonlyArray<TonePromptAttachment>>(SEED_ATTACHMENTS);
  const model = signal("gpt-5");
  const streaming = signal(false);
  const sent = signal(0);
  const stopped = signal(0);
  const last = signal("none");
  return (
    <View testID="demo-pc-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-pc-stream"
          size="xs"
          variant="secondary"
          label={streaming() ? "Streaming on" : "Toggle streaming"}
          onPress={() => streaming.set(!streaming())}
        />
        <ToneButton
          testID="demo-pc-reset"
          size="xs"
          variant="secondary"
          label="Reset"
          onPress={() => {
            value.set("Draft the v3.4.2 release post from @handbook.md for review");
            mentions.set([{ id: "handbook", label: "handbook.md", kind: "file" }]);
            attachments.set(SEED_ATTACHMENTS);
            model.set("gpt-5");
            streaming.set(false);
            sent.set(0);
            stopped.set(0);
            last.set("none");
          }}
        />
      </View>
      <TonePromptComposer
        testID="demo-pc"
        locale="en"
        value={value()}
        onChange={(v) => value.set(v)}
        onSubmit={() => {
          sent.set(sent() + 1);
          last.set(value().trim());
          value.set("");
        }}
        onStop={() => {
          stopped.set(stopped() + 1);
          streaming.set(false);
        }}
        streaming={streaming()}
        mentions={mentions()}
        onRemoveMention={(id) => mentions.set(mentions().filter((m) => m.id !== id))}
        attachments={attachments()}
        onRemoveAttachment={(id) => attachments.set(attachments().filter((a) => a.id !== id))}
        onFilesAdded={(files) => {
          const next = files.map((f, i) => ({
            id: `f${attachments().length + i + 1}`,
            name: f.name,
            kind: f.type.startsWith("image/") ? ("image" as const) : ("file" as const),
            size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
          }));
          attachments.set([...attachments(), ...next]);
        }}
        slashCommands={COMMANDS}
        mentionCandidates={MENTIONS}
        models={MODELS}
        model={model()}
        onModelChange={(v) => model.set(v)}
        contextPercent={42}
        accept=".md,.png"
      />
      <Text testID="demo-pc-status" style={{ fontSize: 12, color: muted() }}>
        {`sent ${sent()} · stopped ${stopped()} · model ${model()} · last ${last()} · chars ${value().length}`}
      </Text>
    </View>
  );
}
