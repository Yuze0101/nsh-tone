import { colorScheme, mount, setColorScheme, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneCodeBlock, type ToneCodeTab } from "nsh-tone";

const tsxCode = [
  'import { useState } from "react";',
  'import { Button } from "nsh-tone";',
  "// Primary action card",
  "export function Card({ title }: { title: string }) {",
  "  const [count, setCount] = useState(0);",
  "  return (",
  '    <View className="card" onPress={() => setCount(count + 1)}>',
  '      <Text data-role="title">{title}</Text>',
  '      <Button label={"Clicked " + count} />',
  "    </View>",
  "  );",
  "}",
].join("\n");

const cssCode = [
  "/* Tone tokens */",
  ".tone-card {",
  "  --radius: 22px;",
  "  color: var(--ink);",
  "  background: transparent;",
  "}",
].join("\n");

const jsonCode = ['{', '  "name": "tone",', '  "version": 2,', '  "dark": true', "}"].join("\n");

const mainTabs: ToneCodeTab[] = [
  { id: "tsx", label: "card.tsx", code: tsxCode, highlightLines: [4], addedLines: [9], removedLines: [8] },
  { id: "css", label: "tokens.css", code: cssCode, highlightLines: [4] },
  { id: "json", label: "theme.json", code: jsonCode },
];

const colorCode = ['const answer = 42;', 'function greet(name) {', '  return "hi";', "}", "greet(answer);"].join("\n");

const longTs = Array.from({ length: 20 }, (_, i) => `const value${i + 1} = ${i + 1};`).join("\n");
const scrollTs = Array.from({ length: 30 }, (_, i) => `const row${i + 1} = "row ${i + 1}";`).join("\n");
const wrapCode = [
  'const notice = "The quick brown fox jumps over the lazy dog while the tone code surface gracefully wraps this long line onto multiple visual rows";',
].join("\n");
const linesCode = ["const a = 1;", "const b = 2;", "const c = 3;", "const d = 4;", "const e = 5;"].join("\n");
const diffCode = ["@@ -1,2 +1,2 @@", "-const old = 1;", "+const next = 2;", " const same = 3;"].join("\n");

function CodeBlockFixture() {
  const log = signal("none");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  return (
    <View style={{ padding: 20, gap: 20, width: 720 }}>
      <Text style={{ fontSize: 20, fontWeight: 600 }}>Code block fixtures</Text>
      <ToneButton testID="cb-toggle-scheme" size="xs" variant="secondary" label="Toggle scheme" onPress={scheme} />
      <Text testID="cb-log" style={{ fontSize: 12 }}>{log()}</Text>

      <ToneCodeBlock testID="cb-main" tabs={mainTabs} />
      <ToneCodeBlock testID="cb-colors" title="colors.ts" language="ts" code={colorCode} />
      <ToneCodeBlock
        testID="cb-start"
        title="start.ts"
        language="ts"
        code={"const a = 1;\nconst b = 2;\nconst c = 3;"}
        startingLineNumber={10}
        highlightLines={[11]}
      />
      <ToneCodeBlock
        testID="cb-lines"
        title="lines.ts"
        language="ts"
        code={linesCode}
        highlightLines={[3]}
        addedLines={[2]}
        removedLines={[4]}
      />
      <ToneCodeBlock testID="cb-diff" title="change.diff" code={diffCode} />
      <ToneCodeBlock
        testID="cb-plain"
        title="notes.txt"
        language="text"
        code={"plain notes\nsecond line"}
        showLineNumbers={false}
        highlight={false}
        copyable={false}
        showWrapToggle={false}
      />
      <ToneCodeBlock testID="cb-wrap" title="wrap.ts" language="ts" code={wrapCode} defaultWrap />
      <ToneCodeBlock testID="cb-collapse" title="long.ts" language="ts" code={longTs} collapsible maxVisibleLines={6} />
      <ToneCodeBlock testID="cb-height" title="scroll.ts" language="ts" code={scrollTs} maxHeight={132} />
      <ToneCodeBlock
        testID="cb-zh"
        title="app.tsx"
        language="ts"
        code={longTs}
        locale="zh-CN"
        collapsible
        maxVisibleLines={4}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <CodeBlockFixture />
  </Window>
));
