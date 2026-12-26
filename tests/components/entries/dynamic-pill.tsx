import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneDynamicPill, type ToneDynamicPillQueueItem, type ToneDynamicPillStatus } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

const LABELS: Record<ToneDynamicPillStatus, { en: string; zh: string; detail: string }> = {
  idle: { en: "Sync standby", zh: "同步服务待命", detail: "37 ms" },
  loading: { en: "Syncing 46 workspaces...", zh: "正在同步 46 个工作区...", detail: "37 ms" },
  success: { en: "Workspaces synced", zh: "工作区已同步", detail: "37 ms" },
  error: { en: "Index check failed", zh: "索引校验未通过", detail: "1 fault" },
};

export function DynamicPillFixture() {
  const status = signal<ToneDynamicPillStatus>("loading");
  const expanded = signal(false);
  const progress = signal<number | undefined>(62);
  const locale = signal<"en" | "zh">("en");
  const log = signal("none");
  const queueIndex = signal(0);
  const dismissedCount = signal(0);
  const autoDismiss = signal(false);
  const queue: ReadonlyArray<ToneDynamicPillQueueItem> = [
    { id: "a", status: "loading", label: "Indexing workspace A", detail: "37 ms", progress: 40 },
    { id: "b", status: "success", label: "Indexed workspace B", detail: "41 ms", progress: 100 },
    { id: "c", status: "error", label: "Index failed C", detail: "1 fault" },
  ];
  const detailBlock = (
    <View style={{ gap: 6 }}>
      <Text testID="dp-custom-content-text" style={{ fontSize: 14, color: ink() }}>46 / 46 workspaces synced</Text>
    </View>
  );
  return (
    <View testID="dp-root" style={{ flex: 1, padding: 20, gap: 14, backgroundColor: bg(), alignItems: "flex-start" }}>
      <Text testID="dp-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Dynamic pill fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <ToneButton testID="dp-set-idle" size="xs" variant="secondary" label="idle" onPress={() => status.set("idle")} />
        <ToneButton testID="dp-set-loading" size="xs" variant="secondary" label="loading" onPress={() => status.set("loading")} />
        <ToneButton testID="dp-set-success" size="xs" variant="secondary" label="success" onPress={() => status.set("success")} />
        <ToneButton testID="dp-set-error" size="xs" variant="secondary" label="error" onPress={() => status.set("error")} />
        <ToneButton testID="dp-toggle-locale" size="xs" variant="secondary" label="Locale" onPress={() => locale.set(locale() === "en" ? "zh" : "en")} />
        <ToneButton testID="dp-toggle-auto" size="xs" variant="secondary" label="Auto-dismiss" onPress={() => autoDismiss.set(!autoDismiss())} />
        <ToneButton testID="dp-remount" size="xs" variant="ghost" label="Remount" onPress={() => { status.set("idle"); queueIndex.set(0); expanded.set(false); progress.set(62); }} />
      </View>
      <Text testID="dp-status-line" style={{ fontSize: 12, color: muted() }}>{`${status()} · expanded:${expanded()} · ${log()}`}</Text>

      {/* Main pill: controlled by status/locale; expanded controlled by signal. */}
      <View style={{ width: 440 }}>
        <ToneDynamicPill
          testID="dp-main"
          status={status()}
          label={LABELS[status()][locale()]}
          detail={LABELS[status()].detail}
          progress={progress()}
          expanded={expanded()}
          onExpandedChange={(next) => {
            expanded.set(next);
            log.set(`toggle:${next}`);
          }}
          expandedContent={detailBlock}
          action={<ToneButton testID="dp-action" size="xs" variant="ghost" label={locale() === "zh" ? "重试" : "Retry"} onPress={() => log.set("action")} />}
          locale={locale()}
          style={{ alignSelf: "flex-start" }}
        />
      </View>

      {/* Queue pill, uncontrolled expansion, controlled queue item. */}
      <View style={{ width: 440 }}>
        <ToneDynamicPill
          testID="dp-queue"
          status={status()}
          label="Queue host"
          queue={queue}
          activeQueueId={queue[queueIndex()]!.id}
          onActiveQueueChange={(itemId) => {
            const i = queue.findIndex((q) => q.id === itemId);
            queueIndex.set(i >= 0 ? i : 0);
            log.set(`queue:${itemId}`);
          }}
          locale={locale()}
          style={{ alignSelf: "flex-start" }}
        />
      </View>

      {/* Collapsed-only pill (no expandable content) and idle-dot default. */}
      <View style={{ width: 440 }}>
        <ToneDynamicPill
          testID="dp-plain"
          status="idle"
          label={locale() === "zh" ? "同步服务待命" : "Sync standby"}
          position="inline"
          locale={locale()}
          style={{ alignSelf: "flex-start" }}
        />
      </View>

      {/* Custom idle icon. */}
      <View style={{ width: 440 }}>
        <ToneDynamicPill
          testID="dp-icon"
          status="idle"
          label="Custom icon"
          icon={<Text testID="dp-icon-node" style={{ fontSize: 12, color: ink() }}>★</Text>}
          locale={locale()}
          style={{ alignSelf: "flex-start" }}
        />
      </View>

      {/* Auto-dismiss / uncontrolled expansion / default state. */}
      <View style={{ width: 440 }}>
        <ToneDynamicPill
          testID="dp-auto"
          status={autoDismiss() ? "success" : "loading"}
          label={autoDismiss() ? "Auto dismiss" : "Waiting"}
          detail="1.2 s"
          autoDismissMs={300}
          onDismiss={() => dismissedCount.set(dismissedCount() + 1)}
          locale="en"
          style={{ alignSelf: "flex-start" }}
        />
      </View>
      <Text testID="dp-dismissed" style={{ fontSize: 12, color: muted() }}>{`dismissed:${dismissedCount()}`}</Text>
    </View>
  );
}

const LOG_LABEL = "Index check failed";

mount(() => (
  <Window id="main">
    <DynamicPillFixture />
  </Window>
));
