import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneSegmentedControl,
  ToneToolCallCard,
  toneFontFamily,
  type ToneToolCallKind,
  type ToneToolSearchResult,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function shotSvg(): string {
  const bg = String(token("tone-bg-recessed"));
  const bar = String(token("tone-border-strong"));
  const line = String(token("tone-border"));
  const card = String(token("tone-bg-surface"));
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240"><rect width="640" height="240" fill="${bg}"/><rect x="20" y="20" width="200" height="24" rx="6" fill="${bar}"/><rect x="20" y="60" width="560" height="12" rx="4" fill="${line}"/><rect x="20" y="92" width="124" height="74" rx="8" fill="${card}"/><rect x="172" y="92" width="124" height="74" rx="8" fill="${card}"/><rect x="324" y="92" width="124" height="74" rx="8" fill="${card}"/></svg>`,
    )
  );
}

export function ToolCallCardDemo() {
  const locale = signal<"en" | "zh">("en");
  const kind = signal<ToneToolCallKind>("terminal");

  const zh = (): boolean => locale() === "zh";
  const statusLine = (): string => `${locale()} · kind:${kind()}`;

  const searchResults = (): ToneToolSearchResult[] =>
    zh()
      ? [
          {
            title: "文档同步协议 v3.4 — ToneNote",
            domain: "tonenote.app",
            url: "https://tonenote.app/docs/sync-protocol",
            snippet: "列表接口统一返回不透明游标，单页上限 100 条。",
          },
          {
            title: "弱网重连防抖说明 — ToneNote 指南",
            domain: "handbook.tonenote.app",
            url: "https://handbook.tonenote.app/guides/offline",
            snippet: "断线后静默等待 90 秒自动重试，减少打断写作。",
          },
        ]
      : [
          {
            title: "Doc Sync Spec v3.4 — ToneNote",
            domain: "tonenote.app",
            url: "https://tonenote.app/docs/sync-protocol",
            snippet: "List endpoints return opaque keyset cursors capped at 100 rows.",
          },
          {
            title: "Reconnect Debounce Guide — ToneNote",
            domain: "handbook.tonenote.app",
            url: "https://handbook.tonenote.app/guides/offline",
            snippet: "Waits 90 seconds before surfacing the offline banner.",
          },
        ];

  return (
    <View testID="demo-tcc" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <ToneSegmentedControl
          testID="demo-tcc-kind"
          size="sm"
          locale={locale()}
          ariaLabel={zh() ? "工具调用展示形态" : "Tool call layout kind"}
          value={kind()}
          onChange={(value) => kind.set(value as ToneToolCallKind)}
          options={[
            { value: "terminal", label: zh() ? "终端" : "Terminal" },
            { value: "sql", label: "SQL" },
            { value: "search", label: zh() ? "检索" : "Search" },
            { value: "screenshot", label: zh() ? "截图" : "Screenshot" },
            { value: "generic", label: "JSON" },
          ]}
        />
        <ToneButton
          testID="demo-tcc-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <View style={{ width: 620, maxWidth: "100%" }}>
        {kind() === "terminal" ? (
          <ToneToolCallCard
            testID="demo-tcc-card"
            kind="terminal"
            toolName="run_command"
            title={zh() ? "校验 handbook-v3 链接完整性" : "Verify handbook-v3 link graph"}
            status="success"
            durationMs={612}
            command="tonenote audit --space handbook-v3"
            exitCode={0}
            logs={[
              "✓ Loaded 148 markdown documents from spaces/handbook-v3",
              "✓ Verified 412 internal cross-references within 37 ms P95",
              "✓ All bilingual glossary entries match glossary.json",
            ]}
            locale={locale()}
          />
        ) : null}
        {kind() === "sql" ? (
          <ToneToolCallCard
            testID="demo-tcc-card"
            kind="sql"
            toolName="postgres_query"
            title={zh() ? "查询近 24h 高延迟文档路由" : "Query slow docs routes (24h)"}
            status="success"
            durationMs={84}
            query="SELECT route, p95_ms, error_rate FROM docs_metrics ORDER BY p95_ms DESC LIMIT 3;"
            sqlResult={{
              columns: ["route", "p95_ms", "error_rate"],
              rows: [
                ["/v1/reports/2026-q3/export", 214, "0.08%"],
                ["/v1/docs/mobile-draft/revisions", 84, "0.02%"],
                ["/v1/docs/handbook-v3/sync", 37, "0.00%"],
              ],
              rowCount: 3,
            }}
            locale={locale()}
          />
        ) : null}
        {kind() === "search" ? (
          <ToneToolCallCard
            testID="demo-tcc-card"
            kind="search"
            toolName="docs_search"
            title={zh() ? "检索离线同步与冲突合并规范" : "Search offline sync & merge spec"}
            status="success"
            durationMs={245}
            searchQuery="keyset cursor reconnect debounce 90s"
            searchResults={searchResults()}
            locale={locale()}
          />
        ) : null}
        {kind() === "screenshot" ? (
          <ToneToolCallCard
            testID="demo-tcc-card"
            kind="screenshot"
            toolName="browser_capture"
            title={zh() ? "截取 handbook-v3 首屏预览" : "Capture handbook-v3 viewport"}
            status="success"
            durationMs={318}
            url="https://tonenote.app/handbook/v3"
            viewportLabel="1440 × 900"
            imageSrc={shotSvg()}
            imageAlt={zh() ? "ToneNote 手册页面截图预览" : "ToneNote handbook screenshot preview"}
            locale={locale()}
          />
        ) : null}
        {kind() === "generic" ? (
          <ToneToolCallCard
            testID="demo-tcc-card"
            kind="generic"
            toolName="publish_space"
            title={zh() ? "推送手册发布配置" : "Push handbook release config"}
            status="success"
            durationMs={430}
            input={{ space: "handbook-v3", region: "global", canaryPercent: 25 }}
            output={{ revision: "rev-8421", healthy: true, edgePops: 312 }}
            locale={locale()}
          />
        ) : null}
      </View>
      <Text
        testID="demo-tcc-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
