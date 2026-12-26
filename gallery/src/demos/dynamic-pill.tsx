import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneDynamicPill,
  ToneSegmentedControl,
  ToneSpinner,
  toneFontFamily,
  type ToneDynamicPillQueueItem,
  type ToneDynamicPillStatus,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const surface = () => String(token("tone-bg-surface"));
const subtle = () => String(token("tone-bg-subtle"));
const accentSoft = () => String(token("tone-accent-soft"));
const border = () => String(token("tone-border"));

const STATUSES: ReadonlyArray<{ value: ToneDynamicPillStatus; label: string }> = [
  { value: "idle", label: "idle" },
  { value: "loading", label: "loading" },
  { value: "success", label: "success" },
  { value: "error", label: "error" },
];

export function DynamicPillDemo() {
  const locale = signal<"en" | "zh">("en");
  const status = signal<ToneDynamicPillStatus>("loading");
  const expanded = signal(false);
  const queueActive = signal("a");
  const log = signal("none");
  const zh = (): boolean => locale() === "zh";

  const label = (s: ToneDynamicPillStatus): string =>
    s === "idle"
      ? zh()
        ? "同步服务待命"
        : "Sync standby"
      : s === "loading"
        ? zh()
          ? "正在同步 46 个工作区..."
          : "Syncing 46 workspaces..."
        : s === "success"
          ? zh()
            ? "工作区已同步"
            : "Workspaces synced"
          : zh()
            ? "索引校验未通过"
            : "Index check failed";

  const detail = (s: ToneDynamicPillStatus): string => (s === "error" ? "1 fault" : "37 ms");
  const progress = (s: ToneDynamicPillStatus): number | undefined => (s === "loading" ? 62 : s === "success" ? 100 : undefined);

  const queueItems = (): ReadonlyArray<ToneDynamicPillQueueItem> => [
    {
      id: "a",
      status: "loading",
      label: zh() ? "索引工作区 A" : "Indexing workspace A",
      detail: "37 ms",
      progress: 40,
      expandedContent: zh() ? "已扫描 1,204 / 3,000 个文档" : "Scanned 1,204 / 3,000 docs",
    },
    {
      id: "b",
      status: "success",
      label: zh() ? "工作区 B 已索引" : "Indexed workspace B",
      detail: "41 ms",
      progress: 100,
      expandedContent: zh() ? "1,482 个文档已同步" : "1,482 docs synced",
    },
    {
      id: "c",
      status: "error",
      label: zh() ? "工作区 C 索引失败" : "Index failed C",
      detail: "1 fault",
      expandedContent: zh() ? "校验和不匹配：doc-7f3c" : "Checksum mismatch: doc-7f3c",
    },
  ];
  const activeQueue = (): ToneDynamicPillQueueItem => queueItems().find((item) => item.id === queueActive()) ?? queueItems()[0]!;

  return (
    <View testID="demo-dyp" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <ToneSegmentedControl
            testID="demo-dyp-statuses"
            size="sm"
            locale={locale()}
            accessibilityLabel={zh() ? "胶囊状态" : "Pill status"}
            value={status()}
            onChange={(next) => status.set(next as ToneDynamicPillStatus)}
            options={STATUSES}
          />
          <ToneButton
            testID="demo-dyp-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
        </View>

        {/* Stage: an optical-looking panel with the interactive pill centred inside */}
        <View
          testID="demo-dyp-stage"
          style={{
            position: "relative",
            width: "100%",
            alignItems: "center",
            justifyContent: "center",
            height: 240,
            paddingHorizontal: 16,
            borderRadius: 22,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: surface(),
            overflow: "hidden",
          }}
        >
          <View style={{ position: "absolute", left: 20, right: 20, top: 16, flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: muted() }}>Vault · Production</Text>
            <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: muted() }}>AES-256-GCM</Text>
          </View>
          <View style={{ position: "absolute", left: 20, right: 20, bottom: 16, flexDirection: "row", gap: 8 }}>
            <View style={{ flex: 1, height: 44, borderRadius: 16, backgroundColor: subtle() }} />
            <View style={{ flex: 1, height: 44, borderRadius: 16, backgroundColor: accentSoft() }} />
            <View style={{ flex: 1, height: 44, borderRadius: 16, backgroundColor: subtle() }} />
          </View>
          <View style={{ width: "100%", alignItems: "center" }}>
            <ToneDynamicPill
              testID="demo-dyp-pill"
              status={status()}
              label={label(status())}
              detail={detail(status())}
              progress={progress(status())}
              expanded={expanded()}
              onExpandedChange={(next) => {
                expanded.set(next);
                log.set(`toggle:${next}`);
              }}
              expandedContent={
                status() === "error" ? (
                  <View style={{ gap: 6 }}>
                    <Text style={{ fontSize: 13, color: secondary() }}>
                      {zh() ? "校验和不匹配：doc-7f3c" : "Checksum mismatch at doc-7f3c"}
                    </Text>
                    <ToneButton
                      testID="demo-dyp-retry"
                      size="xs"
                      variant="secondary"
                      label={zh() ? "重试索引" : "Retry indexing"}
                      onPress={() => {
                        log.set("retry");
                        status.set("loading");
                      }}
                    />
                  </View>
                ) : (
                  <View style={{ gap: 6 }}>
                    <Text style={{ fontSize: 13, color: secondary() }}>
                      {zh() ? "活跃工作区 46 / 46 · 同步哈希 7d3c9b4a" : "Active workspaces 46 / 46 · sync hash 7d3c9b4a"}
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <ToneSpinner size={12} tone="accent" />
                      <Text style={{ fontSize: 13, color: muted() }}>
                        {status() === "loading" ? (zh() ? "正在写入索引分片..." : "Writing index shards...") : zh() ? "索引已落盘" : "Index persisted"}
                      </Text>
                    </View>
                  </View>
                )
              }
              locale={locale()}
            />
          </View>
        </View>

        {/* Queue pill: expanded by default so the 3-task list is visible; pager arrows cycle tasks. */}
        <View style={{ width: "100%", alignItems: "center" }}>
          <ToneDynamicPill
            testID="demo-dyp-queue"
            status="loading"
            label="Queue host"
            queue={queueItems()}
            activeQueueId={activeQueue().id}
            defaultExpanded
            onActiveQueueChange={(id) => {
              queueActive.set(id);
              log.set(`queue:${id}`);
            }}
            locale={locale()}
          />
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-dyp-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "点击胶囊展开详情 · 上下箭头切换队列任务 · Esc 收起" : "Click the capsule to expand · arrows page the queue · Esc collapses"}
          </Text>
          <Text testID="demo-dyp-readout" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {`${status()} · expanded:${expanded()} · queue:${queueActive()}`}
          </Text>
        </View>
        <Text testID="demo-dyp-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          {`${locale()} · ${status()} · expanded:${expanded()} · log:${log()}`}
        </Text>
      </View>
    </View>
  );
}
