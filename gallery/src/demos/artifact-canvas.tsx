import { signal, Text, token, View } from "nsh";
import {
  ToneArtifactCanvas,
  ToneButton,
  toneFontFamily,
  type ToneArtifactOutlineItem,
  type ToneArtifactVersion,
  type ToneDiffHunk,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));

const CODE_V1 = `export function syncStatusCard() {
  return { p95Ms: 84 };
}`;

const CODE_V2 = `export function syncStatusCard() {
  return {
    region: "cn-east-1",
    p95Ms: 37,
    docs: 148,
    cache: 0.972,
    errors: 0.0001,
  };
}`;

const HUNKS_V2: ToneDiffHunk[] = [
  {
    id: "h1",
    header: "@@ -1,3 +1,6 @@",
    lines: [
      { kind: "context", oldLine: 1, newLine: 1, content: "export function syncStatusCard() {" },
      { kind: "del", oldLine: 2, content: "  return { p95Ms: 84 };" },
      { kind: "add", newLine: 2, content: "  return {" },
      { kind: "add", newLine: 3, content: '    region: "cn-east-1",' },
      { kind: "add", newLine: 4, content: "    p95Ms: 37," },
      { kind: "context", oldLine: 3, newLine: 6, content: "};" },
    ],
  },
];

function SyncPreview(props: { title: string; value: string; badge: string; stats: string }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 14, color: muted() }}>{props.title}</Text>
          <Text style={{ fontSize: 24, fontWeight: 600, color: ink() }}>{props.value}</Text>
        </View>
        <Text
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: String(token("tone-success-ink")),
            backgroundColor: String(token("tone-success-soft")),
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 9999,
          }}
        >
          {props.badge}
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          borderTopWidth: 1,
          borderTopColor: String(token("tone-border-subtle")),
          paddingTop: 8,
        }}
      >
        <Text style={{ fontSize: 14, color: muted() }}>{props.stats}</Text>
      </View>
    </View>
  );
}

function outlineFor(zh: boolean): ToneArtifactOutlineItem[] {
  return zh
    ? [
        { id: "o1", label: "SyncStatusCard", level: 1, meta: "L1" },
        { id: "o2", label: "区域与延迟读数", level: 2, meta: "L5" },
        { id: "o3", label: "可用率徽标", level: 2, meta: "L8" },
      ]
    : [
        { id: "o1", label: "SyncStatusCard", level: 1, meta: "L1" },
        { id: "o2", label: "Region & P95 readout", level: 2, meta: "L5" },
        { id: "o3", label: "Uptime badge", level: 2, meta: "L8" },
      ];
}

function versionsFor(zh: boolean): ToneArtifactVersion[] {
  return [
    {
      id: "v1",
      label: "v1",
      timestamp: "14:06",
      summary: zh ? "初始同步读数卡" : "Initial sync readout card",
      filename: "sync-status-card.tsx",
      language: "tsx",
      code: CODE_V1,
      preview: (
        <SyncPreview
          title={zh ? "同步延迟 P95" : "Sync P95"}
          value="84 ms"
          badge={zh ? "可用率 99.47%" : "Uptime 99.47%"}
          stats={zh ? "文档 148 · 缓存 97.2% · 错误 0.01%" : "Docs 148 · Cache 97.2% · Errors 0.01%"}
        />
      ),
      outline: [{ id: "o1", label: "SyncStatusCard", level: 1, meta: "L1" }],
    },
    {
      id: "v2",
      label: "v2",
      timestamp: "14:12",
      summary: zh ? "补充区域、可用率与文档分项指标" : "Added region, uptime & docs breakdown",
      filename: "sync-status-card.tsx",
      language: "tsx",
      code: CODE_V2,
      hunks: HUNKS_V2,
      preview: (
        <SyncPreview
          title={zh ? "同步延迟 P95 · cn-east-1" : "Sync P95 · cn-east-1"}
          value="37 ms"
          badge={zh ? "可用率 99.47%" : "Uptime 99.47%"}
          stats={zh ? "文档 148 · 缓存 97.2% · 错误 0.01%" : "Docs 148 · Cache 97.2% · Errors 0.01%"}
        />
      ),
      outline: outlineFor(zh),
    },
  ];
}

export function ArtifactCanvasDemo() {
  const locale = signal<"en" | "zh">("en");
  const downloadNote = signal("none");
  const closed = signal(0);
  const outlineSel = signal("none");
  const versionSel = signal("v2");
  const modeSel = signal("preview");
  const viewportSel = signal("desktop");
  const fullSel = signal(false);

  const zh = (): boolean => locale() === "zh";
  const statusLine = (): string =>
    `${locale()} · v:${versionSel()} · mode:${modeSel()} · vp:${viewportSel()} · full:${fullSel()} · outline:${outlineSel()} · close:${closed()} · dl:${downloadNote()}`;

  return (
    <View testID="demo-artc" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <ToneButton
          testID="demo-artc-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <View style={{ width: 720, maxWidth: "100%" }}>
        <ToneArtifactCanvas
          testID="demo-artc-canvas"
          title={zh() ? "同步状态卡片" : "Sync Status Card"}
          typeLabel="React TSX"
          versions={versionsFor(zh())}
          defaultVersionId="v2"
          defaultViewMode="preview"
          locale={locale()}
          onVersionChange={(id) => versionSel.set(id)}
          onViewModeChange={(mode) => modeSel.set(mode)}
          onViewportChange={(viewport) => viewportSel.set(viewport)}
          onFullscreenChange={(full) => fullSel.set(full)}
          onDownload={(_content, filename) => downloadNote.set(filename)}
          onClose={() => closed.set(closed() + 1)}
          onSelectOutline={(item) => outlineSel.set(item.id)}
        />
      </View>
      <Text
        testID="demo-artc-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
