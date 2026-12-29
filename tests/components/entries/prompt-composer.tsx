import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { TonePromptComposer, type ToneMentionChip, type TonePromptAttachment } from "nsh-tone";
import thumb from "../assets/file-thumb.png";

const muted = () => String(token("tone-ink-muted"));

function PromptComposerFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  const text = signal("");
  const sent = signal(0);
  const action = signal("none");
  const model = signal("gpt-5");
  const mainAttachments = signal<ReadonlyArray<TonePromptAttachment>>([]);
  const mainMentions = signal<ReadonlyArray<ToneMentionChip>>([
    { id: "m1", label: "handbook.md", kind: "file" },
  ]);

  const streaming = signal(false);
  const stopped = signal(0);

  const cbText = signal("");
  const cbAction = signal("none");
  const cbAttachments = signal<ReadonlyArray<TonePromptAttachment>>([
    { id: "img", name: "diagram.png", kind: "image", previewUrl: thumb, size: "128 KB" },
    { id: "doc", name: "spec.pdf", kind: "file", size: "1.2 MB" },
    { id: "rec", name: "memo.mp3", kind: "audio" },
  ]);
  const cbMentions = signal<ReadonlyArray<ToneMentionChip>>([
    { id: "a", label: "handbook.md", kind: "file" },
    { id: "b", label: "summarize", kind: "skill" },
    { id: "c", label: "format", kind: "command" },
    { id: "d", label: "sync", kind: "plugin" },
  ]);

  const slashCommands = [
    { id: "summarize", command: "summarize", label: "Summarize", description: "Summarize the thread" },
    { id: "translate", command: "translate", label: "Translate", description: "Translate selection" },
    { id: "review", command: "review", label: "Review code" },
  ];
  const mentionCandidates: ReadonlyArray<ToneMentionChip> = [
    { id: "f1", label: "handbook.md", kind: "file" },
    { id: "f2", label: "release-notes.md", kind: "file" },
    { id: "s1", label: "summarize", kind: "skill" },
    { id: "p1", label: "sync", kind: "plugin" },
    { id: "c1", label: "format", kind: "command" },
  ];
  const models = [
    { value: "gpt-5", label: "GPT-5", group: "OpenAI", badge: "fast" },
    { value: "claude", label: "Claude", group: "Anthropic", provider: "Anthropic" },
    { value: "legacy", label: "Legacy", group: "Anthropic", disabled: true },
  ];

  const addFiles = (files: File[]) => {
    const names = files.map((f) => f.name);
    const base = mainAttachments().length;
    mainAttachments.update((prev) => [
      ...prev,
      ...files.map((f, i) => ({
        id: `file-${base + i + 1}`,
        name: f.name,
        kind: /\.(png|jpe?g|gif|webp)$/i.test(f.name) ? ("image" as const) : ("file" as const),
        size: "12 KB",
        ...(/\.(png|jpe?g|gif|webp)$/i.test(f.name) ? { previewUrl: thumb } : {}),
      })),
    ]);
    action.set(`files:${names.join(",")}`);
  };

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6 }}>
          <Text>toggle scheme</Text>
        </View>
        <View
          testID="toggle-stream"
          role="button"
          focusable
          onPress={() => streaming.set(!streaming())}
          style={{ padding: 6 }}
        >
          <Text>toggle streaming</Text>
        </View>
      </View>
      <Text testID="pc-main-log" style={{ fontSize: 12, color: muted(), numberOfLines: 1 }}>
        {`sent ${sent()} · action ${action()} · model ${model()} · text [${text()}] · attachments ${mainAttachments().map((a) => a.name).join(",") || "none"} · mentions ${mainMentions().map((m) => m.label).join(",") || "none"}`}
      </Text>
      <Text testID="pc-stream-log" style={{ fontSize: 12, color: muted(), numberOfLines: 1 }}>
        {`streaming ${streaming() ? 1 : 0} · stopped ${stopped()}`}
      </Text>
      <Text testID="pc-cb-log" style={{ fontSize: 12, color: muted(), numberOfLines: 1 }}>
        {`text [${cbText()}] · action ${cbAction()} · attachments ${cbAttachments().map((a) => a.name).join(",") || "none"} · mentions ${cbMentions().map((m) => m.label).join(",") || "none"}`}
      </Text>

      <View style={{ width: 520 }}>
        <TonePromptComposer
          testID="pc-main"
          value={text()}
          onChange={text.set}
          onSubmit={() => {
            sent.set(sent() + 1);
            action.set(`submit:${text()}`);
          }}
          slashCommands={slashCommands}
          mentionCandidates={mentionCandidates}
          mentions={mainMentions()}
          onRemoveMention={(id) => {
            mainMentions.set(mainMentions().filter((m) => m.id !== id));
            action.set(`remove-mention:${id}`);
          }}
          attachments={mainAttachments()}
          onRemoveAttachment={(id) => {
            mainAttachments.set(mainAttachments().filter((a) => a.id !== id));
            action.set(`remove-attachment:${id}`);
          }}
          onFilesAdded={addFiles}
          accept=".md,.png"
          models={models}
          model={model()}
          onModelChange={(m) => {
            model.set(m);
            action.set(`model:${m}`);
          }}
          modelParams={{ temperature: 0.7 }}
          contextPercent={42}
          locale="en"
          placeholder="Ask, type / command, or @mention..."
        />
      </View>

      <View style={{ width: 520 }}>
        <TonePromptComposer
          testID="pc-stream"
          value="Generating response"
          onChange={() => {}}
          onSubmit={() => {}}
          streaming={streaming()}
          onStop={() => {
            stopped.set(stopped() + 1);
            streaming.set(false);
          }}
          contextPercent={85}
          locale="en"
        />
      </View>

      <View style={{ width: 520 }}>
        <TonePromptComposer
          testID="pc-cb"
          value={cbText()}
          onChange={cbText.set}
          onSubmit={() => {}}
          slashCommands={slashCommands}
          mentionCandidates={mentionCandidates}
          onSelectSlashCommand={(cmd) => cbAction.set(`slash:${cmd.command}`)}
          onSelectMention={(m) => cbAction.set(`mention:${m.label}`)}
          mentions={cbMentions()}
          onRemoveMention={(id) => {
            cbMentions.set(cbMentions().filter((m) => m.id !== id));
            cbAction.set(`remove-mention:${id}`);
          }}
          attachments={cbAttachments()}
          onRemoveAttachment={(id) => {
            cbAttachments.set(cbAttachments().filter((a) => a.id !== id));
            cbAction.set(`remove-attachment:${id}`);
          }}
          onAddAttachment={() => cbAction.set("add-attachment")}
          contextPercent={120}
          locale="zh"
        />
      </View>

      <View style={{ width: 520 }}>
        <TonePromptComposer
          testID="pc-extra"
          value=""
          onChange={() => {}}
          onSubmit={() => {}}
          models={models}
          model={model()}
          onModelChange={(m) => {
            model.set(m);
            action.set(`model:${m}`);
          }}
          footerAccessory={
            <View testID="pc-extra-accessory" style={{ width: 64, height: 28, justifyContent: "center" }}>
              <Text>Effort</Text>
            </View>
          }
          contextPercent={10}
          locale="en"
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <PromptComposerFixture />
  </Window>
));
