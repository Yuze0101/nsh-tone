import { cleanup, signal, Text, token, View } from "nsh";
import { ToneButton, ToneIcon, TonePullRefresh, toneFontFamily } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const surface = () => String(token("tone-bg-surface"));
const subtle = () => String(token("tone-bg-subtle"));
const borderSubtle = () => String(token("tone-border-subtle"));

interface SyncRow {
  id: number;
  title: string;
  meta: string;
  time: string;
}

/**
 * Gallery demo for `pull-refresh` (TonePullRefresh): a Workspace Sync card
 * (header row with a ToneButton Sync + a scrolling list) whose pull-down
 * refreshes after 550ms and prepends "sync-#N · 46 workspaces"; a zh/en
 * locale switch, a visible refresh-button toggle and a disabled toggle.
 * `initialRefreshing` starts the shot in the refreshing state (spinner,
 * "Refreshing" copy, pull held at 48pt).
 */
export function PullRefreshDemo(props: { initialRefreshing?: boolean } = {}) {
  const locale = signal<"en" | "zh">("en");
  const refreshing = signal(!!props.initialRefreshing);
  const pulls = signal(0);
  const rows = signal<SyncRow[]>([
    { id: 1, title: "docs-sync · HKG", meta: "18 ms", time: "14:20" },
    { id: 2, title: "search-index · NRT", meta: "24 ms", time: "14:16" },
    { id: 3, title: "collab-worker · SIN", meta: "29 ms", time: "13:58" },
  ]);
  const nextId = signal(3);
  const syncPending = signal(false);
  const showButton = signal(false);
  const disabled = signal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let settled = false;
  let mounted = true;
  cleanup(() => {
    mounted = false;
    if (timer !== undefined) clearTimeout(timer);
  });
  const zh = (): boolean => locale() === "zh";
  const t = (zhText: string, enText: string): string => (zh() ? zhText : enText);

  const completeRefresh = () => {
    if (!mounted) return;
    const id = nextId() + 1;
    nextId.set(id);
    const row: SyncRow = { id, title: `sync-#${id} · 46 workspaces`, meta: "16 ms", time: "now" };
    rows.set([row, ...rows()].slice(0, 3));
    refreshing.set(false);
  };

  const runRefresh = (): Promise<void> => {
    if (refreshing()) return Promise.resolve();
    refreshing.set(true);
    pulls.set(pulls() + 1);
    return new Promise<void>((resolve) => {
      if (timer !== undefined) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = undefined;
        if (!mounted) {
          resolve();
          return;
        }
        completeRefresh();
        resolve();
      }, 550);
    });
  };

  // Header Sync button: starts its own controlled refresh (the list follows `refreshing`).
  const runHeaderSync = () => {
    if (disabled() || refreshing() || syncPending()) return;
    syncPending.set(true);
    pulls.set(pulls() + 1);
    refreshing.set(true);
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      syncPending.set(false);
      if (!mounted) return;
      completeRefresh();
    }, 550);
  };

  return (
    <View testID="demo-pull" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12, alignItems: "center" }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <ToneButton
            testID="demo-pull-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
          <ToneButton
            testID="demo-pull-button-toggle"
            size="xs"
            variant="secondary"
            label={showButton() ? "Refresh button: on" : "Refresh button: off"}
            onPress={() => showButton.set(!showButton())}
          />
          <ToneButton
            testID="demo-pull-disabled-toggle"
            size="xs"
            variant="ghost"
            label={disabled() ? "Enabled" : "Disabled"}
            onPress={() => disabled.set(!disabled())}
          />
        </View>

        <View
          testID="demo-pull-card"
          style={{
            width: 384,
            borderRadius: 22,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            overflow: "hidden",
            backgroundColor: surface(),
          }}
        >
          <View
            testID="demo-pull-header"
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderBottomWidth: 1,
              borderBottomColor: borderSubtle(),
              backgroundColor: subtle(),
            }}
          >
            <Text testID="demo-pull-heading" style={{ fontSize: 14, fontWeight: 500, color: muted(), fontFamily: toneFontFamily("system") }}>
              {t("工作区同步流", "Workspace Sync")}
            </Text>
            <ToneButton
              testID="demo-pull-sync"
              size="sm"
              variant="secondary"
              loading={refreshing()}
              icon="refresh-cw"
              label={t("刷新", "Sync")}
              disabled={disabled() || refreshing()}
              onPress={runHeaderSync}
            />
          </View>
          <View testID="demo-pull-list" style={{ height: 168 }}>
            <TonePullRefresh
              testID="demo-pull-pr"
              locale={locale() === "zh" ? "zh-CN" : "en"}
              showRefreshButton={showButton()}
              disabled={disabled()}
              refreshing={refreshing()}
              onRefresh={runRefresh}
            >
              <Each of={rows()} key={(row: SyncRow) => row.id}>
                {(row) => (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderTopWidth: 1,
                      borderTopColor: borderSubtle(),
                    }}
                  >
                    <Text testID={`demo-pull-row-${row().id}`} style={{ fontSize: 13, fontWeight: 500, color: ink(), fontFamily: toneFontFamily("system", "mono") }}>
                      {row().title}
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <Text style={{ fontSize: 13, color: ink(), fontFamily: toneFontFamily("system", "mono") }}>{row().meta}</Text>
                      <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system", "mono") }}>{row().time}</Text>
                    </View>
                  </View>
                )}
              </Each>
            </TonePullRefresh>
          </View>
        </View>

        <View style={{ width: 384, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 4 }}>
          <Text testID="demo-pull-caption" style={{ flexGrow: 1, flexShrink: 1, fontSize: 13, color: secondary(), fontFamily: toneFontFamily("system") }}>
            {t("下拉刷新 · 阻尼回弹 · 键盘可达的刷新按钮", "Pull to refresh · damped spring-back · keyboard-reachable refresh button")}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <ToneIcon name="refresh-cw" size={14} tint={secondary()} />
            <Text testID="demo-pull-pulls" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
              {`×${pulls()}`}
            </Text>
          </View>
        </View>
        <Text testID="demo-pull-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          {`${locale()} · refreshing:${refreshing()} · pulls:${pulls()} · rows:${rows().length}`}
        </Text>
      </View>
    </View>
  );
}
