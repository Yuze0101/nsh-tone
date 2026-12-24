import { colorScheme, mount, setColorScheme, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneProse, type TextViewDocument, type ToneProseSize } from "nsh-tone";

const article = [
  "# Release notes",
  "",
  "Ship faster with **Tone UI** and *careful typography*. Read the [migration guide](https://tone.example/migrate) before you start, or check `nsh check` for `warnings`.",
  "",
  "## Highlights",
  "",
  "- Markdown and HTML rendering",
  "- Inline `code` spans and **strong** emphasis",
  "- Nested lists:",
  "  - Second level item",
  "  - Another one",
  "",
  "1. First ordered step",
  "2. Second ordered step",
  "",
  "- [x] Streaming replies",
  "- [ ] Your own syntax",
  "",
  "> Read replicas drain cleanly within thirty seconds of regional cutover.",
  "",
  "> [!NOTE]",
  "> Alerts stay tinted and legible in both schemes.",
  "",
  "### Details",
  "",
  "~~Old guidance~~ is replaced by new guidance. Measured at [^1].",
  "",
  "#### Level four",
  "",
  "##### Level five",
  "",
  "###### Level six",
  "",
  "```ts",
  "const ready = true;",
  "export function ship() {",
  "  return ready ? 42 : 0;",
  "}",
  "```",
  "",
  "| Metric | Value |",
  "| --- | --- |",
  "| Latency | 32 ms |",
  "| Region | Tokyo |",
  "",
  "---",
  "",
  "[^1]: See the benchmark notebook.",
].join("\n");

const zhArticle = [
  "# 发布说明",
  "",
  "正文基准为 15pt，中文行高 1.82，最大宽度为 40 个汉字。**重点内容** 加粗，*强调* 斜体，链接 [迁移指南](https://tone.example/zh) 使用下划线。",
  "",
  "## 迁移要点",
  "",
  "- 先预热只读副本连接池",
  "- 旧主节点保留只读窗口",
  "",
  "> 引用块使用左侧边框与柔和背景。",
].join("\n");

const htmlSource = ["<", "h2>Shipping</", "h2>", "<", "p>Orders ship in <", "strong>2 days</", "strong>. Press <", "kbd>K</", "kbd> to <", "mark>highlight</", "mark>.</", "p>", "<", "ul><", "li>Tracked delivery</", "li></", "ul>"].join("");

const documentBlocks: TextViewDocument = {
  blocks: [
    { type: "heading", level: 2, content: [{ type: "text", text: "From blocks" }] },
    { type: "paragraph", content: [{ type: "text", text: "Built as a " }, { type: "strong", content: [{ type: "text", text: "structured document" }] }, { type: "text", text: "." }] },
  ],
};

function ProseFixture() {
  const log = signal("none");
  const dynSize = signal<ToneProseSize>("base");
  const dynMeasure = signal(true);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View style={{ padding: 20, gap: 20, width: 760 }}>
      <Text style={{ fontSize: 20, fontWeight: 600 }}>Prose fixtures</Text>
      <ToneButton testID="prose-toggle-scheme" size="xs" variant="secondary" label="Toggle scheme" onPress={scheme} />
      <Text testID="prose-log" style={{ fontSize: 12 }}>{log()}</Text>

      <View style={{ width: 720 }}>
        <ToneProse testID="prose-main" markdown={article} onLinkPress={(e) => log.set(`link:${e.url}`)} onTaskPress={(e) => log.set(`task:${e.index}:${e.checked}`)} />
      </View>
      <View style={{ width: 720 }}>
        <ToneProse testID="prose-off" markdown={article} measure={false} />
      </View>
      <ToneProse testID="prose-sm" markdown={"Small prose paragraph with **strong** text."} size="sm" />
      <ToneProse testID="prose-lg" markdown={"Large prose paragraph with **strong** text."} size="lg" />
      <ToneProse testID="prose-zh" markdown={zhArticle} lang="zh" />
      <ToneProse testID="prose-html" html={htmlSource} as="article" accessibilityLabel="Shipping notes" />
      <ToneProse testID="prose-doc" document={documentBlocks} locale="en" as="main" />
      <ToneProse testID="prose-plain" markdown={"Plain paragraph with **bold** and *italic* and ~~gone~~ and `code` and [link](https://x.dev)."} accessibilityLabel="Plain prose" />
      <View style={{ gap: 8, width: 720 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <ToneButton testID="prose-size-sm" size="xs" variant="secondary" label="Small" onPress={() => dynSize.set("sm")} />
          <ToneButton testID="prose-size-base" size="xs" variant="secondary" label="Base" onPress={() => dynSize.set("base")} />
          <ToneButton testID="prose-size-lg" size="xs" variant="secondary" label="Large" onPress={() => dynSize.set("lg")} />
          <ToneButton testID="prose-measure-toggle" size="xs" variant="secondary" label="Toggle measure" onPress={() => dynMeasure.set(!dynMeasure())} />
        </View>
        <ToneProse testID="prose-dynamic" markdown={"Dynamic **prose** sample paragraph."} size={dynSize()} measure={dynMeasure()} />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ProseFixture />
  </Window>
));
