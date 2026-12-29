import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneStreamMarkdown,
  type ToneStreamCitation,
  type ToneStreamCaret,
} from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

const STATIC_MD = `### Sync summary

Sync **verified** for *all* workspaces; see [the runbook](https://example.com/runbook) and \`sync-policy.ts\`.

- Verified 46 workspaces
- Audited merge rules

> Snapshots settle in 15 seconds.

| Region | P95 |
| --- | --- |
| us-east | 37 ms |
| eu-west | 41 ms |

\`\`\`bash
tonenote sync verify --workspace handbook-v3
tonenote sync status
\`\`\`

---
Done.`;

const LONG_CODE_MD = `Intro:

\`\`\`ts
const a = 1;
const b = 2;
const c = 3;
const d = 4;
const e = 5;
const f = 6;
const g = 7;
const h = 8;
const i = 9;
const j = 10;
const k = 11;
const l = 12;
\`\`\``;

const CITATIONS: ToneStreamCitation[] = [
  {
    id: "c1",
    index: 1,
    title: "ToneNote sync changelog",
    domain: "tonenote.dev",
    url: "https://example.com/changelog",
    excerpt: "Incremental snapshot protocol ships 15-second writes.",
    confidence: 0.92,
    publishedAt: "2026-12-01",
  },
  {
    id: "c2",
    index: 2,
    title: "Latency report",
    domain: "status.tonenote.dev",
    excerpt: "Five-region P95 latency dropped to 37ms.",
  },
];

const CITED_MD = `ToneNote sync **verified** [1] and latency dropped [2]; missing [9] stays literal and \`code [1]\` is untouched.

- Plain list item
`;

const ZH_MD = `### 同步巡检简报

文档同步服务已切换至 **15 秒**增量快照协议，延迟降至 \`37 ms\`。

- 已校验 46 个工作区
- 已核对 \`sync-policy.ts\`

\`\`\`bash
tonenote sync verify --workspace handbook-v3
\`\`\``;

function StreamMarkdownFixture() {
  const citeLog = signal<string[]>([]);
  const streamText = signal("**Stre");
  const animating = signal(true);
  const caret = signal<ToneStreamCaret>("block");
  const pushCite = (id: string): void => {
    citeLog.update((list) => [...list.slice(-10), id]);
  };
  const grow = (): void => {
    streamText.set("**Streaming** reply with `co");
  };
  const finish = (): void => {
    streamText.set("**Streaming** reply with `code` and a list:\n\n- one\n- two");
    animating.set(false);
  };
  const resetStream = (): void => {
    streamText.set("**Stre");
    animating.set(true);
    caret.set("block");
  };

  return (
    <View testID="root" style={{ width: 960, padding: 20, gap: 18, backgroundColor: bg() }}>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ width: 460 }}>
          <ToneStreamMarkdown testID="sm-main">{STATIC_MD}</ToneStreamMarkdown>
        </View>
        <View style={{ width: 460 }}>
          <ToneStreamMarkdown testID="sm-base" size="base" mode="static" content={STATIC_MD} />
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ width: 460 }}>
          <ToneStreamMarkdown testID="sm-compact" density="compact" size="base" mode="static">
            {STATIC_MD}
          </ToneStreamMarkdown>
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ width: 460, gap: 8 }}>
          <Text testID="sm-cite-log" style={{ fontSize: 12, color: muted() }}>
            {citeLog().join(" | ")}
          </Text>
          <ToneStreamMarkdown
            testID="sm-cite"
            mode="static"
            citations={CITATIONS}
            onSelectCitation={(source) => pushCite(source.id)}
          >
            {CITED_MD}
          </ToneStreamMarkdown>
        </View>
        <View style={{ width: 460 }}>
          <ToneStreamMarkdown testID="sm-zh" locale="zh" mode="static">
            {ZH_MD}
          </ToneStreamMarkdown>
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ width: 460, gap: 8 }}>
          <View style={{ flexDirection: "row", gap: 6 }}>
            <ToneButton testID="sm-grow" size="xs" variant="secondary" label="Grow" onPress={grow} />
            <ToneButton testID="sm-finish" size="xs" variant="secondary" label="Finish" onPress={finish} />
            <ToneButton
              testID="sm-circle"
              size="xs"
              variant="secondary"
              label="Circle"
              onPress={() => caret.set("circle")}
            />
            <ToneButton testID="sm-reset" size="xs" variant="ghost" label="Reset" onPress={resetStream} />
          </View>
          <ToneStreamMarkdown
            testID="sm-stream"
            mode="streaming"
            isAnimating={animating()}
            caret={caret()}
          >
            {streamText()}
          </ToneStreamMarkdown>
        </View>
        <View style={{ width: 460, gap: 12 }}>
          <ToneStreamMarkdown testID="sm-long" mode="static" codeBlockMaxHeight={90}>
            {LONG_CODE_MD}
          </ToneStreamMarkdown>
          <ToneStreamMarkdown testID="sm-lines" mode="static" lineNumbers controls={false}>
            {LONG_CODE_MD}
          </ToneStreamMarkdown>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <StreamMarkdownFixture />
  </Window>
));
