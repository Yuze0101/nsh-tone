import { cleanup, signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneContextTray,
  toneFontFamily,
  type ToneContextItem,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function initialItems(zh: boolean): ToneContextItem[] {
  return zh
    ? [
        {
          id: "sys",
          category: "system",
          label: "空间写作规范与术语约束",
          detail: "docs-rules.md · 已固定",
          tokens: 6400,
          enabled: true,
          pinned: true,
          priority: "high",
        },
        {
          id: "f1",
          category: "file",
          label: "handbook/sync-protocol.md",
          detail: "当前编辑文档",
          tokens: 28600,
          enabled: true,
          priority: "high",
        },
        {
          id: "hist",
          category: "history",
          label: "历史审校讨论 (18 轮)",
          detail: "可压缩摘要",
          tokens: 46200,
          enabled: true,
          priority: "normal",
        },
        {
          id: "tool",
          category: "tool",
          label: "外链巡检输出日志",
          detail: "低优先级 · 可裁剪",
          tokens: 18400,
          enabled: true,
          priority: "low",
        },
      ]
    : [
        {
          id: "sys",
          category: "system",
          label: "Workspace rules & glossary",
          detail: "docs-rules.md · pinned",
          tokens: 6400,
          enabled: true,
          pinned: true,
          priority: "high",
        },
        {
          id: "f1",
          category: "file",
          label: "handbook/sync-protocol.md",
          detail: "Active doc",
          tokens: 28600,
          enabled: true,
          priority: "high",
        },
        {
          id: "hist",
          category: "history",
          label: "Review history (18 turns)",
          detail: "Compactable",
          tokens: 46200,
          enabled: true,
          priority: "normal",
        },
        {
          id: "tool",
          category: "tool",
          label: "Link audit log",
          detail: "Low priority · prunable",
          tokens: 18400,
          enabled: true,
          priority: "low",
        },
      ];
}

export function ContextTrayDemo() {
  const locale = signal<"en" | "zh">("en");
  const items = signal<ToneContextItem[]>(initialItems(false));
  const compacting = signal(false);
  const undoItems = signal<ToneContextItem[] | null>(null);
  const undoCount = signal(0);
  let compactTimer: ReturnType<typeof setTimeout> | undefined;
  cleanup(() => {
    if (compactTimer !== undefined) clearTimeout(compactTimer);
  });

  const zh = (): boolean => locale() === "zh";
  const statusLine = (): string =>
    `${locale()} · items:${items().length} · compacting:${compacting()} · undo:${undoCount()}`;

  const handleCompact = () => {
    if (compactTimer !== undefined) clearTimeout(compactTimer);
    compacting.set(true);
    compactTimer = setTimeout(() => {
      compactTimer = undefined;
      items.set(
        items().map((item) =>
          item.category === "history"
            ? {
                ...item,
                tokens: Math.max(8400, Math.round(item.tokens * 0.4)),
                detail: zh() ? "已压缩为要点摘要" : "Compacted to summary",
              }
            : item,
        ),
      );
      compacting.set(false);
    }, 400);
  };

  const handleUndo = () => {
    const snapshot = undoItems();
    if (!snapshot) return;
    items.set(snapshot);
    undoItems.set(null);
    undoCount.set(0);
  };

  return (
    <View testID="demo-ctx" style={{ gap: 10, width: "100%", alignItems: "center" }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <ToneButton
          testID="demo-ctx-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => {
            const next = !zh();
            locale.set(next ? "zh" : "en");
            items.set(initialItems(next));
            undoItems.set(null);
            undoCount.set(0);
            compacting.set(false);
          }}
        />
      </View>
      <View style={{ width: 520, maxWidth: "100%" }}>
        <ToneContextTray
          testID="demo-ctx-tray"
          title={zh() ? "上下文用量" : "Context window"}
          items={items()}
          maxTokens={128000}
          compacting={compacting()}
          locale={locale()}
          onToggleItem={(id, enabled) =>
            items.set(items().map((it) => (it.id === id ? { ...it, enabled } : it)))
          }
          onRemoveItem={(id) => {
            const prev = items();
            const next = prev.filter((it) => it.id !== id);
            if (next.length < prev.length) {
              undoItems.set(prev);
              undoCount.set(1);
            }
            items.set(next);
          }}
          onCompact={handleCompact}
          onPrune={() => {
            const prev = items();
            const next = prev.filter((it) => it.pinned || it.priority !== "low");
            const removed = prev.length - next.length;
            if (removed > 0) {
              undoItems.set(prev);
              undoCount.set(removed);
            }
            items.set(next);
          }}
        />
      </View>
      <View
        style={{
          width: 520,
          maxWidth: "100%",
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        {undoItems() ? (
          <View
            testID="demo-ctx-undo-box"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: String(token("tone-border")),
              backgroundColor: String(token("tone-bg-surface")),
              paddingHorizontal: 12,
              paddingVertical: 6,
            }}
          >
            <Text
              testID="demo-ctx-pruned"
              style={{ fontSize: 12.5, color: muted(), fontFamily: toneFontFamily("system") }}
            >
              {zh() ? `已裁剪 ${undoCount()} 项` : `Pruned ${undoCount()} item(s)`}
            </Text>
            <ToneButton
              testID="demo-ctx-undo"
              size="sm"
              variant="secondary"
              label={zh() ? "撤销" : "Undo"}
              onPress={handleUndo}
            />
          </View>
        ) : (
          <View />
        )}
        <ToneButton
          testID="demo-ctx-reset"
          size="sm"
          variant="ghost"
          label={zh() ? "重置示例条目" : "Reset items"}
          onPress={() => {
            items.set(initialItems(zh()));
            undoItems.set(null);
            undoCount.set(0);
            compacting.set(false);
          }}
        />
      </View>
      <Text
        testID="demo-ctx-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
