import { signal, Text, token, View } from "nsh";
import { ToneInlineEdit } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));

/**
 * Gallery demo for `inline-edit` (ToneInlineEdit): a document header with a
 * controlled title (validation + select-all) and a multiline summary, plus
 * small and display size samples and a live status line.
 */
export function InlineEditDemo() {
  const title = signal("Q3 Infrastructure Roadmap");
  const summary = signal("Multi-region database failover and edge cache rollout.");
  const saves = signal(0);
  const state = signal("resting");
  const status = () =>
    `${saves()} saves · title ${title().length} chars · summary ${summary().length} chars · ${state()}`;
  return (
    <View testID="demo-inline-edit" style={{ gap: 10 }}>
      <View
        style={{
          borderRadius: 22,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: surface(),
          padding: 16,
          gap: 6,
        }}
      >
        <ToneInlineEdit
          testID="demo-ie-title"
          size="lg"
          value={title()}
          selectAllOnFocus
          placeholder="Enter document title..."
          validate={(next) => (next.length < 3 ? "Title needs at least 3 chars" : null)}
          onSave={(v) => {
            title.set(v);
            saves.update((n) => n + 1);
          }}
          onEditingChange={(e) => state.set(e ? "editing title" : "resting")}
        />
        <ToneInlineEdit
          testID="demo-ie-summary"
          multiline
          rows={2}
          size="md"
          value={summary()}
          placeholder="Add summary..."
          onSave={(v) => {
            summary.set(v);
            saves.update((n) => n + 1);
          }}
          onEditingChange={(e) => state.set(e ? "editing summary" : "resting")}
        />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <ToneInlineEdit testID="demo-ie-sm" size="sm" defaultValue="Small inline label" />
        <ToneInlineEdit testID="demo-ie-display" size="display" defaultValue="Display" />
      </View>
      <Text testID="demo-ie-status" style={{ fontSize: 12, color: inkMuted() }}>
        {status()}
      </Text>
    </View>
  );
}
