import { Text, View } from "nsh";
import {
  ToneCodeBlock,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type ToneCodeTab,
} from "nsh-tone";

const cardTsx = [
  'import { useState } from "react";',
  'import { Button } from "nsh-tone";',
  "",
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

const tokensCss = [
  "/* Tone tokens */",
  ".tone-card {",
  "  --radius: 22px;",
  "  color: var(--ink);",
  "  background: transparent;",
  "}",
].join("\n");

const themeJson = ['{', '  "name": "tone",', '  "version": 2,', '  "dark": true', "}"].join("\n");

const tabs: ToneCodeTab[] = [
  { id: "tsx", label: "card.tsx", code: cardTsx, highlightLines: [4], addedLines: [9], removedLines: [8] },
  { id: "css", label: "tokens.css", code: tokensCss, highlightLines: [4] },
  { id: "json", label: "theme.json", code: themeJson },
];

const motionTs = [
  "export const springs = {",
  "  snappy: { stiffness: 520, damping: 38, mass: 1 },",
  "  tactile: { stiffness: 500, damping: 30, mass: 1 },",
  "  fluid: { stiffness: 420, damping: 34, mass: 1 },",
  "  gentle: { stiffness: 320, damping: 34, mass: 1 },",
  "};",
  "",
  "export function resolve(mode: MotionMode): Spring | null {",
  "  if (mode === 'none') return null;",
  "  if (mode === 'reduced') return springs.gentle;",
  "  return springs[mode] ?? springs.snappy;",
  "}",
].join("\n");

/**
 * Gallery demo for `code-block` (ToneCodeBlock): a tabbed TSX/CSS/JSON
 * snippet with highlighted and inline diff lines, plus a collapsed long
 * snippet with a scrim and expand bar.
 */
export function CodeBlockDemo() {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Code Block 代码块</Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Tabbed snippets with syntax colours, line numbers, highlight and diff lines, wrap and copy actions, plus a collapsible long file.
        </Text>
        <ToneCodeBlock testID="demo-code-tabs" tabs={tabs} />
        <ToneCodeBlock
          testID="demo-code-collapse"
          title="motion.ts"
          language="ts"
          code={motionTs}
          highlightLines={[2]}
          collapsible
          maxVisibleLines={4}
        />
      </View>
    </View>
  );
}
