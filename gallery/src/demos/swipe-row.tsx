import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneSwipeRow, toneFontFamily, type ToneSwipeAction } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const surface = () => String(token("tone-bg-surface"));
const bg = () => String(token("tone-bg"));

interface DemoRowCopy {
  id: string;
  title: string;
  desc: string;
  time: string;
}

/**
 * Gallery demo for `swipe-row` (ToneSwipeRow): a short synced-assets list
 * whose rows slide to reveal Pin (accent) and Remove (destructive) trailing
 * actions and Read (neutral) + Archive (accent) leading actions, with
 * sibling auto-close, remove/restore, an empty state and a zh/en locale
 * switch that mirrors the rails in RTL.
 */
export function SwipeRowDemo(props: { initialOpen?: boolean } = {}) {
  const locale = signal<"en" | "zh">("en");
  const ids = signal<string[]>(["1", "2", "3"]);
  const opened = signal<{ id: string; side: "left" | "right" } | null>(props.initialOpen ? { id: "1", side: "right" } : null);
  const last = signal("none");
  const zh = (): boolean => locale() === "zh";
  const t = (zhText: string, enText: string): string => (zh() ? zhText : enText);

  const copy = (): DemoRowCopy[] =>
    zh()
      ? [
          { id: "1", title: "发布 v1.0", desc: "12 项资源已同步至边缘", time: "2m" },
          { id: "2", title: "首页文案更新", desc: "等待设计确认", time: "18m" },
          { id: "3", title: "价格表更新", desc: "草稿等待法务确认", time: "1h" },
        ]
      : [
          { id: "1", title: "Release v1.0", desc: "12 assets synced to edge", time: "2m" },
          { id: "2", title: "Homepage copy update", desc: "Awaiting design review", time: "18m" },
          { id: "3", title: "Pricing table refresh", desc: "Draft waiting on legal", time: "1h" },
        ];

  const visible = (): DemoRowCopy[] => {
    const order = ids();
    return copy()
      .filter((row) => order.includes(row.id))
      .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  };

  const remove = (id: string) => {
    const row = copy().find((item) => item.id === id);
    ids.set(ids().filter((item) => item !== id));
    if (opened()?.id === id) opened.set(null);
    last.set(`${zh() ? "已移除" : "Removed"}:${row?.title ?? id}`);
  };

  const restore = () => {
    ids.set(["1", "2", "3"]);
    opened.set(null);
    last.set(t("已恢复", "Restored"));
  };

  const onOpenedSideChange = (id: string) => (side: "left" | "right" | null) => {
    if (side === null) {
      if (opened()?.id === id) opened.set(null);
      return;
    }
    opened.set({ id, side });
    last.set(`${side === "right" ? (zh() ? "已展开操作" : "Opened actions") : zh() ? "已展开前置操作" : "Opened leading"}:${id}`);
  };

  const trailingActions = (id: string): ToneSwipeAction[] => [
    {
      id: "pin",
      label: t("置顶", "Pin"),
      icon: "pin",
      tone: "accent",
      onClick: () => last.set(`${zh() ? "已置顶" : "Pinned"}:${id}`),
    },
    {
      id: "delete",
      label: t("移除", "Remove"),
      icon: "trash",
      tone: "destructive",
      onClick: () => remove(id),
    },
  ];

  const leadingActions = (id: string): ToneSwipeAction[] => [
    {
      id: "read",
      label: t("已读", "Read"),
      icon: "check",
      tone: "neutral",
      onClick: () => last.set(`${zh() ? "已标记已读" : "Marked read"}:${id}`),
    },
    {
      id: "archive",
      label: t("归档", "Archive"),
      icon: "archive",
      tone: "accent",
      onClick: () => last.set(`${zh() ? "已归档" : "Archived"}:${id}`),
    },
  ];

  return (
    <View testID="demo-srow" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12, alignItems: "center" }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <ToneButton
            testID="demo-srow-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
          <ToneButton
            testID="demo-srow-restore"
            size="xs"
            variant="ghost"
            label={t("恢复全部", "Restore all")}
            onPress={restore}
          />
        </View>

        <View
          testID="demo-srow-stage"
          style={{
            width: 372,
            gap: 10,
            padding: 16,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            backgroundColor: bg(),
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 4 }}>
            <Text testID="demo-srow-heading" style={{ fontSize: 15, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
              {t("已同步资源", "Synced assets")}
            </Text>
            <Text testID="demo-srow-count" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
              {`${visible().length} / 3`}
            </Text>
          </View>

          {visible().length === 0 ? (
            <View
              testID="demo-srow-empty"
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderRadius: 22,
                borderWidth: 1,
                borderColor: String(token("tone-border")),
                backgroundColor: surface(),
              }}
            >
              <Text style={{ fontSize: 14, color: muted(), fontFamily: toneFontFamily("system") }}>
                {t("列表已清空", "All cleared")}
              </Text>
              <ToneButton testID="demo-srow-empty-restore" size="sm" variant="secondary" label={t("恢复", "Restore")} onPress={restore} />
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              <Each of={visible()} key={(row: DemoRowCopy) => row.id}>
                {(row) => (
                  <ToneSwipeRow
                    testID={`demo-srow-row-${row().id}`}
                    locale={locale() === "zh" ? "zh-CN" : "en"}
                    openedSide={opened()?.id === row().id ? opened()!.side : null}
                    onOpenedSideChange={onOpenedSideChange(row().id)}
                    actions={trailingActions(row().id)}
                    leadingActions={leadingActions(row().id)}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        backgroundColor: surface(),
                      }}
                    >
                      <View style={{ gap: 1, flexShrink: 1 }}>
                        <Text style={{ fontSize: 14, fontWeight: 500, color: ink(), fontFamily: toneFontFamily("system") }}>{row().title}</Text>
                        <Text style={{ fontSize: 14, color: muted(), fontFamily: toneFontFamily("system") }}>{row().desc}</Text>
                      </View>
                      <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>{row().time}</Text>
                    </View>
                  </ToneSwipeRow>
                )}
              </Each>
            </View>
          )}

          {visible().length > 0 && visible().length < 3 ? (
            <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
              <ToneButton testID="demo-srow-inline-restore" size="xs" variant="ghost" label={t("恢复", "Restore")} onPress={restore} />
            </View>
          ) : null}
        </View>

        <Text testID="demo-srow-caption" style={{ width: 372, fontSize: 13, color: secondary(), fontFamily: toneFontFamily("system"), paddingHorizontal: 4 }}>
          {t("滑动展开操作 · 前后双向操作轨 · 同级自动收起", "Swipe to reveal actions · leading and trailing rails · sibling close")}
        </Text>
        <Text testID="demo-srow-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          {`${locale()} · opened:${opened() === null ? "-" : `${opened()!.id}:${opened()!.side}`} · last:${last()}`}
        </Text>
      </View>
    </View>
  );
}
