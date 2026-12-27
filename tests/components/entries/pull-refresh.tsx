import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  TonePullRefresh,
  ToneThemeScope,
  toneFontFamily,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const surface = () => String(token("tone-bg-surface"));
const subtle = () => String(token("tone-bg-subtle"));
const border = () => String(token("tone-border"));
const bg = () => String(token("tone-bg"));

interface PullRowData {
  id: number;
  title: string;
  meta: string;
  time: string;
}

function PullRow(props: { testID?: string; title: string; meta: string; time: string }) {
  return (
    <View
      testID={props.testID}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 0,
        borderBottomWidth: 1,
        borderBottomColor: String(token("tone-border-subtle")),
        backgroundColor: surface(),
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: 500, color: ink(), fontFamily: toneFontFamily("system") }}>
        {props.title}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text style={{ fontSize: 13, color: ink(), fontFamily: toneFontFamily("system") }}>{props.meta}</Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>{props.time}</Text>
      </View>
    </View>
  );
}

function Card(props: { testID: string; heading: string; children?: any }) {
  return (
    <View
      testID={props.testID}
      style={{
        width: 340,
        borderRadius: 22,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: border(),
        overflow: "hidden",
        backgroundColor: surface(),
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderBottomWidth: 1,
          borderBottomColor: String(token("tone-border-subtle")),
          backgroundColor: subtle(),
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: 500, color: muted(), fontFamily: toneFontFamily("system") }}>
          {props.heading}
        </Text>
      </View>
      {props.children}
    </View>
  );
}

export function PullRefreshFixture() {
  const log = signal("none");
  const push = (entry: string) => log.set(log() === "none" ? entry : `${log()}|${entry}`);
  const count = signal(0);
  const seed = signal(3);
  const syncCalls = signal(0);
  const disabled = signal(false);
  const showMain = signal(true);
  const mainDone = signal(false);
  let pendingResolve: (() => void) | null = null;
  let pendingZh: (() => void) | null = null;
  let pendingLabels: (() => void) | null = null;

  const rows = (n: number) =>
    Array.from({ length: n }, (_, i) => ({
      id: i + 1,
      title: `sync-#${i + 1} · 46 workspaces`,
      meta: "16 ms",
      time: i === 0 ? "now" : "14:20",
    }));

  return (
    <View
      testID="pr-root"
      style={{ flex: 1, padding: 20, gap: 14, backgroundColor: bg(), alignItems: "flex-start" }}
    >
      <Text testID="pr-title" style={{ fontSize: 14, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
        PullRefresh fixtures
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <ToneButton
          testID="pr-reset"
          size="xs"
          variant="secondary"
          label="Reset"
          onPress={() => {
            log.set("none");
            count.set(0);
            seed.set(3);
            syncCalls.set(0);
            disabled.set(false);
            showMain.set(true);
          }}
        />
        <ToneButton testID="pr-finish" size="xs" variant="ghost" label="Finish" onPress={() => {
          const resolve = pendingResolve;
          pendingResolve = null;
          mainDone.set(true);
          resolve?.();
        }} />
        <ToneButton testID="pr-finish-zh" size="xs" variant="ghost" label="Finish zh" onPress={() => {
          const resolve = pendingZh;
          pendingZh = null;
          resolve?.();
        }} />
        <ToneButton testID="pr-finish-labels" size="xs" variant="ghost" label="Finish Sync" onPress={() => {
          const resolve = pendingLabels;
          pendingLabels = null;
          resolve?.();
        }} />
        <ToneButton testID="pr-disabled-toggle" size="xs" variant="ghost" label="Disabled" onPress={() => disabled.set(!disabled())} />
        <ToneButton testID="pr-show-toggle" size="xs" variant="ghost" label="Show" onPress={() => showMain.set(!showMain())} />
      </View>
      <Text testID="pr-log" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>{log()}</Text>
      <Text testID="pr-count" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>{String(count())}</Text>
      <Text testID="pr-sync-calls" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>{String(syncCalls())}</Text>
      <Text testID="pr-main-done" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>{String(mainDone())}</Text>

      {/* 1. Main card: async onRefresh controlled by "Finish"; showRefreshButton toggled by "pr-show-toggle" (default fallback only). */}
      <If when={showMain()}>
        {() => (
          <Card testID="pr-main-card" heading="Workspace Sync">
            <TonePullRefresh
              testID="pr-main"
              locale="en"
              showRefreshButton={false}
              disabled={disabled()}
              onRefresh={() => {
                push(`refresh-${count() + 1}`);
                count.set(count() + 1);
                seed.set(seed() + 1);
                return new Promise<void>((resolve) => {
                  pendingResolve = resolve;
                });
              }}
            >
              <Each of={rows(seed())} key={(row: PullRowData) => row.id}>
                {(row) => <PullRow testID={`pr-main-row-${row().id}`} title={row().title} meta={row().meta} time={row().time} />}
              </Each>
            </TonePullRefresh>
          </Card>
        )}
      </If>

      {/* 2. Visible refresh button + synchronous onRefresh. */}
      <Card testID="pr-show-card" heading="Visible button">
        <TonePullRefresh
          testID="pr-show"
          locale="en"
          showRefreshButton
          disabled={disabled()}
          onRefresh={() => {
            syncCalls.set(syncCalls() + 1);
            push("show-refresh");
          }}
        >
          <PullRow testID="pr-show-row-1" title="sync-#1" meta="16 ms" time="now" />
          <PullRow testID="pr-show-row-2" title="sync-#2" meta="18 ms" time="14:20" />
        </TonePullRefresh>
      </Card>

      {/* 3. Chinese copy + custom overrides. */}
      <Card testID="pr-zh-card" heading="中文">
        <TonePullRefresh
          testID="pr-zh"
          locale="zh-CN"
          onRefresh={() => {
            push("zh-refresh");
            return new Promise<void>((resolve) => {
              pendingZh = resolve;
            });
          }}
        >
          <PullRow testID="pr-zh-row-1" title="同步 #1" meta="16 ms" time="刚刚" />
        </TonePullRefresh>
      </Card>
      <Card testID="pr-labels-card" heading="Custom labels">
        <TonePullRefresh
          testID="pr-labels"
          locale="en"
          pullingLabel="Keep pulling"
          releaseLabel="Let go"
          refreshingLabel="Syncing"
          refreshButtonLabel="Sync now"
          onRefresh={() => {
            push("labels-refresh");
            return new Promise<void>((resolve) => {
              pendingLabels = resolve;
            });
          }}
        >
          <PullRow testID="pr-labels-row-1" title="sync-#1" meta="16 ms" time="now" />
        </TonePullRefresh>
      </Card>

      {/* 4. Small threshold/maxPull (40 / 80). */}
      <Card testID="pr-narrow-card" heading="Threshold 40">
        <TonePullRefresh
          testID="pr-narrow"
          locale="en"
          threshold={40}
          maxPull={80}
          onRefresh={() => {
            push("narrow-refresh");
          }}
        >
          <PullRow testID="pr-narrow-row-1" title="sync-#1" meta="16 ms" time="now" />
        </TonePullRefresh>
      </Card>

      {/* 5. Allow mouse drags. */}
      <Card testID="pr-mouse-card" heading="Allow mouse">
        <TonePullRefresh
          testID="pr-mouse"
          locale="en"
          allowMouse
          onRefresh={() => {
            push("mouse-refresh");
          }}
        >
          <PullRow testID="pr-mouse-row-1" title="sync-#1" meta="16 ms" time="now" />
        </TonePullRefresh>
      </Card>

      {/* 6. Tall scrollable list. */}
      <View testID="pr-tall-card" style={{ width: 340, height: 220 }}>
        <TonePullRefresh
          testID="pr-tall"
          locale="en"
          onRefresh={() => {
            push("tall-refresh");
          }}
        >
          <Each of={rows(14)} key={(row: PullRowData) => row.id}>
            {(row) => <PullRow testID={`pr-tall-row-${row().id}`} title={row().title} meta={row().meta} time={row().time} />}
          </Each>
        </TonePullRefresh>
      </View>

      {/* 7. Rejecting refresh. */}
      <Card testID="pr-reject-card" heading="Reject">
        <TonePullRefresh
          testID="pr-reject"
          locale="en"
          showRefreshButton
          onRefresh={() => {
            push("reject-refresh");
            return Promise.reject(new Error("boom"));
          }}
        >
          <PullRow testID="pr-reject-row-1" title="sync-#1" meta="16 ms" time="now" />
        </TonePullRefresh>
      </Card>

      {/* 8. Reduced and instant motion scopes. */}
      <ToneThemeScope motion="reduced">
        <View testID="pr-reduced-card" style={{ width: 340 }}>
          <TonePullRefresh
            testID="pr-reduced"
            locale="en"
            showRefreshButton
            onRefresh={() => {
              push("reduced-refresh");
            }}
          >
            <PullRow testID="pr-reduced-row-1" title="sync-#1" meta="16 ms" time="now" />
          </TonePullRefresh>
        </View>
      </ToneThemeScope>
      <ToneThemeScope motion="instant">
        <View testID="pr-instant-card" style={{ width: 340 }}>
          <TonePullRefresh
            testID="pr-instant"
            locale="en"
            showRefreshButton
            onRefresh={() => {
              push("instant-refresh");
            }}
          >
            <PullRow testID="pr-instant-row-1" title="sync-#1" meta="16 ms" time="now" />
          </TonePullRefresh>
        </View>
      </ToneThemeScope>

      {/* 9. Long-press target outside the cards. */}
      <View testID="pr-other" style={{ width: 200, padding: 8 }}>
        <Text style={{ fontSize: 13, color: secondary(), fontFamily: toneFontFamily("system") }}>Other</Text>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <PullRefreshFixture />
  </Window>
));
