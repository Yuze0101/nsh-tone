import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSourcesBar, type ToneCitationSource } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

const SOURCES: ToneCitationSource[] = [
  {
    id: "1",
    index: 1,
    title: "Doc Sync Spec v3.4",
    domain: "tonenote.app",
    url: "https://tonenote.app/docs/sync",
    excerpt: "List endpoints return opaque keyset cursors sorted by updated_at desc, capped at 100 rows.",
    confidence: 0.95,
    publishedAt: "2026-11-02",
  },
  {
    id: "2",
    index: 2,
    title: "Offline Editing Guide",
    domain: "handbook.tonenote.app",
    excerpt: "Waits 90 seconds for silent reconnect during brief drops to keep writing calm.",
    confidence: 0.92,
  },
  {
    id: "3",
    index: 3,
    title: "Cursor Pagination Notes",
    domain: "api.tonenote.app",
    excerpt: "Keyset pagination keeps ordering stable while rows are inserted or deleted.",
    confidence: 0.88,
  },
  {
    id: "4",
    index: 4,
    title: "Sync Conflict Policy",
    domain: "architecture.tonenote.app",
    excerpt: "Vector clocks resolve concurrent edits when two devices reconnect at once.",
  },
];

const ZH_SOURCES: ToneCitationSource[] = [
  {
    id: "1",
    index: 1,
    title: "文档同步协议 v3.4",
    domain: "tonenote.app",
    excerpt: "列表接口返回不透明游标，按更新时间倒序并限制单页 100 条。",
    confidence: 0.95,
  },
  {
    id: "2",
    index: 2,
    title: "弱网离线编辑指南",
    domain: "handbook.tonenote.app",
    excerpt: "断网切换时等待 90 秒静默重连，避免提示打断写作。",
    confidence: 0.92,
  },
];

const SINGLE_SOURCE: ToneCitationSource[] = [
  {
    id: "only",
    index: 7,
    title: "Very Long Source Title That Should Truncate Inside A Narrow Card",
    domain: "docs.example.tonenote.app",
    excerpt:
      "This excerpt is intentionally long enough to span more than two lines inside the source card so the line clamp behavior can be verified in the rendered layout without any ambiguity.",
  },
];

function Fixture() {
  const selected = signal<string | null>(null);
  const log = signal<string[]>([]);
  const zhSelected = signal<string | null>(null);
  const zhLog = signal<string[]>([]);

  return (
    <View
      testID="sb-root"
      style={{
        flex: 1,
        padding: 16,
        gap: 20,
        backgroundColor: bg(),
      }}
    >
      <View style={{ width: 512, gap: 6 }}>
        <ToneSourcesBar
          testID="sb-main"
          sources={SOURCES}
          defaultExpanded
          locale="en"
          onSelectSource={(source) => {
            selected.set(source.id);
            log.set([...log(), `select:${source.id}`]);
          }}
        />
        <Caption testID="sb-log">{`${selected() ?? "none"} | ${log().join(" ; ") || "none"}`}</Caption>
      </View>

      <View style={{ width: 512, gap: 6 }}>
        <ToneSourcesBar testID="sb-collapsed" sources={SOURCES} locale="en" />
        <Caption testID="sb-collapsed-log">collapsed</Caption>
      </View>

      <View style={{ width: 512, gap: 6 }}>
        <ToneSourcesBar
          testID="sb-zh"
          sources={ZH_SOURCES}
          defaultExpanded
          locale="zh-CN"
          onSelectSource={(source) => {
            zhSelected.set(source.id);
            zhLog.set([...zhLog(), `select:${source.id}`]);
          }}
        />
        <Caption testID="sb-zh-log">{`${zhSelected() ?? "none"} | ${zhLog().join(" ; ") || "none"}`}</Caption>
      </View>

      <View style={{ width: 380, gap: 6 }}>
        <ToneSourcesBar testID="sb-one" sources={SINGLE_SOURCE} defaultExpanded locale="en" />
      </View>

      <ToneSourcesBar testID="sb-empty" sources={[]} defaultExpanded locale="en" />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <Fixture />
  </Window>
));
