import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { StarterKit, createRichEditor, selectAll, setTextSelection, type RichEditorRef } from "nsh/base";
import { ToneButton, ToneRichTextEditor } from "nsh-tone";

const LONG_MD = [
  "# Long note",
  "",
  "First paragraph with enough words to wrap across more than one line inside the narrow editor column and push the document height down.",
  "",
  "Second paragraph with **bold** and *italic* words plus more text that keeps the document tall.",
  "",
  "## Section",
  "",
  "- alpha",
  "- beta",
  "- gamma",
  "",
  "> A quoted line that also takes room in the document.",
  "",
  "```",
  "const answer = 42;",
  "```",
  "",
  "Last paragraph.",
].join("\n");

function RichTextFixture() {
  const basicRev = signal("0");
  const basicSel = signal("none");
  const basicSize = signal("none");
  const basicFocus = signal("none");
  const extRev = signal("0");
  const extMd = signal("none");
  const extState = signal("none");
  const extSel = signal("none");
  let basicRef: RichEditorRef | null = null;
  const external = createRichEditor({
    extensions: [StarterKit.configure()],
    content: "# External\n\nOpen **boldword** and tail.",
    format: "markdown",
  });
  const syncExternal = () => {
    extMd.set(external.getMarkdown().replace(/\n/g, "\\n"));
    let active = "none";
    try {
      const parts: string[] = [];
      for (const mark of ["bold", "italic", "underline", "strike", "code"]) {
        if (external.isActive(mark)) parts.push(mark);
      }
      if (external.isActive("heading", { level: 1 })) parts.push("h1");
      if (external.isActive("heading", { level: 2 })) parts.push("h2");
      if (external.isActive("heading", { level: 3 })) parts.push("h3");
      for (const node of ["bulletList", "orderedList", "blockquote", "codeBlock"]) {
        if (external.isActive(node)) parts.push(node);
      }
      active = parts.join(",") || "none";
    } catch {}
    extState.set(`${active};u${external.undoDepth};r${external.redoDepth}`);
    const sel = external.selection as { type?: string; anchor?: number; head?: number };
    extSel.set(sel.type === "all" ? "all" : `${sel.anchor}-${sel.head}`);
  };
  external.on("revision", syncExternal);
  external.on("selectionUpdate", syncExternal);
  syncExternal();

  return (
    <View style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text>RichTextEditor fixtures</Text>
        <ToneButton
          testID="rt-scheme"
          label="Toggle scheme"
          size="sm"
          variant="ghost"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
        <ToneButton
          testID="rt-basic-blur"
          label="Blur"
          size="sm"
          variant="ghost"
          onPress={() => basicRef?.blur()}
        />
        <ToneButton
          testID="rt-basic-focus"
          label="Focus"
          size="sm"
          variant="ghost"
          onPress={() => basicRef?.focus()}
        />
        <ToneButton
          testID="rt-ext-replace"
          label="Replace external"
          size="sm"
          variant="ghost"
          onPress={() => external.setContent("## Replaced title\n\nFresh **body** text.", "markdown")}
        />
        <ToneButton
          testID="rt-ext-typed"
          label="External insert"
          size="sm"
          variant="ghost"
          onPress={() => external.insertContent("INSERTED ", "text")}
        />
        <ToneButton
          testID="rt-ext-selectall"
          label="Select all external"
          size="sm"
          variant="ghost"
          onPress={() => external.run(selectAll())}
        />
        <ToneButton
          testID="rt-ext-selecthead"
          label="Select heading external"
          size="sm"
          variant="ghost"
          onPress={() => external.run(setTextSelection(1, 9))}
        />
        <ToneButton
          testID="rt-ext-selectbody"
          label="Select body external"
          size="sm"
          variant="ghost"
          onPress={() => external.run(setTextSelection(11, 35))}
        />
      </View>

      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 420 }}>
          <ToneRichTextEditor
            testID="rt-basic"
            label="Notes"
            required
            description="Markdown supported"
            format="markdown"
            content={"# Notes\n\nStart **bold** and *italic* text.\n\n- one\n- two\n\n> quoted"}
            editorRef={(ref) => {
              basicRef = ref;
            }}
            onChange={({ change }) => basicRev.set(String(change.revision))}
            onSelectionChange={({ selection }) => basicSel.set(`${selection.from}-${selection.to}`)}
            onContentSizeChange={({ contentSize }) => basicSize.set(`${Math.round(contentSize.width)}x${Math.round(contentSize.height)}`)}
            onFocus={() => basicFocus.set(basicFocus() === "none" ? "focus" : `${basicFocus()}|focus`)}
            onBlur={() => basicFocus.set(basicFocus() === "none" ? "blur" : `${basicFocus()}|blur`)}
          />
          <Text testID="rt-basic-rev">{`rev:${basicRev()}`}</Text>
          <Text testID="rt-basic-sel">{`sel:${basicSel()}`}</Text>
          <Text testID="rt-basic-size">{`size:${basicSize()}`}</Text>
          <Text testID="rt-basic-focus-log">{`focus:${basicFocus()}`}</Text>
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor
            testID="rt-empty"
            label="Empty note"
            placeholder="Write your note…"
            onContentSizeChange={({ contentSize }) => basicSize.set(basicSize())}
          />
        </View>

        <View style={{ width: 220 }}>
          <ToneRichTextEditor testID="rt-narrow" label="Narrow" content="Hello" />
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor
            testID="rt-disabled"
            label="Locked"
            description="Cannot edit"
            disabled
            format="markdown"
            content={"# Locked\n\nRead only"}
          />
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor
            testID="rt-readonly"
            label="Readonly"
            description="Selectable but fixed"
            editable={false}
            content="Read only content"
          />
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor
            testID="rt-invalid"
            label="Summary"
            required
            description="Server message"
            error="Add a title"
            content="Draft"
          />
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor
            testID="rt-flagged"
            label="Flagged"
            description="Needs review"
            invalid
            content="Flagged body"
          />
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor
            testID="rt-custom"
            label="Custom toolbar"
            placeholder="Custom placeholder"
            accessibilityLabel="Custom editor"
            toolbarActions={["bold", "italic", "heading2", "undo"]}
          />
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor
            testID="rt-notoolbar"
            label="No toolbar"
            toolbar={false}
            format="markdown"
            content="> Quoted only"
          />
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor
            testID="rt-minmax"
            label="Long"
            minHeight={160}
            maxHeight={220}
            format="markdown"
            content={LONG_MD}
          />
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor
            testID="rt-html"
            label="HTML"
            format="html"
            content={`<h2>Rich heading</h2><p>Hello <strong>HTML</strong> <em>em</em> <u>under</u> <s>strike</s> <code>code</code> <a href="https://example.com">link</a> world</p>`}
          />
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor testID="rt-text" label="Plain" format="text" content={"Plain text\nSecond line"} />
        </View>

        <View style={{ width: 360 }}>
          <ToneRichTextEditor
            testID="rt-external"
            label="External"
            editor={external}
            onChange={({ change }) => extRev.set(String(change.revision))}
          />
          <Text testID="rt-ext-md">{`md:${extMd()}`}</Text>
          <Text testID="rt-ext-rev">{`rev:${extRev()}`}</Text>
          <Text testID="rt-ext-state">{`state:${extState()}`}</Text>
          <Text testID="rt-ext-sel">{`sel:${extSel()}`}</Text>
        </View>

        <View style={{ width: 320 }}>
          <ToneRichTextEditor testID="rt-errflag" label="Err flag" error description="Shown because only a flag" content="Body" />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <RichTextFixture />
  </Window>
));
