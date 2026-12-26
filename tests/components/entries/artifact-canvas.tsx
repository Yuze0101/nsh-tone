import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneArtifactCanvas,
  type ToneArtifactOutlineItem,
  type ToneArtifactVersion,
} from "nsh-tone";
import type { ToneDiffHunk } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

function SyncPreview(props: { title: string; value: string; badge: string }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 14, color: muted() }}>{props.title}</Text>
          <Text style={{ fontSize: 24, fontWeight: 600, color: String(token("tone-ink")) }}>
            {props.value}
          </Text>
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
        <Text style={{ fontSize: 14, color: muted() }}>Docs 148</Text>
        <Text style={{ fontSize: 14, color: muted() }}>Cache 97.2%</Text>
        <Text style={{ fontSize: 14, color: muted() }}>Errors 0.01%</Text>
      </View>
    </View>
  );
}

const CODE_V1 = `export function SyncStatusCard() {
  return <div>Sync P95: 84 ms</div>;
}`;

const CODE_V2 = `export function SyncStatusCard() {
  return (
    <div className="tone-card">
      <div>Sync P95: 37 ms</div>
      <div>Docs 148 · Cache 97.2% · Errors 0.01%</div>
    </div>
  );
}`;

const HUNKS_V2: ToneDiffHunk[] = [
  {
    id: "h1",
    header: "@@ -1,3 +1,6 @@",
    lines: [
      { kind: "context", oldLine: 1, newLine: 1, content: "export function SyncStatusCard() {" },
      { kind: "del", oldLine: 2, content: "  return <div>Sync P95: 84 ms</div>;" },
      { kind: "add", newLine: 2, content: "  return (" },
      { kind: "add", newLine: 3, content: '    <div className="tone-card">' },
      { kind: "add", newLine: 4, content: "      <div>Sync P95: 37 ms</div>" },
      { kind: "context", oldLine: 3, newLine: 6, content: "}" },
    ],
  },
];

const OUTLINE_V2: ToneArtifactOutlineItem[] = [
  { id: "o1", label: "SyncStatusCard", level: 1, meta: "L1" },
  { id: "o2", label: "Header & readout", level: 2, meta: "L4" },
  { id: "o3", label: "Uptime badge", level: 2, meta: "L8" },
];

const OUTLINE_ZH: ToneArtifactOutlineItem[] = [
  { id: "o1", label: "SyncStatusCard", level: 1, meta: "L1" },
  { id: "o2", label: "区域与延迟读数", level: 2, meta: "L5" },
  { id: "o3", label: "可用率徽标", level: 2, meta: "L8" },
];

const VERSIONS_EN: ToneArtifactVersion[] = [
  {
    id: "v1",
    label: "v1",
    timestamp: "14:06",
    summary: "Initial sync readout card",
    filename: "sync-status-card.tsx",
    language: "tsx",
    code: CODE_V1,
    preview: <SyncPreview title="Sync P95" value="84 ms" badge="Uptime 99.47%" />,
    outline: [{ id: "o1", label: "SyncStatusCard", level: 1, meta: "L1" }],
  },
  {
    id: "v2",
    label: "v2",
    timestamp: "14:12",
    summary: "Added region, uptime & docs breakdown",
    filename: "sync-status-card.tsx",
    language: "tsx",
    code: CODE_V2,
    hunks: HUNKS_V2,
    preview: <SyncPreview title="Sync P95 · cn-east-1" value="37 ms" badge="Uptime 99.47%" />,
    outline: OUTLINE_V2,
  },
];

const VERSIONS_ZH: ToneArtifactVersion[] = [
  {
    id: "z1",
    label: "v1",
    timestamp: "14:06",
    summary: "初始同步读数卡",
    filename: "sync-v1.tsx",
    language: "tsx",
    code: "export const v = 1;",
  },
  {
    id: "z2",
    label: "v2",
    timestamp: "14:12",
    summary: "补充区域、可用率与文档分项指标",
    filename: "sync-v2.tsx",
    language: "tsx",
    code: CODE_V2,
    hunks: HUNKS_V2,
    preview: <SyncPreview title="同步延迟 P95 · cn-east-1" value="37 ms" badge="可用率 99.47%" />,
    outline: OUTLINE_ZH,
  },
];

const CTL_VERSIONS: ToneArtifactVersion[] = [
  {
    id: "c1",
    label: "c1",
    timestamp: "09:00",
    summary: "Controlled first version",
    filename: "controlled.tsx",
    language: "tsx",
    code: "export const ctl = 1;",
    preview: <SyncPreview title="Controlled" value="10 ms" badge="99%" />,
  },
  {
    id: "c2",
    label: "c2",
    timestamp: "09:30",
    summary: "Controlled second version",
    filename: "controlled.tsx",
    language: "tsx",
    code: "export const ctl = 2;",
    preview: <SyncPreview title="Controlled v2" value="20 ms" badge="98%" />,
  },
];

export function ArtifactCanvasFixture() {
  const downloadNote = signal("none");
  const closed = signal(0);
  const outlineSel = signal("none");
  const versionLog = signal("none");
  const modeLog = signal("none");
  const viewportLog = signal("none");
  const fullLog = signal("none");
  const streamFull = signal("false");

  const ctlMode = signal<"preview" | "code" | "diff" | "outline">("code");
  const ctlVersion = signal("c1");
  const ctlViewport = signal<"desktop" | "mobile">("mobile");
  const ctlFull = signal(false);

  const mainLog = () =>
    `${downloadNote()}|${closed()}|${outlineSel()}|${versionLog()}|${modeLog()}|${viewportLog()}|${fullLog()}`;

  return (
    <View testID="ac-root" style={{ padding: 16, gap: 20, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 720, gap: 6 }}>
        <ToneArtifactCanvas
          testID="ac-main"
          title="Sync Status Card"
          typeLabel="React TSX"
          versions={VERSIONS_EN}
          defaultVersionId="v2"
          defaultViewMode="preview"
          locale="en"
          onVersionChange={(id) => versionLog.set(id)}
          onViewModeChange={(mode) => modeLog.set(mode)}
          onViewportChange={(viewport) => viewportLog.set(viewport)}
          onFullscreenChange={(full) => fullLog.set(String(full))}
          onDownload={(content, filename) => downloadNote.set(`${filename}:${content.length}`)}
          onClose={() => closed.set(closed() + 1)}
          onSelectOutline={(item) => outlineSel.set(item.id)}
        />
        <Caption testID="ac-main-log">{mainLog()}</Caption>
      </View>

      <View style={{ width: 640, gap: 6 }}>
        <ToneArtifactCanvas
          testID="ac-fallback"
          title="Fallback Artifact"
          subtitle="Generated summary"
          defaultViewMode="code"
          locale="en"
          preview={<SyncPreview title="Fallback preview" value="42 ms" badge="ok" />}
          code={"export const answer = 42;\nexport const note = 'fallback';"}
          language="typescript"
          filename="answer.ts"
          hunks={HUNKS_V2}
          outline={OUTLINE_V2}
        />
      </View>

      <View style={{ width: 640, gap: 6 }}>
        <ToneArtifactCanvas
          testID="ac-streaming"
          title="Streaming Draft"
          typeLabel="Markdown"
          streaming
          defaultViewMode="preview"
          locale="en"
          onFullscreenChange={(full) => streamFull.set(String(full))}
        />
        <Caption testID="ac-stream-log">{streamFull()}</Caption>
      </View>

      <View style={{ width: 640, gap: 6 }}>
        <ToneArtifactCanvas
          testID="ac-zh"
          title="同步状态卡片"
          typeLabel="React TSX"
          versions={VERSIONS_ZH}
          defaultVersionId="z2"
          defaultViewMode="outline"
          streaming
          locale="zh-CN"
          onClose={() => closed.set(closed() + 1)}
        />
      </View>

      <View style={{ width: 640, gap: 6 }}>
        <ToneArtifactCanvas
          testID="ac-empty"
          title="Empty Artifact"
          typeLabel="React TSX"
          defaultViewMode="preview"
          locale="zh-CN"
        />
      </View>

      <View style={{ width: 640, gap: 6 }}>
        <ToneArtifactCanvas
          testID="ac-ctl"
          title="Controlled Canvas"
          typeLabel="React TSX"
          versions={CTL_VERSIONS}
          activeVersionId={ctlVersion()}
          viewMode={ctlMode()}
          viewport={ctlViewport()}
          fullscreen={ctlFull()}
          onFullscreenChange={(full) => ctlFull.set(full)}
          locale="en"
        />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Text
            testID="ac-ctl-set-preview"
            onPress={() => ctlMode.set("preview")}
            style={{ fontSize: 12, color: muted() }}
          >
            set preview
          </Text>
          <Text
            testID="ac-ctl-set-code"
            onPress={() => ctlMode.set("code")}
            style={{ fontSize: 12, color: muted() }}
          >
            set code
          </Text>
          <Text
            testID="ac-ctl-set-v2"
            onPress={() => ctlVersion.set("c2")}
            style={{ fontSize: 12, color: muted() }}
          >
            set v2
          </Text>
          <Text
            testID="ac-ctl-set-desktop"
            onPress={() => ctlViewport.set("desktop")}
            style={{ fontSize: 12, color: muted() }}
          >
            set desktop
          </Text>
          <Text
            testID="ac-ctl-toggle-full"
            onPress={() => ctlFull.set(!ctlFull())}
            style={{ fontSize: 12, color: muted() }}
          >
            toggle full
          </Text>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ArtifactCanvasFixture />
  </Window>
));
