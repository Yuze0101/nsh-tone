import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneEmptyState, EMPTY_STATE_VARIANTS } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `empty-state` (ToneEmptyState): a 2×2 grid of the
 * illustration variants with a primary / secondary action, a compact variant
 * with an icon box and a zh copy; prefix `demo-ems-`.
 */
export function EmptyStateDemo() {
  const last = signal("none");
  const zh = signal(false);
  const compact = signal(false);
  return (
    <View testID="demo-es" style={{ gap: 10, width: "100%" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <View style={{ gap: 2 }}>
          <Text testID="demo-ems-caption" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
            {zh() ? "空状态" : "Empty state"}
          </Text>
          <Text style={{ fontSize: 12, color: muted() }}>
            {zh() ? "插画变体 · 操作 · 紧凑 · 图标盒" : "Illustration variants · actions · compact · icon box"}
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <ToneButton testID="demo-ems-zh" size="xs" variant="ghost" label={zh() ? "Locale: zh" : "Locale: en"} onPress={() => zh.update((v) => !v)} />
          <ToneButton testID="demo-ems-compact" size="xs" variant="ghost" label="Compact" onPress={() => compact.update((v) => !v)} />
        </View>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <View style={{ width: 340 }}>
          <ToneEmptyState
            testID="demo-ems-main"
            illustration="inbox"
            compact={compact()}
            title={zh() ? "收件箱为空" : "Your inbox is clear"}
            description={zh() ? "新的通知与审批会出现在这里。" : "New notifications and approvals will land here."}
            action={<ToneButton testID="demo-ems-primary" size="sm" label={zh() ? "刷新" : "Refresh"} onPress={() => last.set(zh() ? "刷新" : "refresh pressed")} />}
            secondaryAction={<ToneButton testID="demo-ems-secondary" size="sm" variant="secondary" label={zh() ? "管理订阅" : "Manage alerts"} onPress={() => last.set(zh() ? "管理订阅" : "manage pressed")} />}
          />
        </View>
        <View style={{ width: 340, gap: 10 }}>
          <ToneEmptyState
            testID="demo-ems-search"
            illustration="search"
            title={zh() ? "没有匹配结果" : "No matches"}
            description={zh() ? "试试更短的关键词。" : "Try a shorter keyword or clear filters."}
          />
          <ToneEmptyState
            testID="demo-ems-icon"
            icon="file-text"
            compact
            title={zh() ? "暂无文档" : "No documents yet"}
          />
        </View>
      </View>
      <View
        testID="demo-ems-status-row"
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 10,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: String(token("tone-border")),
          backgroundColor: String(token("tone-bg-subtle")),
        }}
      >
        <Text testID="demo-ems-status" style={{ fontSize: 12, color: muted() }}>
          {`${EMPTY_STATE_VARIANTS.length} ${zh() ? "种插画" : "illustrations"} · ${compact() ? "compact" : "regular"}`}
        </Text>
        <Text testID="demo-ems-last" style={{ fontSize: 12, fontWeight: 500, color: ink() }}>
          {last()}
        </Text>
      </View>
    </View>
  );
}
