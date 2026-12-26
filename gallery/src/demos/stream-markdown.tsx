import { signal, Text, token, View } from "nsh";
import {
  ToneBadge,
  ToneButton,
  ToneStreamMarkdown,
  toneFontFamily,
  type ToneStreamCitation,
  type ToneStreamMarkdownSize,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const card = () => String(token("tone-bg-card"));
const subtle = () => String(token("tone-bg-subtle"));
const border = () => String(token("tone-border"));
const borderSubtle = () => String(token("tone-border-subtle"));

const SAMPLE_EN = `### ToneNote Doc Sync Verification Summary

Doc sync services now stream 15-second incremental snapshots with zero write contention [1]:

- Verified \`46\` workspaces (\`1,482\` active docs)
- Audited \`sync-policy.ts\` conflict merge rules and offline auto-save thresholds
- Reduced 5-region sync P95 latency from \`112 ms\` to \`37 ms\` [2]

\`\`\`bash
tonenote sync verify --workspace handbook-v3
\`\`\``;

const SAMPLE_ZH = `### ToneNote 文档同步巡检简报

文档同步服务已切换至 15 秒增量快照协议，跨区域合并延迟显著下降 [1]：

- 已校验 \`46\` 个工作区（\`1,482\` 份活跃文档）
- 已核对 \`sync-policy.ts\` 冲突合并策略与弱网离线自动保存阈值
- 5 区域同步 P95 延迟由 \`112 ms\` 降至 \`37 ms\` [2]

\`\`\`bash
tonenote sync verify --workspace handbook-v3
\`\`\``;

const CITATIONS: ToneStreamCitation[] = [
  {
    id: "c1",
    index: 1,
    title: "ToneNote sync changelog",
    domain: "tonenote.dev",
    url: "https://example.com/changelog",
    excerpt: "Incremental snapshot protocol ships 15-second writes with zero contention.",
    confidence: 0.94,
    publishedAt: "2026-12-01",
  },
  {
    id: "c2",
    index: 2,
    title: "Five-region latency report",
    domain: "status.tonenote.dev",
    excerpt: "P95 sync latency dropped from 112ms to 37ms across five regions.",
  },
];

export function StreamMarkdownDemo() {
  const locale = signal<"en" | "zh">("en");
  const size = signal<ToneStreamMarkdownSize>("sm");
  const cursor = signal(SAMPLE_EN.length);
  const streaming = signal(false);
  const citeLog = signal("");
  let interval: ReturnType<typeof setInterval> | null = null;

  const zh = (): boolean => locale() === "zh";
  const fullText = (): string => (zh() ? SAMPLE_ZH : SAMPLE_EN);
  const visible = (): string => fullText().slice(0, Math.min(cursor(), fullText().length));

  const stop = (): void => {
    if (interval !== null) {
      clearInterval(interval);
      interval = null;
    }
  };
  const settle = (): void => {
    stop();
    cursor.set(fullText().length);
    streaming.set(false);
  };
  const replay = (): void => {
    stop();
    citeLog.set("");
    cursor.set(12);
    streaming.set(true);
    interval = setInterval(() => {
      const next = cursor() + 5;
      if (next >= fullText().length) {
        cursor.set(fullText().length);
        streaming.set(false);
        stop();
      } else {
        cursor.set(next);
      }
    }, 28);
  };

  const status = (): string =>
    `${locale()} · ${size()} · ${streaming() ? "streaming" : "done"} · cited: ${citeLog() || "none"}`;

  return (
    <View testID="demo-sm" style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-sm-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => {
            locale.set(zh() ? "en" : "zh");
            settle();
          }}
        />
        <ToneButton
          testID="demo-sm-size"
          size="xs"
          variant="secondary"
          label={size() === "sm" ? "Size: sm" : "Size: base"}
          onPress={() => size.set(size() === "sm" ? "base" : "sm")}
        />
      </View>
      <View
        testID="demo-sm-panel"
        style={{
          width: 512,
          maxWidth: "100%",
          borderRadius: 22,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          overflow: "hidden",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 16,
            paddingVertical: 8,
            backgroundColor: subtle(),
            borderBottomWidth: 1,
            borderBottomColor: borderSubtle(),
          }}
        >
          <ToneBadge
            testID="demo-sm-badge"
            size="md"
            tone={streaming() ? "accent" : "success"}
            dot={streaming()}
            label={
              streaming()
                ? zh()
                  ? "流式输出中..."
                  : "Streaming..."
                : zh()
                  ? "流式 Markdown"
                  : "Stream Markdown"
            }
          />
          <ToneButton
            testID="demo-sm-replay"
            variant="secondary"
            size="sm"
            icon="refresh-cw"
            label={zh() ? "重播流式输出" : "Replay stream"}
            onPress={replay}
          />
        </View>
        <View style={{ padding: 16 }}>
          <ToneStreamMarkdown
            testID="demo-sm-md"
            mode="streaming"
            size={size()}
            isAnimating={streaming()}
            caret={streaming() ? "block" : undefined}
            locale={locale()}
            citations={CITATIONS}
            onSelectCitation={(source) => citeLog.set(source.id)}
          >
            {visible()}
          </ToneStreamMarkdown>
        </View>
      </View>
      <Text
        testID="demo-sm-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {status()}
      </Text>
    </View>
  );
}
