import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneSourcesBar,
  toneFontFamily,
  type ToneCitationSource,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const SOURCES_EN: ToneCitationSource[] = [
  {
    id: "sync",
    index: 1,
    title: "Doc Sync Spec v3.4",
    domain: "tonenote.app",
    url: "https://tonenote.app/docs/sync",
    excerpt: "List endpoints return opaque keyset cursors sorted by updated_at desc, capped at 100 rows.",
    confidence: 0.95,
    publishedAt: "2026-11-02",
  },
  {
    id: "offline",
    index: 2,
    title: "Offline Editing Guide",
    domain: "handbook.tonenote.app",
    url: "https://handbook.tonenote.app/offline",
    excerpt: "Waits 90 seconds for silent reconnect during brief drops to keep writing calm.",
    confidence: 0.92,
  },
];

const SOURCES_ZH: ToneCitationSource[] = [
  {
    id: "sync",
    index: 1,
    title: "文档同步协议 v3.4",
    domain: "tonenote.app",
    url: "https://tonenote.app/docs/sync",
    excerpt: "列表接口返回不透明游标，按更新时间倒序并限制单页 100 条。",
    confidence: 0.95,
    publishedAt: "2026-11-02",
  },
  {
    id: "offline",
    index: 2,
    title: "弱网离线编辑指南",
    domain: "handbook.tonenote.app",
    url: "https://handbook.tonenote.app/offline",
    excerpt: "断网切换时等待 90 秒静默重连，避免提示打断写作。",
    confidence: 0.92,
  },
];

export function SourcesBarDemo() {
  const locale = signal<"en" | "zh">("en");
  const selected = signal<string | null>(null);

  const zh = (): boolean => locale() === "zh";
  const sources = (): ToneCitationSource[] => (zh() ? SOURCES_ZH : SOURCES_EN);
  const statusLine = (): string => `${locale()} · selected:${selected() ?? "none"}`;

  return (
    <View testID="demo-sb" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <ToneButton
          testID="demo-sb-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <View style={{ width: 512, maxWidth: "100%" }}>
        <ToneSourcesBar
          testID="demo-sb-bar"
          sources={sources()}
          defaultExpanded
          locale={locale()}
          onSelectSource={(source) => selected.set(source.id)}
        />
      </View>
      <Text
        testID="demo-sb-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
