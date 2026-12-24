import { signal, Text, View, token } from "nsh";
import { ToneRichTextEditor } from "nsh-tone";

const RELEASE_NOTES = [
  "# Release notes",
  "",
  "A **short** summary with *emphasis* and `inline code`.",
  "",
  "- Draft the changelog",
  "- Ship the gallery",
  "",
  "> Keep the tone calm and clear.",
].join("\n");

/**
 * Gallery demo for `rich-text-editor` (ToneRichTextEditor): a rich note
 * seeded from Markdown, with the Tone formatting toolbar and an edit
 * revision readout fed by `onChange`.
 */
export function RichTextEditorDemo() {
  const revision = signal("0");
  return (
    <View testID="demo-rich" style={{ gap: 8 }}>
      <ToneRichTextEditor
        testID="demo-rich-editor"
        label="Release notes"
        required
        description="Markdown content · bold, italic, headings, lists, quote and code"
        format="markdown"
        content={RELEASE_NOTES}
        placeholder="Write a note…"
        onChange={({ change }) => revision.set(String(change.revision))}
      />
      <Text testID="demo-rich-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Draft · revision ${revision()}`}
      </Text>
    </View>
  );
}
