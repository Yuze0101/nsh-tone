import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneRichTextEditor, toneFontFamily } from "nsh-tone";

const NOTES = [
  "# Release notes",
  "",
  "A **short** summary with *emphasis* and `inline code`.",
  "",
  "- Draft the changelog",
  "- Ship the gallery",
  "",
  "> Keep the tone calm and clear.",
].join("\n");

function RichTextEditorShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>
          ToneRichTextEditor
        </Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI rich text field · formatting toolbar · headings · lists · quote · marks · error
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
        <View style={{ width: 400 }}>
          <ToneRichTextEditor
            testID="shot-rich-main"
            label="Release notes"
            required
            description="Markdown content · live formatting toolbar"
            format="markdown"
            content={NOTES}
            autoFocus
          />
        </View>
        <View style={{ width: 298, gap: 12 }}>
          <ToneRichTextEditor
            testID="shot-rich-error"
            label="Summary"
            required
            error="Add a title"
            placeholder="Write a note…"
            toolbarActions={["bold", "italic", "undo"]}
          />
          <ToneRichTextEditor
            testID="shot-rich-locked"
            label="Locked"
            disabled
            format="markdown"
            content="> Read-only excerpt"
            toolbarActions={["bold", "italic", "undo"]}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><RichTextEditorShot /></Window>);
